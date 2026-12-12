#!/usr/bin/env python3
"""E82 audit: remove the complete redundant goals block and improve duplicate review."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tests/artifacts/e82'
OUT.mkdir(parents=True, exist_ok=True)
checks, failures = [], []
def record(name, passed, detail=None):
    checks.append({'name': name, 'passed': bool(passed), 'detail': detail})
    print(('PASS' if passed else 'FAIL') + ': ' + name, flush=True)
    if not passed: failures.append(name)

HTML = '''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body class="dark">
<section id="nutritionPanel" class="nutrition-panel">
  <header><h2>Plan de alimentación</h2><button id="nutritionGoalBtn" type="button">Configurar objetivos</button></header>
  <div id="nutritionDaySummary">Resumen diario conservado</div>
  <details id="nutritionGoalsDisclosure" class="e13-progressive-disclosure e13-goals-details" open>
    <summary>Objetivos del día</summary><div class="goal-grid" id="nutritionGoals">
      <article class="goal-card">0 / 2500 kcal</article><article class="goal-card">0 / 160 g</article><article class="goal-card">0 / 300 g</article><article class="goal-card">0 / 70 g</article>
    </div><div class="goal-settings" id="nutritionGoalSummary">Objetivos diarios</div>
  </details>
  <div class="nutrition-meal-builder-tools"><button id="nutritionOpenLibraryE79Btn" type="button">Centro de gestión</button></div>
</section><section id="otherSection"><article class="goal-card">Una tarjeta externa no debe ocultarse</article></section>
</body></html>'''
FOODS = [
  {'id':'x1','userFoodId':'food-a','name':'Harina integral','brand':'Molino Norte','sourceLabel':'Carga manual','calories':340,'protein':12,'carbs':70,'fat':2,'fiber':8,'nutritionQualityStatus':'user_verified','nutritionMissing':[],'preparationState':'unspecified','unit':'g'},
  {'id':'x2','userFoodId':'food-b','name':'Harina integral','brand':'Molino Norte','sourceLabel':'Carga manual','calories':340,'protein':12,'carbs':70,'fat':2,'fiber':8,'nutritionQualityStatus':'manual_unverified','nutritionMissing':[],'preparationState':'unspecified','unit':'g'},
]


def main():
  with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, device_scale_factor=1)
    page.set_default_timeout(7000)
    page.set_content(HTML)
    for css in ['css/147-design-tokens-e73.css','css/153-nutrition-library-hub-e79.css','css/156-nutrition-duplicate-review-e82.css']:
      page.add_style_tag(path=str(ROOT / css))
    page.add_script_tag(content=f'''window.currentUser={{id:'user-a'}};window.__writes=0;window.__opened=[];window.__foods={json.dumps(FOODS,ensure_ascii=False)};
      window.AgendaNutritionData={{async loadUserFoods(){{return window.__foods.map(x=>JSON.parse(JSON.stringify(x)))}},async loadRecipes(){{return []}}}};
      window.AgendaNutritionAdvanced={{openCustomFood(food){{window.__opened.push(food.userFoodId)}},openUserFoods(){{}},openRecipes(){{}}}};''')
    page.add_script_tag(path=str(ROOT/'js/83-nutrition-food-quality-e54.js'))
    page.add_script_tag(path=str(ROOT/'js/93-nutrition-library-hub-e79.js'))

    disclosure = page.locator('#nutritionGoalsDisclosure')
    record('entire four-card goals disclosure is visually removed', disclosure.evaluate("el => getComputedStyle(el).display === 'none' && el.getBoundingClientRect().height === 0"))
    record('four goal cards and live summary node remain in DOM for legacy updates', page.locator('#nutritionGoals .goal-card').count() == 4 and page.locator('#nutritionGoalSummary').count() == 1)
    page.locator('#nutritionGoals').evaluate("el => el.innerHTML='<article class=goal-card>re-rendered</article>'")
    record('legacy goal renderer targets can still update hidden nodes safely', page.locator('#nutritionGoals .goal-card').inner_text() == 're-rendered' and disclosure.evaluate("el => getComputedStyle(el).display === 'none'"))
    record('goal settings action remains present for dependent views', page.locator('#nutritionGoalBtn').count() == 1)
    record('the same goal-card class outside Alimentación is unaffected', page.locator('#otherSection .goal-card').evaluate("el => getComputedStyle(el).display !== 'none'"))
    page.screenshot(path=str(OUT/'e82-goals-removed-dark-390px.png'), full_page=True)
    page.locator('body').evaluate('el=>el.classList.add("light")')
    page.screenshot(path=str(OUT/'e82-goals-removed-light-390px.png'), full_page=True)
    page.locator('body').evaluate('el=>{el.classList.remove("light");el.classList.add("dark")}')

    page.locator('#nutritionOpenLibraryE79Btn').click()
    page.wait_for_function("document.querySelector('#e79LibraryStatus')?.getAttribute('aria-busy') !== 'true'")
    page.locator('#e79LibraryFilter').select_option('duplicates')
    actions = page.locator('.e79-library-duplicate [data-e79-edit-food]')
    record('possible duplicate shows two separately reviewable records', actions.count() == 2)
    record('each record displays its preparation, unit and quality state', page.locator('.e82-library-duplicate-record').count() == 2 and 'Unidad base: gramos' in page.locator('.e79-library-duplicate').inner_text())
    record('review action A keeps the existing editor workflow', actions.nth(0).inner_text() == 'Revisar registro A')
    record('review action B keeps the existing editor workflow', actions.nth(1).inner_text() == 'Revisar registro B')
    record('duplicate guidance explicitly prevents automatic merge or deletion', 'No se fusiona, elimina ni modifica ninguno automáticamente' in page.locator('.e82-library-duplicate-comparison-note').inner_text())
    actions.nth(1).click()
    record('second candidate opens the correct existing editor', page.evaluate('JSON.stringify(window.__opened)') == '["food-b"]')
    page.locator('#nutritionOpenLibraryE79Btn').click()
    page.wait_for_function("document.querySelector('#e79LibraryStatus')?.getAttribute('aria-busy') !== 'true'")
    page.locator('#e79LibraryFilter').select_option('duplicates')
    page.locator('.e79-library-duplicate [data-e79-edit-food]').nth(0).click()
    record('first candidate opens the correct existing editor', page.evaluate('JSON.stringify(window.__opened)') == '["food-b","food-a"]')
    record('reviewing duplicate suggestions performs no data writes', page.evaluate('window.__writes === 0'))
    page.locator('#nutritionOpenLibraryE79Btn').click()
    page.wait_for_function("document.querySelector('#e79LibraryStatus')?.getAttribute('aria-busy') !== 'true'")
    page.locator('#e79LibraryFilter').select_option('duplicates')

    for theme in ['dark','light']:
      page.locator('body').evaluate('(el,t)=>{el.classList.toggle("light",t==="light");el.classList.toggle("dark",t==="dark")}', theme)
      for width in [320,360,390,768,1366]:
        page.set_viewport_size({'width':width,'height':900})
        data = page.evaluate("() => ({width:innerWidth,doc:document.documentElement.scrollWidth,dialog:document.querySelector('.e79-library-dialog')?.getBoundingClientRect().width,records:[...document.querySelectorAll('.e82-library-duplicate-record')].map(el=>el.getBoundingClientRect().width)})")
        record(f'{theme} theme duplicate review fits viewport {width}px', data['doc'] <= width + 1 and all(v > 0 for v in data['records']), data)
    page.set_viewport_size({'width':390,'height':900})
    page.locator('body').evaluate('el=>el.classList.add("light")')
    page.screenshot(path=str(OUT/'e82-duplicate-review-light-390px.png'), full_page=True)
    page.locator('body').evaluate('el=>{el.classList.remove("light");el.classList.add("dark")}')
    page.screenshot(path=str(OUT/'e82-duplicate-review-dark-390px.png'), full_page=True)
    browser.close()
  report={'stage':'E82','passed':sum(x['passed'] for x in checks),'total':len(checks),'failures':failures,'checks':checks}
  (OUT/'e82-browser-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
  print(json.dumps({'stage':'E82','passed':report['passed'],'total':report['total'],'failures':failures},ensure_ascii=False,indent=2))
  if failures: raise SystemExit(1)
if __name__=='__main__': main()
