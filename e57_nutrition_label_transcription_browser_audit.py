#!/usr/bin/env python3
"""E57 browser audit for label transcription. Uses an in-memory Supabase mock only."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'tests'/'artifacts'/'e57'; ART.mkdir(parents=True,exist_ok=True)
REPORT=ART/'label-transcription-audit.json'; SCREENSHOT=ART/'label-transcription-mobile.png'
checks=[]; failures=[]
def record(name,passed,result=None):
    checks.append({'name':name,'passed':bool(passed),'result':result})
    if not passed: failures.append(name)
HTML='''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body class="light"><button id="nutritionHistoryBtn">Historial</button></body></html>'''
MOCK=r'''
window.currentUser={id:'user-a'};window.__writes=[];
window.__foods=[
 {id:'f-1',user_id:'user-a',name:'Yogur natural',brand:'Marca Norte',source:'manual',data_source_label:'Carga manual',data_source_url:'',nutrition_quality_status:'manual_unverified',nutrition_missing_fields:[],updated_at:'2026-10-22T12:00:00.000Z',calories_per_100g:151,protein_per_100g:3,carbs_per_100g:31,fat_per_100g:1,fiber_per_100g:4},
 {id:'f-2',user_id:'user-a',name:'Bebida de avena',brand:'Marca Sur',source:'manual',data_source_label:'Carga manual',data_source_url:'',nutrition_quality_status:'incomplete',nutrition_missing_fields:['Fibra g'],updated_at:'2026-10-22T12:00:00.000Z',calories_per_100g:45,protein_per_100g:1.2,carbs_per_100g:6,fat_per_100g:1.5,fiber_per_100g:null}
];
window.AgendaNutritionData={
 async loadNutritionQualityReport(options={}){if(window.currentUser.id!=='user-a')throw new Error('Cuenta no habilitada para mock');return {userId:window.currentUser.id,foods:options.includeFoods===false?[]:window.__foods.filter(x=>x.user_id===window.currentUser.id).map(x=>({...x,nutrition_missing_fields:[...(x.nutrition_missing_fields||[])]})),history:[],filteredHistory:[],historyRange:{from:options.from,to:options.to},loadedAt:new Date().toISOString()};},
 async applyNutritionLabelTranscription(id,options={}){window.__writes.push({id,uid:window.currentUser.id,options:JSON.parse(JSON.stringify(options))});if(window.currentUser.id!=='user-a')throw new Error('La cuenta activa cambió.');const row=window.__foods.find(x=>x.id===String(id)&&x.user_id===window.currentUser.id);if(!row)throw new Error('No se encontró el alimento.');if(!options.expectedSnapshot||options.expectedSnapshot.updated_at!==row.updated_at)throw new Error('El alimento cambió desde que abriste la transcripción.');if(options.confirmed!==true)throw new Error('Falta confirmación.');for(const key of ['calories_per_100g','protein_per_100g','carbs_per_100g','fat_per_100g','fiber_per_100g']){const value=options.valuesPer100g[key];if(options.missingFields.includes(({calories_per_100g:'Calorías kcal',protein_per_100g:'Proteínas g',carbs_per_100g:'Carbohidratos g',fat_per_100g:'Grasas g',fiber_per_100g:'Fibra g'})[key]))continue;if(!Number.isFinite(Number(value))||Number(value)<0)throw new Error('Valor inválido');}
 for(const key of ['calories_per_100g','protein_per_100g','carbs_per_100g','fat_per_100g','fiber_per_100g']){const label=({calories_per_100g:'Calorías kcal',protein_per_100g:'Proteínas g',carbs_per_100g:'Carbohidratos g',fat_per_100g:'Grasas g',fiber_per_100g:'Fibra g'})[key];if(options.missingFields.includes(label)){if(row[key]!==null&&row[key]!==undefined&&!(Number.isFinite(Number(row[key]))&&Number(row[key])>=0))row[key]=null;}else row[key]=Number(options.valuesPer100g[key]);}
 row.nutrition_missing_fields=[...options.missingFields];row.nutrition_quality_status=row.nutrition_missing_fields.length?'incomplete':'user_verified';row.nutrition_verified_at=row.nutrition_missing_fields.length?null:'2026-10-22T17:00:00.000Z';row.data_source_label=options.sourceLabel;row.data_source_url=options.sourceUrl;row.updated_at=new Date(Date.parse(row.updated_at)+1000).toISOString();return {ok:true,status:row.nutrition_quality_status};}
};
window.AgendaNutritionAdvanced={openCustomFood(){}};
'''
def main():
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
    page.set_content(HTML)
    for css in ['css/88-nutrition-quality-report.css','css/135-nutrition-quality-workbench-e55.css','css/136-nutrition-verification-review-e56.css','css/137-nutrition-label-transcription-e57.css']:
      page.add_style_tag(path=str(ROOT/css))
    page.add_script_tag(content=MOCK)
    page.add_script_tag(path=str(ROOT/'js/65-nutrition-quality-report.js'))
    page.add_script_tag(path=str(ROOT/'js/84-nutrition-label-transcription-e57.js'))
    page.evaluate('window.AgendaNutritionQualityReports.open()')
    page.wait_for_selector('#nutritionQualityFoodSearch')
    page.wait_for_function("document.querySelector('#nutritionQualityFoodFilterSummary')?.textContent.includes('2 alimento')")
    record('each owned food offers the new label transcription action',page.locator('[data-label-correction="f-1"]').count()==1 and page.locator('[data-label-correction="f-2"]').count()==1)
    page.locator('[data-label-correction="f-1"]').click();page.wait_for_selector('#e57-label-transcription-backdrop')
    record('transcription dialogue shows current provenance before it can be replaced',page.locator('.e57-dialog[role="dialog"][aria-modal="true"]').count()==1 and '151' in page.locator('[data-e57-preview]').inner_text() and page.locator('[data-e57-source-label]').input_value()=='Etiqueta del envase' and 'Carga manual' in page.locator('.e57-existing-source').inner_text())
    record('save remains disabled until explicit confirmation',page.locator('[data-e57-submit]').is_disabled())
    page.locator('[data-e57-value="calories_per_100g"]').fill('160')
    record('new values generate a visible difference before writing','160 kcal' in page.locator('[data-e57-preview]').inner_text() and 'Cambio' not in page.locator('[data-e57-preview]').inner_text())
    page.locator('[data-e57-close]').first.click()
    record('cancel has no write side effect',page.evaluate('window.__writes.length')==0 and page.evaluate("window.__foods[0].calories_per_100g") == 151)
    # Portion-based conversion and successful save.
    page.locator('[data-label-correction="f-1"]').click();page.wait_for_selector('#e57-label-transcription-backdrop')
    page.locator('[name="e57-basis"][value="portion"]').check()
    page.locator('[data-e57-portion]').fill('50')
    for key,value in [('calories_per_100g','75'),('protein_per_100g','2'),('carbs_per_100g','15'),('fat_per_100g','0.5'),('fiber_per_100g','2')]:page.locator(f'[data-e57-value="{key}"]').fill(value)
    page.locator('[data-e57-source-label]').fill('Etiqueta trasera del envase')
    preview=page.locator('[data-e57-preview]').inner_text()
    record('per-portion values convert to expected per-100-g comparison',all(x in preview for x in ['150 kcal','4 g','30 g','1 g']) and 'FIBRA' in preview,preview)
    page.locator('[data-e57-ack]').check()
    record('explicit transcription acknowledgement enables save',not page.locator('[data-e57-submit]').is_disabled())
    page.locator('[data-e57-submit]').click()
    page.wait_for_function("document.querySelector('#nutritionQualityStatus')?.textContent.includes('Se corrigieron los datos')")
    record('save corrects values, updates provenance and marks complete data user-verified',page.evaluate("window.__foods[0].calories_per_100g") == 150 and page.evaluate("window.__foods[0].protein_per_100g") == 4 and page.evaluate("window.__foods[0].nutrition_quality_status")=='user_verified' and page.evaluate("window.__foods[0].data_source_label")=='Etiqueta trasera del envase')
    # Unknown field stays a missing/unknown; old value must not be interpreted as confirmed.
    page.locator('[data-label-correction="f-1"]').click();page.wait_for_selector('#e57-label-transcription-backdrop')
    page.locator('[data-e57-missing="fiber_per_100g"]').check()
    page.locator('[data-e57-ack]').check()
    page.locator('[data-e57-submit]').click()
    page.wait_for_function("document.querySelector('#nutritionQualityStatus')?.textContent.includes('sigue incompleta')")
    record('undisclosed nutrient remains flagged incomplete and gets no verification timestamp',page.evaluate("window.__foods[0].nutrition_quality_status")=='incomplete' and 'Fibra g' in page.evaluate("window.__foods[0].nutrition_missing_fields") and page.evaluate("window.__foods[0].nutrition_verified_at") is None)
    # An invalid source URL must prevent submission.
    page.locator('[data-label-correction="f-1"]').click();page.wait_for_selector('#e57-label-transcription-backdrop')
    page.locator('[data-e57-source-url]').fill('javascript:alert(1)');page.locator('[data-e57-ack]').check()
    record('unsafe URL is rejected before persistence',page.locator('[data-e57-submit]').is_disabled() and 'http://' in page.locator('[data-e57-warnings]').inner_text())
    page.locator('[data-e57-close]').first.click()
    # Concurrency: stale timestamp in another tab makes the write fail.
    page.locator('[data-label-correction="f-1"]').click();page.wait_for_selector('#e57-label-transcription-backdrop')
    page.locator('[data-e57-ack]').check();before=page.evaluate('window.__writes.length')
    page.evaluate("window.__foods[0].updated_at='2026-10-22T20:00:00.000Z'")
    page.locator('[data-e57-submit]').click();page.wait_for_function("document.querySelector('[data-e57-error]')?.textContent.includes('cambió desde que abriste')")
    record('stale transcription is rejected without modifying the row',page.evaluate('window.__writes.length')==before+1 and 'cambió desde que abriste' in page.locator('[data-e57-error]').inner_text())
    page.locator('[data-e57-close]').first.click()
    # Account change before submit blocks write.
    page.locator('[data-label-correction="f-1"]').click();page.wait_for_selector('#e57-label-transcription-backdrop');page.locator('[data-e57-ack]').check();count=page.evaluate('window.__writes.length');page.evaluate("window.currentUser={id:'user-b'}");page.locator('[data-e57-submit]').click()
    record('account switch prevents writing',page.evaluate('window.__writes.length')==count and 'cuenta cambió' in page.locator('[data-e57-error]').inner_text())
    page.evaluate("window.currentUser={id:'user-a'}");page.locator('[data-e57-close]').first.click()
    # Six viewport widths and accessibility structure.
    page.locator('[data-label-correction="f-2"]').click();page.wait_for_selector('#e57-label-transcription-backdrop')
    widths=[]
    for width in [320,360,390,768,1024,1440]:
      page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(20)
      widths.append(page.evaluate("({width:innerWidth,document:document.documentElement.scrollWidth,dialog:document.querySelector('.e57-dialog')?.scrollWidth,client:document.querySelector('.e57-dialog')?.clientWidth})"))
    record('dialog avoids horizontal document overflow at six viewport widths',all(x['document']<=x['width']+1 for x in widths),widths)
    record('keyboard-accessible labelled controls and dialog semantics',page.locator('.e57-dialog[role="dialog"][aria-modal="true"][aria-labelledby="e57-title"]').count()==1 and page.locator('[data-e57-ack]').count()==1)
    page.set_viewport_size({'width':390,'height':1024});page.screenshot(path=str(SCREENSHOT),full_page=False)
    page.keyboard.press('Escape')
    record('Escape closes only the transcription dialog and leaves the quality report open',page.locator('#e57-label-transcription-backdrop').count()==0 and page.locator('#nutritionQualityOverlay').count()==1)
    result={'checks':checks,'passed':sum(1 for x in checks if x['passed']),'total':len(checks),'failures':failures,'widths':widths}
    REPORT.write_text(json.dumps(result,ensure_ascii=False,indent=2))
    browser.close()
  print(json.dumps({'passed':sum(1 for x in checks if x['passed']),'total':len(checks),'failures':failures},ensure_ascii=False))
  if failures:raise SystemExit(1)
if __name__=='__main__':main()
