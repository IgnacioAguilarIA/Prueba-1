/* AgendaFICH E84 — ayuda de cantidades y equivalencias.
 * Agrupa campos existentes sin cambiar sus IDs, valores, validaciones ni guardado.
 * No realiza consultas, escrituras ni conversiones nuevas.
 */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  const equivalenceFields = [
    {
      id: 'nutritionCustomFoodDensity',
      title: 'Densidad (g/ml)',
      help: 'Usala solo si vas a registrar este alimento en mililitros y conocés su densidad.'
    },
    {
      id: 'nutritionCustomFoodUnitWeight',
      title: 'Peso por unidad (g)',
      help: 'Peso de una pieza individual, por ejemplo una unidad del alimento.'
    },
    {
      id: 'nutritionCustomFoodPortionWeight',
      title: 'Peso por porción (g)',
      help: 'Peso en gramos de la porción habitual que querés poder seleccionar.'
    }
  ];

  function decorateCatalogQuantity() {
    const area = document.querySelector('#nutritionOverlay .nutrition-food-catalog-qty');
    const wrap = area?.querySelector('.nutrition-food-quantity-wrap');
    if (!area || !wrap || $('e84QuantityFieldHint')) return;
    const hint = document.createElement('small');
    hint.id = 'e84QuantityFieldHint';
    hint.className = 'e84-quantity-field-hint';
    hint.textContent = 'Ingresá el número directamente o ajustalo con los botones. El campo queda separado del selector de unidad para que el valor se vea completo.';
    wrap.insertAdjacentElement('afterend', hint);
  }

  function decorateCustomFoodEquivalences() {
    const form = $('nutritionCustomFoodForm');
    if (!form || form.querySelector('.e84-equivalence-details')) return;

    const fields = equivalenceFields.map(item => ({ ...item, input: $(item.id) }));
    if (fields.some(item => !item.input || !form.contains(item.input))) return;
    const grid = fields[0].input.closest('.nutrition-advanced-grid');
    if (!grid || fields.some(item => item.input.closest('.nutrition-advanced-grid') !== grid)) return;

    const details = document.createElement('details');
    details.className = 'e84-equivalence-details';
    details.id = 'e84FoodEquivalences';

    const summary = document.createElement('summary');
    summary.innerHTML = '<span class="e84-equivalence-summary-copy"><strong>Unidades y equivalencias (opcional)</strong><small>Completá solo equivalencias que conozcas; si no, podés dejar estos campos vacíos.</small></span><span class="e84-equivalence-icon" aria-hidden="true">＋</span>';

    const body = document.createElement('div');
    body.className = 'e84-equivalence-body';
    details.append(summary, body);

    // La sección queda después de los nutrientes principales. Los campos siguen
    // dentro del mismo formulario y conservan exactamente sus IDs originales.
    grid.insertAdjacentElement('afterend', details);
    fields.forEach(item => {
      const field = item.input.closest('.field');
      if (!field) return;
      const help = document.createElement('small');
      help.className = 'e84-equivalence-field-help';
      help.textContent = item.help;
      field.appendChild(help);
      body.appendChild(field);
    });

    // Al editar se abre si ya existen datos, evitando ocultar equivalencias guardadas.
    details.open = fields.some(item => String(item.input.value || '').trim() !== '');
  }

  function decorateRecipeIngredientSearch() {
    const search = $('nutritionRecipeIngredientSearch');
    const row = search?.closest('.nutrition-recipe-search-row');
    if (!row || $('e84RecipeFoodHint')) return;
    const hint = document.createElement('small');
    hint.id = 'e84RecipeFoodHint';
    hint.className = 'e84-recipe-food-hint';
    hint.textContent = 'La búsqueda prioriza tus alimentos de Mis alimentos y después consulta el catálogo disponible.';
    row.insertAdjacentElement('afterend', hint);
  }

  function keepNextSearchVisible() {
    const search = $('nutritionFoodSearch');
    const catalog = $('nutritionFoodCatalog');
    if (!search || !catalog || catalog.hidden) return;
    // El catálogo tiene un desplazamiento suave propio al seleccionar un alimento.
    // Tras agregar y renderizar la fila del constructor, llevamos el buscador otra
    // vez a la zona visible para que se pueda continuar sin desplazamiento manual.
    try { search.scrollIntoView({ behavior: 'auto', block: 'center', inline: 'nearest' }); }
    catch (_) { search.scrollIntoView(); }
    try { search.focus({ preventScroll: true }); } catch (_) { search.focus(); }
  }

  function enhance() {
    decorateCatalogQuantity();
    decorateCustomFoodEquivalences();
    decorateRecipeIngredientSearch();
  }

  function init() {
    enhance();
    const observer = new MutationObserver(enhance);
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener('agenda:nutrition-food-added', () => {
      // Segundo ajuste después del render del constructor y de los steppers E65.
      window.setTimeout(keepNextSearchVisible, 125);
    });
    document.addEventListener('click', event => {
      if (event.target?.closest?.('#nutritionCreateCustomFoodBtn, #nutritionManageCustomFoodsBtn, #nutritionMealBuilderSaveRecipeBtn, #nutritionOpenRecipesBtn')) {
        window.setTimeout(enhance, 0);
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
