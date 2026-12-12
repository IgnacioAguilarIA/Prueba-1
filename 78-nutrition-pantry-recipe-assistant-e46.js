/* AgendaFICH E46 — recomendaciones de recetas según existencias de despensa.
   Solo lectura: no descuenta inventario, no altera compras y no guarda comidas.
   Reutiliza los módulos de recetas y despensa ya existentes. */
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
  const normalizeFallback = value => clean(value).toLocaleLowerCase('es-AR')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
  const esc = value => {
    const node = document.createElement('span');
    node.textContent = String(value ?? '');
    return node.innerHTML;
  };

  let bodyObserver = null;
  let listObserver = null;
  let attachedModal = null;
  let panel = null;
  let analysisByRecipe = new Map();
  let lastOwner = '';
  let active = false;
  let busy = false;
  let currentFilter = 'all';

  function ownerId() {
    const id = clean(window.currentUser?.id);
    if (!id) throw new Error('Iniciá sesión para comparar las recetas con tu despensa.');
    return id;
  }

  function getPantryApi() {
    const api = window.AgendaNutritionPantry;
    if (!api || typeof api.getRows !== 'function' || typeof api.dimension !== 'function' || typeof api.factor !== 'function') {
      throw new Error('El módulo de despensa no está disponible. Recargá la aplicación e intentá otra vez.');
    }
    return api;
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

  function baseUnitForDimension(dimension, originalUnit) {
    if (dimension === 'mass') return 'g';
    if (dimension === 'volume') return 'ml';
    if (dimension === 'count') return 'unit';
    return originalUnit;
  }

  function aggregateRequirements(recipe, pantryApi) {
    const rawIngredients = Array.isArray(recipe?.ingredients) ? recipe.ingredients : [];
    const groups = new Map();
    let unnamedCount = 0;

    for (const ingredient of rawIngredients) {
      if (!ingredient || typeof ingredient !== 'object') continue;
      const name = clean(ingredient.name || ingredient.food_name || ingredient.foodName);
      const rawUnit = clean(ingredient.unit || ingredient.quantity_unit || ingredient.quantityUnit);
      const unit = rawUnit ? pantryApi.canonicalUnit(rawUnit) : '';
      const quantity = toNumber(ingredient.quantity);
      const dimension = unit ? pantryApi.dimension(unit) : 'unknown';
      const factor = unit ? Number(pantryApi.factor(unit)) : NaN;
      const explicitUnknown = ingredient.quantity_known === false || ingredient.quantityKnown === false;
      const known = !!name && !!unit && unit !== 'plan' && quantity !== null && quantity > 0 && !explicitUnknown && Number.isFinite(factor) && factor > 0 && dimension !== 'unknown';
      const preparation = canonicalPreparation(ingredient.preparation_state || ingredient.preparationState, pantryApi);
      const brand = clean(ingredient.brand);
      const keyName = name ? normalize(name, pantryApi) : `__unnamed_${unnamedCount++}`;
      const key = JSON.stringify([keyName, normalize(brand, pantryApi), dimension, preparation, unit && dimension.startsWith('custom:') ? unit : '']);
      const baseUnit = unit ? baseUnitForDimension(dimension, unit) : '';
      const previous = groups.get(key);

      if (!previous) {
        groups.set(key, {
          name: name || 'Ingrediente sin nombre',
          brand,
          preparation_state: preparation,
          unit: baseUnit,
          sourceUnit: unit,
          dimension,
          quantity: known ? round(quantity * factor) : null,
          quantity_known: known,
          originalCount: 1
        });
      } else {
        previous.originalCount += 1;
        if (!known || !previous.quantity_known) {
          previous.quantity_known = false;
          previous.quantity = null;
        } else {
          previous.quantity = round(previous.quantity + quantity * factor);
        }
      }
    }

    return [...groups.values()];
  }

  function argentinaToday() {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Argentina/Cordoba', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date());
    const fields = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return `${fields.year}-${fields.month}-${fields.day}`;
  }

  function analyzeRecipe(recipe, pantryRows, pantryApi, today = argentinaToday()) {
    const requirements = aggregateRequirements(recipe, pantryApi);
    const unknown = requirements.filter(item => !item.quantity_known);
    const stock = (Array.isArray(pantryRows) ? pantryRows : []).map((row, index) => {
      const quantity = toNumber(row?.quantity);
      const unit = clean(row?.unit) ? pantryApi.canonicalUnit(row.unit) : '';
      const dimension = unit ? pantryApi.dimension(unit) : 'unknown';
      const factor = unit ? Number(pantryApi.factor(unit)) : NaN;
      const expires = clean(row?.expires_on || row?.expiresOn);
      const validExpiry = !expires || /^\d{4}-\d{2}-\d{2}$/.test(expires);
      const usable = !!row && row.is_archived !== true && quantity !== null && quantity > 0 && !!unit && Number.isFinite(factor) && factor > 0 && validExpiry && (!expires || expires >= today);
      return {
        index,
        row,
        nameKey: normalize(row?.name, pantryApi),
        brandKey: normalize(row?.brand, pantryApi),
        preparation: canonicalPreparation(row?.preparation_state || row?.preparationState, pantryApi),
        unit,
        dimension,
        factor,
        remainingBase: usable ? quantity * factor : 0,
        usable
      };
    });

    // Los ingredientes con marca indicada se asignan primero para impedir que un mismo lote
    // se cuente dos veces entre una necesidad de marca concreta y otra sin marca.
    const knownRequirements = requirements.filter(item => item.quantity_known)
      .sort((a, b) => Number(!!b.brand) - Number(!!a.brand));
    const shortages = [];

    for (const need of knownRequirements) {
      let remaining = Number(need.quantity);
      if (!(remaining > 0) || !Number.isFinite(remaining)) {
        unknown.push(need);
        continue;
      }
      for (const lot of stock) {
        if (!lot.usable || lot.remainingBase <= 0) continue;
        if (lot.nameKey !== normalize(need.name, pantryApi)) continue;
        if (need.brand && lot.brandKey !== normalize(need.brand, pantryApi)) continue;
        if (lot.preparation !== need.preparation_state) continue;
        if (lot.dimension !== need.dimension) continue;
        if (String(need.dimension).startsWith('custom:') && lot.unit !== need.sourceUnit) continue;
        const take = Math.min(remaining, lot.remainingBase);
        if (take > 0) {
          remaining = Math.max(0, round(remaining - take));
          lot.remainingBase = Math.max(0, round(lot.remainingBase - take));
        }
        if (remaining <= 0.0005) break;
      }
      if (remaining > 0.0005) shortages.push({ name: need.name, quantity: round(remaining), unit: need.unit, brand: need.brand });
    }

    const validCount = requirements.length;
    const unknownNames = [...new Set(unknown.map(item => item.name || 'Ingrediente sin nombre'))];
    const missingNames = shortages.map(item => item.name);
    let status = 'available';
    if (!validCount || unknown.length) status = 'review';
    else if (shortages.length) status = 'partial';

    return {
      id: clean(recipe?.id),
      name: clean(recipe?.name) || 'Receta sin nombre',
      status,
      ingredientCount: rawIngredientCount(recipe),
      groupedCount: validCount,
      shortages,
      unknown: unknownNames,
      missingNames,
      message: status === 'available'
        ? 'Hay existencias suficientes para los ingredientes medibles.'
        : status === 'partial'
          ? `Faltan ${shortages.length} ingrediente${shortages.length === 1 ? '' : 's'} para completar la receta.`
          : 'Hay cantidades o unidades que conviene revisar antes de confiar en esta comparación.'
    };
  }

  function rawIngredientCount(recipe) {
    return Array.isArray(recipe?.ingredients) ? recipe.ingredients.filter(item => item && typeof item === 'object').length : 0;
  }

  function analyzeRecipes(recipes, pantryRows, pantryApi, today) {
    return (Array.isArray(recipes) ? recipes : []).map(recipe => analyzeRecipe(recipe, pantryRows, pantryApi, today));
  }

  function makeElement(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function clearDecorations() {
    const host = $('nutritionRecipeList');
    if (!host) return;
    host.querySelectorAll('[data-e46-availability-badge], [data-e46-availability-detail]').forEach(node => node.remove());
    host.querySelectorAll('[data-recipe-card]').forEach(card => { card.hidden = false; card.removeAttribute('data-e46-availability'); });
  }

  function setStatus(message, kind = 'info') {
    const status = $('e46RecipePantryStatus');
    if (!status) return;
    if (status.textContent !== message) status.textContent = message;
    status.dataset.state = kind;
    status.setAttribute('role', kind === 'error' ? 'alert' : 'status');
  }

  function updateSummary() {
    const values = { available: 0, partial: 0, review: 0 };
    for (const row of analysisByRecipe.values()) values[row.status] = (values[row.status] || 0) + 1;
    for (const [key, value] of Object.entries(values)) {
      const node = $(`e46RecipePantryCount-${key}`);
      if (node) node.textContent = String(value);
    }
  }

  function setDetail(card, result) {
    const main = card.querySelector('.nutrition-recipe-card-main') || card;
    let badge = card.querySelector('[data-e46-availability-badge]');
    if (!badge) {
      badge = makeElement('span', 'e46-recipe-availability-badge');
      badge.dataset.e46AvailabilityBadge = 'true';
      main.appendChild(badge);
    }
    badge.className = `e46-recipe-availability-badge is-${result.status}`;
    const labels = { available: 'Disponible con tu despensa', partial: `Faltan ${result.shortages.length} ingrediente${result.shortages.length === 1 ? '' : 's'}`, review: 'Revisar datos' };
    const badgeLabel = labels[result.status] || 'Disponibilidad no confirmada';
    if (badge.textContent !== badgeLabel) badge.textContent = badgeLabel;
    badge.setAttribute('aria-label', `Disponibilidad: ${labels[result.status] || 'no confirmada'}`);

    let detail = card.querySelector('[data-e46-availability-detail]');
    if (!detail) {
      detail = makeElement('small', 'e46-recipe-availability-detail');
      detail.dataset.e46AvailabilityDetail = 'true';
      main.appendChild(detail);
    }
    const pieces = [];
    if (result.shortages.length) {
      const missing = result.shortages.slice(0, 4).map(item => `${item.name} (${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3 }).format(item.quantity)} ${item.unit})`);
      pieces.push(`Falta: ${missing.join(', ')}${result.shortages.length > 4 ? ` y ${result.shortages.length - 4} más` : ''}`);
    }
    if (result.unknown.length) pieces.push(`Por revisar: ${result.unknown.slice(0, 4).join(', ')}${result.unknown.length > 4 ? ` y ${result.unknown.length - 4} más` : ''}`);
    if (!pieces.length) pieces.push(result.message);
    const detailText = pieces.join(' · ');
    if (detail.textContent !== detailText) detail.textContent = detailText;
  }

  function decorateCards() {
    const host = $('nutritionRecipeList');
    if (!host || !active || !analysisByRecipe.size) return;
    const cards = [...host.querySelectorAll('[data-recipe-card]')];
    let visible = 0;
    for (const card of cards) {
      const id = String(card.dataset.recipeCard || '');
      const result = analysisByRecipe.get(id);
      if (!result) {
        card.hidden = false;
        continue;
      }
      setDetail(card, result);
      card.dataset.e46Availability = result.status;
      card.hidden = currentFilter !== 'all' && result.status !== currentFilter;
      if (!card.hidden) visible += 1;
    }
    const filterStatus = $('e46RecipePantryFilterStatus');
    if (filterStatus) {
      const total = cards.length;
      const message = currentFilter === 'all'
        ? `Sin filtro adicional de disponibilidad. Se mantienen la búsqueda y los filtros habituales (${visible} tarjeta${visible === 1 ? '' : 's'} visible${visible === 1 ? '' : 's'}).`
        : `Mostrando ${visible} de ${total} tarjetas actuales con el estado seleccionado; la búsqueda y los filtros habituales también se mantienen.`;
      if (filterStatus.textContent !== message) filterStatus.textContent = message;
    }
  }

  function renderPanelSummary(recipes, rows) {
    updateSummary();
    const inventoryNote = $('e46RecipePantryInventoryNote');
    if (inventoryNote) {
      const activeRows = (Array.isArray(rows) ? rows : []).filter(row => row && row.is_archived !== true);
      inventoryNote.textContent = activeRows.length
        ? `Comparación de solo lectura con ${activeRows.length} registros activos de despensa. No se descuenta ni reserva stock.`
        : 'No hay existencias activas registradas. Las recetas se mostrarán como faltantes o con datos por revisar; no se modificó el inventario.';
    }
    const filter = $('e46RecipeAvailabilityFilter');
    if (filter) filter.disabled = !(Array.isArray(recipes) && recipes.length);
  }

  async function runAnalysis() {
    if (busy || !panel) return;
    busy = true;
    const refresh = $('e46RecipePantryRefresh');
    try {
      const uid = ownerId();
      const api = getPantryApi();
      const data = window.AgendaNutritionData;
      if (!data || typeof data.loadRecipes !== 'function') throw new Error('El módulo de recetas no está disponible. Recargá la aplicación.');
      if (refresh) refresh.disabled = true;
      panel.setAttribute('aria-busy', 'true');
      setStatus('Consultando las recetas y la despensa de tu cuenta…');
      const [recipes, stockRows] = await Promise.all([data.loadRecipes(), api.getRows(uid, false)]);
      if (ownerId() !== uid) throw new Error('La cuenta activa cambió durante la consulta. No se mostrarán resultados de la cuenta anterior.');
      const next = new Map(analyzeRecipes(recipes, stockRows, api).map(row => [String(row.id), row]));
      analysisByRecipe = next;
      lastOwner = uid;
      renderPanelSummary(recipes, stockRows);
      if (!recipes.length) setStatus('Todavía no hay recetas guardadas para comparar. Podés guardar una desde el editor de comidas.', 'info');
      else setStatus(`Disponibilidad calculada para ${recipes.length} recetas. Las coincidencias requieren nombre exacto y unidad/preparación compatible.`, 'success');
      decorateCards();
    } catch (error) {
      analysisByRecipe = new Map();
      clearDecorations();
      for (const key of ['available', 'partial', 'review']) {
        const count = $(`e46RecipePantryCount-${key}`);
        if (count) count.textContent = '—';
      }
      const inventoryNote = $('e46RecipePantryInventoryNote');
      if (inventoryNote) inventoryNote.textContent = '';
      const filter = $('e46RecipeAvailabilityFilter');
      if (filter) filter.disabled = true;
      const filterStatus = $('e46RecipePantryFilterStatus');
      if (filterStatus) filterStatus.textContent = '';
      setStatus(`No se pudo verificar la disponibilidad: ${error?.message || 'error desconocido'}. No se modificó el inventario ni la lista de compras.`, 'error');
    } finally {
      busy = false;
      if (refresh) refresh.disabled = false;
      if (panel) panel.setAttribute('aria-busy', 'false');
    }
  }

  function deactivate() {
    active = false;
    currentFilter = 'all';
    analysisByRecipe = new Map();
    clearDecorations();
    if (panel) panel.hidden = true;
    const button = $('e46RecipePantryToggle');
    if (button) {
      button.textContent = '🥫 Comprobar con mi despensa';
      button.setAttribute('aria-pressed', 'false');
    }
    const filter = $('e46RecipeAvailabilityFilter');
    if (filter) filter.value = 'all';
  }

  function createPanel(toolbar, list) {
    if ($('e46RecipePantryPanel')) return $('e46RecipePantryPanel');
    const section = makeElement('section', 'e46-recipe-pantry-panel');
    section.id = 'e46RecipePantryPanel';
    section.setAttribute('aria-labelledby', 'e46RecipePantryTitle');
    section.hidden = true;
    section.innerHTML = `
      <div class="e46-recipe-pantry-heading">
        <div><h4 id="e46RecipePantryTitle">Disponibilidad de recetas</h4><p>Compara los ingredientes con tus existencias vigentes, sin descontarlas ni modificar compras.</p></div>
        <button type="button" class="nutrition-advanced-secondary" id="e46RecipePantryHide">Ocultar</button>
      </div>
      <div class="e46-recipe-pantry-stats" aria-label="Resumen de disponibilidad">
        <div class="e46-recipe-pantry-stat is-available"><span>Disponibles</span><strong id="e46RecipePantryCount-available">—</strong></div>
        <div class="e46-recipe-pantry-stat is-partial"><span>Faltan ingredientes</span><strong id="e46RecipePantryCount-partial">—</strong></div>
        <div class="e46-recipe-pantry-stat is-review"><span>Por revisar</span><strong id="e46RecipePantryCount-review">—</strong></div>
      </div>
      <div class="e46-recipe-pantry-controls">
        <label for="e46RecipeAvailabilityFilter">Filtrar recetas<select id="e46RecipeAvailabilityFilter" class="input"><option value="all">Todas</option><option value="available">Disponibles con mi despensa</option><option value="partial">Faltan ingredientes</option><option value="review">Datos por revisar</option></select></label>
        <button type="button" class="nutrition-advanced-secondary" id="e46RecipePantryRefresh">Actualizar disponibilidad</button>
      </div>
      <p class="e46-recipe-pantry-note" id="e46RecipePantryInventoryNote"></p>
      <p class="e46-recipe-pantry-status" id="e46RecipePantryStatus" role="status" aria-live="polite" aria-atomic="true">La comparación es de solo lectura.</p>
      <p class="e46-recipe-pantry-filter-status" id="e46RecipePantryFilterStatus" role="status" aria-live="polite"></p>`;
    list.parentNode.insertBefore(section, list);
    section.querySelector('#e46RecipePantryHide').addEventListener('click', deactivate);
    section.querySelector('#e46RecipePantryRefresh').addEventListener('click', runAnalysis);
    section.querySelector('#e46RecipeAvailabilityFilter').addEventListener('change', event => {
      currentFilter = event.target.value;
      decorateCards();
    });
    panel = section;
    return section;
  }

  function attachToRecipeModal() {
    const modal = $('nutritionAdvancedModal');
    const list = $('nutritionRecipeList');
    const toolbar = modal?.querySelector('.nutrition-recipe-list-toolbar');
    if (!modal || !list || !toolbar) return;
    if (attachedModal === modal && $('e46RecipePantryToggle')) return;
    attachedModal = modal;
    const toggle = makeElement('button', 'nutrition-advanced-secondary e46-recipe-pantry-toggle', '🥫 Comprobar con mi despensa');
    toggle.type = 'button';
    toggle.id = 'e46RecipePantryToggle';
    toggle.setAttribute('aria-pressed', 'false');
    toggle.title = 'Comparar ingredientes de las recetas con existencias activas, sin descontar stock';
    toolbar.appendChild(toggle);
    const section = createPanel(toolbar, list);
    toggle.addEventListener('click', async () => {
      if (active) {
        deactivate();
        return;
      }
      active = true;
      section.hidden = false;
      toggle.textContent = 'Ocultar disponibilidad';
      toggle.setAttribute('aria-pressed', 'true');
      currentFilter = 'all';
      const filter = $('e46RecipeAvailabilityFilter');
      if (filter) filter.value = 'all';
      await runAnalysis();
    });
    // Actualiza los estados cuando la lista original se vuelve a dibujar al buscar o filtrar.
    if (listObserver) listObserver.disconnect();
    listObserver = new MutationObserver(() => {
      attachToolbarIfNeeded();
      decorateCards();
    });
    listObserver.observe(list, { childList: true, subtree: true });
  }

  function attachToolbarIfNeeded() {
    const modal = $('nutritionAdvancedModal');
    if (!modal || !modal.contains($('nutritionRecipeList'))) return;
    if (!$('e46RecipePantryToggle')) {
      const toolbar = modal.querySelector('.nutrition-recipe-list-toolbar');
      const list = $('nutritionRecipeList');
      if (toolbar && list) attachToRecipeModal();
    }
  }

  function bind() {
    if (bodyObserver) bodyObserver.disconnect();
    bodyObserver = new MutationObserver(() => {
      const modal = $('nutritionAdvancedModal');
      const recipesOpen = !!(modal && modal.querySelector('#nutritionRecipeList'));
      if (recipesOpen) attachToolbarIfNeeded();
      else if (attachedModal && !attachedModal.isConnected) {
        if (listObserver) listObserver.disconnect();
        listObserver = null;
        attachedModal = null;
        panel = null;
        analysisByRecipe = new Map();
        active = false;
        busy = false;
        currentFilter = 'all';
      }
    });
    if (document.body) bodyObserver.observe(document.body, { childList: true, subtree: true });
    attachToolbarIfNeeded();
    document.addEventListener('click', event => {
      if (event.target?.closest?.('#nutritionOpenRecipesBtn')) setTimeout(attachToolbarIfNeeded, 0);
    }, true);
    const supabase = window.sb;
    if (supabase?.auth?.onAuthStateChange && !window.__agendaE46RecipePantryAuthBound) {
      window.__agendaE46RecipePantryAuthBound = true;
      supabase.auth.onAuthStateChange(() => {
        const nextOwner = clean(window.currentUser?.id);
        if (lastOwner && nextOwner !== lastOwner) {
          deactivate();
          lastOwner = nextOwner;
          if ($('e46RecipePantryStatus')) setStatus('Cambió la cuenta. Volvé a comprobar la disponibilidad para cargar los datos correspondientes.', 'info');
        }
      });
    }
  }

  window.AgendaNutritionPantryRecipeAssistantE46 = Object.freeze({
    normalize,
    aggregateRequirements,
    analyzeRecipe,
    analyzeRecipes,
    argentinaToday
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
  else bind();
})();
