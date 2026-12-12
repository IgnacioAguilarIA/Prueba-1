/* AgendaFICH E47 — recetas para aprovechar ingredientes próximos a vencer.
   Asistente de solo lectura: no confirma seguridad alimentaria ni modifica la despensa/compras. */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const clean = value => String(value ?? '').trim();
  const toNumber = value => {
    if (value === null || value === undefined || clean(value) === '') return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  };
  const round = value => Math.round((Number(value) + Number.EPSILON) * 1000) / 1000;
  const normalizeFallback = value => clean(value).toLocaleLowerCase('es-AR').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');

  let bodyObserver = null;
  let listObserver = null;
  let authBound = false;
  let observedList = null;
  let analysisByRecipe = new Map();
  let lastOwner = '';
  let busy = false;

  function ownerId() {
    const id = clean(window.currentUser?.id);
    if (!id) throw new Error('Iniciá sesión para consultar ingredientes próximos a vencer.');
    return id;
  }

  function validIsoDate(value) {
    const text = clean(value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
    const date = new Date(`${text}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === text;
  }

  function addIsoDays(isoDate, days) {
    if (!validIsoDate(isoDate)) throw new Error('La fecha de referencia no es válida.');
    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day + days));
    return date.toISOString().slice(0, 10);
  }

  function normalize(value, pantryApi) {
    return typeof pantryApi?.normalize === 'function' ? pantryApi.normalize(value) : normalizeFallback(value);
  }

  function canonicalPreparation(value, pantryApi) {
    const raw = normalize(value || 'unspecified', pantryApi);
    const aliases = {
      crudo: 'raw', cruda: 'raw', raw: 'raw',
      cocido: 'cooked', cocida: 'cooked', cooked: 'cooked',
      preparado: 'prepared', preparada: 'prepared', prepared: 'prepared',
      'sin especificar': 'unspecified', unspecified: 'unspecified',
      'no especificado': 'unspecified', 'no especificada': 'unspecified'
    };
    return aliases[raw] || 'unspecified';
  }

  function analyzeRecipeExpiring(recipe, pantryRows, pantryApi, today, horizonDays = 7, assistantApi = window.AgendaNutritionPantryRecipeAssistantE46) {
    if (!assistantApi || typeof assistantApi.aggregateRequirements !== 'function') {
      throw new Error('La comparación de despensa no está disponible. Recargá la aplicación.');
    }
    const horizon = Number(horizonDays);
    if (![3, 7, 14].includes(horizon)) throw new Error('Seleccioná un plazo válido de 3, 7 o 14 días.');
    if (!validIsoDate(today)) throw new Error('No se pudo validar la fecha actual.');
    const cutoff = addIsoDays(today, horizon);
    const requirements = assistantApi.aggregateRequirements(recipe, pantryApi)
      .filter(item => item && item.quantity_known === true && Number.isFinite(Number(item.quantity)) && Number(item.quantity) > 0)
      .sort((a, b) => Number(Boolean(b.brand)) - Number(Boolean(a.brand)));

    const lots = (Array.isArray(pantryRows) ? pantryRows : []).map(row => {
      const quantity = toNumber(row?.quantity);
      const unit = clean(row?.unit) ? pantryApi.canonicalUnit(row.unit) : '';
      const dimension = unit ? pantryApi.dimension(unit) : 'unknown';
      const factor = unit ? Number(pantryApi.factor(unit)) : NaN;
      const expires = clean(row?.expires_on || row?.expiresOn);
      const validExpiry = validIsoDate(expires);
      const usable = !!row && row.is_archived !== true && quantity !== null && quantity > 0 && !!unit &&
        Number.isFinite(factor) && factor > 0 && validExpiry && expires >= today && expires <= cutoff && dimension !== 'unknown';
      return {
        row,
        nameKey: normalize(row?.name, pantryApi),
        brandKey: normalize(row?.brand, pantryApi),
        preparation: canonicalPreparation(row?.preparation_state || row?.preparationState, pantryApi),
        unit,
        dimension,
        factor,
        expires,
        remainingBase: usable ? quantity * factor : 0,
        usable
      };
    }).filter(lot => lot.usable).sort((a, b) => a.expires.localeCompare(b.expires));

    const ingredients = [];
    for (const need of requirements) {
      let remaining = Number(need.quantity);
      let used = 0;
      const dates = new Set();
      for (const lot of lots) {
        if (!lot.usable || lot.remainingBase <= 0) continue;
        if (lot.nameKey !== normalize(need.name, pantryApi)) continue;
        if (need.brand && lot.brandKey !== normalize(need.brand, pantryApi)) continue;
        if (lot.preparation !== need.preparation_state) continue;
        if (lot.dimension !== need.dimension) continue;
        if (String(need.dimension).startsWith('custom:') && lot.unit !== need.sourceUnit) continue;
        const take = Math.min(remaining, lot.remainingBase);
        if (!(take > 0)) continue;
        remaining = Math.max(0, round(remaining - take));
        used = round(used + take);
        lot.remainingBase = Math.max(0, round(lot.remainingBase - take));
        dates.add(lot.expires);
        if (remaining <= 0.0005) break;
      }
      if (used > 0) {
        const expiryDates = [...dates].sort();
        ingredients.push({
          name: clean(need.name) || 'Ingrediente sin nombre',
          quantity: used,
          unit: clean(need.unit),
          requiredQuantity: Number(need.quantity),
          requirementCoveredByExpiringStock: used + 0.0005 >= Number(need.quantity),
          earliestExpiry: expiryDates[0],
          expiryDates
        });
      }
    }
    return {
      id: clean(recipe?.id),
      name: clean(recipe?.name) || 'Receta sin nombre',
      horizonDays: horizon,
      cutoff,
      ingredients,
      earliestExpiry: ingredients.map(item => item.earliestExpiry).sort()[0] || '',
      matchedIngredientCount: ingredients.length,
      hasExpiringIngredients: ingredients.length > 0
    };
  }

  function analyzeRecipesExpiring(recipes, pantryRows, pantryApi, today, horizonDays = 7, assistantApi = window.AgendaNutritionPantryRecipeAssistantE46) {
    return (Array.isArray(recipes) ? recipes : []).map(recipe => analyzeRecipeExpiring(recipe, pantryRows, pantryApi, today, horizonDays, assistantApi));
  }

  function listUpcomingStockLots(pantryRows, today, horizonDays = 7, pantryApi) {
    const horizon = Number(horizonDays);
    if (![3, 7, 14].includes(horizon)) throw new Error('Seleccioná un plazo válido de 3, 7 o 14 días.');
    if (!validIsoDate(today)) throw new Error('No se pudo validar la fecha actual.');
    const cutoff = addIsoDays(today, horizon);
    return (Array.isArray(pantryRows) ? pantryRows : []).map(row => {
      if (!row || row.is_archived === true) return null;
      const expiresOn = clean(row.expires_on || row.expiresOn);
      if (!validIsoDate(expiresOn) || expiresOn < today || expiresOn > cutoff) return null;
      const quantity = toNumber(row.quantity);
      if (quantity !== null && quantity <= 0) return null;
      const unit = clean(row.unit);
      const dimension = unit && pantryApi && typeof pantryApi.canonicalUnit === 'function'
        ? pantryApi.dimension(pantryApi.canonicalUnit(unit)) : 'unknown';
      const factor = unit && pantryApi && typeof pantryApi.canonicalUnit === 'function'
        ? Number(pantryApi.factor(pantryApi.canonicalUnit(unit))) : NaN;
      const measurable = quantity !== null && quantity > 0 && !!unit && Number.isFinite(factor) && factor > 0 && dimension !== 'unknown';
      return {
        name: clean(row.name) || 'Ingrediente sin nombre',
        brand: clean(row.brand),
        preparation: clean(row.preparation_state || row.preparationState),
        quantity,
        unit,
        expiresOn,
        measurable,
        needsReview: !measurable
      };
    }).filter(Boolean).sort((a, b) => a.expiresOn.localeCompare(b.expiresOn) ||
      normalizeFallback(a.name).localeCompare(normalizeFallback(b.name), 'es-AR'));
  }

  function renderUpcomingLots(pantryRows, today, horizonDays, pantryApi) {
    const details = $('e47RecipeExpiryInventoryDetails');
    const summary = $('e47RecipeExpiryInventorySummary');
    const status = $('e47RecipeExpiryInventoryStatus');
    const list = $('e47RecipeExpiryInventoryList');
    if (!details || !summary || !status || !list) return 0;
    const lots = listUpcomingStockLots(pantryRows, today, horizonDays, pantryApi);
    summary.textContent = lots.length
      ? `Ver los ${lots.length} lote${lots.length === 1 ? '' : 's'} con vencimiento en el plazo`
      : 'Ver lotes con vencimiento en el plazo';
    status.textContent = lots.length
      ? `${lots.length} lote${lots.length === 1 ? '' : 's'} activo${lots.length === 1 ? '' : 's'} con fecha válida dentro de ${horizonDays} días.`
      : `No hay lotes activos con fecha de vencimiento registrada entre hoy y los próximos ${horizonDays} días.`;
    list.replaceChildren();
    for (const lot of lots.slice(0, 12)) {
      const item = document.createElement('li');
      item.className = 'e47-expiry-inventory-item';
      const name = document.createElement('strong');
      name.textContent = lot.name;
      const meta = document.createElement('span');
      const parts = [];
      if (lot.measurable) parts.push(`${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3 }).format(lot.quantity)} ${lot.unit}`);
      else parts.push('Cantidad o unidad por revisar');
      if (lot.brand) parts.push(lot.brand);
      if (lot.preparation) parts.push(lot.preparation);
      parts.push(`Vence ${dateLabel(lot.expiresOn)}`);
      meta.textContent = parts.join(' · ');
      item.append(name, meta);
      if (lot.needsReview) {
        const badge = document.createElement('small');
        badge.className = 'e47-expiry-inventory-review';
        badge.textContent = 'Revisar datos';
        item.appendChild(badge);
      }
      list.appendChild(item);
    }
    if (lots.length > 12) {
      const more = document.createElement('li');
      more.className = 'e47-expiry-inventory-more';
      more.textContent = `Se muestran los primeros 12 lotes; hay ${lots.length - 12} más dentro del plazo.`;
      list.appendChild(more);
    }
    return lots.length;
  }

  function clearUpcomingLots() {
    const details = $('e47RecipeExpiryInventoryDetails');
    const summary = $('e47RecipeExpiryInventorySummary');
    const status = $('e47RecipeExpiryInventoryStatus');
    const list = $('e47RecipeExpiryInventoryList');
    if (details) details.open = false;
    if (summary) summary.textContent = 'Ver lotes con vencimiento en el plazo';
    if (status) status.textContent = '';
    if (list) list.replaceChildren();
  }

  function dateLabel(value) {
    if (!validIsoDate(value)) return value;
    const [year, month, day] = value.split('-').map(Number);
    return new Intl.DateTimeFormat('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })
      .format(new Date(year, month - 1, day, 12));
  }

  function setStatus(message, kind = 'info') {
    const node = $('e47RecipeExpiryStatus');
    if (!node) return;
    if (node.textContent !== message) node.textContent = message;
    node.dataset.state = kind;
    node.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  }

  function clearCardDetails() {
    const list = $('nutritionRecipeList');
    if (!list) return;
    list.querySelectorAll('[data-e47-expiry-badge], [data-e47-expiry-detail]').forEach(node => node.remove());
    list.querySelectorAll('[data-e47-expiry-filter-hidden]').forEach(card => card.removeAttribute('data-e47-expiry-filter-hidden'));
    list.querySelectorAll('[data-e47-expiring-match]').forEach(card => card.removeAttribute('data-e47-expiring-match'));
  }

  function applyCardFilter(card, result) {
    const filter = $('e47RecipeExpiryFilter')?.value || 'all';
    const hiddenByExpiry = filter === 'expiring' && !result?.hasExpiringIngredients;
    if (hiddenByExpiry) card.setAttribute('data-e47-expiry-filter-hidden', 'true');
    else card.removeAttribute('data-e47-expiry-filter-hidden');
  }

  function decorateCards() {
    const list = $('nutritionRecipeList');
    if (!list) return;
    const cards = [...list.querySelectorAll('[data-recipe-card]')];
    if (!analysisByRecipe.size) {
      for (const card of cards) {
        card.querySelectorAll('[data-e47-expiry-badge], [data-e47-expiry-detail]').forEach(node => node.remove());
        card.removeAttribute('data-e47-expiring-match');
        card.removeAttribute('data-e47-expiry-filter-hidden');
      }
      const summary = $('e47RecipeExpirySummary');
      if (summary && summary.textContent) summary.textContent = '';
      const filterStatus = $('e47RecipeExpiryFilterStatus');
      if (filterStatus && filterStatus.textContent) filterStatus.textContent = '';
      return;
    }
    let visibleMatches = 0;
    for (const card of cards) {
      const result = analysisByRecipe.get(String(card.dataset.recipeCard || ''));
      if (!result) {
        card.querySelectorAll('[data-e47-expiry-badge], [data-e47-expiry-detail]').forEach(node => node.remove());
        card.removeAttribute('data-e47-expiring-match');
        applyCardFilter(card, null);
        continue;
      }
      if (!result.hasExpiringIngredients) {
        card.querySelectorAll('[data-e47-expiry-badge], [data-e47-expiry-detail]').forEach(node => node.remove());
        card.removeAttribute('data-e47-expiring-match');
        applyCardFilter(card, result);
        continue;
      }
      visibleMatches += 1;
      card.dataset.e47ExpiringMatch = 'true';
      const main = card.querySelector('.nutrition-recipe-card-main') || card;
      let badge = card.querySelector('[data-e47-expiry-badge]');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'e47-recipe-expiry-badge';
        badge.dataset.e47ExpiryBadge = 'true';
        main.appendChild(badge);
      }
      const badgeText = `Aprovecha ${result.matchedIngredientCount} ingrediente${result.matchedIngredientCount === 1 ? '' : 's'} por vencer`;
      if (badge.textContent !== badgeText) badge.textContent = badgeText;
      badge.setAttribute('aria-label', badgeText);

      let detail = card.querySelector('[data-e47-expiry-detail]');
      if (!detail) {
        detail = document.createElement('small');
        detail.className = 'e47-recipe-expiry-detail';
        detail.dataset.e47ExpiryDetail = 'true';
        main.appendChild(detail);
      }
      const parts = result.ingredients.slice(0, 3).map(item => {
        const quantity = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3 }).format(item.quantity);
        const dates = item.expiryDates.map(dateLabel).join(', ');
        const coverage = item.requirementCoveredByExpiringStock ? 'cubre la cantidad de la receta' : 'disponible para usar';
        return `${item.name}: ${quantity} ${item.unit} (${coverage}; vence ${dates})`;
      });
      const detailText = `Puede aprovechar: ${parts.join('; ')}${result.ingredients.length > 3 ? `; y ${result.ingredients.length - 3} ingrediente${result.ingredients.length - 3 === 1 ? '' : 's'} más` : ''}.`;
      if (detail.textContent !== detailText) detail.textContent = detailText;
      applyCardFilter(card, result);
    }
    const summary = $('e47RecipeExpirySummary');
    if (summary) {
      const total = analysisByRecipe.size;
      summary.textContent = `${visibleMatches} de ${total} receta${total === 1 ? '' : 's'} puede${visibleMatches === 1 ? '' : 'n'} aprovechar al menos un ingrediente con vencimiento dentro del plazo elegido.`;
    }
    const filterStatus = $('e47RecipeExpiryFilterStatus');
    if (filterStatus) {
      const matches = cards.filter(card => card.dataset.e47ExpiringMatch === 'true').length;
      const filter = $('e47RecipeExpiryFilter')?.value || 'all';
      filterStatus.textContent = filter === 'expiring'
        ? `Filtro activo: recetas con ingredientes por vencer (${matches} coincidencias entre las tarjetas actuales).`
        : 'Se muestran las recetas según la búsqueda y los filtros habituales; el filtro de vencimientos está desactivado.';
    }
  }

  async function runAnalysis() {
    if (busy) return;
    const panel = $('e47RecipeExpiryPanel');
    if (!panel) return;
    busy = true;
    const button = $('e47RecipeExpiryAnalyze');
    const horizonNode = $('e47RecipeExpiryHorizon');
    try {
      const uid = ownerId();
      const pantryApi = window.AgendaNutritionPantry;
      const dataApi = window.AgendaNutritionData;
      const assistantApi = window.AgendaNutritionPantryRecipeAssistantE46;
      if (!pantryApi || typeof pantryApi.getRows !== 'function' || !dataApi || typeof dataApi.loadRecipes !== 'function') {
        throw new Error('No están disponibles las funciones de recetas y despensa. Recargá la aplicación e intentá de nuevo.');
      }
      if (!assistantApi || typeof assistantApi.argentinaToday !== 'function') {
        throw new Error('El análisis de disponibilidad no está disponible. Recargá la aplicación.');
      }
      const horizon = Number(horizonNode?.value || 7);
      if (button) button.disabled = true;
      if (horizonNode) horizonNode.disabled = true;
      const filterNode = $('e47RecipeExpiryFilter');
      if (filterNode) filterNode.disabled = true;
      analysisByRecipe = new Map();
      clearCardDetails();
      const pendingSummary = $('e47RecipeExpirySummary');
      if (pendingSummary) pendingSummary.textContent = '';
      const pendingFilterStatus = $('e47RecipeExpiryFilterStatus');
      if (pendingFilterStatus) pendingFilterStatus.textContent = '';
      panel.setAttribute('aria-busy', 'true');
      setStatus('Consultando recetas y lotes con vencimiento registrado…');
      const [recipes, stockRows] = await Promise.all([dataApi.loadRecipes(), pantryApi.getRows(uid, false)]);
      if (ownerId() !== uid) throw new Error('La cuenta activa cambió durante la consulta. Se descartaron los resultados anteriores.');
      const today = assistantApi.argentinaToday();
      renderUpcomingLots(stockRows, today, horizon, pantryApi);
      const next = new Map(analyzeRecipesExpiring(recipes, stockRows, pantryApi, today, horizon, assistantApi).map(row => [String(row.id), row]));
      analysisByRecipe = next;
      lastOwner = uid;
      const matches = [...next.values()].filter(row => row.hasExpiringIngredients).length;
      if (!recipes.length) setStatus('Todavía no hay recetas guardadas para comparar.', 'info');
      else if (!matches) setStatus(`No se encontraron coincidencias medibles con lotes que vencen hoy o dentro de ${horizon} días. Revisá que la despensa tenga vencimientos, cantidades y unidades fiables.`, 'info');
      else setStatus(`Análisis listo: ${matches} receta${matches === 1 ? '' : 's'} puede${matches === 1 ? '' : 'n'} aprovechar ingredientes con vencimiento registrado dentro de ${horizon} días.`, 'success');
      decorateCards();
    } catch (error) {
      analysisByRecipe = new Map();
      clearCardDetails();
      const summary = $('e47RecipeExpirySummary');
      if (summary) summary.textContent = '';
      clearUpcomingLots();
      const filterStatus = $('e47RecipeExpiryFilterStatus');
      if (filterStatus) filterStatus.textContent = '';
      const filter = $('e47RecipeExpiryFilter');
      if (filter) filter.value = 'all';
      setStatus(`No se pudo analizar los vencimientos: ${error?.message || 'error desconocido'}. No se modificó la despensa ni la lista de compras.`, 'error');
    } finally {
      busy = false;
      if (button) button.disabled = false;
      const horizon = $('e47RecipeExpiryHorizon');
      if (horizon) horizon.disabled = false;
      const filter = $('e47RecipeExpiryFilter');
      if (filter) filter.disabled = false;
      if (panel) panel.setAttribute('aria-busy', 'false');
    }
  }

  function createPanel(host) {
    if ($('e47RecipeExpiryPanel')) return $('e47RecipeExpiryPanel');
    const section = document.createElement('section');
    section.id = 'e47RecipeExpiryPanel';
    section.className = 'e47-recipe-expiry-panel';
    section.setAttribute('aria-labelledby', 'e47RecipeExpiryTitle');
    section.innerHTML = `
      <div class="e47-recipe-expiry-heading"><div><h4 id="e47RecipeExpiryTitle">Aprovechar ingredientes por vencer</h4><p>Encuentra recetas que podrían ayudarte a usar existencias con vencimiento registrado próximo. El análisis es orientativo y de solo lectura.</p></div></div>
      <div class="e47-recipe-expiry-controls">
        <label for="e47RecipeExpiryHorizon">Considerar vencimientos<select id="e47RecipeExpiryHorizon" class="input"><option value="3">Hoy y próximos 3 días</option><option value="7" selected>Hoy y próximos 7 días</option><option value="14">Hoy y próximos 14 días</option></select></label>
        <label for="e47RecipeExpiryFilter">Mostrar<select id="e47RecipeExpiryFilter" class="input"><option value="all">Todas las recetas</option><option value="expiring">Solo recetas que aprovechan ingredientes por vencer</option></select></label>
        <button type="button" class="nutrition-advanced-secondary" id="e47RecipeExpiryAnalyze">Analizar vencimientos</button>
      </div>
      <details class="e47-recipe-expiry-inventory" id="e47RecipeExpiryInventoryDetails"><summary id="e47RecipeExpiryInventorySummary">Ver lotes con vencimiento en el plazo</summary><p id="e47RecipeExpiryInventoryStatus" class="e47-recipe-expiry-inventory-status"></p><ul id="e47RecipeExpiryInventoryList" class="e47-recipe-expiry-inventory-list"></ul></details>
      <p class="e47-recipe-expiry-summary" id="e47RecipeExpirySummary" aria-live="polite"></p>
      <p class="e47-recipe-expiry-status" id="e47RecipeExpiryStatus" role="status" aria-live="polite" aria-atomic="true">Todavía no se analizaron los vencimientos. Elegí un plazo y ejecutá el análisis cuando lo necesites.</p>
      <p class="e47-recipe-expiry-filter-status" id="e47RecipeExpiryFilterStatus" aria-live="polite"></p>
      <p class="e47-recipe-expiry-caution">La fecha registrada no garantiza que un alimento sea apto para consumir. Revisá siempre el estado, el envase y las indicaciones de conservación. No se descuenta stock ni se modifican compras.</p>`;
    host.appendChild(section);
    section.querySelector('#e47RecipeExpiryAnalyze').addEventListener('click', runAnalysis);
    section.querySelector('#e47RecipeExpiryFilter').addEventListener('change', decorateCards);
    section.querySelector('#e47RecipeExpiryHorizon').addEventListener('change', () => {
      if (analysisByRecipe.size) runAnalysis();
    });
    return section;
  }

  function clearOwnerData(message) {
    analysisByRecipe = new Map();
    clearCardDetails();
    const summary = $('e47RecipeExpirySummary');
    if (summary) summary.textContent = '';
    clearUpcomingLots();
    const filter = $('e47RecipeExpiryFilter');
    if (filter) filter.value = 'all';
    if (message) setStatus(message, 'info');
  }

  function attach() {
    const panel = $('e46RecipePantryPanel');
    const list = $('nutritionRecipeList');
    if (!panel || !list) return;
    createPanel(panel);
    if (observedList !== list) {
      if (listObserver) listObserver.disconnect();
      observedList = list;
      listObserver = new MutationObserver(() => decorateCards());
      listObserver.observe(list, { childList: true, subtree: true });
      decorateCards();
    }
    if (!authBound && window.sb?.auth?.onAuthStateChange) {
      authBound = true;
      window.sb.auth.onAuthStateChange(() => {
        const nextOwner = clean(window.currentUser?.id);
        if (lastOwner && nextOwner !== lastOwner) {
          clearOwnerData('Cambió la cuenta. Volvé a analizar para cargar los vencimientos de la cuenta actual.');
          lastOwner = nextOwner;
        }
      });
    }
  }

  function bind() {
    bodyObserver = new MutationObserver(attach);
    if (document.body) bodyObserver.observe(document.body, { childList: true, subtree: true });
    attach();
  }

  window.AgendaNutritionExpiryRecipeHelperE47 = Object.freeze({
    validIsoDate,
    addIsoDays,
    listUpcomingStockLots,
    analyzeRecipeExpiring,
    analyzeRecipesExpiring
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
  else bind();
})();
