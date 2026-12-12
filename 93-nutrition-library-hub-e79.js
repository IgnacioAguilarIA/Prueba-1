/* AgendaFICH E79 — Centro de gestión de alimentos y recetas.
 * Consulta datos de la cuenta activa y reutiliza los editores ya existentes.
 * No crea, fusiona ni elimina datos automáticamente; tampoco altera historiales.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const text = value => String(value ?? '').trim();
  const number = value => {
    if (value === null || value === undefined || text(value) === '') return null;
    const result = Number(value);
    return Number.isFinite(result) ? result : null;
  };
  const escapeHtml = value => {
    const node = document.createElement('span');
    node.textContent = value ?? '';
    return node.innerHTML;
  };
  const normalize = value => text(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-AR').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();

  function activeUserId() {
    try {
      if (typeof currentUser !== 'undefined' && currentUser?.id) return String(currentUser.id);
    } catch (_) {}
    try { if (window.currentUser?.id) return String(window.currentUser.id); } catch (_) {}
    return '';
  }

  function missingFields(food) {
    const list = Array.isArray(food?.nutritionMissing) ? food.nutritionMissing
      : Array.isArray(food?.nutrition_missing_fields) ? food.nutrition_missing_fields : [];
    return list.map(text).filter(Boolean);
  }

  const METRIC_ALIASES = {
    calories: ['caloria', 'calorias', 'kcal', 'energia', 'energy'],
    protein: ['proteina', 'proteinas', 'protein'],
    carbs: ['carbohidrato', 'carbohidratos', 'carbs', 'carbohydrate'],
    fat: ['grasa', 'grasas', 'fat'],
    fiber: ['fibra', 'fiber', 'fibre']
  };

  function isMissingMetric(food, key) {
    const missing = missingFields(food).map(normalize);
    const aliases = METRIC_ALIASES[key] || [];
    if (missing.some(item => /datos nutricionales por revisar|nutricion incompleta|nutrientes? sin verificar|nutrition data incomplete/.test(item))) return true;
    if (missing.length) return missing.some(item => aliases.some(alias => item === alias || item.startsWith(`${alias} `) || item.includes(` ${alias} `) || item.endsWith(` ${alias}`)));
    return String(food?.nutritionQualityStatus || food?.nutrition_quality_status || '').toLowerCase() === 'incomplete';
  }

  function qualityState(food) {
    const status = String(food?.nutritionQualityStatus || food?.nutrition_quality_status || 'legacy_unverified').toLowerCase();
    const missing = missingFields(food).map(normalize);
    const onlyFiberMissing = missing.length > 0 && missing.every(value => METRIC_ALIASES.fiber.includes(value));
    const coreMissing = ['calories', 'protein', 'carbs', 'fat'].some(key => isMissingMetric(food, key));
    if (coreMissing || (status === 'incomplete' && !onlyFiberMissing)) {
      return { key: 'incomplete', label: 'Datos incompletos', detail: missingFields(food).length ? `Pendiente: ${missingFields(food).join(', ')}` : 'Hay nutrientes principales por revisar.', needsReview: true };
    }
    if (status === 'user_verified') {
      return onlyFiberMissing
        ? { key: 'optional', label: 'Fibra no informada', detail: 'Los nutrientes principales están revisados; la fibra es opcional.', needsReview: false }
        : { key: 'verified', label: 'Verificado por vos', detail: 'Marcado como revisado contra la etiqueta.', needsReview: false };
    }
    if (onlyFiberMissing && status === 'incomplete') return { key: 'optional', label: 'Fibra no informada', detail: 'La fibra es opcional y no está informada.', needsReview: false };
    if (status === 'source_complete') return { key: 'source', label: 'Fuente sin revisar', detail: 'La fuente informa valores, pero no están verificados contra el envase.', needsReview: true };
    if (status === 'manual_unverified') return { key: 'manual', label: 'Carga manual sin revisar', detail: 'Los valores se ingresaron manualmente y todavía no se verificaron.', needsReview: true };
    return { key: 'legacy', label: 'Origen sin verificar', detail: 'No consta una verificación del origen o de los nutrientes.', needsReview: true };
  }

  function metricText(food, key, unit) {
    if (isMissingMetric(food, key)) return '—';
    const aliases = { calories: ['calories', 'calories_per_100g'], protein: ['protein', 'protein_per_100g'], carbs: ['carbs', 'carbs_per_100g'], fat: ['fat', 'fat_per_100g'] };
    const keyName = aliases[key] || [key];
    let value = null;
    for (const candidate of keyName) {
      value = number(food?.[candidate]);
      if (value !== null) break;
    }
    return value === null ? '—' : `${Math.round(value * 10) / 10}${unit ? ` ${unit}` : ''}`;
  }

  function detectDuplicatePairs(foods) {
    const rows = Array.isArray(foods) ? foods : [];
    const qualityApi = window.AgendaNutritionFoodQualityE54;
    const pairs = [];
    const seen = new Set();
    for (let left = 0; left < rows.length; left += 1) {
      for (let right = left + 1; right < rows.length; right += 1) {
        const a = rows[left], b = rows[right];
        let match = null;
        if (typeof qualityApi?.classifyCandidate === 'function') match = qualityApi.classifyCandidate(a, b);
        else {
          const nameA = normalize(a?.name), nameB = normalize(b?.name);
          if (nameA && nameA === nameB && normalize(a?.brand) === normalize(b?.brand)) {
            match = { kind: 'exact', label: 'Coincidencia de nombre', reason: 'El nombre y la marca coinciden.' };
          }
        }
        // Las diferencias de marca, preparación o unidad son variantes legítimas,
        // no duplicados que deban fusionarse. Incluso cuando el comparador heredado
        // tolere un estado no especificado, el centro exige que preparación y unidad
        // coincidan exactamente antes de mostrar un posible duplicado.
        const brandA = normalize(a?.brand), brandB = normalize(b?.brand);
        const prepA = String(a?.preparationState || a?.preparation_state || 'unspecified').toLowerCase();
        const prepB = String(b?.preparationState || b?.preparation_state || 'unspecified').toLowerCase();
        const unitA = normalize(a?.unit || 'g'), unitB = normalize(b?.unit || 'g');
        if ((brandA && brandB && brandA !== brandB) || prepA !== prepB || unitA !== unitB) continue;
        if (!match || !['exact', 'strong', 'possible'].includes(match.kind)) continue;
        const idA = String(a?.userFoodId || a?.user_food_id || a?.id || left);
        const idB = String(b?.userFoodId || b?.user_food_id || b?.id || right);
        const key = [idA, idB].sort().join('|');
        if (seen.has(key)) continue;
        seen.add(key);
        pairs.push({ a, b, kind: match.kind, label: match.label, reason: match.reason, score: match.score || 1, nutritionDiffs: match.nutritionDiffs || [] });
      }
    }
    return pairs.sort((a, b) => (a.kind === 'exact' ? 0 : 1) - (b.kind === 'exact' ? 0 : 1) || b.score - a.score).slice(0, 80);
  }

  function ingredientNames(recipe) {
    return (Array.isArray(recipe?.ingredients) ? recipe.ingredients : [])
      .map(item => text(item?.name || item?.food_name || item?.product_name || item?.title)).filter(Boolean);
  }

  function relatedRecipes(food, recipes) {
    const name = normalize(food?.name);
    if (!name) return [];
    return (Array.isArray(recipes) ? recipes : []).filter(recipe => ingredientNames(recipe).some(ingredient => normalize(ingredient) === name));
  }

  function analyzeLibrary(foods, recipes) {
    const foodRows = Array.isArray(foods) ? foods : [];
    const recipeRows = Array.isArray(recipes) ? recipes : [];
    const quality = foodRows.map(food => ({ food, state: qualityState(food) }));
    const duplicates = detectDuplicatePairs(foodRows);
    const recipesWithSteps = recipeRows.filter(recipe => Array.isArray(recipe?.instructions) ? recipe.instructions.some(step => text(step)) : Boolean(text(recipe?.instructions))).length;
    return {
      foodCount: foodRows.length,
      recipeCount: recipeRows.length,
      verifiedCount: quality.filter(row => row.state.key === 'verified' || row.state.key === 'optional').length,
      reviewCount: quality.filter(row => row.state.needsReview).length,
      incompleteCount: quality.filter(row => row.state.key === 'incomplete').length,
      duplicateCount: duplicates.length,
      recipesWithSteps,
      duplicates,
      quality
    };
  }

  function filterLibrary(foods, recipes, query = '', mode = 'all') {
    const tokens = normalize(query).split(' ').filter(Boolean);
    const matchesQuery = values => {
      const haystack = normalize(values.filter(value => value !== null && value !== undefined).join(' '));
      return tokens.every(token => haystack.includes(token));
    };
    const output = [];
    const foodRows = Array.isArray(foods) ? foods : [];
    const recipeRows = Array.isArray(recipes) ? recipes : [];
    if (mode === 'all' || mode === 'foods' || mode === 'review') {
      foodRows.forEach(food => {
        const state = qualityState(food);
        if (mode === 'review' && !state.needsReview) return;
        if (!matchesQuery([food?.name, food?.brand, food?.categories, food?.ingredients, food?.sourceLabel, ...missingFields(food)])) return;
        output.push({ kind: 'food', item: food, quality: state });
      });
    }
    if (mode === 'all' || mode === 'recipes') {
      recipeRows.forEach(recipe => {
        if (!matchesQuery([recipe?.name, recipe?.notes, ...ingredientNames(recipe), ...(Array.isArray(recipe?.instructions) ? recipe.instructions : [])])) return;
        output.push({ kind: 'recipe', item: recipe });
      });
    }
    return output;
  }

  let currentFoods = [];
  let currentRecipes = [];
  let duplicatePairs = [];
  let overlay = null;
  let previousOverflow = '';
  let returnFocus = null;
  let loadingSerial = 0;
  let activeUid = '';

  function close() {
    if (!overlay) return;
    const node = overlay;
    overlay = null;
    document.removeEventListener('keydown', handleKeydown);
    node.remove();
    document.body.style.overflow = previousOverflow;
    const trigger = returnFocus;
    returnFocus = null;
    if (trigger?.isConnected) requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
  }

  function handleKeydown(event) {
    if (!overlay) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    const items = [...overlay.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
      .filter(node => !node.hidden && node.getAttribute('aria-hidden') !== 'true' && node.getClientRects().length);
    if (!items.length) { event.preventDefault(); overlay.querySelector('[role="dialog"]')?.focus(); return; }
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && (document.activeElement === first || !overlay.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !overlay.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
  }

  function mount() {
    close();
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    overlay = document.createElement('div');
    overlay.id = 'e79NutritionLibraryOverlay';
    overlay.className = 'e79-library-overlay';
    overlay.innerHTML = `
      <section class="e79-library-dialog" role="dialog" aria-modal="true" aria-labelledby="e79LibraryTitle" aria-describedby="e79LibraryDescription" tabindex="-1">
        <header class="e79-library-header">
          <div class="e79-library-brand"><span class="e79-library-icon" aria-hidden="true">▦</span><div><span class="e79-library-eyebrow">ALIMENTACIÓN · BIBLIOTECA PERSONAL</span><h2 id="e79LibraryTitle">Centro de gestión</h2><p id="e79LibraryDescription">Tus alimentos y recetas, organizados en un solo lugar.</p></div></div>
          <button type="button" class="e79-library-close" data-e79-close aria-label="Cerrar biblioteca">×</button>
        </header>
        <div class="e79-library-body">
          <div class="e79-library-stats" id="e79LibraryStats" aria-label="Resumen de la biblioteca"></div>
          <div class="e79-library-toolbar">
            <label class="e79-library-search-label" for="e79LibrarySearch">Buscar en tu biblioteca<input id="e79LibrarySearch" class="input" type="search" maxlength="160" placeholder="Alimento, marca, receta o ingrediente…" autocomplete="off"></label>
            <label for="e79LibraryFilter">Mostrar<select id="e79LibraryFilter" class="input"><option value="all">Todo</option><option value="foods">Alimentos</option><option value="recipes">Recetas</option><option value="review">Alimentos por revisar</option><option value="duplicates">Posibles duplicados</option></select></label>
            <button type="button" class="e79-library-reset" id="e79LibraryReset">Limpiar</button>
          </div>
          <div class="e79-library-status" id="e79LibraryStatus" role="status" aria-live="polite">Cargando biblioteca…</div>
          <div class="e79-library-list" id="e79LibraryList"></div>
          <section class="e79-library-guidance" aria-label="Información sobre los datos">
            <strong>Sobre la calidad de los datos</strong>
            <p>“Verificado por vos” indica que revisaste los valores contra la etiqueta. Los datos de una fuente o una carga manual sin revisar no se presentan como verificados. Las coincidencias son sugerencias: no se fusiona ni elimina nada automáticamente.</p>
          </section>
          <footer class="e79-library-footer">
            <button type="button" class="e79-library-secondary" id="e79LibraryOpenFoods">Gestionar todos los alimentos</button>
            <button type="button" class="e79-library-secondary" id="e79LibraryOpenRecipes">Gestionar todas las recetas</button>
            <button type="button" class="e79-library-primary" data-e79-close>Listo</button>
          </footer>
        </div>
      </section>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', event => {
      if (event.target === overlay || event.target.closest('[data-e79-close]')) close();
    });
    document.addEventListener('keydown', handleKeydown);
    $('e79LibrarySearch')?.addEventListener('input', render);
    $('e79LibraryFilter')?.addEventListener('change', render);
    $('e79LibraryReset')?.addEventListener('click', () => {
      if ($('e79LibrarySearch')) $('e79LibrarySearch').value = '';
      if ($('e79LibraryFilter')) $('e79LibraryFilter').value = 'all';
      render();
      $('e79LibrarySearch')?.focus();
    });
    $('e79LibraryOpenFoods')?.addEventListener('click', () => openExistingFoods());
    $('e79LibraryOpenRecipes')?.addEventListener('click', () => openExistingRecipes());
    $('e79LibraryList')?.addEventListener('click', handleListAction);
    $('e79LibrarySearch')?.focus({ preventScroll: true });
  }

  function renderStats(summary) {
    const host = $('e79LibraryStats');
    if (!host) return;
    host.innerHTML = [
      ['Alimentos propios', summary.foodCount, 'Registros de tu cuenta', 'foods'],
      ['Recetas guardadas', summary.recipeCount, `${summary.recipesWithSteps} con instrucciones`, 'recipes'],
      ['Datos por revisar', summary.reviewCount, 'Origen o nutrientes pendientes', 'review'],
      ['Posibles duplicados', summary.duplicateCount, 'Coincidencias para comprobar', 'duplicates']
    ].map(([label, value, detail, kind]) => `<article class="e79-library-stat e79-library-stat-${kind}"><span>${escapeHtml(label)}</span><strong>${value}</strong><small>${escapeHtml(detail)}</small></article>`).join('');
  }

  function renderFoodCard(food, quality) {
    const id = String(food?.userFoodId || food?.user_food_id || '');
    const related = relatedRecipes(food, currentRecipes);
    const state = String(food?.preparationState || food?.preparation_state || 'unspecified');
    const prep = ({ raw: 'Crudo', cooked: 'Cocido', prepared: 'Preparado', unspecified: 'Sin especificar' })[state] || 'Sin especificar';
    const source = text(food?.sourceLabel || food?.data_source_label || food?.source || 'Origen no registrado');
    const brand = text(food?.brand);
    const ingredients = text(food?.ingredients);
    return `<article class="e79-library-card e79-library-food-card">
      <div class="e79-library-card-head"><span class="e79-library-kind">ALIMENTO</span><span class="e79-library-quality is-${escapeHtml(quality.key)}" title="${escapeHtml(quality.detail)}">${escapeHtml(quality.label)}</span></div>
      <div class="e79-library-card-main"><h3>${escapeHtml(food?.name || 'Alimento sin nombre')}</h3><p>${escapeHtml([brand, prep].filter(Boolean).join(' · '))}</p>
        <div class="e79-library-nutrients"><span>${escapeHtml(metricText(food, 'calories', 'kcal'))}<small> Energía / 100 g</small></span><span>P ${escapeHtml(metricText(food, 'protein', 'g'))}<small> Proteínas</small></span><span>C ${escapeHtml(metricText(food, 'carbs', 'g'))}<small> Carbohidratos</small></span><span>G ${escapeHtml(metricText(food, 'fat', 'g'))}<small> Grasas</small></span></div>
        ${ingredients ? `<p class="e79-library-ingredients">Ingredientes: ${escapeHtml(ingredients)}</p>` : ''}
        <div class="e79-library-card-meta"><span>Origen: ${escapeHtml(source)}</span><span>${related.length ? `${related.length} receta${related.length === 1 ? '' : 's'} relacionada${related.length === 1 ? '' : 's'}` : 'Sin receta relacionada detectada'}</span></div>
        ${related.length ? `<div class="e79-library-related">${related.slice(0, 3).map(recipe => `<span>${escapeHtml(recipe.name || 'Receta')}</span>`).join('')}</div>` : ''}
      </div>
      <div class="e79-library-card-actions"><button type="button" class="e79-library-action" data-e79-edit-food="${escapeHtml(id)}" ${id ? '' : 'disabled'}>Editar alimento</button>${related.length ? `<button type="button" class="e79-library-action is-quiet" data-e79-open-recipe="${escapeHtml(related[0].id || '')}" data-e79-recipe-name="${escapeHtml(related[0].name || '')}">Ver receta</button>` : ''}</div>
    </article>`;
  }

  function renderRecipeCard(recipe) {
    const ingredients = ingredientNames(recipe);
    const steps = Array.isArray(recipe?.instructions) ? recipe.instructions.filter(text).length : text(recipe?.instructions).split(/\r?\n/).filter(Boolean).length;
    const linkedFoods = currentFoods.filter(food => ingredients.some(name => normalize(name) === normalize(food?.name)));
    const parentId = recipe?.parent_recipe_id || recipe?.parentRecipeId;
    const parent = parentId ? currentRecipes.find(item => String(item.id) === String(parentId)) : null;
    return `<article class="e79-library-card e79-library-recipe-card">
      <div class="e79-library-card-head"><span class="e79-library-kind is-recipe">RECETA</span><span class="e79-library-recipe-badge">${steps ? `${steps} pasos` : 'Sin instrucciones'}</span></div>
      <div class="e79-library-card-main"><h3>${escapeHtml(recipe?.name || 'Receta sin nombre')}</h3><p>${ingredients.length} ingrediente${ingredients.length === 1 ? '' : 's'} · ${escapeHtml(recipe?.servings || 1)} porción/porciones${parent ? ` · Variante de ${escapeHtml(parent.name)}` : ''}</p>
        <div class="e79-library-related e79-library-recipe-ingredients">${ingredients.slice(0, 6).map(name => `<span>${escapeHtml(name)}</span>`).join('')}${ingredients.length > 6 ? `<span>+${ingredients.length - 6}</span>` : ''}</div>
        <div class="e79-library-card-meta"><span>${linkedFoods.length} ingrediente${linkedFoods.length === 1 ? '' : 's'} vinculado${linkedFoods.length === 1 ? '' : 's'} a Mis alimentos</span><span>${recipe?.updated_at ? `Actualizada ${escapeHtml(new Date(recipe.updated_at).toLocaleDateString('es-AR'))}` : 'Fecha de edición no disponible'}</span></div>
      </div>
      <div class="e79-library-card-actions"><button type="button" class="e79-library-action" data-e79-open-recipe="${escapeHtml(recipe?.id || '')}" data-e79-recipe-name="${escapeHtml(recipe?.name || '')}">Abrir en Mis recetas</button></div>
    </article>`;
  }

  function renderDuplicates(pairs, query) {
    const filtered = pairs.filter(pair => {
      const combined = [pair.a?.name, pair.a?.brand, pair.b?.name, pair.b?.brand, pair.label, pair.reason].join(' ');
      return !normalize(query) || normalize(combined).includes(normalize(query));
    });
    if (!filtered.length) return '<div class="e79-library-empty"><strong>No hay coincidencias para mostrar.</strong><span>Las variantes por marca o preparación no se consideran duplicados automáticos.</span></div>';
    const candidate = (food, slot) => {
      const id = String(food?.userFoodId || food?.user_food_id || '');
      const state = String(food?.preparationState || food?.preparation_state || 'unspecified').toLowerCase();
      const preparation = ({ raw: 'Crudo', cooked: 'Cocido', prepared: 'Preparado', unspecified: 'Sin especificar' })[state] || 'Sin especificar';
      const unitRaw = String(food?.unit || 'g').toLowerCase();
      const unitLabel = ({ g: 'gramos', ml: 'mililitros', unit: 'unidades', portion: 'porciones' })[unitRaw] || unitRaw;
      const quality = qualityState(food || {});
      const name = text(food?.name) || 'Alimento sin nombre';
      return `<div class="e82-library-duplicate-record"><div><strong>${escapeHtml(name)}</strong><small>${escapeHtml(text(food?.brand) || 'Sin marca')} · ${escapeHtml(preparation)} · Unidad base: ${escapeHtml(unitLabel)}</small><small>${escapeHtml(quality.label)}</small></div><button type="button" class="e79-library-action is-quiet" data-e79-edit-food="${escapeHtml(id)}" aria-label="Revisar ${escapeHtml(name)} · registro ${slot}" ${id ? '' : 'disabled'}>Revisar registro ${slot}</button></div>`;
    };
    return filtered.map(pair => `<article class="e79-library-duplicate"><div><span class="e79-library-kind is-duplicate">${escapeHtml(pair.label)}</span><h3>${escapeHtml(pair.a?.name || 'Alimento')} <span aria-hidden="true">↔</span> ${escapeHtml(pair.b?.name || 'Alimento')}</h3><p>${escapeHtml(pair.reason)}</p>${pair.nutritionDiffs?.length ? `<small>Diferencias registradas: ${escapeHtml(pair.nutritionDiffs.join(' · '))}</small>` : ''}</div><div class="e82-library-duplicate-records">${candidate(pair.a, 'A')}${candidate(pair.b, 'B')}</div><p class="e82-library-duplicate-comparison-note">Revisá ambos registros antes de decidir. No se fusiona, elimina ni modifica ninguno automáticamente.</p></article>`).join('');
  }

  function render() {
    if (!overlay) return;
    const summary = analyzeLibrary(currentFoods, currentRecipes);
    duplicatePairs = summary.duplicates;
    renderStats(summary);
    const mode = $('e79LibraryFilter')?.value || 'all';
    const query = $('e79LibrarySearch')?.value || '';
    const host = $('e79LibraryList');
    const status = $('e79LibraryStatus');
    if (!host || !status) return;
    if (mode === 'duplicates') {
      status.textContent = `${duplicatePairs.length} posible${duplicatePairs.length === 1 ? '' : 's'} coincidencia${duplicatePairs.length === 1 ? '' : 's'} para revisar. No se fusiona nada automáticamente.`;
      host.innerHTML = renderDuplicates(duplicatePairs, query);
      return;
    }
    const entries = filterLibrary(currentFoods, currentRecipes, query, mode);
    const sorted = entries.sort((a, b) => {
      if (a.kind !== b.kind) return a.kind === 'food' ? -1 : 1;
      const aDate = Date.parse(a.item?.updated_at || '') || 0;
      const bDate = Date.parse(b.item?.updated_at || '') || 0;
      return bDate - aDate || text(a.item?.name).localeCompare(text(b.item?.name), 'es', { sensitivity: 'base' });
    });
    const visible = sorted.slice(0, 60);
    status.textContent = `${sorted.length} resultado${sorted.length === 1 ? '' : 's'}${sorted.length > visible.length ? ` · mostrando los primeros ${visible.length}; refiná la búsqueda para encontrar otros` : ''}.`;
    if (!visible.length) {
      host.innerHTML = `<div class="e79-library-empty"><strong>${currentFoods.length || currentRecipes.length ? 'No encontramos coincidencias.' : 'Tu biblioteca todavía está vacía.'}</strong><span>${currentFoods.length || currentRecipes.length ? 'Probá otra búsqueda o cambiá el filtro.' : 'Creá un alimento propio o guardá una comida como receta para verla acá.'}</span></div>`;
      return;
    }
    host.innerHTML = visible.map(entry => entry.kind === 'food' ? renderFoodCard(entry.item, entry.quality) : renderRecipeCard(entry.item)).join('');
  }

  async function loadLibrary() {
    const request = ++loadingSerial;
    const uid = activeUserId();
    activeUid = uid;
    const status = $('e79LibraryStatus');
    const host = $('e79LibraryList');
    if (!uid) {
      if (status) status.textContent = 'Iniciá sesión para consultar tu biblioteca personal.';
      if (host) host.innerHTML = '<div class="e79-library-empty"><strong>Sesión no disponible</strong><span>No se consultó ni modificó ningún dato.</span></div>';
      return;
    }
    if (status) { status.textContent = 'Cargando alimentos y recetas de tu cuenta…'; status.setAttribute('aria-busy', 'true'); }
    if (host) host.innerHTML = '';
    try {
      const provider = window.AgendaNutritionData;
      if (typeof provider?.loadUserFoods !== 'function' || typeof provider?.loadRecipes !== 'function') throw new Error('Los servicios de alimentos y recetas no están disponibles. Recargá la aplicación.');
      const [foods, recipes] = await Promise.all([provider.loadUserFoods(), provider.loadRecipes()]);
      if (request !== loadingSerial || !overlay?.isConnected) return;
      if (!uid || activeUserId() !== uid) throw new Error('La cuenta activa cambió mientras se cargaba la biblioteca. Cerrá la ventana y volvé a abrirla.');
      currentFoods = Array.isArray(foods) ? foods : [];
      currentRecipes = Array.isArray(recipes) ? recipes : [];
      if (status) status.setAttribute('aria-busy', 'false');
      render();
    } catch (error) {
      if (request !== loadingSerial || !overlay?.isConnected) return;
      currentFoods = [];
      currentRecipes = [];
      if (status) { status.setAttribute('aria-busy', 'false'); status.textContent = `No se pudo cargar la biblioteca. ${text(error?.message) || 'Comprobá la conexión e intentá nuevamente.'}`; }
      if (host) host.innerHTML = '<div class="e79-library-empty"><strong>No se modificó ningún registro.</strong><span>Podés volver a intentar cuando la conexión esté disponible.</span><button type="button" class="e79-library-action" data-e79-retry>Reintentar carga</button></div>';
    }
  }

  async function openExistingFoods(query = '') {
    if (activeUid && activeUserId() !== activeUid) { close(); return; }
    close();
    const api = window.AgendaNutritionAdvanced;
    if (typeof api?.openUserFoods !== 'function') return;
    await api.openUserFoods();
    if (query) {
      const input = $('nutritionUserFoodsSearch');
      if (input) { input.value = query; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); }
    }
  }

  async function openExistingRecipes(query = '') {
    if (activeUid && activeUserId() !== activeUid) { close(); return; }
    close();
    const api = window.AgendaNutritionAdvanced;
    if (typeof api?.openRecipes !== 'function') return;
    await api.openRecipes();
    if (query) {
      const input = $('nutritionRecipeSearch');
      if (input) { input.value = query; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); }
    }
  }

  function handleListAction(event) {
    const retry = event.target.closest('[data-e79-retry]');
    if (retry) { loadLibrary(); return; }
    const edit = event.target.closest('[data-e79-edit-food]');
    if (edit) {
      if (activeUid && activeUserId() !== activeUid) { close(); return; }
      const food = currentFoods.find(item => String(item?.userFoodId || item?.user_food_id || '') === edit.dataset.e79EditFood);
      if (!food || !food.userFoodId) return;
      close();
      window.AgendaNutritionAdvanced?.openCustomFood?.(food);
      return;
    }
    const recipe = event.target.closest('[data-e79-open-recipe]');
    if (recipe) { openExistingRecipes(recipe.dataset.e79RecipeName || ''); }
  }

  function open() {
    currentFoods = [];
    currentRecipes = [];
    duplicatePairs = [];
    mount();
    loadLibrary();
  }

  function bind() {
    const button = $('nutritionOpenLibraryE79Btn');
    if (button && button.dataset.e79Bound !== '1') {
      button.dataset.e79Bound = '1';
      button.addEventListener('click', open);
    }
  }

  const api = {
    normalize,
    qualityState,
    detectDuplicatePairs,
    relatedRecipes,
    analyzeLibrary,
    filterLibrary,
    open
  };
  window.AgendaNutritionLibraryE79 = api;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
  else bind();
})();
