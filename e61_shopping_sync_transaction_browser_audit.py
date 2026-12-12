#!/usr/bin/env python3
"""E61 browser audit: one RPC, atomic sync semantics and idempotent retry (mock Supabase)."""
import ast, json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE_AUDIT = ROOT / 'tests' / 'e27_shopping_review_browser_audit.py'
tree = ast.parse(BASE_AUDIT.read_text(encoding='utf-8'))
FIXTURE = None
for node in tree.body:
    if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == 'fixture' for t in node.targets):
        FIXTURE = ast.literal_eval(node.value)
        break
if FIXTURE is None:
    raise RuntimeError('No se pudo cargar el fixture base de compras E27.')
JS = (ROOT / 'js' / '62-nutrition-week-planner-shopping.js').read_text(encoding='utf-8')
CSS_FILES = [
    ROOT / 'css' / '83-nutrition-week-planner-shopping.css',
    ROOT / 'css' / '107-nutrition-shopping-workflow-e26.css',
    ROOT / 'css' / '108-nutrition-shopping-review-e27.css',
    ROOT / 'css' / '109-nutrition-shopping-recovery-e28.css',
    ROOT / 'css' / '131-nutrition-kitchen-shopping-handoff-e51.css',
]
RESULT = ROOT / 'tests' / 'artifacts' / 'e61' / 'shopping-sync-browser-audit.json'
checks = []
def check(name, passed, details=''):
    checks.append({'name': name, 'passed': bool(passed), 'details': str(details)})
    if not passed:
        raise AssertionError(f'{name}: {details}')

RPC_MOCK = r'''(() => {
  window.__rpcCallCount=0;
  window.__rpcMutationCount=0;
  window.__rpcKeys=[];
  window.__rpcLedger=new Map();
  window.__rpcLoseFirstAfterCommit=false;
  const originalEnsure=window.ensureSupabase;
  const cmp=(a,b)=>String(a??'')<String(b??'')?-1:String(a??'')>String(b??'')?1:0;
  const normMeals=x=>[...new Set((Array.isArray(x)?x:[]).map(String).filter(Boolean))].sort(cmp);
  function actualSnapshot(owner,week){
    return window.__shoppingRows.filter(r=>String(r.user_id)===String(owner)&&String(r.week_start)===String(week)).map(r=>{
      const q=r.quantity===null||r.quantity===undefined||String(r.quantity)===''?null:Number(r.quantity);
      const known=r.quantity_known!==false&&q!==null&&Number.isFinite(q)&&q>=0;
      return {id:String(r.id||''),item_key:String(r.item_key||''),name:String(r.name||''),brand:String(r.brand||''),quantity_known:known,quantity:known?Math.round(q*1000)/1000:null,unit:String(r.unit||''),preparation_state:String(r.preparation_state||'unspecified'),category:String(r.category||'Otros'),source:String(r.source||''),source_meals:normMeals(r.source_meals),checked:r.checked===true,active:r.active!==false};
    }).sort((a,b)=>cmp(a.item_key,b.item_key)||cmp(a.id,b.id));
  }
  function sameKnown(a,b){const qa=Number(a.quantity),qb=Number(b.quantity);const ka=a.quantity_known!==false&&Number.isFinite(qa)&&qa>=0;const kb=b.quantity_known!==false&&Number.isFinite(qb)&&qb>=0;return ka===kb&&(!ka||Math.abs(Math.round(qa*1000)/1000-Math.round(qb*1000)/1000)<0.0005)}
  window.ensureSupabase=async()=>{
    const c=await originalEnsure();
    const originalFrom=c.from.bind(c);
    c.from=(table)=>{
      const q=originalFrom(table);
      if(table==='nutrition_shopping_items' && q && typeof q.range==='function'){
        const originalRange=q.range.bind(q);
        q.range=(start,end)=>{
          if(window.__rpcFailNextRead){window.__rpcFailNextRead=false;return Promise.resolve({data:null,error:{message:'simulated post-commit list refresh failure'}})}
          return originalRange(start,end);
        };
      }
      return q;
    };
    c.rpc=async(name,args)=>{
      window.__rpcCallCount++;window.__rpcKeys.push(args.p_operation_key);
      if(name!=='nutrition_apply_weekly_shopping_sync_e61')return {data:null,error:{code:'42883',message:'function does not exist'}};
      const fingerprint=JSON.stringify(args);
      const prior=window.__rpcLedger.get(args.p_operation_key);
      if(prior){if(prior.fingerprint!==fingerprint)return {data:null,error:{code:'23505',message:'operation key reused'}};return {data:{...prior.result,replayed:true},error:null};}
      const owner=String(window.currentUser?.id||'');
      const actual=actualSnapshot(owner,args.p_week_start);
      if(JSON.stringify(actual)!==JSON.stringify(args.p_expected_rows))return {data:null,error:{code:'40001',message:'La lista de compras cambió desde la vista previa'}};
      const expectedIds=new Set(args.p_expected_rows.map(r=>String(r.id)));
      const wanted=new Set(args.p_desired_rows.map(r=>String(r.item_key)));
      let added=0,updated=0,reactivated=0,archived=0,preservedPurchased=0,preservedManual=0,unchanged=0,unknown=0;
      for(const d of args.p_desired_rows){
        const qKnown=d.quantity_known===true; if(!qKnown)unknown++;
        const row=window.__shoppingRows.find(r=>String(r.user_id)===owner&&String(r.week_start)===String(args.p_week_start)&&String(r.item_key)===String(d.item_key));
        const srcMeals=normMeals(d.source_meals);
        if(!row){window.__shoppingRows.push({id:'e61-'+(++window.__rpcMutationCount),user_id:owner,week_start:args.p_week_start,item_key:d.item_key,name:d.name,brand:d.brand||'',quantity:qKnown?Number(d.quantity):0,quantity_known:qKnown,unit:d.unit,preparation_state:d.preparation_state||'unspecified',category:d.category||'Otros',checked:false,source:'generated',source_meals:srcMeals,active:true,updated_at:'e61'});added++;continue;}
        if(row.source==='manual'){preservedManual++;continue;}
        if(row.source==='generated'&&row.checked===true&&!sameKnown(row,d)&&!args.p_update_purchased){preservedPurchased++;continue;}
        const next={name:d.name,brand:d.brand||'',quantity:qKnown?Number(d.quantity):0,quantity_known:qKnown,unit:d.unit,preparation_state:d.preparation_state||'unspecified',category:d.category||'Otros',source_meals:srcMeals,active:true,updated_at:'e61'};
        const changed=row.active===false||row.name!==next.name||row.brand!==next.brand||row.quantity_known!==next.quantity_known||(qKnown&&Number(row.quantity)!==next.quantity)||row.unit!==next.unit||row.preparation_state!==next.preparation_state||row.category!==next.category||JSON.stringify(normMeals(row.source_meals))!==JSON.stringify(srcMeals);
        if(!changed){unchanged++;continue;}
        const wasActive=row.active!==false;Object.assign(row,next);window.__rpcMutationCount++;if(!wasActive)reactivated++;else updated++;
      }
      // Same semantics as the database: archive only rows that were part of the locked preview.
      for(const row of window.__shoppingRows){
        if(String(row.user_id)!==owner||String(row.week_start)!==String(args.p_week_start)||row.source!=='generated'||row.active===false||row.checked===true||!expectedIds.has(String(row.id))||wanted.has(String(row.item_key)))continue;
        row.active=false;row.updated_at='e61';window.__rpcMutationCount++;archived++;
      }
      const result={ok:true,replayed:false,week_start:args.p_week_start,operation_key:args.p_operation_key,added_count:added,updated_count:updated,reactivated_count:reactivated,archived_count:archived,preserved_purchased_count:preservedPurchased,preserved_manual_count:preservedManual,matched_manual_count:preservedManual,unchanged_count:unchanged,unknown_quantity_count:unknown};
      window.__rpcLedger.set(args.p_operation_key,{fingerprint,result});
      if(window.__rpcLoseFirstAfterCommit){window.__rpcLoseFirstAfterCommit=false;return {data:null,error:{code:'FETCH_ERROR',message:'simulated response lost after server commit'}};}
      return {data:result,error:null};
    };
    return c;
  };
})();'''

RESULT.parent.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844})
    page.set_content('<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main id="nutritionPanel"><div class="nutrition-actions"></div></main></body></html>')
    for css in CSS_FILES:
        if css.exists(): page.add_style_tag(content=css.read_text(encoding='utf-8'))
    page.add_script_tag(content=FIXTURE)
    page.add_script_tag(content=RPC_MOCK)
    page.add_script_tag(content=JS)
    page.get_by_role('button',name='🛒 Lista de compras').click()
    page.get_by_role('dialog',name='Lista de compras').wait_for()
    # La lista abre en la semana actual; este fixture representa la semana 2026-10-19.
    page.locator('#nutritionShoppingWeekStart').fill('2026-10-19')
    page.wait_for_function("document.querySelectorAll('.nutrition-shopping-row').length===4")
    page.screenshot(path=str(RESULT.parent/'e61-shopping-list-mobile-initial.png'),full_page=True)

    # Preview and cancel must not call the transactional RPC.
    page.get_by_role('button',name='Generar desde el plan').click()
    review=page.get_by_role('region',name='Revisión de cambios de la lista de compras')
    review.wait_for(state='visible')
    check('preview precedes RPC or mutation',page.evaluate('window.__rpcCallCount===0&&window.__rpcMutationCount===0'))
    check('review describes planned changes', 'nuevos' in review.inner_text() and 'actualizaciones' in review.inner_text(), review.inner_text()[:500])
    review.get_by_role('button',name='Cancelar revisión').click()
    check('cancel leaves server untouched',page.evaluate('window.__rpcCallCount===0&&window.__rpcMutationCount===0'))

    # A stale preview is rejected client-side before RPC call.
    page.get_by_role('button',name='Generar desde el plan').click(); review.wait_for(state='visible')
    page.evaluate("window.__shoppingRows[0].quantity=123;window.__shoppingRows[0].updated_at='changed-other-device'")
    review.get_by_role('button',name='Aplicar cambios').click()
    page.get_by_text('El plan o la lista cambió mientras revisabas. No se aplicó esta propuesta.').wait_for()
    check('stale preview has no RPC write',page.evaluate('window.__rpcCallCount===0&&window.__rpcMutationCount===0'))

    # Refresh proposal; simulate a response lost after commit. Retry must replay ledger without second mutation.
    page.get_by_role('button',name='Generar desde el plan').click(); review.wait_for(state='visible')
    page.evaluate('window.__rpcLoseFirstAfterCommit=true')
    review.get_by_role('button',name='Aplicar cambios').click()
    page.get_by_role('button',name='Reintentar / comprobar resultado').wait_for(state='visible')
    first_key=page.evaluate('window.__rpcKeys[0]')
    first_mutations=page.evaluate('window.__rpcMutationCount')
    check('ambiguous response preserves preview and operation key',page.evaluate("window.__rpcCallCount===1&&window.__rpcMutationCount>0&&document.querySelector('.nutrition-shopping-review-e27')!==null"),str(page.evaluate('({calls:window.__rpcCallCount,mutations:window.__rpcMutationCount,key:window.__rpcKeys[0]})')))
    page.evaluate('window.__rpcFailNextRead=true')
    page.get_by_role('button',name='Reintentar / comprobar resultado').click()
    page.get_by_text('La sincronización se confirmó en el servidor, pero no se pudo recargar la lista en esta vista.').wait_for()
    check('retry reuses the same operation key',page.evaluate('window.__rpcKeys.length===2&&window.__rpcKeys[0]===window.__rpcKeys[1]'))
    check('retry replays result without a second write',page.evaluate(f'window.__rpcMutationCount==={first_mutations}&&window.__rpcLedger.size===1'),str(page.evaluate('({calls:window.__rpcCallCount,mutations:window.__rpcMutationCount,ledger:window.__rpcLedger.size})')))
    check('confirmed transaction is not misreported as uncommitted if list refresh fails', 'confirmó en el servidor' in page.locator('#nutritionShoppingStatus').inner_text() if page.locator('#nutritionShoppingStatus').count() else 'confirmó en el servidor' in ' '.join(page.locator('[role=status]').all_inner_texts()))
    rows=page.evaluate('window.__shoppingRows')
    oats=next(x for x in rows if x['item_key'].startswith('generated:avena'))
    milk=next(x for x in rows if x['item_key'].startswith('generated:leche'))
    bread=next(x for x in rows if x['name']=='Pan')
    banana=next(x for x in rows if x['name']=='Banana')
    manual=next(x for x in rows if x['name']=='Huevos')
    spices=next(x for x in rows if x['name']=='Especias')
    check('sync updates generated pending item', oats['quantity']==750 and oats['active'] is True, str(oats))
    check('purchased item keeps original quantity by default', milk['quantity']==1 and milk['checked'] is True, str(milk))
    check('obsolete generated pending item is archived, not deleted', bread['active'] is False and any(x['id']==bread['id'] for x in rows), str(bread))
    check('new product inserted and manual item preserved', banana['quantity']==3 and manual['active'] is True, str([banana,manual]))
    check('unknown quantity remains unknown', spices['quantity_known'] is False, str(spices))
    # Display stays usable at mobile and desktop widths.
    page.set_viewport_size({'width':320,'height':780})
    check('no horizontal overflow at 320px',page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),str(page.evaluate('({doc:document.documentElement.scrollWidth,viewport:innerWidth})')))
    page.set_viewport_size({'width':390,'height':844})
    check('no horizontal overflow at 390px',page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'))
    page.set_viewport_size({'width':768,'height':900})
    check('no horizontal overflow at 768px',page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'))
    page.set_viewport_size({'width':1440,'height':960})
    check('no horizontal overflow at 1440px',page.evaluate('document.documentElement.scrollWidth<=window.innerWidth'))
    page.screenshot(path=str(RESULT.parent/'e61-shopping-sync-desktop.png'),full_page=True)
    page.set_viewport_size({'width':390,'height':844})
    page.screenshot(path=str(RESULT.parent/'e61-shopping-sync-mobile.png'),full_page=True)
    browser.close()

RESULT.parent.mkdir(parents=True, exist_ok=True)
RESULT.write_text(json.dumps({'stage':'E61','checks':checks,'passed':sum(x['passed'] for x in checks),'failed':sum(not x['passed'] for x in checks)},indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(json.dumps({'checks':checks,'passed':sum(x['passed'] for x in checks),'failed':sum(not x['passed'] for x in checks)},indent=2,ensure_ascii=False))
