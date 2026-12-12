/* AgendaFICH E86 — revisión por ingrediente y recuperación segura de borradores.
 * Solo mejora la presentación y recuperación local del editor de recetas.
 * No realiza escrituras, no reintenta guardados y delega en las APIs existentes.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const text = value => String(value ?? '').trim();
  const escapeHtml = value => {
    const node = document.createElement('span');
    node.textContent = value ?? '';
    return node.innerHTML;
  };
  const normalize = value => text(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es-AR').replace(/\s+/g, ' ');
  const number = value => {
    if (value === null || value === undefined || text(value) === '') return NaN;
    const result = Number(value);
    return Number.isFinite(result) ? result : NaN;
  };

  const MISSING_LABELS = {
    calories: 'energía', kcal: 'energía', energy: 'energía',
    protein: 'proteínas', proteina: 'proteínas', proteínas: 'proteínas',
    carbs: 'carbohidratos', carbohydrate: 'carbohidratos', carbohidratos: 'carbohidratos',
    fat: 'grasas', grasa: 'grasas', grasas: 'grasas',
    fiber: 'fibra', fibre: 'fibra'
  };

  function qualityFor(food) {
    const integration = window.AgendaNutritionRecipeIntegrationE85;
    if (typeof integration?.qualityLabel === 'function') {
      try { return integration.qualityLabel(food); } catch (_) {}
    }
    const status = text(food?.nutrition_quality_status || food?.nutritionQualityStatus || 'legacy_unverified').toLowerCase();
    const missing = Array.isArray(food?.nutrition_missing_fields) ? food.nutrition_missing_fields
      : Array.isArray(food?.nutritionMissing) ? food.nutritionMissing : [];
    if (status === 'user_verified' && !missing.length) return 'Verificado';
    if (missing.length || status === 'incomplete') return 'Datos por revisar';
    if (status === 'source_complete') return 'Fuente sin revisar';
    if (status === 'manual_unverified') return 'Carga manual';
    return 'Origen sin verificar';
  }

  function sourceFor(food) {
    const source = normalize(food?.source || food?.data_source_label || '');
    if (food?.user_food_id || food?.userFoodId || source.includes('mis alimentos') || source.includes('user food')) return 'Mis alimentos';
    if (food?.catalog_id || food?.catalogId || source.includes('catalogo')) return 'Catálogo';
    return text(food?.data_source_label || food?.source) || 'Origen no registrado';
  }

  function missingLabels(food) {
    const values = Array.isArray(food?.nutrition_missing_fields) ? food.nutrition_missing_fields
      : Array.isArray(food?.nutritionMissing) ? food.nutritionMissing : [];
    return [...new Set(values.map(value => {
      const key = normalize(value).replace(/[^a-záéíóú]+/g, ' ').trim();
      const compact = key.replace(/\s+/g, '');
      return MISSING_LABELS[key] || MISSING_LABELS[compact] || text(value);
    }).filter(Boolean))];
  }

  function equivalenceFor(food) {
    const quantity = number(food?.quantity);
    const api = window.AgendaNutritionData;
    if (Number.isFinite(quantity) && quantity > 0 && typeof api?.weightInGrams === 'function') {
      try {
        const grams = number(api.weightInGrams(food, quantity));
        if (Number.isFinite(grams) && grams > 0) return { known: true, grams };
      } catch (_) {}
    }
    const stored = number(food?.quantity_in_grams);
    if (Number.isFinite(stored) && stored > 0) return { known: true, grams: stored };
    return { known: false, grams: null };
  }

  function assessIngredient(food, index = 0) {
    const name = text(food?.name || food?.food_name) || `Ingrediente ${index + 1}`;
    const quality = qualityFor(food || {});
    const missing = missingLabels(food || {});
    const equivalence = equivalenceFor(food || {});
    const unit = text(food?.unit || 'g');
    const preparation = ({ raw: 'Crudo', cooked: 'Cocido', prepared: 'Preparado', unspecified: 'Sin especificar' })[
      text(food?.preparation_state || food?.preparationState || 'unspecified').toLowerCase()
    ] || 'Sin especificar';
    const userFoodId = text(food?.user_food_id || food?.userFoodId);
    const qualityNeedsReview = quality !== 'Verificado';
    return {
      index,
      name,
      brand: text(food?.brand),
      source: sourceFor(food || {}),
      quality,
      missing,
      unit,
      preparation,
      equivalenceKnown: equivalence.known,
      grams: equivalence.grams,
      userFoodId,
      needsReview: qualityNeedsReview || !equivalence.known
    };
  }

  function summarizeDraft(draft = {}) {
    const ingredients = Array.isArray(draft.ingredients) ? draft.ingredients : [];
    const rows = ingredients.map(assessIngredient);
    return {
      ingredientCount: rows.length,
      personalCount: rows.filter(row => row.source === 'Mis alimentos').length,
      verifiedCount: rows.filter(row => row.quality === 'Verificado').length,
      reviewCount: rows.filter(row => row.quality !== 'Verificado').length,
      missingEquivalenceCount: rows.filter(row => !row.equivalenceKnown).length,
      missingNutritionCount: rows.filter(row => row.missing.length > 0 || row.quality === 'Datos por revisar').length,
      rows
    };
  }

  function isRecipeSaveFailure(value) {
    const message = normalize(value);
    return /no se pudo guardar la receta|no se pudo guardar|error al guardar la receta|fallo el guardado/.test(message);
  }

  function isIngredientSearchFailure(value) {
    const message = normalize(value);
    return /no se pudo buscar el alimento|no se pudieron buscar los alimentos|error al buscar el alimento/.test(message);
  }

  function createDraftExport(draft, exportedAt = new Date().toISOString()) {
    return {
      format: 'agenda-fich-recipe-draft',
      version: 1,
      exportedAt,
      purpose: 'Copia local de recuperación. No confirma que la receta se haya guardado en Supabase.',
      recipe: draft && typeof draft === 'object' ? draft : {}
    };
  }

  function ingredientRowsHtml(summary) {
    if (!summary.rows.length) return '<p class="e86-review-empty">Agregá ingredientes para revisar su procedencia, calidad y equivalencias.</p>';
    return summary.rows.map(row => {
      const badges = [
        `<span class="e86-tag ${row.source === 'Mis alimentos' ? 'is-personal' : 'is-source'}">${escapeHtml(row.source)}</span>`,
        `<span class="e86-tag ${row.quality === 'Verificado' ? 'is-verified' : 'is-review'}">${escapeHtml(row.quality)}</span>`,
        `<span class="e86-tag ${row.equivalenceKnown ? 'is-verified' : 'is-review'}">${row.equivalenceKnown ? `Equivalencia: ${escapeHtml(new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 }).format(row.grams))} g` : 'Equivalencia pendiente'}</span>`
      ].join('');
      const details = [row.brand, row.preparation, row.unit ? `Unidad: ${row.unit}` : '', row.missing.length ? `No informados: ${row.missing.join(', ')}` : '']
        .filter(Boolean).map(escapeHtml).join(' · ');
      return `<li class="e86-ingredient-row"><div class="e86-ingredient-main"><strong>${escapeHtml(row.name)}</strong><div class="e86-ingredient-tags">${badges}</div><small>${details || 'Sin detalles adicionales'}</small></div></li>`;
    }).join('');
  }

  function renderIngredientReview(panel, draft) {
    const host = panel.querySelector('[data-e86-ingredient-review]');
    if (!host) return;
    const summary = summarizeDraft(draft);
    const signature = JSON.stringify(summary);
    if (host.dataset.signature === signature) return;
    host.dataset.signature = signature;
    const needsReview = summary.reviewCount + summary.missingEquivalenceCount > 0;
    const headline = summary.ingredientCount
      ? `${summary.ingredientCount} ingrediente${summary.ingredientCount === 1 ? '' : 's'} · ${summary.verifiedCount} verificado${summary.verifiedCount === 1 ? '' : 's'} · ${summary.reviewCount} por revisar`
      : 'Todavía no hay ingredientes';
    host.innerHTML = `<details class="e86-ingredient-review-details" ${needsReview ? 'data-has-review="true"' : ''}>
      <summary><span><strong>Detalle de calidad por ingrediente</strong><small>${escapeHtml(headline)}</small></span><span class="e86-review-chevron" aria-hidden="true">⌄</span></summary>
      <div class="e86-ingredient-review-body">
        <div class="e86-review-counts"><span>${summary.personalCount} propios</span><span>${summary.missingNutritionCount} con datos nutricionales pendientes</span><span>${summary.missingEquivalenceCount} sin equivalencia confirmada</span></div>
        <ul class="e86-ingredient-review-list">${ingredientRowsHtml(summary)}</ul>
        <p class="e86-review-note">Estos indicadores describen la información disponible en cada ficha. “Verificado” significa revisado por vos; no es una certificación independiente.</p>
      </div>
    </details>`;
  }

  function ensureIngredientReview(form, panel) {
    if (!form || !panel || panel.querySelector('[data-e86-ingredient-review]')) return;
    const host = document.createElement('div');
    host.className = 'e86-recipe-ingredient-review';
    host.dataset.e86IngredientReview = '';
    host.innerHTML = '<div data-e86-ingredient-review></div>';
    const issues = panel.querySelector('[data-e53-issues]');
    if (issues) issues.insertAdjacentElement('beforebegin', host);
    else panel.appendChild(host);
  }

  function downloadDraft(form, button) {
    const bridge = window.__agendaNutritionRecipeDraftE53;
    if (typeof bridge?.getDraft !== 'function') throw new Error('El borrador ya no está disponible. Mantené abierto el editor y volvé a intentar.');
    const draft = bridge.getDraft();
    const payload = createDraftExport(draft);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    anchor.href = href;
    anchor.download = `agenda-fich-borrador-receta-${date}.json`;
    anchor.hidden = true;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 1500);
    if (button) button.textContent = 'Copia descargada';
    const status = form.querySelector('#nutritionRecipeSaveStatus');
    if (status) status.textContent = 'Se descargó una copia local del borrador. Todavía no confirma el guardado remoto; revisá Mis recetas antes de repetir la operación.';
  }

  function updateSaveRecovery(form) {
    const status = form.querySelector('#nutritionRecipeSaveStatus');
    if (!status) return;
    const failed = isRecipeSaveFailure(status.textContent);
    let panel = form.querySelector('[data-e86-save-recovery]');
    if (!failed) {
      panel?.remove();
      return;
    }
    if (!panel) {
      panel = document.createElement('aside');
      panel.className = 'e86-save-recovery';
      panel.dataset.e86SaveRecovery = '';
      panel.setAttribute('role', 'alert');
      panel.setAttribute('aria-live', 'assertive');
      panel.innerHTML = `<div><strong>No se confirmó el guardado</strong><p class="e86-recovery-copy"></p></div><button type="button" class="e86-download-draft">Descargar copia del borrador</button>`;
      status.insertAdjacentElement('afterend', panel);
      panel.querySelector('button').addEventListener('click', event => {
        const button = event.currentTarget;
        if (button.disabled) return;
        button.disabled = true;
        button.textContent = 'Preparando copia…';
        try { downloadDraft(form, button); }
        catch (error) {
          button.disabled = false;
          button.textContent = 'Reintentar descarga';
          const copy = panel.querySelector('.e86-recovery-copy');
          if (copy) copy.textContent = `${copy.textContent} ${text(error?.message)}`;
        }
      });
    }
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    const copy = panel.querySelector('.e86-recovery-copy');
    const recoveryMessage = offline
      ? 'No hay conexión. El borrador sigue en este editor; descargá una copia y esperá a recuperar la conexión. No cierres la ventana si todavía necesitás estos cambios.'
      : 'El borrador sigue en este editor. Descargá una copia antes de salir. Como la respuesta remota pudo interrumpirse, revisá Mis recetas antes de intentar guardar otra vez para evitar duplicados.';
    if (copy && copy.textContent !== recoveryMessage) copy.textContent = recoveryMessage;
    const button = panel.querySelector('button');
    if (button && button.textContent !== 'Copia descargada' && button.textContent !== 'Descargar copia del borrador' && !button.disabled) button.textContent = 'Descargar copia del borrador';
  }

  function updateSearchRecovery() {
    const results = $('nutritionRecipeIngredientResults');
    if (!results) return;
    let retry = results.querySelector('[data-e86-retry-search]');
    if (!isIngredientSearchFailure(results.textContent)) {
      retry?.remove();
      return;
    }
    if (retry) return;
    retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'e86-search-retry';
    retry.dataset.e86RetrySearch = '';
    retry.textContent = 'Reintentar búsqueda';
    retry.disabled = typeof navigator !== 'undefined' && navigator.onLine === false;
    retry.addEventListener('click', () => {
      const search = $('nutritionRecipeIngredientSearchBtn');
      if (!search || search.disabled || retry.disabled) return;
      retry.disabled = true;
      retry.textContent = 'Reintentando…';
      search.click();
    });
    results.appendChild(retry);
  }

  let observer = null;
  let scanning = false;
  let scanQueued = false;
  function queueScan() {
    if (scanQueued) return;
    scanQueued = true;
    Promise.resolve().then(() => {
      scanQueued = false;
      scan();
    });
  }

  function scan() {
    if (scanning || !document.body) return;
    scanning = true;
    try {
      const form = $('nutritionRecipeSaveForm');
      const panel = $('nutritionRecipeQualityE53');
      if (form && panel) {
        ensureIngredientReview(form, panel);
        const review = panel.querySelector('[data-e86-ingredient-review]');
        const bridge = window.__agendaNutritionRecipeDraftE53;
        if (review && typeof bridge?.getDraft === 'function') {
          try { renderIngredientReview(panel, bridge.getDraft()); }
          catch (_) { review.textContent = 'No se pudo leer el detalle de los ingredientes. El resto del editor sigue disponible.'; }
        }
        updateSaveRecovery(form);
      }
      updateSearchRecovery();
    } finally {
      scanning = false;
    }
  }

  function init() {
    if (!document.body || observer) return;
    observer = new MutationObserver(queueScan);
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    document.addEventListener('input', event => { if (event.target?.closest?.('#nutritionRecipeSaveForm')) queueScan(); }, true);
    document.addEventListener('change', event => { if (event.target?.closest?.('#nutritionRecipeSaveForm')) queueScan(); }, true);
    window.addEventListener('agenda:recipe-draft-changed-e53', queueScan);
    window.addEventListener('online', queueScan);
    window.addEventListener('offline', queueScan);
    queueScan();
  }

  window.AgendaNutritionRecipeQualityRecoveryE86 = {
    assessIngredient,
    summarizeDraft,
    isRecipeSaveFailure,
    isIngredientSearchFailure,
    createDraftExport,
    refresh: queueScan
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
