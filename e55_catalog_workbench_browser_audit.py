#!/usr/bin/env python3
"""E55 browser audit for searchable, filterable nutrition-quality workbench. Uses mocked data only."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'tests/artifacts/e55'
ART.mkdir(parents=True,exist_ok=True)
REPORT=ART/'catalog-workbench-audit.json'
SCREENSHOT=ART/'catalog-workbench-mobile.png'
checks=[]; failures=[]
def record(name,passed,result=None):
    checks.append({'name':name,'passed':bool(passed),'result':result})
    if not passed: failures.append(name)

HTML='''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body class="light"><button id="nutritionHistoryBtn">Historial</button></body></html>'''
MOCK=r'''
window.currentUser={id:'user-a'};
window.__openedFood=null;
window.__loadAccounts=[];
const foods=[
 {id:'hf-1',user_id:'user-a',name:'Harina integral',brand:'Molino Norte',source:'manual',data_source_label:'Etiqueta del envase',data_source_url:'https://example.test/harina',nutrition_quality_status:'user_verified',nutrition_missing_fields:[],nutrition_verified_at:'2026-10-20T12:00:00Z',updated_at:'2026-10-20T12:00:00Z',calories_per_100g:192,protein_per_100g:10,carbs_per_100g:20,fat_per_100g:8,fiber_per_100g:5},
 {id:'hf-2',user_id:'user-a',name:'Yogur natural',brand:'Lácteos del Sur',source:'manual',data_source_label:'Carga manual',nutrition_quality_status:'manual_unverified',nutrition_missing_fields:[],updated_at:'2026-10-21T12:00:00Z',calories_per_100g:120,protein_per_100g:5,carbs_per_100g:15,fat_per_100g:3,fiber_per_100g:0},
 {id:'hf-3',user_id:'user-a',name:'Avena',brand:'A granel',source:'manual',data_source_label:'Carga manual',nutrition_quality_status:'incomplete',nutrition_missing_fields:['grasas'],updated_at:'2026-10-19T12:00:00Z',calories_per_100g:380,protein_per_100g:13,carbs_per_100g:68,fat_per_100g:null,fiber_per_100g:10},
 {id:'hf-4',user_id:'user-a',name:'Producto raro',brand:'Marca X',source:'manual',data_source_label:'Etiqueta del envase',nutrition_quality_status:'user_verified',nutrition_missing_fields:[],nutrition_verified_at:'2026-10-20T12:00:00Z',updated_at:'2026-10-20T12:00:00Z',calories_per_100g:-2,protein_per_100g:10,carbs_per_100g:20,fat_per_100g:8,fiber_per_100g:5}
];
window.AgendaNutritionData={
 async loadNutritionQualityReport(options={}){return {userId:window.currentUser.id,foods:options.includeFoods===false?[]:foods.map(x=>({...x})),history:[],filteredHistory:[],historyRange:{from:options.from,to:options.to},loadedAt:new Date().toISOString()};},
 async loadUserFoods(){window.__loadAccounts.push(window.currentUser.id);return foods.map(x=>({id:x.external_id||x.id,userFoodId:x.id,name:x.name,brand:x.brand,source:'Mis alimentos',sourceType:'user_food',recordSource:'manual',externalId:x.external_id||x.id,fingerprint:'fp-'+x.id,unit:'g',preparationState:'unspecified',densityGPerMl:null,gramsPerUnit:null,gramsPerPortion:null,servingQuantity:100,servingSize:'Porción habitual',calories:x.calories_per_100g,protein:x.protein_per_100g,carbs:x.carbs_per_100g,fat:x.fat_per_100g,fiber:x.fiber_per_100g,nutritionQualityStatus:x.nutrition_quality_status,nutritionMissing:x.nutrition_missing_fields,nutritionVerifiedAt:x.nutrition_verified_at,isGeneric:false}));},
 async loadUserFoodById(id){window.__loadAccounts.push(window.currentUser.id);const x=foods.find(item=>item.id===String(id));return x?{id:x.external_id||x.id,userFoodId:x.id,name:x.name,brand:x.brand,source:'Mis alimentos',sourceType:'user_food',recordSource:'manual',externalId:x.external_id||x.id,fingerprint:'fp-'+x.id,unit:'g',preparationState:'unspecified',densityGPerMl:null,gramsPerUnit:null,gramsPerPortion:null,servingQuantity:100,servingSize:'Porción habitual',calories:x.calories_per_100g,protein:x.protein_per_100g,carbs:x.carbs_per_100g,fat:x.fat_per_100g,fiber:x.fiber_per_100g,nutritionQualityStatus:x.nutrition_quality_status,nutritionMissing:x.nutrition_missing_fields,nutritionVerifiedAt:x.nutrition_verified_at,isGeneric:false}:null;},
 async markUserFoodVerified(){return {ok:true}}
};
window.AgendaNutritionAdvanced={openCustomFood(food){window.__openedFood={...food};const node=document.createElement('div');node.id='mockRecipeEditor';node.textContent='Editor: '+food.name;document.body.appendChild(node);}};
window.confirm=()=>true;
'''
def main():
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
    page.set_content(HTML)
    page.add_style_tag(path=str(ROOT/'css/88-nutrition-quality-report.css'))
    page.add_style_tag(path=str(ROOT/'css/135-nutrition-quality-workbench-e55.css'))
    page.add_script_tag(content=MOCK)
    page.add_script_tag(path=str(ROOT/'js/65-nutrition-quality-report.js'))
    page.evaluate('window.AgendaNutritionQualityReports.open()')
    page.wait_for_selector('#nutritionQualityFoodSearch')
    page.wait_for_function("document.querySelector('#nutritionQualityFoodFilterSummary')?.textContent.includes('4 alimento')")
    record('workbench opens inside existing quality report with all foods visible',page.locator('[data-quality-food]').count()==4,page.locator('#nutritionQualityFoodFilterSummary').inner_text())
    page.locator('#nutritionQualityFoodSearch').fill('avena')
    record('search filters by food name immediately',page.locator('[data-quality-food]').count()==1 and page.locator('[data-quality-food]').inner_text().contains('Avena') if False else page.locator('[data-quality-food]').count()==1 and 'Avena' in page.locator('[data-quality-food]').inner_text())
    page.locator('#nutritionQualityFoodSearch').fill('')
    page.locator('#nutritionQualityFoodFilter').select_option('incomplete')
    record('incomplete filter shows only entries with missing nutritional data',page.locator('[data-quality-food]').count()==1 and 'Avena' in page.locator('[data-quality-food]').inner_text())
    page.locator('#nutritionQualityFoodFilter').select_option('unverified')
    names=page.locator('[data-quality-food]').all_inner_texts()
    record('unverified filter excludes entries already marked user-verified, even if they have separate alerts',len(names)==2 and any('Avena' in x for x in names) and any('Yogur natural' in x for x in names) and not any('Producto raro' in x for x in names))
    page.locator('#nutritionQualityFoodFilter').select_option('needs_attention')
    names=page.locator('[data-quality-food]').all_inner_texts()
    record('attention queue includes unverified and verified entries with audit errors, but not clean verified item',len(names)==3 and any('Yogur natural' in x for x in names) and any('Avena' in x for x in names) and any('Producto raro' in x for x in names) and not any('Harina integral' in x for x in names),names)
    page.locator('#nutritionQualityFoodFilter').select_option('with_alerts')
    names=page.locator('[data-quality-food]').all_inner_texts()
    record('alert filter prioritizes errors ahead of warnings',len(names)>=2 and 'Producto raro' in names[0] and all('alerta(s) orientativa(s)' in x for x in names),names)
    page.locator('#nutritionQualityFoodFilter').select_option('all')
    page.locator('#nutritionQualityFoodSort').select_option('name')
    names=[x.split('\n')[0] for x in page.locator('.nutrition-quality-food-main strong').all_inner_texts()]
    record('alphabetic sort is predictable',names==['Avena','Harina integral','Producto raro','Yogur natural'],names)
    # A session switch during the edit lookup must not open an editor for stale results.
    page.evaluate('''() => {window.__originalLoadFoodById=window.AgendaNutritionData.loadUserFoodById;window.AgendaNutritionData.loadUserFoodById=()=>new Promise(resolve=>{window.__releaseFoods=resolve});}''')
    page.locator('[data-edit-food="hf-3"]').click()
    page.wait_for_function("typeof window.__releaseFoods === 'function'")
    page.evaluate("window.currentUser={id:'user-b'};window.__releaseFoods([])")
    page.wait_for_function("document.querySelector('#nutritionQualityStatus')?.textContent.includes('La cuenta cambió')")
    record('account switch during quick-edit lookup keeps report open and does not open editor',page.locator('#nutritionQualityOverlay').count()==1 and page.locator('#mockRecipeEditor').count()==0)
    page.evaluate("window.currentUser={id:'user-a'};window.AgendaNutritionData.loadUserFoodById=window.__originalLoadFoodById")
    # Direct editing re-fetches the account-owned normalized record, closes the report, and opens the standard editor.
    page.locator('[data-edit-food="hf-3"]').click()
    page.wait_for_selector('#mockRecipeEditor')
    opened=page.evaluate('window.__openedFood')
    record('edit shortcut reloads the exact account-owned food before opening the editor',opened and opened.get('userFoodId')=='hf-3' and opened.get('name')=='Avena' and page.locator('#nutritionQualityOverlay').count()==0,opened)
    record('edit lookup scopes to the active account',page.evaluate("window.__loadAccounts.length>=1 && window.__loadAccounts.every(uid=>uid==='user-a')"),page.evaluate('window.__loadAccounts'))
    # Responsive audit with the real panel open.
    page.evaluate("window.AgendaNutritionQualityReports.open()")
    page.wait_for_selector('#nutritionQualityFoodSearch')
    widths=[]
    for w in [320,360,390,768,1024,1440]:
      page.set_viewport_size({'width':w,'height':844})
      page.wait_for_timeout(20)
      metrics=page.evaluate("({w:innerWidth,doc:document.documentElement.scrollWidth,dlg:document.querySelector('.nutrition-quality-dialog')?.scrollWidth,client:document.querySelector('.nutrition-quality-dialog')?.clientWidth})")
      widths.append(metrics)
    record('responsive layout avoids document horizontal overflow at six breakpoints',all(x['doc']<=x['w']+1 for x in widths),widths)
    record('filters and edit buttons remain reachable on mobile',page.locator('#nutritionQualityFoodSearch').is_visible() and page.locator('#nutritionQualityFoodFilter').is_visible() and page.locator('[data-edit-food]').first.is_visible())
    page.set_viewport_size({'width':390,'height':844})
    page.locator('#nutritionQualityFoodSearch').scroll_into_view_if_needed()
    page.screenshot(path=str(SCREENSHOT),full_page=False)
    summary={'checks':checks,'passed':sum(x['passed'] for x in checks),'total':len(checks),'failures':failures,'widths':widths}
    REPORT.write_text(json.dumps(summary,ensure_ascii=False,indent=2))
    browser.close()
  print(json.dumps({'passed':sum(x['passed'] for x in checks),'total':len(checks),'failures':failures},ensure_ascii=False))
  if failures: raise SystemExit(1)
if __name__=='__main__': main()
