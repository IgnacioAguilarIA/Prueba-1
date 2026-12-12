#!/usr/bin/env python3
"""E59 browser audit: stable pagination, local date filtering, CSV export and session isolation."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'tests'/'artifacts'/'e59'; ART.mkdir(parents=True,exist_ok=True)
REPORT=ART/'food-quality-history-e59-audit.json'; SCREENSHOT=ART/'food-quality-history-pagination-mobile.png'
checks=[]; failures=[]
def record(name,passed,result=None):
    checks.append({'name':name,'passed':bool(passed),'result':result})
    if not passed: failures.append(name)
HTML='''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body class="light"><button id="nutritionHistoryBtn">Historial</button></body></html>'''
MOCK=r'''
window.currentUser={id:'user-a'};window.__historyCalls=[];window.__historyFailure='';window.__switchOnPage=false;
window.__events=[];
for(let i=0;i<205;i++){
 const day=22-Math.floor(i/70);const hour=23-(i%24);const id=205-i;
 window.__events.push({id,user_id:'user-a',user_food_id:'food-'+(i%4),food_name:i===0?'=Formula guard':(i===1?'Yogur '+String(i):'Alimento '+String(id)),operation:i%11===0?'created':(i%3===0?'updated':'deleted'),changed_by:'user-a',changed_at:new Date(Date.UTC(2026,9,day,hour,59-(i%60),0)).toISOString(),changed_fields:['name','calories_per_100g','data_source_label'],before_snapshot:{name:'Anterior '+id,calories_per_100g:100+i,data_source_label:'Fuente anterior'},after_snapshot:{name:i===0?'=Formula guard':'Actual '+id,calories_per_100g:120+i,data_source_label:'Fuente nueva'}});
}
window.__events.sort((a,b)=>b.changed_at.localeCompare(a.changed_at)||(Number(b.id)-Number(a.id)));
window.AgendaNutritionData={
 async loadFoodQualityHistory(options={}){
  const uid=window.currentUser.id;window.__historyCalls.push({...options,uid});await new Promise(r=>setTimeout(r,10));
  if(window.__historyFailure)throw new Error(window.__historyFailure);
  if(window.__switchOnPage&&options.cursor){window.__switchOnPage=false;window.currentUser={id:'user-b'};return window.__events.slice(100,200);}
  if(window.currentUser.id!==uid)throw new Error('La cuenta activa cambió durante la consulta.');
  let rows=window.__events.filter(x=>x.user_id===uid&&(!options.userFoodId||x.user_food_id===options.userFoodId));
  if(options.from)rows=rows.filter(x=>new Date(x.changed_at)>=new Date(options.from));
  if(options.toExclusive)rows=rows.filter(x=>new Date(x.changed_at)<new Date(options.toExclusive));
  if(options.cursor){const at=String(options.cursor.changedAt),id=Number(options.cursor.id);rows=rows.filter(x=>x.changed_at<at||(x.changed_at===at&&Number(x.id)<id));}
  return rows.slice(0,options.limit||100);
 }
};
window.AgendaNutritionLabelTranscriptionE57={close(){return false},handleKeydown(){return false}};
window.AgendaNutritionAdvanced={openCustomFood(){}};
'''
def main():
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1,accept_downloads=True)
    page.set_default_timeout(10000)
    page.set_content(HTML)
    for css in ['css/88-nutrition-quality-report.css','css/135-nutrition-quality-workbench-e55.css','css/136-nutrition-verification-review-e56.css','css/137-nutrition-label-transcription-e57.css','css/138-nutrition-food-quality-history-e58.css','css/139-nutrition-food-quality-history-pagination-e59.css']:
      page.add_style_tag(path=str(ROOT/css))
    page.add_script_tag(content=MOCK)
    page.add_script_tag(path=str(ROOT/'js/65-nutrition-quality-report.js'))
    page.add_script_tag(path=str(ROOT/'js/85-nutrition-food-quality-history-e58.js'))
    page.evaluate('window.AgendaNutritionQualityReports.open()');page.wait_for_selector('#nutritionQualityOpenChangeHistory')
    page.locator('#nutritionQualityOpenChangeHistory').click();page.wait_for_selector('#e58-history-backdrop');page.wait_for_function("document.querySelectorAll('.e58-event').length===100")
    record('first page loads 100 newest audit events and offers next page',page.locator('.e58-event').count()==100 and not page.locator('#e59-more').is_disabled() and page.locator('#e59-pagination-note').inner_text().startswith('100 evento'))
    page.screenshot(path=str(SCREENSHOT),full_page=False)
    page.locator('#e59-more').click();page.wait_for_function("document.querySelectorAll('.e58-event').length===200")
    record('second cursor page appends older events without duplicates',page.locator('.e58-event').count()==200 and page.locator('.e58-event-meta').all_text_contents().__len__()==200 and len(set(page.locator('.e58-event-meta').all_text_contents()))==200)
    page.locator('#e59-more').click();page.wait_for_function("document.querySelectorAll('.e58-event').length===205")
    record('last page loads remaining events and stops pagination',page.locator('.e58-event').count()==205 and page.locator('#e59-more').is_disabled())
    calls=page.evaluate('window.__historyCalls')
    record('cursor queries use stable date/id cursor and preserve account scope',len(calls)==3 and calls[1].get('cursor',{}).get('id') and calls[1]['uid']=='user-a' and calls[2]['uid']=='user-a')
    # Apply same-day date range; date boundaries use local midnight and server-side date filters.
    page.locator('#e59-from').fill('2026-10-22');page.locator('#e59-to').fill('2026-10-22');before_calls=page.evaluate('window.__historyCalls.length');page.locator('#e59-apply').click();page.wait_for_function("document.querySelector('#e58-status')?.textContent.includes('Se cargaron')")
    calls=page.evaluate('window.__historyCalls');date_rows=page.locator('.e58-event').count()
    record('date filter is applied server-side using inclusive local calendar dates',len(calls)==before_calls+1 and bool(calls[-1].get('from')) and bool(calls[-1].get('toExclusive')) and 0<date_rows<100)
    record('date-filtered page does not claim more pages when fewer than 100 match',page.locator('#e59-more').is_disabled())
    # Invalid reversed range doesn't issue another query or discard already loaded data.
    before_calls=page.evaluate('window.__historyCalls.length');page.locator('#e59-from').fill('2026-10-22');page.locator('#e59-to').fill('2026-10-20');page.locator('#e59-apply').click()
    record('reversed date range shows actionable error without querying',page.locator('#e58-status').inner_text().find('fecha inicial')>=0 and page.evaluate('window.__historyCalls.length')==before_calls)
    # Reset range and verify formula-safe CSV. The newest formula name is in first page.
    page.locator('#e59-from').fill('');page.locator('#e59-to').fill('');page.locator('#e59-apply').click();page.wait_for_function("document.querySelector('#e58-status')?.textContent.includes('Se cargaron')")
    page.locator('#e58-search').fill('Formula guard')
    with page.expect_download() as download_info: page.locator('#e59-export').click()
    download=download_info.value;path=ART/'history-export.csv';download.save_as(str(path));csv=path.read_text(encoding='utf-8-sig')
    record('CSV exports filtered visible records with formula-injection protection',download.suggested_filename.endswith('.csv') and "'=Formula guard" in csv and 'Antes (JSON)' in csv.splitlines()[0])
    record('CSV scopes to visible filtered events rather than pretending to export all history', 'Exportados 1 eventos cargados' in page.locator('#e58-status').inner_text() and csv.count('\n')==1)
    # Mobile layout test with loaded page.
    widths=[]
    for width in [320,360,390,768,1024,1440]:
      page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(20)
      widths.append(page.evaluate("({width:innerWidth,doc:document.documentElement.scrollWidth,dialog:document.querySelector('.e58-dialog')?.scrollWidth,client:document.querySelector('.e58-dialog')?.clientWidth})"))
    record('history controls have no horizontal page overflow at six widths',all(x['doc']<=x['width']+1 for x in widths),widths)
    # Account switch on pagination must discard prior events.
    page.locator('#e58-search').fill('');page.evaluate('window.__switchOnPage=true')
    # Re-open all history to get a first page with another page available.
    page.locator('[data-e58-close]').click();page.locator('#nutritionQualityOpenChangeHistory').click();page.wait_for_function("document.querySelectorAll('.e58-event').length===100")
    page.locator('#e59-more').click();page.wait_for_function("document.querySelector('#e58-status')?.textContent.includes('cuenta cambió')")
    record('account switch while loading older page clears previous results',page.locator('.e58-event').count()==0 and 'cuenta cambió' in page.locator('#e58-status').inner_text())
    result={'checks':checks,'passed':sum(1 for x in checks if x['passed']),'total':len(checks),'failures':failures,'widths':widths}
    REPORT.write_text(json.dumps(result,ensure_ascii=False,indent=2));browser.close()
  print(json.dumps({'passed':sum(1 for x in checks if x['passed']),'total':len(checks),'failures':failures},ensure_ascii=False))
  if failures:raise SystemExit(1)
if __name__=='__main__':main()
