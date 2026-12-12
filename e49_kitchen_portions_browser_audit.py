from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
JS_FILES = [
    ROOT / 'js' / '78-nutrition-pantry-recipe-assistant-e46.js',
    ROOT / 'js' / '79-nutrition-expiry-recipe-helper-e47.js',
    ROOT / 'js' / '80-nutrition-kitchen-planner-e48.js',
    ROOT / 'js' / '92-nutrition-kitchen-results-e78.js',
]
CSS_FILES = [
    ROOT / 'css' / '76-nutrition-advanced.css',
    ROOT / 'css' / '77-nutrition-stage5-polish.css',
    ROOT / 'css' / '127-nutrition-pantry-recipe-assistant-e46.css',
    ROOT / 'css' / '128-nutrition-expiry-recipe-helper-e47.css',
    ROOT / 'css' / '129-nutrition-kitchen-planner-e48.css',
    ROOT / 'css' / '130-nutrition-kitchen-portions-e49.css',
    ROOT / 'css' / '147-design-tokens-e73.css',
    ROOT / 'css' / '150-nutrition-design-integration-e76.css',
    ROOT / 'css' / '151-nutrition-secondary-tools-e77.css',
    ROOT / 'css' / '152-nutrition-kitchen-results-e78.css',
]
HTML = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.45 system-ui,sans-serif;background:#f4f6f5;color:#17251e}.nutrition-advanced-overlay{position:fixed;inset:0;overflow:auto;padding:12px}.nutrition-advanced-modal{width:min(820px,100%);margin:0 auto;background:#fff;border:1px solid #d4ddd8;border-radius:16px;padding:clamp(10px,3vw,24px);min-width:0}.nutrition-advanced-body,.nutrition-recipe-list,.nutrition-recipe-card-main{min-width:0}.nutrition-recipe-list-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.nutrition-advanced-secondary,.nutrition-advanced-primary{font:inherit;padding:8px 10px;border:1px solid #b8c7be;border-radius:9px;background:#fff;color:#17251e;max-width:100%}.nutrition-advanced-primary{background:#236947;color:white}.nutrition-recipe-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(145px,200px);gap:12px;padding:14px 0;border-bottom:1px solid #e0e5e2;min-width:0}.nutrition-recipe-card-main{overflow-wrap:anywhere}.nutrition-recipe-card-controls{display:flex;flex-direction:column;gap:6px;min-width:0}.nutrition-recipe-card-controls button{white-space:normal}.nutrition-advanced-status{padding:8px 0;color:#56655c}
body{--text-color:#17251e;--text-secondary:#435148;--muted-text:#56655c;--border-color:#d4ddd8;--surface-elevated:#fff;--surface-subtle:#f1f5f2;--success-color:#23734c;--warning-color:#a56a0b;--danger-color:#b33b3b}
body:not(.light){background:#0f172a;color:#eef4f0;--text-color:#eef4f0;--text-secondary:#d3dfd8;--muted-text:#afbeb4;--border-color:#394b41;--surface-elevated:#1d2a23;--surface-subtle:#26362d;--success-color:#62c58f;--warning-color:#edbb62;--danger-color:#ff8585}
@media(max-width:520px){.nutrition-recipe-card{grid-template-columns:minmax(0,1fr)}.nutrition-recipe-card-controls{display:grid;grid-template-columns:1fr 1fr}.nutrition-recipe-card-controls label{grid-column:1/-1}}
</style></head><body>
<div id="nutritionAdvancedModal" class="nutrition-advanced-overlay"><section class="nutrition-advanced-modal" role="dialog" aria-modal="true"><div class="nutrition-advanced-body" id="nutritionAdvancedBody">
<div class="nutrition-recipe-list-toolbar"><button id="nutritionRecipeAllHistoryBtn" type="button" class="nutrition-advanced-secondary">Ver historial de preparaciones</button></div>
<div class="nutrition-advanced-status" id="nutritionRecipeListStatus" role="status">4 recetas guardadas.</div>
<div class="nutrition-recipe-list" id="nutritionRecipeList">
<article class="nutrition-recipe-card" data-recipe-card="r1"><div class="nutrition-recipe-card-main"><strong>Avena simple</strong></div><div class="nutrition-recipe-card-controls"><button>Agregar a esta comida</button></div></article>
<article class="nutrition-recipe-card" data-recipe-card="r2"><div class="nutrition-recipe-card-main"><strong>Masa</strong></div><div class="nutrition-recipe-card-controls"><button>Agregar a esta comida</button></div></article>
<article class="nutrition-recipe-card" data-recipe-card="r3"><div class="nutrition-recipe-card-main"><strong>Leche sin cantidad</strong></div><div class="nutrition-recipe-card-controls"><button>Agregar a esta comida</button></div></article>
<article class="nutrition-recipe-card" data-recipe-card="r4"><div class="nutrition-recipe-card-main"><strong>Avena y leche</strong></div><div class="nutrition-recipe-card-controls"><button>Agregar a esta comida</button></div></article>
</div></div></section></div>
<script>
window.currentUser={id:'user-a'};
window.__inventoryWrites=0;
window.__recipes=[
{id:'r1',name:'Avena simple',servings:2,ingredients:[{name:'Avena',quantity:100,unit:'g'}]},
{id:'r2',name:'Masa',ingredients:[{name:'Harina',quantity:300,unit:'g'}]},
{id:'r3',name:'Leche sin cantidad',ingredients:[{name:'Leche',quantity:null,unit:'ml'}]},
{id:'r4',name:'Avena y leche',servings:4,ingredients:[{name:'Avena',quantity:100,unit:'g'},{name:'Leche',quantity:200,unit:'ml'}]}
];
window.__stock=[
{id:'s1',name:'Avena',quantity:0.15,unit:'kg',expires_on:'2099-10-25'},
{id:'s1-expired',name:'Avena',quantity:10,unit:'kg',expires_on:'2000-01-01'},
{id:'s2',name:'Harina',quantity:200,unit:'g',expires_on:'2099-10-26'},
{id:'s3',name:'Leche',quantity:100,unit:'ml',expires_on:'2099-10-24'},
{id:'s4',name:'Azúcar',quantity:1,unit:'kg',expires_on:'2020-01-01'},
{id:'s5',name:'Perejil',quantity:null,unit:'g',expires_on:'2026-10-27'}
];
window.AgendaNutritionData={async loadRecipes(){return window.__recipes.map(row=>({...row,ingredients:row.ingredients.map(x=>({...x}))}));}};
const normalize=v=>String(v??'').trim().toLocaleLowerCase('es-AR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
const aliases={g:'g',gramo:'g',gramos:'g',kg:'kg',kilogramo:'kg',ml:'ml',mililitro:'ml',l:'l',litro:'l',unit:'unit',unidad:'unit',portion:'portion',porcion:'portion',pack:'pack',paquete:'pack'};
const dimension=u=>['g','kg'].includes(u)?'mass':['ml','l'].includes(u)?'volume':u==='unit'?'count':u==='portion'?'portion':u==='pack'?'pack':`custom:${u}`;
const factor=u=>['kg','l'].includes(u)?1000:1;
window.AgendaNutritionPantry={normalize,canonicalUnit(v){return aliases[normalize(v)]||normalize(v)},dimension,factor,async getRows(uid){if(window.__switchUserOnNextGetRows){window.__switchUserOnNextGetRows=false;window.currentUser={id:'user-b'};}if(uid!=='user-a'&&uid!=='user-b')throw new Error('Cuenta no válida');return window.__stock.map(row=>({...row}));}};
window.sb={auth:{onAuthStateChange(){}}};
</script></body></html>'''

checks=[]
def check(name, condition, details=''):
    checks.append((name, bool(condition), details))

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1,accept_downloads=True)
    page.set_content(HTML)
    page.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.__copiedText=text;}}})")
    for path in CSS_FILES: page.add_style_tag(content=path.read_text())
    for path in JS_FILES: page.add_script_tag(content=path.read_text())
    page.wait_for_selector('#e46RecipePantryToggle')
    page.locator('#e46RecipePantryToggle').click()
    page.wait_for_selector('#e48KitchenPlanner')
    check('E49 amplía el Plan de cocina E48 sin reemplazar las acciones existentes', page.locator('#e46RecipePantryToggle').count()==1 and page.locator('#e47RecipeExpiryPanel').count()==1 and page.locator('#e48KitchenPlanner').count()==1)
    page.locator('#e48KitchenDisclosure > summary').click()
    page.locator('#e48KitchenRefresh').click()
    page.wait_for_function("document.querySelector('#e48KitchenStatus')?.textContent.includes('Se cargaron 4 recetas')")
    check('Carga recetas de la cuenta y ofrece selección accesible', page.locator('#e48KitchenRecipeList input[type=checkbox]').count()==4 and page.locator('#e48KitchenSelectedCount').inner_text()=='0 recetas seleccionadas')
    page.locator('#e48KitchenRecipeList .e48-kitchen-recipe-choice:has(input[value="r2"]) .e48-kitchen-recipe-choice-content').click()
    clicked_card_selects = page.locator('#e48KitchenRecipeList input[value="r2"]').is_checked()
    page.locator('#e48KitchenRecipeList .e48-kitchen-recipe-choice:has(input[value="r2"]) .e48-kitchen-recipe-choice-content').click()
    check('Se puede seleccionar una receta tocando la tarjeta, y revertirla sin afectar las demás', clicked_card_selects and not page.locator('#e48KitchenRecipeList input[value="r2"]').is_checked() and page.locator('#e48KitchenSelectedCount').inner_text()=='0 recetas seleccionadas')
    page.locator('#e48KitchenRecipeList input[value="r1"]').check()
    page.locator('#e48KitchenRecipeList input[value="r4"]').check()
    check('Actualiza el contador y exige recalcular si cambia la selección', page.locator('#e48KitchenSelectedCount').inner_text()=='2 recetas seleccionadas' and page.locator('#e48KitchenResults').is_hidden())
    check('Muestra porciones objetivo con el rendimiento original de cada receta', page.locator('#e49KitchenPortions0').input_value()=='2' and page.locator('#e49KitchenPortions3').input_value()=='4' and not page.locator('#e49KitchenPortions0').is_hidden())
    page.locator('#e49KitchenPortions0').fill('4')
    check('Cambiar porciones invalida resultados anteriores sin alterar la selección', page.locator('#e48KitchenResults').is_hidden() and page.locator('#e48KitchenRecipeList input[value="r1"]').is_checked())
    page.locator('#e48KitchenCalculate').click()
    page.wait_for_function("document.querySelector('#e48KitchenResults') && !document.querySelector('#e48KitchenResults').hidden && document.querySelector('#e48KitchenSummary').textContent.includes('2 recetas')")
    result_text=page.locator('#e48KitchenResults').inner_text()
    check('Consolida existencias compartidas y suma faltantes en unidades base', 'Faltan 150 g' in result_text and 'Faltan 100 ml' in result_text and '1 con porciones ajustadas' in page.locator('#e48KitchenSummary').inner_text() and 'Avena y leche' in result_text)
    check('No cuenta como disponible una existencia vencida aunque su cantidad sea mayor', 'Faltan 150 g' in result_text)
    check('Muestra cuatro indicadores y el porcentaje de cobertura de requisitos', page.locator('[data-e78-metric-value="recipes"]').inner_text()=='2' and page.locator('[data-e78-metric-value="covered"]').inner_text()=='0' and page.locator('[data-e78-metric-value="shortages"]').inner_text()=='2' and page.locator('[data-e78-metric-value="unknown"]').inner_text()=='0' and page.locator('#e78KitchenCoverageValue').inner_text()=='0 de 3')
    check('Filtra solo los faltantes y conserva el estado activo accesible', page.locator('[data-e78-filter="shortage"]').is_enabled() and page.locator('[data-e78-filter="shortage"]').get_attribute('aria-pressed')=='false')
    page.locator('[data-e78-filter="shortage"]').click()
    check('Filtro de faltantes oculta otras categorías y no altera los datos', page.locator('#e48KitchenShortageList [data-e78-result-kind="shortage"]:visible').count()==2 and page.locator('#e48KitchenUnknownList').is_hidden() and page.locator('[data-e78-filter="shortage"]').get_attribute('aria-pressed')=='true')
    page.locator('[data-e78-filter="all"]').click()
    check('Puede volver al resumen completo después de filtrar', page.locator('#e48KitchenShortageList [data-e78-result-kind="shortage"]:visible').count()==2 and page.locator('[data-e78-filter="all"]').get_attribute('aria-pressed')=='true')
    check('La receta con datos incompletos solo se señala si fue seleccionada', 'Leche sin cantidad' not in result_text)
    check('No realiza escrituras ni muta la despensa de prueba', page.evaluate('window.__inventoryWrites===0 && window.__stock[0].quantity===0.15'))
    check('La salida advierte que no modifica la lista oficial de compras', 'no se modificó' in page.locator('#e48KitchenStatus').inner_text().lower() or 'no se modificó' in page.locator('#e48KitchenResults').inner_text().lower())
    page.locator('#e48KitchenCopy').click()
    page.wait_for_function("document.querySelector('#e48KitchenStatus')?.textContent.includes('Lista copiada')")
    check('Copia texto legible que incluye los faltantes y conserva las compras oficiales intactas', '150 g' in page.evaluate('window.__copiedText') and 'Avena simple: 4 porciones' in page.evaluate('window.__copiedText') and 'no se modificó la despensa' in page.evaluate('window.__copiedText').lower())
    with page.expect_download() as download_info:
        page.locator('#e48KitchenDownload').click()
    download=download_info.value
    downloaded_csv = Path(download.path()).read_text(encoding='utf-8-sig')
    check('Descarga un CSV que contiene los faltantes y los objetivos de porciones', download.suggested_filename.startswith('agendafich-faltantes-recetas-') and download.suggested_filename.endswith('.csv') and 'Ingrediente' in downloaded_csv and 'Avena' in downloaded_csv and 'Porciones planificadas;Avena simple' in downloaded_csv)
    page.locator('#e49KitchenPortions0').fill('1000')
    page.locator('#e48KitchenCalculate').click()
    page.wait_for_function("document.querySelector('#e48KitchenStatus')?.textContent.includes('más de 100 veces')")
    check('Bloquea factores de escala extremos y no conserva el cálculo anterior', page.locator('#e48KitchenResults').is_hidden() and 'más de 100 veces' in page.locator('#e48KitchenStatus').inner_text())
    page.locator('#e49KitchenPortions0').fill('4')
    page.locator('#e48KitchenCalculate').click()
    page.wait_for_function("document.querySelector('#e48KitchenResults') && !document.querySelector('#e48KitchenResults').hidden")
    page.locator('#e46RecipePantryToggle').click()
    page.wait_for_function("document.querySelector('#e46RecipePantryPanel')?.hidden === true")
    check('Ocultar el asistente invalida el resultado anterior del plan de cocina', page.locator('#e48KitchenResults').is_hidden())
    page.locator('#e46RecipePantryToggle').click()
    page.wait_for_function("document.querySelector('#e46RecipePantryPanel')?.hidden === false")
    # Search and mass-select preserve selection and mark previous results stale.
    page.locator('#e48KitchenClearSelection').click()
    page.locator('#e48KitchenSearch').fill('Avena')
    visible_boxes=page.locator('#e48KitchenRecipeList input[type=checkbox]:visible').count()
    page.locator('#e48KitchenSelectVisible').click()
    check('Busca recetas y selecciona solo las que están visibles', visible_boxes==2 and page.locator('#e48KitchenSelectedCount').inner_text()=='2 recetas seleccionadas')
    # Account change while reading must clear stale outputs rather than display old user's plan.
    page.evaluate('window.__switchUserOnNextGetRows=true')
    page.locator('#e48KitchenCalculate').click()
    page.wait_for_function("document.querySelector('#e48KitchenStatus')?.textContent.includes('cambió durante la consulta')")
    check('Descarta resultados anteriores si cambia la cuenta durante el cálculo', page.locator('#e48KitchenResults').is_hidden() and 'cambió durante la consulta' in page.locator('#e48KitchenStatus').inner_text())
    page.evaluate("window.currentUser={id:'user-a'}")
    # Rehydrate for responsive audit; no user data persists in the module after a switched account.
    page.locator('#e48KitchenRefresh').click()
    page.wait_for_function("document.querySelector('#e48KitchenStatus')?.textContent.includes('Se cargaron 4 recetas')")
    page.locator('#e48KitchenSearch').fill('')
    page.locator('#e48KitchenClearSelection').click()
    page.locator('#e48KitchenRecipeList input[value="r3"]').check()
    page.locator('#e48KitchenCalculate').click()
    page.wait_for_function("document.querySelector('#e48KitchenResults') && !document.querySelector('#e48KitchenResults').hidden")
    check('Separa ingredientes con cantidad desconocida en el indicador Por revisar', page.locator('[data-e78-metric-value="unknown"]').inner_text()=='1' and page.locator('[data-e78-filter="unknown"]').is_enabled())
    page.locator('[data-e78-filter="unknown"]').click()
    check('El filtro Por revisar muestra la incidencia y oculta los faltantes', page.locator('#e48KitchenUnknownList [data-e78-result-kind="unknown"]:visible').count()==1 and page.locator('#e48KitchenShortageList').is_hidden())
    page.locator('[data-e78-filter="all"]').click()
    page.locator('#e48KitchenClearSelection').click()
    page.locator('#e48KitchenSearch').fill('')
    if page.locator('#e48KitchenRecipeList input[value="r1"]').count() and not page.locator('#e48KitchenRecipeList input[value="r1"]').is_checked():
        page.locator('#e48KitchenRecipeList input[value="r1"]').check()
    if page.locator('#e48KitchenRecipeList input[value="r4"]').count() and not page.locator('#e48KitchenRecipeList input[value="r4"]').is_checked():
        page.locator('#e48KitchenRecipeList input[value="r4"]').check()
    page.locator('#e48KitchenCalculate').click()
    page.wait_for_function("document.querySelector('#e48KitchenResults') && !document.querySelector('#e48KitchenResults').hidden")
    artifacts = ROOT / 'tests' / 'artifacts'
    artifacts.mkdir(parents=True, exist_ok=True)
    page.locator('#e48KitchenPlanner').screenshot(path=str(artifacts / 'e49-kitchen-portions-mobile.png'))
    e78_artifacts = artifacts / 'e78'
    e78_artifacts.mkdir(parents=True, exist_ok=True)
    page.set_viewport_size({'width':390,'height':1400})
    page.evaluate("document.body.classList.add('light')")
    page.locator('#e48KitchenResults').screenshot(path=str(e78_artifacts / 'e78-kitchen-results-light-390px.png'))
    page.evaluate("document.body.classList.remove('light')")
    page.locator('#e48KitchenResults').screenshot(path=str(e78_artifacts / 'e78-kitchen-results-dark-390px.png'))
    page.evaluate("document.body.classList.add('light')")
    for width in [320,360,390,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':844})
        page.wait_for_timeout(30)
        dims=page.evaluate('({body:document.body.scrollWidth, root:document.documentElement.clientWidth, panel:document.querySelector("#e48KitchenPlanner").scrollWidth, panelClient:document.querySelector("#e48KitchenPlanner").clientWidth})')
        check(f'Sin desbordamiento horizontal a {width}px', dims['body']<=dims['root']+1 and dims['panel']<=dims['panelClient']+1, str(dims))
        check(f'Los cuatro indicadores se mantienen dentro del panel a {width}px', page.locator('.e78-kitchen-metrics').count()==1 and page.locator('.e78-kitchen-metric').count()==4 and page.locator('.e78-kitchen-metrics').evaluate('(el)=>el.scrollWidth<=el.clientWidth+1'))
        check(f'Los filtros conservan un área táctil legible a {width}px', page.locator('#e78KitchenFilters button').count()==3 and page.locator('#e78KitchenFilters button').first.evaluate('(el)=>el.getBoundingClientRect().height>=36'))
    browser.close()

for name,ok,details in checks:
    print(('PASS' if ok else 'FAIL')+' | '+name+((' | '+details) if details else ''))
print(f'RESULTADO: {sum(ok for _,ok,_ in checks)}/{len(checks)}')
if not all(ok for _,ok,_ in checks): raise SystemExit(1)
