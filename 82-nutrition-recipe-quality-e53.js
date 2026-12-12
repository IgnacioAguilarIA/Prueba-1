/* AgendaFICH E53 — revisión de calidad de recetas antes de guardar.
   Alcance exclusivo del editor de recetas de Alimentación; no escribe en Supabase. */
(function(){
  'use strict';
  const METRICS = {
    calories: { label: 'Energía', unit: 'kcal', total: 'total_calories' },
    protein: { label: 'Proteínas', unit: 'g', total: 'total_protein_g' },
    carbs: { label: 'Carbohidratos', unit: 'g', total: 'total_carbs_g' },
    fat: { label: 'Grasas', unit: 'g', total: 'total_fat_g' },
    fiber: { label: 'Fibra', unit: 'g', total: 'total_fiber_g' }
  };
  const text = value => String(value ?? '').trim();
  const number = value => {
    if (value === null || value === undefined || text(value) === '') return NaN;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : NaN;
  };
  const normalize = value => text(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-AR').replace(/\s+/g, ' ');
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
  const fmt = value => {
    const n = Number(value);
    if (!Number.isFinite(n)) return '—';
    return new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 }).format(Math.round(n * 10) / 10);
  };

  function analyzeRecipeDraft(draft = {}) {
    const blockers = [];
    const warnings = [];
    const notes = [];
    const ingredients = Array.isArray(draft.ingredients) ? draft.ingredients : [];
    const name = text(draft.name);
    const servings = number(draft.servings);
    const prepTime = number(draft.prepTime === '' ? 0 : draft.prepTime);
    const cookTime = number(draft.cookTime === '' ? 0 : draft.cookTime);
    const finishedWeight = draft.finishedWeight === '' || draft.finishedWeight == null ? null : number(draft.finishedWeight);
    const instructions = Array.isArray(draft.instructions) ? draft.instructions.map(text).filter(Boolean) : [];

    if (!name) blockers.push({ code: 'name_missing', message: 'Ingresá un nombre para la receta.' });
    else if (name.length > 120) blockers.push({ code: 'name_too_long', message: 'El nombre no puede superar 120 caracteres.' });
    if (!Number.isFinite(servings) || servings < 0.1 || servings > 1000) blockers.push({ code: 'servings_invalid', message: 'El rendimiento debe estar entre 0,1 y 1000 porciones.' });
    if (ingredients.length < 1) blockers.push({ code: 'ingredients_missing', message: 'Agregá al menos un ingrediente con cantidad.' });
    if (ingredients.length > 200) blockers.push({ code: 'ingredients_too_many', message: 'La receta supera el límite de 200 ingredientes por preparación.' });
    if (!Number.isFinite(prepTime) || !Number.isInteger(prepTime) || prepTime < 0 || prepTime > 1440) blockers.push({ code: 'prep_time_invalid', message: 'El tiempo de preparación debe ser un número entero entre 0 y 1440 minutos.' });
    if (!Number.isFinite(cookTime) || !Number.isInteger(cookTime) || cookTime < 0 || cookTime > 1440) blockers.push({ code: 'cook_time_invalid', message: 'El tiempo de cocción debe ser un número entero entre 0 y 1440 minutos.' });
    if (finishedWeight !== null && (!Number.isFinite(finishedWeight) || finishedWeight <= 0 || finishedWeight > 1000000)) blockers.push({ code: 'finished_weight_invalid', message: 'El peso final debe ser mayor que cero y no superar 1.000.000 g.' });
    if (Array.isArray(draft.instructions) && draft.instructions.length > 40) blockers.push({ code: 'too_many_steps', message: 'Una receta puede tener como máximo 40 pasos.' });
    if (instructions.some(step => step.length > 1000)) blockers.push({ code: 'step_too_long', message: 'Cada paso puede tener como máximo 1000 caracteres.' });
    if (draft.calculationError) blockers.push({ code: 'nutrition_calculation_failed', message: text(draft.calculationError) || 'No se pueden convertir todas las cantidades a gramos con los datos actuales.' });

    const duplicateMap = new Map();
    const unspecified = [];
    const quantityIssues = [];
    ingredients.forEach((item, index) => {
      const itemName = text(item?.name || item?.food_name);
      const quantity = number(item?.quantity);
      const unit = text(item?.unit);
      if (!itemName) quantityIssues.push(`Ingrediente ${index + 1}: falta el nombre.`);
      if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 100000) quantityIssues.push(`${itemName || `Ingrediente ${index + 1}`}: ingresá una cantidad mayor que cero y no superior a 100.000.`);
      if (!unit || unit.length > 32) quantityIssues.push(`${itemName || `Ingrediente ${index + 1}`}: revisá la unidad.`);
      const state = text(item?.preparation_state || item?.preparationState || 'unspecified').toLowerCase();
      if (!['raw', 'cooked', 'prepared', 'unspecified'].includes(state)) quantityIssues.push(`${itemName || `Ingrediente ${index + 1}`}: el estado de preparación no es válido.`);
      else if (state === 'unspecified') unspecified.push(itemName || `Ingrediente ${index + 1}`);
      const key = `${normalize(itemName)}|${normalize(item?.brand)}|${state}`;
      if (itemName) duplicateMap.set(key, [...(duplicateMap.get(key) || []), itemName]);
    });
    quantityIssues.forEach(message => blockers.push({ code: 'ingredient_invalid', message }));

    if (!instructions.length) warnings.push({ code: 'instructions_missing', message: 'La receta no tiene instrucciones paso a paso. Podés guardarla así, pero no estará disponible en el modo de cocina guiada.' });
    if (unspecified.length) warnings.push({ code: 'preparation_unspecified', message: `${unspecified.length} ingrediente${unspecified.length === 1 ? '' : 's'} no especifica${unspecified.length === 1 ? '' : 'n'} si está${unspecified.length === 1 ? '' : 'n'} crudo${unspecified.length === 1 ? '' : 's'}, cocido${unspecified.length === 1 ? '' : 's'} o preparado${unspecified.length === 1 ? '' : 's'}. Verificalo si el estado cambia los valores o la equivalencia.` });
    const duplicates = [...duplicateMap.values()].filter(rows => rows.length > 1);
    if (duplicates.length) warnings.push({ code: 'possible_duplicate_ingredients', message: `${duplicates.length} grupo${duplicates.length === 1 ? '' : 's'} de ingredientes repetidos. Pueden ser intencionales; confirmá que no hayas agregado el mismo ingrediente por error.` });

    const missingByIngredient = Array.isArray(draft.ingredientMissingMetrics) ? draft.ingredientMissingMetrics : [];
    const unknownMetrics = Array.isArray(draft.totals?.unknownMetrics) ? [...new Set(draft.totals.unknownMetrics.filter(key => METRICS[key]))] : [];
    if (unknownMetrics.length) warnings.push({ code: 'nutrition_incomplete', message: `No se conocen con suficiente confianza estos valores: ${unknownMetrics.map(key => METRICS[key].label.toLowerCase()).join(', ')}. Se mostrarán como datos incompletos, no como cero confirmado.` });
    else if (missingByIngredient.some(row => Array.isArray(row.metrics) && row.metrics.length)) warnings.push({ code: 'ingredient_nutrition_incomplete', message: 'Uno o más ingredientes tienen datos nutricionales incompletos. Revisá el detalle de cada alimento.' });

    const ingredientWeight = number(draft.totals?.ingredient_weight_g);
    const totalWeight = number(draft.totals?.total_weight_g);
    if (finishedWeight === null && Number.isFinite(ingredientWeight) && ingredientWeight > 0) {
      notes.push('El peso total se estima sumando los ingredientes. Si necesitás valores más precisos por 100 g, pesá la preparación terminada.');
    }
    if (finishedWeight !== null && Number.isFinite(ingredientWeight) && ingredientWeight > 0) {
      const ratio = Math.abs(finishedWeight - ingredientWeight) / ingredientWeight;
      if (ratio > 0.5) warnings.push({ code: 'weight_difference_large', message: `El peso final (${fmt(finishedWeight)} g) difiere más de un 50 % del peso sumado de los ingredientes (${fmt(ingredientWeight)} g). Puede ser correcto por absorción o evaporación, pero conviene confirmar que las unidades y el peso final correspondan a toda la preparación.` });
    }
    if (!Number.isFinite(totalWeight) || totalWeight <= 0) {
      if (!blockers.some(item => item.code === 'nutrition_calculation_failed')) blockers.push({ code: 'weight_unavailable', message: 'No se pudo obtener un peso total confiable. Revisá las cantidades y sus conversiones.' });
    }

    const servingsSafe = Number.isFinite(servings) && servings > 0 ? servings : null;
    const unknown = new Set(unknownMetrics);
    const perServing = {};
    for (const [key, metric] of Object.entries(METRICS)) {
      const raw = number(draft.totals?.[metric.total]);
      perServing[key] = !servingsSafe || unknown.has(key) || !Number.isFinite(raw) ? null : raw / servingsSafe;
    }
    perServing.weightG = servingsSafe && Number.isFinite(totalWeight) && totalWeight > 0 ? totalWeight / servingsSafe : null;

    return { blockers, warnings, notes, unknownMetrics, ingredientCount: ingredients.length, servingCount: servingsSafe, perServing, totals: draft.totals || null, instructionsCount: instructions.length };
  }

  function renderPanel(panel, draft, report, pristine = false) {
    const visibleReport = pristine ? { ...report, blockers: report.blockers.filter(item => item.code !== 'name_missing'), warnings: report.warnings.filter(item => item.code !== 'instructions_missing') } : report;
    const status = panel.querySelector('[data-e53-status]');
    const summary = panel.querySelector('[data-e53-summary]');
    const issueList = panel.querySelector('[data-e53-issues]');
    const perServing = panel.querySelector('[data-e53-per-serving]');
    const noteList = panel.querySelector('[data-e53-notes]');
    if (status) {
      status.className = `e53-recipe-quality-status ${pristine && !visibleReport.blockers.length && !visibleReport.warnings.length ? 'is-pending' : visibleReport.blockers.length ? 'is-blocked' : visibleReport.warnings.length ? 'has-warnings' : 'is-ready'}`;
      status.textContent = pristine && !visibleReport.blockers.length && !visibleReport.warnings.length ? 'Completá los datos básicos' : visibleReport.blockers.length ? `${visibleReport.blockers.length} punto${visibleReport.blockers.length === 1 ? '' : 's'} que corregir` : visibleReport.warnings.length ? `${visibleReport.warnings.length} punto${visibleReport.warnings.length === 1 ? '' : 's'} para revisar` : 'Sin observaciones detectadas';
    }
    if (summary) summary.innerHTML = `
      <div><span>Ingredientes</span><strong>${report.ingredientCount}</strong></div>
      <div><span>Rinde</span><strong>${report.servingCount ? `${escape(fmt(report.servingCount))} porciones` : 'Por revisar'}</strong></div>
      <div><span>Peso por porción</span><strong>${report.perServing.weightG === null ? 'No disponible' : `${escape(fmt(report.perServing.weightG))} g`}</strong></div>`;
    if (perServing) perServing.innerHTML = Object.entries(METRICS).map(([key, metric]) => {
      const value = report.perServing[key];
      return `<div><span>${escape(metric.label)}</span><strong>${value === null ? 'Datos incompletos' : `${escape(fmt(value))} ${metric.unit}`}</strong></div>`;
    }).join('');
    if (issueList) {
      const rows = [
        ...visibleReport.blockers.map(item => ({...item, level:'blocker', label:'Corregir'})),
        ...visibleReport.warnings.map(item => ({...item, level:'warning', label:'Revisar'}))
      ];
      issueList.innerHTML = rows.length ? rows.map(item => `<li class="e53-recipe-quality-issue ${item.level}"><span>${item.label}</span><p>${escape(item.message)}</p></li>`).join('') : pristine ? '<li class="e53-recipe-quality-ok"><span aria-hidden="true">•</span><p>El control se actualizará mientras completás la receta.</p></li>' : '<li class="e53-recipe-quality-ok"><span aria-hidden="true">✓</span><p>Los controles básicos no detectaron problemas en los datos actuales.</p></li>';
    }
    if (noteList) noteList.innerHTML = (pristine ? [] : report.notes).map(note => `<li>${escape(note)}</li>`).join('');
    panel.dataset.e53Blockers = String(visibleReport.blockers.length);
    panel.dataset.e53Warnings = String(visibleReport.warnings.length);
  }

  function attach(form) {
    if (!form || form.dataset.e53QualityAttached === 'true') return;
    const bridge = window.__agendaNutritionRecipeDraftE53;
    if (!bridge || typeof bridge.getDraft !== 'function') return;
    const preview = form.querySelector('#nutritionRecipePreview');
    if (!preview) return;
    const panel = document.createElement('section');
    panel.id = 'nutritionRecipeQualityE53';
    panel.className = 'e53-recipe-quality';
    panel.setAttribute('aria-labelledby', 'nutritionRecipeQualityE53Title');
    panel.innerHTML = `
      <header class="e53-recipe-quality-head">
        <div><h4 id="nutritionRecipeQualityE53Title">Revisión de calidad</h4><p>Comprobaciones orientativas antes de guardar. No reemplazan una verificación de la etiqueta o la receta original.</p></div>
        <span data-e53-status role="status" aria-live="polite">Revisando…</span>
      </header>
      <div class="e53-recipe-quality-summary" data-e53-summary></div>
      <div class="e53-recipe-quality-serving"><strong>Estimación por porción</strong><div data-e53-per-serving></div></div>
      <ul class="e53-recipe-quality-issues" data-e53-issues aria-live="polite"></ul>
      <ul class="e53-recipe-quality-notes" data-e53-notes></ul>`;
    preview.insertAdjacentElement('afterend', panel);
    form.dataset.e53QualityAttached = 'true';

    let hasInteracted = false;
    const refresh = () => {
      const current = window.__agendaNutritionRecipeDraftE53;
      if (!form.isConnected || form.dataset.e53QualityAttached !== 'true') return;
      if (!current || typeof current.getDraft !== 'function') return;
      let draft;
      try { draft = current.getDraft(); }
      catch (error) { draft = { ingredients: [], calculationError: text(error?.message) }; }
      renderPanel(panel, draft, analyzeRecipeDraft(draft), !hasInteracted);
    };
    const handleEdit = () => { hasInteracted = true; refresh(); };
    form.__e53RefreshRecipeQuality = refresh;
    form.addEventListener('input', handleEdit);
    form.addEventListener('change', handleEdit);
    form.addEventListener('click', event => { if (!event.target?.closest?.('[data-advanced-close]')) handleEdit(); });
    form.addEventListener('submit', event => {
      const current = window.__agendaNutritionRecipeDraftE53;
      if (!current || typeof current.getDraft !== 'function') return;
      let draft, report;
      try { draft = current.getDraft(); report = analyzeRecipeDraft(draft); }
      catch (error) {
        draft = { ingredients: [], calculationError: text(error?.message) || 'No se pudo validar la receta.' };
        report = analyzeRecipeDraft(draft);
      }
      renderPanel(panel, draft || {}, report);
      const status = form.querySelector('#nutritionRecipeSaveStatus');
      if (report.blockers.length) {
        event.preventDefault(); event.stopImmediatePropagation();
        if (status) status.textContent = `No se puede guardar todavía: ${report.blockers[0].message}`;
        panel.scrollIntoView({ block: 'nearest', behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ? 'auto' : 'smooth' });
        form.querySelector('#nutritionRecipeName')?.focus({ preventScroll: true });
        return;
      }
      if (report.warnings.length) {
        const message = `Antes de guardar, revisá estos puntos:\n\n${report.warnings.map(item => `• ${item.message}`).join('\n')}\n\n¿Querés guardar la receta de todas formas?`;
        if (!window.confirm(message)) {
          event.preventDefault(); event.stopImmediatePropagation();
          if (status) status.textContent = 'Guardado pausado. Podés revisar los avisos y volver a guardar.';
          panel.scrollIntoView({ block: 'nearest', behavior: 'auto' });
        }
      }
    }, true);
    refresh();
  }

  function locateForm() {
    const form = document.getElementById('nutritionRecipeSaveForm');
    if (form) attach(form);
  }
  document.addEventListener('input', event => { if (event.target?.closest?.('#nutritionRecipeSaveForm')) locateForm(); }, true);
  document.addEventListener('change', event => { if (event.target?.closest?.('#nutritionRecipeSaveForm')) locateForm(); }, true);
  window.addEventListener('agenda:recipe-draft-changed-e53', locateForm);
  window.addEventListener('agenda:recipe-draft-closed-e53', () => {});

  window.AgendaNutritionRecipeQualityE53 = { analyzeRecipeDraft, metrics: METRICS };
})();
