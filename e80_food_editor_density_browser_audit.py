#!/usr/bin/env python3
"""E80 browser audit: compact library cards and progressive disclosure in custom-food editor."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tests/artifacts/e80'
OUT.mkdir(parents=True, exist_ok=True)
checks, failures = [], []

def record(name, passed, detail=None):
    checks.append({'name': name, 'passed': bool(passed), 'detail': detail})
    print(('PASS' if passed else 'FAIL') + ': ' + name, flush=True)
    if not passed:
        failures.append(name)

HTML = '''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font-family:Arial,Helvetica,sans-serif">
<section id="nutritionPanel"><div class="nutrition-meal-builder-tools"><button id="nutritionOpenLibraryE79Btn" type="button">Centro de gestión</button></div></section>
</body></html>'''
FOODS = [
 {'id':'external-1','userFoodId':'food-1','name':'Harina integral','brand':'Molino Norte','sourceLabel':'Carga manual','calories':340,'protein':12,'carbs':70,'fat':2,'fiber':8,'nutritionQualityStatus':'user_verified','nutritionMissing':[],'preparationState':'unspecified','unit':'g','ingredients':'Trigo integral','updated_at':'2026-12-09T12:00:00Z'},
 {'id':'external-2','userFoodId':'food-2','name':'Harina integral','brand':'Molino Norte','sourceLabel':'Carga manual','calories':340,'protein':12,'carbs':70,'fat':2,'fiber':8,'nutritionQualityStatus':'legacy_unverified','nutritionMissing':[],'preparationState':'unspecified','unit':'g','ingredients':'Trigo integral','updated_at':'2026-12-08T12:00:00Z'},
 {'id':'external-3','userFoodId':'food-3','name':'Yogur natural','brand':'Marca A','sourceLabel':'Catálogo externo','calories':62,'protein':3.5,'carbs':5,'fat':3.2,'fiber':0,'nutritionQualityStatus':'source_complete','nutritionMissing':[],'preparationState':'unspecified','unit':'g','updated_at':'2026-12-07T12:00:00Z'},
]
RECIPES = [{'id':'recipe-1','name':'Yogur con fruta','servings':1,'ingredients':[{'name':'Yogur natural','quantity':150}],'instructions':['Mezclar'],'updated_at':'2026-12-08T10:00:00Z'}]

FORM = '''<div id="nutritionAdvancedModal" class="nutrition-advanced-overlay"><section class="nutrition-advanced-modal" role="dialog" aria-modal="true"><header class="nutrition-advanced-head"><h3>Editar alimento propio</h3></header><div class="nutrition-advanced-body"><form id="nutritionCustomFoodForm" class="nutrition-advanced-form" data-e68-editing="1">
<div class="field"><label for="nutritionCustomFoodName">Nombre *</label><input class="input" id="nutritionCustomFoodName" value="Yogur casero" required></div>
<div class="field"><label for="nutritionCustomFoodBrand">Marca</label><input class="input" id="nutritionCustomFoodBrand" value="Marca local"></div>
<div class="nutrition-advanced-grid">
<div class="field"><label for="nutritionCustomFoodCalories">Calorías / 100 g *</label><input class="input" id="nutritionCustomFoodCalories" value="62" required></div>
<div class="field"><label for="nutritionCustomFoodProtein">Proteínas *</label><input class="input" id="nutritionCustomFoodProtein" value="3.5" required></div>
<div class="field"><label for="nutritionCustomFoodCarbs">Carbohidratos *</label><input class="input" id="nutritionCustomFoodCarbs" value="5" required></div>
<div class="field"><label for="nutritionCustomFoodFat">Grasas *</label><input class="input" id="nutritionCustomFoodFat" value="3.2" required></div>
<div class="field"><label for="nutritionCustomFoodFiber">Fibra</label><input class="input" id="nutritionCustomFoodFiber" value="0"></div>
<div class="field"><label for="nutritionCustomFoodServing">Porción habitual</label><input class="input" id="nutritionCustomFoodServing" value="150"></div>
<div class="field"><label for="nutritionCustomFoodPrep">Preparación</label><select id="nutritionCustomFoodPrep"><option value="unspecified">No especificado</option><option value="raw">Crudo</option><option value="cooked" selected>Cocido</option><option value="prepared">Preparado</option></select></div>
<div class="field"><label for="nutritionCustomFoodCategory">Categoría</label><input class="input" id="nutritionCustomFoodCategory" value="Lácteos"></div>
<div class="field"><label for="nutritionCustomFoodDensity">Densidad</label><input class="input" id="nutritionCustomFoodDensity" value="1.03"></div>
<div class="field"><label for="nutritionCustomFoodUnitWeight">Peso por unidad</label><input class="input" id="nutritionCustomFoodUnitWeight" value=""></div>
<div class="field"><label for="nutritionCustomFoodPortionWeight">Peso por porción</label><input class="input" id="nutritionCustomFoodPortionWeight" value="150"></div>
</div>
<div class="field"><label for="nutritionCustomFoodIngredients">Ingredientes</label><textarea class="input" id="nutritionCustomFoodIngredients">Leche y fermentos</textarea></div>
<p class="nutrition-advanced-note">Valores nutricionales por 100 g.</p><div class="nutrition-advanced-status" id="nutritionCustomFoodStatus"></div>
<div class="nutrition-advanced-actions"><button type="button" class="nutrition-advanced-secondary" data-advanced-close>Cancelar</button><button type="submit" class="nutrition-advanced-primary" id="nutritionCustomFoodSave">Guardar cambios</button></div>
</form></div></section></div>'''


def main():
  with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium')
    page = browser.new_page(viewport={'width':390,'height':900}, device_scale_factor=1)
    page.set_default_timeout(7000)
    page.on('pageerror', lambda error: print('PAGEERROR:', error, flush=True))
    page.set_content(HTML)
    page.add_style_tag(path=str(ROOT/'css/76-nutrition-advanced.css'))
    page.add_style_tag(path=str(ROOT/'css/145-nutrition-catalog-quality-details-e68.css'))
    page.add_style_tag(path=str(ROOT/'css/101-nutrition-visual-consistency-e19.css'))
    page.add_style_tag(path=str(ROOT/'css/147-design-tokens-e73.css'))
    page.add_style_tag(path=str(ROOT/'css/150-nutrition-design-integration-e76.css'))
    page.add_style_tag(path=str(ROOT/'css/153-nutrition-library-hub-e79.css'))
    page.add_style_tag(path=str(ROOT/'css/154-nutrition-density-food-editor-e80.css'))
    page.add_script_tag(content=f'''window.currentUser={{id:'user-a'}}; window.__writes=0; window.__foods={json.dumps(FOODS,ensure_ascii=False)}; window.__recipes={json.dumps(RECIPES,ensure_ascii=False)};
    window.AgendaNutritionData={{async loadUserFoods(){{return window.__foods}},async loadRecipes(){{return window.__recipes}},async saveUserFood(){{window.__writes++}},async deleteUserFood(){{window.__writes++}}}};
    window.AgendaNutritionAdvanced={{openUserFoods(){{}},openRecipes(){{}},openCustomFood(){{window.__editorOpened=(window.__editorOpened||0)+1}}}};''')
    page.add_script_tag(path=str(ROOT/'js/83-nutrition-food-quality-e54.js'))
    page.add_script_tag(path=str(ROOT/'js/93-nutrition-library-hub-e79.js'))
    page.add_script_tag(path=str(ROOT/'js/89-nutrition-catalog-quality-details-e68.js'))
    page.add_script_tag(path=str(ROOT/'js/94-nutrition-density-food-editor-e80.js'))
    page.locator('#nutritionOpenLibraryE79Btn').click()
    page.wait_for_selector('#e79NutritionLibraryOverlay')
    page.wait_for_function("document.querySelector('#e79LibraryStatus')?.getAttribute('aria-busy')==='false'")
    page.wait_for_function("document.querySelectorAll('.e79-library-food-card[data-e80-compact=\"1\"]').length===3")
    record('food and recipe cards progressively collapse secondary metadata', page.locator('.e80-library-details').count() >= 4)
    record('food names, quality states and nutrients remain visible in compact cards', page.locator('.e79-library-food-card h3').count() == 3 and page.locator('.e79-library-quality').count() == 3 and page.locator('.e79-library-nutrients').count() == 3)
    record('secondary origin/ingredient/recipe details open on demand', page.locator('.e80-library-details').first.locator('summary').inner_text().lower().find('origen') >= 0)
    page.locator('.e80-library-details').first.locator('summary').click()
    record('details disclosure exposes the original metadata nodes', page.locator('.e80-library-details').first.locator('.e79-library-card-meta').count() == 1)
    page.locator('.e80-library-details').first.locator('summary').click()
    page.evaluate('(markup) => { const host=document.createElement("div"); host.innerHTML=markup; document.body.appendChild(host); window.__formHost=host; }', FORM)
    page.wait_for_function("document.querySelector('#nutritionCustomFoodForm')?.dataset.e80Compact==='1'")
    form = page.locator('#nutritionCustomFoodForm')
    details = form.locator('.e80-food-extra')
    record('core fields remain visible and required after editor compaction', form.locator('.e80-food-core-grid .field').count() == 5 and form.locator('#nutritionCustomFoodCalories').get_attribute('required') is not None)
    record('optional metadata fields move together into a collapsed/expanded section', details.locator('.e80-food-extra-grid .field').count() == 6 and details.locator('#nutritionCustomFoodIngredients').count() == 1)
    record('existing optional values auto-expand when editing a food', details.evaluate('(node) => node.open') is True)
    record('field values and original IDs are preserved after DOM reorganization', form.locator('#nutritionCustomFoodServing').input_value() == '150' and form.locator('#nutritionCustomFoodPrep').input_value() == 'cooked' and form.locator('#nutritionCustomFoodIngredients').input_value() == 'Leche y fermentos')
    record('editing reorganization keeps optional values in the form and does not write data', page.evaluate('window.__writes===0'))
    advisory = form.locator('.e68-food-form-advisory')
    record('existing nutrition quality advisory remains attached after compaction', advisory.count() == 1 and advisory.get_attribute('data-state') == 'ok')
    page.locator('#nutritionCustomFoodCarbs').fill('100')
    page.locator('#nutritionCustomFoodCarbs').dispatch_event('input')
    record('nutrition quality advisory still reacts to edited macro values', advisory.get_attribute('data-state') == 'warning')
    page.locator('#nutritionCustomFoodCarbs').fill('5')
    page.locator('#nutritionCustomFoodCarbs').dispatch_event('input')
    # Responsive checks for the library while it is the topmost dialog.
    page.evaluate("document.body.classList.add('light')")
    for width in [320,360,390,768,1366]:
      page.set_viewport_size({'width':width,'height':900})
      info=page.evaluate("() => ({width:innerWidth,doc:document.documentElement.scrollWidth,lib:document.querySelector('.e79-library-dialog')?.getBoundingClientRect().width})")
      record(f'library light theme fits {width}px without horizontal overflow', info['doc'] <= width+1, info)
    page.set_viewport_size({'width':390,'height':900})
    page.locator('#e79NutritionLibraryOverlay').screenshot(path=str(OUT/'e80-library-light-390px.png'))
    page.evaluate("document.body.classList.remove('light')")
    for width in [320,360,390,768,1366]:
      page.set_viewport_size({'width':width,'height':900})
      info=page.evaluate("() => ({width:innerWidth,doc:document.documentElement.scrollWidth})")
      record(f'library dark theme fits {width}px without horizontal overflow', info['doc'] <= width+1, info)
    page.set_viewport_size({'width':390,'height':900})
    page.locator('#e79NutritionLibraryOverlay').screenshot(path=str(OUT/'e80-library-dark-390px.png'))
    page.keyboard.press('Escape')
    record('library dialog closes cleanly before testing the existing editor', page.locator('#e79NutritionLibraryOverlay').count() == 0)
    # Capture the existing-food editing state with populated optional fields visible.
    page.evaluate("document.body.classList.add('light')")
    page.set_viewport_size({'width':390,'height':900})
    page.locator('#nutritionAdvancedModal').screenshot(path=str(OUT/'e80-editor-existing-light-390px.png'))
    page.evaluate("document.body.classList.remove('light')")
    page.locator('#nutritionAdvancedModal').screenshot(path=str(OUT/'e80-editor-existing-dark-390px.png'))
    # A new record with default optional metadata must start collapsed.
    # A new record with default optional metadata must start collapsed.
    page.evaluate("""(markup) => {
      const host = window.__formHost;
      host.innerHTML = markup;
      const next = host.querySelector('#nutritionCustomFoodForm');
      next.removeAttribute('data-e68-editing');
      next.querySelector('#nutritionCustomFoodServing').value = '100';
      next.querySelector('#nutritionCustomFoodPrep').value = 'unspecified';
      next.querySelector('#nutritionCustomFoodCategory').value = 'Personalizado';
      next.querySelector('#nutritionCustomFoodDensity').value = '';
      next.querySelector('#nutritionCustomFoodUnitWeight').value = '';
      next.querySelector('#nutritionCustomFoodPortionWeight').value = '';
      next.querySelector('#nutritionCustomFoodIngredients').value = '';
    }""", FORM)
    page.wait_for_function("document.querySelector('#nutritionCustomFoodForm')?.dataset.e80Compact==='1'")
    create_form = page.locator('#nutritionCustomFoodForm')
    record('new-food form starts with optional data collapsed', create_form.locator('.e80-food-extra').evaluate('(node) => node.open') is False)
    record('new-food form keeps all nutritional core fields visible', create_form.locator('.e80-food-core-grid .field').count() == 5)
    # The editor now shows the new-food state; check both themes and all target widths.
    page.evaluate("document.body.classList.add('light')")
    for width in [320,360,390,768,1366]:
      page.set_viewport_size({'width':width,'height':900})
      info=page.evaluate("() => ({width:innerWidth,doc:document.documentElement.scrollWidth,form:document.querySelector('.nutrition-advanced-modal')?.getBoundingClientRect().width})")
      record(f'new-food editor light theme fits {width}px without horizontal overflow', info['doc'] <= width+1, info)
    page.set_viewport_size({'width':390,'height':900})
    page.locator('#nutritionAdvancedModal').screenshot(path=str(OUT/'e80-editor-new-light-390px.png'))
    page.evaluate("document.body.classList.remove('light')")
    for width in [320,360,390,768,1366]:
      page.set_viewport_size({'width':width,'height':900})
      info=page.evaluate("() => ({width:innerWidth,doc:document.documentElement.scrollWidth})")
      record(f'new-food editor dark theme fits {width}px without horizontal overflow', info['doc'] <= width+1, info)
    page.set_viewport_size({'width':390,'height':900})
    page.locator('#nutritionAdvancedModal').screenshot(path=str(OUT/'e80-editor-new-dark-390px.png'))
    # contrast sanity and usable touch targets
    button_size = page.locator('#nutritionCustomFoodSave').evaluate('(el) => ({h:el.getBoundingClientRect().height,w:el.getBoundingClientRect().width})')
    record('save action retains a minimum 40px touch target', button_size['h'] >= 40 and button_size['w'] >= 80, button_size)
    record('E80 observer does not create duplicate disclosure sections', form.locator('.e80-food-extra').count() == 1 and page.locator('.e79-library-food-card').count() == 0)
    browser.close()
  report={'audit':'E80 library density and custom food editor','passed':not failures,'checks':len(checks),'failures':failures,'results':checks}
  (OUT/'e80-browser-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
  print(json.dumps({'passed':report['passed'],'checks':report['checks'],'failures':failures,'report':str(OUT/'e80-browser-audit.json')},ensure_ascii=False))
  if failures: raise SystemExit(1)

if __name__=='__main__': main()
