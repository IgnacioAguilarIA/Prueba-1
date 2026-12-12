/* Agenda FICH E87.5 — estado compacto inicial del panel de Alimentación.
   Capa de comportamiento aislada: no modifica módulos existentes ni datos nutricionales. */
(function () {
  'use strict';

  if (document.documentElement.dataset.nutritionE875Bound === '1') return;
  document.documentElement.dataset.nutritionE875Bound = '1';

  const $ = id => document.getElementById(id);
  let mealObserver = null;

  function detailMode() {
    const mode = window.AgendaNutritionViewPreferences?.getPreferences?.()?.detailMode;
    return mode === 'detailed' || mode === 'compact' ? mode : 'auto';
  }

  function applyMealDetails(options = {}) {
    const force = options.force === true;
    const shouldOpen = detailMode() === 'detailed';
    const list = $('mealList');
    if (!list) return;
    const cards = Array.isArray(options.cards)
      ? options.cards.filter(card => card instanceof Element && list.contains(card))
      : [...list.querySelectorAll('.meal-card')];

    cards.forEach(card => {
      card.querySelectorAll(':scope > .e15-meal-details').forEach(details => {
        // Una decisión manual por comida prevalece sobre actualizaciones ordinarias.
        if (!force && details.dataset.e15UserToggled === '1') return;
        if (force) delete details.dataset.e15UserToggled;
        details.open = shouldOpen;
      });
    });
  }

  function scheduleMealDetails(options = {}) {
    window.requestAnimationFrame(() => applyMealDetails(options));
  }

  function scheduleNewCards(cards) {
    if (!cards.length) return;
    window.requestAnimationFrame(() => applyMealDetails({ cards }));
  }

  function closeToolsAtStartup() {
    const hub = $('nutritionMoreTools');
    if (!hub) return;
    hub.open = false;
    // Evita que la regla responsive antigua de E15 vuelva a desplegarlo al redimensionar.
    hub.dataset.e15UserToggled = '1';
  }

  function bindPreferenceChanges() {
    const api = window.AgendaNutritionViewPreferences;
    if (api && typeof api.apply === 'function' && !api.apply.__e875Wrapped) {
      const originalApply = api.apply;
      const wrappedApply = function (options) {
        const result = originalApply.call(api, options);
        applyMealDetails({ force: options?.force === true });
        return result;
      };
      wrappedApply.__e875Wrapped = true;
      api.apply = wrappedApply;
    }

    // El guardado del diálogo E18 aplica preferencias internamente; sincronizar
    // después de su manejador sin alterar su almacenamiento ni su interfaz.
    document.addEventListener('click', event => {
      if (!event.target?.closest?.('.e18-view-button.primary')) return;
      window.setTimeout(() => scheduleMealDetails({ force: true }), 25);
    }, true);

    document.addEventListener('agenda:nutrition-preferences-restored', () => {
      window.setTimeout(() => scheduleMealDetails({ force: true }), 30);
    });

    // E18 aplica su modo adaptable en escritorio al recargar o cambiar de día.
    // Reaplicar una vez después de sus callbacks evita que vuelva a expandir
    // automáticamente las tarjetas, sin pisar las aperturas manuales.
    const afterMealRender = () => window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => applyMealDetails());
    });
    document.addEventListener('agenda:nutrition-meals-loaded', afterMealRender);
    document.addEventListener('agenda:nutrition-day-changed', afterMealRender);
    document.addEventListener('agenda:nutrition-meal-items-saved', afterMealRender);

    window.addEventListener('storage', event => {
      if (String(event.key || '').startsWith('agendaNutritionViewPrefsE18:')) {
        scheduleMealDetails({ force: true });
      }
    });

    if (window.sb?.auth?.onAuthStateChange && !window.__agendaNutritionE875AuthBound) {
      window.__agendaNutritionE875AuthBound = true;
      window.sb.auth.onAuthStateChange(() => {
        // E18 restaura la preferencia de la cuenta en su propio listener.
        window.setTimeout(() => scheduleMealDetails({ force: true }), 60);
      });
    }
  }

  function init() {
    const panel = $('nutritionPanel');
    const list = $('mealList');
    if (!panel || !list) return;

    closeToolsAtStartup();
    applyMealDetails({ force: true });
    bindPreferenceChanges();

    if (!mealObserver) {
      mealObserver = new MutationObserver(records => {
        const cards = new Set();
        records.forEach(record => [...record.addedNodes].forEach(node => {
          if (!(node instanceof Element)) return;
          if (node.matches('.meal-card')) cards.add(node);
          node.querySelectorAll?.('.meal-card').forEach(card => cards.add(card));
          const parent = node.closest?.('.meal-card');
          if (parent && (node.matches('.e15-meal-details') || node.querySelector?.('.e15-meal-details'))) cards.add(parent);
        }));
        scheduleNewCards([...cards]);
      });
      mealObserver.observe(list, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
