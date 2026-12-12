/* AgendaFICH E68 — calidad visible del catálogo y plegado completo de las tarjetas.
   Se conecta a los nodos y eventos existentes; no realiza consultas ni escrituras. */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  let mealObserver = null;
  let modalObserver = null;
  let scheduled = false;

  function syncMealCard(card) {
    if (!(card instanceof HTMLElement)) return;
    const details = card.querySelector(':scope > .e15-meal-details');
    const preview = card.querySelector(':scope > .meal-card-head .e15-meal-card-preview');
    if (!details || !preview) return;

    const sync = () => {
      // El resumen abre y cierra también la vista previa: no queda texto de alimentos
      // visible fuera de la tarjeta plegada cuando la persona elige ocultar detalles.
      preview.hidden = !details.open;
      preview.setAttribute('aria-hidden', String(!details.open));
      card.dataset.e68DescriptionState = details.open ? 'visible' : 'hidden';
    };

    sync();
    if (details.dataset.e68PreviewBound !== '1') {
      details.dataset.e68PreviewBound = '1';
      details.addEventListener('toggle', sync);
    }
  }

  function scheduleMealCards() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      const list = $('mealList');
      list?.querySelectorAll('.meal-card').forEach(syncMealCard);
    });
  }

  function bindMealCards() {
    const list = $('mealList');
    if (!list) return;
    scheduleMealCards();
    if (mealObserver) return;
    mealObserver = new MutationObserver(scheduleMealCards);
    mealObserver.observe(list, { childList: true, subtree: true });
  }

  const MACROS = [
    ['calories', 'nutritionCustomFoodCalories', 4],
    ['protein', 'nutritionCustomFoodProtein', 4],
    ['carbs', 'nutritionCustomFoodCarbs', 4],
    ['fat', 'nutritionCustomFoodFat', 9]
  ];

  function updateCustomFoodAdvisory(form) {
    const note = form?.querySelector('.e68-food-form-advisory');
    if (!note) return;
    const values = MACROS.map(([key, id]) => {
      const input = $(id);
      const raw = String(input?.value ?? '').trim();
      return { key, input, raw, value: raw === '' ? null : Number(raw) };
    });
    const blank = values.filter(item => item.raw === '');
    if (blank.length) {
      const preserved = blank.every(item => item.input?.dataset.e68OriginallyMissing === '1');
      note.dataset.state = 'incomplete';
      note.textContent = preserved
        ? 'Este alimento ya tenía nutrientes sin informar. Podés dejarlos vacíos para conservar ese estado o completar los valores si los conocés.'
        : 'Completá calorías, proteínas, carbohidratos y grasas por 100 g. Ingresá 0 solo cuando el dato de la etiqueta sea realmente cero.';
      return;
    }
    if (values.some(item => !Number.isFinite(item.value) || item.value < 0)) {
      note.dataset.state = 'warning';
      note.textContent = 'Revisá los valores numéricos antes de guardar.';
      return;
    }
    const macrosMass = values.slice(1).reduce((sum, item) => sum + item.value, 0);
    if (macrosMass > 100.5) {
      note.dataset.state = 'warning';
      note.textContent = `Proteínas, carbohidratos y grasas suman ${macrosMass.toFixed(1)} g por 100 g. Revisá la transcripción de la etiqueta.`;
      return;
    }
    const declared = values[0].value;
    const estimated = values.slice(1).reduce((sum, item, index) => sum + item.value * [4, 4, 9][index], 0);
    const tolerance = Math.max(60, Math.max(declared, estimated) * 0.35);
    if (Math.abs(declared - estimated) > tolerance) {
      note.dataset.state = 'warning';
      note.textContent = `Revisá las calorías: los macronutrientes dan una estimación simple de ${estimated.toFixed(1)} kcal por 100 g y la etiqueta indica ${declared.toFixed(1)} kcal. Puede haber otros componentes o redondeos; el aviso no bloquea el guardado.`;
      return;
    }
    note.dataset.state = 'ok';
    note.textContent = 'Los valores están completos y no muestran una diferencia energética grande. Contrastá siempre con la etiqueta original.';
  }

  function enhanceCustomFoodForm(form) {
    if (!(form instanceof HTMLFormElement) || form.dataset.e68Ready === '1') return;
    const anchor = form.querySelector('.nutrition-advanced-note');
    const note = document.createElement('p');
    note.className = 'e68-food-form-advisory';
    note.setAttribute('role', 'status');
    note.setAttribute('aria-live', 'polite');
    note.textContent = 'Ingresá valores por 100 g y contrastalos con la etiqueta.';
    if (anchor) anchor.insertAdjacentElement('afterend', note);
    else form.prepend(note);
    MACROS.forEach(([, id]) => $(id)?.addEventListener('input', () => updateCustomFoodAdvisory(form)));
    form.dataset.e68Ready = '1';
    updateCustomFoodAdvisory(form);
  }

  function scanModal() {
    const form = $('nutritionCustomFoodForm');
    if (form) enhanceCustomFoodForm(form);
  }

  function bindModal() {
    scanModal();
    if (modalObserver) return;
    modalObserver = new MutationObserver(scanModal);
    modalObserver.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    bindMealCards();
    bindModal();
    document.addEventListener('agenda:nutrition-meals-loaded', scheduleMealCards);
    document.addEventListener('agenda:nutrition-meal-items-saved', scheduleMealCards);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
