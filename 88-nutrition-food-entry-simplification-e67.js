/* Agenda FICH — E67
 * Simplifica el recorrido de búsqueda y asignación de alimentos mediante
 * divulgación progresiva. Conserva los nodos, IDs, eventos y handlers originales.
 * Alcance exclusivo: modal de Alimentación.
 */
(function(){
  'use strict';

  const $ = id => document.getElementById(id);
  const root = () => $('nutritionFoodCatalog');
  const state = { stage: 'search', initialized: false };

  function makeDisclosure(node, key, title, description) {
    if (!node || !node.parentNode) return null;
    const existing = document.querySelector(`[data-e67-disclosure="${key}"]`);
    if (existing) return existing;

    const details = document.createElement('details');
    details.className = `e67-food-disclosure e67-food-disclosure-${key}`;
    details.dataset.e67Disclosure = key;

    const summary = document.createElement('summary');
    summary.className = 'e67-food-disclosure-summary';
    const copy = document.createElement('span');
    copy.className = 'e67-food-disclosure-copy';
    const heading = document.createElement('strong');
    heading.textContent = title;
    const hint = document.createElement('small');
    hint.textContent = description;
    copy.append(heading, hint);
    const icon = document.createElement('span');
    icon.className = 'e67-food-disclosure-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '+';
    summary.append(copy, icon);

    const body = document.createElement('div');
    body.className = 'e67-food-disclosure-body';
    const parent = node.parentNode;
    parent.insertBefore(details, node);
    details.append(summary, body);
    body.appendChild(node);
    return details;
  }

  function createProgress(intro) {
    if (!intro || $('e67FoodSteps')) return;
    const nav = document.createElement('nav');
    nav.className = 'e67-food-steps';
    nav.id = 'e67FoodSteps';
    nav.setAttribute('aria-label', 'Pasos para agregar un alimento');
    nav.innerHTML = `
      <ol>
        <li data-step="search" data-state="current" aria-current="step"><span>1</span><strong>Buscar</strong></li>
        <li data-step="choose" data-state="waiting"><span>2</span><strong>Elegir</strong></li>
        <li data-step="add" data-state="waiting"><span>3</span><strong>Cantidad y agregar</strong></li>
      </ol><p class="e67-food-steps-status">Empezá escribiendo el alimento.</p>`;
    intro.insertAdjacentElement('afterend', nav);
  }

  function updateProgress(stage) {
    if (stage) state.stage = stage;
    const order = ['search', 'choose', 'add'];
    const current = state.stage === 'added' ? order.length : order.indexOf(state.stage);
    const steps = $('e67FoodSteps');
    if (!steps) return;
    steps.querySelectorAll('[data-step]').forEach(item => {
      const index = order.indexOf(item.dataset.step);
      const value = index < current ? 'complete' : index === current ? 'current' : 'waiting';
      item.dataset.state = value;
      if (value === 'current') item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    steps.dataset.stage = state.stage;
    const summary = steps.querySelector('.e67-food-steps-status');
    if (summary) {
      summary.textContent = state.stage === 'search' ? 'Empezá escribiendo el alimento.'
        : state.stage === 'choose' ? 'Elegí una coincidencia para continuar.'
        : state.stage === 'added' ? 'Alimento agregado al borrador.'
        : 'Revisá la cantidad y agregalo a la comida.';
    }
  }

  function setupSearch(head) {
    const input = $('nutritionFoodSearch');
    const find = $('nutritionFoodCatalogFind');
    if (find) {
      find.textContent = 'Ver todos los resultados';
      find.setAttribute('aria-label', 'Buscar alimento en todo el catálogo');
      find.title = 'Muestra más resultados del catálogo local y de Open Food Facts';
    }
    if (input && head && !$('e67FoodSearchHint')) {
      const hint = document.createElement('p');
      hint.id = 'e67FoodSearchHint';
      hint.className = 'e67-food-search-hint';
      hint.textContent = 'Escribí al menos 2 letras: las sugerencias aparecen automáticamente. Elegí una para indicar la cantidad.';
      head.insertAdjacentElement('afterend', hint);
      input.setAttribute('aria-describedby', [input.getAttribute('aria-describedby'), hint.id].filter(Boolean).join(' '));
    }
    if (input && !input.dataset.e67EnterPriorityBound) {
      input.dataset.e67EnterPriorityBound = '1';
      // El handler antiguo del catálogo y el autocompletado escuchaban Enter
      // en el mismo input. Capturamos Enter antes: si hay sugerencia activa,
      // seleccionamos esa opción y evitamos iniciar también la búsqueda general.
      input.addEventListener('keydown', event => {
        if (event.key !== 'Enter') return;
        const box = $('nutritionFoodAutocomplete');
        const activeId = input.getAttribute('aria-activedescendant');
        if (!box || box.hidden || !activeId) return;
        const option = document.getElementById(activeId);
        if (!option || !box.contains(option)) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        option.click();
      }, true);
      input.addEventListener('input', () => {
        const q = input.value.trim();
        updateProgress(q.length >= 2 ? 'choose' : 'search');
      });
    }
  }

  function simplifyQuantityOptions() {
    const area = document.querySelector('.nutrition-food-catalog-qty');
    if (!area || area.querySelector('[data-e67-disclosure="quantity"]')) return;
    const prep = area.querySelector('.nutrition-food-preparation-field');
    const note = area.querySelector(':scope > small');
    if (!prep && !note) return;

    const details = document.createElement('details');
    details.className = 'e67-food-disclosure e67-food-disclosure-quantity';
    details.dataset.e67Disclosure = 'quantity';
    const summary = document.createElement('summary');
    summary.className = 'e67-food-disclosure-summary';
    summary.innerHTML = '<span class="e67-food-disclosure-copy"><strong>Opciones adicionales (opcional)</strong><small>Estado crudo, cocido o preparado y equivalencias</small></span><span class="e67-food-disclosure-icon" aria-hidden="true">+</span>';
    const body = document.createElement('div');
    body.className = 'e67-food-disclosure-body';
    details.append(summary, body);
    area.appendChild(details);
    if (prep) body.appendChild(prep);
    if (note) { note.classList.add('e67-food-quantity-note'); body.appendChild(note); }
  }

  function simplifySelectedActions() {
    const actions = $('nutritionFoodCatalogActions');
    if (!actions || actions.querySelector('[data-e67-disclosure="saved-actions"]')) return;
    const save = $('nutritionFoodSave');
    const favorite = $('nutritionFoodFavoriteToggle');
    const apply = $('nutritionFoodApply');
    if (!save && !favorite) return;

    const details = document.createElement('details');
    details.className = 'e67-food-disclosure e67-food-disclosure-saved-actions';
    details.dataset.e67Disclosure = 'saved-actions';
    const summary = document.createElement('summary');
    summary.className = 'e67-food-disclosure-summary';
    summary.innerHTML = '<span class="e67-food-disclosure-copy"><strong>Guardar o marcar como favorito</strong><small>Opcional: para reutilizar este alimento después</small></span><span class="e67-food-disclosure-icon" aria-hidden="true">+</span>';
    const body = document.createElement('div');
    body.className = 'e67-food-disclosure-body e67-food-saved-actions-body';
    details.append(summary, body);
    if (apply && apply.parentNode === actions) actions.insertBefore(details, apply);
    else actions.appendChild(details);
    if (save) body.appendChild(save);
    if (favorite) body.appendChild(favorite);
  }

  function bindEvents(quickDetails) {
    const input = $('nutritionFoodSearch');
    const toggle = $('nutritionFoodCatalogToggle');
    if (toggle && !toggle.dataset.e67FocusBound) {
      toggle.dataset.e67FocusBound = '1';
      toggle.addEventListener('click', () => {
        window.setTimeout(() => {
          if (root() && !root().hidden && input) input.focus({ preventScroll: true });
        }, 0);
      });
    }

    document.addEventListener('agenda:nutrition-selected-food-changed', event => {
      if (event.detail?.food) {
        updateProgress('add');
        if (quickDetails) quickDetails.open = false;
      } else {
        updateProgress(input?.value.trim().length >= 2 ? 'choose' : 'search');
      }
    });
    document.addEventListener('agenda:nutrition-food-added', () => updateProgress('added'));
    document.addEventListener('agenda:nutrition-pending-foods-changed', () => {
      // El contador sigue siendo gestionado por el constructor original.
      // Este evento solo confirma que la selección permanece en el borrador.
    });
  }

  function init() {
    if (state.initialized) return;
    const catalog = root();
    if (!catalog) return;
    state.initialized = true;

    const intro = catalog.querySelector('.nutrition-food-catalog-intro');
    const searchHead = catalog.querySelector('.nutrition-food-catalog-head');
    const quick = $('nutritionFoodQuickAccess');
    const advanced = catalog.querySelector('.nutrition-advanced-catalog-actions');

    createProgress(intro);
    setupSearch(searchHead);

    // Las funciones secundarias siguen disponibles, pero ya no compiten con la búsqueda.
    const quickDetails = makeDisclosure(
      quick,
      'quick-access',
      'Usar recientes o favoritos',
      'Opcional · reutilizá alimentos que ya cargaste'
    );
    const advancedDetails = makeDisclosure(
      advanced,
      'custom-foods',
      'Crear o administrar alimentos',
      'Opcional · para alimentos que no encontrás en el catálogo'
    );
    if (quickDetails && advancedDetails && quickDetails.parentNode === advancedDetails.parentNode) {
      advancedDetails.parentNode.insertBefore(quickDetails, advancedDetails);
    }

    simplifyQuantityOptions();
    simplifySelectedActions();
    bindEvents(quickDetails);
    updateProgress('search');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
