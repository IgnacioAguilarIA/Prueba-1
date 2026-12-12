/* AgendaFICH — E45: comidas habituales privadas y reutilizables.
   Guarda instantáneas de alimentos/cantidades por cuenta en Supabase. Nunca guarda
   contraseñas, tokens ni escribe automáticamente en un registro de comida. */
(function () {
  'use strict';

  const TABLE = 'nutrition_meal_shortcuts';
  const MAX_SHORTCUTS = 40;
  const MAX_FOODS = 40;
  const MAX_SERIALIZED_BYTES = 45000;
  const $ = id => document.getElementById(id);
  let layer = null;
  let activeOwner = '';
  let rows = [];
  let busy = false;
  let deletePromptId = '';
  let lastTrigger = null;

  const text = value => String(value ?? '').trim();
  const number = value => {
    if (value === null || value === undefined || String(value).trim() === '') return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  };
  const esc = value => {
    const node = document.createElement('span');
    node.textContent = String(value ?? '');
    return node.innerHTML;
  };
  const fmt = value => {
    const n = Number(value);
    if (!Number.isFinite(n)) return '—';
    return new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 }).format(n);
  };

  function client() {
    try {
      if (typeof sb !== 'undefined' && sb && typeof sb.from === 'function') return sb;
    } catch (_) {}
    if (window.sb && typeof window.sb.from === 'function') return window.sb;
    throw new Error('Supabase no está disponible en este momento. Revisá la conexión e intentá nuevamente.');
  }

  async function getOwner() {
    const c = client();
    if (c.auth && typeof c.auth.getSession === 'function') {
      const response = await c.auth.getSession();
      if (response?.error) throw response.error;
      const id = text(response?.data?.session?.user?.id);
      if (id) return id;
      throw new Error('Iniciá sesión para guardar y reutilizar tus comidas habituales.');
    }
    try {
      if (typeof currentUser !== 'undefined' && currentUser?.id) return String(currentUser.id);
    } catch (_) {}
    if (window.currentUser?.id) return String(window.currentUser.id);
    throw new Error('Iniciá sesión para guardar y reutilizar tus comidas habituales.');
  }

  async function assertOwner(expected) {
    const actual = await getOwner();
    if (!expected || actual !== expected) {
      throw new Error('La sesión cambió mientras se procesaba la operación. No se mezclaron datos entre cuentas; abrí de nuevo esta herramienta.');
    }
  }

  const UNITS = new Set(['g', 'ml', 'unit', 'portion']);
  const PREPARATIONS = new Set(['raw', 'cooked', 'prepared', 'unspecified']);
  const QUALITY = new Set(['source_complete', 'user_verified', 'manual_unverified', 'legacy_unverified', 'incomplete']);

  function safeFood(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Se encontró un alimento guardado con formato inválido.');
    const name = text(raw.name).slice(0, 160);
    const quantity = number(raw.quantity);
    if (!name) throw new Error('Cada alimento debe tener un nombre.');
    if (quantity === null || quantity < 0.1 || quantity > 1000000) throw new Error(`La cantidad de «${name}» no es válida.`);
    const unitText = text(raw.unit).toLowerCase();
    const unit = UNITS.has(unitText) ? unitText : '';
    if (!unit) throw new Error(`La unidad de «${name}» no es compatible con el catálogo nutricional. Revisá esa comida antes de guardarla.`);

    const missingFields = Array.isArray(raw.nutrition_missing_fields)
      ? raw.nutrition_missing_fields.map(text).filter(Boolean).slice(0, 12)
      : (Array.isArray(raw.nutritionMissing) ? raw.nutritionMissing.map(text).filter(Boolean).slice(0, 12) : []);
    const missingTokens = missingFields.map(value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim());
    const metricAliases = {
      calories: ['caloria', 'calorias', 'calorie', 'calories', 'energy', 'kcal'],
      protein: ['proteina', 'proteinas', 'protein', 'proteins'],
      carbs: ['carbohidrato', 'carbohidratos', 'carbohydrate', 'carbohydrates', 'carbs'],
      fat: ['grasa', 'grasas', 'fat', 'fats'],
      fiber: ['fibra', 'fiber', 'fibre']
    };
    const metricIsMissing = key => missingTokens.some(token => metricAliases[key].some(alias => token === alias || token.startsWith(alias + ' ') || token.includes(' ' + alias + ' ') || token.endsWith(' ' + alias)));
    const hasDeclaredMetric = Object.keys(metricAliases).some(metricIsMissing);
    const genericIncomplete = text(raw.nutrition_quality_status || raw.nutritionQualityStatus).toLowerCase() === 'incomplete' && !hasDeclaredMetric;

    const result = {
      name,
      brand: text(raw.brand).slice(0, 120),
      source: text(raw.source).slice(0, 80) || 'snapshot',
      external_id: text(raw.external_id || raw.externalId).slice(0, 240) || null,
      data_source_label: text(raw.data_source_label || raw.sourceLabel).slice(0, 200) || null,
      data_source_url: text(raw.data_source_url || raw.sourceUrl).slice(0, 1000) || null,
      nutrition_quality_status: QUALITY.has(text(raw.nutrition_quality_status || raw.nutritionQualityStatus)) ? text(raw.nutrition_quality_status || raw.nutritionQualityStatus) : 'legacy_unverified',
      nutrition_missing_fields: missingFields.map(v => v.slice(0, 60)),
      nutrition_verified_at: text(raw.nutrition_verified_at || raw.nutritionVerifiedAt).slice(0, 60) || null,
      quantity,
      unit,
      quantity_in_grams: number(raw.quantity_in_grams ?? raw.quantityInGrams),
      preparation_state: PREPARATIONS.has(text(raw.preparation_state || raw.preparationState)) ? text(raw.preparation_state || raw.preparationState) : 'unspecified',
      density_g_per_ml: number(raw.density_g_per_ml ?? raw.densityGPerMl),
      grams_per_unit: number(raw.grams_per_unit ?? raw.gramsPerUnit),
      grams_per_portion: number(raw.grams_per_portion ?? raw.gramsPerPortion),
      serving_size: text(raw.serving_size || raw.servingSize).slice(0, 160),
      // Null significa dato no disponible; nunca convertimos a cero un nutriente declarado como faltante.
      calories_per_100g: genericIncomplete || metricIsMissing('calories') ? null : number(raw.calories_per_100g ?? raw.caloriesPer100g ?? raw.calories),
      protein_per_100g: genericIncomplete || metricIsMissing('protein') ? null : number(raw.protein_per_100g ?? raw.proteinPer100g ?? raw.protein),
      carbs_per_100g: genericIncomplete || metricIsMissing('carbs') ? null : number(raw.carbs_per_100g ?? raw.carbsPer100g ?? raw.carbs),
      fat_per_100g: genericIncomplete || metricIsMissing('fat') ? null : number(raw.fat_per_100g ?? raw.fatPer100g ?? raw.fat),
      fiber_per_100g: genericIncomplete || metricIsMissing('fiber') ? null : number(raw.fiber_per_100g ?? raw.fiberPer100g ?? raw.fiber),
      ingredients: text(raw.ingredients).slice(0, 4000),
      categories: text(raw.categories).slice(0, 500),
      labels: text(raw.labels).slice(0, 500),
      image_url: text(raw.image_url || raw.imageUrl).slice(0, 1000),
      // Las instantáneas son autónomas y no deben depender de IDs que pueden borrarse.
      catalog_id: null,
      user_food_id: null,
      consumed: false,
      consumed_at: null
    };

    for (const key of ['quantity_in_grams', 'density_g_per_ml', 'grams_per_unit', 'grams_per_portion', 'fiber_per_100g']) {
      if (result[key] !== null && (!Number.isFinite(result[key]) || result[key] < 0 || result[key] > 1000000)) {
        throw new Error(`El campo ${key} de «${name}» no contiene un valor válido.`);
      }
    }
    for (const key of ['calories_per_100g', 'protein_per_100g', 'carbs_per_100g', 'fat_per_100g']) {
      if (result[key] !== null && (!Number.isFinite(result[key]) || result[key] < 0 || result[key] > 1000000)) {
        throw new Error(`Los datos nutricionales de «${name}» no son válidos.`);
      }
    }
    return result;
  }

  function sanitizeFoods(input) {
    if (!Array.isArray(input) || input.length < 1 || input.length > MAX_FOODS) {
      throw new Error(`Una comida habitual debe tener entre 1 y ${MAX_FOODS} alimentos.`);
    }
    const foods = input.map(safeFood);
    const serialized = JSON.stringify(foods);
    const bytes = typeof TextEncoder === 'function' ? new TextEncoder().encode(serialized).length : serialized.length * 2;
    if (bytes > MAX_SERIALIZED_BYTES) throw new Error('La comida habitual contiene demasiada información. Reducí la cantidad de alimentos o revisá sus descripciones.');
    return foods;
  }

  function currentPendingFoods() {
    return window.AgendaFoodCatalog?.getPendingMealFoods?.() || [];
  }

  function setStatus(message, kind = 'info') {
    const status = $('e45MealShortcutStatus');
    if (!status) return;
    status.textContent = message;
    status.dataset.state = kind;
    status.className = `e45-meal-shortcut-status is-${kind}`;
  }

  function foodPreview(foods) {
    const list = Array.isArray(foods) ? foods : [];
    return list.slice(0, 3).map(food => `${text(food.name) || 'Alimento'} · ${fmt(food.quantity)} ${text(food.unit)}`).join(' · ') + (list.length > 3 ? ` · +${list.length - 3} más` : '');
  }

  function dateLabel(value) {
    const parsed = value ? new Date(value) : null;
    return parsed && Number.isFinite(parsed.getTime())
      ? `Actualizada ${parsed.toLocaleDateString('es-AR', { day: 'numeric', month: 'short', year: 'numeric' })}`
      : 'Fecha no disponible';
  }

  function renderList() {
    const host = $('e45MealShortcutList');
    const count = $('e45MealShortcutCount');
    const saveButton = $('e45MealShortcutSave');
    const nameInput = $('e45MealShortcutName');
    if (!host || !layer) return;
    if (count) count.textContent = `${rows.length} de ${MAX_SHORTCUTS}`;
    const foods = currentPendingFoods();
    const canSave = foods.length > 0 && foods.length <= MAX_FOODS && rows.length < MAX_SHORTCUTS && !busy;
    if (saveButton) saveButton.disabled = !canSave || !text(nameInput?.value);
    if (!rows.length) {
      host.innerHTML = `<div class="e45-shortcut-empty"><span aria-hidden="true">🍽️</span><strong>Todavía no guardaste comidas habituales</strong><p>Armá una comida con sus cantidades y guardala acá para reutilizarla sin volver a cargar cada ingrediente.</p></div>`;
      return;
    }
    host.innerHTML = rows.map(row => {
      let foods = [];
      try { foods = sanitizeFoods(row.foods); } catch (_) {}
      const deletePrompt = deletePromptId === String(row.id);
      const ingredients = foods.length ? foods.length : 'Datos por revisar';
      const preview = foods.length ? foodPreview(foods) : 'Esta combinación tiene datos incompletos o un formato antiguo. No la agregues hasta revisar su contenido.';
      return `<article class="e45-shortcut-card" data-shortcut-card="${esc(row.id)}">
        <div class="e45-shortcut-card-main">
          <div class="e45-shortcut-card-heading"><h3>${esc(row.name || 'Comida habitual')}</h3><span class="e45-shortcut-count-pill">${esc(ingredients)} ${foods.length === 1 ? 'ingrediente' : 'ingredientes'}</span></div>
          <p class="e45-shortcut-food-preview">${esc(preview)}</p>
          <small class="e45-shortcut-date">${esc(dateLabel(row.updated_at || row.created_at))}</small>
        </div>
        <div class="e45-shortcut-card-actions">
          <label class="e45-shortcut-scale-label" for="e45ShortcutScale-${esc(row.id)}">Multiplicador de cantidades
            <input id="e45ShortcutScale-${esc(row.id)}" type="number" min="0.1" max="10" step="0.1" value="1" inputmode="decimal" data-shortcut-scale="${esc(row.id)}" ${foods.length ? '' : 'disabled'}>
          </label>
          <button type="button" class="e45-shortcut-use" data-shortcut-use="${esc(row.id)}" ${foods.length && !busy ? '' : 'disabled'}>＋ Agregar a esta comida</button>
          ${deletePrompt
            ? `<div class="e45-shortcut-delete-confirm" role="group" aria-label="Confirmar eliminación de ${esc(row.name)}"><span>¿Eliminar este acceso guardado?</span><button type="button" data-shortcut-delete-cancel>Cancelar</button><button type="button" class="is-danger" data-shortcut-delete-confirm="${esc(row.id)}" ${busy ? 'disabled' : ''}>Eliminar</button></div>`
            : `<button type="button" class="e45-shortcut-delete" data-shortcut-delete="${esc(row.id)}" ${busy ? 'disabled' : ''}>Eliminar</button>`}
        </div>
      </article>`;
    }).join('');
  }

  function dialogMarkup() {
    return `<div class="e45-shortcut-backdrop" data-e45-backdrop>
      <section class="e45-shortcut-dialog" role="dialog" aria-modal="true" aria-labelledby="e45MealShortcutTitle" aria-describedby="e45MealShortcutDescription" tabindex="-1">
        <header class="e45-shortcut-dialog-head">
          <div class="e45-shortcut-dialog-title-wrap"><span class="e45-shortcut-eyebrow">ACCESOS PERSONALES</span><h2 id="e45MealShortcutTitle">Mis comidas habituales</h2><p id="e45MealShortcutDescription">Guardá una combinación exacta de alimentos y cantidades para volver a usarla en cualquier comida.</p></div>
          <button type="button" class="e45-shortcut-close" data-e45-close aria-label="Cerrar comidas habituales">×</button>
        </header>
        <div class="e45-shortcut-dialog-body">
          <section class="e45-shortcut-save-panel" aria-labelledby="e45MealShortcutSaveTitle">
            <div class="e45-shortcut-save-heading"><span class="e45-shortcut-save-icon" aria-hidden="true">＋</span><div><h3 id="e45MealShortcutSaveTitle">Guardar la comida actual</h3><p>Usa los alimentos y las cantidades que ya cargaste en el editor.</p></div></div>
            <form id="e45MealShortcutForm" class="e45-shortcut-save-form">
              <label for="e45MealShortcutName">Nombre para reconocerla</label>
              <div class="e45-shortcut-save-row"><input id="e45MealShortcutName" name="name" type="text" maxlength="100" autocomplete="off" placeholder="Ej.: Desayuno de todos los días" required><button type="submit" id="e45MealShortcutSave" class="e45-shortcut-primary" disabled>Guardar combinación</button></div>
              <small class="e45-shortcut-save-hint" id="e45MealShortcutSaveHint">Se guarda en tu cuenta de Supabase y queda disponible en tus otros dispositivos. Solo se guarda cuando confirmás este botón.</small>
            </form>
          </section>
          <div id="e45MealShortcutStatus" class="e45-meal-shortcut-status" role="status" aria-live="polite"></div>
          <div class="e45-shortcut-list-heading"><div><h3>Comidas guardadas</h3><p>Al agregarlas, se incorporan al borrador actual; no se guarda una comida hasta que confirmes el editor.</p></div><span id="e45MealShortcutCount">0 de ${MAX_SHORTCUTS}</span></div>
          <div id="e45MealShortcutList" class="e45-shortcut-list" aria-live="polite"><div class="e45-shortcut-loading"><span class="e45-shortcut-spinner" aria-hidden="true"></span><span>Cargando tus comidas habituales…</span></div></div>
        </div>
        <footer class="e45-shortcut-dialog-footer"><span><span aria-hidden="true">🔒</span> Privadas de tu cuenta · Máximo ${MAX_SHORTCUTS}</span><button type="button" data-e45-close-footer>Cerrar</button></footer>
      </section>
    </div>`;
  }

  function closeManager() {
    if (!layer) return;
    layer.remove();
    document.body.classList.remove('e45-shortcut-open');
    layer = null;
    activeOwner = '';
    rows = [];
    busy = false;
    deletePromptId = '';
    document.removeEventListener('keydown', onDialogKeydown, true);
    if (lastTrigger?.isConnected) lastTrigger.focus({ preventScroll: true });
    lastTrigger = null;
  }

  function onDialogKeydown(event) {
    if (!layer) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeManager();
      return;
    }
    if (event.key !== 'Tab') return;
    const dialog = layer.querySelector('.e45-shortcut-dialog');
    const focusable = [...dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])')].filter(el => !el.hidden && el.getAttribute('aria-hidden') !== 'true');
    if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  async function loadRows(owner = activeOwner) {
    if (!layer || !owner) return;
    busy = true;
    renderList();
    const host = $('e45MealShortcutList');
    if (host) host.innerHTML = '<div class="e45-shortcut-loading"><span class="e45-shortcut-spinner" aria-hidden="true"></span><span>Cargando tus comidas habituales…</span></div>';
    try {
      await assertOwner(owner);
      const response = await client().from(TABLE).select('id,user_id,name,foods,created_at,updated_at').eq('user_id', owner).order('updated_at', { ascending: false }).limit(MAX_SHORTCUTS);
      if (response?.error) throw response.error;
      await assertOwner(owner);
      if (!layer || activeOwner !== owner) return;
      rows = (Array.isArray(response?.data) ? response.data : []).filter(row => String(row.user_id || '') === owner).map(row => ({...row, name: text(row.name).slice(0, 100)}));
      deletePromptId = '';
      setStatus(rows.length ? 'Tus accesos guardados están listos.' : 'Acá podés guardar una combinación que uses seguido.', 'success');
      renderList();
      return true;
    } catch (error) {
      if (!layer || activeOwner !== owner) return;
      rows = [];
      renderList();
      const detail = String(error?.message || error || 'Error desconocido');
      const migrationHint = /nutrition_meal_shortcuts|schema cache|does not exist|could not find the table|relation .* does not exist/i.test(detail)
        ? ' La tabla todavía no está instalada: ejecutá sql/31-nutrition-meal-shortcuts-e45.sql en el SQL Editor de Supabase.'
        : '';
      setStatus(`No se pudieron cargar las comidas habituales. ${detail}${migrationHint}`, 'error');
      return false;
    } finally {
      busy = false;
      if (layer && activeOwner === owner) renderList();
    }
  }

  async function saveCurrent(event) {
    event?.preventDefault();
    if (!layer || busy) return;
    const nameInput = $('e45MealShortcutName');
    const name = text(nameInput?.value).replace(/\s+/g, ' ');
    if (!name || name.length > 100) { setStatus('Escribí un nombre de entre 1 y 100 caracteres.', 'warning'); nameInput?.focus(); return; }
    if (rows.length >= MAX_SHORTCUTS) { setStatus(`Llegaste al máximo de ${MAX_SHORTCUTS} comidas habituales. Eliminá una antes de guardar otra.`, 'warning'); return; }
    let foods;
    try { foods = sanitizeFoods(currentPendingFoods()); }
    catch (error) { setStatus(error.message, 'warning'); return; }
    const saveButton = $('e45MealShortcutSave');
    busy = true;
    if (saveButton) { saveButton.disabled = true; saveButton.textContent = 'Guardando…'; }
    setStatus('Guardando la combinación de forma segura…', 'info');
    const owner = activeOwner;
    try {
      await assertOwner(owner);
      const payload = { user_id: owner, name, foods };
      const response = await client().from(TABLE).insert(payload).select('id,user_id,name,foods,created_at,updated_at').single();
      if (response?.error) {
        if (response.error.code === '23505') throw new Error('Ya existe una comida habitual con ese nombre. Elegí otro nombre para distinguirlas.');
        throw response.error;
      }
      await assertOwner(owner);
      if (!response?.data?.id || String(response.data.user_id || '') !== owner) throw new Error('El servidor no confirmó la comida habitual para la cuenta activa. No se mostrará como guardada.');
      nameInput.value = '';
      const refreshed = await loadRows(owner);
      if (refreshed) setStatus(`«${name}» quedó guardada en tu cuenta y ya está disponible para reutilizarla.`, 'success');
      else setStatus(`El servidor confirmó «${name}», pero no pude actualizar la lista en pantalla. Cerrá y abrí esta herramienta para volver a consultar.`, 'warning');
    } catch (error) {
      if (layer && activeOwner === owner) setStatus(`No se pudo confirmar el guardado. ${error?.message || 'Revisá la conexión e intentá nuevamente.'}`, 'error');
    } finally {
      busy = false;
      if (saveButton?.isConnected) { saveButton.textContent = 'Guardar combinación'; saveButton.disabled = currentPendingFoods().length === 0 || rows.length >= MAX_SHORTCUTS || !text(nameInput?.value); }
      if (layer) renderList();
    }
  }

  function scaledFood(food, multiplier) {
    const clone = {...food};
    const quantity = number(food.quantity);
    if (quantity === null || quantity <= 0) throw new Error(`La cantidad guardada para «${text(food.name) || 'Alimento'}» no es válida.`);
    const scaledQuantity = Math.round(quantity * multiplier * 1000) / 1000;
    if (!Number.isFinite(scaledQuantity) || scaledQuantity < 0.1 || scaledQuantity > 1000000) throw new Error(`El multiplicador produce una cantidad no válida para «${text(food.name)}».`);
    clone.quantity = scaledQuantity;
    const grams = number(food.quantity_in_grams);
    const scaledGrams = grams === null ? null : Math.round(grams * multiplier * 1000) / 1000;
    if (scaledGrams !== null && (!Number.isFinite(scaledGrams) || scaledGrams < 0 || scaledGrams > 1000000)) {
      throw new Error(`El multiplicador produce una equivalencia en gramos no válida para «${text(food.name)}».`);
    }
    clone.quantity_in_grams = scaledGrams;
    clone.catalog_id = null;
    clone.user_food_id = null;
    clone.consumed = false;
    clone.consumed_at = null;
    return clone;
  }

  function applyShortcut(id) {
    if (busy) return;
    const row = rows.find(item => String(item.id) === String(id));
    if (!row) { setStatus('Esa comida ya no está disponible. Actualizá la lista e intentá nuevamente.', 'warning'); return; }
    const foods = sanitizeFoods(row.foods);
    const scaleInput = layer?.querySelector(`[data-shortcut-scale="${CSS.escape(String(id))}"]`);
    const multiplier = number(scaleInput?.value);
    if (multiplier === null || multiplier < 0.1 || multiplier > 10) { setStatus('Elegí un multiplicador entre 0,1 y 10.', 'warning'); scaleInput?.focus(); return; }
    let additions;
    try { additions = foods.map(food => scaledFood(food, multiplier)); }
    catch (error) { setStatus(error.message, 'warning'); return; }
    const existing = currentPendingFoods();
    if (existing.length + additions.length > MAX_FOODS) { setStatus(`La comida ya contiene ${existing.length} alimentos. Para evitar un registro demasiado grande, no puedo agregar otros ${additions.length}.`, 'warning'); return; }
    const catalog = window.AgendaFoodCatalog;
    if (!catalog || typeof catalog.setPendingMealFoods !== 'function') { setStatus('El editor de alimentos todavía no está disponible. Cerrá y abrí de nuevo la comida.', 'error'); return; }
    catalog.setPendingMealFoods([...existing, ...additions]);
    document.dispatchEvent(new CustomEvent('agenda:nutrition-pending-foods-changed', { detail: { count: existing.length + additions.length, fromShortcut: true } }));
    const title = $('mealTitle');
    if (title && !text(title.value)) title.value = text(row.name);
    const builderStatus = $('nutritionMealBuilderStatus');
    if (builderStatus) builderStatus.textContent = `✓ Se agregaron ${additions.length} alimento(s) de «${row.name}» al borrador. Revisá las cantidades y guardá la comida para confirmar el registro.`;
    document.dispatchEvent(new CustomEvent('agenda:nutrition-meal-shortcut-applied', { detail: { id: row.id, count: additions.length, multiplier } }));
    closeManager();
  }

  async function deleteShortcut(id) {
    if (busy || !layer) return;
    const row = rows.find(item => String(item.id) === String(id));
    if (!row) return;
    busy = true;
    renderList();
    setStatus(`Eliminando «${row.name}»…`, 'info');
    const owner = activeOwner;
    try {
      await assertOwner(owner);
      const response = await client().from(TABLE).delete().eq('id', row.id).eq('user_id', owner).select('id');
      if (response?.error) throw response.error;
      await assertOwner(owner);
      const deleted = Array.isArray(response?.data) ? response.data : [];
      if (!deleted.some(item => String(item.id) === String(row.id))) throw new Error('El servidor no confirmó la eliminación. Actualizá la lista y volvé a intentarlo.');
      rows = rows.filter(item => String(item.id) !== String(row.id));
      deletePromptId = '';
      setStatus(`«${row.name}» se eliminó de tus accesos guardados. Las comidas ya registradas no cambian.`, 'success');
    } catch (error) {
      setStatus(`No se pudo confirmar la eliminación. ${error?.message || 'Intentá nuevamente.'}`, 'error');
    } finally {
      busy = false;
      if (layer) renderList();
    }
  }

  function bindLayer() {
    layer.querySelectorAll('[data-e45-close], [data-e45-close-footer]').forEach(button => button.addEventListener('click', closeManager));
    layer.querySelector('[data-e45-backdrop]')?.addEventListener('click', event => { if (event.target === event.currentTarget) closeManager(); });
    $('e45MealShortcutForm')?.addEventListener('submit', saveCurrent);
    $('e45MealShortcutName')?.addEventListener('input', renderList);
    layer.addEventListener('click', event => {
      const use = event.target.closest('[data-shortcut-use]');
      if (use) {
        try { applyShortcut(use.dataset.shortcutUse); } catch (error) { setStatus(error?.message || 'No se pudo agregar esta comida habitual.', 'error'); }
        return;
      }
      const askDelete = event.target.closest('[data-shortcut-delete]');
      if (askDelete) { deletePromptId = String(askDelete.dataset.shortcutDelete); renderList(); layer.querySelector('[data-shortcut-delete-confirm]')?.focus(); return; }
      if (event.target.closest('[data-shortcut-delete-cancel]')) { deletePromptId = ''; renderList(); return; }
      const confirmDelete = event.target.closest('[data-shortcut-delete-confirm]');
      if (confirmDelete) deleteShortcut(confirmDelete.dataset.shortcutDeleteConfirm);
    });
    document.addEventListener('keydown', onDialogKeydown, true);
  }

  async function openManager(trigger) {
    if (layer) { layer.querySelector('.e45-shortcut-dialog')?.focus(); return; }
    lastTrigger = trigger || document.activeElement;
    layer = document.createElement('div');
    layer.className = 'e45-shortcut-layer';
    document.body.classList.add('e45-shortcut-open');
    layer.innerHTML = dialogMarkup();
    document.body.appendChild(layer);
    bindLayer();
    const dialog = layer.querySelector('.e45-shortcut-dialog');
    dialog?.focus({ preventScroll: true });
    rows = [];
    busy = false;
    deletePromptId = '';
    try {
      activeOwner = await getOwner();
      await assertOwner(activeOwner);
      if (!layer) return;
      const name = $('mealTitle')?.value;
      if (text(name) && $('e45MealShortcutName')) $('e45MealShortcutName').value = text(name).slice(0, 100);
      renderList();
      await loadRows(activeOwner);
    } catch (error) {
      if (!layer) return;
      const host = $('e45MealShortcutList');
      if (host) host.innerHTML = '<div class="e45-shortcut-empty"><strong>Comprobá tu sesión</strong><p>Para mantener tus datos privados, las comidas habituales se guardan en una cuenta autenticada.</p></div>';
      setStatus(error?.message || 'No se pudo comprobar la sesión activa.', 'error');
    }
  }

  function addButton() {
    const tools = $('nutritionMealBuilder')?.querySelector('.nutrition-meal-builder-tools');
    if (!tools || $('nutritionMealShortcutsBtn')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'nutrition-meal-builder-tool e45-shortcut-open-btn';
    button.id = 'nutritionMealShortcutsBtn';
    button.textContent = '☆ Comidas habituales';
    button.title = 'Guardar o reutilizar combinaciones frecuentes de alimentos y cantidades';
    button.addEventListener('click', () => openManager(button));
    const recipes = $('nutritionOpenRecipesBtn');
    tools.insertBefore(button, recipes?.nextSibling || null);
  }

  function init() {
    addButton();
    if (typeof MutationObserver === 'function') {
      const builder = $('nutritionMealBuilder');
      if (builder) {
        const observer = new MutationObserver(() => addButton());
        observer.observe(builder, { childList: true, subtree: true });
      }
    }
    let authClient = null;
    try { authClient = client(); } catch (_) { /* La ausencia temporal de Supabase no debe romper el resto de la app. */ }
    if (authClient?.auth?.onAuthStateChange && !window.__agendaNutritionShortcutAuthBound) {
      window.__agendaNutritionShortcutAuthBound = true;
      authClient.auth.onAuthStateChange((event, session) => {
        const nextOwner = text(session?.user?.id);
        if (layer && (event === 'SIGNED_OUT' || (activeOwner && nextOwner !== activeOwner))) closeManager();
      });
      // TOKEN_REFRESHED no cierra el diálogo; cada operación vuelve a validar la cuenta.
    }
  }

  window.AgendaNutritionMealShortcutsE45 = Object.freeze({
    sanitizeFoods,
    scaledFood,
    foodPreview,
    limits: Object.freeze({ shortcuts: MAX_SHORTCUTS, foodsPerShortcut: MAX_FOODS, serializedBytes: MAX_SERIALIZED_BYTES }),
    open: () => openManager($('nutritionMealShortcutsBtn')),
    close: closeManager
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
