/* AgendaFICH E89 — organización guiada del editor de recetas.
 * Reordena nodos existentes sin cambiar IDs, datos, eventos ni persistencia.
 * Los detalles opcionales se pliegan en móvil para altas nuevas; al editar una
 * receta con datos adicionales se muestran abiertos para no ocultar información.
 */
(function () {
  'use strict';

  const FORM_SELECTOR = '#nutritionRecipeSaveForm';
  const $ = (selector, root = document) => root?.querySelector(selector) || null;
  let scheduled = false;

  function hasOptionalData(form) {
    const values = [
      $('#nutritionRecipeNotes', form)?.value,
      $('#nutritionRecipeInstructions', form)?.value,
      $('#nutritionRecipeFinishedWeight', form)?.value
    ].map(value => String(value ?? '').trim());
    const prep = Number($('#nutritionRecipePrepTime', form)?.value || 0);
    const cook = Number($('#nutritionRecipeCookTime', form)?.value || 0);
    return values.some(Boolean) || (Number.isFinite(prep) && prep > 0) || (Number.isFinite(cook) && cook > 0);
  }

  function isMobileLayout() {
    try { return window.matchMedia('(max-width: 620px)').matches; }
    catch (_) { return window.innerWidth <= 620; }
  }

  function placeQualityPanel(form) {
    const workspace = $('#e89RecipeIngredientWorkspace', form);
    const panel = $('#nutritionRecipeQualityE53', form);
    const optional = $('#e89RecipeOptionalDetails', form);
    if (!workspace) return;
    if (panel && workspace.nextElementSibling !== panel) workspace.insertAdjacentElement('afterend', panel);
    if (optional) {
      const anchor = panel || workspace;
      if (anchor.nextElementSibling !== optional) anchor.insertAdjacentElement('afterend', optional);
    }
  }

  function enhanceForm(form) {
    if (!form) return false;
    if (form.dataset.e89RecipeLayout === '1') { placeQualityPanel(form); return true; }

    const nameField = $('#nutritionRecipeName', form)?.closest('.field');
    const servingsField = $('#nutritionRecipeServings', form)?.closest('.field');
    const notesField = $('#nutritionRecipeNotes', form)?.closest('.field');
    const procedure = $('.nutrition-recipe-procedure', form);
    const finishedWeightField = $('#nutritionRecipeFinishedWeight', form)?.closest('.field');
    const ingredientEditor = $('.nutrition-recipe-editor-section', form);
    const addIngredient = $('.nutrition-recipe-add-ingredient', form);
    const qualityPanel = $('#nutritionRecipeQualityE53', form);

    // Si el modal todavía se está montando, esperar a que existan todos los nodos.
    if (!nameField || !servingsField || !notesField || !procedure || !finishedWeightField || !ingredientEditor || !addIngredient) return false;

    const workspace = document.createElement('section');
    workspace.className = 'e89-recipe-ingredient-workspace';
    workspace.id = 'e89RecipeIngredientWorkspace';
    workspace.setAttribute('aria-labelledby', 'e89RecipeIngredientIntro');

    const intro = document.createElement('div');
    intro.className = 'e89-recipe-ingredient-intro';
    intro.id = 'e89RecipeIngredientIntro';
    intro.innerHTML = '<strong>Armá tu receta</strong><small>Buscá los alimentos, agregalos y revisá sus cantidades antes de guardar.</small>';
    workspace.appendChild(intro);

    // La búsqueda queda antes de la lista: es la acción principal al crear una receta.
    workspace.append(addIngredient, ingredientEditor);

    const optional = document.createElement('details');
    optional.className = 'e89-recipe-optional';
    optional.id = 'e89RecipeOptionalDetails';
    const optionalSummary = document.createElement('summary');
    optionalSummary.innerHTML = '<span class="e89-recipe-optional-copy"><strong>Detalles opcionales</strong><small id="e89RecipeOptionalHint"></small></span><span class="e89-recipe-optional-icon" aria-hidden="true">⌄</span>';
    const optionalBody = document.createElement('div');
    optionalBody.className = 'e89-recipe-optional-body';
    optional.append(optionalSummary, optionalBody);

    // Estos campos mantienen sus IDs originales y siguen dentro del formulario.
    optionalBody.append(notesField, procedure, finishedWeightField);

    const legacyNote = $('.nutrition-advanced-note', form);
    if (legacyNote) optionalBody.appendChild(legacyNote);

    // Nombre y rendimiento son lo mínimo necesario; ingredientes pasan inmediatamente después.
    servingsField.insertAdjacentElement('afterend', workspace);
    if (qualityPanel) {
      workspace.insertAdjacentElement('afterend', qualityPanel);
      qualityPanel.insertAdjacentElement('afterend', optional);
    } else {
      workspace.insertAdjacentElement('afterend', optional);
    }

    const alreadyHasOptionalData = hasOptionalData(form);
    optional.open = !isMobileLayout() || alreadyHasOptionalData;
    const hint = $('#e89RecipeOptionalHint', optional);
    if (hint) {
      hint.textContent = alreadyHasOptionalData
        ? 'Esta receta ya contiene información adicional.'
        : 'Notas, instrucciones, tiempos y peso final, si los necesitás.';
    }

    form.dataset.e89RecipeLayout = '1';
    form.dataset.e89RecipeLayoutVersion = '1';
    placeQualityPanel(form);

    // El editor principal enfoca el nombre al abrir; al mover el panel E53,
    // restaurar el inicio del modal evita que ese foco lo deje desplazado.
    const scrollBody = form.closest('#nutritionAdvancedBody');
    if (scrollBody) {
      const focused = form.contains(document.activeElement) ? document.activeElement : null;
      scrollBody.scrollTop = 0;
      if (focused && typeof focused.focus === 'function') {
        try { focused.focus({ preventScroll: true }); } catch (_) {}
      }
    }
    return true;
  }

  function scan() {
    scheduled = false;
    if (!document.body) return;
    document.querySelectorAll(FORM_SELECTOR).forEach(enhanceForm);
  }

  function scheduleScan() {
    if (scheduled) return;
    scheduled = true;
    // Cede un turno para que E84/E85/E86 puedan añadir sus ayudas al modal original.
    window.setTimeout(scan, 0);
  }

  function init() {
    if (!document.body) return;
    const observer = new MutationObserver(scheduleScan);
    observer.observe(document.body, { childList: true, subtree: true });
    scheduleScan();
  }

  window.AgendaNutritionRecipeEditorE89 = Object.freeze({ enhanceForm, hasOptionalData });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
