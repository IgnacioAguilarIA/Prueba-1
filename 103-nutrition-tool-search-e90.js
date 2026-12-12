/* AgendaFICH E90 — búsqueda dentro del centro de herramientas de Alimentación.
 * Filtra visualmente los botones existentes sin reemplazar sus nodos ni handlers.
 * No consulta datos, no escribe en Supabase y no modifica preferencias ni sesiones.
 */
(function () {
  'use strict';

  const HUB_ID = 'nutritionMoreTools';
  const SEARCH_ID = 'e90NutritionToolSearch';
  const WRAP_ID = 'e90NutritionToolSearchWrap';
  const STATUS_ID = 'e90NutritionToolSearchStatus';
  const FILTERED_CLASS = 'e90-search-filtered';
  let hubObserver = null;
  let contentObserver = null;
  let activeContent = null;
  let filterScheduled = false;

  function normalize(value) {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLocaleLowerCase('es-AR')
      .replace(/[^a-z0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getSearchableText(button, group) {
    const title = group?.querySelector('.e15-tool-group-title-wrap h4')?.textContent || '';
    return normalize([
      button.textContent,
      button.title,
      button.getAttribute('aria-label'),
      button.id,
      title
    ].join(' '));
  }

  function ensureSearch(content) {
    let wrap = document.getElementById(WRAP_ID);
    if (wrap && wrap.parentElement === content) return wrap;

    wrap = document.createElement('div');
    wrap.className = 'e90-tool-search';
    wrap.id = WRAP_ID;
    wrap.setAttribute('role', 'search');
    wrap.setAttribute('aria-label', 'Buscar herramientas de Alimentación');

    const label = document.createElement('label');
    label.className = 'e90-tool-search-label';
    label.htmlFor = SEARCH_ID;
    label.textContent = 'Buscar herramienta';

    const field = document.createElement('input');
    field.id = SEARCH_ID;
    field.type = 'search';
    field.className = 'input e90-tool-search-input';
    field.maxLength = 100;
    field.autocomplete = 'off';
    field.spellcheck = false;
    field.placeholder = 'Ej.: recetas, despensa, compras…';
    field.setAttribute('aria-label', 'Buscar herramientas por nombre o categoría');
    field.setAttribute('aria-describedby', STATUS_ID);

    const status = document.createElement('p');
    status.className = 'e90-tool-search-status';
    status.id = STATUS_ID;
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    status.hidden = true;

    wrap.append(label, field, status);
    content.insertBefore(wrap, content.firstElementChild);

    field.addEventListener('input', () => applyFilter(content));
    field.addEventListener('keydown', event => {
      if (event.key === 'Escape' && field.value) {
        event.preventDefault();
        field.value = '';
        applyFilter(content);
      }
    });
    return wrap;
  }

  function applyFilter(content) {
    if (!content?.isConnected) return;
    const field = document.getElementById(SEARCH_ID);
    const status = document.getElementById(STATUS_ID);
    const query = normalize(field?.value || '');
    const groups = [...content.querySelectorAll(':scope > .e15-tool-group')];
    let total = 0;
    let matches = 0;

    groups.forEach(group => {
      const buttons = [...group.querySelectorAll(':scope > .e15-tool-group-actions > button')];
      let groupMatches = 0;
      buttons.forEach(button => {
        total += 1;
        const match = !query || getSearchableText(button, group).includes(query);
        button.classList.toggle(FILTERED_CLASS, !match);
        if (match) {
          groupMatches += 1;
          matches += 1;
        }
      });
      group.classList.toggle(FILTERED_CLASS, groupMatches === 0);
    });

    if (status) {
      status.hidden = !query;
      if (!query) status.textContent = '';
      else if (!matches) status.textContent = 'No encontramos herramientas con ese nombre. Probá con otra palabra.';
      else status.textContent = `${matches} de ${total} herramientas disponibles.`;
    }
    if (field) field.setAttribute('aria-label', query
      ? `Buscar herramientas. ${matches} resultados de ${total}.`
      : 'Buscar herramientas por nombre o categoría');
  }

  function scheduleFilter(content) {
    if (filterScheduled) return;
    filterScheduled = true;
    window.setTimeout(() => {
      filterScheduled = false;
      if (content === activeContent) applyFilter(content);
    }, 0);
  }

  function attach() {
    const hub = document.getElementById(HUB_ID);
    const content = hub?.querySelector('.e13-tools-content');
    if (!hub || !content) return false;

    ensureSearch(content);
    if (activeContent !== content) {
      contentObserver?.disconnect();
      activeContent = content;
      contentObserver = new MutationObserver(() => scheduleFilter(content));
      contentObserver.observe(content, { childList: true, subtree: true });
    }
    applyFilter(content);
    return true;
  }

  function init() {
    if (attach()) return;
    if (hubObserver || !document.body) return;
    hubObserver = new MutationObserver(() => {
      if (attach()) {
        hubObserver.disconnect();
        hubObserver = null;
      }
    });
    hubObserver.observe(document.body, { childList: true, subtree: true });
  }

  window.AgendaNutritionToolSearchE90 = Object.freeze({ normalize, applyFilter, attach });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
