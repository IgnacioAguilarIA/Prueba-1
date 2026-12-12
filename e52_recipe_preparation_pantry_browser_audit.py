from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
JS = ROOT / 'js' / '81-nutrition-recipe-preparation-pantry-e52.js'
CSS = ROOT / 'css' / '132-nutrition-recipe-preparation-pantry-e52.css'
HTML_TEMPLATE = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>E52 test</title></head><body>
<article data-recipe-card="recipe-a"><div class="nutrition-recipe-card-controls"><button type="button" data-recipe-log="recipe-a">Registrar preparación</button></div></article>
</body></html>'''
MOCK = r'''() => {
  const DB_KEY = '__E52_MOCK_DB__';
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(DB_KEY) || '{}'); } catch (_) {}
  window.currentUser = { id: 'user-a' };
  window.__prepOps = new Map(saved.prepOps || []);
  window.__rpcCalls = saved.rpcCalls || [];
  window.__history = saved.history || [];
  window.__movements = saved.movements || [];
  window.__simulateLostResponse = false;
  window.__simulateLostBeforeCommit = false;
  window.__recipe = saved.recipe || { id:'recipe-a', user_id:'user-a', name:'Panqueques caseros', servings:4, total_weight_g:700,
    finished_weight_g:null, notes:'', instructions:['Mezclar','Cocinar'], prep_time_minutes:10, cook_time_minutes:8,
    calories_per_100g:100, protein_per_100g:5, carbs_per_100g:15, fat_per_100g:2, fiber_per_100g:1,
    ingredients:[
      {name:'Harina',brand:'',quantity:200,unit:'g',preparation_state:'unspecified'},
      {name:'Leche',brand:'',quantity:500,unit:'ml',preparation_state:'unspecified'}
    ]
  };
  window.__pantry = saved.pantry || [
    {id:'flour-lot',user_id:'user-a',name:'Harina',brand:'',quantity:0.3,unit:'kg',preparation_state:'unspecified',expires_on:'2026-12-31',is_archived:false,created_at:'2026-01-01T00:00:00Z'},
    {id:'milk-lot',user_id:'user-a',name:'Leche',brand:'',quantity:0.8,unit:'l',preparation_state:'unspecified',expires_on:'2026-12-31',is_archived:false,created_at:'2026-01-02T00:00:00Z'},
    {id:'expired-lot',user_id:'user-a',name:'Harina',brand:'',quantity:1,unit:'kg',preparation_state:'unspecified',expires_on:'2020-01-01',is_archived:false,created_at:'2020-01-01T00:00:00Z'}
  ];
  window.__persistMockDb = function(){
    try { sessionStorage.setItem(DB_KEY, JSON.stringify({prepOps:[...window.__prepOps.entries()],rpcCalls:window.__rpcCalls,history:window.__history,movements:window.__movements,pantry:window.__pantry,recipe:window.__recipe})); } catch (_) {}
  };
  window.confirm = () => true;
  function copy(x){ return JSON.parse(JSON.stringify(x)); }
  window.ensureSupabase = async () => ({
    auth: { getSession: async () => ({data:{session:{user:{id:window.currentUser.id}}},error:null}), onAuthStateChange(){ return {data:{subscription:{unsubscribe(){}}}}; } },
    from(table) {
      let filters = [];
      const query = {
        select(){ return query; },
        eq(k,v){ filters.push(['eq',k,v]); return query; },
        gt(k,v){ filters.push(['gt',k,v]); return query; },
        order(){ return query; }, limit(){ return query; },
        single(){
          if(table !== 'nutrition_recipes') return Promise.resolve({data:null,error:{message:'unexpected single '+table}});
          const row = window.__recipe && filters.every(([kind,k,v]) => kind==='eq' ? String(window.__recipe[k]??'')===String(v??'') : true) ? copy(window.__recipe) : null;
          return Promise.resolve(row ? {data:row,error:null} : {data:null,error:{message:'recipe not found'}});
        },
        then(resolve,reject){
          let data=[];
          if(table === 'nutrition_pantry_items') {
            data=window.__pantry.filter(row => filters.every(([kind,k,v]) => kind==='eq' ? String(row[k]??'')===String(v??'') : kind==='gt' ? Number(row[k]||0)>Number(v) : true)).map(copy);
          } else if(table === 'nutrition_recipe_preparation_history') {
            data=window.__history.filter(row => filters.every(([kind,k,v]) => kind==='eq' ? String(row[k]??'')===String(v??'') : true)).map(copy);
          }
          return Promise.resolve({data,error:null}).then(resolve,reject);
        }
      };
      return query;
    },
    async rpc(name,args){
      window.__rpcCalls.push({name,args:copy(args)}); window.__persistMockDb();
      if(name !== 'nutrition_prepare_recipe_and_consume_pantry_e52') return {data:null,error:{message:'unexpected RPC'}};
      if(window.__simulateLostBeforeCommit){ window.__simulateLostBeforeCommit=false; window.__persistMockDb(); throw new Error('simulated network failure before commit'); }
      if(window.__prepOps.has(args.p_operation_key)) return {data:{...window.__prepOps.get(args.p_operation_key),duplicate:true},error:null};
      const nextId='prep-'+(window.__history.length+1);
      const result = {ok:true,duplicate:false,preparation_id:nextId,recipe_id:args.p_recipe_id,recipe_name:window.__recipe.name,prepared_on:args.p_prepared_on,servings_made:args.p_servings_made,base_servings:4,scale_factor:args.p_servings_made/4,ingredients_considered:2,inventory_batches_deducted:2,ingredients_without_full_stock:0,ingredients_needing_review:0,message:'Preparación registrada. Se descontó el stock compatible de todos los ingredientes identificados.'};
      window.__prepOps.set(args.p_operation_key,copy(result));
      window.__history.push({id:result.preparation_id,user_id:'user-a',recipe_id:args.p_recipe_id,recipe_name:window.__recipe.name,operation_key:args.p_operation_key,prepared_on:args.p_prepared_on,servings_made:args.p_servings_made,recipe_snapshot:{e52_workflow:'recipe_pantry_v1',e52_consumption:copy(result)}});
      window.__movements.push({item:'flour-lot',delta:-0.2},{item:'milk-lot',delta:-0.5});
      window.__pantry.find(x=>x.id==='flour-lot').quantity=window.__pantry.find(x=>x.id==='flour-lot').quantity-0.2;
      window.__pantry.find(x=>x.id==='milk-lot').quantity=window.__pantry.find(x=>x.id==='milk-lot').quantity-0.5;
      window.__persistMockDb();
      if(window.__simulateLostResponse){ window.__simulateLostResponse=false; window.__persistMockDb(); throw new Error('simulated network response lost after commit'); }
      return {data:result,error:null};
    }
  });
}'''

checks = []
def check(name, condition, detail=''):
    checks.append((name, bool(condition), detail))

STORAGE_POLYFILL = r'''(seed) => {
  const values = new Map(Object.entries(seed || {}));
  const store = {
    getItem(key) { key = String(key); return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(String(key), String(value)); },
    removeItem(key) { values.delete(String(key)); },
    clear() { values.clear(); },
    key(index) { return Array.from(values.keys())[index] ?? null; },
    get length() { return values.size; }
  };
  Object.defineProperty(window, 'sessionStorage', { configurable: true, value: store });
  Object.defineProperty(window, '__testSessionStoreDump', { configurable: true, value: () => Object.fromEntries(values) });
}'''

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width':390,'height':844}, device_scale_factor=1)
    def html_for_seed(seed=None):
        seed_js = json.dumps(seed or {}, ensure_ascii=False)
        bootstrap = '<script>(' + STORAGE_POLYFILL + ')(' + seed_js + '); (' + MOCK + ')()</script>'
        html = HTML_TEMPLATE.replace('</head>', bootstrap + '</head>')
        return html.replace('</body>', '<style>' + CSS.read_text(encoding='utf-8') + '</style><script>' + JS.read_text(encoding='utf-8') + '</script></body>')
    def new_test_page(seed=None):
        test_page = context.new_page()
        test_page.set_content(html_for_seed(seed), wait_until='load')
        test_page.wait_for_selector('[data-e52-prepare-recipe]')
        return test_page
    page = new_test_page()
    check('Agrega el acceso a preparación transaccional sin sustituir el historial normal', page.locator('[data-e52-prepare-recipe]').count()==1 and page.locator('[data-recipe-log]').count()==1)

    # Opening is read-only. First cancel should not call RPC.
    page.locator('[data-e52-prepare-recipe]').click()
    page.wait_for_selector('#e52RecipePrepForm')
    page.wait_for_selector('#e52RecipePrepPreview .e52-recipe-prep-ingredient')
    check('Muestra nombre, rendimiento y cantidades antes de guardar', 'Panqueques caseros' in page.locator('.e52-recipe-prep-recipe-card').inner_text() and 'Harina' in page.locator('#e52RecipePrepPreview').inner_text())
    check('Vista previa excluye existencias vencidas', 'Sin stock' not in page.locator('#e52RecipePrepPreview').inner_text() and 'existencias' in page.locator('#e52PreviewStatus').inner_text().lower())
    page.locator('#e52ServingsMade').fill('8')
    check('Actualizar porciones recalcula la necesidad sin escribir', '400 g' in page.locator('#e52RecipePrepPreview').inner_text() and page.evaluate('window.__rpcCalls.length===0 && window.__history.length===0 && window.__movements.length===0'))
    page.locator('#e52CancelRecipePrep').click()
    check('Cancelar cierra el panel y no ejecuta RPC ni modifica stock', page.locator('#e52RecipePrepOverlay').count()==0 and page.evaluate('window.__rpcCalls.length===0 && window.__history.length===0 && window.__movements.length===0 && window.__pantry[0].quantity===0.3'))

    # Ambiguous network response after commit; retry in the same dialog uses the same key.
    page.locator('[data-e52-prepare-recipe]').click(); page.wait_for_selector('#e52RecipePrepForm')
    page.locator('#e52ServingsMade').fill('4')
    page.evaluate('window.__simulateLostResponse=true')
    page.locator('#e52RecipePrepForm button[type="submit"]').click()
    page.wait_for_function("document.querySelector('#e52RecipePrepStatus')?.textContent.includes('No se pudo confirmar la respuesta')")
    first_key = page.evaluate('window.__rpcCalls[0].args.p_operation_key')
    check('Ante respuesta perdida, conserva la clave en la pestaña y bloquea cambios', page.locator('#e52ServingsMade').is_disabled() and page.locator('#e52ConfirmRecipePrep').inner_text().startswith('Reintentar') and page.evaluate('window.__history.length===1 && window.__movements.length===2 && !!sessionStorage.getItem("agenda-nutrition:e52-pending:v1:user-a:recipe-a")'))
    page.locator('#e52ConfirmRecipePrep').click()
    page.wait_for_function("document.querySelector('#e52RecipePrepToast')?.textContent.includes('ya estaba registrada')")
    check('El reintento usa la misma clave y no vuelve a descontar stock', page.evaluate('window.__rpcCalls.length===2 && window.__rpcCalls[0].args.p_operation_key===window.__rpcCalls[1].args.p_operation_key && window.__history.length===1 && window.__movements.length===2 && Math.abs(window.__pantry[0].quantity-0.1)<0.0001 && Math.abs(window.__pantry[1].quantity-0.3)<0.0001'))

    # A second committed response is lost, then the full page reload resolves it from history.
    page.evaluate("window.__pantry.find(x=>x.id==='flour-lot').quantity=0.3; window.__pantry.find(x=>x.id==='milk-lot').quantity=0.8; window.__persistMockDb(); window.__simulateLostResponse=true")
    page.locator('[data-e52-prepare-recipe]').click(); page.wait_for_selector('#e52RecipePrepForm')
    page.locator('#e52RecipePrepForm button[type="submit"]').click()
    page.wait_for_function("document.querySelector('#e52RecipePrepStatus')?.textContent.includes('No se pudo confirmar la respuesta')")
    reload_key = page.evaluate('window.__rpcCalls[2].args.p_operation_key')
    seed_after_reload = page.evaluate('window.__testSessionStoreDump()')
    page.close(); page = new_test_page(seed_after_reload)
    page.locator('[data-e52-prepare-recipe]').click()
    page.wait_for_function("document.querySelector('#e52RecipePrepOverlay')===null && document.querySelector('#e52RecipePrepToast')?.textContent.includes('Encontré la preparación pendiente')")
    check('Tras recargar, detecta el registro ya confirmado y evita un nuevo RPC', page.evaluate('window.__rpcCalls.length===3 && window.__history.length===2 && window.__movements.length===4 && !sessionStorage.getItem("agenda-nutrition:e52-pending:v1:user-a:recipe-a") && Math.abs(window.__pantry[0].quantity-0.1)<0.0001 && Math.abs(window.__pantry[1].quantity-0.3)<0.0001'))

    # An error before commit, followed by reload, restores locked payload and safely retries once.
    page.evaluate("window.__pantry.find(x=>x.id==='flour-lot').quantity=0.3; window.__pantry.find(x=>x.id==='milk-lot').quantity=0.8; window.__persistMockDb(); window.__simulateLostBeforeCommit=true")
    page.locator('[data-e52-prepare-recipe]').click(); page.wait_for_selector('#e52RecipePrepForm')
    page.locator('#e52RecipePrepForm button[type="submit"]').click()
    page.wait_for_function("document.querySelector('#e52RecipePrepStatus')?.textContent.includes('No se pudo confirmar la respuesta')")
    not_committed_key = page.evaluate('window.__rpcCalls[3].args.p_operation_key')
    seed_after_reload = page.evaluate('window.__testSessionStoreDump()')
    page.close(); page = new_test_page(seed_after_reload)
    page.locator('[data-e52-prepare-recipe]').click(); page.wait_for_selector('#e52RecipePrepForm')
    check('Tras recargar sin commit, restaura el payload pendiente bloqueado con la misma clave', page.locator('#e52ServingsMade').is_disabled() and page.locator('#e52ConfirmRecipePrep').inner_text().startswith('Reintentar') and page.evaluate("window.__history.length===2 && window.__movements.length===4 && document.querySelector('#e52RecipePrepStatus').textContent.includes('intento pendiente')"))
    page.locator('#e52ConfirmRecipePrep').click()
    page.wait_for_function("document.querySelector('#e52RecipePrepToast')?.textContent.includes('Preparación registrada')")
    check('El reintento tras recargar registra una vez y conserva la clave original', page.evaluate('window.__rpcCalls.length===5 && window.__rpcCalls[3].args.p_operation_key===window.__rpcCalls[4].args.p_operation_key && window.__history.length===3 && window.__movements.length===6 && Math.abs(window.__pantry[0].quantity-0.1)<0.0001 && Math.abs(window.__pantry[1].quantity-0.3)<0.0001 && !sessionStorage.getItem("agenda-nutrition:e52-pending:v1:user-a:recipe-a")'))

    # Responsive checks with panel visible.
    page.locator('[data-e52-prepare-recipe]').click(); page.wait_for_selector('#e52RecipePrepForm')
    for width in [320,360,390,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':844}); page.wait_for_timeout(40)
        hscroll = page.evaluate('document.documentElement.scrollWidth > window.innerWidth + 1')
        dialog = page.evaluate("(() => {const d=document.querySelector('.e52-recipe-prep-dialog');return d ? d.scrollWidth <= d.clientWidth + 1 : false})()")
        check(f'Sin desbordamiento horizontal en {width}px', not hscroll and dialog, f'htmlScroll={hscroll}, dialog={dialog}')
    page.set_viewport_size({'width':390,'height':844}); page.wait_for_timeout(100)
    page.locator('#e52RecipePrepToast').evaluate('(el) => el.remove()') if page.locator('#e52RecipePrepToast').count() else None
    artifact_dir = ROOT / 'tests' / 'artifacts'; artifact_dir.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(artifact_dir / 'e52-recipe-preparation-mobile.png'), full_page=True)
    page.locator('#e52CancelRecipePrep').click()

    # Account switch must block an operation before it reaches the RPC.
    page.locator('[data-e52-prepare-recipe]').click(); page.wait_for_selector('#e52RecipePrepForm')
    calls_before = page.evaluate('window.__rpcCalls.length')
    page.evaluate("window.currentUser={id:'user-b'}")
    page.locator('#e52RecipePrepForm button[type="submit"]').click()
    page.wait_for_function("document.querySelector('#e52RecipePrepToast')?.textContent.includes('La sesión cambió') || document.querySelector('#e52RecipePrepToast')?.textContent.includes('cuenta cambió')")
    check('Bloquea una confirmación si la cuenta cambia durante la revisión', page.evaluate(f'window.__rpcCalls.length==={calls_before}'))
    browser.close()

print('E52 browser audit:')
for name, ok, detail in checks:
    print(('PASS' if ok else 'FAIL') + ' | ' + name + (f' | {detail}' if detail else ''))
print(f'{sum(ok for _,ok,_ in checks)}/{len(checks)} passed')
if not all(ok for _,ok,_ in checks):
    raise SystemExit(1)
