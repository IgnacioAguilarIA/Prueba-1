/* AgendaFICH — E44: expone el progreso del resumen de Alimentación a tecnologías de asistencia.
   No calcula nutrición, no guarda datos y no toca controles de otras secciones. */
(function () {
  'use strict';

  const ROOT_ID = 'nutritionPanel';
  const SELECTOR = '.nutrition-summary-progress';
  let observer = null;

  function clampPercent(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) return 0;
    return Math.max(0, Math.min(100, number));
  }

  function percentFor(bar) {
    const fill = bar.querySelector(':scope > span, :scope > i');
    if (!fill) return 0;
    const inlineWidth = String(fill.style.width || '').trim();
    if (inlineWidth.endsWith('%')) return clampPercent(Number.parseFloat(inlineWidth));

    const computedWidth = Number.parseFloat(getComputedStyle(fill).width);
    const trackWidth = Number.parseFloat(getComputedStyle(bar).width);
    if (Number.isFinite(computedWidth) && Number.isFinite(trackWidth) && trackWidth > 0) {
      return clampPercent((computedWidth / trackWidth) * 100);
    }
    return 0;
  }

  function enhanceProgress(bar) {
    if (!(bar instanceof HTMLElement)) return;
    const row = bar.closest('.nutrition-summary-progress-row');
    const label = row?.querySelector('small')?.textContent?.trim();
    const percent = Math.round(percentFor(bar));

    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-valuenow', String(percent));
    bar.setAttribute('aria-valuetext', `${percent} %`);
    if (label) bar.setAttribute('aria-label', `Progreso ${label.toLocaleLowerCase('es-AR')} de comidas`);
  }

  function refresh(root) {
    root.querySelectorAll(SELECTOR).forEach(enhanceProgress);
  }

  function init() {
    const root = document.getElementById(ROOT_ID);
    if (!root) return;
    refresh(root);

    if (typeof MutationObserver === 'function') {
      observer?.disconnect();
      observer = new MutationObserver(records => {
        const touched = new Set();
        for (const record of records) {
          const target = record.target instanceof Element ? record.target : record.target.parentElement;
          const bar = target?.matches?.(SELECTOR) ? target : target?.closest?.(SELECTOR);
          if (bar) touched.add(bar);
          if (record.type === 'childList') {
            record.addedNodes.forEach(node => {
              if (!(node instanceof Element)) return;
              if (node.matches(SELECTOR)) touched.add(node);
              node.querySelectorAll?.(SELECTOR).forEach(item => touched.add(item));
            });
          }
        }
        touched.forEach(enhanceProgress);
      });
      observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['style'] });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  window.AgendaNutritionAccessibilityE44 = Object.freeze({ refresh: () => {
    const root = document.getElementById(ROOT_ID);
    if (root) refresh(root);
  } });
})();
