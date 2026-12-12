from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
JS = ROOT / 'js' / '78-nutrition-pantry-recipe-assistant-e46.js'
CSS = ROOT / 'css' / '127-nutrition-pantry-recipe-assistant-e46.css'

HTML = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.45 system-ui,sans-serif;background:#f4f6f5;color:#17251e}.nutrition-advanced-overlay{position:fixed;inset:0;overflow:auto;padding:12px}.nutrition-advanced-modal{width:min(820px,100%);margin:0 auto;background:#fff;border:1px solid #d4ddd8;border-radius:16px;padding:clamp(10px,3vw,24px);min-width:0}.nutrition-advanced-body,.nutrition-recipe-list,.nutrition-recipe-card-main{min-width:0}.nutrition-recipe-list-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.nutrition-advanced-secondary{font:inherit;padding:8px 10px;border:1px solid #b8c7be;border-radius:9px;background:#fff;color:#17251e;max-width:100%}.nutrition-recipe-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(145px,200px);gap:12px;padding:14px 0;border-bottom:1px solid #e0e5e2;min-width:0}.nutrition-recipe-card-main{overflow-wrap:anywhere}.nutrition-recipe-card-controls{display:flex;flex-direction:column;gap:6px;min-width:0}.nutrition-recipe-card-controls button{white-space:normal}.nutrition-advanced-status{padding:8px 0;color:#56655c}
@media(max-width:520px){.nutrition-recipe-card{grid-template-columns:minmax(0,1fr)}.nutrition-recipe-card-controls{display:grid;grid-template-columns:1fr 1fr}.nutrition-recipe-card-controls label{grid-column:1/-1}}
</style></head><body>
<div id="nutritionAdvancedModal" class="nutrition-advanced-overlay"><section class="nutrition-advanced-modal" role="dialog" aria-modal="true"><div class="nutrition-advanced-body" id="nutritionAdvancedBody">
<div class="nutrition-recipe-list-toolbar"><button id="nutritionRecipeAllHistoryBtn" type="button" class="nutrition-advanced-secondary">Ver historial de preparaciones</button></div>
<div class="nutrition-advanced-status" id="nutritionRecipeListStatus" role="status">3 recetas guardadas.</div>
<div class="nutrition-recipe-list" id="nutritionRecipeList">
<article class="nutrition-recipe-card" data-recipe-card="r1"><div class="nutrition-recipe-card-main"><strong>Avena simple</strong></div><div class="nutrition-recipe-card-controls"><button>Agregar a esta comida</button></div></article>
<article class="nutrition-recipe-card" data-recipe-card="r2"><div class="nutrition-recipe-card-main"><strong>Masa</strong></div><div class="nutrition-recipe-card-controls"><button>Agregar a esta comida</button></div></article>
<article class="nutrition-recipe-card" data-recipe-card="r3"><div class="nutrition-recipe-card-main"><strong>Leche sin cantidad</strong></div><div class="nutrition-recipe-card-controls"><button>Agregar a esta comida</button></div></article>
</div></div></section></div>
<script>
window.currentUser={id:'user-a'};
window.__inventoryWrites=0;
window.__recipes=[
{id:'r1',name:'Avena simple',ingredients:[{name:'Avena',quantity:100,unit:'g'}]},
{id:'r2',name:'Masa',ingredients:[{name:'Harina',quantity:300,unit:'g'}]},
{id:'r3',name:'Leche sin cantidad',ingredients:[{name:'Leche',quantity:null,unit:'ml'}]}
];
window.__stock=[{id:'s1',name:'Avena',quantity:150,unit:'g'},{id:'s2',name:'Harina',quantity:200,unit:'g'},{id:'s3',name:'Leche',quantity:1,unit:'l'}];
window.AgendaNutritionData={async loadRecipes(){if(window.__switchUserDuringLoad){window.currentUser={id:'user-b'};}return window.__recipes.map(row=>({...row,ingredients:row.ingredients.map(x=>({...x}))}));}};
const normalize=v=>String(v??'').trim().toLocaleLowerCase('es-AR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
const aliases={g:'g',gramo:'g',gramos:'g',kg:'kg',kilogramo:'kg',ml:'ml',mililitro:'ml',l:'l',litro:'l',unit:'unit',unidad:'unit',portion:'portion',porcion:'portion',pack:'pack',paquete:'pack'};
const dimension=u=>['g','kg'].includes(u)?'mass':['ml','l'].includes(u)?'volume':u==='unit'?'count':u==='portion'?'portion':u==='pack'?'pack':`custom:${u}`;
const factor=u=>['kg','l'].includes(u)?1000:1;
window.AgendaNutritionPantry={normalize,canonicalUnit(v){return aliases[normalize(v)]||normalize(v)},dimension,factor,async getRows(uid){if(uid!==window.currentUser.id && !window.__switchUserDuringLoad)throw new Error('Cuenta no válida');return window.__stock.map(row=>({...row}));}};
window.sb={auth:{onAuthStateChange(){}}};
</script></body></html>'''

checks=[]
def check(name, condition, details=''):
    checks.append((name, bool(condition), details))

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, device_scale_factor=1)
    page.set_content(HTML)
    page.add_style_tag(content=CSS.read_text())
    page.add_script_tag(content=JS.read_text())
    page.wait_for_selector('#e46RecipePantryToggle')
    check('Integra el acceso junto al historial sin reemplazar las acciones de receta', page.locator('#nutritionRecipeAllHistoryBtn').count()==1 and page.locator('#e46RecipePantryToggle').count()==1)
    page.locator('#e46RecipePantryToggle').click()
    page.wait_for_function("document.querySelector('#e46RecipePantryStatus')?.textContent.includes('Disponibilidad calculada')")
    check('Compara recetas y stock con estado accesible', page.locator('#e46RecipePantryPanel').is_visible() and page.locator('#e46RecipePantryStatus').get_attribute('aria-live')=='polite')
    check('Resume las tres clases de disponibilidad', [page.locator(f'#e46RecipePantryCount-{key}').inner_text() for key in ['available','partial','review']]==['1','1','1'])
    check('Marca como disponible la receta con stock suficiente', 'Disponible con tu despensa' in page.locator('[data-recipe-card="r1"]').inner_text())
    check('Detalla el faltante calculado sin escribir en inventario', 'Faltan 1 ingrediente' in page.locator('[data-recipe-card="r2"]').inner_text() and page.evaluate('window.__inventoryWrites')==0)
    check('Los valores desconocidos quedan en estado de revisión, no como disponibles', 'Revisar datos' in page.locator('[data-recipe-card="r3"]').inner_text())
    page.set_viewport_size({'width':390,'height':844})
    page.screenshot(path=str(ROOT/'tests'/'artifacts'/'e46-recipe-pantry-mobile.png'), full_page=True)
    page.locator('#e46RecipeAvailabilityFilter').select_option('available')
    check('El filtro de disponibilidad oculta lo que no corresponde sin borrar recetas', page.locator('[data-recipe-card="r1"]').is_visible() and page.locator('[data-recipe-card="r2"]').is_hidden() and page.locator('[data-recipe-card="r3"]').is_hidden() and page.locator('[data-recipe-card]').count()==3)
    page.evaluate("document.querySelector('#nutritionRecipeList').innerHTML = `<article class=\"nutrition-recipe-card\" data-recipe-card=\"r1\"><div class=\"nutrition-recipe-card-main\"><strong>Avena simple</strong></div><div class=\"nutrition-recipe-card-controls\"><button>Agregar</button></div></article>`")
    page.wait_for_function("document.querySelector('[data-recipe-card=\"r1\"] [data-e46-availability-badge]')?.textContent.includes('Disponible')")
    check('Conserva el resultado al redibujarse la lista original', page.locator('[data-recipe-card="r1"] [data-e46-availability-badge]').count()==1)
    page.evaluate("window.__switchUserDuringLoad=true; window.currentUser={id:'user-a'}")
    page.locator('#e46RecipePantryRefresh').click()
    page.wait_for_function("document.querySelector('#e46RecipePantryStatus')?.textContent.includes('No se pudo verificar')")
    check('Cancela resultados si cambia la cuenta durante la consulta', 'cuenta activa cambió' in page.locator('#e46RecipePantryStatus').inner_text())
    check('Limpia los contadores anteriores si no se puede validar la cuenta', page.locator('#e46RecipePantryCount-available').inner_text()=='—' and page.locator('#e46RecipePantryCount-partial').inner_text()=='—' and page.locator('#e46RecipeAvailabilityFilter').is_disabled())
    check('No realiza escrituras en inventario ni compras', page.evaluate('window.__inventoryWrites')==0)
    measurements={}
    for width in [320,360,390,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':844})
        m=page.evaluate("""() => ({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,panelRight:document.querySelector('.nutrition-advanced-modal').getBoundingClientRect().right,bodyWidth:document.body.scrollWidth})""")
        measurements[str(width)]=m
        check(f'Sin desbordamiento horizontal a {width}px',m['scrollWidth']<=width and m['bodyWidth']<=width and m['panelRight']<=width+1)
    browser.close()

failed=[item for item in checks if not item[1]]
print(f'E46 auditoría navegador: {len(checks)-len(failed)}/{len(checks)} comprobaciones aprobadas')
for name, passed, details in checks:
    print(('✓' if passed else '✗')+' '+name+(f' — {details}' if details else ''))
if failed:
    raise SystemExit(1)
