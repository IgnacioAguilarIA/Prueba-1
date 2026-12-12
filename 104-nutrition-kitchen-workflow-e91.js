/* AgendaFICH E91 — navegación contextual entre plan semanal, compras y despensa.
   Capa de experiencia: no realiza escrituras ni reemplaza la lógica de los módulos originales. */
(function () {
  'use strict';

  const PLAN = '#nutritionWeeklyPlanEditor';
  const SHOPPING = '#nutritionShoppingModal';
  const PANTRY = '#nutritionPantryModal';
  const WAIT_LIMIT = 15000;
  let observer = null;

  const $ = (selector, root = document) => root?.querySelector(selector) || null;
  const normalize = value => String(value ?? '').trim().toLocaleLowerCase('es-AR');

  function validMonday(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day && date.getUTCDay() === 1;
  }

  function selectedWeek(kind, modal) {
    const selector = kind === 'plan'
      ? '.nutrition-plan-week-label input[type="date"]'
      : kind === 'shopping'
        ? '#nutritionShoppingWeekStart'
        : '.nutrition-pantry-week-label input[type="date"]';
    const value = $(selector, modal)?.value || '';
    return validMonday(value) ? value : '';
  }

  function announce(modal, message, type = 'error') {
    const status = $('.nutrition-week-status, .nutrition-plan-editor-status', modal);
    if (!status) return;
    status.textContent = message;
    status.dataset.state = type;
    status.hidden = false;
  }

  function button(label, action, primary = false) {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = `e91-kitchen-flow-button${primary ? ' is-primary' : ''}`;
    control.dataset.e91Action = action;
    control.textContent = label;
    return control;
  }

  function makeFlow(step, description, actions) {
    const flow = document.createElement('section');
    flow.className = 'e91-kitchen-flow';
    flow.dataset.e91Step = step;
    flow.setAttribute('aria-label', 'Flujo de organización de cocina semanal');

    const heading = document.createElement('div');
    heading.className = 'e91-kitchen-flow-heading';
    const title = document.createElement('strong');
    title.textContent = 'Organización de cocina semanal';
    const caption = document.createElement('span');
    caption.textContent = 'Planificar · Comprar · Despensa';
    heading.append(title, caption);

    const steps = document.createElement('ol');
    steps.className = 'e91-kitchen-flow-steps';
    steps.setAttribute('aria-label', 'Pasos del flujo semanal');
    const entries = [
      ['plan', '1', 'Planificar'],
      ['shopping', '2', 'Compras'],
      ['pantry', '3', 'Despensa']
    ];
    for (const [key, number, label] of entries) {
      const item = document.createElement('li');
      if (key === step) {
        item.classList.add('is-current');
        item.setAttribute('aria-current', 'step');
      } else if (entries.findIndex(entry => entry[0] === key) < entries.findIndex(entry => entry[0] === step)) {
        item.classList.add('is-complete');
      }
      const index = document.createElement('span');
      index.className = 'e91-kitchen-flow-index';
      index.textContent = number;
      const text = document.createElement('span');
      text.textContent = label;
      item.append(index, text);
      steps.appendChild(item);
    }

    const actionsWrap = document.createElement('div');
    actionsWrap.className = 'e91-kitchen-flow-actions';
    for (const item of actions) actionsWrap.appendChild(button(item.label, item.action, !!item.primary));

    const note = document.createElement('p');
    note.className = 'e91-kitchen-flow-note';
    note.textContent = description;
    flow.append(heading, steps, actionsWrap, note);
    return flow;
  }

  function waitFor(predicate, message) {
    return new Promise((resolve, reject) => {
      const started = Date.now();
      let timer = null;
      const mo = new MutationObserver(check);
      function finish(error, value) {
        mo.disconnect();
        if (timer) clearTimeout(timer);
        if (error) reject(error);
        else resolve(value);
      }
      function check() {
        try {
          const value = predicate();
          if (value) return finish(null, value);
          if (Date.now() - started >= WAIT_LIMIT) return finish(new Error(message || 'La herramienta no terminó de abrirse. No se modificó ningún dato.'));
        } catch (error) {
          finish(error);
        }
      }
      mo.observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true });
      timer = setTimeout(() => finish(new Error(message || 'La herramienta tardó demasiado en abrirse. No se modificó ningún dato.')), WAIT_LIMIT);
      check();
    });
  }

  function transition(source, closeSelector, openTarget, statusMessage) {
    if (!source?.isConnected) return;
    const close = $(closeSelector, source);
    if (!close) {
      announce(source, 'No se encontró el control de cierre. La herramienta actual permanece abierta.');
      return;
    }
    close.click();
    setTimeout(() => {
      if (source.isConnected) {
        announce(source, 'La herramienta actual todavía está ocupada. Esperá a que termine y volvé a intentar; no se abrió otra ventana.');
        return;
      }
      Promise.resolve().then(openTarget).then(result => {
        if (result === false) throw new Error(statusMessage || 'No se pudo abrir la herramienta seleccionada.');
      }).catch(error => {
        const target = $(PLAN) || $(SHOPPING) || $(PANTRY);
        if (target) announce(target, `No se pudo abrir la herramienta: ${error?.message || 'error desconocido'}. No se modificó ningún dato.`);
        console.error('E91: no se pudo cambiar de herramienta:', error);
      });
    }, 0);
  }

  function openShoppingAtWeek(week) {
    const api = window.AgendaNutritionPlanner;
    if (!api || typeof api.openShopping !== 'function') throw new Error('La lista de compras no está disponible. Recargá la aplicación.');
    if (!validMonday(week)) throw new Error('No pude validar el lunes de la semana seleccionada. No se abrió otra semana por defecto.');
    return api.openShopping({ week });
  }

  async function openPantryAtWeek(week, tab = 'shortages') {
    const api = window.AgendaNutritionPantry;
    if (!api || typeof api.open !== 'function') throw new Error('La despensa no está disponible. Recargá la aplicación.');
    if (!validMonday(week)) throw new Error('No pude validar el lunes de la semana seleccionada. No se cambió la semana de la despensa.');
    api.open();

    const modal = await waitFor(() => $(PANTRY), 'No se pudo abrir la despensa. No se modificó el inventario.');
    const firstReady = await waitFor(() => {
      const status = $('.nutrition-week-status', modal);
      return status && !/cargando datos de la despensa/i.test(status.textContent) ? status : null;
    }, 'La despensa no terminó de cargar. No se cambió la semana.');
    if (firstReady.dataset.state === 'error') return;

    const date = $('.nutrition-pantry-week-label input[type="date"]', modal);
    if (!date) throw new Error('No se encontró el selector de semana de la despensa.');
    if (date.value !== week) {
      date.value = week;
      date.dispatchEvent(new Event('change', { bubbles: true }));
      const changedReady = await waitFor(() => {
        const status = $('.nutrition-week-status', modal);
        return status && !/cargando datos de la despensa/i.test(status.textContent) ? status : null;
      }, 'No se pudo actualizar la semana de la despensa.');
      if (changedReady.dataset.state === 'error') return;
    }

    if (tab === 'shortages') {
      const tabButton = [...modal.querySelectorAll('.nutrition-pantry-tab')].find(node => normalize(node.textContent) === 'faltantes de compras');
      if (!tabButton) throw new Error('No se encontró la vista de faltantes de compras.');
      tabButton.click();
    }
  }

  async function openPlanAtWeek(week) {
    const api = window.AgendaNutritionWeeklyPlan;
    if (!api || typeof api.open !== 'function') throw new Error('El planificador semanal no está disponible. Recargá la aplicación.');
    if (!validMonday(week)) throw new Error('No pude validar el lunes de la semana seleccionada.');
    api.open();
    const modal = await waitFor(() => $(PLAN), 'No se pudo abrir el planificador semanal.');
    let grid = await waitFor(() => {
      const current = $('.nutrition-plan-week-grid', modal);
      return current && !current.hasAttribute('aria-busy') ? current : null;
    }, 'El planificador no terminó de cargar. No se cambió de semana.');
    const date = $('.nutrition-plan-week-label input[type="date"]', modal);
    if (!date) throw new Error('No se encontró el selector de semana del planificador.');
    if (date.value !== week) {
      date.value = week;
      date.dispatchEvent(new Event('change', { bubbles: true }));
      grid = await waitFor(() => {
        const current = $('.nutrition-plan-week-grid', modal);
        return current && !current.hasAttribute('aria-busy') ? current : null;
      }, 'No se pudo cargar la semana seleccionada.');
    }
    return !!grid;
  }

  function attachPlan() {
    const modal = $(PLAN);
    const body = $('.nutrition-plan-editor-body', modal);
    const toolbar = $('.nutrition-plan-toolbar', modal);
    if (!modal || !body || !toolbar || $('.e91-kitchen-flow', body)) return;
    const week = () => selectedWeek('plan', modal);
    const flow = makeFlow('plan', 'Guardá las comidas con sus ingredientes para que la lista de compras y el cálculo de faltantes usen cantidades reales.', [
      { label: 'Abrir lista de compras', action: 'shopping', primary: true },
      { label: 'Revisar faltantes en despensa', action: 'pantry' }
    ]);
    flow.querySelector('[data-e91-action="shopping"]').addEventListener('click', () => {
      const targetWeek = week();
      if (!targetWeek) return announce(modal, 'Elegí una semana válida que comience un lunes antes de abrir las compras.');
      transition(modal, '.nutrition-plan-editor-close', () => openShoppingAtWeek(targetWeek));
    });
    flow.querySelector('[data-e91-action="pantry"]').addEventListener('click', () => {
      const targetWeek = week();
      if (!targetWeek) return announce(modal, 'Elegí una semana válida que comience un lunes antes de revisar la despensa.');
      transition(modal, '.nutrition-plan-editor-close', () => openPantryAtWeek(targetWeek, 'shortages'));
    });
    body.insertBefore(flow, body.firstChild);
  }

  function attachShopping() {
    const modal = $(SHOPPING);
    const body = $('.nutrition-week-modal-body', modal);
    const tools = $('.nutrition-shopping-tools', modal);
    if (!modal || !body || !tools || $('.e91-kitchen-flow', body)) return;
    const week = () => selectedWeek('shopping', modal);
    const flow = makeFlow('shopping', 'Al generar la lista, se descuentan las existencias compatibles de la despensa. Al marcar un producto como comprado, podés registrarlo como un lote nuevo.', [
      { label: 'Volver al plan semanal', action: 'plan' },
      { label: 'Revisar faltantes en despensa', action: 'pantry', primary: true }
    ]);
    flow.querySelector('[data-e91-action="plan"]').addEventListener('click', () => {
      const targetWeek = week();
      if (!targetWeek) return announce(modal, 'Elegí una semana válida que comience un lunes antes de volver al plan.');
      const review = $('.nutrition-shopping-review-e27', modal);
      if (review && !review.hidden) return announce(modal, 'Terminá o cancelá la revisión de compras antes de cambiar de herramienta. La propuesta actual se conserva.');
      transition(modal, '.nutrition-week-close', () => openPlanAtWeek(targetWeek));
    });
    flow.querySelector('[data-e91-action="pantry"]').addEventListener('click', () => {
      const targetWeek = week();
      if (!targetWeek) return announce(modal, 'Elegí una semana válida que comience un lunes antes de revisar la despensa.');
      const review = $('.nutrition-shopping-review-e27', modal);
      if (review && !review.hidden) return announce(modal, 'Terminá o cancelá la revisión de compras antes de cambiar de herramienta. La propuesta actual se conserva.');
      transition(modal, '.nutrition-week-close', () => openPantryAtWeek(targetWeek, 'shortages'));
    });
    tools.insertAdjacentElement('afterend', flow);
  }

  function attachPantry() {
    const modal = $(PANTRY);
    const body = $('.nutrition-week-modal-body', modal);
    const toolbar = $('.nutrition-pantry-toolbar', modal);
    if (!modal || !body || !toolbar || $('.e91-kitchen-flow', body)) return;
    const week = () => selectedWeek('pantry', modal);
    const flow = makeFlow('pantry', 'Las compras se pueden registrar como existencias. Cuando preparás una comida planificada, confirmás el uso para descontar solo el stock compatible.', [
      { label: 'Volver al plan semanal', action: 'plan' },
      { label: 'Abrir lista de compras', action: 'shopping', primary: true }
    ]);
    flow.querySelector('[data-e91-action="plan"]').addEventListener('click', () => {
      const targetWeek = week();
      if (!targetWeek) return announce(modal, 'Elegí una semana válida que comience un lunes antes de volver al plan.');
      transition(modal, '.nutrition-week-close', () => openPlanAtWeek(targetWeek));
    });
    flow.querySelector('[data-e91-action="shopping"]').addEventListener('click', () => {
      const targetWeek = week();
      if (!targetWeek) return announce(modal, 'Elegí una semana válida que comience un lunes antes de abrir las compras.');
      transition(modal, '.nutrition-week-close', () => openShoppingAtWeek(targetWeek));
    });
    toolbar.insertAdjacentElement('afterend', flow);
  }

  function scan() {
    attachPlan();
    attachShopping();
    attachPantry();
  }

  function init() {
    if (!document.body || observer) return;
    scan();
    observer = new MutationObserver(scan);
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
