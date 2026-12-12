#!/usr/bin/env python3
"""Chromium audit for E66. Runs on local fixture data; does not contact Supabase."""
from __future__ import annotations

import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / 'tests' / 'artifacts' / 'e66' / 'consumption-presentation-audit.json'
VIEWPORTS = [(320, 740), (390, 844), (768, 1024), (1366, 900)]
THEMES = ['dark', 'light']

HTML = r'''<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="THEME" style="margin:0;font-family:system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;">
<section id="nutritionPanel" class="nutrition-panel section-view">
  <div id="nutritionDaySummary">
    <div class="nutrition-day-summary-head"><div><strong id="nutritionSummaryDay">Lunes</strong><span id="nutritionSummaryMeals">1 comida planificada</span></div></div>
    <div class="nutrition-summary-block nutrition-summary-consumed">
      <div class="nutrition-summary-metrics">
        <div class="nutrition-summary-metric"><span>Calorías consumidas</span><strong id="nutritionSummaryCalories">0 kcal</strong></div>
        <div class="nutrition-summary-metric"><span>Proteínas consumidas</span><strong id="nutritionSummaryProtein">0 g</strong></div>
        <div class="nutrition-summary-metric"><span>Carbohidratos consumidos</span><strong id="nutritionSummaryCarbs">0 g</strong></div>
        <div class="nutrition-summary-metric"><span>Grasas consumidas</span><strong id="nutritionSummaryFat">0 g</strong></div>
      </div>
    </div>
  </div>
  <div id="mealList">
    <article class="meal-card" data-meal-id="meal-1">
      <div class="meal-card-head"><div><div class="meal-name">Desayuno de prueba</div></div></div>
      <div class="nutrition-consumption-panel">
        <div class="nutrition-consumption-head"><div><strong>Alimentos de esta comida</strong><span>2/3 consumidos</span></div><button type="button" class="nutrition-consumption-all">✓ Marcar todos</button></div>
        <div class="nutrition-consumption-list">
          <div class="nutrition-consumption-item is-consumed"><span class="nutrition-consumption-check" aria-hidden="true">✓</span><span class="nutrition-consumption-name"><strong>Avena</strong><small>200 kcal</small></span><button type="button" class="nutrition-consumption-toggle" aria-pressed="true">✓ Consumido</button></div>
          <div class="nutrition-consumption-item is-consumed"><span class="nutrition-consumption-check" aria-hidden="true">✓</span><span class="nutrition-consumption-name"><strong>Yogur</strong><small>150 kcal</small></span><button type="button" class="nutrition-consumption-toggle" aria-pressed="true">✓ Consumido</button></div>
          <div class="nutrition-consumption-item"><span class="nutrition-consumption-check" aria-hidden="true"></span><span class="nutrition-consumption-name"><strong>Banana</strong><small>100 kcal</small></span><button type="button" class="nutrition-consumption-toggle" aria-pressed="false">○ Consumir</button></div>
        </div>
      </div>
    </article>
  </div>
</section>
</body></html>'''


def main() -> None:
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    checks: list[dict] = []
    failures: list[str] = []
    css = (ROOT / 'css' / '143-nutrition-consumption-summary-e66.css').read_text(encoding='utf-8')
    js = (ROOT / 'js' / '87-nutrition-consumption-presentation-e66.js').read_text(encoding='utf-8')
    summary_js = (ROOT / 'js' / '55-nutrition-live-summary.js').read_text(encoding='utf-8')

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True,
            executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,
            args=['--no-sandbox']
        )
        for width, height in VIEWPORTS:
            for theme in THEMES:
                page = browser.new_page(
                    viewport={'width': width, 'height': height},
                    device_scale_factor=1,
                    is_mobile=width < 500,
                    has_touch=width < 900
                )
                page.set_content(HTML.replace('THEME', 'light' if theme == 'light' else 'dark'))
                for stylesheet in [
                    'css/67-nutrition-daily-summary.css',
                    'css/69-nutrition-professional.css',
                    'css/71-nutrition-consumption.css',
                    'css/73-nutrition-stage1-summary.css',
                    'css/90-nutrition-mobile-e6.css',
                    'css/92-nutrition-professional-finish-e10.css',
                    'css/93-nutrition-premium-dashboard-e11.css',
                    'css/95-nutrition-guided-layout-e13.css',
                    'css/140-nutrition-dashboard-e63.css',
                ]:
                    page.add_style_tag(content=(ROOT / stylesheet).read_text(encoding='utf-8'))
                page.add_style_tag(content=css)
                page.evaluate('''() => {
                  window.currentUser = { id: 'e66-fixture-user' };
                  window.nutritionDay = 0;
                  window.DAYS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
                  window.MEAL_TYPES = ['Desayuno','Almuerzo','Cena'];
                  window.nutritionMeals = [{ id:'meal-1', day:0, meal_type:'Desayuno' }];
                  window.nutritionGoals = { calories: 2000, protein: 120, carbs: 250, fat: 70 };
                  window.AgendaNutritionData = {
                    weightInGrams: item => Number(item.quantity) * (item.unit === 'g' ? 1 : 1),
                    loadMealItems: async () => [
                      { id:'food-1', meal_id:'meal-1', name:'Avena', quantity:100, unit:'g', calories_per_100g:200, protein_per_100g:10, carbs_per_100g:30, fat_per_100g:5, consumed:true },
                      { id:'food-2', meal_id:'meal-1', name:'Yogur', quantity:100, unit:'g', calories_per_100g:300, protein_per_100g:15, carbs_per_100g:20, fat_per_100g:10, consumed:true },
                      { id:'food-3', meal_id:'meal-1', name:'Banana', quantity:50, unit:'g', calories_per_100g:200, protein_per_100g:5, carbs_per_100g:15, fat_per_100g:2, consumed:false }
                    ]
                  };
                }''')
                page.add_script_tag(content=summary_js)
                page.add_script_tag(content=js)
                page.wait_for_timeout(80)
                page.evaluate('''async () => {
                  window.AgendaNutritionLiveSummary.refresh();
                  await new Promise(resolve => setTimeout(resolve, 80));
                }''')

                state = page.evaluate('''() => {
                  const metrics = [...document.querySelectorAll('.e66-metric-comparison')].map(node => ({
                    key: node.dataset.metric,
                    state: node.dataset.state,
                    label: node.querySelector('.e66-metric-comparison-text')?.textContent,
                    width: node.querySelector('.e66-metric-comparison-fill')?.style.width,
                    aria: node.querySelector('[role="progressbar"]')?.getAttribute('aria-valuetext')
                  }));
                  const progress = document.querySelector('.e66-meal-consumption-progress');
                  const panel = document.querySelector('.nutrition-consumption-panel');
                  const rows = [...panel.querySelectorAll('.nutrition-consumption-item')];
                  return {
                    metrics,
                    progress: progress ? {
                      state: progress.dataset.state,
                      status: progress.querySelector('.e66-meal-consumption-status')?.textContent,
                      count: progress.querySelector('.e66-meal-consumption-count')?.textContent,
                      width: progress.querySelector('.e66-meal-consumption-fill')?.style.width,
                      aria: progress.querySelector('[role="progressbar"]')?.getAttribute('aria-valuetext')
                    } : null,
                    rowLabels: rows.map(row => row.querySelector('.nutrition-consumption-toggle')?.getAttribute('aria-label')),
                    scrollWidth: document.documentElement.scrollWidth,
                    viewport: innerWidth,
                    trackWidths: [...document.querySelectorAll('.e66-metric-comparison-track,.e66-meal-consumption-track')].map(el => el.getBoundingClientRect().width)
                  };
                }''')

                expected_labels = ['83% del total planificado', '91% del total planificado', '87% del total planificado', '94% del total planificado']
                got_labels = [metric['label'] for metric in state['metrics']]
                passed = len(state['metrics']) == 4 and got_labels == expected_labels
                checks.append({'name': f'{width}px {theme}: summary comparisons reflect the real E55 calculated totals', 'passed': passed, 'result': state['metrics']})
                if width in (390, 1366) and theme == 'light':
                    shots = REPORT.parent / 'screenshots'
                    shots.mkdir(parents=True, exist_ok=True)
                    page.locator('#nutritionPanel').screenshot(path=str(shots / f'{width}px-light-consumption-summary.png'))
                if not passed:
                    failures.append(f'Summary comparison mismatch at {width}px {theme}: {state["metrics"]}')

                page.evaluate('''() => document.dispatchEvent(new CustomEvent('agenda:nutrition-meal-item-consumption-changed', {detail:{
                  mealId:'meal-1',item:{id:'food-3',meal_id:'meal-1',name:'Banana',quantity:50,unit:'g',calories_per_100g:200,protein_per_100g:5,carbs_per_100g:15,fat_per_100g:2,consumed:true}
                }}))''')
                page.wait_for_timeout(20)
                changed = page.locator('.e66-metric-comparison-text').all_inner_texts()
                passed = changed == ['100% del total planificado'] * 4
                checks.append({'name': f'{width}px {theme}: consumption events immediately refresh the summary comparisons', 'passed': passed, 'result': changed})
                if not passed:
                    failures.append(f'Summary did not refresh after consumption event at {width}px {theme}: {changed}')

                progress_ok = bool(state['progress']) and state['progress']['state'] == 'progress' and state['progress']['count'] == '2/3 alimentos' and state['progress']['width'] == '67%'
                checks.append({'name': f'{width}px {theme}: meal panel shows partial consumption progress and accessible value', 'passed': progress_ok, 'result': state['progress']})
                if not progress_ok:
                    failures.append(f'Meal progress mismatch at {width}px {theme}: {state["progress"]}')

                accessible = len(state['rowLabels']) == 3 and all(state['rowLabels']) and state['progress']['aria'] == '2 de 3 alimentos consumidos'
                checks.append({'name': f'{width}px {theme}: consumption actions and progress have accessible labels', 'passed': accessible, 'result': {'labels': state['rowLabels'], 'aria': state['progress']['aria']}})
                if not accessible:
                    failures.append(f'Accessibility labels missing at {width}px {theme}')

                # Simulate E54's innerHTML re-render after toggling the final food.
                page.locator('.nutrition-consumption-list').evaluate('''el => {
                  el.innerHTML = [...el.querySelectorAll('.nutrition-consumption-item')].map(row => {
                    const name = row.querySelector('strong')?.textContent || 'Alimento';
                    return `<div class="nutrition-consumption-item is-consumed"><span class="nutrition-consumption-check" aria-hidden="true">✓</span><span class="nutrition-consumption-name"><strong>${name}</strong><small>Dato actualizado</small></span><button type="button" class="nutrition-consumption-toggle" aria-pressed="true">✓ Consumido</button></div>`;
                  }).join('');
                }''')
                page.wait_for_timeout(40)
                complete = page.evaluate('''() => {
                  const p = document.querySelector('.e66-meal-consumption-progress');
                  return {state:p?.dataset.state,status:p?.querySelector('.e66-meal-consumption-status')?.textContent,count:p?.querySelector('.e66-meal-consumption-count')?.textContent,width:p?.querySelector('.e66-meal-consumption-fill')?.style.width};
                }''')
                passed = complete == {'state':'complete','status':'Comida completada','count':'3/3 alimentos','width':'100%'}
                checks.append({'name': f'{width}px {theme}: observer updates when an existing meal panel is re-rendered', 'passed': passed, 'result': complete})
                if not passed:
                    failures.append(f'Panel re-render failed at {width}px {theme}: {complete}')

                page.locator('.nutrition-consumption-list').evaluate('''el => {
                  el.innerHTML = [...el.querySelectorAll('.nutrition-consumption-item')].map(row => {
                    const name = row.querySelector('strong')?.textContent || 'Alimento';
                    return `<div class="nutrition-consumption-item"><span class="nutrition-consumption-check" aria-hidden="true"></span><span class="nutrition-consumption-name"><strong>${name}</strong><small>Pendiente</small></span><button type="button" class="nutrition-consumption-toggle" aria-pressed="false">○ Consumir</button></div>`;
                  }).join('');
                }''')
                page.wait_for_timeout(30)
                pending = page.evaluate('''() => {
                  const p=document.querySelector('.e66-meal-consumption-progress');
                  return {state:p?.dataset.state,status:p?.querySelector('.e66-meal-consumption-status')?.textContent,count:p?.querySelector('.e66-meal-consumption-count')?.textContent,width:p?.querySelector('.e66-meal-consumption-fill')?.style.width};
                }''')
                passed = pending == {'state':'pending','status':'Todavía sin consumir','count':'0/3 alimentos','width':'0%'}
                checks.append({'name': f'{width}px {theme}: all-unconsumed meal state is explicit and accurate', 'passed': passed, 'result': pending})
                if not passed:
                    failures.append(f'Pending meal state mismatch at {width}px {theme}: {pending}')

                over_plan = page.evaluate('''() => {
                  document.dispatchEvent(new CustomEvent('agenda:nutrition-consumed-summary-updated', {detail:{day:0,planned:{calories:100,protein:100,carbs:100,fat:100},totals:{calories:110,protein:120,carbs:80,fat:140},plannedIncomplete:{},consumedIncomplete:{}}}));
                  const el=document.querySelector('.e66-metric-comparison[data-metric="calories"]');
                  return {state:el?.dataset.state,label:el?.querySelector('.e66-metric-comparison-text')?.textContent,width:el?.querySelector('.e66-metric-comparison-fill')?.style.width,aria:el?.querySelector('[role="progressbar"]')?.getAttribute('aria-valuetext')};
                }''')
                passed = over_plan == {'state':'over','label':'110% del total planificado','width':'100%','aria':'110% del total planificado'}
                checks.append({'name': f'{width}px {theme}: values above the plan keep the real percentage without overflowing the visual bar', 'passed': passed, 'result': over_plan})
                if not passed:
                    failures.append(f'Over-plan percentage mismatch at {width}px {theme}: {over_plan}')

                # Incomplete metrics are never represented as zero or as a false percentage.
                page.evaluate('''() => document.dispatchEvent(new CustomEvent('agenda:nutrition-consumed-summary-updated', {detail:{
                  day:0, planned:{calories:2000,protein:120,carbs:250,fat:70}, totals:{calories:600,protein:30,carbs:60,fat:20},
                  plannedIncomplete:{fat:true}, consumedIncomplete:{fat:true}
                }}))''')
                unknown = page.locator('.e66-metric-comparison[data-metric="fat"]').get_attribute('data-state') == 'unknown' and page.locator('.e66-metric-comparison[data-metric="fat"] .e66-metric-comparison-text').inner_text() == 'Comparación incompleta'
                checks.append({'name': f'{width}px {theme}: incomplete food data suppresses misleading percentages', 'passed': unknown, 'result': page.locator('.e66-metric-comparison[data-metric="fat"] .e66-metric-comparison-text').inner_text()})
                if not unknown:
                    failures.append(f'Incomplete-data guard failed at {width}px {theme}')

                no_plan = page.evaluate('''() => {
                  document.dispatchEvent(new CustomEvent('agenda:nutrition-consumed-summary-updated', {detail:{day:0,planned:{calories:0,protein:0,carbs:0,fat:0},totals:{calories:0,protein:0,carbs:0,fat:0},plannedIncomplete:{},consumedIncomplete:{}}}));
                  const el=document.querySelector('.e66-metric-comparison[data-metric="calories"]');
                  return {state:el?.dataset.state,label:el?.querySelector('.e66-metric-comparison-text')?.textContent};
                }''')
                passed = no_plan == {'state':'empty','label':'Sin cantidad planificada'}
                checks.append({'name': f'{width}px {theme}: zero planned values show a neutral no-plan state', 'passed': passed, 'result': no_plan})
                if not passed:
                    failures.append(f'No-plan state failed at {width}px {theme}: {no_plan}')

                layout_ok = state['scrollWidth'] <= width and all(value > 0 for value in state['trackWidths'])
                checks.append({'name': f'{width}px {theme}: progress components fit the viewport', 'passed': layout_ok, 'result': {'scrollWidth':state['scrollWidth'],'viewport':width,'trackWidths':state['trackWidths']}})
                if not layout_ok:
                    failures.append(f'Horizontal overflow/empty progress at {width}px {theme}')

                page.close()
        browser.close()

    report = {
        'passed': not failures,
        'totalChecks': len(checks),
        'passedChecks': sum(1 for item in checks if item['passed']),
        'failures': failures,
        'checks': checks,
        'scope': 'E66 local Chromium fixture with real E1 live-summary module; no Supabase access'
    }
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'passed': report['passed'], 'totalChecks': report['totalChecks'], 'passedChecks': report['passedChecks'], 'failures': failures, 'report': str(REPORT)}, ensure_ascii=False))
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
