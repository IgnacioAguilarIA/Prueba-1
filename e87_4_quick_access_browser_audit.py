from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ARTIFACTS = ROOT / 'tests' / 'artifacts' / 'e87.4'
ARTIFACTS.mkdir(parents=True, exist_ok=True)

CSS_FILES = [
    '00-inline-style-00.css',
    '74-nutrition-quick-access.css',
    '78-nutrition-food-entry.css',
    '91-nutrition-quick-registration-e7.css',
    '147-design-tokens-e73.css',
    '148-component-system-e74.css',
    '149-layout-refinement-e75.css',
    '150-nutrition-design-integration-e76.css',
    '151-nutrition-secondary-tools-e77.css',
    '152-nutrition-kitchen-results-e78.css',
    '153-nutrition-library-hub-e79.css',
    '154-nutrition-density-food-editor-e80.css',
    '155-nutrition-label-portion-converter-e81.css',
    '156-nutrition-duplicate-review-e82.css',
    '157-nutrition-meal-entry-assistant-e83.css',
    '158-nutrition-quantity-equivalence-e84.css',
    '159-nutrition-recipe-library-integration-e85.css',
    '160-nutrition-recipe-quality-recovery-e86.css',
    '161-nutrition-quick-access-polish-e87.css',
]
STYLES = '\n'.join((ROOT / 'css' / name).read_text(encoding='utf-8') for name in CSS_FILES)

HTML = '''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>''' + STYLES + '''</style></head><body class="light"><div class="overlay show" id="nutritionOverlay"><div class="modal" role="dialog"><div style="padding:4px"><div class="nutrition-food-quick-access" id="nutritionFoodQuickAccess"><div class="nutrition-food-quick-access-head"><div><strong>Accesos rápidos</strong><small>Volvé a usar alimentos que ya cargaste</small></div><div class="nutrition-food-quick-tabs" role="tablist" aria-label="Alimentos guardados"><button type="button" class="nutrition-food-quick-tab is-active" role="tab" aria-selected="true">Recientes</button><button type="button" class="nutrition-food-quick-tab" role="tab" aria-selected="false">★ Favoritos</button></div></div><div class="nutrition-food-quick-list"><div class="nutrition-food-quick-empty">Todavía no hay alimentos recientes. Al agregar un alimento a una comida aparecerá acá para reutilizarlo rápido.</div></div><p class="nutrition-food-quick-note">Los accesos se guardan en este navegador por cuenta. “Agregar rápido” usa una cantidad compatible guardada; el alimento queda en el borrador hasta que guardes la comida.</p></div></div></div></div></body></html>'''

checks = []
def check(name, passed, detail=''):
    checks.append({'name': name, 'passed': bool(passed), 'detail': detail})

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for theme in ('light', 'dark'):
        for width in (320, 360, 390, 600, 768, 1366):
            page = browser.new_page(viewport={'width': width, 'height': 850})
            page.set_content(HTML, wait_until='load')
            if theme == 'dark':
                page.locator('body').evaluate("el => el.classList.remove('light')")
            page.locator('#nutritionFoodQuickAccess').scroll_into_view_if_needed()
            result = page.evaluate('''() => {
              const head = document.querySelector('.nutrition-food-quick-access-head');
              const title = head.querySelector('strong');
              const description = head.querySelector('small');
              const tabsHost = head.querySelector('.nutrition-food-quick-tabs');
              const tabs = [...tabsHost.querySelectorAll('button')];
              const rect = el => { const r = el.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right}; };
              return {
                headDisplay: getComputedStyle(head).display,
                titleDisplay: getComputedStyle(title).display,
                descriptionDisplay: getComputedStyle(description).display,
                tabsDisplay: getComputedStyle(tabsHost).display,
                tabsGap: getComputedStyle(tabsHost).gap,
                tabs: tabs.map(rect),
                title: rect(title), description: rect(description),
                activeColor: getComputedStyle(tabs[0]).color,
                inactiveColor: getComputedStyle(tabs[1]).color,
                overflow: document.documentElement.scrollWidth > innerWidth,
                viewport: innerWidth,
                theme: document.body.classList.contains('light') ? 'light' : 'dark'
              };
            }''')
            mobile = width <= 600
            check(f'{theme} {width}px: título y descripción se muestran separados',
                  result['titleDisplay'] == 'block' and result['descriptionDisplay'] == 'block' and (not mobile or result['description']['y'] >= result['title']['bottom']),
                  json.dumps({'title': result['title'], 'description': result['description']}, ensure_ascii=False))
            check(f'{theme} {width}px: pestañas mantienen separación de 8px y no se superponen',
                  result['tabsGap'] == '8px' and result['tabs'][1]['x'] >= result['tabs'][0]['right'] + 7)
            check(f'{theme} {width}px: tamaño táctil suficiente y distribución responsiva',
                  min(tab['height'] for tab in result['tabs']) >= (40 if mobile else 38) and (result['tabsDisplay'] == 'grid' if mobile else result['tabsDisplay'] == 'flex'))
            check(f'{theme} {width}px: no hay desbordamiento horizontal', not result['overflow'])
            check(f'{theme} {width}px: el estado activo se distingue del inactivo', result['activeColor'] != result['inactiveColor'])
            if width == 390:
                page.screenshot(path=str(ARTIFACTS / f'e87.4-quick-access-{theme}-390px.png'), full_page=True)
            if width == 768:
                page.screenshot(path=str(ARTIFACTS / f'e87.4-quick-access-{theme}-768px.png'), full_page=True)
            page.close()
    browser.close()

report = {
    'stage': 'AgendaFICH E87.4 — quick access visual audit',
    'method': 'Browser fixture with the actual quick-access markup and actual project CSS layers in load order; not a live Supabase or end-to-end session test.',
    'passed': sum(1 for item in checks if item['passed']),
    'total': len(checks),
    'failed': sum(1 for item in checks if not item['passed']),
    'checks': checks,
}
(ARTIFACTS / 'E87.4-browser-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
if not all(item['passed'] for item in checks):
    raise SystemExit(1)
