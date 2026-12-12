/* AgendaFICH E48 — planificar varias recetas y consolidar ingredientes faltantes.
   Solo lectura: consulta recetas y despensa; no modifica stock, movimientos ni compras. */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const clean = value => String(value ?? '').trim();
  const toNumber = value => {
    if (value === null || value === undefined || clean(value) === '') return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  };
  const round = value => Math.round((Number(value) + Number.EPSILON) * 1000) / 1000;
  const normalizeFallback = value => clean(value).toLocaleLowerCase('es-AR').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');

  let observer = null;
  let plannerHost = null;
  let plannerDetails = null;
  let lastOwner = '';
  let busy = false;
  let recipes = [];
  let selection = new Set();
  let portionTargets = new Map();
  let lastPlan = null;
  let dataLoaded = false;
  let authBound = false;
  let stateRevision = 0;
  let observedToggle = null;
  let observedRefreshButton = null;

  function ownerId() {
    const id = clean(window.currentUser?.id);
    if (!id) throw new Error('Iniciá sesión para planificar recetas con tu despensa.');
    return id;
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

  function validIsoDate(value) {
    const text = clean(value);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
    const date = new Date(`${text}T00:00:00.000Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === text;
  }

  function buildCombinedPlan(allRecipes, pantryRows, selectedIds, pantryApi, assistantApi, today, plannedPortions = new Map()) {
    if (!pantryApi || typeof pantryApi.canonicalUnit !== 'function' || typeof pantryApi.dimension !== 'function' || typeof pantryApi.factor !== 'function') {
      throw new Error('La conversión de unidades de despensa no está disponible. Recargá la aplicación.');
    }
    if (!assistantApi || typeof assistantApi.aggregateRequirements !== 'function') {
      throw new Error('El módulo de comparación de recetas no está disponible. Recargá la aplicación.');
    }
    if (!validIsoDate(today)) throw new Error('No se pudo comprobar la fecha para validar existencias.');
    const selected = new Set(Array.from(selectedIds || []).map(value => clean(value)).filter(Boolean));
    if (!selected.size) throw new Error('Elegí al menos una receta para calcular los faltantes.');

    const selectedRecipes = (Array.isArray(allRecipes) ? allRecipes : [])
      .filter(recipe => selected.has(clean(recipe?.id)) && clean(recipe?.id));
    if (selectedRecipes.length !== selected.size) {
      throw new Error('Una o más recetas seleccionadas ya no están disponibles. Actualizá la lista y volvé a seleccionar.');
    }

    const getPlannedPortions = recipeId => {
      if (plannedPortions instanceof Map) return plannedPortions.has(recipeId) ? plannedPortions.get(recipeId) : undefined;
      if (plannedPortions && typeof plannedPortions === 'object' && Object.prototype.hasOwnProperty.call(plannedPortions, recipeId)) return plannedPortions[recipeId];
      return undefined;
    };
    const portionInfo = new Map();
    const scaledRecipes = selectedRecipes.map(recipe => {
      const storedYield = toNumber(recipe?.servings);
      const baseValid = storedYield !== null && storedYield >= 0.1 && storedYield <= 1000;
      const baseServings = baseValid ? storedYield : 1;
      const rawTarget = getPlannedPortions(clean(recipe.id));
      const targetServings = rawTarget === undefined ? baseServings : toNumber(rawTarget);
      if (targetServings === null || targetServings < 0.1 || targetServings > 1000) {
        throw new Error(`Ingresá entre 0,1 y 1000 porciones para «${clean(recipe.name) || 'Receta sin nombre'}».`);
      }
      const scaleFactor = targetServings / baseServings;
      if (!Number.isFinite(scaleFactor) || scaleFactor < 0.01 || scaleFactor > 100) {
        throw new Error(`El ajuste de «${clean(recipe.name) || 'Receta sin nombre'}» no puede reducir ni multiplicar el rendimiento más de 100 veces. Revisá las porciones.`);
      }
      portionInfo.set(clean(recipe.id), {
        recipeId: clean(recipe.id), name: clean(recipe.name) || 'Receta sin nombre',
        baseServings, plannedServings: round(targetServings), scaleFactor: round(scaleFactor),
        baselineAssumed: !baseValid
      });
      const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients.map(ingredient => {
        if (!ingredient || typeof ingredient !== 'object') return ingredient;
        const quantity = toNumber(ingredient.quantity);
        const unknown = ingredient.quantity_known === false || ingredient.quantityKnown === false;
        if (unknown || quantity === null || quantity <= 0) return { ...ingredient };
        const scaled = quantity * scaleFactor;
        if (!Number.isFinite(scaled) || scaled <= 0 || scaled > 1e9) {
          throw new Error(`El ajuste de porciones genera una cantidad no válida en «${clean(ingredient.name) || 'un ingrediente'}» de la receta «${clean(recipe.name) || 'sin nombre'}».`);
        }
        return { ...ingredient, quantity: Math.round((scaled + Number.EPSILON) * 1e6) / 1e6 };
      }) : [];
      return { ...recipe, ingredients };
    });

    const stock = (Array.isArray(pantryRows) ? pantryRows : []).map((row, index) => {
      const quantity = toNumber(row?.quantity);
      const rawUnit = clean(row?.unit);
      let unit = '';
      let dimension = 'unknown';
      let factor = NaN;
      try {
        unit = rawUnit ? pantryApi.canonicalUnit(rawUnit) : '';
        dimension = unit ? pantryApi.dimension(unit) : 'unknown';
        factor = unit ? Number(pantryApi.factor(unit)) : NaN;
      } catch (_) { /* La unidad no es convertible; se excluye de la disponibilidad medible. */ }
      const expires = clean(row?.expires_on || row?.expiresOn);
      const expiryValid = !expires || validIsoDate(expires);
      const usable = !!row && row.is_archived !== true && quantity !== null && quantity > 0 && !!unit &&
        Number.isFinite(factor) && factor > 0 && dimension !== 'unknown' && expiryValid && (!expires || expires >= today);
      return {
        index, row, nameKey: normalize(row?.name, pantryApi), brandKey: normalize(row?.brand, pantryApi),
        preparation: canonicalPreparation(row?.preparation_state || row?.preparationState, pantryApi),
        unit, dimension, factor, expires, remainingBase: usable ? round(quantity * factor) : 0, usable
      };
    }).filter(lot => lot.usable)
      .sort((a, b) => (a.expires || '9999-12-31').localeCompare(b.expires || '9999-12-31') || a.index - b.index);

    const demandRows = [];
    const unknown = [];
    let rawRequirementCount = 0;
    for (const recipe of scaledRecipes) {
      const recipeName = clean(recipe.name) || 'Receta sin nombre';
      const requirements = assistantApi.aggregateRequirements(recipe, pantryApi);
      if (!requirements.length) {
        unknown.push({ name: 'Ingredientes no registrados', unit: '', brand: '', preparation: '', recipeName, recipeId: clean(recipe.id), reason: 'La receta no contiene ingredientes que se puedan comparar.' });
        continue;
      }
      rawRequirementCount += requirements.length;
      for (const need of requirements) {
        const quantity = toNumber(need?.quantity);
        const known = need?.quantity_known === true && quantity !== null && quantity > 0 &&
          !!clean(need.name) && !!clean(need.unit) && need.dimension !== 'unknown';
        if (!known) {
          let reason = 'Cantidad o unidad desconocida';
          if (!clean(need?.name)) reason = 'Falta el nombre del ingrediente';
          unknown.push({
            name: clean(need?.name) || 'Ingrediente sin nombre', unit: clean(need?.unit), brand: clean(need?.brand),
            preparation: clean(need?.preparation_state), recipeName, recipeId: clean(recipe.id), reason
          });
          continue;
        }
        const portion = portionInfo.get(clean(recipe.id));
        demandRows.push({
          ...need, quantity: round(quantity), recipeName, recipeId: clean(recipe.id),
          plannedServings: portion.plannedServings, baseServings: portion.baseServings,
          scaleFactor: portion.scaleFactor, baselineAssumed: portion.baselineAssumed
        });
      }
    }

    // Reservamos primero de forma lógica (solo en memoria) lo que exige una marca específica.
    // De esta manera una necesidad genérica no consume stock que solo satisface una marca explícita.
    demandRows.sort((a, b) => Number(!!b.brand) - Number(!!a.brand) ||
      normalize(a.name, pantryApi).localeCompare(normalize(b.name, pantryApi), 'es-AR') ||
      a.recipeName.localeCompare(b.recipeName, 'es-AR'));

    const shortagesByKey = new Map();
    let coveredCount = 0;
    let partialCount = 0;
    for (const need of demandRows) {
      let remaining = Number(need.quantity);
      for (const lot of stock) {
        if (!lot.usable || lot.remainingBase <= 0) continue;
        if (lot.nameKey !== normalize(need.name, pantryApi)) continue;
        if (need.brand && lot.brandKey !== normalize(need.brand, pantryApi)) continue;
        if (lot.preparation !== need.preparation_state) continue;
        if (lot.dimension !== need.dimension) continue;
        if (String(need.dimension).startsWith('custom:') && lot.unit !== need.sourceUnit) continue;
        const take = Math.min(remaining, lot.remainingBase);
        if (!(take > 0)) continue;
        remaining = Math.max(0, round(remaining - take));
        lot.remainingBase = Math.max(0, round(lot.remainingBase - take));
        if (remaining <= 0.0005) { remaining = 0; break; }
      }
      if (remaining <= 0.0005) {
        coveredCount += 1;
        continue;
      }
      partialCount += 1;
      const dimension = clean(need.dimension) || 'unknown';
      const key = JSON.stringify([
        normalize(need.name, pantryApi), normalize(need.brand, pantryApi), need.preparation_state,
        dimension, String(dimension).startsWith('custom:') ? need.sourceUnit : ''
      ]);
      let item = shortagesByKey.get(key);
      if (!item) {
        item = {
          name: clean(need.name) || 'Ingrediente sin nombre', quantity: 0, unit: clean(need.unit),
          brand: clean(need.brand), preparation: clean(need.preparation_state), dimension,
          sources: new Set(), sourceRecipeIds: new Set(), sourceQuantities: 0
        };
        shortagesByKey.set(key, item);
      }
      item.quantity = round(item.quantity + remaining);
      item.sourceQuantities += 1;
      item.sources.add(need.recipeName);
      if (need.recipeId) item.sourceRecipeIds.add(clean(need.recipeId));
    }

    const shortages = [...shortagesByKey.values()].map(item => ({
      ...item, quantity: round(item.quantity), sources: [...item.sources].sort((a, b) => a.localeCompare(b, 'es-AR')),
      sourceRecipeIds: [...item.sourceRecipeIds].sort((a, b) => a.localeCompare(b, 'es-AR'))
    })).sort((a, b) => normalize(a.name, pantryApi).localeCompare(normalize(b.name, pantryApi), 'es-AR') || a.unit.localeCompare(b.unit));
    unknown.sort((a, b) => normalize(a.name, pantryApi).localeCompare(normalize(b.name, pantryApi), 'es-AR') || a.recipeName.localeCompare(b.recipeName, 'es-AR'));

    return {
      selectedRecipeCount: selectedRecipes.length,
      selectedRecipeNames: selectedRecipes.map(recipe => clean(recipe.name) || 'Receta sin nombre'),
      recipePortions: selectedRecipes.map(recipe => portionInfo.get(clean(recipe.id))),
      rawRequirementCount,
      knownRequirementCount: demandRows.length,
      coveredCount,
      partialCount,
      shortages,
      unknown,
      generatedOn: today,
      stockRowsConsidered: stock.length,
      isComplete: shortages.length === 0 && unknown.length === 0
    };
  }

  // E51: reconstruye la propuesta con recetas y existencias actuales justo antes
  // de entrar al flujo de revisión de compras. Nunca utiliza datos del DOM como fuente.
  async function buildShoppingSource(expectedOwner, selectedIds, plannedPortions = {}) {
    const uid = ownerId();
    if (uid !== clean(expectedOwner)) throw new Error('La cuenta cambió. Volvé a abrir el Plan de cocina con la cuenta correcta.');
    const ids = [...new Set((Array.isArray(selectedIds) ? selectedIds : []).map(clean).filter(Boolean))];
    if (!ids.length || ids.length > 100) throw new Error('La selección de recetas está vacía o supera el límite seguro. Volvé a calcular el Plan de cocina.');
    const { recipes: latestRecipes, stockRows, pantryApi } = await fetchSourceData(uid);
    const assistantApi = window.AgendaNutritionPantryRecipeAssistantE46;
    if (!assistantApi || typeof assistantApi.argentinaToday !== 'function') throw new Error('El comparador de recetas no está disponible. Recargá la aplicación.');
    const plan = buildCombinedPlan(latestRecipes, stockRows, ids, pantryApi, assistantApi, assistantApi.argentinaToday(), plannedPortions);
    if (ownerId() !== uid) throw new Error('La cuenta cambió durante la verificación. No se transfirió ninguna compra.');
    const signature = JSON.stringify({
      recipePortions: (plan.recipePortions || []).map(row => ({ recipeId: row.recipeId, plannedServings: row.plannedServings, baseServings: row.baseServings, scaleFactor: row.scaleFactor, baselineAssumed: row.baselineAssumed })),
      shortages: (plan.shortages || []).map(row => ({ name: row.name, brand: row.brand, quantity: row.quantity, unit: row.unit, preparation: row.preparation, sources: row.sources, sourceRecipeIds: row.sourceRecipeIds })),
      unknown: (plan.unknown || []).map(row => ({ name: row.name, unit: row.unit, brand: row.brand, preparation: row.preparation, recipeId: row.recipeId, reason: row.reason }))
    });
    return { plan, signature };
  }

  function getShoppingContext() {
    const uid = ownerId();
    if (!lastPlan || !dataLoaded || uid !== lastOwner || !selection.size || selection.size !== lastPlan.selectedRecipeCount) {
      throw new Error('Primero calculá los faltantes del Plan de cocina. El resultado anterior no está vigente.');
    }
    const ids = [...selection].filter(id => recipes.some(recipe => clean(recipe.id) === id));
    if (ids.length !== selection.size) throw new Error('Una receta seleccionada ya no está disponible. Actualizá y calculá de nuevo.');
    const portions = {};
    for (const id of ids) {
      const value = toNumber(portionTargets.get(id));
      if (value === null || value < 0.1 || value > 1000) throw new Error('Revisá las porciones antes de enviar el plan a compras.');
      portions[id] = value;
    }
    return { owner: uid, recipeIds: ids, plannedPortions: portions };
  }

  function csvCell(value) {
    const text = String(value ?? '');
    return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  function planToCsv(plan) {
    const rows = [['Tipo', 'Ingrediente', 'Cantidad faltante', 'Unidad', 'Marca', 'Preparación', 'Recetas', 'Observación']];
    for (const portion of plan?.recipePortions || []) rows.push([
      'Porciones planificadas', portion.name, '', 'porciones', '', '', portion.name,
      `Objetivo: ${portion.plannedServings}; rendimiento base: ${portion.baseServings}${portion.baselineAssumed ? ' (base asumida por dato ausente)' : ''}; factor de ajuste: ${portion.scaleFactor}x`
    ]);
    for (const item of plan?.shortages || []) rows.push([
      'Faltante', item.name, item.quantity, item.unit, item.brand, item.preparation,
      item.sources.join(', '), 'Cantidad estimada; revisar antes de comprar'
    ]);
    for (const item of plan?.unknown || []) rows.push([
      'Por revisar', item.name, '', item.unit, item.brand, item.preparation, item.recipeName, item.reason
    ]);
    return rows.map(row => row.map(csvCell).join(';')).join('\r\n');
  }

  function planToText(plan) {
    const lines = [
      'AGENDAFICH — LISTA CONSOLIDADA DE FALTANTES',
      `Fecha del análisis: ${plan.generatedOn}`,
      `Recetas seleccionadas (${plan.selectedRecipeCount}): ${plan.selectedRecipeNames.join(', ')}`,
      '', 'PORCIONES A PREPARAR'
    ];
    for (const portion of plan.recipePortions || []) {
      lines.push(`- ${portion.name}: ${portion.plannedServings} porciones (rendimiento base: ${portion.baseServings}${portion.baselineAssumed ? ', base asumida porque la receta no tiene rendimiento registrado' : ''}; factor ${portion.scaleFactor}x).`);
    }
    lines.push('', 'INGREDIENTES FALTANTES');
    if (!plan.shortages.length) lines.push('No se calcularon faltantes para ingredientes con cantidades conocidas.');
    for (const item of plan.shortages) {
      const amount = `${item.quantity} ${item.unit}`.trim();
      const detail = [item.brand ? `marca ${item.brand}` : '', item.preparation && item.preparation !== 'unspecified' ? item.preparation : '']
        .filter(Boolean).join(' · ');
      lines.push(`- ${item.name}: ${amount}${detail ? ` (${detail})` : ''}. Requerido por: ${item.sources.join(', ')}.`);
    }
    lines.push('', 'DATOS POR REVISAR');
    if (!plan.unknown.length) lines.push('No hay cantidades o unidades marcadas para revisión.');
    for (const item of plan.unknown) lines.push(`- ${item.name}${item.unit ? ` (${item.unit})` : ''} — ${item.recipeName}: ${item.reason}.`);
    lines.push('', 'Estimación de solo lectura. No se modificó la despensa ni la lista oficial de compras.');
    return lines.join('\n');
  }

  function setStatus(message, kind = 'info') {
    const status = $('e48KitchenStatus');
    if (!status) return;
    status.textContent = message;
    status.dataset.kind = kind;
  }

  function showError(message) {
    lastPlan = null;
    const results = $('e48KitchenResults');
    if (results) results.hidden = true;
    for (const id of ['e48KitchenCopy', 'e48KitchenDownload', 'e51KitchenShopping']) {
      const button = $(id);
      if (button) button.disabled = true;
    }
    setStatus(message, 'error');
  }

  function invalidatePlan(message = 'Cambió la selección. Volvé a calcular para actualizar los faltantes.') {
    lastPlan = null;
    const results = $('e48KitchenResults');
    if (results) results.hidden = true;
    for (const id of ['e48KitchenCopy', 'e48KitchenDownload', 'e51KitchenShopping']) {
      const button = $(id);
      if (button) button.disabled = true;
    }
    if (dataLoaded) setStatus(message, 'info');
  }

  function updateSelectionSummary() {
    const target = $('e48KitchenSelectedCount');
    if (target) target.textContent = `${selection.size} receta${selection.size === 1 ? '' : 's'} seleccionada${selection.size === 1 ? '' : 's'}`;
    const calculate = $('e48KitchenCalculate');
    if (calculate) calculate.disabled = selection.size === 0 || busy;
    const selectVisible = $('e48KitchenSelectVisible');
    if (selectVisible) selectVisible.disabled = busy || !recipes.length;
    const clear = $('e48KitchenClearSelection');
    if (clear) clear.disabled = busy || selection.size === 0;
  }

  function visibleRecipes() {
    const query = normalizeFallback($('e48KitchenSearch')?.value || '');
    return recipes.filter(recipe => !query || normalizeFallback(recipe.name).includes(query));
  }

  function renderRecipeChoices() {
    const list = $('e48KitchenRecipeList');
    const empty = $('e48KitchenRecipeEmpty');
    if (!list) return;
    const filtered = visibleRecipes();
    list.replaceChildren();
    let portionCardIndex = 0;
    for (const recipe of filtered) {
      const currentCardIndex = portionCardIndex++;
      const id = clean(recipe.id);
      if (!id) continue;
      const card = document.createElement('div');
      card.className = `e48-kitchen-recipe-choice${selection.has(id) ? ' is-selected' : ''}`;
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.value = id;
      checkbox.checked = selection.has(id);
      checkbox.disabled = busy;
      checkbox.setAttribute('aria-label', `Seleccionar receta ${clean(recipe.name) || 'sin nombre'}`);
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) { selection.add(id); card.classList.add('is-selected'); }
        else { selection.delete(id); card.classList.remove('is-selected'); }
        portionsWrap.hidden = !checkbox.checked;
        invalidatePlan();
        updateSelectionSummary();
      });
      card.addEventListener('click', event => {
        if (event.target === checkbox || event.target.closest('.e49-kitchen-portions-control')) return;
        checkbox.checked = !checkbox.checked;
        checkbox.dispatchEvent(new Event('change', { bubbles: true }));
      });
      const content = document.createElement('span');
      content.className = 'e48-kitchen-recipe-choice-content';
      const title = document.createElement('strong');
      title.textContent = clean(recipe.name) || 'Receta sin nombre';
      const count = Array.isArray(recipe.ingredients) ? recipe.ingredients.length : 0;
      const meta = document.createElement('span');
      const storedYield = toNumber(recipe.servings);
      const baseValid = storedYield !== null && storedYield >= 0.1 && storedYield <= 1000;
      const baseServings = baseValid ? storedYield : 1;
      meta.textContent = `${count} ingrediente${count === 1 ? '' : 's'} registrado${count === 1 ? '' : 's'} · ${baseValid ? `rinde ${baseServings} porciones` : 'rendimiento no registrado'}`;
      content.append(title, meta);
      const portionsWrap = document.createElement('div');
      portionsWrap.className = 'e49-kitchen-portions-control';
      portionsWrap.hidden = !selection.has(id);
      const portionsLabel = document.createElement('label');
      const portionsInput = document.createElement('input');
      portionsInput.type = 'number';
      portionsInput.min = '0.1';
      portionsInput.max = '1000';
      portionsInput.step = '0.1';
      portionsInput.inputMode = 'decimal';
      portionsInput.id = `e49KitchenPortions${currentCardIndex}`;
      portionsInput.value = String(portionTargets.has(id) ? portionTargets.get(id) : baseServings);
      portionsInput.disabled = busy;
      portionsInput.setAttribute('aria-label', `Porciones a preparar para ${clean(recipe.name) || 'receta sin nombre'}`);
      portionsLabel.htmlFor = portionsInput.id;
      portionsLabel.textContent = 'Porciones a preparar';
      const hint = document.createElement('small');
      hint.textContent = baseValid ? `Rendimiento de la receta: ${baseServings} porciones.` : 'Sin rendimiento guardado: se toma 1 porción como base y se indica en el resultado.';
      portionsInput.addEventListener('input', () => {
        portionTargets.set(id, portionsInput.value);
        invalidatePlan('Cambió la cantidad de porciones. Volvé a calcular antes de usar los faltantes.');
      });
      portionsWrap.append(portionsLabel, portionsInput, hint);
      card.append(checkbox, content, portionsWrap);
      list.appendChild(card);
    }
    if (empty) {
      empty.hidden = filtered.length > 0;
      empty.textContent = recipes.length
        ? 'No hay recetas que coincidan con esa búsqueda.'
        : 'Todavía no se han cargado recetas. Actualizá la lista para comenzar.';
    }
    updateSelectionSummary();
  }

  async function fetchSourceData(expectedOwner) {
    const pantryApi = window.AgendaNutritionPantry;
    const dataApi = window.AgendaNutritionData;
    if (!pantryApi || typeof pantryApi.getRows !== 'function') throw new Error('La despensa no está disponible. Recargá la aplicación.');
    if (!dataApi || typeof dataApi.loadRecipes !== 'function') throw new Error('El catálogo de recetas no está disponible. Recargá la aplicación.');
    const [loadedRecipes, stockRows] = await Promise.all([dataApi.loadRecipes(), pantryApi.getRows(expectedOwner, false)]);
    if (ownerId() !== expectedOwner) throw new Error('La cuenta cambió durante la consulta. Se descartaron los resultados anteriores.');
    return { recipes: Array.isArray(loadedRecipes) ? loadedRecipes.filter(row => row && clean(row.id)) : [], stockRows, pantryApi };
  }

  async function loadChoices() {
    if (busy) return;
    busy = true;
    const revision = stateRevision;
    const refresh = $('e48KitchenRefresh');
    if (refresh) refresh.disabled = true;
    const calculate = $('e48KitchenCalculate');
    if (calculate) calculate.disabled = true;
    const list = $('e48KitchenRecipeList');
    if (list) list.setAttribute('aria-busy', 'true');
    renderRecipeChoices();
    setStatus('Actualizando recetas y despensa…');
    try {
      const uid = ownerId();
      const { recipes: nextRecipes } = await fetchSourceData(uid);
      if (revision !== stateRevision) throw new Error('El panel cambió mientras se actualizaban los datos. Volvé a intentarlo.');
      recipes = nextRecipes;
      selection = new Set([...selection].filter(id => recipes.some(recipe => clean(recipe.id) === id)));
      const liveIds = new Set(recipes.map(recipe => clean(recipe.id)));
      for (const id of portionTargets.keys()) if (!liveIds.has(id)) portionTargets.delete(id);
      for (const recipe of recipes) {
        const id = clean(recipe.id);
        if (!portionTargets.has(id)) {
          const stored = toNumber(recipe.servings);
          portionTargets.set(id, stored !== null && stored >= 0.1 && stored <= 1000 ? String(stored) : '1');
        }
      }
      dataLoaded = true;
      lastOwner = uid;
      renderRecipeChoices();
      invalidatePlan('Lista actualizada. Elegí las recetas que querés preparar y calculá los faltantes.');
      setStatus(`Se cargaron ${recipes.length} receta${recipes.length === 1 ? '' : 's'} de la cuenta actual.`, 'success');
    } catch (error) {
      recipes = [];
      selection = new Set();
      dataLoaded = false;
      renderRecipeChoices();
      showError(`No se pudo actualizar la lista: ${error?.message || 'error desconocido'}. No se modificaron los datos.`);
    } finally {
      busy = false;
      if (refresh) refresh.disabled = false;
      if (list) list.setAttribute('aria-busy', 'false');
      renderRecipeChoices();
    }
  }

  function renderPlan(plan) {
    const results = $('e48KitchenResults');
    const summary = $('e48KitchenSummary');
    const shortageList = $('e48KitchenShortageList');
    const unknownList = $('e48KitchenUnknownList');
    const unknownHeading = $('e48KitchenUnknownHeading');
    const portionList = $('e49KitchenPortionsSummary');
    if (!results || !summary || !shortageList || !unknownList || !unknownHeading) return;
    const adjustedCount = (plan.recipePortions || []).filter(item => Math.abs(item.scaleFactor - 1) > 0.0001).length;
    summary.textContent = `${plan.selectedRecipeCount} receta${plan.selectedRecipeCount === 1 ? '' : 's'} · ${adjustedCount} con porciones ajustadas · ${plan.knownRequirementCount} requisito${plan.knownRequirementCount === 1 ? '' : 's'} con cantidades medibles · ${plan.coveredCount} cubierto${plan.coveredCount === 1 ? '' : 's'} por la despensa · ${plan.shortages.length} faltante${plan.shortages.length === 1 ? '' : 's'} agrupado${plan.shortages.length === 1 ? '' : 's'} · ${plan.unknown.length} por revisar.`;
    if (portionList) {
      portionList.replaceChildren();
      for (const portion of plan.recipePortions || []) {
        const item = document.createElement('li');
        item.className = 'e49-kitchen-portion-summary-item';
        const name = document.createElement('strong');
        name.textContent = portion.name;
        const description = document.createElement('span');
        description.textContent = `${portion.plannedServings} porciones objetivo · base ${portion.baseServings} · ajuste ${portion.scaleFactor}×${portion.baselineAssumed ? ' · base asumida por falta de rendimiento guardado' : ''}`;
        item.append(name, description);
        portionList.appendChild(item);
      }
    }
    shortageList.replaceChildren();
    for (const item of plan.shortages) {
      const li = document.createElement('li');
      li.className = 'e48-kitchen-result-item';
      const name = document.createElement('strong');
      name.textContent = item.name;
      const amount = document.createElement('span');
      amount.className = 'e48-kitchen-result-amount';
      amount.textContent = `Faltan ${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3 }).format(item.quantity)} ${item.unit}`.trim();
      const meta = document.createElement('span');
      const attributes = [];
      if (item.brand) attributes.push(`Marca: ${item.brand}`);
      if (item.preparation && item.preparation !== 'unspecified') attributes.push(`Preparación: ${item.preparation}`);
      attributes.push(`Para: ${item.sources.join(', ')}`);
      meta.textContent = attributes.join(' · ');
      li.append(name, amount, meta);
      shortageList.appendChild(li);
    }
    const shortageEmpty = $('e48KitchenShortageEmpty');
    if (shortageEmpty) {
      shortageEmpty.hidden = plan.shortages.length > 0;
      shortageEmpty.textContent = plan.unknown.length
        ? 'No hay faltantes calculables con cantidades conocidas; revisá los datos señalados abajo.'
        : 'La despensa cubre los ingredientes medibles de las recetas seleccionadas.';
    }
    unknownList.replaceChildren();
    for (const item of plan.unknown) {
      const li = document.createElement('li');
      li.textContent = `${item.name}${item.unit ? ` (${item.unit})` : ''} — ${item.recipeName}: ${item.reason}.`;
      unknownList.appendChild(li);
    }
    unknownHeading.hidden = plan.unknown.length === 0;
    unknownList.hidden = plan.unknown.length === 0;
    results.hidden = false;
    const copy = $('e48KitchenCopy');
    const download = $('e48KitchenDownload');
    const shopping = $('e51KitchenShopping');
    if (copy) copy.disabled = false;
    if (download) download.disabled = false;
    if (shopping) shopping.disabled = false;
    if (plan.isComplete) setStatus('Plan listo: las cantidades medibles están cubiertas por la despensa. No se modificó el inventario.', 'success');
    else if (plan.shortages.length && plan.unknown.length) setStatus('Plan listo con faltantes y datos por revisar. La lista es una estimación; verificá cantidades y unidades antes de comprar.', 'warning');
    else if (plan.shortages.length) setStatus('Lista consolidada lista para revisar, copiar o descargar. No se modificó la lista oficial de compras.', 'success');
    else setStatus('No hay faltantes calculables con cantidades conocidas, pero algunos ingredientes necesitan revisión.', 'warning');
  }

  async function calculatePlan() {
    if (busy) return;
    if (!selection.size) {
      setStatus('Elegí al menos una receta antes de calcular los faltantes.', 'warning');
      return;
    }
    busy = true;
    const revision = stateRevision;
    const calculate = $('e48KitchenCalculate');
    const refresh = $('e48KitchenRefresh');
    if (calculate) calculate.disabled = true;
    if (refresh) refresh.disabled = true;
    const list = $('e48KitchenRecipeList');
    if (list) list.setAttribute('aria-busy', 'true');
    renderRecipeChoices();
    $('e48KitchenResults')?.setAttribute('aria-busy', 'true');
    invalidatePlan('Consultando las existencias actuales para no usar un cálculo desactualizado…');
    try {
      const uid = ownerId();
      const { recipes: latestRecipes, stockRows, pantryApi } = await fetchSourceData(uid);
      if (revision !== stateRevision) throw new Error('El panel cambió mientras se calculaban los faltantes. Volvé a calcular.');
      const assistantApi = window.AgendaNutritionPantryRecipeAssistantE46;
      if (!assistantApi || typeof assistantApi.argentinaToday !== 'function') throw new Error('El comparador de recetas no está disponible. Recargá la aplicación.');
      const plan = buildCombinedPlan(latestRecipes, stockRows, selection, pantryApi, assistantApi, assistantApi.argentinaToday(), portionTargets);
      if (ownerId() !== uid) throw new Error('La cuenta cambió durante el cálculo. Se descartaron los resultados anteriores.');
      recipes = latestRecipes;
      selection = new Set([...selection].filter(id => recipes.some(recipe => clean(recipe.id) === id)));
      if (selection.size !== plan.selectedRecipeCount) throw new Error('Una receta seleccionada dejó de estar disponible. Actualizá la lista e intentá de nuevo.');
      lastOwner = uid;
      dataLoaded = true;
      lastPlan = plan;
      renderRecipeChoices();
      renderPlan(plan);
    } catch (error) {
      lastPlan = null;
      const results = $('e48KitchenResults');
      if (results) results.hidden = true;
      if ($('e48KitchenCopy')) $('e48KitchenCopy').disabled = true;
      if ($('e48KitchenDownload')) $('e48KitchenDownload').disabled = true;
      if ($('e51KitchenShopping')) $('e51KitchenShopping').disabled = true;
      setStatus(`No se pudo calcular la lista: ${error?.message || 'error desconocido'}. No se modificaron la despensa ni las compras.`, 'error');
    } finally {
      busy = false;
      if (calculate) calculate.disabled = selection.size === 0;
      if (refresh) refresh.disabled = false;
      if (list) list.setAttribute('aria-busy', 'false');
      $('e48KitchenResults')?.setAttribute('aria-busy', 'false');
      updateSelectionSummary();
      renderRecipeChoices();
    }
  }

  async function copyPlan() {
    if (!lastPlan) return;
    const text = planToText(lastPlan);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        textarea.remove();
        if (!copied) throw new Error('El navegador no permitió copiar el texto. Usá la descarga CSV.');
      }
      setStatus('Lista copiada. Podés pegarla en tus notas o compartirla. No se modificó la lista oficial de compras.', 'success');
    } catch (error) {
      setStatus(error?.message || 'No se pudo copiar la lista. Probá descargar el CSV.', 'error');
    }
  }

  function downloadPlan() {
    if (!lastPlan) return;
    const blob = new Blob(['\uFEFF', planToCsv(lastPlan)], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `agendafich-faltantes-recetas-${lastPlan.generatedOn}.csv`;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('CSV descargado. Es una lista estimada independiente de tus compras guardadas.', 'success');
  }

  function createPanel(host) {
    if ($('e48KitchenPlanner')) return $('e48KitchenPlanner');
    const section = document.createElement('section');
    section.id = 'e48KitchenPlanner';
    section.className = 'e48-kitchen-planner';
    section.setAttribute('aria-labelledby', 'e48KitchenTitle');
    section.innerHTML = `
      <details class="e48-kitchen-disclosure" id="e48KitchenDisclosure">
        <summary><span class="e48-kitchen-summary-title" id="e48KitchenTitle">Plan de cocina · faltantes consolidados</span><span class="e48-kitchen-summary-subtitle">Elegí varias recetas y calculá una sola lista sin contar dos veces el mismo stock.</span></summary>
        <div class="e48-kitchen-content">
          <p class="e48-kitchen-intro">Seleccioná las recetas que querés preparar. El cálculo vuelve a consultar la despensa actual y suma faltantes compatibles entre recetas. Es una estimación de solo lectura: no reserva existencias ni modifica tus compras.</p>
          <div class="e48-kitchen-controls">
            <label for="e48KitchenSearch">Buscar receta<input id="e48KitchenSearch" class="input" type="search" autocomplete="off" placeholder="Escribí el nombre de una receta"></label>
            <button type="button" class="nutrition-advanced-secondary" id="e48KitchenRefresh">Actualizar recetas y despensa</button>
          </div>
          <div class="e48-kitchen-selection-tools"><span id="e48KitchenSelectedCount" aria-live="polite">0 recetas seleccionadas</span><div><button type="button" class="nutrition-advanced-secondary" id="e48KitchenSelectVisible" disabled>Seleccionar visibles</button><button type="button" class="nutrition-advanced-secondary" id="e48KitchenClearSelection" disabled>Limpiar</button></div></div>
          <div id="e48KitchenRecipeList" class="e48-kitchen-recipe-list" role="group" aria-label="Recetas para incluir en el plan"></div>
          <p id="e48KitchenRecipeEmpty" class="e48-kitchen-empty">Actualizá la lista para comenzar.</p>
          <div class="e48-kitchen-calculate-row"><button type="button" class="nutrition-advanced-primary" id="e48KitchenCalculate" disabled>Calcular lista de faltantes</button></div>
          <p id="e48KitchenStatus" class="e48-kitchen-status" role="status" aria-live="polite" aria-atomic="true">Actualizá la lista, elegí una o más recetas y calculá los faltantes.</p>
          <div id="e48KitchenResults" class="e48-kitchen-results" hidden>
            <h5>Resumen del plan</h5><p id="e48KitchenSummary" class="e48-kitchen-result-summary"></p>
            <h5>Porciones por receta</h5><ul id="e49KitchenPortionsSummary" class="e49-kitchen-portions-summary"></ul>
            <h5>Ingredientes que faltan</h5><ul id="e48KitchenShortageList" class="e48-kitchen-result-list"></ul><p id="e48KitchenShortageEmpty" class="e48-kitchen-empty" hidden></p>
            <h5 id="e48KitchenUnknownHeading" hidden>Ingredientes o datos por revisar</h5><ul id="e48KitchenUnknownList" class="e48-kitchen-result-list" hidden></ul>
            <div class="e48-kitchen-export-actions"><button type="button" class="nutrition-advanced-secondary" id="e48KitchenCopy" disabled>Copiar lista</button><button type="button" class="nutrition-advanced-secondary" id="e48KitchenDownload" disabled>Descargar CSV</button><button type="button" class="nutrition-advanced-primary e51-kitchen-shopping-action" id="e51KitchenShopping" disabled>Revisar en lista oficial de compras</button></div>
            <p class="e48-kitchen-disclaimer">Antes de comprar, revisá envases, cantidades y unidades. La lista oficial solo se modifica después de revisar y confirmar los productos nuevos; los productos existentes se conservan sin cambios.</p>
          </div>
        </div>
      </details>`;
    host.appendChild(section);
    $('e48KitchenRefresh').addEventListener('click', loadChoices);
    $('e48KitchenCalculate').addEventListener('click', calculatePlan);
    $('e48KitchenCopy').addEventListener('click', copyPlan);
    $('e48KitchenDownload').addEventListener('click', downloadPlan);
    $('e51KitchenShopping').addEventListener('click', () => {
      try {
        const context = getShoppingContext();
        const shoppingApi = window.AgendaNutritionPlanner;
        if (!shoppingApi || typeof shoppingApi.openShopping !== 'function') throw new Error('La lista oficial de compras no está disponible en esta carga. Recargá la aplicación.');
        const opened = shoppingApi.openShopping({ kitchenSource: context });
        if (opened === false) throw new Error('Hay otra revisión de compras abierta. Cancelala antes de cambiar al Plan de cocina.');
        setStatus('Se abrió la lista oficial de compras. Se volverán a consultar recetas y despensa; nada se guardará hasta que revises y confirmes la propuesta.', 'info');
      } catch (error) {
        setStatus(error?.message || 'No se pudo abrir la revisión de compras. No se modificó la lista oficial.', 'error');
      }
    });
    $('e48KitchenSearch').addEventListener('input', renderRecipeChoices);
    $('e48KitchenSelectVisible').addEventListener('click', () => {
      for (const recipe of visibleRecipes()) if (clean(recipe.id)) selection.add(clean(recipe.id));
      invalidatePlan();
      renderRecipeChoices();
    });
    $('e48KitchenClearSelection').addEventListener('click', () => {
      selection = new Set();
      invalidatePlan('Selección vacía. Elegí las recetas que quieras preparar.');
      renderRecipeChoices();
    });
    return section;
  }

  function clearAccountData(message) {
    stateRevision += 1;
    recipes = [];
    selection = new Set();
    portionTargets = new Map();
    lastPlan = null;
    dataLoaded = false;
    renderRecipeChoices();
    const results = $('e48KitchenResults');
    if (results) results.hidden = true;
    for (const id of ['e48KitchenCopy', 'e48KitchenDownload', 'e51KitchenShopping']) if ($(id)) $(id).disabled = true;
    if (message) setStatus(message, 'info');
  }

  function attach() {
    const host = $('e46RecipePantryPanel');
    if (!host) return;
    if (plannerHost !== host) {
      plannerHost = host;
      createPanel(host);
    }
    const toggle = $('e46RecipePantryToggle');
    if (toggle && observedToggle !== toggle) {
      observedToggle = toggle;
      toggle.addEventListener('click', () => {
        if ($('e46RecipePantryPanel')?.hidden) {
          stateRevision += 1;
          invalidatePlan('Se ocultó el asistente. El cálculo anterior se limpió; volvé a calcular cuando lo abras de nuevo.');
        }
      });
    }
    const refresh = $('e46RecipePantryRefresh');
    if (refresh && observedRefreshButton !== refresh) {
      observedRefreshButton = refresh;
      refresh.addEventListener('click', () => {
        stateRevision += 1;
        invalidatePlan('Se actualizó la comparación de despensa. Volvé a calcular el plan antes de usar la lista.');
      });
    }
    if (!authBound && window.sb?.auth?.onAuthStateChange) {
      authBound = true;
      window.sb.auth.onAuthStateChange(() => {
        const nextOwner = clean(window.currentUser?.id);
        if (lastOwner && nextOwner !== lastOwner) {
          clearAccountData('Cambió la cuenta. Actualizá recetas y despensa antes de generar una lista.');
          lastOwner = nextOwner;
        }
      });
    }
  }

  function bind() {
    if (observer) observer.disconnect();
    observer = new MutationObserver(attach);
    if (document.body) observer.observe(document.body, { childList: true, subtree: true });
    attach();
  }

  window.AgendaNutritionKitchenPlannerE48 = Object.freeze({
    buildCombinedPlan,
    buildShoppingSource,
    getShoppingContext,
    planToCsv,
    planToText,
    validIsoDate
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
  else bind();
})();
