#!/usr/bin/env python3
"""E64 browser regression: meal details must expand and collapse visually."""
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
                return f'<style data-e64-source="{css_path.name}">\n{css_path.read_text(encoding="utf-8")}\n</style>'
        return ''

    html = re.sub(r'<link\b[^>]*href="([^"]+)"[^>]*>', inline, html, flags=re.I)
    html = re.sub(r'<script\b[^>]*>.*?</script\s*>', '', html, flags=re.I | re.S)
    return html


def main() -> None:
    output = ROOT / 'tests/artifacts/e64/meal-details-collapse-browser-audit.json'
    output.parent.mkdir(parents=True, exist_ok=True)
    viewports = [(320, 740, '320-mobile'), (390, 844, '390-mobile'),
                 (768, 1024, '768-tablet'), (1366, 768, '1366-desktop')]
    failures: list[str] = []
    results: list[dict] = []

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            args=['--no-sandbox'],
            executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,
        )
        for width, height, label in viewports:
            for theme in ('light', 'dark'):
                context = browser.new_context(
                    viewport={'width': width, 'height': height},
                    is_mobile=width < 500,
                    has_touch=width < 900,
                )
                page = context.new_page()
                page.set_content(make_html(), wait_until='domcontentloaded')
                page.evaluate('''(theme) => {
                  document.getElementById('app')?.classList.remove('hidden');
                  const panel = document.getElementById('nutritionPanel');
                  panel.classList.add('open', 'v32-section-active');
                  document.body.classList.toggle('light', theme === 'light');
                  const list = document.getElementById('mealList');
                  list.innerHTML = '';
                  const card = document.createElement('article');
                  card.className = 'meal-card';
                  card.dataset.mealId = 'e64-test-meal';
                  const head = document.createElement('div');
                  head.className = 'meal-card-head';
                  const left = document.createElement('div');
                  const name = document.createElement('div');
                  name.className = 'meal-name';
                  name.textContent = 'Avena con yogur';
                  left.append(name);
                  const foods = document.createElement('div');
                  foods.className = 'meal-foods';
                  foods.textContent = 'Avena 50 g, yogur natural 150 g y banana 80 g';
                  left.append(foods);
                  const description = document.createElement('div');
                  description.className = 'meal-description';
                  description.textContent = 'Desayuno de prueba';
                  left.append(description);
                  const meta = document.createElement('div');
                  meta.className = 'meal-meta';
                  ['Cal: 350', 'Prot: 19 g', 'Hora: 08:00'].forEach(value => {
                    const chip = document.createElement('span');
                    chip.className = 'meal-chip';
                    chip.textContent = value;
                    meta.append(chip);
                  });
                  left.append(meta);
                  const actions = document.createElement('div');
                  actions.className = 'meal-actions';
                  head.append(left, actions);
                  card.append(head);
                  list.append(card);
                }''', theme)
                page.add_script_tag(content="let nutritionMeals=[]; let nutritionLoadingDay=null; function cacheRead(name){return name==='nutritionMealsAll'?[]:null;}")
                page.add_script_tag(path=str(ROOT / 'js/68-nutrition-guided-layout-e13.js'))
                page.add_script_tag(path=str(ROOT / 'js/70-nutrition-task-hub-e15.js'))
                page.add_script_tag(path=str(ROOT / 'js/71-nutrition-meal-cards-e16.js'))
                page.add_script_tag(path=str(ROOT / 'js/100-nutrition-dashboard-compact-e87-5.js'))
                page.wait_for_timeout(60)

                details = page.locator('#mealList .e15-meal-details')
                summary = page.locator('#mealList .e15-meal-details > summary')
                body = page.locator('#mealList .e15-meal-details-body')
                initial_open = details.evaluate('(node) => node.open')

                def inspect(stage: str, expected_open: bool) -> dict:
                    state = details.evaluate('''node => {
                      const body = node.querySelector('.e15-meal-details-body');
                      return {
                        open: node.open,
                        display: getComputedStyle(body).display,
                        height: Math.round(body.getBoundingClientRect().height),
                        bodyText: body.textContent.trim(),
                        label: node.querySelector(':scope > summary span:first-child')?.textContent.trim() || ''
                      };
                    }''')
                    if state['open'] != expected_open:
                        failures.append(f'{label}/{theme}/{stage}: open={state["open"]}, expected {expected_open}')
                    expected_display = 'grid' if expected_open else 'none'
                    if state['display'] != expected_display:
                        failures.append(f'{label}/{theme}/{stage}: body display={state["display"]}, expected {expected_display}')
                    if not state['bodyText']:
                        failures.append(f'{label}/{theme}/{stage}: meal details content was lost')
                    if expected_open and state['height'] <= 0:
                        failures.append(f'{label}/{theme}/{stage}: opened content has no visible height')
                    if not expected_open and state['height'] != 0:
                        failures.append(f'{label}/{theme}/{stage}: closed content still occupies {state["height"]} px')
                    return state

                inspect('initial', initial_open)
                summary.click()
                page.wait_for_function('(expected) => document.querySelector("#mealList .e15-meal-details")?.open === expected', arg=not initial_open)
                opened = inspect('after-first-toggle', not initial_open)
                summary.click()
                page.wait_for_function('(expected) => document.querySelector("#mealList .e15-meal-details")?.open === expected', arg=initial_open)
                closed_again = inspect('after-second-toggle', initial_open)
                results.append({
                    'viewport': label,
                    'theme': theme,
                    'initialOpen': initial_open,
                    'firstToggle': opened,
                    'secondToggle': closed_again,
                    'passes': not any(f.startswith(f'{label}/{theme}/') for f in failures),
                })
                context.close()
        browser.close()

    output.write_text(json.dumps({
        'audit': 'E64 meal details disclosure',
        'passed': not failures,
        'checks': len(results) * 3,
        'viewThemeCases': len(results),
        'failures': failures,
        'results': results,
    }, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({
        'passed': not failures,
        'checks': len(results) * 3,
        'viewThemeCases': len(results),
        'failures': failures,
        'report': str(output),
    }, ensure_ascii=False))
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
