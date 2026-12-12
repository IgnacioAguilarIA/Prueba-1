#!/usr/bin/env python3
"""E89 browser audit: guided recipe editor layout, optional data and existing flows."""
from __future__ import annotations
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = '''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>
<button id="nutritionMealBuilderSaveRecipe" type="button">Guardar como receta</button>
<button id="nutritionOpenRecipesBtn" type="button">Mis recetas</button>
</body></html>'''
FOOD = {
    'name': 'Avena', 'brand': 'Natural', 'quantity': 80, 'unit': 'g', 'quantity_in_grams': 80,
    'calories_per_100g': 380, 'protein_per_100g': 13, 'carbs_per_100g': 68,
    'fat_per_100g': 7, 'fiber_per_100g': 10, 'nutrition_quality_status': 'user_verified',
    'nutrition_missing_fields': [], 'preparation_state': 'raw', 'consumed': False, 'consumed_at': None
}
BANANA = {
    'name': 'Banana', 'brand': '', 'calories': 89, 'protein': 1.1, 'carbs': 22.8, 'fat': .3, 'fiber': 2.6,
    'calories_per_100g': 89, 'protein_per_100g': 1.1, 'carbs_per_100g': 22.8,
    'fat_per_100g': .3, 'fiber_per_100g': 2.6, 'source': 'Catálogo', 'preparationState': 'raw',
    'nutritionQualityStatus': 'source_complete', 'nutritionMissing': []
}


def add_app_scripts(page):
    setup = """
      window.currentUser = { id: 'e89-test-user' };
      window.__savedRecipeCalls = [];
      window.__existingRecipe = {
        id: 'recipe-existing', name: 'Avena preparada', notes: 'Usar leche fría',
        instructions: ['Mezclar los ingredientes', 'Servir'], prep_time_minutes: 5,
        cook_time_minutes: 0, servings: 2, finished_weight_g: 250,
        ingredients: [{...__FOOD__, quantity:80, quantity_in_grams:80}]
      };
      window.AgendaFoodCatalog = {
        pending: [{...__FOOD__}],
        getPendingMealFoods() { return this.pending; },
        setPendingMealFoods(items) { this.pending = items; }
      };
      window.AgendaNutritionData = {
        calculateRecipe(items, finishedWeightG) {
          const weight = (items || []).reduce((sum, item) => sum + Number(item.quantity_in_grams || item.quantity || 0), 0);
          return { total_weight_g: weight, finished_weight_g: finishedWeightG || null,
            total_calories: 304, total_protein_g: 10.4, total_carbs_g: 54.4, total_fat_g: 5.6, total_fiber_g: 8,
            calories_per_100g: 380, protein_per_100g: 13, carbs_per_100g: 68, fat_per_100g: 7, fiber_per_100g: 10,
            unknownMetrics: [] };
        },
        missingMacroMetrics() { return []; },
        recipeIngredientMissingMetrics() { return new Set(); },
        weightInGrams(food, quantity) { return Number(quantity); },
        defaultUnit() { return 'g'; },
        snapshot(food, quantity, unit, preparationState) { return { ...food, quantity, unit, quantity_in_grams: quantity, preparation_state: preparationState }; },
        async searchWithLocalFirst(query) { return { results: /banana/i.test(query) ? [{...__BANANA__}] : [] }; },
        async loadUserFoods() { return [{ userFoodId: 'mine-1', name: 'Avena personal', source: 'Mis alimentos', preparationState: 'raw', nutritionQualityStatus: 'user_verified' }]; },
        async loadRecipes() { return [window.__existingRecipe]; },
        async saveRecipe(recipe) { window.__savedRecipeCalls.push(recipe); return { ok: true, recipe: { ...recipe, id: recipe.id || 'recipe-new' } }; }
      };
      window.confirm = () => true;
    """
    setup = setup.replace('__FOOD__', json.dumps(FOOD)).replace('__BANANA__', json.dumps(BANANA))
    page.add_script_tag(content=setup)
    for css in [
        'css/76-nutrition-advanced.css', 'css/106-nutrition-recipe-quality-e25.css',
        'css/133-nutrition-recipe-quality-e53.css', 'css/159-nutrition-recipe-library-integration-e85.css',
        'css/160-nutrition-recipe-quality-recovery-e86.css', 'css/165-nutrition-recipe-editor-layout-e89.css'
    ]:
        page.add_style_tag(path=str(ROOT / css))
    for js in [
        'js/58-nutrition-advanced.js', 'js/82-nutrition-recipe-quality-e53.js',
        'js/97-nutrition-quantity-equivalence-e84.js', 'js/98-nutrition-recipe-library-integration-e85.js',
        'js/99-nutrition-recipe-quality-recovery-e86.js', 'js/101-nutrition-recipe-save-idempotency-e88.js',
        'js/102-nutrition-recipe-editor-layout-e89.js'
    ]:
        page.add_script_tag(path=str(ROOT / js))


def main():
    checks, failures = [], []
    screenshots = ROOT / 'tests/artifacts/e89'
    screenshots.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--no-sandbox'], executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None)

        page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, color_scheme='light')
        page.set_content(HTML, wait_until='domcontentloaded')
        add_app_scripts(page)
        page.locator('#nutritionMealBuilderSaveRecipe').click()
        page.wait_for_selector('#nutritionRecipeSaveForm[data-e89-recipe-layout="1"]')
        page.wait_for_timeout(120)

        collapsed = not page.locator('#e89RecipeOptionalDetails').evaluate('(el) => el.open')
        order = page.evaluate('''() => {
          const form=document.querySelector('#nutritionRecipeSaveForm');
          const children=[...form.children];
          return {
            name: children.findIndex(el=>el.contains(document.querySelector('#nutritionRecipeName'))),
            servings: children.findIndex(el=>el.contains(document.querySelector('#nutritionRecipeServings'))),
            workspace: children.findIndex(el=>el.id==='e89RecipeIngredientWorkspace'),
            quality: children.findIndex(el=>el.id==='nutritionRecipeQualityE53'),
            optional: children.findIndex(el=>el.id==='e89RecipeOptionalDetails'),
            status: children.findIndex(el=>el.id==='nutritionRecipeSaveStatus'),
            optionalFields: ['nutritionRecipeNotes','nutritionRecipeInstructions','nutritionRecipePrepTime','nutritionRecipeCookTime','nutritionRecipeFinishedWeight'].every(id=>document.querySelector('#e89RecipeOptionalDetails').contains(document.getElementById(id))),
            allFieldsRemainInForm: ['nutritionRecipeName','nutritionRecipeServings','nutritionRecipeNotes','nutritionRecipeInstructions','nutritionRecipePrepTime','nutritionRecipeCookTime','nutritionRecipeFinishedWeight','nutritionRecipeIngredientEditor','nutritionRecipeIngredientSearch','nutritionRecipeSaveBtn'].every(id=>form.contains(document.getElementById(id)))
          };
        }''')
        passed = collapsed and order['name'] < order['servings'] < order['workspace'] < order['quality'] < order['optional'] < order['status'] and order['optionalFields'] and order['allFieldsRemainInForm']
        scroll_top = page.locator('#nutritionAdvancedBody').evaluate('(el)=>el.scrollTop')
        name_box = page.locator('#nutritionRecipeName').bounding_box()
        passed = passed and scroll_top == 0 and bool(name_box and name_box['y'] >= 0 and name_box['y'] < 844)
        checks.append({'name': 'mobile new recipe editor prioritizes name, servings and ingredients; optional fields folded', 'passed': passed, 'result': {'detailsCollapsed': collapsed, 'modalScrollTop': scroll_top, 'nameBox': name_box, **order}})
        if not passed: failures.append('mobile recipe editor ordering/progressive disclosure failed')
        page.screenshot(path=str(screenshots / 'e89-recipe-editor-mobile-light-initial.png'), full_page=True)

        page.wait_for_selector('#e84RecipeFoodHint')
        page.wait_for_selector('#e85RecipeQuickFoods')
        integration = page.evaluate('''() => ({
          hintInsideSearch: document.querySelector('#nutritionRecipeSaveForm .nutrition-recipe-add-ingredient').contains(document.getElementById('e84RecipeFoodHint')),
          quickFoodsInsideSearch: document.querySelector('#nutritionRecipeSaveForm .nutrition-recipe-add-ingredient').contains(document.getElementById('e85RecipeQuickFoods')),
          resultsInsideSearch: document.querySelector('#nutritionRecipeSaveForm .nutrition-recipe-add-ingredient').contains(document.getElementById('nutritionRecipeIngredientResults'))
        })''')
        passed = all(integration.values())
        checks.append({'name': 'E84 hint, E85 personal foods and result list remain integrated', 'passed': passed, 'result': integration})
        if not passed: failures.append('search helper panels moved outside recipe ingredient search section')

        page.locator('#e89RecipeOptionalDetails > summary').click()
        page.locator('#nutritionRecipeNotes').fill('Dejar reposar cinco minutos')
        page.locator('#nutritionRecipeInstructions').fill('Mezclar\nServir')
        page.locator('#nutritionRecipePrepTime').fill('7')
        optional_draft = page.evaluate('''() => {
          const d=window.__agendaNutritionRecipeDraftE53.getDraft();
          return { notes:d.notes, instructions:d.instructions, prep:d.prepTime, count:d.ingredients.length };
        }''')
        passed = optional_draft['notes'] == 'Dejar reposar cinco minutos' and optional_draft['instructions'] == ['Mezclar','Servir'] and optional_draft['prep'] == '7' and optional_draft['count'] == 1
        checks.append({'name': 'optional recipe fields retain their original values and draft bridge', 'passed': passed, 'result': optional_draft})
        if not passed: failures.append('optional field values or E53 draft bridge changed after reorganizing form')

        page.locator('#nutritionRecipeIngredientSearch').fill('banana')
        page.locator('#nutritionRecipeIngredientSearchBtn').click()
        page.wait_for_selector('#nutritionRecipeIngredientResults [data-recipe-search-result]')
        page.locator('#nutritionRecipeIngredientResults [data-recipe-search-result]').click()
        page.wait_for_function("document.querySelector('#nutritionRecipeIngredientEditor')?.innerText.includes('Banana')")
        ingredients = page.locator('#nutritionRecipeIngredientEditor').inner_text()
        draft_count = page.evaluate('window.__agendaNutritionRecipeDraftE53.getDraft().ingredients.length')
        passed = 'Banana' in ingredients and draft_count == 2
        checks.append({'name': 'search and add ingredient still updates the selected ingredients list', 'passed': passed, 'result': {'ingredientEditor': ingredients, 'draftCount': draft_count}})
        if not passed: failures.append('existing add ingredient flow did not update the editor list')

        page.screenshot(path=str(screenshots / 'e89-recipe-editor-mobile-light-edited.png'), full_page=True)
        mobile_box = page.locator('#nutritionAdvancedModal .nutrition-advanced-modal').bounding_box()
        passed = bool(mobile_box and mobile_box['width'] <= 390 and mobile_box['x'] >= 0)
        checks.append({'name': 'mobile recipe modal fits the viewport without horizontal overflow', 'passed': passed, 'result': mobile_box})
        if not passed: failures.append('mobile recipe modal overflows horizontal viewport')

        page.locator('#nutritionRecipeName').fill('Receta de prueba E89')
        page.locator('#nutritionRecipeSaveBtn').click()
        page.wait_for_selector('#nutritionRecipeList')
        save_result = page.evaluate('''() => ({
          calls:window.__savedRecipeCalls.length,
          operationKey:window.__savedRecipeCalls[0]?.operationKey || '',
          name:window.__savedRecipeCalls[0]?.name || '',
          ingredients:window.__savedRecipeCalls[0]?.ingredients?.length || 0,
          notes:window.__savedRecipeCalls[0]?.notes || ''
        })''')
        passed = save_result['calls'] == 1 and bool(save_result['operationKey']) and save_result['name'] == 'Receta de prueba E89' and save_result['ingredients'] == 2 and save_result['notes'] == 'Dejar reposar cinco minutos'
        checks.append({'name': 'reorganized editor still saves through the existing E88 idempotent path', 'passed': passed, 'result': save_result})
        if not passed: failures.append('existing recipe save/idempotency contract changed after layout reordering')

        desktop = browser.new_page(viewport={'width': 1366, 'height': 900}, is_mobile=False, color_scheme='light')
        desktop.set_content(HTML, wait_until='domcontentloaded')
        add_app_scripts(desktop)
        desktop.locator('#nutritionMealBuilderSaveRecipe').click()
        desktop.wait_for_selector('#nutritionRecipeSaveForm[data-e89-recipe-layout="1"]')
        desktop_open = desktop.locator('#e89RecipeOptionalDetails').evaluate('(el)=>el.open')
        desktop.screenshot(path=str(screenshots / 'e89-recipe-editor-desktop-light.png'), full_page=True)
        passed = desktop_open
        checks.append({'name': 'desktop keeps optional recipe fields open', 'passed': passed, 'result': {'detailsOpen': desktop_open}})
        if not passed: failures.append('desktop editor unexpectedly collapsed optional fields')

        edit = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, color_scheme='dark')
        edit.set_content(HTML, wait_until='domcontentloaded')
        add_app_scripts(edit)
        edit.locator('#nutritionOpenRecipesBtn').click()
        edit.wait_for_selector('[data-recipe-edit="recipe-existing"]')
        edit.locator('[data-recipe-edit="recipe-existing"]').click()
        edit.wait_for_selector('#nutritionRecipeSaveForm[data-e89-recipe-layout="1"]')
        existing_open = edit.locator('#e89RecipeOptionalDetails').evaluate('(el)=>el.open')
        existing_values = edit.evaluate('''() => ({
          notes:document.getElementById('nutritionRecipeNotes').value,
          instructions:document.getElementById('nutritionRecipeInstructions').value,
          finished:document.getElementById('nutritionRecipeFinishedWeight').value
        })''')
        passed = existing_open and existing_values['notes'] == 'Usar leche fría' and 'Mezclar los ingredientes' in existing_values['instructions'] and existing_values['finished'] == '250'
        checks.append({'name': 'mobile edit keeps existing optional recipe data visible', 'passed': passed, 'result': {'detailsOpen': existing_open, **existing_values}})
        if not passed: failures.append('mobile edit hid existing optional recipe data')
        edit.screenshot(path=str(screenshots / 'e89-recipe-editor-mobile-dark-existing.png'), full_page=True)

        browser.close()

    result = {'stage': 'E89', 'checks': checks, 'passed': sum(bool(item['passed']) for item in checks), 'total': len(checks), 'failures': failures}
    report = ROOT / 'tests/artifacts/e89/recipe-editor-guided-layout-browser-audit.json'
    report.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(result, ensure_ascii=False, indent=2))
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
