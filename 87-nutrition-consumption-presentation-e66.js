/* Agenda FICH — E66: presentación del consumo diario y por comida.
 * No calcula ni persiste datos: consume el evento del resumen E1 y las filas E54.
 */
(function () {
  'use strict';

  const PANEL = '#nutritionPanel';
  const SUMMARY_METRICS = [
    { key: 'calories', id: 'nutritionSummaryCalories', unit: 'kcal' },
    { key: 'protein', id: 'nutritionSummaryProtein', unit: 'g' },
    { key: 'carbs', id: 'nutritionSummaryCarbs', unit: 'g' },
    { key: 'fat', id: 'nutritionSummaryFat', unit: 'g' }
  ];
  let mealObserver = null;
  let scanQueued = false;

  function number(value) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function percent(value, total) {
    if (!(total > 0)) return 0;
    return Math.max(0, Math.round((value / total) * 100));
  }

  function setText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }

  function ensureMetricComparison(metric) {
    const valueNode = document.getElementById(metric.id);
    const card = valueNode?.closest('.nutrition-summary-metric');
    if (!card) return null;

    let comparison = card.querySelector(':scope > .e66-metric-comparison');
    if (!comparison) {
      comparison = document.createElement('div');
      comparison.className = 'e66-metric-comparison';
      comparison.dataset.metric = metric.key;
      const label = document.createElement('span');
      label.className = 'e66-metric-comparison-text';
      const track = document.createElement('span');
      track.className = 'e66-metric-comparison-track';
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-valuemin', '0');
      track.setAttribute('aria-valuemax', '100');
      const fill = document.createElement('span');
      fill.className = 'e66-metric-comparison-fill';
      track.appendChild(fill);
      comparison.append(label, track);
      card.appendChild(comparison);
    }
    return comparison;
  }

  function formatPercent(value) {
    return `${Math.round(value)}%`;
  }

  function updateSummary(detail) {
    const planned = detail?.planned;
    const consumed = detail?.totals;
    if (!planned || !consumed) return;

    const plannedIncomplete = detail.plannedIncomplete || {};
    const consumedIncomplete = detail.consumedIncomplete || {};

    SUMMARY_METRICS.forEach(metric => {
      const comparison = ensureMetricComparison(metric);
      if (!comparison) return;
      const label = comparison.querySelector('.e66-metric-comparison-text');
      const track = comparison.querySelector('.e66-metric-comparison-track');
      const fill = comparison.querySelector('.e66-metric-comparison-fill');
      const target = number(planned[metric.key]);
      const actual = number(consumed[metric.key]);
      const incomplete = !!plannedIncomplete[metric.key] || !!consumedIncomplete[metric.key];

      if (incomplete) {
        comparison.dataset.state = 'unknown';
        setText(label, 'Comparación incompleta');
        track?.setAttribute('aria-valuenow', '0');
        track?.setAttribute('aria-valuetext', 'No se puede calcular: faltan datos nutricionales.');
        if (fill) fill.style.width = '0%';
        return;
      }

      if (!(target > 0)) {
        comparison.dataset.state = 'empty';
        setText(label, 'Sin cantidad planificada');
        track?.setAttribute('aria-valuenow', '0');
        track?.setAttribute('aria-valuetext', 'No hay una cantidad planificada para comparar.');
        if (fill) fill.style.width = '0%';
        return;
      }

      const ratio = actual / target * 100;
      const rounded = Math.round(ratio);
      const bounded = Math.min(100, percent(actual, target));
      comparison.dataset.state = ratio > 100 ? 'over' : 'within';
      setText(label, `${formatPercent(rounded)} del total planificado`);
      track?.setAttribute('aria-valuenow', String(bounded));
      track?.setAttribute('aria-valuetext', `${formatPercent(rounded)} del total planificado`);
      if (fill) fill.style.width = `${bounded}%`;
    });
  }

  function ensureMealProgress(panel) {
    const header = panel.querySelector(':scope > .nutrition-consumption-head');
    if (!header) return null;
    let progress = panel.querySelector(':scope > .e66-meal-consumption-progress');
    if (!progress) {
      progress = document.createElement('div');
      progress.className = 'e66-meal-consumption-progress';
      const head = document.createElement('div');
      head.className = 'e66-meal-consumption-progress-head';
      const status = document.createElement('span');
      status.className = 'e66-meal-consumption-status';
      status.setAttribute('aria-live', 'polite');
      status.setAttribute('aria-atomic', 'true');
      const count = document.createElement('span');
      count.className = 'e66-meal-consumption-count';
      head.append(status, count);
      const track = document.createElement('span');
      track.className = 'e66-meal-consumption-track';
      track.setAttribute('role', 'progressbar');
      track.setAttribute('aria-valuemin', '0');
      track.setAttribute('aria-valuemax', '100');
      const fill = document.createElement('span');
      fill.className = 'e66-meal-consumption-fill';
      track.appendChild(fill);
      progress.setAttribute('role', 'group');
      progress.setAttribute('aria-label', 'Progreso de consumo de esta comida');
      progress.append(head, track);
      header.insertAdjacentElement('afterend', progress);
    }
    return progress;
  }

  function decorateMealPanel(panel) {
    if (!(panel instanceof HTMLElement)) return;
    const rows = [...panel.querySelectorAll('.nutrition-consumption-item')];
    const consumed = rows.filter(row => row.classList.contains('is-consumed')).length;
    const total = rows.length;
    const progress = ensureMealProgress(panel);
    if (!progress) return;

    const status = progress.querySelector('.e66-meal-consumption-status');
    const count = progress.querySelector('.e66-meal-consumption-count');
    const track = progress.querySelector('.e66-meal-consumption-track');
    const fill = progress.querySelector('.e66-meal-consumption-fill');
    const ratio = total ? percent(consumed, total) : 0;
    const state = !total || consumed === 0 ? 'pending' : consumed === total ? 'complete' : 'progress';
    const statusText = state === 'complete' ? 'Comida completada' : state === 'progress' ? 'En progreso' : 'Todavía sin consumir';

    progress.dataset.state = state;
    setText(status, statusText);
    setText(count, `${consumed}/${total} alimentos`);
    track?.setAttribute('aria-valuenow', String(ratio));
    track?.setAttribute('aria-valuetext', `${consumed} de ${total} alimentos consumidos`);
    track?.setAttribute('aria-label', `Avance de consumo: ${consumed} de ${total} alimentos`);
    if (fill) fill.style.width = `${ratio}%`;

    rows.forEach(row => {
      const name = String(row.querySelector('.nutrition-consumption-name strong')?.textContent || 'alimento').trim();
      const button = row.querySelector('.nutrition-consumption-toggle');
      if (!button) return;
      const isConsumed = row.classList.contains('is-consumed');
      const label = isConsumed ? `Desmarcar ${name} como consumido` : `Marcar ${name} como consumido`;
      if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label);
      if (button.getAttribute('aria-pressed') !== String(isConsumed)) button.setAttribute('aria-pressed', String(isConsumed));
      row.dataset.e66ConsumptionState = isConsumed ? 'consumed' : 'pending';
    });
  }

  function scanMealPanels(root = document) {
    const list = root.matches?.('#mealList') ? root : root.querySelector?.('#mealList');
    const scope = list || root;
    scope.querySelectorAll?.('.nutrition-consumption-panel').forEach(decorateMealPanel);
    if (scope.matches?.('.nutrition-consumption-panel')) decorateMealPanel(scope);
  }

  function queueMealScan() {
    if (scanQueued) return;
    scanQueued = true;
    Promise.resolve().then(() => {
      scanQueued = false;
      scanMealPanels(document);
    });
  }

  function init() {
    const list = document.querySelector(`${PANEL} #mealList`);
    if (list && !mealObserver) {
      mealObserver = new MutationObserver(queueMealScan);
      mealObserver.observe(list, { childList: true, subtree: true });
      scanMealPanels(list);
    }
    document.addEventListener('agenda:nutrition-consumed-summary-updated', event => updateSummary(event.detail || {}));
    document.addEventListener('agenda:nutrition-meal-item-consumption-changed', queueMealScan);
    document.addEventListener('agenda:nutrition-meals-loaded', queueMealScan);
    document.addEventListener('agenda:nutrition-meal-items-saved', queueMealScan);
  }

  window.AgendaNutritionConsumptionPresentation = {
    refresh: () => {
      const planned = window.AgendaNutritionLiveSummary?.getPlannedTotals?.();
      const consumed = window.AgendaNutritionLiveSummary?.getConsumedTotals?.();
      updateSummary({
        planned,
        totals: consumed,
        plannedIncomplete: planned?.incomplete || {},
        consumedIncomplete: consumed?.incomplete || {}
      });
      queueMealScan();
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
