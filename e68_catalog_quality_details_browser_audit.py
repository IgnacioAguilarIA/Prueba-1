#!/usr/bin/env python3
"""E68 browser audit: food-card disclosure, catalog quality UX and custom-food guidance."""
from __future__ import annotations
import json
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def make_html() -> str:
    html = (ROOT / 'index.html').read_text(encoding='utf-8')

    def inline(match: re.Match[str]) -> str:
        href = match.group(1)
        if href.startswith('./css/'):
            css_path = ROOT / href[2:].split('?', 1)[0]
            if css_path.exists():
                return f'<style data-e68-source="{css_path.name}">\n{css_path.read_text(encoding="utf-8")}\n</style>'
        return ''

    html = re.sub(r'<link\b[^>]*href="([^"]+)"[^>]*>', inline, html, flags=re.I)
    html = re.sub(r'<script\b[^>]*>.*?</script\s*>', '', html, flags=re.I | re.S)
    return html


def add_fixtures(page) -> None:
    page.evaluate('''() => {
      document.getElementById('app')?.classList.remove('hidden');
      const panel = document.getElementById('nutritionPanel');
      panel?.classList.add('open', 'v32-section-active');
      const list = document.getElementById('mealList');
      list.innerHTML = '';
      const addCard = (id, title) => {
        const card = document.createElement('article');
        card.className = 'meal-card'; card.dataset.mealId = id;
        const head = document.createElement('div'); head.className = 'meal-card-head';
        const left = document.createElement('div');
        const name = document.createElement('div'); name.className = 'meal-name'; name.textContent = title;
        left.append(name);
        const foods = document.createElement('div'); foods.className = 'meal-foods';
        foods.textContent = 'Avena 50 g, yogur 150 g y banana 80 g'; left.append(foods);
        const description = document.createElement('div'); description.className = 'meal-description';
        description.textContent = 'Descripción del desayuno que debe ocultarse junto con el resumen'; left.append(description);
        const meta = document.createElement('div'); meta.className = 'meal-meta';
        ['Cal: 350', 'Prot: 19 g', 'Hora: 08:00'].forEach(value => {
          const chip = document.createElement('span'); chip.className = 'meal-chip'; chip.textContent = value; meta.append(chip);
        });
        left.append(meta);
        const actions = document.createElement('div'); actions.className = 'meal-actions';
        head.append(left, actions); card.append(head); list.append(card);
        return card;
      };
      addCard('e68-primary', 'Desayuno de prueba');
    }''')


def main() -> None:
    output = ROOT / 'tests/artifacts/e68/catalog-quality-details-browser-audit.json'
    output.parent.mkdir(parents=True, exist_ok=True)
    viewports = [(320, 740, '320-mobile'), (390, 844, '390-mobile'),
                 (768, 1024, '768-tablet'), (1366, 768, '1366-desktop')]
    failures: list[str] = []
    results: list[dict] = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True, args=['--no-sandbox'],
            executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,
        )
        for width, height, label in viewports:
            for theme in ('light', 'dark'):
                context = browser.new_context(viewport={'width': width, 'height': height},
                    is_mobile=width < 500, has_touch=width < 900)
                page = context.new_page()
                page.set_content(make_html(), wait_until='domcontentloaded')
                page.evaluate('(theme) => document.body.classList.toggle("light", theme === "light")', theme)
                add_fixtures(page)
                page.evaluate('''() => {
                  window.__e68Saves = [];
                  window.AgendaNutritionData = {
                    saveUserFood: async food => {
                      const copy = JSON.parse(JSON.stringify(food));
                      window.__e68Saves.push(copy);
                      return {ok:true, food:{...copy, userFoodId:copy.userFoodId || 'e68-created'}};
                    },
                    loadUserFoods: async () => [],
                    deleteUserFood: async () => ({ok:true})
                  };
                }''')
                page.add_script_tag(content="let nutritionMeals=[]; let nutritionLoadingDay=null; function cacheRead(name){return name==='nutritionMealsAll'?[]:null;}")
                page.add_script_tag(path=str(ROOT / 'js/68-nutrition-guided-layout-e13.js'))
                page.add_script_tag(path=str(ROOT / 'js/70-nutrition-task-hub-e15.js'))
                page.add_script_tag(path=str(ROOT / 'js/71-nutrition-meal-cards-e16.js'))
                page.add_script_tag(path=str(ROOT / 'js/58-nutrition-advanced.js'))
                page.add_script_tag(path=str(ROOT / 'js/89-nutrition-catalog-quality-details-e68.js'))
                page.add_script_tag(path=str(ROOT / 'js/100-nutrition-dashboard-compact-e87-5.js'))
                page.wait_for_timeout(100)

                detail = page.locator('#mealList .meal-card').first.locator(':scope > .e15-meal-details')
                summary = detail.locator(':scope > summary')
                preview = page.locator('#mealList .meal-card').first.locator('.e15-meal-card-preview')
                body = detail.locator(':scope > .e15-meal-details-body')
                initial = detail.evaluate('(node) => node.open')
                state = preview.evaluate('(node) => ({hidden:node.hidden, display:getComputedStyle(node).display, text:node.textContent.trim()})')
                if state['hidden'] != (not initial):
                    failures.append(f'{label}/{theme}/initial-preview-hidden={state["hidden"]}; details-open={initial}')
                if not initial and state['display'] != 'none':
                    failures.append(f'{label}/{theme}/preview remained visible after details initially closed')
                if not state['text']:
                    failures.append(f'{label}/{theme}/preview content was lost')

                summary.click()
                page.wait_for_function('(expected) => document.querySelector("#mealList .e15-meal-details")?.open === expected', arg=not initial)
                page.wait_for_function('(expected) => document.querySelector("#mealList .e15-meal-card-preview")?.hidden === expected', arg=initial)
                open_state = {'detailsOpen': detail.evaluate('(n)=>n.open'), 'previewHidden': preview.evaluate('(n)=>n.hidden'),
                              'bodyText': body.evaluate('(node) => node.textContent.trim()')}
                if open_state['detailsOpen'] != (not initial) or open_state['previewHidden'] != initial:
                    failures.append(f'{label}/{theme}/first-toggle did not sync preview with disclosure')
                if not open_state['bodyText']:
                    failures.append(f'{label}/{theme}/meal description or nutrients disappeared')

                summary.click()
                page.wait_for_function('(expected) => document.querySelector("#mealList .e15-meal-details")?.open === expected', arg=initial)
                page.wait_for_function('(expected) => document.querySelector("#mealList .e15-meal-card-preview")?.hidden === expected', arg=not initial)
                closed_state = {'detailsOpen': detail.evaluate('(n)=>n.open'), 'previewHidden': preview.evaluate('(n)=>n.hidden'),
                                'previewDisplay': preview.evaluate('(n)=>getComputedStyle(n).display')}
                if closed_state['detailsOpen'] != initial or closed_state['previewHidden'] != (not initial):
                    failures.append(f'{label}/{theme}/second-toggle did not sync preview with disclosure')
                if not initial and closed_state['previewDisplay'] != 'none':
                    failures.append(f'{label}/{theme}/closed preview still occupies layout')

                # The observer must apply the same behavior to cards rendered later.
                page.evaluate('''() => {
                  const list=document.getElementById('mealList');
                  const card=document.createElement('article'); card.className='meal-card';
                  const head=document.createElement('div'); head.className='meal-card-head';
                  const left=document.createElement('div'); const name=document.createElement('div'); name.className='meal-name'; name.textContent='Cena dinámica';
                  const foods=document.createElement('div'); foods.className='meal-foods'; foods.textContent='Arroz y verduras';
                  left.append(name,foods); head.append(left); card.append(head); list.append(card);
                }''')
                page.wait_for_function('document.querySelectorAll("#mealList .e15-meal-card-preview").length >= 2')
                page.wait_for_function('document.querySelectorAll("#mealList .e15-meal-details").length >= 2')
                dynamic = page.locator('#mealList .meal-card').nth(1)
                dynamic_details = dynamic.locator(':scope > .e15-meal-details')
                dynamic_preview = dynamic.locator('.e15-meal-card-preview')
                dynamic_initial = dynamic_details.evaluate('(node) => node.open')
                if dynamic_initial:
                    dynamic_details.locator(':scope > summary').click()
                    page.wait_for_function('document.querySelectorAll("#mealList .e15-meal-details")[1]?.open === false')
                    page.wait_for_function('document.querySelectorAll("#mealList .e15-meal-card-preview")[1]?.hidden === true')
                dynamic_details.locator(':scope > summary').click()
                page.wait_for_function('document.querySelectorAll("#mealList .e15-meal-details")[1]?.open === true')
                page.wait_for_function('document.querySelectorAll("#mealList .e15-meal-card-preview")[1]?.hidden === false')

                # Exercise the actual E58 custom-food form, not a hand-written substitute.
                page.evaluate('window.AgendaNutritionAdvanced.openCustomFood()')
                page.wait_for_selector('#nutritionCustomFoodForm')
                artifacts = ROOT / 'tests/artifacts/e68'
                artifacts.mkdir(parents=True, exist_ok=True)
                if theme == 'light' and width in (390, 1366):
                    page.locator('#nutritionAdvancedModal .nutrition-advanced-modal').screenshot(path=str(artifacts / f'{width}px-light-custom-food-quality.png'))
                advisory = page.locator('#nutritionCustomFoodForm .e68-food-form-advisory')
                if advisory.count() != 1 or advisory.get_attribute('data-state') != 'incomplete':
                    failures.append(f'{label}/{theme}/custom-food blank-state advisory missing or incorrect')
                fiber_create = page.locator('#nutritionCustomFoodFiber')
                if fiber_create.input_value() != '' or fiber_create.evaluate('(node) => node.required'):
                    failures.append(f'{label}/{theme}/fiber should start blank and remain optional')
                create_fields = ['nutritionCustomFoodCalories','nutritionCustomFoodProtein','nutritionCustomFoodCarbs','nutritionCustomFoodFat']
                for element in create_fields:
                    field = page.locator('#' + element)
                    if field.input_value() != '' or not field.evaluate('(node) => node.required'):
                        failures.append(f'{label}/{theme}/{element} should start blank and required')
                for element, value in [('nutritionCustomFoodCalories','165'),('nutritionCustomFoodProtein','8.5'),
                                       ('nutritionCustomFoodCarbs','24'),('nutritionCustomFoodFat','3.2')]:
                    page.locator('#' + element).fill(value)
                page.wait_for_function('document.querySelector(".e68-food-form-advisory")?.dataset.state === "ok"')
                page.locator('#nutritionCustomFoodProtein').fill('50')
                page.locator('#nutritionCustomFoodCarbs').fill('40')
                page.locator('#nutritionCustomFoodFat').fill('20')
                page.wait_for_function('document.querySelector(".e68-food-form-advisory")?.dataset.state === "warning"')
                # Save a new custom food without fiber: the optional unknown marker must persist.
                page.locator('#nutritionCustomFoodName').fill('Alimento E68 de prueba')
                page.locator('#nutritionCustomFoodProtein').fill('8.5')
                page.locator('#nutritionCustomFoodCarbs').fill('24')
                page.locator('#nutritionCustomFoodFat').fill('3.2')
                page.locator('#nutritionCustomFoodSave').click()
                page.wait_for_function('window.__e68Saves?.length === 1')
                saved_new = page.evaluate('window.__e68Saves[0]')
                if 'fibra' not in saved_new.get('nutritionMissing', []) or saved_new.get('fiber') != 0:
                    failures.append(f'{label}/{theme}/new custom food did not persist unknown optional fiber separately from zero')

                page.evaluate('(food) => window.AgendaNutritionAdvanced.openCustomFood(food)', {
                    'userFoodId':'e68-existing', 'name':'Alimento incompleto', 'brand':'',
                    'calories':120, 'protein':4, 'carbs':20, 'fat':0, 'fiber':0,
                    'nutritionQualityStatus':'incomplete', 'nutritionMissing':['grasas','fibra'],
                    'servingQuantity':100, 'preparationState':'unspecified', 'categories':'Personalizado',
                    'ingredients':'', 'densityGPerMl':None, 'gramsPerUnit':None, 'gramsPerPortion':None
                })
                page.wait_for_selector('#nutritionCustomFoodForm')
                missing_fat = page.locator('#nutritionCustomFoodFat')
                if missing_fat.input_value() != '' or missing_fat.evaluate('(node) => node.required'):
                    failures.append(f'{label}/{theme}/editing an incomplete food did not preserve the unknown fat field')
                if missing_fat.get_attribute('data-e68-originally-missing') != '1':
                    failures.append(f'{label}/{theme}/missing-field edit marker was not retained')
                if advisory.get_attribute('data-state') != 'incomplete':
                    failures.append(f'{label}/{theme}/editing incomplete food lost the incomplete advisory')
                missing_fat.fill('3.2')
                page.wait_for_function('document.querySelector(".e68-food-form-advisory")?.dataset.state === "ok"')
                fiber_edit = page.locator('#nutritionCustomFoodFiber')
                if fiber_edit.input_value() != '' or fiber_edit.evaluate('(node) => node.required'):
                    failures.append(f'{label}/{theme}/editing should preserve unknown optional fiber as blank')
                page.locator('#nutritionCustomFoodSave').click()
                page.wait_for_function('window.__e68Saves?.length === 2')
                saved_edit_blank = page.evaluate('window.__e68Saves[1]')
                if saved_edit_blank.get('nutritionMissing') != ['fibra']:
                    failures.append(f'{label}/{theme}/editing should clear the fat marker but preserve blank fiber')

                # Complete the previously unknown fiber and ensure its marker is removed.
                page.evaluate('(food) => window.AgendaNutritionAdvanced.openCustomFood(food)', {
                    'userFoodId':'e68-existing', 'name':'Alimento incompleto', 'brand':'',
                    'calories':120, 'protein':4, 'carbs':20, 'fat':3.2, 'fiber':0,
                    'nutritionQualityStatus':'incomplete', 'nutritionMissing':['fibra'],
                    'servingQuantity':100, 'preparationState':'unspecified', 'categories':'Personalizado',
                    'ingredients':'', 'densityGPerMl':None, 'gramsPerUnit':None, 'gramsPerPortion':None
                })
                page.wait_for_selector('#nutritionCustomFoodForm')
                fiber_edit = page.locator('#nutritionCustomFoodFiber')
                if fiber_edit.input_value() != '' or fiber_edit.evaluate('(node) => node.required'):
                    failures.append(f'{label}/{theme}/known-missing fiber edit should start blank and optional')
                fiber_edit.fill('4.5')
                page.locator('#nutritionCustomFoodSave').click()
                page.wait_for_function('window.__e68Saves?.length === 3')
                saved_edit_fiber = page.evaluate('window.__e68Saves[2]')
                if 'fibra' in saved_edit_fiber.get('nutritionMissing', []) or saved_edit_fiber.get('fiber') != 4.5:
                    failures.append(f'{label}/{theme}/completing optional fiber did not clear its missing marker')

                results.append({'viewport': label, 'theme': theme, 'initialDetailsOpen': initial,
                    'firstToggle': open_state, 'secondToggle': closed_state,
                    'dynamicCardSync': True, 'customFoodAdvisory': 'core required + fiber optional; create persists unknown; edit clears filled fields and keeps/clears fiber marker correctly',
                    'passed': not any(f.startswith(f'{label}/{theme}/') for f in failures)})
                context.close()
        browser.close()

    report = {'audit':'E68 catalog quality and full meal-card disclosure', 'passed':not failures,
              'checks':len(results)*14, 'viewThemeCases':len(results), 'failures':failures, 'results':results}
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'passed':report['passed'], 'checks':report['checks'],
                      'viewThemeCases':report['viewThemeCases'], 'failures':failures,
                      'report':str(output)}, ensure_ascii=False))
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
