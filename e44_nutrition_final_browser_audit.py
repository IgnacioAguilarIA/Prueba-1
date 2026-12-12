#!/usr/bin/env python3
"""E44: navegador para accesibilidad del progreso y composición responsiva de Alimentación."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CSS_FILES = [
    ROOT / 'css' / '00-inline-style-00.css',
    ROOT / 'css' / '67-nutrition-daily-summary.css',
    ROOT / 'css' / '90-nutrition-mobile-e6.css',
    ROOT / 'css' / '93-nutrition-premium-dashboard-e11.css',
    ROOT / 'css' / '103-nutrition-workflow-polish-e22.css',
    ROOT / 'css' / '125-nutrition-responsive-accessibility-e44.css',
]
JS_FILE = ROOT / 'js' / '76-nutrition-accessibility-e44.js'
checks = []
def check(name, passed, details=''):
    checks.append((name, bool(passed), details))
    if not passed:
        raise AssertionError(f'{name}: {details}')

fixture = '''
<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body><main id="app"><section id="nutritionPanel" class="nutrition-panel section-view v32-nutrition-pane v32-section-active open" data-v33-pane="nutrition">
<header class="nutrition-head"><div><h2>Plan de alimentación</h2><p>Planificá tus comidas y registrá lo que consumís.</p></div><div class="nutrition-actions"><button class="nutrition-goal-btn">Objetivos</button><button class="nutrition-history-btn">Historial</button><button id="addMealBtn">Agregar comida</button></div></header>
<div class="nutrition-sync-status" id="nutritionSyncStatus" role="status"><span class="nutrition-sync-dot"></span><span id="nutritionSyncStatusText">Cambios sincronizados</span></div>
<div class="nutrition-day-summary"><div class="nutrition-day-summary-head"><div><span class="nutrition-summary-kicker">RESUMEN DEL DÍA</span><strong>Jueves, 22 de octubre</strong><span id="nutritionSummaryMeals">3/6 comidas planificadas · 2/3 alimentos consumidos</span></div><div class="nutrition-summary-progresses"><div class="nutrition-summary-progress-row"><small>Planificado</small><div class="nutrition-summary-progress"><span id="nutritionSummaryMealsBar" style="width:50%"></span></div></div><div class="nutrition-summary-progress-row"><small>Consumido</small><div class="nutrition-summary-progress consumed"><span id="nutritionSummaryConsumedBar" style="width:66.7%"></span></div></div></div></div></div>
<div class="workout-days" id="nutritionDays"><button class="workout-day-btn" aria-pressed="true">Jueves</button></div>
<div id="mealTabs"><button class="meal-tab" aria-pressed="true">Almuerzo</button></div>
</section><section class="workout-panel" id="workoutPanel"><button id="trainingControl">Control de entrenamiento</button></section></main></body></html>
'''
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    source_lines = (ROOT / 'index.html').read_text().splitlines()
    links = [line for line in source_lines if any(name in line for name in [
        '121-nutrition-week-template-shopping-impact-e40.css',
        '122-nutrition-week-template-shopping-handoff-e41.css',
        '123-nutrition-week-template-post-apply-impact-e42.css',
        '124-nutrition-week-template-post-apply-export-e43.css'])]
    parser_page = browser.new_page()
    parser_page.set_content('<!doctype html><html><head>' + ''.join(links) + '</head><body></body></html>')
    parsed_hrefs = parser_page.locator('link[rel="stylesheet"]').evaluate_all('(els) => els.map(el => el.getAttribute("href"))')
    check('El navegador interpreta E40, E41, E42 y E43 como cuatro hojas independientes', len(parsed_hrefs) == 4 and all(any(name in href for href in parsed_hrefs) for name in [
        '121-nutrition-week-template-shopping-impact-e40.css',
        '122-nutrition-week-template-shopping-handoff-e41.css',
        '123-nutrition-week-template-post-apply-impact-e42.css',
        '124-nutrition-week-template-post-apply-export-e43.css']))
    parser_page.close()
    page = browser.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=1)
    page.set_content(fixture)
    for css in CSS_FILES:
        page.add_style_tag(content=css.read_text())
    page.add_script_tag(content=JS_FILE.read_text())
    page.wait_for_function("document.querySelector('#nutritionSummaryMealsBar').parentElement.getAttribute('role') === 'progressbar'")
    planned = page.locator('#nutritionSummaryMealsBar').locator('xpath=..')
    consumed = page.locator('#nutritionSummaryConsumedBar').locator('xpath=..')
    check('Las dos barras exponen semántica de progreso', planned.get_attribute('role') == 'progressbar' and consumed.get_attribute('role') == 'progressbar')
    check('Cada barra obtiene etiqueta y valores numéricos correctos', planned.get_attribute('aria-label') == 'Progreso planificado de comidas' and planned.get_attribute('aria-valuenow') == '50' and consumed.get_attribute('aria-valuenow') == '67')
    page.locator('#nutritionSummaryMealsBar').evaluate("el => el.style.width='80%'")
    page.wait_for_function("document.querySelector('#nutritionSummaryMealsBar').parentElement.getAttribute('aria-valuenow') === '80'")
    check('El valor accesible se actualiza cuando cambia el progreso', planned.get_attribute('aria-valuenow') == '80')
    check('La mejora no altera controles de Entrenamiento', page.locator('#trainingControl').count() == 1 and page.locator('#workoutPanel').get_attribute('class') == 'workout-panel')
    measurements = {}
    for width in [320, 360, 390, 768, 1024, 1440]:
        page.set_viewport_size({'width': width, 'height': 844})
        result = page.evaluate('''() => {
          const root = document.querySelector('#nutritionPanel');
          const progress = root.querySelector('.nutrition-summary-progresses');
          const card = root.querySelector('.nutrition-day-summary');
          const rect = el => { const r=el.getBoundingClientRect(); return {left:r.left,right:r.right,width:r.width}; };
          return {viewport:innerWidth, root:rect(root), progress:rect(progress), card:rect(card), scrollWidth:document.documentElement.scrollWidth};
        }''')
        measurements[str(width)] = result
        check(f'Sin desbordamiento horizontal a {width}px', result['scrollWidth'] <= width and result['progress']['left'] >= result['root']['left'] - 1 and result['progress']['right'] <= result['root']['right'] + 1, str(result))
    page.locator('body').evaluate("el => el.classList.add('light')")
    check('El tema claro conserva una barra visible', page.locator('#nutritionSummaryMealsBar').evaluate("el => getComputedStyle(el.parentElement).backgroundColor !== 'rgba(0, 0, 0, 0)'"))
    page.set_viewport_size({'width': 390, 'height': 844})
    page.screenshot(path=str(ROOT / 'tests' / 'artifacts' / 'e44-nutrition-mobile-light.png'), full_page=True)
    print(f'E44 auditoría navegador: {sum(1 for _, passed, _ in checks if passed)}/{len(checks)} aprobadas')
    for name, passed, details in checks:
        print(('✓' if passed else '✗') + ' ' + name + (f' — {details}' if details else ''))
    browser.close()
