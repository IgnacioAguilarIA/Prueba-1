from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
JS = ROOT / 'js' / '66-nutrition-pantry.js'
INDEX = ROOT / 'index.html'
ARTIFACTS = ROOT / 'tests' / 'artifacts' / 'e70'
ARTIFACTS.mkdir(parents=True, exist_ok=True)

HTML = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}body{font:16px/1.45 system-ui,sans-serif;margin:0;padding:20px}#nutritionPanel{max-width:760px;margin:auto}.nutrition-actions{display:flex;gap:8px;flex-wrap:wrap}.nutrition-week-modal-overlay{position:fixed;inset:0;background:#0008;display:grid;place-items:center;padding:12px;overflow:auto}.nutrition-week-modal{width:min(760px,100%);max-height:90vh;overflow:auto;background:#fff;color:#17202b;border-radius:16px;padding:16px}.nutrition-week-modal :focus-visible{outline:3px solid #2563eb;outline-offset:2px}.nutrition-week-close,.nutrition-pantry-tab,button{min-height:44px;padding:8px 12px}.nutrition-pantry-tabs{display:flex;gap:8px;flex-wrap:wrap}.nutrition-pantry-tab[aria-current="true"]{font-weight:700;background:#dbeafe}.nutrition-pantry-stats{display:flex;gap:8px}.nutrition-pantry-stat{padding:12px;border:1px solid #ddd}.nutrition-pantry-row{padding:12px;border-bottom:1px solid #ddd}.nutrition-pantry-row-actions{display:flex;gap:8px}.nutrition-week-status{padding:8px}
</style></head><body><main id="nutritionPanel"><div class="nutrition-actions"></div></main>
<script>
window.currentUser={id:'user-a'};
window.sb={auth:{onAuthStateChange(){}}};
class MockQuery{constructor(table){this.table=table;this.filters=[];}select(){return this}eq(k,v){this.filters.push([k,v]);return this}order(){return this}limit(){return this}then(resolve,reject){const data=this.table==='nutrition_pantry_items'?[]:[];return Promise.resolve({data,error:null}).then(resolve,reject)}}
window.ensureSupabase=async()=>({from(table){return new MockQuery(table)}});
window.AgendaNutritionWeeklyPlan={async getShoppingSource(){return {meals:[],items:[]}}};
window.AgendaNutritionPlanner={aggregateItems(rows){return Array.isArray(rows)?rows:[]}};
</script></body></html>'''

checks=[]
def check(name, passed, detail=''):
    checks.append({'name':name,'passed':bool(passed),'detail':detail})

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844})
    page.set_content(HTML, wait_until='load')
    page.add_script_tag(path=str(JS))
    page.wait_for_selector('#nutritionPantryBtn')
    page.locator('#nutritionPantryBtn').click()
    page.wait_for_selector('#nutritionPantryModal .nutrition-pantry-tab')
    page.wait_for_function("document.querySelector('#nutritionPantryModal .nutrition-week-status')?.textContent.includes('lotes activos')")
    check('Despensa abre con inventario y conserva el foco en el disparador del diálogo', page.locator('#nutritionPantryModal').count()==1 and page.evaluate("document.activeElement.closest('#nutritionPantryModal')!==null"))

    for tab in ['Faltantes de compras','Uso de comidas','Movimientos','Inventario']:
        target=page.locator('#nutritionPantryModal .nutrition-pantry-tab').filter(has_text=tab)
        target.click()
        page.wait_for_function("label=>{const b=[...document.querySelectorAll('#nutritionPantryModal .nutrition-pantry-tab')].find(x=>x.textContent.trim()===label);return !!b&&b.getAttribute('aria-current')==='true'}", arg=tab)
        state=page.evaluate("""() => ({active:document.querySelector('#nutritionPantryModal .nutrition-pantry-tab[aria-current="true"]')?.textContent.trim(), focused:document.activeElement?.textContent.trim(), focusedClass:document.activeElement?.className, inside:!!document.activeElement?.closest('.nutrition-pantry-tabs')})""")
        check(f'El foco vuelve a la pestaña activa después de cambiar a {tab}', state['active']==tab and state['focused']==tab and state['inside'], json.dumps(state,ensure_ascii=False))

    # Keyboard activation must also preserve focus after the clicked button is recreated.
    tabs=page.locator('#nutritionPantryModal .nutrition-pantry-tab')
    tabs.filter(has_text='Faltantes de compras').focus()
    page.keyboard.press('Enter')
    page.wait_for_function("document.activeElement?.textContent.trim()==='Faltantes de compras'")
    check('La activación con Enter conserva el foco después del redibujado', page.evaluate("document.activeElement?.textContent.trim()==='Faltantes de compras'"))

    page.screenshot(path=str(ARTIFACTS/'390px-pantry-keyboard-focus.png'), full_page=True)
    page.locator('#nutritionPantryModal .nutrition-week-close').click()
    check('Al cerrar la despensa el foco vuelve al botón que la abrió', page.evaluate("document.activeElement?.id==='nutritionPantryBtn'"))
    browser.close()

report={'stage':'E70 pantry keyboard focus','passed':sum(x['passed'] for x in checks),'total':len(checks),'failed':sum(not x['passed'] for x in checks),'checks':checks}
(ARTIFACTS/'pantry-keyboard-focus-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2))
if not all(x['passed'] for x in checks):
    raise SystemExit(1)
