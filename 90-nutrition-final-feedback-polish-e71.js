/* AgendaFICH E71 — feedback coherente para recetas, despensa y cocina.
   Presentación/accesibilidad únicamente: no modifica datos, operaciones ni reintentos. */
(function () {
  'use strict';

  const SELECTOR = [
    '#e46RecipePantryStatus',
    '#e47RecipeExpiryStatus',
    '#e47RecipeExpiryInventoryStatus',
    '#e48KitchenStatus',
    '#e52PreviewStatus',
    '#e52RecipePrepStatus'
  ].join(',');

  const VALID_STATES = new Set(['neutral', 'loading', 'success', 'warning', 'error', 'empty']);

  function normalize(value) {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('es-AR')
      .trim()
      .replace(/\s+/g, ' ');
  }

  function normalizeDeclaredState(value) {
    const state = normalize(value);
    if (state === 'info' || state === 'default') return 'neutral';
    return VALID_STATES.has(state) ? state : '';
  }

  function classifyStatusText(value) {
    const text = normalize(value);
    if (!text) return 'neutral';
    if (/no se pudo|no se pudieron|no fue posible|no pudimos|error\b|rechazad[oa]|fallo\b|no se confirmo|respuesta ambigua|no se pudo confirmar/.test(text)) return 'error';
    if (/cargando|consultando|actualizando|preparando|calculando|guardando|confirmando|sincronizando|reintentando|procesando|obteniendo|revisando/.test(text)) return 'loading';
    if (/incomplet[oa]|requiere revision|para revisar|por revisar|datos por revisar|faltantes?|sin stock|cobertura parcial|no se modifico|no se guardo|no se confirmo|pendiente|no esta confirmado/.test(text)) return 'warning';
    if (/^(todavia no|aun no|no hay|no encontramos|no se encontraron|sin registros|ningun registro|no existen)/.test(text)) return 'empty';
    if (/list[oa]\b|guardad[oa]s? correctamente|se guardo|registrad[oa]|actualizad[oa]|sincronizad[oa]|completad[oa]|copiad[oa]|exportad[oa]|disponibilidad calculada|analisis listo|se cargaron \d|^vista previa de \d/.test(text)) return 'success';
    return 'neutral';
  }

  function stateFor(node) {
    if (!node) return 'neutral';
    const declared = normalizeDeclaredState(node.dataset?.state || node.dataset?.kind);
    return declared || classifyStatusText(node.textContent);
  }

  function decorate(node) {
    if (!node?.matches?.(SELECTOR)) return null;
    const state = stateFor(node);
    node.classList.add('nutrition-e71-feedback');
    node.dataset.e71State = state;
    if (!node.hasAttribute('role')) node.setAttribute('role', 'status');
    if (!node.hasAttribute('aria-live')) node.setAttribute('aria-live', 'polite');
    node.setAttribute('aria-atomic', 'true');
    if (state === 'loading') node.setAttribute('aria-busy', 'true');
    else node.removeAttribute('aria-busy');
    return state;
  }

  function collect(root = document) {
    if (root?.nodeType === 1 && root.matches?.(SELECTOR)) decorate(root);
    root?.querySelectorAll?.(SELECTOR).forEach(decorate);
  }

  function observe() {
    collect();
    if (typeof MutationObserver !== 'function' || !document.body) return;
    const observer = new MutationObserver(records => {
      const targets = new Set();
      for (const record of records) {
        const target = record.target?.nodeType === 1 ? record.target : record.target?.parentElement;
        if (target?.matches?.(SELECTOR)) targets.add(target);
        const closest = target?.closest?.(SELECTOR);
        if (closest) targets.add(closest);
        for (const added of record.addedNodes || []) {
          if (added?.nodeType !== 1) continue;
          if (added.matches?.(SELECTOR)) targets.add(added);
          added.querySelectorAll?.(SELECTOR).forEach(node => targets.add(node));
        }
      }
      targets.forEach(decorate);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function init() {
    observe();
  }

  window.AgendaNutritionFinalFeedbackE71 = {
    selector: SELECTOR,
    normalizeDeclaredState,
    classifyStatusText,
    stateFor,
    decorate,
    collect
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
