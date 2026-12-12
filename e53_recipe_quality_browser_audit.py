#!/usr/bin/env python3
"""E53 browser audit: recipe quality panel, serving values, save guard and responsive layout."""
from __future__ import annotations
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / 'tests/artifacts/e53/recipe-quality-browser-audit.json'
SCREENSHOT = ROOT / 'tests/artifacts/e53-recipe-quality-mobile.png'
HTML = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>
<button id="nutritionMealBuilderSaveRecipe" type="button">Guardar como receta</button>
<button id="nutritionOpenRecipesBtn" type="button">Mis recetas</button>
<button id="nutritionCreateCustomFoodBtn" type="button">Crear alimento</button>
<button id="nutritionManageCustomFoodsBtn" type="button">Mis alimentos</button>
<button id="nutritionHistoryBtn" type="button">Historial</button>
</body></html>'''


def main():
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    SCREENSHOT.parent.mkdir(parents=True, exist_ok=True)
    checks, failures = [], []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--no-sandbox'], executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None)
        page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        page.set_content(HTML, wait_until='domcontentloaded')
        page.add_script_tag(content=r'''
          const food={name:'Avena',brand:'Marca de prueba',quantity:100,unit:'g',quantity_in_grams:100,calories_per_100g:380,protein_per_100g:13,carbs_per_100g:68,fat_per_100g:7,fiber_per_100g:10,preparation_state:'raw',nutrition_quality_status:'complete',nutrition_missing_fields:[],consumed:false,consumed_at:null};
          window.__savedRecipes=[];window.__confirmChoice=false;window.confirm=(message)=>{window.__lastConfirm=message;return window.__confirmChoice;};
          window.AgendaFoodCatalog={pending:[food],getPendingMealFoods(){return this.pending},setPendingMealFoods(items){this.pending=items}};
          window.AgendaNutritionData={
            recipeIngredientMissingMetrics(item){const m=new Set();for(const key of ['calories','protein','carbs','fat','fiber'])if((item.nutrition_missing_fields||[]).some(x=>new RegExp(key,'i').test(x)))m.add(key);return m;},
            missingMacroMetrics(item){return [...this.recipeIngredientMissingMetrics(item)];},
            weightInGrams(item,quantity){if(!item)return null;const u=String(item.unit||'g').toLowerCase();if(u==='g'||u==='gram'||u==='grams')return Number(quantity);if(u==='kg')return Number(quantity)*1000;if(u==='ml')return Number(quantity);if(u==='l')return Number(quantity)*1000;if(u==='cup')return null;return item.quantity_in_grams==null?null:Number(item.quantity_in_grams)*(Number(quantity)/Number(item.quantity||1));},
            calculateRecipe(items,finishedWeightG){if(items.some(x=>x.unit==='cup'))throw new Error('No se puede calcular la receta: “Avena” está en cup sin una conversión fiable a gramos.');const weight=items.reduce((n,x)=>n+Number(x.quantity_in_grams??x.quantity),0);const total={calories:0,protein:0,carbs:0,fat:0,fiber:0};for(const x of items){const f=Number(x.quantity_in_grams??x.quantity)/100;for(const k of Object.keys(total))total[k]+=Number(x[`${k}_per_100g`]||0)*f;}const effective=Number(finishedWeightG)||weight;const unknown=[...new Set(items.flatMap(x=>x.nutrition_missing_fields||[]).map(x=>String(x).toLowerCase()).flatMap(x=>x.includes('protein')?['protein']:x.includes('fib')?['fiber']:x.includes('calor')?['calories']:x.includes('carb')?['carbs']:x.includes('fat')?['fat']:[]))];return {ingredient_weight_g:weight,total_weight_g:effective,finished_weight_g:finishedWeightG||null,total_calories:unknown.includes('calories')?0:total.calories,total_protein_g:unknown.includes('protein')?0:total.protein,total_carbs_g:unknown.includes('carbs')?0:total.carbs,total_fat_g:unknown.includes('fat')?0:total.fat,total_fiber_g:unknown.includes('fiber')?0:total.fiber,unknownMetrics:unknown,calories_per_100g:total.calories*100/effective,protein_per_100g:total.protein*100/effective,carbs_per_100g:total.carbs*100/effective,fat_per_100g:total.fat*100/effective,fiber_per_100g:total.fiber*100/effective};},
            defaultUnit(){return 'g'},snapshot(food,quantity,unit){return {...food,quantity,unit,quantity_in_grams:quantity}},
            searchWithLocalFirst:async()=>({results:[]}),saveRecipe:async recipe=>{window.__savedRecipes.push(recipe);return {ok:true,recipe:{...recipe,id:'test-recipe'}}},loadRecipes:async()=>window.__savedRecipes,
          };
        ''')
        page.add_script_tag(path=str(ROOT / 'js/58-nutrition-advanced.js'))
        page.add_style_tag(path=str(ROOT / 'css/76-nutrition-advanced.css'))
        page.add_style_tag(path=str(ROOT / 'css/106-nutrition-recipe-quality-e25.css'))
        page.add_style_tag(path=str(ROOT / 'css/133-nutrition-recipe-quality-e53.css'))
        page.add_script_tag(path=str(ROOT / 'js/82-nutrition-recipe-quality-e53.js'))
        page.locator('#nutritionMealBuilderSaveRecipe').click()
        page.wait_for_selector('#nutritionRecipeSaveForm')
        page.wait_for_selector('#nutritionRecipeQualityE53')
        panel_present = page.locator('#nutritionRecipeQualityE53').is_visible()
        checks.append({'name':'quality review appears in recipe editor', 'passed':panel_present})
        if not panel_present: failures.append('quality review panel did not mount')

        page.locator('#nutritionRecipeName').fill('Avena de prueba')
        page.locator('#nutritionRecipeServings').fill('2')
        page.locator('#nutritionRecipeInstructions').fill('Mezclar la avena.\nServir en dos porciones.')
        page.wait_for_timeout(120)
        text = page.locator('#nutritionRecipeQualityE53').inner_text()
        passed = '190 kcal' in text and '50 g' in text and 'Sin observaciones detectadas' in text
        checks.append({'name':'per-serving nutrition and weight recalculate live', 'passed':passed, 'result':text})
        if not passed: failures.append('per-serving summary was not recalculated correctly')
        page.locator('#nutritionAdvancedBody').evaluate('(el)=>{el.scrollTop=0}')
        page.wait_for_timeout(50)
        page.screenshot(path=str(SCREENSHOT), full_page=True)

        # Remove the sole ingredient and assert that the quality guard blocks save.
        page.locator('[data-recipe-ingredient-remove="0"]').click()
        page.locator('#nutritionRecipeSaveForm').evaluate('(form)=>form.requestSubmit()')
        page.wait_for_timeout(50)
        blocked_status = page.locator('#nutritionRecipeSaveStatus').inner_text()
        saved_count = page.evaluate('window.__savedRecipes.length')
        passed = 'No se puede guardar todavía' in blocked_status and saved_count == 0
        checks.append({'name':'blocks submit when recipe has no ingredients', 'passed':passed, 'result':{'status':blocked_status,'savedCount':saved_count}})
        if not passed: failures.append('invalid draft was not blocked before save')
        page.locator('#nutritionRecipeUndoBtn').click()
        page.wait_for_timeout(80)

        # An empty instruction list is advisory; confirm=false must preserve the draft.
        page.locator('#nutritionRecipeInstructions').fill('')
        page.locator('#nutritionRecipeSaveForm').evaluate('(form)=>form.requestSubmit()')
        page.wait_for_timeout(50)
        paused = page.locator('#nutritionRecipeSaveStatus').inner_text()
        confirm_message = page.evaluate('window.__lastConfirm || ""')
        saved_count = page.evaluate('window.__savedRecipes.length')
        passed = 'instrucciones paso a paso' in confirm_message and 'Guardado pausado' in paused and saved_count == 0
        checks.append({'name':'warnings ask for confirmation and preserve draft when declined', 'passed':passed, 'result':{'status':paused,'confirm':confirm_message,'savedCount':saved_count}})
        if not passed: failures.append('advisory warning did not preserve the draft')

        page.evaluate('window.__confirmChoice=true')
        page.locator('#nutritionRecipeSaveForm').evaluate('(form)=>form.requestSubmit()')
        page.wait_for_function('window.__savedRecipes.length === 1')
        saved = page.evaluate('window.__savedRecipes[0]')
        passed = saved['name'] == 'Avena de prueba' and len(saved['ingredients']) == 1
        checks.append({'name':'accepting advisory warnings continues through normal recipe save', 'passed':passed, 'result':{'savedName':saved.get('name'),'ingredientCount':len(saved.get('ingredients',[]))}})
        if not passed: failures.append('valid recipe did not use the existing save path')

        # Responsive layout at six screen widths using the real editor modal.
        # The existing save path opens the recipes list after saving. Close that modal
        # directly rather than attempting to click a button behind the overlay.
        if page.locator('#nutritionAdvancedModal').count():
            page.locator('#nutritionAdvancedClose').click()
        # pending foods are still available; launch a second draft
        page.locator('#nutritionMealBuilderSaveRecipe').click()
        page.wait_for_selector('#nutritionRecipeQualityE53')
        widths=[320,360,390,768,1024,1440]
        layout=[]
        for width in widths:
            page.set_viewport_size({'width':width,'height':844})
            page.wait_for_timeout(30)
            result=page.evaluate('''() => ({viewport:innerWidth,document:document.documentElement.scrollWidth,modal:document.querySelector('#nutritionAdvancedModal')?.scrollWidth, panel:document.querySelector('#nutritionRecipeQualityE53')?.getBoundingClientRect().width})''')
            layout.append(result)
        passed=all(item['document'] <= item['viewport']+1 for item in layout)
        checks.append({'name':'no horizontal overflow at six viewport widths','passed':passed,'result':layout})
        if not passed: failures.append('horizontal overflow at one or more viewports')
        page.locator('#nutritionRecipeName').fill('Receta para revisar')
        page.locator('#nutritionRecipeInstructions').fill('')
        page.locator('#nutritionRecipeQualityE53 [data-e53-status]').wait_for()
        page.locator('body').evaluate("el=>el.classList.add('dark')")
        page.wait_for_timeout(50)
        dark_style=page.locator('#nutritionRecipeQualityE53 [data-e53-status]').evaluate("el=>({className:el.className,background:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color})")
        page.locator('body').evaluate("el=>el.classList.remove('dark')")
        page.wait_for_timeout(30)
        light_style=page.locator('#nutritionRecipeQualityE53 [data-e53-status]').evaluate("el=>({className:el.className,background:getComputedStyle(el).backgroundColor,color:getComputedStyle(el).color})")
        passed=dark_style['className'].endswith('has-warnings') and dark_style['background'] != light_style['background'] and dark_style['background']=='rgb(69, 54, 23)' and light_style['background']=='rgb(255, 245, 220)'
        checks.append({'name':'warning status preserves distinct light/dark theme contrast','passed':passed,'result':{'dark':dark_style,'light':light_style}})
        if not passed: failures.append('warning status theme colors were not applied as intended')
        browser.close()
    report={'stage':'E53','checks':checks,'passed':sum(bool(item['passed']) for item in checks),'total':len(checks),'failures':failures,'screenshot':str(SCREENSHOT.relative_to(ROOT))}
    REPORT.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(report,ensure_ascii=False,indent=2))
    if failures: raise SystemExit(1)

if __name__ == '__main__': main()
