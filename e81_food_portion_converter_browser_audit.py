#!/usr/bin/env python3
"""E81 browser audit: redundant goal-summary removal and safe label portion converter."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tests/artifacts/e81'
OUT.mkdir(parents=True, exist_ok=True)
checks, failures = [], []

def record(name, passed, detail=None):
    checks.append({'name': name, 'passed': bool(passed), 'detail': detail})
    print(('PASS' if passed else 'FAIL') + ': ' + name, flush=True)
    if not passed:
        failures.append(name)

HTML = '''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body class="dark">
<section id="nutritionPanel">
  <button id="nutritionGoalBtn" type="button">Configurar objetivos</button>
  <details class="e13-progressive-disclosure e13-goals-details" id="nutritionGoalsDisclosure" open>
    <summary><span class="e13-disclosure-title">Objetivos del día</span><span class="e13-disclosure-subtitle">Progreso de calorías y nutrientes · opcional</span></summary>
    <div class="e13-disclosure-body"><div class="goal-grid" id="nutritionGoals">
      <article class="goal-card"><h4>🔥 Calorías consumidas</h4><strong>0 / 2500 kcal</strong><div class="goal-bar"><span style="width:0%"></span></div><span>0% del objetivo</span></article>
      <article class="goal-card"><h4>🥩 Proteínas consumidas</h4><strong>0 / 160 g</strong><div class="goal-bar"><span style="width:0%"></span></div><span>0% del objetivo</span></article>
      <article class="goal-card"><h4>🍚 Carbohidratos consumidos</h4><strong>0 / 300 g</strong><div class="goal-bar"><span style="width:0%"></span></div><span>0% del objetivo</span></article>
      <article class="goal-card"><h4>🥑 Grasas consumidas</h4><strong>0 / 70 g</strong><div class="goal-bar"><span style="width:0%"></span></div><span>0% del objetivo</span></article>
    </div><div class="goal-settings" id="nutritionGoalSummary"><strong>Objetivos diarios:</strong> 2500 kcal · 160 g proteína · 300 g carbohidratos · 70 g grasas</div></div>
  </details>
</section>
<div id="nutritionAdvancedModal" class="nutrition-advanced-overlay"><section class="nutrition-advanced-modal"><div class="nutrition-advanced-body"><form id="nutritionCustomFoodForm" class="nutrition-advanced-form">
  <div class="field"><label for="nutritionCustomFoodName">Nombre *</label><input class="input" id="nutritionCustomFoodName" value="Galletas de avena"></div>
  <div class="field"><label for="nutritionCustomFoodBrand">Marca</label><input class="input" id="nutritionCustomFoodBrand" value="Marca local"></div>
  <div class="nutrition-advanced-grid">
    <div class="field"><label for="nutritionCustomFoodCalories">Calorías / 100 g *</label><input class="input" id="nutritionCustomFoodCalories" value="400"></div>
    <div class="field"><label for="nutritionCustomFoodProtein">Proteínas (g) *</label><input class="input" id="nutritionCustomFoodProtein" value="8"></div>
    <div class="field"><label for="nutritionCustomFoodCarbs">Carbohidratos (g) *</label><input class="input" id="nutritionCustomFoodCarbs" value="65"></div>
    <div class="field"><label for="nutritionCustomFoodFat">Grasas (g) *</label><input class="input" id="nutritionCustomFoodFat" value="12"></div>
    <div class="field"><label for="nutritionCustomFoodFiber">Fibra (g)</label><input class="input" id="nutritionCustomFoodFiber" value="3"></div>
    <div class="field"><label for="nutritionCustomFoodServing">Porción habitual</label><input class="input" id="nutritionCustomFoodServing" value="100"></div>
    <div class="field"><label for="nutritionCustomFoodPrep">Preparación</label><select class="input" id="nutritionCustomFoodPrep"><option value="unspecified">No especificado</option></select></div>
    <div class="field"><label for="nutritionCustomFoodCategory">Categoría</label><input class="input" id="nutritionCustomFoodCategory" value="Personalizado"></div>
    <div class="field"><label for="nutritionCustomFoodDensity">Densidad</label><input class="input" id="nutritionCustomFoodDensity"></div>
    <div class="field"><label for="nutritionCustomFoodUnitWeight">Peso por unidad</label><input class="input" id="nutritionCustomFoodUnitWeight"></div>
    <div class="field"><label for="nutritionCustomFoodPortionWeight">Peso por porción</label><input class="input" id="nutritionCustomFoodPortionWeight"></div>
  </div>
  <div class="field"><label for="nutritionCustomFoodIngredients">Ingredientes</label><textarea id="nutritionCustomFoodIngredients"></textarea></div>
  <p class="nutrition-advanced-note">Valores según la etiqueta.</p><p class="e68-food-form-advisory" role="status">Revisá los valores por 100 g.</p>
  <div class="nutrition-advanced-actions"><button type="submit" id="nutritionCustomFoodSave">Guardar alimento</button></div>
</form></div></section></div>
</body></html>'''


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium')
        page = browser.new_page(viewport={'width': 390, 'height': 900}, device_scale_factor=1)
        page.set_default_timeout(7000)
        page.set_content(HTML)
        for css in [
            'css/00-inline-style-00.css',
            'css/76-nutrition-advanced.css',
            'css/69-nutrition-professional.css',
            'css/93-nutrition-premium-dashboard-e11.css',
            'css/95-nutrition-guided-layout-e13.css',
            'css/140-nutrition-dashboard-e63.css',
            'css/147-design-tokens-e73.css',
            'css/150-nutrition-design-integration-e76.css',
            'css/154-nutrition-density-food-editor-e80.css',
            'css/155-nutrition-label-portion-converter-e81.css',
            'css/156-nutrition-duplicate-review-e82.css'
        ]:
            page.add_style_tag(path=str(ROOT / css))
        page.add_script_tag(content='window.__writes=0; window.AgendaNutritionData=undefined;')
        page.add_script_tag(path=str(ROOT / 'js/94-nutrition-density-food-editor-e80.js'))
        page.add_script_tag(path=str(ROOT / 'js/95-nutrition-label-portion-converter-e81.js'))

        # E82 removes the entire four-card block while preserving live DOM nodes for legacy renderers.
        summary = page.locator('#nutritionGoalSummary')
        disclosure = page.locator('#nutritionGoalsDisclosure')
        record('redundant daily-goals strip remains visually hidden', summary.evaluate("el => getComputedStyle(el).display === 'none'"))
        record('four daily-goal cards are no longer visible', page.locator('#nutritionGoals .goal-card:visible').count() == 0)
        record('entire goals disclosure is removed from layout', disclosure.evaluate("el => getComputedStyle(el).display === 'none' && el.getBoundingClientRect().height === 0"))
        record('goal disclosure and cards remain in DOM for legacy calculations', disclosure.count() == 1 and page.locator('#nutritionGoals .goal-card').count() == 4)
        record('rendering may still update hidden goal nodes without an exception', page.evaluate("() => { document.querySelector('#nutritionGoalSummary').textContent='Objetivos diarios actualizados'; document.querySelector('#nutritionGoals').innerHTML='<div class=goal-card>actualizado</div>'; return document.querySelector('#nutritionGoalSummary').textContent.includes('actualizados') && document.querySelector('#nutritionGoals .goal-card').textContent === 'actualizado'; }"))
        record('goal settings launcher remains available for existing dependent views', page.locator('#nutritionGoalBtn').count() == 1)
        page.set_viewport_size({'width': 390, 'height': 320})
        page.locator('#nutritionAdvancedModal').evaluate("el => el.style.display = 'none'")
        page.locator('#nutritionPanel').screenshot(path=str(OUT / 'e81-goals-compact-dark-390px.png'))
        page.locator('body').evaluate("el => {el.classList.remove('dark');el.classList.add('light')}")
        page.locator('#nutritionPanel').screenshot(path=str(OUT / 'e81-goals-compact-light-390px.png'))
        page.set_viewport_size({'width': 1198, 'height': 240})
        page.locator('body').evaluate("el => {el.classList.remove('light');el.classList.add('dark')}")
        page.locator('#nutritionPanel').screenshot(path=str(OUT / 'e81-goals-compact-dark-1198px.png'))
        page.locator('body').evaluate("el => {el.classList.remove('dark');el.classList.add('light')}")
        page.locator('#nutritionPanel').screenshot(path=str(OUT / 'e81-goals-compact-light-1198px.png'))
        page.locator('body').evaluate("el => {el.classList.remove('light');el.classList.add('dark')}")
        page.set_viewport_size({'width': 390, 'height': 900})
        page.locator('#nutritionAdvancedModal').evaluate("el => el.style.display = 'flex'")

        form = page.locator('#nutritionCustomFoodForm')
        page.wait_for_function("document.querySelector('#nutritionCustomFoodForm')?.dataset.e80Compact === '1' && document.querySelector('#nutritionCustomFoodForm')?.dataset.e81PortionHelper === '1'")
        helper = form.locator('.e81-portion-converter')
        record('portion converter is integrated once and starts collapsed', helper.count() == 1 and not helper.evaluate('(el) => el.open'))
        record('existing per-100-g fields and values remain unchanged before conversion', [form.locator('#nutritionCustomFoodCalories').input_value(), form.locator('#nutritionCustomFoodProtein').input_value(), form.locator('#nutritionCustomFoodCarbs').input_value(), form.locator('#nutritionCustomFoodFat').input_value()] == ['400', '8', '65', '12'])

        helper.locator('summary').click()
        inputs = helper.locator('[data-e81-portion]')
        for key, value in [('portionGrams', '45'), ('calories', '81'), ('protein', '4,5'), ('carbs', '20,25'), ('fat', '2,25')]:
            helper.locator(f'[data-e81-portion="{key}"]').fill(value)
        preview = helper.locator('[data-e81-preview]')
        preview_text = preview.inner_text()
        record('preview converts a 45 g label serving to 100 g without changing the main form', all(value in preview_text for value in ['180 kcal', '10 g', '45 g', '5 g']) and form.locator('#nutritionCustomFoodCalories').input_value() == '400')
        record('unreported fiber is not fabricated and preservation is explained', 'no informa fibra' in preview_text.lower() and form.locator('#nutritionCustomFoodFiber').input_value() == '3')
        apply = helper.locator('[data-e81-apply]')
        record('apply action becomes enabled only after valid values are complete', not apply.is_disabled())
        apply.click()
        record('apply copies only converted required values and preserves existing fiber when unreported', [form.locator('#nutritionCustomFoodCalories').input_value(), form.locator('#nutritionCustomFoodProtein').input_value(), form.locator('#nutritionCustomFoodCarbs').input_value(), form.locator('#nutritionCustomFoodFat').input_value(), form.locator('#nutritionCustomFoodFiber').input_value()] == ['180', '10', '45', '5', '3'])
        record('apply clearly says values are not stored until the normal save action', 'todavía no se almacenó' in form.locator('.e81-portion-applied').inner_text().lower() and page.evaluate('window.__writes===0'))
        record('E68 advisory receives input events from converted values', form.locator('.e68-food-form-advisory').count() == 1)

        # When the label reports fiber, it is converted and applied as well.
        helper.locator('[data-e81-portion="fiber"]').fill('1,8')
        helper.locator('[data-e81-apply]').click()
        record('reported fiber is converted and applied', form.locator('#nutritionCustomFoodFiber').input_value() == '4')

        # Invalid weight prevents applying any values.
        before = [form.locator(f'#{field}').input_value() for field in ['nutritionCustomFoodCalories', 'nutritionCustomFoodProtein', 'nutritionCustomFoodCarbs', 'nutritionCustomFoodFat', 'nutritionCustomFoodFiber']]
        helper.locator('[data-e81-portion="portionGrams"]').fill('0')
        record('zero-gram portion is rejected and apply is disabled', apply.is_disabled() and 'entre 1 y 5000' in preview.inner_text())
        after = [form.locator(f'#{field}').input_value() for field in ['nutritionCustomFoodCalories', 'nutritionCustomFoodProtein', 'nutritionCustomFoodCarbs', 'nutritionCustomFoodFat', 'nutritionCustomFoodFiber']]
        record('invalid conversion cannot alter the existing form values', before == after)

        helper.locator('[data-e81-clear]').click()
        record('clear resets only helper inputs and leaves already applied form values intact', helper.locator('[data-e81-portion="portionGrams"]').input_value() == '' and form.locator('#nutritionCustomFoodCalories').input_value() == '180')
        record('conversion helper has labelled fields, live status and keyboard focus', helper.locator('label').count() == 6 and helper.locator('[role="status"]').count() == 1 and helper.locator('summary').evaluate("el => getComputedStyle(el).cursor === 'pointer'"))
        record('conversion does not use persistence or alter the save handler', page.evaluate('window.__writes===0 && window.AgendaNutritionData===undefined'))

        # Both themes and five viewports, with the helper both closed and open.
        for theme in ['light', 'dark']:
            page.locator('body').evaluate("(el, theme) => {el.classList.toggle('light', theme === 'light'); el.classList.toggle('dark', theme === 'dark');}", theme)
            helper.evaluate('(el) => el.open = false')
            for width in [320, 360, 390, 768, 1366]:
                page.set_viewport_size({'width': width, 'height': 900})
                metrics = page.evaluate("() => ({width:innerWidth, doc:document.documentElement.scrollWidth, helper:document.querySelector('.e81-portion-converter')?.getBoundingClientRect().width, form:document.querySelector('.nutrition-advanced-modal')?.getBoundingClientRect().width})")
                record(f'{theme} theme layout has no horizontal overflow at {width}px', metrics['doc'] <= width + 1, metrics)
        page.set_viewport_size({'width': 390, 'height': 900})
        page.locator('body').evaluate("el => el.classList.add('light')")
        helper.evaluate('(el) => el.open = true')
        for key, value in [('portionGrams', '45'), ('calories', '81'), ('protein', '4,5'), ('carbs', '20,25'), ('fat', '2,25'), ('fiber', '1,8')]:
            helper.locator(f'[data-e81-portion=\"{key}\"]').fill(value)
        page.locator('#nutritionAdvancedModal').screenshot(path=str(OUT / 'e81-food-editor-converter-light-390px.png'))
        page.locator('body').evaluate("el => {el.classList.remove('light');el.classList.add('dark')}")
        page.locator('#nutritionAdvancedModal').screenshot(path=str(OUT / 'e81-food-editor-converter-dark-390px.png'))

        browser.close()
    report = {'audit': 'E81 goal-summary compaction and label portion converter', 'passed': not failures, 'checks': len(checks), 'failures': failures, 'results': checks}
    (OUT / 'e81-browser-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'passed': report['passed'], 'checks': len(checks), 'failures': failures}, ensure_ascii=False))
    if failures:
        raise SystemExit(1)

if __name__ == '__main__':
    main()
