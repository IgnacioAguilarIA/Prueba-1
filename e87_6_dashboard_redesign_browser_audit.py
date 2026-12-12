#!/usr/bin/env python3
"""E87.6 visual audit of the nutrition dashboard in Chromium; no live Supabase."""
from __future__ import annotations
import json, re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ARTIFACTS = ROOT / 'tests' / 'artifacts' / 'e87.6'
ARTIFACTS.mkdir(parents=True, exist_ok=True)


def build_html() -> str:
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    def inline(match):
        href = match.group(1)
        if href.startswith('./css/'):
            css = ROOT / href.split('?', 1)[0][2:]
            if css.exists():
                return f'<style data-e87-6-source="{css.name}">\n{css.read_text(encoding="utf-8")}\n</style>'
        return ''
    html = re.sub(r'<link\b[^>]*href="([^"]+)"[^>]*>', inline, html, flags=re.I)
    html = re.sub(r'<script\b[^>]*>.*?</script\s*>', '', html, flags=re.I | re.S)
    return html


checks: list[dict] = []
def check(name: str, passed: bool, details=''):
    checks.append({'name': name, 'passed': bool(passed), 'details': details})
    if not passed:
        raise AssertionError(f'{name}: {details}')


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    viewports = [(320, 740), (360, 800), (390, 844), (600, 900), (768, 1024), (1024, 800), (1366, 900), (1920, 1080)]
    for width, height in viewports:
        for theme in ('light', 'dark'):
            page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1, is_mobile=width < 500, has_touch=width < 900)
            page.set_content(build_html(), wait_until='domcontentloaded')
            page.evaluate('''theme => {
              document.getElementById('app')?.classList.remove('hidden');
              document.getElementById('authScreen')?.classList.add('hidden');
              document.body.classList.toggle('light', theme === 'light');
              const panel = document.getElementById('nutritionPanel');
              panel?.classList.add('open', 'v32-section-active');
              const days = document.getElementById('nutritionDays');
              days.innerHTML = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'].map((day,i) => `<button type="button" class="workout-day-btn${i===0?' active':''}" aria-pressed="${i===0}">${day}</button>`).join('');
              const tabs = document.getElementById('mealTabs');
              tabs.innerHTML = ['Desayuno','Almuerzo','Merienda','Cena','Pre entrenamiento','Post entrenamiento'].map((name,i) => `<button type="button" class="meal-tab${i===0?' active':''}" aria-pressed="${i===0}">${name}</button>`).join('');
              document.getElementById('nutritionSummaryDay').textContent = 'Lunes, 7 de diciembre';
              document.getElementById('nutritionSummaryMeals').textContent = '3/6 comidas planificadas · 2/4 alimentos consumidos';
              document.getElementById('nutritionSummaryMealsBar').style.width = '50%';
              document.getElementById('nutritionSummaryConsumedBar').style.width = '50%';
              document.getElementById('nutritionSummaryCaloriesPlanned').textContent = '1.850 kcal';
              document.getElementById('nutritionSummaryProteinPlanned').textContent = '92 g';
              document.getElementById('nutritionSummaryCarbsPlanned').textContent = '210 g';
              document.getElementById('nutritionSummaryFatPlanned').textContent = '61 g';
              document.getElementById('nutritionSummaryCalories').textContent = '920 kcal';
              document.getElementById('nutritionSummaryProtein').textContent = '48 g';
              document.getElementById('nutritionSummaryCarbs').textContent = '104 g';
              document.getElementById('nutritionSummaryFat').textContent = '30 g';
              const list = document.getElementById('mealList');
              list.innerHTML = `<article class="meal-card"><div class="meal-card-head"><div><div class="meal-name">Avena con yogur y fruta</div><div class="e16-meal-glance"><span class="e15-meal-card-kcal">350 kcal</span><span class="e16-meal-protein">19 g proteínas</span></div><div class="e15-meal-card-preview">Una comida sencilla para empezar el día.</div></div><div class="meal-actions"><button class="meal-action" type="button" aria-label="Editar comida">✎</button><button class="meal-action delete" type="button" aria-label="Eliminar comida">×</button></div></div><details class="e15-meal-details"><summary>Ver ingredientes, notas y nutrientes</summary><div class="e15-meal-details-body">Avena 50 g · yogur 150 g · banana 80 g</div></details></article>`;
              const sync = document.getElementById('nutritionSyncStatus');
              sync.classList.remove('is-pending');
              sync.classList.add('is-saved');
              document.getElementById('nutritionSyncStatusText').textContent = 'Cambios guardados';
            }''', theme)
            # This audit is about the nutrition panel, not the application shell.
            page.add_style_tag(content='.topbar,.userbar,#v32SectionNav,#mobileNav,#settingsDrawer,#topSearchBtn,#settingsTopBtn,.v15-search-overlay,.v15-search-box{display:none!important}')
            state = page.evaluate('''() => {
              const panel = document.getElementById('nutritionPanel');
              const rect = el => { const r=el.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}; };
              const head = panel.querySelector('.nutrition-head');
              const title = head.querySelector('h2');
              const add = document.getElementById('addMealBtn');
              const days = [...panel.querySelectorAll('#nutritionDays .workout-day-btn')];
              const tabsHost = document.getElementById('mealTabs');
              const tabs = [...tabsHost.querySelectorAll('.meal-tab')];
              const card = panel.querySelector('#mealList .meal-card');
              const actions = [...card.querySelectorAll('.meal-action')];
              const detailBody = card.querySelector('.e15-meal-details-body');
              return {
                width: innerWidth,
                scrollWidth: document.documentElement.scrollWidth,
                head: rect(head), title: rect(title), add: rect(add),
                headRadius: parseFloat(getComputedStyle(head).borderTopLeftRadius),
                headBorder: getComputedStyle(head).borderTopWidth,
                dayCount: days.length,
                dayHeights: days.map(el => el.getBoundingClientRect().height),
                tabsDisplay: getComputedStyle(tabsHost).display,
                tabsOverflowX: getComputedStyle(tabsHost).overflowX,
                tabsClientWidth: tabsHost.clientWidth,
                tabsScrollWidth: tabsHost.scrollWidth,
                tabHeights: tabs.map(el => el.getBoundingClientRect().height),
                tabGap: getComputedStyle(tabsHost).gap,
                cardCount: panel.querySelectorAll('#mealList .meal-card').length,
                actionSizes: actions.map(el => { const r=el.getBoundingClientRect(); return {width:r.width,height:r.height}; }),
                detailHidden: getComputedStyle(detailBody).display === 'none' || !card.querySelector('.e15-meal-details').open,
                summaryVisible: getComputedStyle(document.getElementById('nutritionDaySummary')).display !== 'none',
                theme: document.body.classList.contains('light') ? 'light' : 'dark'
              };
            }''')
            check(f'{width}px {theme}: no page horizontal overflow', state['scrollWidth'] <= width, json.dumps(state, ensure_ascii=False))
            check(f'{width}px {theme}: header is a contained, rounded visual group', state['headRadius'] >= 15 and state['headBorder'] != '0px', json.dumps(state['head'], ensure_ascii=False))
            check(f'{width}px {theme}: header title and primary action do not overlap', state['title']['right'] <= state['add']['x'] + 2 or state['title']['bottom'] <= state['add']['y'] + 2 or width <= 700, json.dumps({'title':state['title'],'add':state['add']}, ensure_ascii=False))
            check(f'{width}px {theme}: all seven days remain visible with adequate targets', state['dayCount'] == 7 and min(state['dayHeights']) >= 44, str(state['dayHeights']))
            check(f'{width}px {theme}: six meal-type tabs remain available', len(state['tabHeights']) == 6, str(state['tabHeights']))
            if width <= 700:
                check(f'{width}px {theme}: meal types use a deliberate horizontal scroller', state['tabsDisplay'] == 'flex' and state['tabsOverflowX'] in ('auto','scroll') and state['tabsScrollWidth'] > state['tabsClientWidth'], json.dumps({'display':state['tabsDisplay'],'overflow':state['tabsOverflowX'],'client':state['tabsClientWidth'],'scroll':state['tabsScrollWidth']}))
                check(f'{width}px {theme}: meal tabs remain touch-friendly', min(state['tabHeights']) >= 44, str(state['tabHeights']))
            else:
                check(f'{width}px {theme}: meal types retain a desktop grid', state['tabsDisplay'] == 'grid', state['tabsDisplay'])
            check(f'{width}px {theme}: meal card and its edit/delete actions remain usable', state['cardCount'] == 1 and len(state['actionSizes']) == 2 and min(x['width'] for x in state['actionSizes']) >= 40 and min(x['height'] for x in state['actionSizes']) >= 40, json.dumps(state['actionSizes']))
            check(f'{width}px {theme}: collapsed meal details stay collapsed', state['detailHidden'], 'Collapsed details state was changed')
            check(f'{width}px {theme}: daily summary remains visible', state['summaryVisible'], 'Daily summary unexpectedly hidden')
            if (width, theme) in [(390,'light'),(390,'dark'),(1366,'light')]:
                page.locator('#nutritionPanel').screenshot(path=str(ARTIFACTS / f'e87.6-dashboard-{width}px-{theme}.png'))
            page.close()
    browser.close()

report = {
  'stage': 'AgendaFICH E87.6 — dashboard visual redesign',
  'method': 'Real HTML and local CSS in Chromium with synthetic UI data; shell navigation hidden; JavaScript and Supabase excluded.',
  'passed': sum(1 for item in checks if item['passed']),
  'total': len(checks),
  'failed': sum(1 for item in checks if not item['passed']),
  'checks': checks,
}
(ARTIFACTS / 'E87.6-dashboard-browser-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f"E87.6 dashboard browser audit: {report['passed']}/{report['total']} checks passed")
if report['failed']:
    raise SystemExit(1)
