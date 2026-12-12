from pathlib import Path
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
E46_JS = ROOT / 'js' / '78-nutrition-pantry-recipe-assistant-e46.js'
E46_CSS = ROOT / 'css' / '127-nutrition-pantry-recipe-assistant-e46.css'
JS = ROOT / 'js' / '79-nutrition-expiry-recipe-helper-e47.js'
CSS = ROOT / 'css' / '128-nutrition-expiry-recipe-helper-e47.css'

HTML = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
*{box-sizing:border-box}body{margin:0;font:16px/1.45 system-ui,sans-serif;background:#f4f6f5;color:#17251e}.nutrition-advanced-overlay{position:fixed;inset:0;overflow:auto;padding:12px}.nutrition-advanced-modal{width:min(820px,100%);margin:0 auto;background:#fff;border:1px solid #d4ddd8;border-radius:16px;padding:clamp(10px,3vw,24px);min-width:0}.nutrition-advanced-body,.nutrition-recipe-list,.nutrition-recipe-card-main{min-width:0}.nutrition-recipe-list-toolbar{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}.nutrition-advanced-secondary{font:inherit;padding:8px 10px;border:1px solid #b8c7be;border-radius:9px;background:#fff;color:#17251e;max-width:100%}.nutrition-recipe-card{display:grid;grid-template-columns:minmax(0,1fr) minmax(145px,200px);gap:12px;padding:14px 0;border-bottom:1px solid #e0e5e2;min-width:0}.nutrition-recipe-card-main{overflow-wrap:anywhere}.nutrition-recipe-card-controls{display:flex;flex-direction:column;gap:6px;min-width:0}.nutrition-recipe-card-controls button{white-space:normal}.nutrition-advanced-status{padding:8px 0;color:#56655c}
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
{id:'r1',name:'Avena simple',ingredients:[{name:'Avena',quantity:100,unit:'g'}]},
{id:'r2',name:'Masa',ingredients:[{name:'Harina',quantity:300,unit:'g'}]},
{id:'r3',name:'Leche sin cantidad',ingredients:[{name:'Leche',quantity:null,unit:'ml'}]},
{id:'r4',name:'Avena y leche',ingredients:[{name:'Avena',quantity:100,unit:'g'},{name:'Leche',quantity:200,unit:'ml'}]}
];
window.__stock=[
{id:'s1',name:'Avena',quantity:0.15,unit:'kg',expires_on:'__EXPIRY_AVENA__'},
{id:'s2',name:'Harina',quantity:200,unit:'g',expires_on:'__EXPIRY_HARINA__'},
{id:'s3',name:'Leche',quantity:100,unit:'ml',expires_on:'__EXPIRY_LECHE__'},
{id:'s4',name:'Azúcar',quantity:1,unit:'kg',expires_on:'2020-01-01'},
{id:'s5',name:'Perejil',quantity:null,unit:'g',expires_on:'__EXPIRY_PEREJIL__'}
];
window.AgendaNutritionData={async loadRecipes(){return window.__recipes.map(row=>({...row,ingredients:row.ingredients.map(x=>({...x}))}));}};
const normalize=v=>String(v??'').trim().toLocaleLowerCase('es-AR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
const aliases={g:'g',gramo:'g',gramos:'g',kg:'kg',kilogramo:'kg',ml:'ml',mililitro:'ml',l:'l',litro:'l',unit:'unit',unidad:'unit',portion:'portion',porcion:'portion',pack:'pack',paquete:'pack'};
const dimension=u=>['g','kg'].includes(u)?'mass':['ml','l'].includes(u)?'volume':u==='unit'?'count':u==='portion'?'portion':u==='pack'?'pack':`custom:${u}`;
const factor=u=>['kg','l'].includes(u)?1000:1;
window.AgendaNutritionPantry={normalize,canonicalUnit(v){return aliases[normalize(v)]||normalize(v)},dimension,factor,async getRows(uid){if(window.__switchUserOnNextGetRows){window.__switchUserOnNextGetRows=false;window.currentUser={id:'user-b'};}if(uid!=='user-a'&&uid!=='user-b')throw new Error('Cuenta no válida');return window.__stock.map(row=>({...row}));}};
window.sb={auth:{onAuthStateChange(){}}};
</script></body></html>'''

# Fechas relativas al día actual de Argentina para que el fixture siga siendo válido
# cuando se ejecute la auditoría en otro mes o año.
today = datetime.now(ZoneInfo('America/Argentina/Cordoba')).date()
def expiry(days):
    return (today + timedelta(days=days)).isoformat()
def expiry_label(days):
    return (today + timedelta(days=days)).strftime('%d/%m/%Y')
HTML = (HTML
    .replace('__EXPIRY_AVENA__', expiry(2))
    .replace('__EXPIRY_HARINA__', expiry(5))
    .replace('__EXPIRY_LECHE__', expiry(1))
    .replace('__EXPIRY_PEREJIL__', expiry(4)))

checks=[]
def check(name, condition, details=''):
    checks.append((name, bool(condition), details))

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, device_scale_factor=1)
    page.set_content(HTML)
    page.add_style_tag(content=E46_CSS.read_text())
    page.add_style_tag(content=CSS.read_text())
    page.add_script_tag(content=E46_JS.read_text())
    page.add_script_tag(content=JS.read_text())
    page.wait_for_selector('#e46RecipePantryToggle')
    page.locator('#e46RecipePantryToggle').click()
    page.wait_for_function("document.querySelector('#e46RecipePantryStatus')?.textContent.includes('Disponibilidad calculada')")
    page.wait_for_selector('#e47RecipeExpiryPanel')
    check('E47 se integra dentro del asistente existente sin sustituir acciones de receta', page.locator('#nutritionRecipeAllHistoryBtn').count()==1 and page.locator('#e46RecipePantryToggle').count()==1 and page.locator('#e47RecipeExpiryPanel').count()==1)
    check('El panel explica que es orientativo y de solo lectura', 'no garantiza' in page.locator('#e47RecipeExpiryPanel').inner_text().lower() and 'no se descuenta stock' in page.locator('#e47RecipeExpiryPanel').inner_text().lower())
    page.locator('#e47RecipeExpiryAnalyze').click()
    page.wait_for_function("document.querySelector('#e47RecipeExpiryStatus')?.textContent.includes('Análisis listo') || document.querySelector('#e47RecipeExpiryStatus')?.textContent.includes('No se encontraron')")
    check('Detecta recetas que aprovechan avena y otros ingredientes próximos a vencer', page.locator('#e47RecipeExpirySummary').inner_text().startswith('3 de 4 recetas'))
    check('Las tarjetas muestran cantidad y fecha del lote sin exponer la receta como garantía de seguridad', f'vence {expiry_label(2)}' in page.locator('[data-recipe-card="r1"]').inner_text() and '100 g' in page.locator('[data-recipe-card="r1"]').inner_text())
    check('No incluye ingredientes con cantidad desconocida ni lotes vencidos en las coincidencias de recetas', page.locator('[data-recipe-card="r3"] [data-e47-expiry-badge]').count()==0 and 'Azúcar' not in page.locator('#e47RecipeExpiryPanel').inner_text())
    check('Resume también los lotes con vencimiento sin obligar a abrir una lista extensa', 'Ver los 4 lotes' in page.locator('#e47RecipeExpiryInventorySummary').text_content() and page.locator('#e47RecipeExpiryInventoryDetails').get_attribute('open') is None)
    page.locator('#e47RecipeExpiryInventoryDetails > summary').click()
    check('La lista plegable prioriza por fecha y señala cantidades/unidades dudosas', page.locator('#e47RecipeExpiryInventoryList li').count()==4 and 'Perejil' in page.locator('#e47RecipeExpiryInventoryList').inner_text() and 'Cantidad o unidad por revisar' in page.locator('#e47RecipeExpiryInventoryList').inner_text() and 'Azúcar' not in page.locator('#e47RecipeExpiryInventoryList').inner_text())
    page.locator('#e47RecipeExpiryFilter').select_option('expiring')
    check('El filtro E47 conserva solo recetas con coincidencias de vencimiento', page.locator('[data-recipe-card="r1"]').is_visible() and page.locator('[data-recipe-card="r2"]').is_visible() and page.locator('[data-recipe-card="r3"]').is_hidden())
    page.locator('#e46RecipeAvailabilityFilter').select_option('available')
    check('El filtro E47 respeta simultáneamente el filtro de disponibilidad E46', page.locator('[data-recipe-card="r1"]').is_visible() and page.locator('[data-recipe-card="r2"]').is_hidden() and page.locator('[data-recipe-card="r3"]').is_hidden())
    page.locator('#e47RecipeExpiryFilter').select_option('all')
    page.locator('#e46RecipeAvailabilityFilter').select_option('all')
    page.locator('#e47RecipeExpiryHorizon').select_option('3')
    page.wait_for_function("document.querySelector('#e47RecipeExpiryStatus')?.textContent.includes('Análisis listo')")
    check('El horizonte configurable recalcula los resultados al cambiar de 7 a 3 días', page.locator('#e47RecipeExpirySummary').inner_text().startswith('2 de 4 recetas'))
    page.locator('#e47RecipeExpiryHorizon').select_option('14')
    page.wait_for_function("document.querySelector('#e47RecipeExpiryStatus')?.textContent.includes('Análisis listo')")
    check('El plazo extendido se vuelve a consultar y los resultados permanecen legibles', page.locator('#e47RecipeExpirySummary').inner_text().startswith('3 de 4 recetas'))
    check('La ayuda no realiza escrituras en inventario ni compras', page.evaluate('window.__inventoryWrites')==0)
    # La última consulta debe descartar resultados si la sesión cambia durante la carga.
    page.evaluate("window.__switchUserOnNextGetRows=true")
    page.locator('#e47RecipeExpiryAnalyze').click()
    page.wait_for_function("document.querySelector('#e47RecipeExpiryStatus')?.textContent.includes('cuenta activa cambió')")
    check('Descarta el resultado cuando la cuenta cambia durante el análisis', 'cuenta activa cambió' in page.locator('#e47RecipeExpiryStatus').inner_text().lower() and page.locator('[data-recipe-card="r1"] [data-e47-expiry-badge]').count()==0)
    check('Limpia también los resúmenes, lotes y filtros tras un error de cuenta', page.locator('#e47RecipeExpirySummary').inner_text()=='' and page.locator('#e47RecipeExpiryFilter').input_value()=='all' and page.locator('#e47RecipeExpiryInventoryList li').count()==0 and (page.locator('#e47RecipeExpiryInventoryStatus').text_content() or '')=='', f"summary={page.locator('#e47RecipeExpirySummary').inner_text()!r}, filter={page.locator('#e47RecipeExpiryFilter').input_value()!r}")
    page.evaluate("window.currentUser={id:'user-a'}")
    page.locator('#e47RecipeExpiryAnalyze').click()
    page.wait_for_function("document.querySelector('#e47RecipeExpiryStatus')?.textContent.includes('Análisis listo')")
    page.set_viewport_size({'width':390,'height':844})
    page.screenshot(path=str(ROOT/'tests'/'artifacts'/'e47-expiry-recipes-mobile.png'), full_page=True)
    measurements={}
    for width in [320,360,390,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':844})
        m=page.evaluate("""() => ({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,modalRight:document.querySelector('.nutrition-advanced-modal').getBoundingClientRect().right,panelRight:document.querySelector('#e47RecipeExpiryPanel').getBoundingClientRect().right})""")
        measurements[str(width)]=m
        check(f'Sin desbordamiento horizontal a {width}px', m['scrollWidth']<=width and m['bodyWidth']<=width and m['modalRight']<=width+1 and m['panelRight']<=width+1)
    browser.close()

failed=[item for item in checks if not item[1]]
print(f'E47 auditoría navegador: {len(checks)-len(failed)}/{len(checks)} comprobaciones aprobadas')
for name, passed, details in checks:
    print(('✓' if passed else '✗')+' '+name+(f' — {details}' if details else ''))
if failed:
    raise SystemExit(1)
