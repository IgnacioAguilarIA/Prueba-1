#!/usr/bin/env python3
"""E90 browser audit: search and filter for the existing nutrition tool hub."""
from __future__ import annotations
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tests' / 'artifacts' / 'e90'
OUT.mkdir(parents=True, exist_ok=True)

HTML = '''<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>
body{margin:0;padding:20px;font-family:Arial,sans-serif;background:#101827;color:#e5edf7}
body.light{background:#f1f5f9;color:#172338}
#nutritionPanel{max-width:1100px;margin:0 auto}
.nutrition-actions{display:flex;flex-wrap:wrap;gap:8px}
.e13-tools-disclosure{display:block;width:100%;border:1px solid #64748b;border-radius:16px;overflow:clip}
.e13-tools-disclosure>summary{display:flex;align-items:center;min-height:48px;padding:10px;cursor:pointer}
.e13-tools-content{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:12px}
.e15-tool-group{min-width:0;padding:10px;border:1px solid #64748b;border-radius:12px}
.e15-tool-group-head{display:flex;gap:8px;margin-bottom:8px}
.e15-tool-group-title-wrap{min-width:0}
.e15-tool-group-title-wrap h4{margin:0}
.e15-tool-group-title-wrap small{display:block}
.e15-tool-group-actions{display:grid;gap:7px}
.e15-tool-group-actions button{min-height:44px;min-width:0;padding:8px;text-align:left;overflow-wrap:anywhere}
@media(max-width:700px){.e13-tools-content{grid-template-columns:1fr 1fr}}
@media(max-width:380px){.e13-tools-content{grid-template-columns:1fr}}
</style></head><body><main id="nutritionPanel"><div class="nutrition-actions"><details id="nutritionMoreTools" class="e13-tools-disclosure" aria-label="Herramientas de Alimentación"><summary><strong>Más herramientas</strong><span class="e13-tools-count">9</span></summary><div class="e13-tools-content">
<section class="e15-tool-group" data-e15-group="plan"><header class="e15-tool-group-head"><div class="e15-tool-group-title-wrap"><h4>Planificar</h4><small>Objetivos y semana</small></div></header><div class="e15-tool-group-actions"><button id="nutritionGoalBtn" title="Configurar objetivos">Objetivos diarios</button><button id="nutritionWeeklyPlannerBtn" title="Planificar la semana">Ver semana</button><button id="nutritionCopyDayBtn" title="Copiar una comida o día">Copiar día</button></div></section>
<section class="e15-tool-group" data-e15-group="prepare"><header class="e15-tool-group-head"><div class="e15-tool-group-title-wrap"><h4>Preparar</h4><small>Recetas y preparación</small></div></header><div class="e15-tool-group-actions"><button id="nutritionE15RecipesBtn" title="Abrir Mis recetas">Mis recetas</button></div></section>
<section class="e15-tool-group" data-e15-group="organize"><header class="e15-tool-group-head"><div class="e15-tool-group-title-wrap"><h4>Organizar</h4><small>Compras y despensa</small></div></header><div class="e15-tool-group-actions"><button id="nutritionShoppingListBtn" title="Lista semanal de compras">Lista de compras</button><button id="nutritionPantryBtn" title="Inventario de despensa">Despensa</button></div></section>
<section class="e15-tool-group" data-e15-group="review"><header class="e15-tool-group-head"><div class="e15-tool-group-title-wrap"><h4>Consultar</h4><small>Historial e informes</small></div></header><div class="e15-tool-group-actions"><button id="nutritionHistoryBtn" title="Historial de consumo">Historial</button><button id="nutritionStatsBtn" title="Estadísticas de alimentación">Estadísticas</button><button id="nutritionQualityOpen" title="Calidad y exportar datos">Calidad y exportar</button></div></section>
</div></details></div></main></body></html>'''


def record(checks, label, passed, details=None):
    checks.append({'check': label, 'passed': bool(passed), 'details': details})


def main():
    checks = []
    screenshots = []
    css = (ROOT / 'css/166-nutrition-tool-search-e90.css').read_text(encoding='utf-8')
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--no-sandbox'], executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None)
        for width, height in [(320, 740), (390, 844), (768, 1024), (1366, 768)]:
            for theme in ['dark', 'light']:
                page = browser.new_page(viewport={'width': width, 'height': height}, is_mobile=width < 500, has_touch=width < 900)
                page.set_content(HTML)
                page.add_style_tag(path=str(ROOT / 'css/147-design-tokens-e73.css'))
                page.add_style_tag(path=str(ROOT / 'css/97-nutrition-task-hub-e15.css'))
                page.add_style_tag(content=css)
                if theme == 'light':
                    page.locator('body').evaluate("el => el.classList.add('light')")
                page.add_script_tag(path=str(ROOT / 'js/103-nutrition-tool-search-e90.js'))
                wrap = page.locator('#e90NutritionToolSearchWrap')
                field = page.locator('#e90NutritionToolSearch')
                record(checks, f'{theme} {width}px: search component mounts inside existing tool hub', wrap.count() == 1 and wrap.locator('input').count() == 1)
                record(checks, f'{theme} {width}px: search remains hidden while disclosure is closed', not wrap.is_visible())
                page.locator('#nutritionMoreTools > summary').click()
                record(checks, f'{theme} {width}px: search appears after opening tools', wrap.is_visible())
                size = field.evaluate("el => ({height:el.getBoundingClientRect().height, left:el.getBoundingClientRect().left, right:el.getBoundingClientRect().right, focus:getComputedStyle(el).outlineStyle})")
                record(checks, f'{theme} {width}px: field reaches 44px touch target', size['height'] >= 44, size)
                record(checks, f'{theme} {width}px: no horizontal overflow', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
                if width == 390 and theme == 'light':
                    path = OUT / 'e90-tool-search-mobile-light.png'
                    page.screenshot(path=str(path), full_page=True)
                    screenshots.append(str(path.relative_to(ROOT)))
                if width == 1366 and theme == 'light':
                    path = OUT / 'e90-tool-search-desktop-light.png'
                    page.screenshot(path=str(path), full_page=True)
                    screenshots.append(str(path.relative_to(ROOT)))

                field.fill('despensa')
                visible_ids = page.locator('.e15-tool-group-actions > button:visible').evaluate_all("els => els.map(el => el.id)")
                record(checks, f'{theme} {width}px: search by tool name filters to pantry action', visible_ids == ['nutritionPantryBtn'], visible_ids)
                record(checks, f'{theme} {width}px: result count is announced', page.locator('#e90NutritionToolSearchStatus').inner_text() == '1 de 9 herramientas disponibles.')
                visible_groups = page.locator('.e15-tool-group:visible').evaluate_all("els => els.map(el => el.dataset.e15Group)")
                record(checks, f'{theme} {width}px: unrelated groups are hidden', visible_groups == ['organize'], visible_groups)

                field.fill('planificar')
                visible_ids = page.locator('.e15-tool-group-actions > button:visible').evaluate_all("els => els.map(el => el.id)")
                record(checks, f'{theme} {width}px: category search returns all Planificar tools', visible_ids == ['nutritionGoalBtn', 'nutritionWeeklyPlannerBtn', 'nutritionCopyDayBtn'], visible_ids)
                field.fill('consultar')
                visible_ids = page.locator('.e15-tool-group-actions > button:visible').evaluate_all("els => els.map(el => el.id)")
                record(checks, f'{theme} {width}px: category search returns all Consultar tools', visible_ids == ['nutritionHistoryBtn', 'nutritionStatsBtn', 'nutritionQualityOpen'], visible_ids)
                field.fill('xyz-no-existe')
                record(checks, f'{theme} {width}px: no-match feedback is clear', 'No encontramos herramientas' in page.locator('#e90NutritionToolSearchStatus').inner_text() and page.locator('.e15-tool-group-actions > button:visible').count() == 0)
                field.fill('')
                record(checks, f'{theme} {width}px: clearing restores all original tools', page.locator('.e15-tool-group-actions > button:visible').count() == 9)

                # A dynamically inserted tool is searchable without losing its original node or handler.
                page.evaluate("""() => { const b=document.createElement('button'); b.id='nutritionE90DynamicBtn'; b.title='Herramienta de inventario'; b.textContent='Resumen de inventario'; b.addEventListener('click',()=>b.dataset.clicked='1'); document.querySelector('[data-e15-group="organize"] .e15-tool-group-actions').appendChild(b); window.__e90Dynamic=b; }""")
                page.wait_for_function("document.getElementById('nutritionE90DynamicBtn')?.classList.contains('e90-search-filtered') === false")
                field.fill('inventario')
                page.wait_for_function("document.getElementById('nutritionE90DynamicBtn')?.classList.contains('e90-search-filtered') === false")
                dynamic_ids = page.locator('.e15-tool-group-actions > button:visible').evaluate_all("els => els.map(el => el.id)")
                record(checks, f'{theme} {width}px: dynamically added tools join the live search', dynamic_ids == ['nutritionPantryBtn', 'nutritionE90DynamicBtn'], dynamic_ids)
                page.locator('#nutritionE90DynamicBtn').click()
                record(checks, f'{theme} {width}px: existing button node and handler remain active', page.locator('#nutritionE90DynamicBtn').get_attribute('data-clicked') == '1')

                field.fill('recetas')
                field.focus()
                page.keyboard.press('Escape')
                record(checks, f'{theme} {width}px: Escape clears the query without closing the hub', field.input_value() == '' and page.locator('#nutritionMoreTools').evaluate('(el)=>el.open'))
                page.locator('#nutritionMoreTools > summary').focus()
                focus = page.locator('#nutritionMoreTools > summary').evaluate("el => getComputedStyle(el).outlineStyle")
                record(checks, f'{theme} {width}px: keyboard focus remains available on existing disclosure', focus != 'none')
                page.close()
        browser.close()
    report = {
        'stage': 'E90 — Búsqueda en herramientas de Alimentación',
        'scope': 'DOM de herramientas con botones simulados; sin llamadas a Supabase ni operaciones de datos.',
        'passed': sum(1 for item in checks if item['passed']),
        'total': len(checks),
        'failed': sum(1 for item in checks if not item['passed']),
        'screenshots': screenshots,
        'checks': checks,
    }
    (OUT / 'e90-tool-search-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({k: v for k, v in report.items() if k != 'checks'}, ensure_ascii=False, indent=2))
    if report['failed']:
        for item in checks:
            if not item['passed']:
                print('FAIL:', item['check'], item.get('details'))
        raise SystemExit(1)


if __name__ == '__main__':
    main()
