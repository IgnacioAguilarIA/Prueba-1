#!/usr/bin/env python3
"""E63 browser audit: main nutrition dashboard layout across light/dark and viewports."""
from __future__ import annotations
import json, re
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]

def build_html() -> str:
    html = (ROOT / 'index.html').read_text(encoding='utf-8')
    def inline(match):
        href = match.group(1)
        if href.startswith('./css/'):
            css = ROOT / href.split('?', 1)[0][2:]
            if css.exists():
                return f'<style data-e63-source="{css.name}">\n{css.read_text(encoding="utf-8")}\n</style>'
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
    for width, height, theme in [(320, 740, 'light'), (360, 800, 'dark'), (390, 844, 'light'), (768, 1024, 'light'), (1024, 800, 'dark'), (1366, 900, 'light')]:
        page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1, is_mobile=width < 500, has_touch=width < 900)
        page.set_content(build_html(), wait_until='domcontentloaded')
        page.evaluate('''theme => {
          document.getElementById('app')?.classList.remove('hidden');
          document.getElementById('authScreen')?.classList.add('hidden');
          document.body.classList.toggle('light', theme === 'light');
          const panel = document.getElementById('nutritionPanel');
          panel?.classList.add('open','v32-section-active');
          window.AgendaNutritionAdvanced = { openRecipes() {} };
          const actions = panel.querySelector('.nutrition-actions');
          [['nutritionWeeklyPlannerBtn','🗓️ Ver semana','Planificación semanal'],['nutritionShoppingListBtn','🛒 Lista de compras','Compras'],['nutritionPantryBtn','🥫 Despensa','Administrar existencias'],['nutritionStatsBtn','📊 Estadísticas','Consumo e historial'],['nutritionQualityOpen','🔎 Calidad y exportar','Calidad e informes'],['nutritionCopyDayBtn','🔁 Copiar día','Repetir una rutina']].forEach(([id,label,title]) => { const button=document.createElement('button'); button.type='button'; button.id=id; button.textContent=label; button.title=title; actions.insertBefore(button,document.getElementById('addMealBtn')); });
          const days = document.getElementById('nutritionDays');
          days.innerHTML = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'].map((day,i) => `<button type="button" class="workout-day-btn${i===0?' active':''}" aria-pressed="${i===0}">${day}</button>`).join('');
          const list = document.getElementById('mealList');
          list.innerHTML = '<article class="meal-card" data-meal-id="sample-meal"><div class="meal-card-head"><div><div class="meal-name">Avena con yogur y fruta</div><div class="meal-foods">Avena 50 g, yogur natural 150 g y banana 80 g</div><div class="meal-description">Desayuno de ejemplo para la revisión visual</div><div class="meal-meta">' + ['Cal: 350','Prot: 19 g','Carbs: 52 g','Grasas: 8 g','Hora: 08:00'].map(text => '<span class="meal-chip">'+text+'</span>').join('') + '</div></div><div class="meal-actions"><button type="button" class="meal-action" title="Editar">✎</button><button type="button" class="meal-action delete" title="Eliminar">×</button></div></div></article>';
          const tabs = document.getElementById('mealTabs');
          tabs.innerHTML = ['Pre entrenamiento','Post entrenamiento','Almuerzo','Merienda','Cena','Antes de dormir'].map((name,i) => `<button type="button" class="meal-tab${i===2?' active':''}" aria-pressed="${i===2}">${name}</button>`).join('');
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
          const details = document.getElementById('nutritionDetailsDisclosure');
          if (details) details.open = true;
          const goalGrid = document.getElementById('nutritionGoals');
          if (goalGrid) goalGrid.innerHTML = [
            ['Calorías','1.850 kcal','Plan del día'],['Proteínas','92 g','Plan del día'],
            ['Carbohidratos','210 g','Plan del día'],['Grasas','61 g','Plan del día']
          ].map(([name,value,note]) => `<article class="goal-card"><h4>${name}</h4><strong>${value}</strong><span>${note}</span><div class="goal-bar"><span style="width:50%"></span></div></article>`).join('');
          const goals = document.getElementById('nutritionGoalsDisclosure');
          if (goals) goals.open = true;
        }''', theme)
        # Run only the existing presentation layers that own the dashboard groups.
        page.add_script_tag(path=str(ROOT / 'js/68-nutrition-guided-layout-e13.js'))
        page.add_script_tag(path=str(ROOT / 'js/70-nutrition-task-hub-e15.js'))
        page.wait_for_timeout(100)
        default_details_open = page.locator('#nutritionDetailsDisclosure').evaluate('(el) => el.open')
        page.locator('#nutritionDetailsDisclosure').evaluate('(el) => { el.open = true; }')
        # The global navigation is part of the application shell, not this panel-only visual comparison.
        page.add_style_tag(content='.topbar, #mobileNav, #v32SectionNav, #settingsDrawer{display:none!important}')
        state = page.evaluate('''() => {
          const panel = document.getElementById('nutritionPanel');
          const rect = el => { const r=el.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height,left:r.left,right:r.right}; };
          const summaryHead = panel.querySelector('.nutrition-day-summary-head');
          const detailsBody = panel.querySelector('.e13-nutrition-details .e13-disclosure-body');
          const days = [...panel.querySelectorAll('#nutritionDays .workout-day-btn')];
          const visible = el => !!el && getComputedStyle(el).display !== 'none';
          return {
            viewport: innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
            summaryHeadDisplay: getComputedStyle(summaryHead).display,
            summaryHeadColumns: getComputedStyle(summaryHead).gridTemplateColumns,
            detailColumns: getComputedStyle(detailsBody).gridTemplateColumns,
            dayCount: days.length,
            toolCount: panel.querySelectorAll('#nutritionMoreTools .e15-tool-group-actions > button').length,
            toolGroups: panel.querySelectorAll('#nutritionMoreTools .e15-tool-group:not([hidden])').length,
            mealCardCount: panel.querySelectorAll('#mealList .meal-card').length,
            dayHeights: days.map(b => b.getBoundingClientRect().height),
            activeDay: days.find(b => b.classList.contains('active'))?.textContent,
            summaryVisible: visible(panel.querySelector('#nutritionDaySummary')),
            plannedPanelVisible: visible(panel.querySelector('.nutrition-summary-planned')),
            consumedPanelVisible: visible(panel.querySelector('.nutrition-summary-consumed')),
            dayBounds: rect(panel.querySelector('#nutritionDays')),
            summaryBounds: rect(panel.querySelector('#nutritionDaySummary')),
            detailsOpen: panel.querySelector('#nutritionDetailsDisclosure')?.open,
            theme: document.body.classList.contains('light') ? 'light' : 'dark'
          };
        }''')
        check(f'{width}px {theme}: no horizontal overflow', state['scrollWidth'] <= width, str(state))
        check(f'{width}px {theme}: all 7 selectable days are rendered', state['dayCount'] == 7, str(state['dayCount']))
        check(f'{width}px {theme}: all 9 existing secondary tools remain grouped', state['toolCount'] == 9 and state['toolGroups'] == 4, str(state))
        check(f'{width}px {theme}: existing meal cards remain present', state['mealCardCount'] == 1, str(state['mealCardCount']))
        check(f'{width}px {theme}: the main summary and both data groups remain visible', state['summaryVisible'] and state['plannedPanelVisible'] and state['consumedPanelVisible'], str(state))
        if width < 900:
            check(f'{width}px {theme}: day controls have 44px touch targets', min(state['dayHeights']) >= 44, str(state['dayHeights']))
        if width <= 700:
            check(f'{width}px {theme}: summary and nutrient details stack in one column', state['summaryHeadDisplay'] == 'grid' and len(state['detailColumns'].split()) == 1, str(state))
        elif width <= 900:
            check(f'{width}px {theme}: tablet nutrient panels stack cleanly', len(state['detailColumns'].split()) == 1, str(state))
        else:
            check(f'{width}px {theme}: planned and consumed nutrient panels align in two columns', len(state['detailColumns'].split()) == 2, str(state))
        if width in (390, 1366):
            shots = ROOT / 'tests' / 'artifacts' / 'e63' / 'screenshots'
            shots.mkdir(parents=True, exist_ok=True)
            if width <= 700:
                page.locator('#nutritionDetailsDisclosure').evaluate('(el) => { el.open = false; }')
            page.locator('#nutritionPanel').screenshot(path=str(shots / f'{width}px-{theme}-dashboard.png'))
        page.close()
    browser.close()

out = ROOT / 'tests' / 'artifacts' / 'e63' / 'dashboard-browser-audit.json'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps({'checks': checks, 'passed': sum(c['passed'] for c in checks), 'total': len(checks)}, ensure_ascii=False, indent=2), encoding='utf-8')
print(f"E63 dashboard browser audit: {sum(c['passed'] for c in checks)}/{len(checks)} checks passed")
