#!/usr/bin/env python3
"""Browser audit for E65. Uses local fixture data; never connects to Supabase."""
from __future__ import annotations

import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / 'tests' / 'artifacts' / 'e65' / 'meal-editor-quantity-audit.json'
VIEWPORTS = [(320, 740), (390, 844), (768, 1024), (1366, 768)]
THEMES = ['dark', 'light']

HTML = r'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body class="THEME">
<div id="nutritionOverlay" class="show"><div class="modal">
  <section class="nutrition-entry-section">
    <div class="nutrition-food-catalog-qty">
      <label for="nutritionFoodQuantity">Cantidad</label>
      <div class="nutrition-food-quantity-wrap">
        <input id="nutritionFoodQuantity" type="number" min="0.1" step="0.1" value="100">
        <select id="nutritionFoodQuantityUnit" aria-label="Unidad"><option value="g">Gramos (g)</option><option value="ml">Mililitros (ml)</option><option value="unit">Unidad</option></select>
      </div>
      <div class="nutrition-food-preparation-field"><label for="nutritionFoodPreparationState">Preparación</label><select id="nutritionFoodPreparationState"><option>Preparado</option></select></div>
      <small>Los nutrientes se calculan a partir del peso convertido.</small>
    </div>
  </section>
  <div class="nutrition-meal-builder"><div id="nutritionMealBuilderList" class="nutrition-meal-builder-list">
    <div class="nutrition-meal-builder-item">
      <div class="nutrition-meal-builder-item-main"><div class="nutrition-meal-builder-item-name">Avena</div></div>
      <div class="nutrition-meal-builder-item-qty"><label>Cantidad</label><div class="nutrition-meal-builder-qty-wrap"><input class="nutrition-meal-builder-qty" type="number" min="0.1" step="0.1" value="50"><span>g</span></div></div>
    </div>
  </div></div>
</div></div>
</body></html>'''


def main() -> None:
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    checks: list[dict] = []
    failures: list[str] = []
    css = (ROOT / 'css' / '142-nutrition-meal-editor-controls-e65.css').read_text(encoding='utf-8')
    js = (ROOT / 'js' / '86-nutrition-meal-editor-controls-e65.js').read_text(encoding='utf-8')

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None, args=['--no-sandbox'])
        for width, height in VIEWPORTS:
            for theme in THEMES:
                page = browser.new_page(viewport={'width': width, 'height': height})
                page.set_content(HTML.replace('THEME', 'light' if theme == 'light' else 'dark'))
                page.add_style_tag(content=css)
                page.add_script_tag(content=js)
                page.wait_for_timeout(30)

                # Initial insertion is exactly once, and existing inputs receive accessible names.
                initial = page.evaluate('''() => ({
                  catalogSteppers: document.querySelectorAll('#nutritionFoodQuantityUnit').length,
                  catalogGroups: document.querySelectorAll('.nutrition-food-quantity-wrap .e65-quantity-stepper, .nutrition-food-quantity-wrap > .e65-quantity-stepper').length,
                  builderGroups: document.querySelectorAll('.nutrition-meal-builder-qty-wrap > .e65-quantity-stepper').length,
                  builderLabel: document.querySelector('.nutrition-meal-builder-qty')?.getAttribute('aria-label'),
                  buttons: [...document.querySelectorAll('.e65-quantity-step')].map(b => ({type:b.type,label:b.getAttribute('aria-label'),height:b.getBoundingClientRect().height}))
                })''')
                expected = initial['catalogGroups'] == 1 and initial['builderGroups'] == 1 and initial['builderLabel'] == 'Cantidad de Avena' and len(initial['buttons']) == 4 and all(button['type'] == 'button' and button['label'] and button['height'] >= 38 for button in initial['buttons'])
                checks.append({'name': f'{width}px {theme}: quantity steppers mount once with accessible non-submit buttons', 'passed': expected, 'result': initial})
                if not expected:
                    failures.append(f'Initial stepper/accessibility issue at {width}px {theme}: {initial}')

                # Catalog quantity uses 10 g/ml per tap, one item uses one serving per tap.
                page.locator('#nutritionFoodQuantityUnit').select_option('g')
                page.locator('.nutrition-food-quantity-wrap .e65-quantity-stepper .e65-quantity-step-up').click()
                after_catalog_plus = page.locator('#nutritionFoodQuantity').input_value()
                page.locator('.nutrition-food-quantity-wrap .e65-quantity-stepper .e65-quantity-step-down').click()
                after_catalog_minus = page.locator('#nutritionFoodQuantity').input_value()
                page.locator('#nutritionFoodQuantityUnit').select_option('unit')
                page.locator('.nutrition-food-quantity-wrap .e65-quantity-stepper .e65-quantity-step-up').click()
                after_unit_plus = page.locator('#nutritionFoodQuantity').input_value()
                unit_label = page.locator('.nutrition-food-quantity-wrap .e65-quantity-stepper .e65-quantity-step-up').get_attribute('aria-label')
                passed = after_catalog_plus == '110' and after_catalog_minus == '100' and after_unit_plus == '101' and '1 unidad' in unit_label
                checks.append({'name': f'{width}px {theme}: catalog quantity steps respect g and piece units', 'passed': passed, 'result': {'afterPlus10g': after_catalog_plus, 'afterMinus10g': after_catalog_minus, 'afterPlusUnit': after_unit_plus, 'unitLabel': unit_label}})
                if not passed:
                    failures.append(f'Catalog stepping failed at {width}px {theme}')

                # Existing builder input receives bubbled events, and repeated render is idempotent.
                page.evaluate('''() => { window.__qtyEvents={input:0,change:0}; const q=document.querySelector('.nutrition-meal-builder-qty'); q.addEventListener('input',()=>window.__qtyEvents.input++); q.addEventListener('change',()=>window.__qtyEvents.change++); }''')
                page.locator('.nutrition-meal-builder-qty-wrap .e65-quantity-step-up').click()
                after_builder_plus = page.locator('.nutrition-meal-builder-qty').input_value()
                page.locator('.nutrition-meal-builder-qty-wrap .e65-quantity-step-down').click()
                after_builder_minus = page.locator('.nutrition-meal-builder-qty').input_value()
                event_counts = page.evaluate('window.__qtyEvents')
                page.evaluate('''() => { const host=document.getElementById('nutritionMealBuilderList'); host.insertAdjacentHTML('beforeend', '<div class="nutrition-meal-builder-item"><div class="nutrition-meal-builder-item-main"><div class="nutrition-meal-builder-item-name">Arroz</div></div><div class="nutrition-meal-builder-item-qty"><label>Cantidad</label><div class="nutrition-meal-builder-qty-wrap"><input class="nutrition-meal-builder-qty" type="number" min="0.1" step="0.1" value="75"><span>g</span></div></div></div>'); }''')
                page.wait_for_timeout(30)
                dynamic_count = page.locator('.nutrition-meal-builder-item:nth-child(2) .e65-quantity-stepper').count()
                passed = after_builder_plus == '60' and after_builder_minus == '50' and event_counts['input'] == 2 and event_counts['change'] == 2 and dynamic_count == 1
                checks.append({'name': f'{width}px {theme}: builder quantities emit native events and dynamic rows enhance once', 'passed': passed, 'result': {'afterPlus': after_builder_plus, 'afterMinus': after_builder_minus, 'events': event_counts, 'newRowSteppers': dynamic_count}})
                if not passed:
                    failures.append(f'Builder events/dynamic-row issue at {width}px {theme}')

                # Minimum and maximum bounds prevent going below the field min or beyond the safe cap.
                page.locator('.nutrition-meal-builder-qty').first.fill('0.1')
                page.wait_for_timeout(5)
                minus_disabled = page.locator('.nutrition-meal-builder-qty-wrap .e65-quantity-step-down').first.is_disabled()
                page.locator('.nutrition-meal-builder-qty').first.fill('999999')
                page.locator('.nutrition-meal-builder-qty-wrap .e65-quantity-step-up').first.click()
                capped = page.locator('.nutrition-meal-builder-qty').first.input_value()
                plus_disabled = page.locator('.nutrition-meal-builder-qty-wrap .e65-quantity-step-up').first.is_disabled()
                passed = minus_disabled and capped == '1000000' and plus_disabled
                checks.append({'name': f'{width}px {theme}: stepper respects minimum and maximum quantity bounds', 'passed': passed, 'result': {'minusDisabledAtMin': minus_disabled, 'maxValue': capped, 'plusDisabledAtMax': plus_disabled}})
                if not passed:
                    failures.append(f'Quantity bounds issue at {width}px {theme}')

                overflow = page.evaluate('''() => ({viewport:innerWidth,document:document.documentElement.scrollWidth,overlay:document.getElementById('nutritionOverlay').scrollWidth,stepperWidth:document.querySelector('.nutrition-meal-builder-qty-wrap .e65-quantity-stepper').getBoundingClientRect().width})''')
                passed = overflow['document'] <= width and overflow['stepperWidth'] > 0
                checks.append({'name': f'{width}px {theme}: editor controls fit viewport without horizontal overflow', 'passed': passed, 'result': overflow})
                if not passed:
                    failures.append(f'Horizontal overflow at {width}px {theme}: {overflow}')
                page.close()
        browser.close()

    report = {'passed': not failures, 'totalChecks': len(checks), 'passedChecks': sum(1 for item in checks if item['passed']), 'failures': failures, 'checks': checks, 'scope': 'E65 local Chromium fixture; no Supabase access'}
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'passed': report['passed'], 'totalChecks': report['totalChecks'], 'passedChecks': report['passedChecks'], 'failures': failures, 'report': str(REPORT)}, ensure_ascii=False))
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
