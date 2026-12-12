/* AgendaFICH E78 — panel de cobertura y filtros del Plan de cocina.
   Extensión visual/UX independiente: no reemplaza el cálculo E48/E49 ni escribe
   en recetas, despensa, lista de compras, Supabase o módulos de Entrenamiento. */
(function () {
  'use strict';

  const $ = id => document.getElementById(id);
  let bodyObserver = null;
  let resultsObserver = null;
  let attachedResults = null;
  let activeFilter = 'all';
  let updateQueued = false;

  function parseCount(text, expression) {
    const match = String(text || '').match(expression);
    return match ? Math.max(0, Number(match[1]) || 0) : 0;
  }

  function resultRows() {
    const shortageList = $('e48KitchenShortageList');
    const unknownList = $('e48KitchenUnknownList');
    const shortages = Array.from(shortageList?.children || []).filter(node => node.tagName === 'LI');
    const unknown = Array.from(unknownList?.children || []).filter(node => node.tagName === 'LI');
    shortages.forEach(node => { node.dataset.e78ResultKind = 'shortage'; });
    unknown.forEach(node => { node.dataset.e78ResultKind = 'unknown'; });
    return { shortages, unknown };
  }

  function createDashboard(results, summary) {
    if ($('e78KitchenOverview') || !results || !summary) return;

    const overview = document.createElement('section');
    overview.id = 'e78KitchenOverview';
    overview.className = 'e78-kitchen-overview';
    overview.setAttribute('aria-label', 'Resumen de disponibilidad de la despensa');
    overview.innerHTML = `
      <div class="e78-kitchen-metrics">
        <article class="e78-kitchen-metric e78-kitchen-metric-recipes"><span>Recetas</span><strong data-e78-metric-value="recipes">0</strong><small>Incluidas en el cálculo</small></article>
        <article class="e78-kitchen-metric e78-kitchen-metric-covered"><span>Totalmente cubiertos</span><strong data-e78-metric-value="covered">0</strong><small>Requisitos medibles</small></article>
        <article class="e78-kitchen-metric e78-kitchen-metric-shortages"><span>Faltantes</span><strong data-e78-metric-value="shortages">0</strong><small>Ingredientes agrupados</small></article>
        <article class="e78-kitchen-metric e78-kitchen-metric-review"><span>Por revisar</span><strong data-e78-metric-value="unknown">0</strong><small>Datos incompletos</small></article>
      </div>
      <div class="e78-kitchen-coverage">
        <div class="e78-kitchen-coverage-heading"><strong>Cobertura de la despensa</strong><b id="e78KitchenCoverageValue">0 de 0</b></div>
        <div class="e78-kitchen-coverage-track" role="progressbar" aria-label="Requisitos medibles totalmente cubiertos" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span id="e78KitchenCoverageProgress"></span></div>
        <p id="e78KitchenCoverageLabel">Calculando cobertura de los ingredientes seleccionados.</p>
      </div>`;

    const filters = document.createElement('div');
    filters.id = 'e78KitchenFilters';
    filters.className = 'e78-kitchen-filters';
    filters.setAttribute('role', 'group');
    filters.setAttribute('aria-label', 'Filtrar resultados del plan');
    filters.innerHTML = `
      <button type="button" data-e78-filter="all" aria-pressed="true">Todo (0)</button>
      <button type="button" data-e78-filter="shortage" aria-pressed="false">Faltantes (0)</button>
      <button type="button" data-e78-filter="unknown" aria-pressed="false">Por revisar (0)</button>`;
    filters.addEventListener('click', event => {
      const button = event.target.closest('[data-e78-filter]');
      if (!button || button.disabled) return;
      activeFilter = button.dataset.e78Filter;
      refreshDashboard(false);
    });

    const empty = document.createElement('p');
    empty.id = 'e78KitchenFilterEmpty';
    empty.className = 'e48-kitchen-empty';
    empty.setAttribute('role', 'status');
    empty.hidden = true;

    summary.insertAdjacentElement('afterend', overview);
    overview.insertAdjacentElement('afterend', filters);
    filters.insertAdjacentElement('afterend', empty);
  }

  function applyFilter(rows) {
    const shortageList = $('e48KitchenShortageList');
    const unknownList = $('e48KitchenUnknownList');
    const shortageHeading = shortageList?.previousElementSibling;
    const shortageEmpty = $('e48KitchenShortageEmpty');
    const unknownHeading = $('e48KitchenUnknownHeading');
    const hasShortages = rows.shortages.length > 0;
    const hasUnknown = rows.unknown.length > 0;
    let visibleCount = 0;

    for (const row of [...rows.shortages, ...rows.unknown]) {
      const visible = activeFilter === 'all' || row.dataset.e78ResultKind === activeFilter;
      row.hidden = !visible;
      if (visible) visibleCount += 1;
    }

    if (shortageHeading?.tagName === 'H5') shortageHeading.hidden = activeFilter === 'unknown';
    if (shortageList) shortageList.hidden = activeFilter === 'unknown';
    if (shortageEmpty) shortageEmpty.hidden = activeFilter !== 'all' || hasShortages;
    if (unknownHeading) unknownHeading.hidden = activeFilter === 'shortage' || !hasUnknown;
    if (unknownList) unknownList.hidden = activeFilter === 'shortage' || !hasUnknown;

    const empty = $('e78KitchenFilterEmpty');
    if (empty) {
      empty.hidden = activeFilter === 'all' || visibleCount > 0;
      empty.textContent = activeFilter === 'shortage'
        ? 'No hay faltantes en este cálculo.'
        : 'No hay datos pendientes de revisión.';
    }

    $('e78KitchenFilters')?.querySelectorAll('[data-e78-filter]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.e78Filter === activeFilter));
    });
  }

  function refreshDashboard(resetFilter = true) {
    const results = $('e48KitchenResults');
    const summary = $('e48KitchenSummary');
    if (!results || !summary || results.hidden) return;
    createDashboard(results, summary);
    const dashboard = $('e78KitchenOverview');
    const filters = $('e78KitchenFilters');
    if (!dashboard || !filters) return;

    const summaryText = summary.textContent || '';
    const recipeCount = parseCount(summaryText, /(?:^|\s)(\d+)\s+recetas?\b/i);
    const requirementCount = parseCount(summaryText, /(\d+)\s+requisitos?\s+con cantidades medibles/i);
    const coveredCount = parseCount(summaryText, /(\d+)\s+cubiertos?\s+por la despensa/i);
    const rows = resultRows();
    const shortageCount = rows.shortages.length;
    const unknownCount = rows.unknown.length;
    const setValue = (key, value) => {
      const node = dashboard.querySelector(`[data-e78-metric-value="${key}"]`);
      if (node && node.textContent !== String(value)) node.textContent = String(value);
    };
    setValue('recipes', recipeCount);
    setValue('covered', coveredCount);
    setValue('shortages', shortageCount);
    setValue('unknown', unknownCount);

    const percent = requirementCount > 0
      ? Math.max(0, Math.min(100, Math.round((coveredCount / requirementCount) * 100)))
      : 0;
    const coverageValue = $('e78KitchenCoverageValue');
    const coverageLabel = $('e78KitchenCoverageLabel');
    const progress = $('e78KitchenCoverageProgress');
    if (coverageValue) coverageValue.textContent = `${coveredCount} de ${requirementCount}`;
    if (coverageLabel) coverageLabel.textContent = requirementCount
      ? `${percent}% de los requisitos medibles están totalmente cubiertos.`
      : 'No hay requisitos con cantidades medibles para comparar.';
    if (progress) {
      progress.style.width = `${percent}%`;
      progress.parentElement?.setAttribute('aria-valuenow', String(percent));
      progress.parentElement?.setAttribute('aria-valuetext', `${percent}% de requisitos totalmente cubiertos`);
    }

    const counts = { all: shortageCount + unknownCount, shortage: shortageCount, unknown: unknownCount };
    filters.querySelectorAll('[data-e78-filter]').forEach(button => {
      const filter = button.dataset.e78Filter;
      const label = filter === 'all' ? 'Todo' : filter === 'shortage' ? 'Faltantes' : 'Por revisar';
      const text = `${label} (${counts[filter] ?? 0})`;
      if (button.textContent !== text) button.textContent = text;
      button.disabled = filter !== 'all' && (counts[filter] ?? 0) === 0;
    });
    if (resetFilter) activeFilter = 'all';
    applyFilter(rows);
  }

  function scheduleRefresh() {
    if (updateQueued) return;
    updateQueued = true;
    Promise.resolve().then(() => {
      updateQueued = false;
      refreshDashboard(true);
    });
  }

  function attach() {
    const results = $('e48KitchenResults');
    if (!results || results === attachedResults) return;
    if (resultsObserver) resultsObserver.disconnect();
    attachedResults = results;
    const summary = $('e48KitchenSummary');
    if (summary) createDashboard(results, summary);
    resultsObserver = new MutationObserver(records => {
      const relevant = records.some(record => !record.target.closest?.('#e78KitchenOverview, #e78KitchenFilters, #e78KitchenFilterEmpty'));
      if (relevant) scheduleRefresh();
    });
    resultsObserver.observe(results, { childList: true, subtree: true });
    if (!results.hidden) refreshDashboard(true);
  }

  function bind() {
    if (bodyObserver) bodyObserver.disconnect();
    bodyObserver = new MutationObserver(attach);
    if (document.body) bodyObserver.observe(document.body, { childList: true, subtree: true });
    attach();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
  else bind();
})();
