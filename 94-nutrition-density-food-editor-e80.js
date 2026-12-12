/* AgendaFICH E80 — compactación de biblioteca y editor de alimentos.
 * Reorganiza únicamente presentación/DOM de los nodos existentes. Conserva IDs,
 * validaciones, listeners, proveedores de persistencia y datos históricos.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const OPTIONAL_FIELD_IDS = [
    'nutritionCustomFoodServing', 'nutritionCustomFoodPrep',
    'nutritionCustomFoodCategory', 'nutritionCustomFoodDensity',
    'nutritionCustomFoodUnitWeight', 'nutritionCustomFoodPortionWeight'
  ];

  function fieldFor(id) {
    return $(id)?.closest('.field') || null;
  }

  function valueFor(id) {
    return String($(id)?.value ?? '').trim();
  }

  function hasExistingOptionalData(form) {
    if (form.dataset.e68Editing !== '1') return false;
    const serving = Number(valueFor('nutritionCustomFoodServing') || 100);
    const preparation = valueFor('nutritionCustomFoodPrep');
    const category = valueFor('nutritionCustomFoodCategory');
    const density = valueFor('nutritionCustomFoodDensity');
    const unitWeight = valueFor('nutritionCustomFoodUnitWeight');
    const portionWeight = valueFor('nutritionCustomFoodPortionWeight');
    const ingredients = valueFor('nutritionCustomFoodIngredients');
    return Math.abs(serving - 100) > 0.001 || (preparation && preparation !== 'unspecified') ||
      (category && category.toLocaleLowerCase('es-AR') !== 'personalizado') ||
      Boolean(density || unitWeight || portionWeight || ingredients);
  }

  function compactFoodForm(form) {
    if (!(form instanceof HTMLFormElement) || form.dataset.e80Compact === '1') return false;
    const grid = form.querySelector('.nutrition-advanced-grid');
    if (!grid) return false;

    const optionalFields = OPTIONAL_FIELD_IDS.map(fieldFor).filter(field => field && field.parentElement === grid);
    const ingredientsField = fieldFor('nutritionCustomFoodIngredients');
    const nameField = fieldFor('nutritionCustomFoodName');
    const brandField = fieldFor('nutritionCustomFoodBrand');
    if (nameField && brandField && nameField.parentElement === form && brandField.parentElement === form) {
      const identity = document.createElement('div');
      identity.className = 'e80-food-identity-grid';
      form.insertBefore(identity, nameField);
      identity.append(nameField, brandField);
    }
    if (!optionalFields.length && !(ingredientsField && ingredientsField.parentElement === form)) {
      form.dataset.e80Compact = '1';
      return true;
    }

    const caption = document.createElement('p');
    caption.className = 'e80-food-core-caption';
    caption.textContent = 'Valores nutricionales por 100 g. La fibra es opcional.';
    grid.insertAdjacentElement('beforebegin', caption);
    grid.classList.add('e80-food-core-grid');

    const details = document.createElement('details');
    details.className = 'e80-food-extra';
    details.dataset.e80FoodExtra = '1';
    details.open = hasExistingOptionalData(form);

    const summary = document.createElement('summary');
    summary.innerHTML = '<span><strong>Porciones y datos adicionales</strong><small>Preparación, equivalencias, categoría e ingredientes</small></span><span class="e80-food-extra-icon" aria-hidden="true">＋</span>';

    const body = document.createElement('div');
    body.className = 'e80-food-extra-body';
    const extraGrid = document.createElement('div');
    extraGrid.className = 'e80-food-extra-grid';
    optionalFields.forEach(field => extraGrid.appendChild(field));
    if (extraGrid.childElementCount) body.appendChild(extraGrid);
    if (ingredientsField && ingredientsField.parentElement === form) {
      ingredientsField.classList.add('e80-food-extra-ingredients');
      body.appendChild(ingredientsField);
    }
    details.append(summary, body);
    caption.insertAdjacentElement('afterend', grid);
    grid.insertAdjacentElement('afterend', details);
    form.dataset.e80Compact = '1';
    form.dataset.e80ExtraInitiallyOpen = String(details.open);
    return true;
  }

  function compactLibraryCard(card) {
    if (!(card instanceof HTMLElement) || card.dataset.e80Compact === '1') return false;
    const isFood = card.classList.contains('e79-library-food-card');
    const isRecipe = card.classList.contains('e79-library-recipe-card');
    if (!isFood && !isRecipe) return false;

    const targets = isFood
      ? ['.e79-library-ingredients', '.e79-library-card-meta', '.e79-library-related']
      : ['.e79-library-recipe-ingredients', '.e79-library-card-meta'];
    const nodes = targets.map(selector => card.querySelector(selector)).filter(Boolean);
    if (!nodes.length) {
      card.dataset.e80Compact = '1';
      return true;
    }

    const details = document.createElement('details');
    details.className = 'e80-library-details';
    const summary = document.createElement('summary');
    summary.innerHTML = isFood
      ? '<span>Origen, ingredientes y recetas relacionadas</span><span aria-hidden="true">＋</span>'
      : '<span>Ingredientes y vinculación con alimentos</span><span aria-hidden="true">＋</span>';
    const body = document.createElement('div');
    body.className = 'e80-library-details-body';
    nodes.forEach(node => body.appendChild(node));
    details.append(summary, body);

    const actions = card.querySelector('.e79-library-card-actions');
    if (actions) card.insertBefore(details, actions);
    else card.appendChild(details);
    card.dataset.e80Compact = '1';
    return true;
  }

  function enhanceLibrary() {
    const overlay = $('e79NutritionLibraryOverlay');
    if (!overlay) return;
    overlay.querySelectorAll('.e79-library-food-card, .e79-library-recipe-card').forEach(compactLibraryCard);
  }

  function scan() {
    const form = $('nutritionCustomFoodForm');
    if (form) compactFoodForm(form);
    enhanceLibrary();
  }

  function nodeNeedsEnhancement(node) {
    if (!(node instanceof HTMLElement)) return false;
    if (node.matches('#nutritionCustomFoodForm, .e79-library-food-card, .e79-library-recipe-card')) return true;
    return Boolean(node.querySelector?.('#nutritionCustomFoodForm, .e79-library-food-card, .e79-library-recipe-card'));
  }

  function bind() {
    scan();
    if (!document.body || window.__agendaFichE80Observer) return;
    // Observa inserciones que realmente necesitan compactación, no cada mutación
    // de toda la aplicación. Esto evita trabajo repetido mientras se usa el resto.
    const observer = new MutationObserver(records => {
      if (records.some(record => [...record.addedNodes].some(nodeNeedsEnhancement))) scan();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.__agendaFichE80Observer = observer;
  }

  const api = { compactFoodForm, compactLibraryCard, hasExistingOptionalData };
  window.AgendaNutritionDensityE80 = api;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
  else bind();
})();
