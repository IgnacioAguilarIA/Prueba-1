/* AgendaFICH E83 — flujo simplificado para crear comidas desde cero.
 * Mantiene los cálculos, los editores, las validaciones y el guardado existentes.
 * No consulta servicios ni escribe datos: solo mejora navegación y estado del borrador.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const catalogProvider = () => window.AgendaFoodCatalog || null;
  let initialized = false;
  let originalOpen = null;
  let selectionClearedForNextSearch = false;
  let originalSelectedFoodGetter = null;

  function setCatalogStatus(message) {
    const node = $('nutritionFoodCatalogStatus');
    if (node) node.textContent = message;
  }

  function ensureCatalogOpen() {
    const catalog = $('nutritionFoodCatalog');
    const toggle = $('nutritionFoodCatalogToggle');
    if (catalog?.hidden && toggle) toggle.click();
    if (catalog && !catalog.hidden) {
      toggle?.setAttribute('aria-expanded', 'true');
      return true;
    }
    return false;
  }

  function focusSearch(keepVisible = false) {
    const search = $('nutritionFoodSearch');
    if (!search) return;
    if (keepVisible && typeof search.scrollIntoView === 'function') {
      search.scrollIntoView({ behavior: 'auto', block: 'center' });
    }
    try { search.focus({ preventScroll: true }); }
    catch (_) { search.focus(); }
  }

  function addFlowHint() {
    const intro = document.querySelector('#nutritionFoodCatalog .nutrition-food-catalog-intro');
    if (!intro || $('e83MealAddHint')) return;
    const hint = document.createElement('p');
    hint.id = 'e83MealAddHint';
    hint.className = 'e83-meal-add-hint';
    hint.innerHTML = '<strong>Agregá todos los ingredientes antes de guardar.</strong><span>Después de cada incorporación, el buscador queda listo para el siguiente. La comida se guarda una sola vez con el botón “Guardar comida”.</span>';
    intro.insertAdjacentElement('afterend', hint);
  }

  function addUnitHint() {
    const area = document.querySelector('#nutritionFoodCatalog .nutrition-food-catalog-qty');
    if (!area || $('e83UnitEquivalenceHint')) return;
    const hint = document.createElement('p');
    hint.id = 'e83UnitEquivalenceHint';
    hint.className = 'e83-unit-equivalence-hint';
    hint.textContent = 'Las unidades disponibles dependen de la equivalencia registrada: ml requiere densidad; unidad y porción requieren un peso conocido. Si no existe equivalencia fiable, se usa gramos.';
    const wrap = area.querySelector('.nutrition-food-quantity-wrap');
    if (wrap) wrap.insertAdjacentElement('afterend', hint);
    else area.appendChild(hint);
  }

  function installSelectionBridge() {
    const api = catalogProvider();
    if (!api || api.__e83SelectionBridge) return;
    if (typeof api.getSelectedFood === 'function') {
      originalSelectedFoodGetter = api.getSelectedFood.bind(api);
      api.getSelectedFood = () => selectionClearedForNextSearch ? null : originalSelectedFoodGetter();
      api.__e83SelectionBridge = true;
    }
    document.addEventListener('agenda:nutrition-selected-food-changed', event => {
      if (event.detail?.clearedAfterAdd) {
        selectionClearedForNextSearch = true;
        return;
      }
      selectionClearedForNextSearch = false;
    });
  }

  // Oculta la selección ya agregada sin reiniciar el borrador ni modificar el módulo
  // histórico del catálogo. Los botones quedan deshabilitados hasta elegir otro alimento.
  function clearSelectionAfterAddView() {
    const search = $('nutritionFoodSearch');
    if (search) {
      search.value = '';
      search.placeholder = 'Buscá el siguiente alimento…';
      search.removeAttribute('aria-activedescendant');
      search.setAttribute('aria-expanded', 'false');
      // Invalida una búsqueda anterior que todavía pudiera responder en segundo plano.
      search.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const autocomplete = $('nutritionFoodAutocomplete');
    if (autocomplete) { autocomplete.hidden = true; autocomplete.innerHTML = ''; }
    const results = $('nutritionFoodCatalogResults');
    if (results) results.innerHTML = '';
    const quantity = $('nutritionFoodQuantity');
    if (quantity) quantity.value = '100';
    const unit = $('nutritionFoodQuantityUnit');
    if (unit) { unit.value = 'g'; unit.dispatchEvent(new Event('change', { bubbles: true })); }
    const preparation = $('nutritionFoodPreparationState');
    if (preparation) { preparation.value = 'unspecified'; preparation.dispatchEvent(new Event('change', { bubbles: true })); }

    // Se oculta al final porque los eventos de cambio anteriores pueden provocar
    // que el módulo histórico vuelva a renderizar la selección ya agregada.
    const selected = $('nutritionFoodSelected');
    if (selected) selected.hidden = true;
    $('nutritionFoodCatalog')?.classList.remove('has-selection');
    const actions = $('nutritionFoodCatalogActions');
    if (actions) actions.hidden = true;
    ['nutritionFoodApply', 'nutritionFoodSave'].forEach(id => {
      const button = $(id);
      if (button) button.disabled = true;
    });
    selectionClearedForNextSearch = true;
    document.dispatchEvent(new CustomEvent('agenda:nutrition-selected-food-changed', { detail: { food: null, clearedAfterAdd: true } }));
    return catalogProvider()?.getPendingMealFoods?.().length || 0;
  }

  function updateIngredientCount() {
    const items = catalogProvider()?.getPendingMealFoods?.() || [];
    const count = items.length;
    const heading = document.querySelector('#nutritionMealBuilder .nutrition-meal-builder-heading');
    if (!heading) return;
    let badge = $('e83MealIngredientCount');
    if (!badge) {
      badge = document.createElement('span');
      badge.id = 'e83MealIngredientCount';
      badge.className = 'e83-meal-ingredient-count';
      badge.setAttribute('aria-live', 'polite');
      badge.setAttribute('aria-atomic', 'true');
      heading.appendChild(badge);
    }
    badge.textContent = count ? `${count} ingrediente${count === 1 ? '' : 's'}` : 'Sin ingredientes';
    badge.classList.toggle('is-filled', count > 0);
  }

  function openNewMealFlow(meal) {
    if (meal) return;
    const title = $('nutritionModalTitle')?.textContent || '';
    // La recuperación de un borrador pendiente no debe confundirse con una comida nueva.
    if (/recuperar borrador/i.test(title)) return;
    window.setTimeout(() => {
      const overlay = $('nutritionOverlay');
      if (!overlay?.classList.contains('show')) return;
      if (!ensureCatalogOpen()) return;
      setCatalogStatus('Empezá buscando el primer alimento. Podés agregar varios y guardar la comida al terminar.');
      focusSearch();
    }, 70);
  }

  function afterFoodAdded(event) {
    if (!event.detail?.food) return;
    // Deja que los accesos rápidos registren el reciente antes de limpiar la vista.
    window.setTimeout(() => {
      const overlay = $('nutritionOverlay');
      if (!overlay?.classList.contains('show')) return;
      const count = clearSelectionAfterAddView();
      setCatalogStatus(`✓ Alimento agregado. ${count} ingrediente${count === 1 ? '' : 's'} en esta comida. Buscá el siguiente o guardá la comida.`);
      ensureCatalogOpen();
      focusSearch(true);
      updateIngredientCount();
    }, 90);
  }

  function handleBuilderAddClick(event) {
    const button = event.target?.closest?.('#nutritionMealBuilderAdd');
    if (!button) return;
    // El manejador histórico alterna el catálogo. Lo interceptamos para que este
    // CTA siempre lo abra o devuelva el foco, sin cerrarlo si ya estaba abierto.
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    ensureCatalogOpen();
    window.setTimeout(focusSearch, 0);
  }

  function bind() {
    if (initialized) return;
    const overlay = $('nutritionOverlay');
    if (!overlay) return;
    initialized = true;

    addFlowHint();
    addUnitHint();
    installSelectionBridge();
    updateIngredientCount();

    $('nutritionMealBuilderAdd')?.addEventListener('click', handleBuilderAddClick, true);
    document.addEventListener('agenda:nutrition-food-added', afterFoodAdded);
    document.addEventListener('agenda:nutrition-pending-foods-changed', updateIngredientCount);
    document.addEventListener('agenda:nutrition-meal-items-restored', updateIngredientCount);

    if (typeof window.openNutritionModal === 'function' && !window.openNutritionModal.__e83MealFlowWrapped) {
      originalOpen = window.openNutritionModal;
      const wrapped = function (meal = null) {
        const result = originalOpen.apply(this, arguments);
        openNewMealFlow(meal);
        window.setTimeout(updateIngredientCount, 0);
        return result;
      };
      wrapped.__e83MealFlowWrapped = true;
      window.openNutritionModal = wrapped;
    }
  }

  function init() {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
    else bind();
  }

  init();
})();
