/* AgendaFICH — E65: controles rápidos de cantidad para el editor de comidas.
 * Solo mejora la interacción de los campos existentes. Los cambios siguen
 * entrando por los eventos input/change que ya consumen E24 y el constructor.
 * No realiza escrituras, consultas ni cambios de persistencia.
 */
(function () {
  'use strict';

  const overlay = document.getElementById('nutritionOverlay');
  if (!overlay || overlay.dataset.e65QuantityControls === '1') return;
  overlay.dataset.e65QuantityControls = '1';

  const MAX_QUANTITY = 1000000;
  const round = value => Math.round(value * 1000) / 1000;
  const format = value => String(round(value));

  function currentUnit(input, wrapper) {
    if (input.id === 'nutritionFoodQuantity') {
      return String(document.getElementById('nutritionFoodQuantityUnit')?.value || 'g').trim().toLowerCase();
    }
    const label = wrapper?.querySelector(':scope > span')?.textContent || 'g';
    return String(label).trim().toLowerCase();
  }

  function unitStep(unit) {
    const normalized = String(unit || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
    if (normalized === 'kg' || normalized.includes('kilogram')) return { amount: 0.1, label: '0,1 kg' };
    if (normalized === 'g' || normalized.includes('gram') || normalized === 'ml' || normalized.includes('mililit')) {
      return { amount: 10, label: normalized.includes('ml') || normalized.includes('mililit') ? '10 ml' : '10 g' };
    }
    return { amount: 1, label: '1 unidad' };
  }

  function bounds(input) {
    const minValue = Number(input.min);
    const maxValue = Number(input.max);
    return {
      min: Number.isFinite(minValue) ? minValue : 0.1,
      max: Number.isFinite(maxValue) && maxValue > 0 ? Math.min(maxValue, MAX_QUANTITY) : MAX_QUANTITY
    };
  }

  function createButton(direction) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `e65-quantity-step e65-quantity-step-${direction < 0 ? 'down' : 'up'}`;
    button.textContent = direction < 0 ? '−10' : '+10';
    button.dataset.direction = String(direction);
    button.setAttribute('aria-label', direction < 0 ? 'Disminuir cantidad' : 'Aumentar cantidad');
    return button;
  }

  function enhanceInput(input) {
    if (!(input instanceof HTMLInputElement) || input.dataset.e65QuantityEnhanced === '1') return;
    const wrapper = input.closest('.nutrition-meal-builder-qty-wrap, .nutrition-food-quantity-wrap');
    if (!wrapper || !overlay.contains(wrapper)) return;

    const isBuilder = input.classList.contains('nutrition-meal-builder-qty');
    const isCatalog = input.id === 'nutritionFoodQuantity';
    if (!isBuilder && !isCatalog) return;

    const group = document.createElement('div');
    group.className = 'e65-quantity-stepper';
    group.setAttribute('role', 'group');
    const decrease = createButton(-1);
    const increase = createButton(1);
    group.append(decrease, increase);
    wrapper.appendChild(group);

    input.dataset.e65QuantityEnhanced = '1';
    wrapper.classList.add('e65-has-quantity-stepper');

    if (isBuilder && !input.hasAttribute('aria-label')) {
      const name = input.closest('.nutrition-meal-builder-item')?.querySelector('.nutrition-meal-builder-item-name')?.textContent?.trim() || 'alimento';
      input.setAttribute('aria-label', `Cantidad de ${name}`);
    }

    function refresh() {
      const unit = currentUnit(input, wrapper);
      const step = unitStep(unit);
      const { min, max } = bounds(input);
      const value = input.value.trim() === '' ? NaN : Number(input.value);
      const editable = !input.disabled && !input.readOnly;
      decrease.disabled = !editable || !Number.isFinite(value) || value <= min + 0.000001;
      increase.disabled = !editable || (Number.isFinite(value) && value >= max - 0.000001);
      const shortStep = String(step.amount).replace('.', ',');
      decrease.textContent = `−${shortStep}`;
      increase.textContent = `+${shortStep}`;
      decrease.setAttribute('aria-label', `Disminuir ${step.label}`);
      increase.setAttribute('aria-label', `Aumentar ${step.label}`);
      decrease.title = `Restar ${step.label}`;
      increase.title = `Sumar ${step.label}`;
      group.setAttribute('aria-label', `Ajustes rápidos de cantidad: ${step.label} por toque`);
    }

    function adjust(direction) {
      if (input.disabled || input.readOnly) return;
      const { min, max } = bounds(input);
      const step = unitStep(currentUnit(input, wrapper)).amount;
      const raw = input.value.trim();
      const current = raw === '' || !Number.isFinite(Number(raw)) ? min : Number(raw);
      const next = round(Math.min(max, Math.max(min, current + direction * step)));
      if (Math.abs(next - current) < 0.000001 && raw !== '') return;
      input.value = format(next);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      refresh();
      try { input.focus({ preventScroll: true }); } catch (_) { input.focus(); }
    }

    decrease.addEventListener('click', () => adjust(-1));
    increase.addEventListener('click', () => adjust(1));
    input.addEventListener('input', refresh);
    input.addEventListener('change', refresh);
    refresh();
  }

  function enhanceCatalogInput() {
    enhanceInput(document.getElementById('nutritionFoodQuantity'));
  }

  function enhanceBuilderInputs(root) {
    if (!root) return;
    if (root.matches?.('.nutrition-meal-builder-qty')) enhanceInput(root);
    root.querySelectorAll?.('.nutrition-meal-builder-qty').forEach(enhanceInput);
  }

  function init() {
    enhanceCatalogInput();
    const builder = document.getElementById('nutritionMealBuilderList');
    enhanceBuilderInputs(builder);
    if (builder) {
      const observer = new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) enhanceBuilderInputs(node);
        }));
      });
      observer.observe(builder, { childList: true });
    }

    document.getElementById('nutritionFoodQuantityUnit')?.addEventListener('change', () => {
      const input = document.getElementById('nutritionFoodQuantity');
      input?.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
