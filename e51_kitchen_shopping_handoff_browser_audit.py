from pathlib import Path
import ast
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
E48_AUDIT = ROOT / 'tests' / 'e48_kitchen_planner_browser_audit.py'
source = E48_AUDIT.read_text(encoding='utf-8')
tree = ast.parse(source)
HTML = None
for node in tree.body:
    if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == 'HTML' for t in node.targets):
        HTML = ast.literal_eval(node.value)
        break
if HTML is None:
    raise RuntimeError('No se pudo reutilizar el fixture aislado de E48.')

JS_FILES = [
    ROOT / 'js' / '78-nutrition-pantry-recipe-assistant-e46.js',
    ROOT / 'js' / '79-nutrition-expiry-recipe-helper-e47.js',
    ROOT / 'js' / '80-nutrition-kitchen-planner-e48.js',
]
CSS_FILES = [
    ROOT / 'css' / '83-nutrition-week-planner-shopping.css',
    ROOT / 'css' / '107-nutrition-shopping-workflow-e26.css',
    ROOT / 'css' / '108-nutrition-shopping-review-e27.css',
    ROOT / 'css' / '109-nutrition-shopping-recovery-e28.css',
    ROOT / 'css' / '127-nutrition-pantry-recipe-assistant-e46.css',
    ROOT / 'css' / '128-nutrition-expiry-recipe-helper-e47.css',
    ROOT / 'css' / '129-nutrition-kitchen-planner-e48.css',
    ROOT / 'css' / '130-nutrition-kitchen-portions-e49.css',
    ROOT / 'css' / '131-nutrition-kitchen-shopping-handoff-e51.css',
]
SHOPPING_JS = ROOT / 'js' / '62-nutrition-week-planner-shopping.js'

MOCK_SUPABASE = r'''() => {
  window.__shoppingRows = [];
  window.__shoppingWrites = [];
  window.ensureSupabase = async () => ({
    from(table) {
      if (table !== 'nutrition_shopping_items') throw new Error('Tabla inesperada: ' + table);
      let filters = [], operation = 'select', payload = [];
      const matches = row => filters.every(([key, value]) => String(row[key] ?? '') === String(value ?? ''));
      const query = {
        select() { return query; },
        eq(key, value) { filters.push([key, value]); return query; },
        order() { return query; },
        range(start, end) {
          return Promise.resolve({data: window.__shoppingRows.filter(matches).slice(start, end + 1).map(row => ({...row})), error: null});
        },
        insert(rows) { operation = 'insert'; payload = (Array.isArray(rows) ? rows : [rows]).map(row => ({...row})); return query; },
        then(resolve, reject) {
          if (operation !== 'insert') return Promise.resolve({data: [], error: null}).then(resolve, reject);
          const duplicate = payload.find(next => window.__shoppingRows.some(old =>
            String(old.user_id) === String(next.user_id) && String(old.week_start) === String(next.week_start) && String(old.item_key) === String(next.item_key)));
          if (duplicate) return Promise.resolve({data: null, error: {code: '23505', message: 'duplicate key'}}).then(resolve, reject);
          window.__shoppingWrites.push(payload.map(row => ({...row})));
          window.__shoppingRows.push(...payload.map((row, index) => ({id: 'inserted-' + (window.__shoppingRows.length + index + 1), ...row})));
          return Promise.resolve({data: payload.map((row, index) => ({id: 'inserted-' + index, ...row})), error: null}).then(resolve, reject);
        }
      };
      return query;
    }
  });
}'''

checks = []
def check(name, condition, detail=''):
    checks.append((name, bool(condition), detail))

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1)
    page.set_content(HTML)
    page.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__copiedText=text;}}})")
    for path in CSS_FILES[:-1]:
        page.add_style_tag(content=path.read_text(encoding='utf-8'))
    for path in JS_FILES:
        page.add_script_tag(content=path.read_text(encoding='utf-8'))
    page.evaluate("window.AgendaNutritionPantryRecipeAssistantE46.argentinaToday=()=> '2026-10-22'")
    page.locator('#e46RecipePantryToggle').click()
    page.wait_for_selector('#e48KitchenPlanner')
    page.locator('#e48KitchenDisclosure > summary').click()
    page.locator('#e48KitchenRefresh').click()
    page.wait_for_function("document.querySelector('#e48KitchenStatus')?.textContent.includes('Se cargaron 4 recetas')")
    page.locator('#e48KitchenRecipeList input[value="r1"]').check()
    page.locator('#e48KitchenRecipeList input[value="r4"]').check()
    page.locator('#e48KitchenCalculate').click()
    page.wait_for_function("document.querySelector('#e48KitchenResults') && !document.querySelector('#e48KitchenResults').hidden")

    page.evaluate(MOCK_SUPABASE)
    page.add_style_tag(content=CSS_FILES[-1].read_text(encoding='utf-8'))
    page.add_script_tag(content=SHOPPING_JS.read_text(encoding='utf-8'))
    week = page.evaluate("""() => {
      const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Cordoba',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
      const v = Object.fromEntries(parts.map(p=>[p.type,p.value]));
      const today = `${v.year}-${v.month}-${v.day}`;
      const week = window.AgendaNutritionPlanner.mondayIso(today);
      window.__testWeek = week;
      window.__shoppingRows.push(
        {id:'manual-oats',user_id:'user-a',week_start:week,item_key:'manual:oats',name:'Avena',brand:'',quantity:1.5,quantity_known:true,unit:'kg',preparation_state:'unspecified',category:'Almacén',source:'manual',source_meals:[],checked:true,active:true,updated_at:'stamp-v1'},
        {id:'archived-rice',user_id:'user-a',week_start:week,item_key:'generated:rice',name:'Arroz',brand:'',quantity:1,quantity_known:true,unit:'kg',preparation_state:'unspecified',category:'Almacén',source:'generated',source_meals:[],checked:false,active:false,updated_at:'stamp-archived'}
      );
      return week;
    }""")

    check('El botón E51 solo se habilita después de calcular un plan actual', page.locator('#e51KitchenShopping').is_enabled())
    before_count = page.evaluate('window.__shoppingRows.length')
    page.locator('#e51KitchenShopping').click()
    page.wait_for_selector('#nutritionShoppingModal')
    page.wait_for_function("document.querySelector('#nutritionShoppingModal .nutrition-week-status')?.textContent.includes('pendientes')")
    check('Abre la lista oficial con aviso de origen y sin modificar la lista al abrir', page.locator('#nutritionShoppingModal .nutrition-shopping-source-note-e51').is_visible() and 'Plan de cocina' in page.locator('#nutritionShoppingModal .nutrition-shopping-source-note-e51').inner_text() and page.evaluate('window.__shoppingWrites.length===0 && window.__shoppingRows.length===2'))

    generate = page.get_by_role('button', name='Preparar vista previa de recetas')
    generate.click()
    page.wait_for_function("document.querySelector('#nutritionShoppingModal .nutrition-shopping-review-e27') && !document.querySelector('#nutritionShoppingModal .nutrition-shopping-review-e27').hidden")
    review_text = page.locator('#nutritionShoppingModal .nutrition-shopping-review-e27').inner_text()
    check('La vista previa identifica productos que se agregarán y los que se conservarán', 'Leche' in review_text and 'Avena' in review_text and 'sin cambios' in review_text.lower())
    check('No se escribe nada antes de confirmar', page.evaluate('window.__shoppingWrites.length===0 && window.__shoppingRows.length===2'))
    page.get_by_role('button', name='Cancelar revisión').click()
    page.wait_for_function("document.querySelector('#nutritionShoppingModal .nutrition-shopping-review-e27')?.hidden===true")
    check('Cancelar la vista previa deja la lista sin cambios', page.evaluate('window.__shoppingWrites.length===0 && window.__shoppingRows.length===2'))

    # Re-open the preview; simulate another tab changing one row after review.
    generate.click()
    page.wait_for_function("document.querySelector('#nutritionShoppingModal .nutrition-shopping-review-e27') && !document.querySelector('#nutritionShoppingModal .nutrition-shopping-review-e27').hidden")
    page.evaluate("window.__shoppingRows.find(row=>row.id==='manual-oats').updated_at='stamp-v2'")
    page.locator('#nutritionShoppingModal .nutrition-shopping-review-actions-e27 button').first.click()
    page.wait_for_function("document.querySelector('#nutritionShoppingModal .nutrition-week-status')?.textContent.includes('cambiaron mientras revisabas')")
    check('Detecta cambios concurrentes y exige generar una vista previa nueva', page.evaluate('window.__shoppingWrites.length===0 && window.__shoppingRows.length===2') and page.locator('#nutritionShoppingModal .nutrition-shopping-review-e27').is_hidden())

    generate.click()
    page.wait_for_function("document.querySelector('#nutritionShoppingModal .nutrition-shopping-review-e27') && !document.querySelector('#nutritionShoppingModal .nutrition-shopping-review-e27').hidden")
    page.evaluate("window.currentUser={id:'user-b'}")
    page.locator('#nutritionShoppingModal .nutrition-shopping-review-actions-e27 button').first.click()
    page.wait_for_function("document.querySelector('#nutritionShoppingModal .nutrition-week-status')?.textContent.includes('La cuenta o la semana cambió')")
    check('Bloquea la confirmación si la cuenta cambia después de la vista previa', page.evaluate('window.__shoppingWrites.length===0 && window.__shoppingRows.length===2') and page.locator('#nutritionShoppingModal .nutrition-shopping-review-e27').is_hidden())
    page.evaluate("window.currentUser={id:'user-a'}")

    generate.click()
    page.wait_for_function("document.querySelector('#nutritionShoppingModal .nutrition-shopping-review-e27') && !document.querySelector('#nutritionShoppingModal .nutrition-shopping-review-e27').hidden")
    page.locator('#nutritionShoppingModal .nutrition-shopping-review-actions-e27 button').first.click()
    page.wait_for_function("document.querySelector('#nutritionShoppingModal .nutrition-week-status')?.textContent.includes('Plan de cocina revisado')")
    rows = page.evaluate('window.__shoppingRows.map(row=>({id:row.id,name:row.name,quantity:row.quantity,unit:row.unit,source:row.source,checked:row.checked,active:row.active,updated_at:row.updated_at}))')
    check('La confirmación inserta solamente el ingrediente faltante', len(page.evaluate('window.__shoppingWrites')) == 1 and len(page.evaluate('window.__shoppingWrites[0]')) == 1 and any(row['name']=='Leche' and row['quantity']==100 and row['unit']=='ml' for row in rows))
    oats = next(row for row in rows if row['id']=='manual-oats')
    archived = next(row for row in rows if row['id']=='archived-rice')
    check('Conserva sin cambios el producto manual comprado', oats['quantity']==1.5 and oats['unit']=='kg' and oats['checked'] is True and oats['source']=='manual' and oats['updated_at']=='stamp-v2')
    check('No reactiva ni modifica productos archivados no seleccionados', archived['active'] is False and archived['updated_at']=='stamp-archived' and len(rows)==3)
    check('No realiza escrituras en despensa ni altera cantidades de recetas de origen', page.evaluate('window.__inventoryWrites===0 && window.__stock[0].quantity===0.15'))

    # Responsive check on the integrated official list dialog.
    for width in [320, 360, 390, 768, 1024, 1440]:
        page.set_viewport_size({'width': width, 'height': 844})
        page.wait_for_timeout(30)
        dims = page.evaluate("({body:document.body.scrollWidth,root:document.documentElement.clientWidth,dialog:document.querySelector('#nutritionShoppingModal .nutrition-week-modal')?.scrollWidth,dialogClient:document.querySelector('#nutritionShoppingModal .nutrition-week-modal')?.clientWidth})")
        check(f'Sin desbordamiento horizontal del puente E51 a {width}px', dims['body'] <= dims['root'] + 1 and (dims['dialog'] is None or dims['dialog'] <= dims['dialogClient'] + 1), str(dims))
        if width == 390:
            page.locator('#nutritionShoppingModal .nutrition-week-modal').screenshot(path=str(ROOT / 'tests' / 'artifacts' / 'e51-kitchen-shopping-review-mobile.png'))
    browser.close()

for name, ok, detail in checks:
    print(('PASS' if ok else 'FAIL') + ' | ' + name + ((' | ' + detail) if detail else ''))
print(f'RESULTADO E51: {sum(ok for _, ok, _ in checks)}/{len(checks)}')
if not all(ok for _, ok, _ in checks):
    raise SystemExit(1)
