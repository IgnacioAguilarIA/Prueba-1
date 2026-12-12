from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tests' / 'artifacts' / 'e85'
OUT.mkdir(parents=True, exist_ok=True)
HTML = r'''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{box-sizing:border-box}body{margin:0;padding:16px;background:#101827;color:#e7edf6;font:15px system-ui;max-width:100%;overflow-x:hidden}body.light{background:#f1f5f9;color:#172033}
.nutrition-advanced-overlay{max-width:720px;margin:0 auto;padding:14px;border:1px solid #475569;border-radius:18px;background:#182438}.light .nutrition-advanced-overlay{background:white;border-color:#cbd5e1}
.nutrition-recipe-search-row{display:flex;gap:8px;align-items:end;flex-wrap:wrap}.nutrition-recipe-search-row label{display:grid;gap:5px;flex:1}.input{width:100%;min-width:0;min-height:42px;padding:9px;border:1px solid #64748b;border-radius:9px;background:#fff;color:#172033}.nutrition-advanced-secondary{min-height:42px;padding:8px 12px;border:1px solid #64748b;border-radius:9px;background:#27364e;color:inherit}.nutrition-recipe-search-results{display:grid;gap:8px;margin-top:10px}.nutrition-recipe-search-result{width:100%;display:flex;justify-content:space-between;gap:8px;align-items:center;padding:11px;border:1px solid #64748b;border-radius:10px;background:#26364f;color:inherit;text-align:left}.light .nutrition-recipe-search-result{background:#fff;color:#172033}.nutrition-recipe-search-result>span:first-child{display:grid;gap:4px;min-width:0}.nutrition-recipe-search-result small{color:#94a3b8}.light .nutrition-recipe-search-result small{color:#64748b}.nutrition-recipe-editor-item{display:flex;gap:8px;padding:8px;border:1px solid #64748b;border-radius:8px}.nutrition-recipe-editor-item strong{font-weight:700}.e79-library-overlay{padding:10px;display:none}.e79-library-food-card,.e82-library-duplicate-record{display:flex;gap:8px;align-items:center;padding:10px;border:1px solid #64748b;border-radius:8px}.e79-library-card-actions{display:flex;gap:8px}.e79-library-action{min-height:38px;padding:7px 10px}.e79-library-close{min-height:40px}
button{min-height:40px;padding:9px 13px;border:1px solid #64748b;border-radius:9px;background:#27364e;color:inherit;font:600 13px system-ui;cursor:pointer}body.light button{background:#fff;color:#172033;border-color:#cbd5e1}button:focus-visible,input:focus-visible{outline:3px solid #60a5fa;outline-offset:2px}
</style></head><body>
<button id="nutritionOpenLibraryE79Btn" type="button">Abrir biblioteca</button>
<section id="nutritionAdvancedModal" class="nutrition-advanced-overlay">
 <div class="nutrition-recipe-search-row"><label for="nutritionRecipeIngredientSearch">Agregar ingrediente<input class="input" id="nutritionRecipeIngredientSearch"></label><button type="button" class="nutrition-advanced-secondary" id="nutritionRecipeIngredientSearchBtn">Buscar</button></div>
 <small class="e84-recipe-food-hint">La búsqueda prioriza tus alimentos.</small>
 <div id="nutritionRecipeIngredientResults" class="nutrition-recipe-search-results"></div>
 <div id="nutritionRecipeIngredientEditor"><article class="nutrition-recipe-editor-item"><strong>Avena</strong><small>Sin marca · Crudo</small></article></div>
 <p id="nutritionRecipeSaveStatus" role="status" aria-live="polite"></p>
</section>
<section id="e79NutritionLibraryOverlay" class="e79-library-overlay">
 <button type="button" data-e79-close class="e79-library-close">Cerrar biblioteca</button>
 <article class="e79-library-card e79-library-food-card"><div class="e79-library-card-main"><h3>Yogur natural</h3></div><div class="e79-library-card-actions"><button type="button" class="e79-library-action" data-e79-edit-food="food-1">Editar alimento</button></div></article>
 <div class="e79-library-duplicate"><div class="e82-library-duplicate-record"><strong>Yogur natural</strong><button type="button" class="e79-library-action" data-e79-edit-food="food-2">Revisar registro B</button></div></div>
</section>
</body></html>'''

checks = []
def record(name, passed, result=None):
    checks.append({'name': name, 'passed': bool(passed), 'result': result})

def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None, args=['--no-sandbox'])
        page = browser.new_page(viewport={'width':390,'height':900})
        page.set_content(HTML)
        page.add_style_tag(path=str(ROOT / 'css/159-nutrition-recipe-library-integration-e85.css'))
        page.evaluate('''() => {
          window.currentUser={id:'user-a'}; window.__ingredientAdds=0; window.__searchCalls=0; window.__history=null;
          window.AgendaNutritionData={loadUserFoods:async()=>[
            {userFoodId:'food-1',name:'Yogur casero',brand:'Mi cocina',preparationState:'prepared',nutritionQualityStatus:'user_verified',nutritionMissing:[]},
            {userFoodId:'food-2',name:'Harina de avena',brand:'Molino',preparationState:'unspecified',nutritionQualityStatus:'source_complete',nutritionMissing:[]}
          ]};
          window.AgendaNutritionFoodQualityHistoryE58={open:async(options,opener)=>{window.__history={options,openerId:opener?.id||''};}};
          const results=document.getElementById('nutritionRecipeIngredientResults');
          document.getElementById('nutritionRecipeIngredientSearchBtn').addEventListener('click',()=>{
            window.__searchCalls++;
            results.innerHTML=`<button type="button" class="nutrition-recipe-search-result" data-recipe-search-result="0"><span><strong>Avena</strong><small>Mis alimentos · 360 kcal / 100 g</small></span><span>＋</span></button><button type="button" class="nutrition-recipe-search-result" data-recipe-search-result="1"><span><strong>Harina de maíz</strong><small>Catálogo propio · 340 kcal / 100 g</small></span><span>＋</span></button><button type="button" class="nutrition-recipe-search-result" data-recipe-search-result="2"><span><strong>Yogur natural</strong><small>Open Food Facts · 120 kcal / 100 g</small></span><span>＋</span></button>`;
            results.querySelectorAll('[data-recipe-search-result]').forEach(button=>button.addEventListener('click',()=>{window.__ingredientAdds++;}));
          });
          document.getElementById('nutritionOpenLibraryE79Btn').addEventListener('click',()=>{document.getElementById('e79NutritionLibraryOverlay').style.display='block';});
          document.getElementById('e79NutritionLibraryOverlay').addEventListener('click',event=>{if(event.target.closest('[data-e79-close]'))document.getElementById('e79NutritionLibraryOverlay').remove();});
        }''')
        page.add_script_tag(path=str(ROOT / 'js/98-nutrition-recipe-library-integration-e85.js'))
        page.wait_for_selector('#e85RecipeQuickFoods')
        page.wait_for_function("document.querySelectorAll('#e85RecipeQuickList [data-e85-quick-food]').length===2")
        record('recipe editor loads account-owned quick picks from Mis alimentos', page.locator('#e85RecipeQuickList [data-e85-quick-food]').count()==2)
        record('quick pick exposes quality state without claiming source-only data is verified', 'Verificado' in page.locator('#e85RecipeQuickList').inner_text() and 'Fuente sin revisar' in page.locator('#e85RecipeQuickList').inner_text())

        page.locator('#e85RecipeQuickList [data-e85-quick-food="0"]').click()
        page.wait_for_selector('#nutritionRecipeIngredientResults [data-e85-source]')
        page.wait_for_function("document.getElementById('nutritionRecipeSaveStatus')?.textContent.startsWith('Se encontraron')")
        record('quick pick reuses the existing local-first recipe search', page.evaluate('window.__searchCalls')==1 and page.locator('#nutritionRecipeIngredientSearch').input_value()=='Yogur casero')
        record('temporary quick-pick status clears after search results arrive', 'Buscando' not in page.locator('#nutritionRecipeSaveStatus').inner_text() and '3 resultados' in page.locator('#nutritionRecipeSaveStatus').inner_text())
        record('recipe search results receive source badges', page.locator('#nutritionRecipeIngredientResults .e85-source-badge').count()==3)
        record('source filter toolbar exposes personal foods and catalog results', page.locator('#nutritionRecipeIngredientResults [data-e85-filter="mine"]').count()==1 and page.locator('#nutritionRecipeIngredientResults [data-e85-filter="catalog"]').count()==1)
        page.locator('#nutritionRecipeIngredientResults [data-e85-filter="mine"]').click()
        record('personal-food filter hides catalog and external results without modifying the search response', page.locator('#nutritionRecipeIngredientResults [data-recipe-search-result="0"]').is_visible() and page.locator('#nutritionRecipeIngredientResults [data-recipe-search-result="1"]').is_hidden() and page.locator('#nutritionRecipeIngredientResults [data-recipe-search-result="2"]').is_hidden())
        page.locator('#nutritionRecipeIngredientResults [data-e85-filter="catalog"]').click()
        record('catalog filter exposes only the locally shared catalog result', page.locator('#nutritionRecipeIngredientResults [data-recipe-search-result="1"]').is_visible() and page.locator('#nutritionRecipeIngredientResults [data-recipe-search-result="0"]').is_hidden() and page.locator('#nutritionRecipeIngredientResults [data-recipe-search-result="2"]').is_hidden())
        page.locator('#nutritionRecipeIngredientResults [data-e85-filter="all"]').click()

        # Capture the successful signed-in state before the stale-session scenario below.
        # This keeps the delivered screenshots representative of the normal user flow.
        page.evaluate("document.body.classList.add('light')")
        page.screenshot(path=str(OUT/'e85-recipe-personal-foods-light-390px.png'), full_page=True)
        page.evaluate("document.body.classList.remove('light')")
        page.screenshot(path=str(OUT/'e85-recipe-personal-foods-dark-390px.png'), full_page=True)

        first = page.locator('#nutritionRecipeIngredientResults [data-recipe-search-result="0"]')
        first.click()
        record('same-name ingredient requires confirmation before duplicate insertion', page.evaluate('window.__ingredientAdds')==0 and 'ya está en esta receta' in page.locator('#nutritionRecipeSaveStatus').inner_text().lower() and first.get_attribute('data-e85-duplicate-armed')=='1')
        first.click()
        record('second explicit activation permits intentional repeated ingredient', page.evaluate('window.__ingredientAdds')==1 and 'por confirmación' in page.locator('#nutritionRecipeSaveStatus').inner_text())

        page.locator('#nutritionOpenLibraryE79Btn').click()
        page.wait_for_selector('#e79NutritionLibraryOverlay [data-e85-open-history="food-1"]')
        page.wait_for_selector('#e79NutritionLibraryOverlay [data-e85-open-history="food-2"]')
        record('library food cards receive a per-food history shortcut', page.locator('#e79NutritionLibraryOverlay .e79-library-food-card [data-e85-open-history="food-1"]').count()==1)
        record('duplicate candidates also receive individual history shortcuts', page.locator('#e79NutritionLibraryOverlay .e82-library-duplicate-record [data-e85-open-history="food-2"]').count()==1)
        page.locator('#e79NutritionLibraryOverlay [data-e85-open-history="food-1"]').click()
        page.wait_for_function('window.__history !== null')
        record('history shortcut delegates to E58 with food ID and expected account', page.evaluate("window.__history.options.userFoodId==='food-1' && window.__history.options.expectedUserId==='user-a' && window.__history.openerId==='nutritionOpenLibraryE79Btn'"))
        record('library closes before history opens to avoid competing modal handlers', page.locator('#e79NutritionLibraryOverlay').count()==0)

        # Re-open recipe editor and verify an account switch blocks stale quick-food results.
        page.evaluate('''() => {
          const root=document.createElement('section');root.id='nutritionAdvancedModal2';root.innerHTML='<div class="nutrition-recipe-search-row"><input id="nutritionRecipeIngredientSearch2"></div>';document.body.append(root);
          window.AgendaNutritionData.loadUserFoods=()=>new Promise(resolve=>{window.__releaseFoods=resolve;});
        }''')
        # Full editor uses the expected stable ID; replace only for this stale-session scenario.
        page.locator('#nutritionAdvancedModal').evaluate("el=>el.remove()")
        page.evaluate('''() => {
          const root=document.createElement('section');root.id='nutritionAdvancedModal';root.className='nutrition-advanced-overlay';root.innerHTML='<div class="nutrition-recipe-search-row"><input id="nutritionRecipeIngredientSearch"></div><button id="nutritionRecipeIngredientSearchBtn">Buscar</button><div id="nutritionRecipeIngredientResults"></div><div id="nutritionRecipeIngredientEditor"></div><p id="nutritionRecipeSaveStatus"></p>';document.body.append(root);
        }''')
        page.wait_for_function("typeof window.__releaseFoods==='function'")
        page.evaluate("window.currentUser={id:'user-b'}; window.__releaseFoods([{userFoodId:'stale',name:'Alimento de cuenta anterior'}])")
        page.wait_for_timeout(100)
        stale = page.locator('#e85RecipeQuickList').inner_text() if page.locator('#e85RecipeQuickList').count() else ''
        record('account switch during personal-food loading never renders stale account items', 'Alimento de cuenta anterior' not in stale)

        for width in [320,360,390,768,1366]:
            page.set_viewport_size({'width':width,'height':900})
            page.wait_for_timeout(50)
            dims=page.evaluate("() => ({viewport:innerWidth,doc:document.documentElement.scrollWidth,quick:document.querySelector('#e85RecipeQuickFoods')?.getBoundingClientRect().width||0})")
            record(f'quick food panel fits {width}px viewport', dims['doc']<=width+1 and dims['quick']<=width+1, dims)
        browser.close()

    failures=[item for item in checks if not item['passed']]
    report={'stage':'E85','passed':len(checks)-len(failures),'total':len(checks),'failures':failures,'checks':checks}
    (OUT/'e85-browser-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'stage':'E85','passed':report['passed'],'total':report['total'],'failures':failures},ensure_ascii=False,indent=2))
    if failures: raise SystemExit(1)

if __name__ == '__main__':
    main()
