#!/usr/bin/env python3
"""E56 browser audit for explicit, snapshot-safe nutrition verification (mock data only)."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'tests/artifacts/e56'
ART.mkdir(parents=True,exist_ok=True)
REPORT=ART/'verification-review-audit.json'
SCREENSHOT=ART/'verification-review-mobile.png'
checks=[]; failures=[]
def record(name,passed,result=None):
    checks.append({'name':name,'passed':bool(passed),'result':result})
    if not passed: failures.append(name)
HTML='''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body class="light"><button id="nutritionHistoryBtn">Historial</button></body></html>'''
MOCK=r'''
window.currentUser={id:'user-a'};
window.__markCalls=[];
window.__foods=[
 {id:'f-1',user_id:'user-a',name:'Arroz integral',brand:'Marca Norte',source:'manual',data_source_label:'Etiqueta del envase',data_source_url:'https://example.test/arroz',nutrition_quality_status:'manual_unverified',nutrition_missing_fields:[],updated_at:'2026-10-21T12:00:00Z',calories_per_100g:151,protein_per_100g:3,carbs_per_100g:31,fat_per_100g:1,fiber_per_100g:4},
 {id:'f-2',user_id:'user-a',name:'Producto con advertencia',brand:'Marca Sur',source:'manual',data_source_label:'Etiqueta del envase',data_source_url:'https://example.test/producto',nutrition_quality_status:'manual_unverified',nutrition_missing_fields:[],updated_at:'2026-10-21T12:00:00Z',calories_per_100g:700,protein_per_100g:2,carbs_per_100g:2,fat_per_100g:2,fiber_per_100g:1},
 {id:'f-3',user_id:'user-a',name:'Producto con valor inválido',brand:'Marca X',source:'manual',data_source_label:'Etiqueta',nutrition_quality_status:'manual_unverified',nutrition_missing_fields:[],updated_at:'2026-10-21T12:00:00Z',calories_per_100g:-2,protein_per_100g:10,carbs_per_100g:20,fat_per_100g:8,fiber_per_100g:5},
 {id:'f-4',user_id:'user-a',name:'Producto incompleto',brand:'Marca Y',source:'manual',data_source_label:'Carga manual',nutrition_quality_status:'incomplete',nutrition_missing_fields:['fibra'],updated_at:'2026-10-21T12:00:00Z',calories_per_100g:110,protein_per_100g:5,carbs_per_100g:12,fat_per_100g:3,fiber_per_100g:null}
];
window.AgendaNutritionData={
 async loadNutritionQualityReport(options={}){return {userId:window.currentUser.id,foods:options.includeFoods===false?[]:window.__foods.map(x=>({...x,nutrition_missing_fields:[...(x.nutrition_missing_fields||[])]})),history:[],filteredHistory:[],historyRange:{from:options.from,to:options.to},loadedAt:new Date().toISOString()};},
 async markUserFoodVerified(id,options={}){window.__markCalls.push({id,uid:window.currentUser.id,snapshot:options.expectedSnapshot});if(window.currentUser.id!=='user-a')throw new Error('Cuenta cambió.');const row=window.__foods.find(x=>x.id===String(id));if(!row)throw new Error('Alimento no encontrado.');if(!options.expectedSnapshot||options.expectedSnapshot.updated_at!==row.updated_at)throw new Error('El alimento cambió desde que abriste el informe. Recargá y revisá los valores actuales.');if((row.nutrition_missing_fields||[]).length)throw new Error('Hay nutrientes faltantes.');for(const key of ['calories_per_100g','protein_per_100g','carbs_per_100g','fat_per_100g','fiber_per_100g'])if(row[key]===null||!Number.isFinite(Number(row[key]))||Number(row[key])<0)throw new Error('El valor nutricional no es válido.');row.nutrition_quality_status='user_verified';row.nutrition_verified_at='2026-10-22T12:00:00Z';row.updated_at='2026-10-22T12:00:01Z';return {ok:true};}
};
window.AgendaNutritionAdvanced={openCustomFood(){}};
'''
def main():
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
    page.set_content(HTML)
    for css in ['css/88-nutrition-quality-report.css','css/135-nutrition-quality-workbench-e55.css','css/136-nutrition-verification-review-e56.css']:
      page.add_style_tag(path=str(ROOT/css))
    page.add_script_tag(content=MOCK)
    page.add_script_tag(path=str(ROOT/'js/65-nutrition-quality-report.js'))
    page.evaluate('window.AgendaNutritionQualityReports.open()')
    page.wait_for_selector('#nutritionQualityFoodSearch')
    page.wait_for_function("document.querySelector('#nutritionQualityFoodFilterSummary')?.textContent.includes('4 alimento')")
    record('complete item offers an explicit review action',page.locator('[data-verify-food="f-1"]').count()==1)
    record('negative values are blocked from verification',page.locator('[data-verify-food="f-3"]').count()==0 and 'Completar datos antes de verificar' in page.locator('[data-quality-food="f-3"]').inner_text())
    record('nutrients declared missing block verification',page.locator('[data-verify-food="f-4"]').count()==0 and 'Completar datos antes de verificar' in page.locator('[data-quality-food="f-4"]').inner_text())
    # First open and cancel: must never write.
    page.locator('[data-verify-food="f-1"]').click()
    page.wait_for_selector('#nutritionQualityVerifyBackdrop')
    record('review dialog shows source and nutrient values', 'Etiqueta del envase' in page.locator('#nutritionQualityVerifyBackdrop').inner_text() and '151 kcal' in page.locator('#nutritionQualityVerifyBackdrop').inner_text())
    record('confirmation is disabled until the user checks the acknowledgement',page.locator('[data-verify-submit]').is_disabled() and page.evaluate("document.activeElement?.id==='nutritionQualityVerifyAcknowledged'"))
    page.locator('#nutritionQualityVerifyAcknowledged').check()
    record('explicit acknowledgement enables the final action',not page.locator('[data-verify-submit]').is_disabled())
    page.locator('[data-verify-cancel]').last.click()
    record('cancel closes the review without changing the food',page.locator('#nutritionQualityVerifyBackdrop').count()==0 and page.evaluate("window.__foods[0].nutrition_quality_status")=='manual_unverified' and page.evaluate('window.__markCalls.length')==0)
    # Warning details must be visible and explicitly acknowledged.
    page.locator('[data-verify-food="f-2"]').click();page.wait_for_selector('#nutritionQualityVerifyBackdrop')
    record('nutritional inconsistency is visible before verification',page.locator('.nutrition-quality-verify-warnings').count()==1 and 'Energía y macronutrientes' in page.locator('.nutrition-quality-verify-warnings').inner_text())
    page.locator('[data-verify-cancel]').last.click()
    # Simulate concurrent edit since report load; backend rejects snapshot without marking verified.
    page.locator('[data-verify-food="f-1"]').click();page.wait_for_selector('#nutritionQualityVerifyBackdrop')
    page.locator('#nutritionQualityVerifyAcknowledged').check()
    page.evaluate("window.__foods[0].updated_at='2026-10-22T11:59:00Z'")
    page.locator('[data-verify-submit]').click()
    page.wait_for_function("document.querySelector('#nutritionQualityVerifyError')?.textContent.includes('cambió desde que abriste')")
    record('stale report is rejected and does not mark the record verified',page.evaluate("window.__foods[0].nutrition_quality_status")=='manual_unverified' and 'cambió desde que abriste' in page.locator('#nutritionQualityVerifyError').inner_text())
    page.locator('[data-verify-cancel]').last.click()
    # Reload report and check account-switch protection at submit time.
    page.locator('#nutritionQualityReload').click()
    page.wait_for_function("document.querySelector('#nutritionQualityStatus')?.textContent.includes('Se revisaron')")
    page.locator('[data-verify-food="f-1"]').click();page.wait_for_selector('#nutritionQualityVerifyBackdrop')
    page.locator('#nutritionQualityVerifyAcknowledged').check()
    count_before=page.evaluate('window.__markCalls.length')
    page.evaluate("window.currentUser={id:'user-b'}")
    page.locator('[data-verify-submit]').click()
    record('account switch before submit blocks the write','La cuenta cambió' in page.locator('#nutritionQualityVerifyError').inner_text() and page.evaluate('window.__markCalls.length')==count_before)
    page.evaluate("window.currentUser={id:'user-a'}")
    page.locator('[data-verify-cancel]').last.click()
    # Fresh report and successful, explicit verification.
    page.locator('#nutritionQualityReload').click()
    page.wait_for_function("document.querySelector('#nutritionQualityStatus')?.textContent.includes('Se revisaron')")
    page.locator('[data-verify-food="f-1"]').click();page.wait_for_selector('#nutritionQualityVerifyBackdrop')
    page.locator('#nutritionQualityVerifyAcknowledged').check()
    page.locator('[data-verify-submit]').click()
    page.wait_for_function("document.querySelector('#nutritionQualityStatus')?.textContent.includes('Se registró tu revisión')")
    record('fresh explicit confirmation is stored and report refreshes',page.evaluate("window.__foods[0].nutrition_quality_status")=='user_verified' and page.locator('#nutritionQualityVerifyBackdrop').count()==0 and page.evaluate('window.__markCalls.length')==2)
    # six responsive breakpoints with the review dialogue open using the warning-capable item
    page.locator('[data-verify-food="f-2"]').click();page.wait_for_selector('#nutritionQualityVerifyBackdrop')
    widths=[]
    for width in [320,360,390,768,1024,1440]:
      page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(20)
      widths.append(page.evaluate("({width:innerWidth,document:document.documentElement.scrollWidth,dialog:document.querySelector('.nutrition-quality-verify-dialog')?.scrollWidth,client:document.querySelector('.nutrition-quality-verify-dialog')?.clientWidth})"))
    record('review dialog avoids horizontal document overflow at six widths',all(m['document']<=m['width']+1 for m in widths),widths)
    record('dialog has named accessible semantics',page.locator('.nutrition-quality-verify-dialog[role="dialog"][aria-modal="true"][aria-labelledby]').count()==1)
    page.set_viewport_size({'width':390,'height':1024});page.wait_for_timeout(40);page.screenshot(path=str(SCREENSHOT),full_page=False)
    summary={'checks':checks,'passed':sum(item['passed'] for item in checks),'total':len(checks),'failures':failures,'widths':widths}
    REPORT.write_text(json.dumps(summary,ensure_ascii=False,indent=2))
    browser.close()
  print(json.dumps({'passed':sum(item['passed'] for item in checks),'total':len(checks),'failures':failures},ensure_ascii=False))
  if failures: raise SystemExit(1)
if __name__=='__main__': main()
