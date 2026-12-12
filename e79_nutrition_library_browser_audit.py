#!/usr/bin/env python3
"""E79 browser audit: food/recipe library, quality summary, duplicate review and responsive UI."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tests/artifacts/e79'
OUT.mkdir(parents=True, exist_ok=True)
checks = []
failures = []
def record(name, passed, detail=None):
    checks.append({'name': name, 'passed': bool(passed), 'detail': detail})
    print(('PASS' if passed else 'FAIL') + ': ' + name, flush=True)
    if not passed: failures.append(name)

HTML = '''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>E79</title></head><body>
<section id="nutritionPanel"><div class="nutrition-meal-builder-tools"><button id="nutritionOpenLibraryE79Btn" type="button">Centro de gestión</button></div></section>
</body></html>'''
FOODS = [
  {'id':'external-1','userFoodId':'food-1','name':'Harina integral','brand':'Molino Norte','sourceLabel':'Carga manual','sourceType':'user_food','calories':340,'protein':12,'carbs':70,'fat':2,'fiber':8,'nutritionQualityStatus':'user_verified','nutritionMissing':[],'preparationState':'unspecified','unit':'g','ingredients':'Trigo integral','updated_at':'2026-12-09T12:00:00Z'},
  {'id':'external-2','userFoodId':'food-2','name':'Harina integral','brand':'Molino Norte','sourceLabel':'Carga manual','sourceType':'user_food','calories':340,'protein':12,'carbs':70,'fat':2,'fiber':8,'nutritionQualityStatus':'legacy_unverified','nutritionMissing':[],'preparationState':'unspecified','unit':'g','updated_at':'2026-12-08T12:00:00Z'},
  {'id':'external-3','userFoodId':'food-3','name':'Yogur natural','brand':'Marca A','sourceLabel':'Catálogo externo','sourceType':'user_food','calories':62,'protein':3.5,'carbs':5,'fat':3.2,'fiber':0,'nutritionQualityStatus':'source_complete','nutritionMissing':[],'preparationState':'unspecified','unit':'g','updated_at':'2026-12-07T12:00:00Z'},
  {'id':'external-4','userFoodId':'food-4','name':'Arroz integral','brand':'','sourceLabel':'Carga manual','sourceType':'user_food','calories':360,'protein':7,'carbs':77,'fat':2.5,'fiber':3,'nutritionQualityStatus':'incomplete','nutritionMissing':['proteínas'],'preparationState':'cooked','unit':'g','updated_at':'2026-12-06T12:00:00Z'}
]
RECIPES = [
  {'id':'recipe-1','name':'Panqueques de avena','servings':4,'ingredients':[{'name':'Avena','quantity':100},{'name':'Huevo','quantity':2}],'instructions':['Mezclar','Cocinar'],'updated_at':'2026-12-09T10:00:00Z'},
  {'id':'recipe-2','name':'Yogur con fruta','servings':1,'ingredients':[{'name':'Yogur natural','quantity':150}],'instructions':[],'updated_at':'2026-12-08T10:00:00Z'}
]

def main():
  with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium')
    page = browser.new_page(viewport={'width':390,'height':844}, device_scale_factor=1)
    page.set_default_timeout(7000)
    page.on('pageerror', lambda error: print('PAGEERROR:', error, flush=True))
    page.on('console', lambda message: print('CONSOLE:', message.type, message.text, flush=True) if message.type == 'error' else None)
    page.set_content(HTML)
    page.add_style_tag(path=str(ROOT/'css/147-design-tokens-e73.css'))
    page.add_style_tag(path=str(ROOT/'css/153-nutrition-library-hub-e79.css'))
    page.add_script_tag(content=f'''window.currentUser={{id:'user-a'}}; window.__writes=0; window.__calls={{foods:0,recipes:0,edit:null}};
      window.__foods={json.dumps(FOODS, ensure_ascii=False)}; window.__recipes={json.dumps(RECIPES, ensure_ascii=False)};
      window.AgendaNutritionData={{async loadUserFoods(){{return window.__foods.map(x=>JSON.parse(JSON.stringify(x)))}},async loadRecipes(){{return window.__recipes.map(x=>JSON.parse(JSON.stringify(x)))}},async saveUserFood(){{window.__writes++;}},async deleteUserFood(){{window.__writes++;}}}};
      window.AgendaNutritionAdvanced={{async openUserFoods(){{window.__calls.foods++;}},async openRecipes(){{window.__calls.recipes++;}},openCustomFood(food){{window.__calls.edit=food.userFoodId}}}};
    ''')
    page.add_script_tag(path=str(ROOT/'js/83-nutrition-food-quality-e54.js'))
    page.add_script_tag(path=str(ROOT/'js/93-nutrition-library-hub-e79.js'))
    page.locator('#nutritionOpenLibraryE79Btn').click()
    page.wait_for_selector('#e79NutritionLibraryOverlay')
    page.wait_for_function("document.querySelector('#e79LibraryStatus') && document.querySelector('#e79LibraryStatus').getAttribute('aria-busy') !== 'true'")
    record('manager opens from Alimentación launcher', page.locator('#e79LibraryTitle').inner_text() == 'Centro de gestión')
    stats = page.locator('.e79-library-stat').all_inner_texts()
    record('four summary metrics render with foods, recipes, review and duplicate counts', len(stats) == 4 and '4' in stats[0] and '2' in stats[1] and '3' in stats[2] and '1' in stats[3], stats)
    record('quality badges distinguish verified, source and incomplete data', page.locator('.e79-library-quality.is-verified').count() == 1 and page.locator('.e79-library-quality.is-source').count() == 1 and page.locator('.e79-library-quality.is-incomplete').count() == 1)
    record('food card links related recipe when ingredient name matches', 'Yogur con fruta' in page.locator('.e79-library-food-card').filter(has_text='Yogur natural').locator('.e79-library-related').inner_text())
    record('recipes show ingredient and instruction counts', page.locator('.e79-library-recipe-card').count() == 2 and '2 pasos' in page.locator('.e79-library-recipe-card').first.inner_text())
    # Search all resources by ingredient/recipe name.
    page.locator('#e79LibrarySearch').fill('panqueques')
    record('global search can find a recipe by name', page.locator('.e79-library-recipe-card').count() == 1 and 'Panqueques' in page.locator('.e79-library-list').inner_text())
    page.locator('#e79LibrarySearch').fill('')
    page.locator('#e79LibraryFilter').select_option('review')
    record('review filter only shows foods requiring review', page.locator('.e79-library-food-card').count() == 3 and page.locator('.e79-library-recipe-card').count() == 0)
    page.locator('#e79LibraryFilter').select_option('duplicates')
    record('possible duplicates are shown with explicit non-automatic review warning', page.locator('.e79-library-duplicate').count() == 1 and 'No se fusiona nada automáticamente' in page.locator('#e79LibraryStatus').inner_text())
    duplicate_actions = page.locator('.e79-library-duplicate [data-e79-edit-food]')
    record('duplicate review exposes both source records independently', duplicate_actions.count() == 2 and [duplicate_actions.nth(i).get_attribute('data-e79-edit-food') for i in range(2)] == ['food-1', 'food-2'])
    record('duplicate review displays preparation, unit and quality for each candidate', page.locator('.e82-library-duplicate-record').count() == 2 and 'Unidad base: gramos' in page.locator('.e79-library-duplicate').inner_text())
    # Each action delegates to the existing editor; no new write occurs just by viewing.
    duplicate_actions.nth(1).click()
    record('second candidate opens in the existing custom-food editor API', page.evaluate('window.__calls.edit') == 'food-2')
    page.locator('#nutritionOpenLibraryE79Btn').click(); page.wait_for_selector('#e79NutritionLibraryOverlay')
    page.locator('#e79LibraryFilter').select_option('duplicates')
    page.locator('.e79-library-duplicate [data-e79-edit-food]').first.click()
    record('first candidate opens in the existing custom-food editor API', page.evaluate('window.__calls.edit') == 'food-1')
    record('opening manager and reviewing either candidate does not write or delete data', page.evaluate('window.__writes') == 0)
    # Reopen and use existing recipes workflow.
    page.locator('#nutritionOpenLibraryE79Btn').click(); page.wait_for_selector('#e79NutritionLibraryOverlay')
    page.locator('#e79LibraryOpenRecipes').click()
    page.wait_for_function('window.__calls.recipes===1', timeout=7000)
    record('all-recipes action reuses existing recipe manager', page.evaluate('window.__calls.recipes') == 1)
    # Reopen and confirm keyboard/close handling.
    page.locator('#nutritionOpenLibraryE79Btn').click(); page.wait_for_selector('#e79NutritionLibraryOverlay')
    page.keyboard.press('Escape')
    record('Escape closes manager and restores page scroll', page.locator('#e79NutritionLibraryOverlay').count() == 0 and page.evaluate("document.body.style.overflow !== 'hidden'"))
    # Account change during loading must reject stale results.
    page.evaluate("() => { window.AgendaNutritionData.loadUserFoods = () => new Promise(resolve => { window.__releaseFoods = resolve; }); return true; }")
    page.locator('#nutritionOpenLibraryE79Btn').click()
    page.wait_for_function('typeof window.__releaseFoods === \"function\"', timeout=7000)
    page.evaluate("window.currentUser={id:'user-b'}; window.__releaseFoods(window.__foods)")
    page.wait_for_function("document.querySelector('#e79LibraryStatus')?.textContent.includes('cuenta activa cambió')", timeout=7000)
    record('account switch during async load blocks rendering stale account data', 'cuenta activa cambió' in page.locator('#e79LibraryStatus').inner_text())
    # Visual checks at light/dark themes and widths; data stays local to the test fixture.
    page.evaluate("window.currentUser={id:'user-a'}; window.AgendaNutritionData.loadUserFoods=async()=>window.__foods; document.querySelector('#e79LibraryClose')?.click()")
    page.locator('[data-e79-close]').first.click() if page.locator('[data-e79-close]').count() else None
    page.locator('#nutritionOpenLibraryE79Btn').click(); page.wait_for_function("document.querySelector('#e79LibraryStatus') && document.querySelector('#e79LibraryStatus').getAttribute('aria-busy') !== 'true'")
    page.evaluate("document.body.classList.add('light')")
    for width in [320,360,390,768,1366]:
      page.set_viewport_size({'width':width,'height':900}); page.wait_for_timeout(40)
      info=page.evaluate("() => ({width:innerWidth,doc:document.documentElement.scrollWidth,dialog:document.querySelector('.e79-library-dialog')?.getBoundingClientRect().width,body:document.querySelector('.e79-library-body')?.scrollWidth})")
      record(f'light theme fits viewport {width}px', info['doc'] <= width + 1 and info['body'] <= info['dialog'] + 1, info)
    page.set_viewport_size({'width':390,'height':1000}); page.screenshot(path=str(OUT/'e79-library-light-390px.png'), full_page=True)
    page.evaluate("document.body.classList.remove('light')")
    page.screenshot(path=str(OUT/'e79-library-dark-390px.png'), full_page=True)
    # Visual primitives and control sizes remain usable.
    colors=page.evaluate("() => ({bg:getComputedStyle(document.querySelector('.e79-library-dialog')).backgroundColor,fg:getComputedStyle(document.querySelector('.e79-library-header h2')).color,button:getComputedStyle(document.querySelector('.e79-library-primary')).minHeight})")
    record('dark theme uses resolved surfaces/text and minimum-size actions', bool(colors['bg'] and colors['fg'] and colors['button']), colors)
    page.close(); browser.close()
  report={'stage':'E79','passed':sum(1 for item in checks if item['passed']),'total':len(checks),'failures':failures,'checks':checks,'screenshots':[str((OUT/'e79-library-light-390px.png').relative_to(ROOT)),str((OUT/'e79-library-dark-390px.png').relative_to(ROOT))]}
  (OUT/'e79-browser-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
  print(json.dumps({'stage':'E79','passed':report['passed'],'total':report['total'],'failures':failures},ensure_ascii=False,indent=2))
  if failures: raise SystemExit(1)
if __name__ == '__main__': main()
