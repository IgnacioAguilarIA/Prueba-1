/* AgendaFICH E81 — ayuda segura para convertir una etiqueta expresada por porción
 * a la base por 100 g que utiliza el editor de alimentos personalizados.
 * Solo prepara y aplica valores al formulario; no guarda ni consulta datos.
 */
(function () {
  'use strict';

  const $ = (id, root = document) => root.getElementById(id);
  const FIELDS = [
    { key: 'calories', id: 'nutritionCustomFoodCalories', label: 'Calorías', unit: 'kcal', max: 1000, required: true },
    { key: 'protein', id: 'nutritionCustomFoodProtein', label: 'Proteínas', unit: 'g', max: 100, required: true },
    { key: 'carbs', id: 'nutritionCustomFoodCarbs', label: 'Carbohidratos', unit: 'g', max: 100, required: true },
    { key: 'fat', id: 'nutritionCustomFoodFat', label: 'Grasas', unit: 'g', max: 100, required: true },
    { key: 'fiber', id: 'nutritionCustomFoodFiber', label: 'Fibra', unit: 'g', max: 100, required: false }
  ];

  function parseDecimal(value) {
    const raw = String(value ?? '').trim();
    if (!raw) return null;
    // Acepta coma o punto decimal, pero no separadores de miles ambiguos.
    if (!/^(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(raw)) return NaN;
    const number = Number(raw.replace(',', '.'));
    return Number.isFinite(number) ? number : NaN;
  }

  function round2(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  function calculate(input = {}) {
    const grams = parseDecimal(input.portionGrams);
    if (!Number.isFinite(grams) || grams < 1 || grams > 5000) {
      throw new Error('Indicá el peso real de la porción entre 1 y 5000 gramos.');
    }

    const valuesPer100g = {};
    for (const field of FIELDS) {
      const raw = parseDecimal(input[field.key]);
      if (field.required && raw === null) {
        throw new Error(`Completá ${field.label.toLocaleLowerCase('es-AR')} según la etiqueta.`);
      }
      if (!field.required && raw === null) continue;
      if (!Number.isFinite(raw) || raw < 0) {
        throw new Error(`${field.label}: ingresá un número válido igual o mayor que cero.`);
      }
      const normalized = round2(raw * 100 / grams);
      if (normalized > field.max) {
        throw new Error(`${field.label} convertido supera ${field.max} ${field.unit} por 100 g. Revisá el peso y el valor transcripto.`);
      }
      valuesPer100g[field.key] = normalized;
    }

    const macroMass = ['protein', 'carbs', 'fat'].reduce((sum, key) => sum + (valuesPer100g[key] || 0), 0);
    if (macroMass > 100.5) {
      throw new Error('Proteínas, carbohidratos y grasas superan 100,5 g por 100 g. Revisá la etiqueta y las unidades.');
    }

    return {
      portionGrams: grams,
      valuesPer100g,
      fiberReported: Object.prototype.hasOwnProperty.call(valuesPer100g, 'fiber')
    };
  }

  function renderPreview(host, result) {
    const rows = FIELDS.filter(field => Object.prototype.hasOwnProperty.call(result.valuesPer100g, field.key));
    host.replaceChildren();
    const heading = document.createElement('strong');
    heading.textContent = `Equivalencia calculada por 100 g (porción de ${result.portionGrams} g)`;
    host.appendChild(heading);
    const list = document.createElement('div');
    list.className = 'e81-converter-values';
    rows.forEach(field => {
      const item = document.createElement('span');
      const label = document.createElement('small');
      label.textContent = field.label;
      const value = document.createElement('b');
      value.textContent = `${result.valuesPer100g[field.key]} ${field.unit}`;
      item.append(label, value);
      list.appendChild(item);
    });
    host.appendChild(list);
    if (!result.fiberReported) {
      const note = document.createElement('p');
      note.textContent = 'La etiqueta no informa fibra: el campo Fibra del formulario se conservará sin cambios.';
      host.appendChild(note);
    }
  }

  function attach(form) {
    if (!(form instanceof HTMLFormElement) || form.dataset.e81PortionHelper === '1') return false;
    const grid = form.querySelector('.e80-food-core-grid, .nutrition-advanced-grid');
    if (!grid) return false;

    const details = document.createElement('details');
    details.className = 'e81-portion-converter';
    details.innerHTML = `
      <summary>
        <span><strong>¿La etiqueta informa valores por porción?</strong><small>Convertí esa información a la base de 100 g que usa la ficha.</small></span>
        <span class="e81-portion-chevron" aria-hidden="true">＋</span>
      </summary>
      <div class="e81-portion-body">
        <p class="e81-portion-explanation">Ingresá el peso de la porción en gramos y los nutrientes tal como aparecen en el envase. Revisá el resultado antes de aplicarlo. No ingreses mililitros como si fueran gramos.</p>
        <div class="e81-portion-grid">
          <label>Peso de la porción (g)<input type="text" inputmode="decimal" autocomplete="off" maxlength="18" data-e81-portion="portionGrams" placeholder="Ej.: 45"></label>
          <label>Calorías (kcal)<input type="text" inputmode="decimal" autocomplete="off" maxlength="18" data-e81-portion="calories" placeholder="Ej.: 180"></label>
          <label>Proteínas (g)<input type="text" inputmode="decimal" autocomplete="off" maxlength="18" data-e81-portion="protein" placeholder="Ej.: 6,5"></label>
          <label>Carbohidratos (g)<input type="text" inputmode="decimal" autocomplete="off" maxlength="18" data-e81-portion="carbs" placeholder="Ej.: 22"></label>
          <label>Grasas (g)<input type="text" inputmode="decimal" autocomplete="off" maxlength="18" data-e81-portion="fat" placeholder="Ej.: 7"></label>
          <label>Fibra (g, opcional)<input type="text" inputmode="decimal" autocomplete="off" maxlength="18" data-e81-portion="fiber" placeholder="Vacío si no figura"></label>
        </div>
        <div class="e81-portion-preview" data-e81-preview role="status" aria-live="polite">Completá el peso y los cuatro valores obligatorios para ver la conversión.</div>
        <p class="e81-portion-warning">La conversión no consulta ni guarda datos. Solo completa los campos del formulario después de que pulses Aplicar; luego debés revisar y guardar el alimento normalmente.</p>
        <div class="e81-portion-actions">
          <button type="button" class="nutrition-advanced-secondary" data-e81-clear>Limpiar conversión</button>
          <button type="button" class="nutrition-advanced-primary" data-e81-apply disabled>Aplicar valores por 100 g</button>
        </div>
      </div>`;

    grid.insertAdjacentElement('afterend', details);
    const preview = details.querySelector('[data-e81-preview]');
    const apply = details.querySelector('[data-e81-apply]');
    const clear = details.querySelector('[data-e81-clear]');
    let lastResult = null;

    function currentInput() {
      const input = { portionGrams: details.querySelector('[data-e81-portion="portionGrams"]')?.value };
      FIELDS.forEach(field => { input[field.key] = details.querySelector(`[data-e81-portion="${field.key}"]`)?.value ?? ''; });
      return input;
    }

    function update() {
      lastResult = null;
      apply.disabled = true;
      try {
        const values = currentInput();
        const requiredPresent = FIELDS.filter(field => field.required).every(field => String(values[field.key] ?? '').trim() !== '');
        if (!String(values.portionGrams ?? '').trim() || !requiredPresent) {
          preview.textContent = 'Completá el peso y los cuatro valores obligatorios para ver la conversión.';
          return;
        }
        const result = calculate(values);
        renderPreview(preview, result);
        lastResult = result;
        apply.disabled = false;
      } catch (error) {
        preview.textContent = error.message || 'Revisá los valores ingresados.';
      }
    }

    details.querySelectorAll('[data-e81-portion]').forEach(input => input.addEventListener('input', update));
    apply.addEventListener('click', () => {
      if (!lastResult) return;
      for (const field of FIELDS) {
        if (!Object.prototype.hasOwnProperty.call(lastResult.valuesPer100g, field.key)) continue;
        const target = form.querySelector(`#${field.id}`);
        if (!target) continue;
        target.value = String(lastResult.valuesPer100g[field.key]);
        target.dispatchEvent(new Event('input', { bubbles: true }));
      }
      const note = document.createElement('p');
      note.className = 'e81-portion-applied';
      note.setAttribute('role', 'status');
      note.textContent = 'Valores convertidos y copiados al formulario. Revisalos y guardá el alimento normalmente; todavía no se almacenó ningún cambio.';
      form.querySelector('.e81-portion-applied')?.remove();
      apply.insertAdjacentElement('afterend', note);
    });
    clear.addEventListener('click', () => {
      details.querySelectorAll('[data-e81-portion]').forEach(input => { input.value = ''; });
      form.querySelector('.e81-portion-applied')?.remove();
      update();
      details.querySelector('[data-e81-portion="portionGrams"]')?.focus();
    });

    form.dataset.e81PortionHelper = '1';
    return true;
  }

  function scan(root = document) {
    const forms = [];
    if (root instanceof Element && root.matches('#nutritionCustomFoodForm')) forms.push(root);
    root.querySelectorAll?.('#nutritionCustomFoodForm').forEach(form => forms.push(form));
    forms.forEach(attach);
  }

  function bind() {
    scan();
    if (!document.body || window.__agendaFichE81Observer) return;
    const observer = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof Element) scan(node);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    window.__agendaFichE81Observer = observer;
  }

  window.AgendaNutritionPortionConverterE81 = { parseDecimal, calculate, attach, scan };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, { once: true });
  else bind();
})();
