#!/usr/bin/env python3
"""E58 audit history browser test using a controlled in-memory Supabase provider."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'tests'/'artifacts'/'e58'; ART.mkdir(parents=True,exist_ok=True)
REPORT=ART/'food-quality-history-audit.json'; SCREENSHOT=ART/'food-quality-history-mobile.png'
checks=[]; failures=[]
def record(name,passed,result=None):
    checks.append({'name':name,'passed':bool(passed),'result':result})
    if not passed: failures.append(name)
HTML='''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body class="light"><button id="nutritionHistoryBtn">Historial</button></body></html>'''
MOCK=r'''
window.currentUser={id:'user-a'};window.__historyCalls=[];window.__historyFailure='';window.__switchAccountDuringHistory=false;
window.__foods=[{id:'food-1',user_id:'user-a',name:'Yogur natural',brand:'Marca Norte',source:'manual',data_source_label:'Etiqueta actual',data_source_url:'https://example.test/yogur',nutrition_quality_status:'user_verified',nutrition_missing_fields:[],nutrition_verified_at:'2026-10-22T10:00:00Z',updated_at:'2026-10-22T10:00:00Z',calories_per_100g:120,protein_per_100g:4,carbs_per_100g:20,fat_per_100g:1,fiber_per_100g:0}];
window.__events=[
{id:3,user_id:'user-a',user_food_id:'food-1',food_name:'Yogur natural',operation:'updated',changed_by:'user-a',changed_at:'2026-10-22T12:00:00Z',changed_fields:['calories_per_100g','data_source_label'],before_snapshot:{calories_per_100g:151,data_source_label:'Open Food Facts'},after_snapshot:{calories_per_100g:120,data_source_label:'Etiqueta actual'}},
{id:2,user_id:'user-a',user_food_id:'food-1',food_name:'Yogur natural',operation:'created',changed_by:'user-a',changed_at:'2026-10-21T12:00:00Z',changed_fields:['name','calories_per_100g','brand'],before_snapshot:null,after_snapshot:{name:'Yogur natural',brand:'Marca Norte',calories_per_100g:151}},
{id:1,user_id:'user-a',user_food_id:'gone-food',food_name:'Alimento eliminado',operation:'deleted',changed_by:null,changed_at:'2026-10-20T12:00:00Z',changed_fields:['name','calories_per_100g'],before_snapshot:{name:'Alimento eliminado',calories_per_100g:80},after_snapshot:null}
];
window.AgendaNutritionData={
 async loadNutritionQualityReport(options={}){return {userId:window.currentUser.id,foods:options.includeFoods===false?[]:window.__foods.filter(x=>x.user_id===window.currentUser.id).map(x=>({...x})),history:[],filteredHistory:[],historyRange:{from:options.from,to:options.to},loadedAt:new Date().toISOString()};},
 async loadFoodQualityHistory(options={}){const uid=window.currentUser.id;window.__historyCalls.push({...options,uid});await new Promise(r=>setTimeout(r,15));if(window.__historyFailure)throw new Error(window.__historyFailure);if(window.__switchAccountDuringHistory){window.currentUser={id:'user-b'};window.__switchAccountDuringHistory=false;}if(window.currentUser.id!==uid)throw new Error('La cuenta activa cambió durante la consulta.');return window.__events.filter(x=>x.user_id===uid&&(!options.userFoodId||x.user_food_id===options.userFoodId)).slice(0,options.limit||100);}
};
window.AgendaNutritionLabelTranscriptionE57={close(){return false},handleKeydown(){return false}};
window.AgendaNutritionAdvanced={openCustomFood(){}};
'''
def main():
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
    page.set_default_timeout(8000)
    page.set_content(HTML)
    for css in ['css/88-nutrition-quality-report.css','css/135-nutrition-quality-workbench-e55.css','css/136-nutrition-verification-review-e56.css','css/137-nutrition-label-transcription-e57.css','css/138-nutrition-food-quality-history-e58.css']:
      page.add_style_tag(path=str(ROOT/css))
    page.add_script_tag(content=MOCK)
    page.add_script_tag(path=str(ROOT/'js/65-nutrition-quality-report.js'))
    page.add_script_tag(path=str(ROOT/'js/85-nutrition-food-quality-history-e58.js'))
    page.evaluate('window.AgendaNutritionQualityReports.open()')
    page.wait_for_selector('#nutritionQualityOpenChangeHistory')
    page.wait_for_function("document.querySelector('#nutritionQualityFoodFilterSummary')?.textContent.includes('1 coincidencia') || document.querySelector('#nutritionQualityFoods')?.textContent.includes('Yogur natural')")
    record('report exposes both the global history button and per-food history action',page.locator('#nutritionQualityOpenChangeHistory').count()==1 and page.locator('[data-food-history="food-1"]').count()==1)
    page.locator('[data-food-history="food-1"]').click();page.wait_for_selector('#e58-history-backdrop');page.wait_for_function("document.querySelector('#e58-list')?.textContent.includes('Yogur natural')")
    record('per-food history query is scoped to selected food and active account',page.evaluate("window.__historyCalls[0].userFoodId==='food-1' && window.__historyCalls[0].uid==='user-a'") and page.locator('.e58-event').count()==2)
    record('update event clearly compares previous and new values', '151' in page.locator('.e58-event').first.inner_text() and '120' in page.locator('.e58-event').first.inner_text() and 'Etiqueta actual' in page.locator('.e58-event').first.inner_text())
    record('historical creation is rendered with the first captured values',page.locator('.e58-op-created').count()==1 and 'Creación de alimento' in page.locator('.e58-op-created').inner_text())
    page.locator('#e58-operation').select_option('created')
    record('operation filter changes visible entries without another database write',page.locator('.e58-event').count()==1 and page.evaluate('window.__historyCalls.length')==1)
    page.locator('#e58-operation').select_option('all');page.locator('#e58-search').fill('calorías')
    record('search filters audit fields by readable field label',page.locator('.e58-event').count()==2)
    page.locator('#e58-search').fill('');page.locator('[data-e58-close]').click();page.wait_for_selector('#e58-history-backdrop',state='detached')
    page.locator('#nutritionQualityOpenChangeHistory').click();page.wait_for_selector('#e58-history-backdrop');page.wait_for_function("document.querySelector('#e58-list')?.textContent.includes('Alimento eliminado')")
    record('global history includes deleted food records and keeps the ledger read-only',page.locator('.e58-op-deleted').count()==1 and page.locator('.e58-dialog input').count()==3)
    widths=[]
    for width in [320,360,390,768,1024,1440]:
      page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(20)
      widths.append(page.evaluate("({width:innerWidth,doc:document.documentElement.scrollWidth,dialog:document.querySelector('.e58-dialog')?.scrollWidth,client:document.querySelector('.e58-dialog')?.clientWidth})"))
    record('history dialog avoids horizontal page overflow at six viewport widths',all(x['doc']<=x['width']+1 for x in widths),widths)
    page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(SCREENSHOT),full_page=False)
    page.keyboard.press('Escape')
    record('Escape closes history only and leaves the parent quality report open',page.locator('#e58-history-backdrop').count()==0 and page.locator('#nutritionQualityOverlay').count()==1)
    # Installation/not-installed response.
    page.evaluate("(()=>{window.AgendaNutritionData.loadFoodQualityHistory=async()=>{throw new Error('El historial no está instalado todavía. Ejecutá sql/37-nutrition-food-quality-history-e58.sql y verificá con sql/38-nutrition-food-quality-history-postcheck-e58.sql.')};return true})()")
    page.locator('#nutritionQualityOpenChangeHistory').click();page.wait_for_selector('#e58-history-backdrop');page.wait_for_function("document.querySelector('#e58-status')?.textContent.includes('sql/37-')")
    record('missing migration produces explicit, actionable setup message', 'sql/37-nutrition-food-quality-history-e58.sql' in page.locator('#e58-status').inner_text())
    page.keyboard.press('Escape')
    # Account change during pending request must discard result.
    page.evaluate("(()=>{window.AgendaNutritionData.loadFoodQualityHistory=async()=>{await new Promise(r=>setTimeout(r,50));window.currentUser={id:'user-b'};return window.__events};return true})()")
    page.evaluate("window.currentUser={id:'user-a'}")
    page.locator('#nutritionQualityOpenChangeHistory').click();page.wait_for_selector('#e58-history-backdrop');page.wait_for_function("document.querySelector('#e58-status')?.textContent.includes('cuenta cambió')")
    record('account switch during query discards stale results',page.locator('.e58-event').count()==0 and 'cuenta cambió' in page.locator('#e58-status').inner_text())
    page.evaluate("window.currentUser={id:'user-a'}")
    result={'checks':checks,'passed':sum(1 for x in checks if x['passed']),'total':len(checks),'failures':failures,'widths':widths}
    REPORT.write_text(json.dumps(result,ensure_ascii=False,indent=2));browser.close()
  print(json.dumps({'passed':sum(1 for x in checks if x['passed']),'total':len(checks),'failures':failures},ensure_ascii=False))
  if failures:raise SystemExit(1)
if __name__=='__main__':main()
