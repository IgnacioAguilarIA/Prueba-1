#!/usr/bin/env python3
"""E91 browser audit: contextual links among weekly planner, shopping, and pantry."""
from __future__ import annotations
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tests' / 'artifacts' / 'e91'
OUT.mkdir(parents=True, exist_ok=True)
FIXTURE = r'''<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>
body{margin:0;padding:12px;font-family:Arial,sans-serif;background:#0f172a;color:#e5edf7}
body.light{background:#f1f5f9;color:#172338}
.demo-modal{max-width:820px;margin:0 auto;padding:16px;border:1px solid #64748b;border-radius:18px;background:#111c30}
body.light .demo-modal{background:#fff;color:#172338}
.nutrition-plan-editor-body,.nutrition-week-modal-body{display:grid;gap:12px}
.nutrition-plan-toolbar,.nutrition-shopping-tools,.nutrition-pantry-toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.nutrition-week-status,.nutrition-plan-editor-status{min-height:22px}
.nutrition-pantry-tabs{display:flex;gap:8px}
.nutrition-pantry-tab{min-height:44px;padding:8px 12px}
.nutrition-week-close,.nutrition-plan-editor-close{min-height:44px}
input{min-height:42px}
</style></head><body><main id="fixture"></main><script>
window.__navLog=[];
function dateField(cls,id,value){const label=document.createElement('label');label.className=cls;const input=document.createElement('input');input.type='date';input.id=id;input.value=value;label.appendChild(input);return {label,input};}
function closeButton(modal,cls){const close=document.createElement('button');close.type='button';close.className=cls;close.textContent='Cerrar';close.addEventListener('click',()=>modal.remove());return close;}
function createPlan(week){const modal=document.createElement('div');modal.id='nutritionWeeklyPlanEditor';modal.className='demo-modal';const body=document.createElement('div');body.className='nutrition-plan-editor-body';const toolbar=document.createElement('div');toolbar.className='nutrition-plan-toolbar';const date=dateField('nutrition-plan-week-label','planDate',week);date.input.addEventListener('change',()=>{status.dataset.state='info';status.textContent='Cargando plan de la semana…';grid.setAttribute('aria-busy','true');setTimeout(()=>{status.dataset.state='success';status.textContent='Plan cargado '+date.input.value;grid.removeAttribute('aria-busy');},12);});toolbar.appendChild(date.label);const status=document.createElement('p');status.className='nutrition-plan-editor-status';status.dataset.state='success';status.textContent='Plan cargado '+week;const grid=document.createElement('div');grid.className='nutrition-plan-week-grid';body.append(toolbar,status,grid);modal.append(body,closeButton(modal,'nutrition-plan-editor-close'));document.querySelector('#fixture').replaceChildren(modal);}
function createShopping(week){const modal=document.createElement('div');modal.id='nutritionShoppingModal';modal.className='demo-modal';const body=document.createElement('div');body.className='nutrition-week-modal-body';const tools=document.createElement('div');tools.className='nutrition-shopping-tools';const date=document.createElement('input');date.type='date';date.id='nutritionShoppingWeekStart';date.value=week;tools.appendChild(date);const status=document.createElement('p');status.className='nutrition-week-status';status.dataset.state='success';status.textContent='Lista cargada';const review=document.createElement('section');review.className='nutrition-shopping-review-e27';review.hidden=true;body.append(tools,status,review);modal.append(body,closeButton(modal,'nutrition-week-close'));document.querySelector('#fixture').replaceChildren(modal);}
function createPantry(week){const modal=document.createElement('div');modal.id='nutritionPantryModal';modal.className='demo-modal';const body=document.createElement('div');body.className='nutrition-week-modal-body';const toolbar=document.createElement('div');toolbar.className='nutrition-pantry-toolbar';const date=dateField('nutrition-pantry-week-label','pantryDate','2026-12-07');toolbar.appendChild(date.label);const tabs=document.createElement('nav');tabs.className='nutrition-pantry-tabs';for(const label of ['Inventario','Faltantes de compras','Uso de comidas','Movimientos']){const b=document.createElement('button');b.type='button';b.className='nutrition-pantry-tab';b.textContent=label;b.setAttribute('aria-current',String(label==='Inventario'));b.addEventListener('click',()=>{tabs.querySelectorAll('button').forEach(x=>x.setAttribute('aria-current',String(x===b)));status.dataset.state='info';status.textContent='Cargando faltantes…';setTimeout(()=>{status.dataset.state='success';status.textContent='Faltantes de '+date.input.value;},12);});tabs.appendChild(b)}const status=document.createElement('p');status.className='nutrition-week-status';status.dataset.state='info';status.textContent='Cargando datos de la despensa…';date.input.addEventListener('change',()=>{status.dataset.state='info';status.textContent='Cargando datos de la despensa…';setTimeout(()=>{status.dataset.state='success';status.textContent='Inventario cargado '+date.input.value;},12);});body.append(toolbar,tabs,status,document.createElement('div'));modal.append(body,closeButton(modal,'nutrition-week-close'));document.querySelector('#fixture').replaceChildren(modal);setTimeout(()=>{status.dataset.state='success';status.textContent='Inventario cargado '+date.input.value;},12);}
window.AgendaNutritionPlanner={openShopping:({week})=>{window.__navLog.push('shopping:'+week);createShopping(week);return true;}};
window.AgendaNutritionWeeklyPlan={open:()=>{window.__navLog.push('plan');createPlan('2026-12-07');return true;}};
window.AgendaNutritionPantry={open:()=>{window.__navLog.push('pantry');createPantry('2026-12-07');return true;}};
createPlan('2026-12-14');
</script></body></html>'''


def record(checks, label, passed, details=None):
    checks.append({'check': label, 'passed': bool(passed), 'details': details})


def main():
    checks = []
    screenshots = []
    css_path = ROOT / 'css/167-nutrition-kitchen-workflow-e91.css'
    js_path = ROOT / 'js/104-nutrition-kitchen-workflow-e91.js'
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--no-sandbox'], executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None)
        for width, height in [(320, 740), (390, 844), (768, 1024), (1366, 768)]:
            for theme in ['dark', 'light']:
                page = browser.new_page(viewport={'width': width, 'height': height}, is_mobile=width < 500, has_touch=width < 900)
                page.set_content(FIXTURE)
                page.add_style_tag(path=str(css_path))
                if theme == 'light':
                    page.locator('body').evaluate("el => el.classList.add('light')")
                page.add_script_tag(path=str(js_path))
                flow = page.locator('#nutritionWeeklyPlanEditor .e91-kitchen-flow')
                record(checks, f'{theme} {width}px: planner flow mounts only once', flow.count() == 1)
                record(checks, f'{theme} {width}px: plan is current step', flow.locator('[aria-current="step"]').evaluate(r"(el)=>el.textContent.replace(/\s+/g, '')") == '1Planificar')
                btn = flow.locator('[data-e91-action="shopping"]')
                record(checks, f'{theme} {width}px: main actions have 44px minimum height', btn.evaluate('(el)=>el.getBoundingClientRect().height >= 44'))
                record(checks, f'{theme} {width}px: flow does not overflow horizontally', page.evaluate('document.documentElement.scrollWidth <= innerWidth'))
                if width == 390 and theme == 'light':
                    path = OUT / 'e91-plan-flow-mobile-light.png'
                    page.screenshot(path=str(path), full_page=True)
                    screenshots.append(str(path.relative_to(ROOT)))
                if width == 1366 and theme == 'light':
                    path = OUT / 'e91-plan-flow-desktop-light.png'
                    page.screenshot(path=str(path), full_page=True)
                    screenshots.append(str(path.relative_to(ROOT)))
                btn.click()
                page.wait_for_selector('#nutritionShoppingModal .e91-kitchen-flow', timeout=2500)
                record(checks, f'{theme} {width}px: plan → shopping preserves selected week', page.locator('#nutritionShoppingWeekStart').input_value() == '2026-12-14' and page.locator('#nutritionWeeklyPlanEditor').count() == 0)
                record(checks, f'{theme} {width}px: shopping marks step 2 as current', page.locator('#nutritionShoppingModal [aria-current="step"]').evaluate(r"(el)=>el.textContent.replace(/\s+/g, '')") == '2Compras')
                page.locator('#nutritionShoppingModal [data-e91-action="pantry"]').click()
                page.wait_for_function("document.querySelector('#nutritionPantryModal .nutrition-pantry-tab[aria-current=\"true\"]')?.textContent === 'Faltantes de compras'", timeout=3500)
                record(checks, f'{theme} {width}px: shopping → pantry opens matching shortage week', page.locator('#pantryDate').input_value() == '2026-12-14' and page.locator('#nutritionShoppingModal').count() == 0)
                record(checks, f'{theme} {width}px: pantry marks step 3 as current', page.locator('#nutritionPantryModal [aria-current="step"]').evaluate(r"(el)=>el.textContent.replace(/\s+/g, '')") == '3Despensa')
                page.locator('#nutritionPantryModal [data-e91-action="shopping"]').click()
                page.wait_for_selector('#nutritionShoppingModal .e91-kitchen-flow', timeout=2500)
                record(checks, f'{theme} {width}px: pantry → shopping preserves same week', page.locator('#nutritionShoppingWeekStart').input_value() == '2026-12-14')
                page.locator('#nutritionShoppingModal [data-e91-action="plan"]').click()
                page.wait_for_selector('#nutritionWeeklyPlanEditor .e91-kitchen-flow', timeout=2500)
                page.wait_for_function("document.querySelector('#planDate')?.value === '2026-12-14' && !document.querySelector('.nutrition-plan-week-grid')?.hasAttribute('aria-busy')", timeout=2500)
                record(checks, f'{theme} {width}px: shopping → plan restores matching week after load', page.locator('#planDate').input_value() == '2026-12-14')
                # Direct plan → pantry path also uses the same week.
                page.locator('#nutritionWeeklyPlanEditor [data-e91-action="pantry"]').click()
                page.wait_for_function("document.querySelector('#nutritionPantryModal .nutrition-pantry-tab[aria-current=\"true\"]')?.textContent === 'Faltantes de compras'", timeout=3500)
                record(checks, f'{theme} {width}px: plan → pantry opens current-week shortages', page.locator('#pantryDate').input_value() == '2026-12-14')
                page.close()
        browser.close()
    report = {
        'stage': 'E91 — Flujo integrado Planificar → Compras → Despensa',
        'scope': 'Modales simulados con APIs públicas existentes; navegación y semana seleccionada, sin llamadas de datos ni escrituras.',
        'passed': sum(1 for item in checks if item['passed']),
        'total': len(checks),
        'failed': sum(1 for item in checks if not item['passed']),
        'screenshots': screenshots,
        'checks': checks,
    }
    (OUT / 'e91-kitchen-workflow-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({k: v for k, v in report.items() if k != 'checks'}, ensure_ascii=False, indent=2))
    if report['failed']:
        for item in checks:
            if not item['passed']:
                print('FAIL:', item['check'], item.get('details'))
        raise SystemExit(1)


if __name__ == '__main__':
    main()
