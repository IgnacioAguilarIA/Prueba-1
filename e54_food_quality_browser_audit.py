#!/usr/bin/env python3
"""E54 browser audit: duplicate guard and food quality tags, using mocked data only."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
REPORT=ROOT/'tests/artifacts/e54/food-quality-browser-audit.json'
SCREENSHOT=ROOT/'tests/artifacts/e54-food-quality-mobile.png'
PANEL_SCREENSHOT=ROOT/'tests/artifacts/e54-duplicate-review-panel.png'
REPORT.parent.mkdir(parents=True,exist_ok=True)
checks=[]; failures=[]

def record(name,passed,result=None):
    checks.append({'name':name,'passed':bool(passed),'result':result})
    if not passed: failures.append(name)

def main():
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium')
        page=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
        page.set_content('''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>E54 test</title></head><body><button id="open">Crear alimento</button></body></html>''')
        page.add_style_tag(path=str(ROOT/'css/76-nutrition-advanced.css'))
        page.add_style_tag(path=str(ROOT/'css/134-nutrition-food-quality-e54.css'))
        page.add_script_tag(content='''
          window.currentUser={id:'user-a'};
          window.__saved=[]; window.__qualityScenario='duplicate'; window.__loadError=false;
          const current={id:'existing-1',userFoodId:'existing-1',name:'Harina integral',brand:'Molino Norte',source:'Mis alimentos',sourceType:'user_food',preparationState:'unspecified',unit:'g',calories:340,protein:12,carbs:70,fat:2,fiber:8,nutritionQualityStatus:'user_verified',nutritionMissing:[],servingQuantity:100};
          window.__existing=current;
          window.AgendaNutritionData={
            async loadUserFoods(){if(window.__loadError)throw new Error('prueba de conexión');return window.__qualityScenario==='none'?[]:[current]},
            async searchLocal(q){if(window.__loadError)throw new Error('prueba de conexión');return {all:window.__qualityScenario==='catalog'? [{...current,userFoodId:null,catalogId:'cat-1',sourceType:'food_catalog',source:'Catálogo propio'}]:[]}},
            async saveUserFood(food){window.__saved.push({...food});return {ok:true,food:{...food,userFoodId:'saved-'+window.__saved.length}}},
            async deleteUserFood(){return true},
          };
          window.AgendaFoodCatalog={select(food){window.__selected={...food}},ready:true};
        ''')
        page.add_script_tag(path=str(ROOT/'js/58-nutrition-advanced.js'))
        page.add_script_tag(path=str(ROOT/'js/83-nutrition-food-quality-e54.js'))
        page.evaluate("window.AgendaNutritionAdvanced.openCustomFood()")
        page.locator('#nutritionCustomFoodName').fill('Harina integral')
        page.locator('#nutritionCustomFoodBrand').fill('Molino Norte')
        page.locator('#nutritionCustomFoodCalories').fill('340')
        page.locator('#nutritionCustomFoodProtein').fill('12')
        page.locator('#nutritionCustomFoodCarbs').fill('70')
        page.locator('#nutritionCustomFoodFat').fill('2')
        page.locator('#nutritionCustomFoodFiber').fill('8')
        page.locator('#nutritionCustomFoodForm').evaluate('(f)=>f.requestSubmit()')
        page.wait_for_selector('#nutritionFoodE54Review')
        review_text=page.locator('#nutritionFoodE54Review').inner_text()
        record('exact duplicate pauses save and shows provenance/nutrition context', 'Coincidencia de nombre' in review_text and 'Verificado por vos' in review_text and page.evaluate('window.__saved.length')==0,review_text)
        page.locator('[data-e54-continue]').click()
        page.wait_for_function('window.__saved.length===1')
        saved=page.evaluate('window.__saved[0]')
        record('explicit create-anyway stores a separate identity instead of upserting over candidate', str(saved.get('externalId','')).startswith('custom-variant-') and bool(saved.get('externalId')),saved.get('externalId'))

        # No matches: normal save path should proceed without a warning panel.
        page.evaluate('''() => {document.querySelector('#nutritionAdvancedClose')?.click();window.__qualityScenario='none';window.__loadError=false;}''')
        page.evaluate("window.AgendaNutritionAdvanced.openCustomFood()")
        page.locator('#nutritionCustomFoodName').fill('Berenjena fresca')
        page.locator('#nutritionCustomFoodBrand').fill('')
        for element, value in [('nutritionCustomFoodCalories','25'),('nutritionCustomFoodProtein','1'),('nutritionCustomFoodCarbs','6'),('nutritionCustomFoodFat','0.2')]:
            page.locator('#'+element).fill(value)
        page.locator('#nutritionCustomFoodForm').evaluate('(f)=>f.requestSubmit()')
        page.wait_for_function('window.__saved.length===2')
        record('no-match creation continues normal path without duplicate panel',page.locator('#nutritionFoodE54Review').count()==0)

        # Data verification failure is explicit and cannot silently proceed.
        page.evaluate('''() => {document.querySelector('#nutritionAdvancedClose')?.click();window.__qualityScenario='none';window.__loadError=true;}''')
        page.evaluate("window.AgendaNutritionAdvanced.openCustomFood()")
        page.locator('#nutritionCustomFoodName').fill('Alimento no verificable')
        for element, value in [('nutritionCustomFoodCalories','90'),('nutritionCustomFoodProtein','3'),('nutritionCustomFoodCarbs','12'),('nutritionCustomFoodFat','2')]:
            page.locator('#'+element).fill(value)
        page.locator('#nutritionCustomFoodForm').evaluate('(f)=>f.requestSubmit()')
        page.wait_for_selector('#nutritionFoodE54Review')
        record('lookup failure blocks silent save and offers explicit retry/override', 'No se pudo comprobar' in page.locator('#nutritionFoodE54Review').inner_text() and page.evaluate('window.__saved.length')==2)
        page.locator('[data-e54-continue]').click()
        page.wait_for_function('window.__saved.length===3')
        saved_override=page.evaluate('window.__saved[2]')
        record('explicit unverified override uses independent external identity',str(saved_override.get('externalId','')).startswith('custom-variant-'))

        # Account switches while a lookup is pending must not permit saving.
        page.evaluate('''() => {document.querySelector('#nutritionAdvancedClose')?.click();window.__loadError=false;window.__qualityScenario='duplicate';let release;window.AgendaNutritionData.loadUserFoods=()=>new Promise(resolve=>{release=resolve;window.__releaseFoods=resolve});}''')
        page.evaluate("window.AgendaNutritionAdvanced.openCustomFood()")
        page.locator('#nutritionCustomFoodName').fill('Harina integral')
        for element, value in [('nutritionCustomFoodCalories','340'),('nutritionCustomFoodProtein','12'),('nutritionCustomFoodCarbs','70'),('nutritionCustomFoodFat','2')]:
            page.locator('#'+element).fill(value)
        page.locator('#nutritionCustomFoodForm').evaluate('(f)=>f.requestSubmit()')
        page.wait_for_function('typeof window.__releaseFoods === "function"')
        page.evaluate("window.currentUser={id:'user-b'}; window.__releaseFoods([window.__existing]);")
        page.wait_for_selector('#nutritionFoodE54Review')
        count_before=page.evaluate('window.__saved.length')
        page.locator('[data-e54-continue]').click()
        record('account switch during duplicate query cannot authorize save',page.evaluate('window.__saved.length')==count_before,'save count unchanged')

        # Source-quality badges do not overclaim user verification.
        badges=page.evaluate('''() => {
          const api=window.AgendaNutritionFoodQualityE54;
          return {
            verified:api.qualityBadge({nutritionQualityStatus:'user_verified'}),
            incomplete:api.qualityBadge({nutritionQualityStatus:'incomplete',nutritionMissing:['proteínas']}),
            source:api.qualityBadge({nutritionQualityStatus:'source_complete'})
          }
        }''')
        record('quality badges correctly distinguish verified, incomplete and sourced-but-unverified data',badges['verified']['key']=='verified' and badges['incomplete']['key']=='incomplete' and 'sin revisar' in badges['source']['label'].lower(),badges)

        # Responsive checks with a fresh simple modal and test content.
        page.evaluate("window.currentUser={id:'user-a'}; window.__loadError=false; document.querySelector('#nutritionAdvancedClose')?.click(); window.__qualityScenario='duplicate'; window.AgendaNutritionAdvanced.openCustomFood()")
        page.wait_for_selector('#nutritionCustomFoodForm')
        layout=[]
        for width in [320,360,390,768,1024,1440]:
            page.set_viewport_size({'width':width,'height':844})
            page.wait_for_timeout(25)
            info=page.evaluate('''() => ({viewport:innerWidth,doc:document.documentElement.scrollWidth,modal:document.querySelector('#nutritionAdvancedModal')?.getBoundingClientRect().width,form:document.querySelector('#nutritionCustomFoodForm')?.scrollWidth})''')
            layout.append(info)
        record('modal fits six viewport widths without horizontal overflow',all(row['doc']<=row['viewport']+1 and row['form']<=row['viewport']+1 for row in layout),layout)
        # Capture a useful mobile screenshot with a duplicate-review panel visible.
        page.evaluate('''() => {
          document.querySelector('#nutritionAdvancedClose')?.click();
          window.currentUser={id:'user-a'}; window.__loadError=false; window.__qualityScenario='duplicate';
          window.AgendaNutritionData.loadUserFoods=async()=>[window.__existing];
          window.AgendaNutritionData.searchLocal=async()=>({all:[]});
          document.querySelector('#nutritionAdvancedToast')?.remove();
          window.AgendaNutritionAdvanced.openCustomFood();
        }''')
        page.locator('#nutritionCustomFoodName').fill('Harina integral')
        page.locator('#nutritionCustomFoodBrand').fill('Molino Norte')
        page.locator('#nutritionCustomFoodCalories').fill('340')
        page.locator('#nutritionCustomFoodProtein').fill('12')
        page.locator('#nutritionCustomFoodCarbs').fill('70')
        page.locator('#nutritionCustomFoodFat').fill('2')
        page.locator('#nutritionCustomFoodFiber').fill('8')
        page.locator('#nutritionCustomFoodForm').evaluate('(f)=>f.requestSubmit()')
        page.wait_for_selector('#nutritionFoodE54Review')
        page.set_viewport_size({'width':390,'height':1200})
        page.wait_for_timeout(50)
        page.evaluate("document.querySelector('#nutritionAdvancedToast')?.remove()")
        page.screenshot(path=str(SCREENSHOT),full_page=True)
        page.locator('#nutritionFoodE54Review').screenshot(path=str(PANEL_SCREENSHOT))

        # Exercise the actual autocomplete renderer: complete-but-unverified and incomplete data.
        search_page=browser.new_page(viewport={'width':390,'height':844})
        search_page.set_content('''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div class="nutrition-food-catalog-search"><label for="nutritionFoodSearch">Buscar alimento</label><input id="nutritionFoodSearch" autocomplete="off"><div id="nutritionFoodAutocomplete" hidden></div></div><div id="nutritionFoodCatalogStatus" role="status"></div></body></html>''')
        search_page.add_style_tag(path=str(ROOT/'css/102-nutrition-autocomplete-accessibility-e20.css'))
        search_page.add_style_tag(path=str(ROOT/'css/134-nutrition-food-quality-e54.css'))
        search_page.add_script_tag(content='''
          window.__foodResult={id:'catalog-1',name:'Leche entera',brand:'Marca X',source:'Catálogo propio',sourceType:'food_catalog',nutritionQualityStatus:'source_complete',nutritionMissing:[],calories:61,protein:3,carbs:5,fat:3.2};
          window.AgendaNutritionData={async searchLocal(){return {user:[],catalog:[{...window.__foodResult}]}}};
          window.AgendaFoodCatalogOFF={async search(){return []}};
        ''')
        search_page.add_script_tag(path=str(ROOT/'js/83-nutrition-food-quality-e54.js'))
        search_page.add_script_tag(path=str(ROOT/'js/50-nutrition-food-autocomplete.js'))
        search_page.locator('#nutritionFoodSearch').fill('leche')
        search_page.wait_for_selector('.nutrition-food-e54-quality-chip.is-source')
        source_text=search_page.locator('.nutrition-food-e54-quality-chip').first.inner_text()
        source_title=search_page.locator('.nutrition-food-e54-quality-chip').first.get_attribute('title')
        record('autocomplete shows sourced-but-unverified data without claiming it was checked', 'sin revisar' in source_text.lower() and 'no están verificados' in source_title.lower(), {'label':source_text,'detail':source_title})
        search_page.evaluate("window.__foodResult={...window.__foodResult,id:'catalog-2',name:'Yogur natural',nutritionQualityStatus:'incomplete',nutritionMissing:['proteínas']}")
        search_page.locator('#nutritionFoodSearch').fill('yogur')
        search_page.wait_for_selector('.nutrition-food-autocomplete-quality')
        incomplete_text=search_page.locator('.nutrition-food-autocomplete-quality').inner_text()
        record('incomplete data is reported once and never promoted to a trusted badge', 'faltan proteínas' in incomplete_text.lower() and search_page.locator('.nutrition-food-e54-quality-chip.is-incomplete').count()==0, incomplete_text)
        search_page.close()
        browser.close()
    REPORT.write_text(json.dumps({'stage':'E54','checks':checks,'passed':sum(x['passed'] for x in checks),'total':len(checks),'failures':failures,'screenshot':str(SCREENSHOT.relative_to(ROOT)),'panelScreenshot':str(PANEL_SCREENSHOT.relative_to(ROOT))},ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'stage':'E54','passed':sum(x['passed'] for x in checks),'total':len(checks),'failures':failures},ensure_ascii=False,indent=2))
    if failures:raise SystemExit(1)
if __name__=='__main__':main()
