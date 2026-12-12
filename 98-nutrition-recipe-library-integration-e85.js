/* AgendaFICH E85 — integración de Mis alimentos, recetas e historial.
 * Mejora el descubrimiento de alimentos propios sin crear rutas de guardado paralelas.
 * Las búsquedas y snapshots siguen usando AgendaNutritionData y el editor existente.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const text = value => String(value ?? '').trim();
  const normalize = value => text(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-AR').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();

  function activeUserId() {
    try { if (typeof currentUser !== 'undefined' && currentUser?.id) return String(currentUser.id); } catch (_) {}
    try { if (window.currentUser?.id) return String(window.currentUser.id); } catch (_) {}
    return '';
  }

  function classifySource(value) {
    const source = normalize(value);
    if (source.includes('mis alimentos') || source.includes('alimento personalizado')) return 'mine';
    if (source.includes('catalogo propio') || source === 'catalogo') return 'catalog';
    return 'external';
  }

  function sameIngredientName(a, b) {
    const left = normalize(a), right = normalize(b);
    return Boolean(left && right && left === right);
  }

  function qualityLabel(food) {
    const status = text(food?.nutritionQualityStatus || food?.nutrition_quality_status || 'legacy_unverified').toLowerCase();
    const missing = Array.isArray(food?.nutritionMissing) ? food.nutritionMissing
      : Array.isArray(food?.nutrition_missing_fields) ? food.nutrition_missing_fields : [];
    const missingTokens = missing.map(normalize);
    const fiberOnly = missingTokens.length > 0 && missingTokens.every(value => ['fibra', 'fiber', 'fibre'].includes(value));
    if (status === 'user_verified' && !missing.length) return 'Verificado';
    if (fiberOnly) return 'Fibra no informada';
    if (status === 'incomplete' || missing.length) return 'Datos por revisar';
    if (status === 'source_complete') return 'Fuente sin revisar';
    if (status === 'manual_unverified') return 'Carga manual';
    return 'Origen sin verificar';
  }

  let quickLoadSerial = 0;
  let observer = null;
  let scanRunning = false;

  function renderQuickFoods(host, foods, uid) {
    if (!host?.isConnected || activeUserId() !== uid) return;
    const rows = (Array.isArray(foods) ? foods : []).filter(food =>
      food && (food.userFoodId || food.user_food_id) && text(food.name)
    ).slice(0, 6);
    if (!rows.length) {
      host.innerHTML = '<p class="e85-quick-empty">Todavía no tenés alimentos personalizados. Podés buscarlos arriba o crear uno desde Mis alimentos.</p>';
      return;
    }
    host.innerHTML = rows.map((food, index) => {
      const id = text(food.userFoodId || food.user_food_id);
      const brand = text(food.brand);
      const prepRaw = text(food.preparationState || food.preparation_state || 'unspecified').toLowerCase();
      const prep = ({ raw: 'Crudo', cooked: 'Cocido', prepared: 'Preparado', unspecified: 'Sin especificar' })[prepRaw] || 'Sin especificar';
      const quality = qualityLabel(food);
      return `<button type="button" class="e85-quick-food" data-e85-quick-food="${index}" data-e85-food-name="${escapeAttribute(food.name)}" aria-label="Buscar ${escapeAttribute(food.name)} en Mis alimentos">
        <span class="e85-quick-food-copy"><strong>${escapeHtml(food.name)}</strong><small>${escapeHtml([brand, prep].filter(Boolean).join(' · ') || 'Alimento personalizado')}</small></span>
        <span class="e85-quick-food-meta"><span class="e85-source-badge is-mine">Mis alimentos</span><span class="e85-quality-label">${escapeHtml(quality)}</span></span>
        <span class="e85-quick-food-add" aria-hidden="true">＋</span>
      </button>`;
    }).join('');
    host._e85Foods = rows;
  }

  function escapeHtml(value) {
    const node = document.createElement('span');
    node.textContent = value ?? '';
    return node.innerHTML;
  }
  function escapeAttribute(value) {
    return escapeHtml(value).replace(/"/g, '&quot;');
  }

  async function loadQuickFoods(host) {
    const uid = activeUserId();
    const request = ++quickLoadSerial;
    if (!uid) {
      host.innerHTML = '<p class="e85-quick-empty">Iniciá sesión para consultar tus alimentos personalizados.</p>';
      return;
    }
    host.setAttribute('aria-busy', 'true');
    host.innerHTML = '<p class="e85-quick-loading">Cargando tus alimentos…</p>';
    try {
      const provider = window.AgendaNutritionData;
      if (typeof provider?.loadUserFoods !== 'function') throw new Error('El catálogo personal todavía no está disponible.');
      const rows = await provider.loadUserFoods();
      if (request !== quickLoadSerial || !host.isConnected) return;
      if (activeUserId() !== uid) throw new Error('La cuenta activa cambió; volvé a abrir el editor para consultar sus alimentos.');
      renderQuickFoods(host, rows, uid);
    } catch (error) {
      if (request !== quickLoadSerial || !host.isConnected) return;
      host.innerHTML = `<p class="e85-quick-empty">No se pudieron cargar los alimentos personalizados. ${escapeHtml(text(error?.message) || 'Comprobá la conexión y usá la búsqueda habitual.')}</p>`;
    } finally {
      if (host.isConnected && request === quickLoadSerial) host.setAttribute('aria-busy', 'false');
    }
  }

  function ensureQuickFoodPanel(search) {
    if (!search || !$('nutritionRecipeIngredientSearchBtn')) return;
    const modal = search.closest('#nutritionAdvancedModal');
    if (!modal || modal.querySelector('#e85RecipeQuickFoods')) return;
    const row = search.closest('.nutrition-recipe-search-row') || search.parentElement;
    if (!row) return;
    const hint = row.nextElementSibling?.classList?.contains('e84-recipe-food-hint') ? row.nextElementSibling : row;
    const section = document.createElement('section');
    section.id = 'e85RecipeQuickFoods';
    section.className = 'e85-recipe-quick-section';
    section.setAttribute('aria-label', 'Acceso rápido a alimentos personalizados');
    section.innerHTML = `<div class="e85-quick-head"><div><strong>Mis alimentos</strong><small>Volvé a usar ingredientes que ya registraste.</small></div><button type="button" class="e85-quick-refresh" data-e85-refresh-foods>Actualizar</button></div><div class="e85-quick-list" id="e85RecipeQuickList" aria-live="polite"><p class="e85-quick-loading">Cargando tus alimentos…</p></div>`;
    hint.insertAdjacentElement('afterend', section);
    section.addEventListener('click', event => {
      const refresh = event.target.closest('[data-e85-refresh-foods]');
      if (refresh) { loadQuickFoods($('e85RecipeQuickList')); return; }
      const button = event.target.closest('[data-e85-quick-food]');
      if (!button) return;
      const food = section.querySelector('#e85RecipeQuickList')?._e85Foods?.[Number(button.dataset.e85QuickFood)];
      if (!food || activeUserId() === '') return;
      search.value = text(food.name);
      search.dispatchEvent(new Event('input', { bubbles: true }));
      $('nutritionRecipeIngredientSearchBtn')?.click();
      search.focus({ preventScroll: true });
      const status = $('nutritionRecipeSaveStatus');
      if (status) status.textContent = `Buscando «${text(food.name)}» en tus alimentos para agregar su ficha vigente a la receta.`;
    });
    loadQuickFoods($('e85RecipeQuickList'));
  }

  function sourceForResult(button) {
    const small = button.querySelector('small')?.textContent || '';
    return classifySource(small);
  }

  function applyRecipeResultFilter(results, filter) {
    const buttons = [...results.querySelectorAll('[data-recipe-search-result]')];
    buttons.forEach(button => {
      const source = button.dataset.e85Source || sourceForResult(button);
      button.hidden = filter !== 'all' && source !== filter;
    });
    results.querySelectorAll('[data-e85-filter]').forEach(button => {
      const active = button.dataset.e85Filter === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const visible = buttons.filter(button => !button.hidden).length;
    const count = results.querySelector('.e85-result-filter-count');
    if (count) count.textContent = `${visible} resultado${visible === 1 ? '' : 's'}`;
  }

  function decorateRecipeResults(results) {
    if (!results) return;
    const buttons = [...results.querySelectorAll('[data-recipe-search-result]')];
    if (!buttons.length) return;
    let toolbar = results.querySelector(':scope > .e85-recipe-result-toolbar');
    if (!toolbar) {
      toolbar = document.createElement('div');
      toolbar.className = 'e85-recipe-result-toolbar';
      toolbar.innerHTML = `<div class="e85-recipe-result-filters" role="group" aria-label="Filtrar origen de alimentos"><button type="button" data-e85-filter="all" class="is-active" aria-pressed="true">Todos</button><button type="button" data-e85-filter="mine" aria-pressed="false">Mis alimentos</button><button type="button" data-e85-filter="catalog" aria-pressed="false">Catálogos</button></div><small class="e85-result-filter-count" aria-live="polite"></small>`;
      results.prepend(toolbar);
      toolbar.addEventListener('click', event => {
        const filter = event.target.closest('[data-e85-filter]');
        if (filter) applyRecipeResultFilter(results, filter.dataset.e85Filter || 'all');
      });
    }
    buttons.forEach(button => {
      const source = sourceForResult(button);
      button.dataset.e85Source = source;
      if (button.querySelector('.e85-source-badge')) return;
      const badge = document.createElement('span');
      badge.className = `e85-source-badge is-${source}`;
      badge.textContent = source === 'mine' ? 'Mis alimentos' : source === 'catalog' ? 'Catálogo' : 'Fuente externa';
      badge.setAttribute('aria-label', `Origen: ${badge.textContent}`);
      button.appendChild(badge);
    });
    const selected = toolbar.querySelector('[data-e85-filter].is-active')?.dataset.e85Filter || 'all';
    applyRecipeResultFilter(results, selected);
    const status = $('nutritionRecipeSaveStatus');
    if (status && /^Buscando «/.test(status.textContent || '')) {
      status.textContent = `Se encontraron ${buttons.length} resultados. Elegí el alimento que querés incorporar.`;
    }
  }

  function recipeEditorHasSameName(name) {
    const wanted = normalize(name);
    if (!wanted) return false;
    return [...document.querySelectorAll('#nutritionRecipeIngredientEditor .nutrition-recipe-editor-item strong')]
      .some(node => sameIngredientName(node.textContent, wanted));
  }

  function guardAccidentalDuplicate(event) {
    const button = event.target?.closest?.('#nutritionRecipeIngredientResults [data-recipe-search-result]');
    if (!button) return;
    const name = text(button.querySelector('strong')?.textContent);
    if (!recipeEditorHasSameName(name)) return;
    if (button.dataset.e85DuplicateArmed === '1') {
      delete button.dataset.e85DuplicateArmed;
      button.classList.remove('e85-duplicate-confirm');
      const status = $('nutritionRecipeSaveStatus');
      if (status) status.textContent = `Se agregó otra aparición de «${name}» por confirmación. Revisá la preparación y la cantidad.`;
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    button.dataset.e85DuplicateArmed = '1';
    button.classList.add('e85-duplicate-confirm');
    const status = $('nutritionRecipeSaveStatus');
    if (status) status.textContent = `«${name}» ya está en esta receta. Si es intencional (por ejemplo, otra preparación), volvé a tocar el resultado para agregarlo igualmente.`;
  }

  function decorateLibraryHistoryButtons(root = document) {
    const overlay = root.querySelector?.('#e79NutritionLibraryOverlay') || (root.matches?.('#e79NutritionLibraryOverlay') ? root : null);
    if (!overlay) return;
    const uid = activeUserId();
    if (!uid || !window.AgendaNutritionFoodQualityHistoryE58?.open) return;

    overlay.querySelectorAll('.e79-library-food-card').forEach(card => {
      const edit = card.querySelector('[data-e79-edit-food]');
      const actions = card.querySelector('.e79-library-card-actions');
      const name = text(card.querySelector('.e79-library-card-main h3')?.textContent);
      addHistoryButton(actions, edit?.dataset.e79EditFood, name, uid);
    });

    overlay.querySelectorAll('.e82-library-duplicate-record').forEach(record => {
      const edit = record.querySelector('[data-e79-edit-food]');
      const name = text(record.querySelector('strong')?.textContent);
      addHistoryButton(record, edit?.dataset.e79EditFood, name, uid, true);
    });
  }

  function addHistoryButton(host, foodId, foodName, uid, compact = false) {
    if (!host || !foodId || host.querySelector(`[data-e85-open-history="${cssEscape(foodId)}"]`)) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = compact ? 'e79-library-action is-quiet e85-history-action' : 'e79-library-action is-quiet e85-history-action';
    button.dataset.e85OpenHistory = String(foodId);
    button.dataset.e85FoodName = foodName;
    button.dataset.e85Owner = uid;
    button.textContent = 'Historial';
    button.setAttribute('aria-label', `Ver historial de cambios de ${foodName || 'este alimento'}`);
    host.appendChild(button);
  }

  function cssEscape(value) {
    if (window.CSS?.escape) return window.CSS.escape(String(value));
    return String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
  }

  function openFoodHistory(event) {
    const button = event.target?.closest?.('[data-e85-open-history]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    const uid = activeUserId();
    const expectedOwner = button.dataset.e85Owner || '';
    if (!uid || uid !== expectedOwner) {
      button.disabled = true;
      button.textContent = 'Cuenta actualizada';
      return;
    }
    const api = window.AgendaNutritionFoodQualityHistoryE58;
    if (typeof api?.open !== 'function') return;
    const opener = $('nutritionOpenLibraryE79Btn') || null;
    // Cerramos la biblioteca antes de abrir el historial para evitar dos diálogos
    // modales activos y dos gestores de Escape compitiendo por el mismo evento.
    const libraryClose = $('e79NutritionLibraryOverlay')?.querySelector('[data-e79-close]');
    libraryClose?.click();
    api.open({ userFoodId: button.dataset.e85OpenHistory, foodName: button.dataset.e85FoodName || 'Alimento', expectedUserId: uid }, opener);
  }

  function scan() {
    const search = $('nutritionRecipeIngredientSearch');
    if (search) ensureQuickFoodPanel(search);
    decorateRecipeResults($('nutritionRecipeIngredientResults'));
    decorateLibraryHistoryButtons(document);
  }

  function scanSafely() {
    if (scanRunning) return;
    scanRunning = true;
    // Avoid observing the small DOM decorations made by this module itself.
    // External renders (recipe results/library cards) are observed on the next turn.
    observer?.disconnect();
    try { scan(); }
    finally {
      if (observer && document.body) observer.observe(document.body, { childList: true, subtree: true });
      scanRunning = false;
    }
  }

  function init() {
    if (observer || !document.body) return;
    observer = new MutationObserver(() => scanSafely());
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', guardAccidentalDuplicate, true);
    document.addEventListener('click', openFoodHistory, true);
    scanSafely();
  }

  window.AgendaNutritionRecipeIntegrationE85 = {
    normalize,
    classifySource,
    sameIngredientName,
    qualityLabel,
    recipeEditorHasSameName
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
