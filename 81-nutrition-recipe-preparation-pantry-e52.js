/* AgendaFICH E52 — registrar preparación real y descontar inventario en una RPC atómica.
   Se agrega a las tarjetas de receta sin sustituir el flujo histórico existente de E25.
   El servidor vuelve a validar receta, cuenta, cantidades y existencias antes de escribir. */
(function () {
  'use strict';
  const MAX_PANTRY_ROWS = 5000;
  const PENDING_STORAGE_PREFIX = 'agenda-nutrition:e52-pending:v1:';
  const VALID_PREPARATIONS = new Set(['raw', 'cooked', 'prepared', 'unspecified']);
  const UNIT_ALIASES = {
    gramo: 'g', gramos: 'g', gram: 'g', grams: 'g', g: 'g',
    kilogramo: 'kg', kilogramos: 'kg', kilogram: 'kg', kilograms: 'kg', kg: 'kg',
    mililitro: 'ml', mililitros: 'ml', milliliter: 'ml', milliliters: 'ml', ml: 'ml',
    litro: 'l', litros: 'l', liter: 'l', liters: 'l', l: 'l',
    unidad: 'unit', unidades: 'unit', pieza: 'unit', piezas: 'unit', unit: 'unit', units: 'unit',
    porcion: 'portion', porciones: 'portion', racion: 'portion', raciones: 'portion', portion: 'portion', portions: 'portion',
    pack: 'pack', paquete: 'pack', paquetes: 'pack'
  };
  const PREP_LABELS = { raw: 'crudo', cooked: 'cocido', prepared: 'preparado', unspecified: 'sin especificar' };
  let overlay = null;
  let ownerAtOpen = '';
  let triggerAtOpen = null;
  let busy = false;
  let activeClient = null;
  let activeRecipe = null;
  let activePantry = [];
  let operationKey = '';
  let observer = null;
  let authSubscription = null;

  const text = value => String(value ?? '').trim();
  const finite = value => {
    if (value === null || value === undefined || text(value) === '') return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  };
  const round3 = value => Math.round((Number(value) + Number.EPSILON) * 1000) / 1000;
  const normalizeText = value => String(value ?? '').toLocaleLowerCase('es-AR')
    .replace(/[áéíóúüñ]/g, char => ({ 'á':'a', 'é':'e', 'í':'i', 'ó':'o', 'ú':'u', 'ü':'u', 'ñ':'n' })[char])
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
  const canonicalUnit = value => UNIT_ALIASES[normalizeText(value)] || normalizeText(value);
  const dimension = unit => {
    const u = canonicalUnit(unit);
    if (u === 'g' || u === 'kg') return 'mass';
    if (u === 'ml' || u === 'l') return 'volume';
    if (u === 'unit') return 'count';
    if (u === 'portion') return 'portion';
    if (u === 'pack') return 'pack';
    return `custom:${u}`;
  };
  const factor = unit => ['kg', 'l'].includes(canonicalUnit(unit)) ? 1000 : 1;
  const esc = value => {
    const node = document.createElement('span'); node.textContent = String(value ?? ''); return node.innerHTML;
  };
  const fmt = value => Number.isFinite(Number(value))
    ? new Intl.NumberFormat('es-AR', { maximumFractionDigits: 3 }).format(Number(value)) : '—';
  const localDate = (date = new Date()) => {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Argentina/Cordoba', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
    const p = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return `${p.year}-${p.month}-${p.day}`;
  };
  const safeDate = value => /^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) && Number.isFinite(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
  const prepOf = item => {
    const raw = text(item?.preparation_state || item?.preparationState || 'unspecified').toLowerCase();
    return VALID_PREPARATIONS.has(raw) ? raw : '';
  };

  function buildPreview(recipe, pantryRows, servingsMade, today = localDate()) {
    if (!recipe || !text(recipe.id)) throw new Error('No se pudo identificar la receta.');
    const portions = finite(servingsMade);
    if (portions === null || portions < 0.1 || portions > 1000) throw new Error('Las porciones preparadas deben estar entre 0,1 y 1000.');
    const rawBase = finite(recipe.servings);
    const baselineAssumed = rawBase === null || rawBase <= 0;
    const baseServings = baselineAssumed ? 1 : rawBase;
    const scale = portions / baseServings;
    if (!Number.isFinite(scale) || scale <= 0 || scale > 100) throw new Error('El ajuste supera 100 veces el rendimiento original. Prepará una tanda más pequeña.');
    if (!safeDate(today)) throw new Error('No se pudo validar la fecha local para revisar existencias.');
    const sourceIngredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
    if (!sourceIngredients.length || sourceIngredients.length > 200) throw new Error('La receta debe tener entre 1 y 200 ingredientes.');

    const stock = (Array.isArray(pantryRows) ? pantryRows : []).filter(row => {
      const qty = finite(row?.quantity);
      const date = text(row?.expires_on);
      return row && row.is_archived !== true && qty !== null && qty > 0
        && (!date || (safeDate(date) && date >= today));
    }).map(row => ({
      row,
      quantity: round3(finite(row.quantity) || 0),
      unit: canonicalUnit(row.unit),
      nameKey: normalizeText(row.name),
      brandKey: normalizeText(row.brand),
      preparation: text(row.preparation_state || 'unspecified'),
      dim: dimension(row.unit),
      unitFactor: factor(row.unit)
    })).filter(row => row.quantity > 0 && row.nameKey && row.unit);

    const needs = sourceIngredients.map((item, index) => ({ item, index }));
    const sortedNeeds = [...needs].sort((a, b) => {
      const key = entry => [normalizeText(entry.item?.name || entry.item?.food_name), normalizeText(entry.item?.brand), text(entry.item?.preparation_state || entry.item?.preparationState || 'unspecified'), canonicalUnit(entry.item?.unit)].join('|');
      return key(a).localeCompare(key(b), 'es-AR') || a.index - b.index;
    });
    const results = new Array(sourceIngredients.length);
    let validCount = 0, reviewCount = 0, fullyCovered = 0, partialOrMissing = 0;

    for (const { item, index } of sortedNeeds) {
      const name = text(item?.name || item?.food_name);
      const brand = text(item?.brand);
      const unit = canonicalUnit(item?.unit);
      const qty = finite(item?.quantity);
      const prep = prepOf(item);
      if (!item || typeof item !== 'object' || !name || name.length > 240 || brand.length > 160 || !unit || unit.length > 32 || !prep || qty === null || qty <= 0 || qty > 1e9) {
        reviewCount++;
        results[index] = { index, name: name || `Ingrediente ${index + 1}`, brand, preparation: prep || 'unspecified', unit: unit || '', required: null, available: null, missing: null, status: 'review', note: 'Faltan nombre, cantidad, unidad o preparación fiables.' };
        continue;
      }
      const scaledQty = round3(qty * scale);
      if (!(scaledQty > 0) || scaledQty > 999999999.999) {
        reviewCount++;
        results[index] = { index, name, brand, preparation: prep, unit, required: null, available: null, missing: null, status: 'review', note: 'La cantidad escalada queda fuera de los límites admitidos.' };
        continue;
      }
      validCount++;
      const needDimension = dimension(unit);
      const baseFactor = factor(unit);
      let remainingBase = round3(scaledQty * baseFactor);
      const initialBase = remainingBase;
      const eligible = stock.filter(lot => lot.nameKey === normalizeText(name)
        && lot.brandKey === normalizeText(brand)
        && lot.preparation === prep
        && lot.dim === needDimension)
        .sort((a, b) => {
          const ad = text(a.row.expires_on), bd = text(b.row.expires_on);
          if (ad && bd && ad !== bd) return ad.localeCompare(bd);
          if (ad && !bd) return -1;
          if (!ad && bd) return 1;
          const ac = Date.parse(a.row.created_at || '') || 0, bc = Date.parse(b.row.created_at || '') || 0;
          return ac - bc || String(a.row.id).localeCompare(String(b.row.id));
        });
      for (const lot of eligible) {
        if (remainingBase <= 0) break;
        const takeUnits = Math.min(lot.quantity, Math.floor((remainingBase / lot.unitFactor) * 1000 + 1e-9) / 1000);
        if (takeUnits <= 0) continue;
        lot.quantity = round3(lot.quantity - takeUnits);
        remainingBase = Math.max(0, round3(remainingBase - takeUnits * lot.unitFactor));
      }
      const usedBase = Math.max(0, round3(initialBase - remainingBase));
      const missingQty = round3(remainingBase / baseFactor);
      const availableQty = round3(usedBase / baseFactor);
      let status, note;
      if (remainingBase <= 0) { status = 'covered'; note = 'Stock compatible suficiente'; fullyCovered++; }
      else if (availableQty > 0) { status = 'partial'; note = 'Stock parcial; se descontará solo lo disponible'; partialOrMissing++; }
      else { status = 'missing'; note = 'No hay stock compatible vigente'; partialOrMissing++; }
      results[index] = { index, name, brand, preparation: prep, unit, required: scaledQty, available: availableQty, missing: missingQty, status, note };
    }
    return { recipeId: String(recipe.id), recipeName: text(recipe.name), requestedServings: portions, baseServings, baselineAssumed, scaleFactor: round3(scale), ingredients: results, validCount, reviewCount, fullyCovered, partialOrMissing, pantryRows: stock.length, canConfirm: validCount > 0 };
  }

  async function supabaseClient() {
    if (typeof ensureSupabase !== 'function') throw new Error('Supabase no está disponible. Revisá la conexión.');
    return await ensureSupabase();
  }
  async function currentOwner(client) {
    if (client?.auth?.getSession) {
      const response = await client.auth.getSession();
      if (response?.error) throw response.error;
      const uid = text(response?.data?.session?.user?.id);
      if (uid) return uid;
    }
    try { if (typeof currentUser !== 'undefined' && currentUser?.id) return String(currentUser.id); } catch (_) {}
    if (window.currentUser?.id) return String(window.currentUser.id);
    throw new Error('Iniciá sesión para preparar una receta y actualizar la despensa.');
  }
  async function assertOwner(uid, client = activeClient) {
    const actual = await currentOwner(client);
    if (!uid || actual !== uid) throw new Error('La cuenta activa cambió durante la operación. Se canceló el flujo para evitar mezclar datos entre cuentas.');
  }
  function pendingStorageKey(uid, recipeId) {
    return `${PENDING_STORAGE_PREFIX}${encodeURIComponent(String(uid))}:${encodeURIComponent(String(recipeId))}`;
  }
  function recipeFingerprint(recipe) {
    // Non-cryptographic change detector only; server-side ownership/validation remains authoritative.
    const ingredients = Array.isArray(recipe?.ingredients) ? recipe.ingredients.map(item => {
      if (!item || typeof item !== 'object') return null;
      return [
        normalizeText(item.name || item.food_name), normalizeText(item.brand),
        item.quantity === null || item.quantity === undefined ? '' : String(item.quantity),
        canonicalUnit(item.unit), prepOf(item) || 'invalid'
      ];
    }) : null;
    const source = JSON.stringify({
      id: text(recipe?.id), userId: text(recipe?.user_id),
      name: text(recipe?.name), servings: recipe?.servings === null || recipe?.servings === undefined ? '' : String(recipe.servings),
      ingredients
    });
    let h1 = 2166136261, h2 = 2246822519, h3 = 3266489917, h4 = 668265263;
    for (let i = 0; i < source.length; i++) {
      const code = source.charCodeAt(i);
      h1 = Math.imul(h1 ^ code, 16777619) >>> 0;
      h2 = Math.imul(h2 ^ (code + i), 3266489917) >>> 0;
      h3 = Math.imul(h3 ^ (code + 31), 668265263) >>> 0;
      h4 = Math.imul(h4 ^ (code + (i << 1)), 374761393) >>> 0;
    }
    return [h1, h2, h3, h4, source.length].map(n => n.toString(16)).join('-');
  }
  function readPendingOperation(uid, recipeId) {
    try {
      const key = pendingStorageKey(uid, recipeId);
      const raw = window.sessionStorage.getItem(key);
      if (!raw) return null;
      const value = JSON.parse(raw);
      const servings = finite(value?.servingsMade);
      const weight = value?.finishedWeightG === null || value?.finishedWeightG === '' || value?.finishedWeightG === undefined ? null : finite(value.finishedWeightG);
      const valid = value?.version === 1 && value?.owner === String(uid) && value?.recipeId === String(recipeId)
        && typeof value?.operationKey === 'string' && value.operationKey.startsWith('e52-recipe-prep:')
        && safeDate(value.preparedOn) && value.preparedOn <= localDate()
        && servings !== null && servings >= 0.1 && servings <= 1000
        && (weight === null || (weight > 0 && weight <= 100000000))
        && typeof value.notes === 'string' && value.notes.length <= 2000
        && typeof value.recipeSignature === 'string' && value.recipeSignature.length <= 200;
      if (!valid) { window.sessionStorage.removeItem(key); return null; }
      return { ...value, finishedWeightG: weight };
    } catch (_) { return null; }
  }
  function writePendingOperation(value) {
    try {
      window.sessionStorage.setItem(pendingStorageKey(value.owner, value.recipeId), JSON.stringify(value));
      return true;
    } catch (_) { return false; }
  }
  function clearPendingOperation(owner, recipeId, operation = '') {
    try {
      const storageKey = pendingStorageKey(owner, recipeId);
      if (!operation) { window.sessionStorage.removeItem(storageKey); return; }
      const raw = window.sessionStorage.getItem(storageKey);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved?.operationKey === operation) window.sessionStorage.removeItem(storageKey);
    } catch (_) { /* If storage cannot be cleared, server history lookup resolves a committed retry on reopen. */ }
  }
  async function findPreparationByOperation(client, owner, operation) {
    await assertOwner(owner, client);
    const response = await client.from('nutrition_recipe_preparation_history')
      .select('id,user_id,recipe_id,recipe_name,recipe_snapshot,operation_key,prepared_on,servings_made')
      .eq('user_id', owner).eq('operation_key', operation).limit(1);
    if (response?.error) throw response.error;
    await assertOwner(owner, client);
    return (Array.isArray(response?.data) ? response.data : []).find(row => String(row.user_id) === String(owner) && String(row.operation_key) === String(operation)) || null;
  }
  function completedE52Preparation(row) {
    const snapshot = row?.recipe_snapshot && typeof row.recipe_snapshot === 'object' ? row.recipe_snapshot : {};
    const result = snapshot.e52_consumption && typeof snapshot.e52_consumption === 'object' ? snapshot.e52_consumption : {};
    return snapshot.e52_workflow === 'recipe_pantry_v1' && result.ok === true && Boolean(result.preparation_id || row?.id);
  }
  function showToast(message, kind = 'info') {
    const previous = document.getElementById('e52RecipePrepToast'); previous?.remove();
    const toast = document.createElement('div'); toast.id = 'e52RecipePrepToast'; toast.className = `e52-recipe-prep-toast is-${kind}`;
    toast.setAttribute('role', kind === 'error' ? 'alert' : 'status'); toast.setAttribute('aria-live', kind === 'error' ? 'assertive' : 'polite'); toast.textContent = message;
    document.body.appendChild(toast); setTimeout(() => toast.remove(), 7000);
  }
  function closeDialog() {
    if (!overlay) return;
    const old = overlay; overlay = null; busy = false; activeRecipe = null; activePantry = []; activeClient = null; ownerAtOpen = ''; operationKey = '';
    document.removeEventListener('keydown', onDialogKeydown, true);
    old.remove();
    if (triggerAtOpen?.isConnected) triggerAtOpen.focus({ preventScroll: true });
    triggerAtOpen = null;
  }
  function onDialogKeydown(event) {
    if (!overlay) return;
    if (event.key === 'Escape') { event.preventDefault(); if (!busy) closeDialog(); return; }
    if (event.key !== 'Tab') return;
    const dialog = overlay.querySelector('.e52-recipe-prep-dialog');
    const focusable = [...dialog.querySelectorAll('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex="0"]')].filter(el => !el.hidden && el.offsetParent !== null);
    if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
  function mountOverlay() {
    closeDialog();
    triggerAtOpen = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const node = document.createElement('div'); node.id = 'e52RecipePrepOverlay'; node.className = 'e52-recipe-prep-overlay';
    node.innerHTML = `<section class="e52-recipe-prep-dialog" role="dialog" aria-modal="true" aria-labelledby="e52RecipePrepTitle" aria-describedby="e52RecipePrepDescription" tabindex="-1"><header class="e52-recipe-prep-head"><div><span class="e52-recipe-prep-eyebrow">PREPARACIÓN CON INVENTARIO</span><h2 id="e52RecipePrepTitle">Preparar receta</h2><p id="e52RecipePrepDescription">Revisá las cantidades antes de confirmar. No se modifica nada hasta confirmar.</p></div><button type="button" data-e52-close aria-label="Cerrar preparación" class="e52-recipe-prep-close">×</button></header><div class="e52-recipe-prep-body"><p class="e52-recipe-prep-loading" role="status" aria-live="polite">Cargando receta y existencias…</p></div></section>`;
    document.body.appendChild(node); overlay = node; node.querySelector('[data-e52-close]').addEventListener('click', () => { if (!busy) closeDialog(); });
    node.addEventListener('click', event => { if (event.target === node && !busy) closeDialog(); });
    document.addEventListener('keydown', onDialogKeydown, true);
    node.querySelector('.e52-recipe-prep-dialog')?.focus();
  }
  function renderError(message) {
    if (!overlay) return;
    const body = overlay.querySelector('.e52-recipe-prep-body'); if (!body) return;
    body.innerHTML = `<p class="e52-recipe-prep-error" role="alert">${esc(message)}</p><div class="e52-recipe-prep-actions"><button type="button" data-e52-close class="e52-recipe-prep-secondary">Cerrar</button></div>`;
    body.querySelector('[data-e52-close]')?.addEventListener('click', closeDialog);
  }
  function loadError(message) { renderError(message); }
  async function loadInputs(recipeId, uid) {
    const client = await supabaseClient();
    await assertOwner(uid, client);
    const recipeResponse = await client.from('nutrition_recipes').select('*').eq('id', String(recipeId)).eq('user_id', uid).single();
    if (recipeResponse?.error) throw recipeResponse.error;
    if (!recipeResponse?.data || String(recipeResponse.data.user_id) !== uid) throw new Error('La receta no pertenece a la cuenta activa.');
    await assertOwner(uid, client);
    const pantryResponse = await client.from('nutrition_pantry_items')
      .select('id,user_id,name,brand,quantity,unit,preparation_state,expires_on,is_archived,created_at')
      .eq('user_id', uid).eq('is_archived', false).gt('quantity', 0)
      .order('expires_on', { ascending: true, nullsFirst: false }).order('created_at', { ascending: true }).limit(MAX_PANTRY_ROWS);
    if (pantryResponse?.error) throw pantryResponse.error;
    await assertOwner(uid, client);
    const pantry = Array.isArray(pantryResponse?.data) ? pantryResponse.data : [];
    if (pantry.length >= MAX_PANTRY_ROWS) throw new Error(`La despensa devolvió ${MAX_PANTRY_ROWS} lotes, el límite seguro de vista previa. Filtrá o archivá los lotes antiguos y volvé a intentar; no se aplicó ningún cambio.`);
    return { client, recipe: recipeResponse.data, pantry };
  }
  function renderPreview(plan) {
    const host = overlay?.querySelector('#e52RecipePrepPreview'); if (!host) return;
    const rows = plan.ingredients.map(item => {
      const amount = item.required === null ? 'Cantidad por revisar' : `${fmt(item.required)} ${item.unit}`;
      const coverage = item.available === null ? '' : ` · Cubierto por stock: ${fmt(item.available)} ${item.unit}`;
      const shortage = item.missing === null ? '' : item.missing > 0 ? ` · Falta: ${fmt(item.missing)} ${item.unit}` : '';
      const labels = { covered: 'Suficiente', partial: 'Parcial', missing: 'Sin stock', review: 'Revisar' };
      const state = item.status === 'review' ? 'review' : item.status;
      return `<li class="e52-recipe-prep-ingredient is-${state}"><div><strong>${esc(item.name)}</strong><small>${esc(PREP_LABELS[item.preparation] || item.preparation)}${item.brand ? ` · ${esc(item.brand)}` : ''}</small><span>${esc(amount + coverage + shortage)}</span>${item.status === 'review' ? `<small>${esc(item.note)}</small>` : ''}</div><span class="e52-recipe-prep-pill">${labels[item.status]}</span></li>`;
    }).join('');
    const baseline = plan.baselineAssumed ? '<p class="e52-recipe-prep-warning">Esta receta no tiene un rendimiento base válido guardado; se asumió 1 porción para estimar el consumo.</p>' : '';
    host.innerHTML = `<div class="e52-recipe-prep-summary"><div><span>Porciones solicitadas</span><strong>${fmt(plan.requestedServings)}</strong></div><div><span>Rendimiento base</span><strong>${fmt(plan.baseServings)}</strong></div><div><span>Factor aplicado</span><strong>${fmt(plan.scaleFactor)}×</strong></div></div>${baseline}<p class="e52-recipe-prep-preview-note">La vista previa es una estimación. Al confirmar, el servidor volverá a comprobar y descontará únicamente los lotes compatibles, vigentes y disponibles, dentro de una sola transacción.</p><ul class="e52-recipe-prep-ingredients">${rows}</ul><p class="e52-recipe-prep-preview-foot">Ingredientes con datos revisables: ${plan.reviewCount}. Ingredientes sin cobertura completa: ${plan.partialOrMissing}. La operación no genera stock negativo.</p>`;
  }
  function renderForm(pending = null, pendingMismatch = false) {
    const body = overlay?.querySelector('.e52-recipe-prep-body'); if (!body || !activeRecipe) return;
    const recipe = activeRecipe;
    const baseServings = finite(recipe.servings) > 0 ? Number(recipe.servings) : 1;
    const initialDate = pending?.preparedOn || localDate();
    const initialServings = pending ? pending.servingsMade : baseServings;
    const initialWeight = pending?.finishedWeightG === null || pending?.finishedWeightG === undefined ? '' : String(pending.finishedWeightG);
    const initialNotes = pending?.notes || '';
    const ingredientCount = Array.isArray(recipe.ingredients) ? recipe.ingredients.length : 0;
    body.innerHTML = `<div class="e52-recipe-prep-recipe-card"><strong>${esc(recipe.name)}</strong><span>${ingredientCount} ingredientes · rendimiento guardado: ${fmt(baseServings)} porciones</span><small>Se registrará una instantánea histórica y se generarán movimientos de inventario enlazados a esa preparación.</small></div><form id="e52RecipePrepForm" class="e52-recipe-prep-form"><div class="e52-recipe-prep-fields"><label>Fecha de preparación<input id="e52PreparedOn" type="date" required value="${esc(initialDate)}" max="${localDate()}"></label><label>Porciones preparadas<input id="e52ServingsMade" type="number" min="0.1" max="1000" step="0.1" required value="${esc(initialServings)}"></label><label>Peso final real en gramos (opcional)<input id="e52FinishedWeight" type="number" min="0.1" max="100000000" step="0.1" placeholder="Si lo pesaste" value="${esc(initialWeight)}"></label></div><label class="e52-recipe-prep-notes">Notas de esta tanda<textarea id="e52PreparationNotes" rows="2" maxlength="2000" placeholder="Cambios, resultado, rendimiento…">${esc(initialNotes)}</textarea></label><div class="e52-recipe-prep-refresh-row"><button type="button" id="e52RefreshPantry" class="e52-recipe-prep-secondary">Actualizar existencias</button><span id="e52PreviewStatus" role="status" aria-live="polite">Vista previa estimada</span></div><section id="e52RecipePrepPreview" aria-label="Vista previa de inventario"></section><p class="e52-recipe-prep-danger-note"><strong>Importante:</strong> solo confirmes si realmente preparaste esta receta. Al confirmar se guarda el historial y se descuentan, de forma atómica, las existencias compatibles. Lo faltante, vencido o incompatible no se descuenta. El registro no se puede deshacer automáticamente; los errores se corrigen con un movimiento de ajuste.</p><p id="e52RecipePrepStatus" class="e52-recipe-prep-status" role="status" aria-live="polite"></p><div class="e52-recipe-prep-actions"><button type="button" id="e52CancelRecipePrep" class="e52-recipe-prep-secondary">Cancelar</button><button type="submit" id="e52ConfirmRecipePrep" class="e52-recipe-prep-primary">Confirmar preparación y descontar stock</button></div></form>`;
    body.querySelector('#e52CancelRecipePrep')?.addEventListener('click', () => { if (!busy) closeDialog(); });
    body.querySelector('#e52ServingsMade')?.addEventListener('input', () => refreshPreviewFromForm(false));
    body.querySelector('#e52PreparedOn')?.addEventListener('change', () => refreshPreviewFromForm(false));
    body.querySelector('#e52RefreshPantry')?.addEventListener('click', refreshPantry);
    body.querySelector('#e52RecipePrepForm')?.addEventListener('submit', submitPreparation);
    const plan = refreshPreviewFromForm(false);
    if (pending) {
      for (const id of ['#e52PreparedOn','#e52ServingsMade','#e52FinishedWeight','#e52PreparationNotes','#e52RefreshPantry']) {
        const input = body.querySelector(id); if (input) input.disabled = true;
      }
      const cancel = body.querySelector('#e52CancelRecipePrep');
      if (cancel) cancel.textContent = 'Cerrar y revisar historial';
      const submit = body.querySelector('#e52ConfirmRecipePrep');
      if (submit) {
        submit.textContent = pendingMismatch ? 'Reintento bloqueado: receta modificada' : 'Reintentar la misma confirmación';
        submit.disabled = pendingMismatch || !plan?.canConfirm;
      }
      const status = body.querySelector('#e52RecipePrepStatus');
      if (status) status.textContent = pendingMismatch
        ? 'Encontré un intento pendiente de esta receta, pero su composición cambió desde entonces. No voy a descontar con una receta distinta. Revisá el historial y los movimientos antes de iniciar otra preparación.'
        : 'Encontré un intento pendiente en esta pestaña. Los datos y la clave se mantienen para que puedas reintentar sin duplicar un descuento; al abrir se comprobó que no hay un registro completado visible con esa clave.';
    }
  }
  function refreshPreviewFromForm(showErrors = true) {
    if (!overlay || !activeRecipe) return;
    const portions = overlay.querySelector('#e52ServingsMade')?.value;
    const today = localDate();
    const dateValue = overlay.querySelector('#e52PreparedOn')?.value;
    const status = overlay.querySelector('#e52PreviewStatus');
    const submit = overlay.querySelector('#e52ConfirmRecipePrep');
    try {
      if (!safeDate(dateValue) || dateValue > today) throw new Error('La fecha de preparación debe ser válida y no futura.');
      const plan = buildPreview(activeRecipe, activePantry, portions, today);
      renderPreview(plan);
      if (status) status.textContent = `Vista previa de ${plan.pantryRows} lotes activos con cantidad positiva. Las existencias vencidas y los lotes archivados se excluyen.`;
      if (submit) submit.disabled = busy || !plan.canConfirm;
      const out = overlay.querySelector('#e52RecipePrepStatus'); if (out && showErrors) out.textContent = '';
      return plan;
    } catch (error) {
      const host = overlay.querySelector('#e52RecipePrepPreview'); if (host) host.innerHTML = `<p class="e52-recipe-prep-error" role="alert">${esc(error.message)}</p>`;
      if (status) status.textContent = 'No se puede confirmar el cálculo.';
      if (submit) submit.disabled = true;
      if (showErrors) { const out = overlay.querySelector('#e52RecipePrepStatus'); if (out) out.textContent = error.message; }
      return null;
    }
  }
  async function refreshPantry() {
    if (busy || !overlay || !ownerAtOpen) return;
    const button = overlay.querySelector('#e52RefreshPantry'); if (button) { button.disabled = true; button.textContent = 'Actualizando…'; }
    try {
      await assertOwner(ownerAtOpen);
      const response = await activeClient.from('nutrition_pantry_items').select('id,user_id,name,brand,quantity,unit,preparation_state,expires_on,is_archived,created_at').eq('user_id', ownerAtOpen).eq('is_archived', false).gt('quantity', 0).order('expires_on', { ascending: true, nullsFirst: false }).order('created_at', { ascending: true }).limit(MAX_PANTRY_ROWS);
      if (response?.error) throw response.error;
      await assertOwner(ownerAtOpen);
      activePantry = Array.isArray(response.data) ? response.data : [];
      if (activePantry.length >= MAX_PANTRY_ROWS) throw new Error('La despensa supera el límite seguro de vista previa. No confirmes hasta reducir la cantidad de lotes cargados.');
      const status = overlay.querySelector('#e52RecipePrepStatus'); if (status) status.textContent = 'Existencias actualizadas. Revisá la vista previa antes de confirmar.';
      refreshPreviewFromForm(false);
    } catch (error) {
      const status = overlay?.querySelector('#e52RecipePrepStatus'); if (status) status.textContent = `No se actualizaron las existencias: ${error.message}`;
    } finally {
      if (button?.isConnected) { button.disabled = false; button.textContent = 'Actualizar existencias'; }
    }
  }
  async function submitPreparation(event) {
    event.preventDefault();
    if (busy || !overlay || !activeRecipe || !activeClient) return;
    const plan = refreshPreviewFromForm(true);
    if (!plan?.canConfirm) return;
    const preparedOn = text(overlay.querySelector('#e52PreparedOn')?.value);
    const servingsMade = finite(overlay.querySelector('#e52ServingsMade')?.value);
    const weightText = text(overlay.querySelector('#e52FinishedWeight')?.value);
    const weight = weightText ? finite(weightText) : null;
    const notes = text(overlay.querySelector('#e52PreparationNotes')?.value);
    const status = overlay.querySelector('#e52RecipePrepStatus');
    if (!safeDate(preparedOn) || preparedOn > localDate() || servingsMade === null || servingsMade < 0.1 || servingsMade > 1000 || (weightText && (weight === null || weight <= 0 || weight > 100000000)) || notes.length > 2000) {
      if (status) status.textContent = 'Revisá fecha, porciones, peso y notas antes de confirmar.'; return;
    }
    if (!window.confirm(`¿Confirmás que preparaste «${activeRecipe.name}» y querés registrar la preparación y descontar el stock compatible?\n\nLa operación es transaccional e idempotente. Los ingredientes faltantes no se descuentan; corregir un error requiere un movimiento de ajuste.`)) return;
    const owner = ownerAtOpen, recipeId = String(activeRecipe.id), opKey = operationKey, client = activeClient;
    const pending = { version: 1, owner, recipeId, operationKey: opKey, preparedOn, servingsMade, finishedWeightG: weight, notes, recipeSignature: recipeFingerprint(activeRecipe), createdAt: new Date().toISOString() };
    if (!writePendingOperation(pending)) {
      if (status) status.textContent = 'El navegador no permitió guardar la clave temporal de la operación. Por seguridad no se envió la preparación ni se descontó despensa. Revisá la configuración de almacenamiento de esta pestaña y volvé a intentar.';
      return;
    }
    let keepPayloadLocked = false;
    let rpcReturnedError = false;
    busy = true;
    for (const el of overlay.querySelectorAll('input,textarea,button')) el.disabled = true;
    if (status) status.textContent = 'Confirmando preparación y registrando movimientos… No cierres esta ventana.';
    try {
      await assertOwner(owner, client);
      const response = await client.rpc('nutrition_prepare_recipe_and_consume_pantry_e52', {
        p_recipe_id: recipeId,
        p_operation_key: opKey,
        p_prepared_on: preparedOn,
        p_finished_weight_g: weight,
        p_servings_made: servingsMade,
        p_notes: notes
      });
      if (response?.error) { rpcReturnedError = true; throw response.error; }
      await assertOwner(owner, client);
      const result = response?.data && typeof response.data === 'object' ? response.data : {};
      if (result.ok !== true || !result.preparation_id) throw new Error('El servidor no devolvió una confirmación válida. Revisá historial y movimientos antes de reintentar.');
      clearPendingOperation(owner, recipeId, opKey);
      closeDialog();
      const message = result.duplicate
        ? `Esta preparación ya estaba registrada. No se volvió a descontar stock. Registro: ${result.preparation_id}.`
        : `${result.message || 'Preparación registrada.'} Lotes descontados: ${Number(result.inventory_batches_deducted) || 0}; ingredientes por revisar: ${Number(result.ingredients_needing_review) || 0}.`;
      showToast(message, result.ingredients_needing_review || result.ingredients_without_full_stock ? 'warning' : 'success');
      window.dispatchEvent(new CustomEvent('agenda:nutrition-recipe-preparation-e52-saved', { detail: { userId: owner, preparationId: result.preparation_id, recipeId, result } }));
    } catch (error) {
      const stillSame = await currentOwner(client).then(uid => uid === owner).catch(() => false);
      if (!stillSame) {
        closeDialog();
        showToast('La cuenta cambió durante la respuesta. Se cerró el panel para proteger la privacidad. La clave temporal se conserva solo para la cuenta original; antes de repetir, revisá su historial y movimientos.', 'error');
        return;
      }
      if (rpcReturnedError) {
        try {
          const existing = await findPreparationByOperation(client, owner, opKey);
          if (existing && completedE52Preparation(existing)) {
            clearPendingOperation(owner, recipeId, opKey);
            closeDialog();
            showToast('La preparación ya figura en el historial. No se volvió a descontar stock.', 'success');
            return;
          }
          if (existing) {
            keepPayloadLocked = true;
            if (status) status.textContent = 'La clave temporal ya aparece asociada a un registro de otro flujo. No reintentes automáticamente; revisá el historial y los movimientos antes de continuar.';
          } else {
            // PostgreSQL returned an error and the transactional RPC has no row
            // under this key, so this attempt did not commit a preparation.
            clearPendingOperation(owner, recipeId, opKey);
            operationKey = makeOperationKey();
            const submit = overlay.querySelector('#e52ConfirmRecipePrep');
            const cancel = overlay.querySelector('#e52CancelRecipePrep');
            if (submit) { submit.textContent = 'Confirmar preparación y descontar stock'; submit.disabled = false; }
            if (cancel) cancel.textContent = 'Cancelar';
            if (status) status.textContent = `El servidor rechazó la operación y el historial confirma que no quedó registrada con esta clave; no se aplicó un descuento parcial. Revisá los datos y volvé a intentar si corresponde. Detalle: ${error?.message || 'error desconocido'}`;
          }
        } catch (lookupError) {
          keepPayloadLocked = true;
          if (status) status.textContent = `No se pudo confirmar la respuesta ni consultar el historial para resolver el estado de forma segura (${lookupError?.message || 'error desconocido'}). Conservé los datos y la clave; reintentá cuando se restablezca la conexión.`;
        }
      } else {
        // Network/connection exceptions are ambiguous: keep the exact payload
        // in sessionStorage and lock the fields so it can be safely resumed later.
        keepPayloadLocked = true;
        if (status) status.textContent = `No se pudo confirmar la respuesta: ${error?.message || 'error desconocido'}. Conservé temporalmente los datos y la clave de esta operación en la pestaña. Reabrí la receta para comprobar el historial y reintentar de forma segura.`;
      }
      if (keepPayloadLocked) {
        for (const id of ['#e52PreparedOn','#e52ServingsMade','#e52FinishedWeight','#e52PreparationNotes','#e52RefreshPantry']) {
          const input = overlay.querySelector(id); if (input) input.disabled = true;
        }
        const submit = overlay.querySelector('#e52ConfirmRecipePrep'); if (submit) { submit.disabled = !activeRecipe || !Array.isArray(activeRecipe.ingredients) || !activeRecipe.ingredients.length; submit.textContent = 'Reintentar la misma confirmación'; }
        const cancel = overlay.querySelector('#e52CancelRecipePrep'); if (cancel) { cancel.disabled = false; cancel.textContent = 'Cerrar y revisar historial'; }
      }
    } finally {
      busy = false;
      if (overlay && ownerAtOpen === owner && !keepPayloadLocked) {
        for (const el of overlay.querySelectorAll('input,textarea,button')) if (el.id !== 'e52ConfirmRecipePrep' && el.id !== 'e52CancelRecipePrep') el.disabled = false;
        const submit = overlay.querySelector('#e52ConfirmRecipePrep');
        const currentPlan = refreshPreviewFromForm(false);
        if (submit) submit.disabled = !currentPlan?.canConfirm;
      }
    }
  }
  async function openPreparation(recipeId, trigger) {
    if (overlay) closeDialog();
    triggerAtOpen = trigger || null;
    mountOverlay();
    const client = await supabaseClient();
    const uid = await currentOwner(client);
    ownerAtOpen = uid;
    activeClient = client;
    operationKey = makeOperationKey();
    try {
      const loaded = await loadInputs(recipeId, uid);
      await assertOwner(uid, loaded.client);
      activeClient = loaded.client; activeRecipe = loaded.recipe; activePantry = loaded.pantry;
      const pending = readPendingOperation(uid, recipeId);
      if (pending) {
        operationKey = pending.operationKey;
        const existing = await findPreparationByOperation(loaded.client, uid, pending.operationKey);
        await assertOwner(uid, loaded.client);
        if (existing && completedE52Preparation(existing)) {
          clearPendingOperation(uid, recipeId, pending.operationKey);
          closeDialog();
          showToast('Encontré la preparación pendiente en el historial. Ya estaba registrada y no se volvió a descontar stock.', 'success');
          return;
        }
        if (existing) {
          loadError('La clave temporal de esta pestaña ya aparece asociada a un registro de preparación de otro flujo. No se volvió a descontar stock. Revisá el historial y los movimientos antes de abrir una operación nueva.');
          return;
        }
        renderForm(pending, pending.recipeSignature !== recipeFingerprint(activeRecipe));
      } else {
        renderForm();
      }
    } catch (error) { loadError(`No se pudo preparar la vista previa. ${error?.message || 'Error desconocido'}`); }
  }
  function makeOperationKey() {
    try { return `e52-recipe-prep:${crypto.randomUUID()}`; }
    catch (_) { return `e52-recipe-prep:${Date.now()}-${Math.random().toString(16).slice(2)}`; }
  }
  function injectButtons() {
    if (!document.body) return;
    for (const card of document.querySelectorAll('[data-recipe-card]')) {
      const controls = card.querySelector('.nutrition-recipe-card-controls');
      const recipeId = text(card.getAttribute('data-recipe-card'));
      if (!controls || !recipeId || controls.querySelector('[data-e52-prepare-recipe]')) continue;
      const button = document.createElement('button'); button.type = 'button'; button.className = 'nutrition-advanced-secondary e52-recipe-prep-launch';
      button.dataset.e52PrepareRecipe = recipeId; button.textContent = 'Preparar y descontar despensa';
      button.title = 'Registrar una preparación real y descontar de forma transaccional solo los lotes compatibles disponibles.';
      const register = controls.querySelector('[data-recipe-log]');
      if (register?.parentNode === controls) register.insertAdjacentElement('afterend', button); else controls.appendChild(button);
    }
  }
  function onDocumentClick(event) {
    const button = event.target?.closest?.('[data-e52-prepare-recipe]');
    if (!button) return;
    event.preventDefault(); event.stopPropagation();
    openPreparation(button.dataset.e52PrepareRecipe, button).catch(error => loadError(error?.message || 'No se pudo abrir la preparación.'));
  }
  function install() {
    if (!document.body || observer) return;
    injectButtons();
    observer = new MutationObserver(() => injectButtons());
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('click', onDocumentClick, true);
    const client = window.sb;
    if (client?.auth?.onAuthStateChange) {
      const { data } = client.auth.onAuthStateChange(() => {
        if (overlay && !busy) {
          closeDialog();
          showToast('La sesión cambió. Cerré la preparación para no mezclar datos entre cuentas.', 'warning');
        }
      });
      authSubscription = data?.subscription || null;
    }
  }

  window.AgendaNutritionRecipePreparationPantryE52 = Object.freeze({
    normalizeText, canonicalUnit, dimension, factor, buildPreview,
    get dialogOpen() { return Boolean(overlay); },
    close: closeDialog
  });
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
    else install();
  }
})();
