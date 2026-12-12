#!/usr/bin/env python3
"""E69 regression audit for manual meal-detail toggles vs. E18 auto preferences."""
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
                return f'<style data-e69-source="{css_path.name}">\n{css_path.read_text(encoding="utf-8")}\n</style>'
        return ''

    html = re.sub(r'<link\b[^>]*href="([^"]+)"[^>]*>', inline, html, flags=re.I)
    html = re.sub(r'<script\b[^>]*>.*?</script\s*>', '', html, flags=re.I | re.S)
    return html


def add_card(page, card_id: str, title: str) -> None:
    page.evaluate('''({cardId,title}) => {
      const list = document.getElementById('mealList');
      const card = document.createElement('article');
      card.className = 'meal-card'; card.dataset.mealId = cardId;
      const head = document.createElement('div'); head.className = 'meal-card-head';
      const left = document.createElement('div');
      const name = document.createElement('div'); name.className = 'meal-name'; name.textContent = title;
      const foods = document.createElement('div'); foods.className = 'meal-foods'; foods.textContent = 'Pan blanco 60 g, dulce de leche 15 g';
      const meta = document.createElement('div'); meta.className = 'meal-meta';
      ['Cal: 206.9','Prot: 6.2 g','Carbs: 38 g','Grasas: 3 g'].forEach(value => {
        const chip=document.createElement('span');chip.className='meal-chip';chip.textContent=value;meta.append(chip);
      });
      left.append(name,foods,meta); head.append(left); card.append(head); list.append(card);
    }''', {'cardId': card_id, 'title': title})


def main() -> None:
    output = ROOT / 'tests/artifacts/e69/meal-details-toggle-browser-audit.json'
    output.parent.mkdir(parents=True, exist_ok=True)
    viewports = [(390, 844, '390-mobile'), (611, 844, '611-user-width'), (768, 1024, '768-tablet'), (1366, 768, '1366-desktop')]
    failures: list[str] = []
    checks: list[dict] = []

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
                page.evaluate('''(theme) => {
                  document.getElementById('app')?.classList.remove('hidden');
                  document.getElementById('nutritionPanel')?.classList.add('open','v32-section-active');
                  document.body.classList.toggle('light', theme === 'light');
                  document.getElementById('mealList').replaceChildren();
                }''', theme)
                page.add_script_tag(content="let nutritionMeals=[]; let nutritionLoadingDay=null; function cacheRead(name){return name==='nutritionMealsAll'?[]:null;}")
                add_card(page, f'e69-{label}-{theme}', 'Comida de prueba')
                for name in [
                    '68-nutrition-guided-layout-e13.js',
                    '70-nutrition-task-hub-e15.js',
                    '71-nutrition-meal-cards-e16.js',
                    '72-nutrition-microinteractions-e17.js',
                    '73-nutrition-view-preferences-e18.js',
                    '89-nutrition-catalog-quality-details-e68.js',
                    '100-nutrition-dashboard-compact-e87-5.js',
                ]:
                    page.add_script_tag(path=str(ROOT / 'js' / name))
                page.wait_for_timeout(120)

                details = page.locator('#mealList .meal-card').first.locator(':scope > .e15-meal-details')
                summary = details.locator(':scope > summary')
                preview = page.locator('#mealList .meal-card').first.locator('.e15-meal-card-preview')
                initial = details.evaluate('(node) => node.open')

                # Manual toggle must remain authoritative after any card-subtree update.
                summary.click()
                expected_after_click = not initial
                page.wait_for_function('(expected) => document.querySelector("#mealList .e15-meal-details")?.open === expected', arg=expected_after_click)
                if details.evaluate('(node) => node.dataset.e15UserToggled') != '1':
                    failures.append(f'{label}/{theme}: manual toggle was not marked')

                # Reproduce the mutation that previously caused E18 to re-apply the responsive default.
                page.evaluate('''() => {
                  const card = document.querySelector('#mealList .meal-card');
                  const badge = document.createElement('span');
                  badge.className = 'e69-consumption-update'; badge.textContent = 'Consumo actualizado';
                  card.querySelector('.meal-card-head > div').append(badge);
                  document.dispatchEvent(new CustomEvent('agenda:nutrition-meals-loaded'));
                }''')
                page.wait_for_timeout(120)
                if details.evaluate('(node) => node.open') != expected_after_click:
                    failures.append(f'{label}/{theme}: manual state was overwritten after DOM update + meals-loaded')
                if preview.evaluate('(node) => node.hidden') != (not expected_after_click):
                    failures.append(f'{label}/{theme}: preview did not stay synchronized after update')
                checks.append({'viewport': label, 'theme': theme, 'check': 'manual-state-survives-card-update', 'passed': details.evaluate('(n)=>n.open') == expected_after_click})
                # Repeated clicks continue working after an unrelated update.
                summary.click()
                page.wait_for_function('(expected) => document.querySelector("#mealList .e15-meal-details")?.open === expected', arg=initial)
                # El evento `toggle` es asíncrono: esperar también a que la vista
                # previa refleje el nuevo estado antes de evaluar la sincronización.
                page.wait_for_function('(expected) => document.querySelector("#mealList .e15-meal-card-preview")?.hidden === expected', arg=not initial)
                if preview.evaluate('(node) => node.hidden') != (not initial):
                    failures.append(f'{label}/{theme}: second manual toggle did not sync preview')
                checks.append({'viewport': label, 'theme': theme, 'check': 'second-toggle-works', 'passed': details.evaluate('(n)=>n.open') == initial})

                # An explicit preference save/apply is allowed to override the manual card choice.
                page.evaluate('''() => window.AgendaNutritionViewPreferences?.apply({force:true})''')
                preferred = False  # E87.5: default E18 mode keeps per-meal details folded at every width
                if details.evaluate('(node) => node.open') != preferred:
                    failures.append(f'{label}/{theme}: explicit force apply did not apply current display preference')
                if details.evaluate('(node) => node.dataset.e15UserToggled || ""'):
                    failures.append(f'{label}/{theme}: explicit preference apply did not clear manual override')
                checks.append({'viewport': label, 'theme': theme, 'check': 'explicit-preference-can-override', 'passed': details.evaluate('(n)=>n.open') == preferred})
                # Capture one single closed card at the width of the user's screenshot.
                if width == 611 and theme == 'dark' and not preferred:
                    page.screenshot(path=str(ROOT / 'tests/artifacts/e69/611px-dark-meal-details-fixed.png'), full_page=False)

                # Newly rendered cards still receive the default once, then respect manual choice.
                add_card(page, f'e69-dynamic-{label}-{theme}', 'Comida dinámica')
                page.wait_for_function('document.querySelectorAll("#mealList .e15-meal-details").length === 2')
                dynamic = page.locator('#mealList .meal-card').nth(1).locator(':scope > .e15-meal-details')
                page.wait_for_timeout(80)
                if dynamic.evaluate('(node) => node.open') != preferred:
                    failures.append(f'{label}/{theme}: newly rendered card did not receive default preference')
                dynamic.locator(':scope > summary').click()
                manual = not preferred
                page.wait_for_function('(expected) => document.querySelectorAll("#mealList .e15-meal-details")[1]?.open === expected', arg=manual)
                page.evaluate('''() => {
                  const card=document.querySelectorAll('#mealList .meal-card')[1];
                  const changed=document.createElement('span');changed.textContent='Actualización';card.append(changed);
                }''')
                page.wait_for_timeout(100)
                if dynamic.evaluate('(node) => node.open') != manual:
                    failures.append(f'{label}/{theme}: dynamic card manual state was overwritten')
                checks.append({'viewport': label, 'theme': theme, 'check': 'dynamic-card-keeps-manual-state', 'passed': dynamic.evaluate('(n)=>n.open') == manual})

                # Capture the tablet layout after preference restoration.
                if width == 768 and theme == 'dark':
                    page.screenshot(path=str(ROOT / 'tests/artifacts/e69/768px-dark-meal-details-fixed.png'), full_page=False)
                context.close()
        browser.close()

    report = {
        'audit': 'E69 meal-details manual-toggle regression',
        'passed': not failures,
        'total': len(checks),
        'passed_count': sum(1 for item in checks if item['passed']),
        'viewports': [item[2] for item in viewports],
        'themes': ['light', 'dark'],
        'checks': checks,
        'failures': failures,
    }
    output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
