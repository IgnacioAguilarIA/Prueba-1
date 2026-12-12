#!/usr/bin/env python3
"""E67 browser audit: simplified food search/assignment UI, local fixture only."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'tests' / 'artifacts' / 'e67'
ART.mkdir(parents=True, exist_ok=True)
REPORT = ART / 'food-entry-simplification-audit.json'
SCREENSHOTS = ART / 'screenshots'
SCREENSHOTS.mkdir(parents=True, exist_ok=True)
VIEWPORTS = [(320, 740), (390, 844), (768, 1024), (1366, 768)]
THEMES = ['dark', 'light']

HTML = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="THEME"><div id="nutritionOverlay"><div class="modal">
<section id="nutritionFoodCatalog" class="nutrition-food-catalog">
  <div class="nutrition-food-catalog-intro"><span>CATÁLOGO</span><h4>¿Qué alimento querés agregar?</h4><p>Escribí un nombre para buscarlo.</p></div>
  <div class="nutrition-food-catalog-head"><div class="nutrition-food-catalog-search"><label for="nutritionFoodSearch">Buscar alimento</label><input id="nutritionFoodSearch" class="input" autocomplete="off" placeholder="Ej.: arroz, huevo, leche…"><div id="nutritionFoodAutocomplete" class="nutrition-food-autocomplete" hidden></div></div><button id="nutritionFoodCatalogFind" class="nutrition-food-catalog-find" type="button">Buscar alimento</button></div>
  <div class="nutrition-advanced-catalog-actions"><div class="nutrition-advanced-catalog-actions-buttons"><button id="nutritionCreateCustomFoodBtn" type="button">Crear alimento propio</button><button id="nutritionManageCustomFoodsBtn" type="button">Mis alimentos</button></div><span>Valores por 100 g</span></div>
  <section id="nutritionFoodQuickAccess" class="nutrition-food-quick-access"><div class="nutrition-food-quick-access-head"><div><strong>Accesos rápidos</strong><small>Alimentos usados</small></div></div><div id="nutritionFoodQuickList"></div><p>Usá recientes.</p></section>
  <div id="nutritionFoodCatalogStatus" role="status">Escribí un alimento.</div>
  <div id="nutritionFoodCatalogResults" class="nutrition-food-catalog-results"></div>
  <div class="nutrition-food-selection-panel"><div class="nutrition-food-selection-heading"><strong>Revisá el alimento</strong></div>
    <div id="nutritionFoodSelected" hidden>Arroz</div>
    <div class="nutrition-food-catalog-qty"><label for="nutritionFoodQuantity">Cantidad</label><div class="nutrition-food-quantity-wrap"><input id="nutritionFoodQuantity" class="input" type="number" value="100"><select id="nutritionFoodQuantityUnit" class="input"><option value="g">g</option><option value="unit">unidad</option></select></div>
      <div class="nutrition-food-preparation-field"><label for="nutritionFoodPreparationState">Estado del alimento</label><select id="nutritionFoodPreparationState"><option value="unspecified">No especificado</option><option value="raw">Crudo</option><option value="cooked">Cocido</option></select></div>
      <small>Los mililitros requieren densidad; las unidades y porciones necesitan peso conocido.</small>
    </div>
    <div id="nutritionFoodCatalogActions" class="nutrition-food-catalog-actions" hidden><button id="nutritionFoodSave" type="button">Guardar</button><button id="nutritionFoodFavoriteToggle" type="button">Favorito</button><button id="nutritionFoodApply" type="button">Agregar a esta comida</button></div>
  </div>
</section></div></div></body></html>'''


def record(checks, name, passed, result=None):
    checks.append({'name': name, 'passed': bool(passed), 'result': result})


def main():
    checks = []
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None, args=['--no-sandbox'])
        for width, height in VIEWPORTS:
            for theme in THEMES:
                page = browser.new_page(viewport={'width': width, 'height': height})
                page.set_content(HTML.replace('THEME', theme))
                page.add_style_tag(content='*,*::before,*::after{box-sizing:border-box} body{margin:0;padding:16px;font:14px/1.45 system-ui,-apple-system,sans-serif;background:#eef2f7} #nutritionOverlay{display:grid;place-items:start center;padding:12px} #nutritionOverlay .modal{width:min(820px,100%);max-height:92vh;overflow:auto}')
                page.add_style_tag(path=str(ROOT / 'css/78-nutrition-food-entry.css'))
                page.add_style_tag(path=str(ROOT / 'css/79-nutrition-units-preparation.css'))
                page.add_style_tag(path=str(ROOT / 'css/142-nutrition-meal-editor-controls-e65.css'))
                page.add_style_tag(path=str(ROOT / 'css/68-nutrition-food-catalog.css'))
                page.add_style_tag(path=str(ROOT / 'css/70-nutrition-autocomplete.css'))
                page.add_style_tag(path=str(ROOT / 'css/74-nutrition-quick-access.css'))
                page.add_style_tag(path=str(ROOT / 'css/144-nutrition-food-entry-simplification-e67.css'))
                # Existing modules attach click handlers to these IDs. Moving their nodes
                # into details wrappers must retain those exact element instances.
                page.evaluate('''() => {
                  window.__existingClicks={create:0,manage:0,save:0,favorite:0};
                  for (const [id,key] of [['nutritionCreateCustomFoodBtn','create'],['nutritionManageCustomFoodsBtn','manage'],['nutritionFoodSave','save'],['nutritionFoodFavoriteToggle','favorite']]) {
                    document.getElementById(id).addEventListener('click',()=>window.__existingClicks[key]++);
                  }
                }''')
                page.add_script_tag(path=str(ROOT / 'js/88-nutrition-food-entry-simplification-e67.js'))
                page.wait_for_timeout(20)

                quick = page.locator('[data-e67-disclosure="quick-access"]')
                advanced = page.locator('[data-e67-disclosure="custom-foods"]')
                record(checks, f'{width}px {theme}: recents and advanced custom-food tools start collapsed', quick.count() == 1 and not quick.evaluate('(el)=>el.open') and advanced.count() == 1 and not advanced.evaluate('(el)=>el.open'))
                record(checks, f'{width}px {theme}: original quick access and custom-food controls remain inside the disclosures', quick.locator('#nutritionFoodQuickAccess').count() == 1 and advanced.locator('#nutritionCreateCustomFoodBtn').count() == 1 and advanced.locator('#nutritionManageCustomFoodsBtn').count() == 1)
                record(checks, f'{width}px {theme}: search remains primary with clearer full-catalog fallback', page.locator('#nutritionFoodSearch').is_visible() and page.locator('#e67FoodSearchHint').inner_text().startswith('Escribí al menos 2 letras') and page.locator('#nutritionFoodCatalogFind').inner_text() == 'Ver todos los resultados')
                record(checks, f'{width}px {theme}: three-step guide begins at search', page.locator('#e67FoodSteps li[data-state="current"]').get_attribute('data-step') == 'search' and page.locator('#e67FoodSteps li').count() == 3)
                record(checks, f'{width}px {theme}: quantity and preparation help moves into optional details', page.locator('[data-e67-disclosure="quantity"]').count() == 1 and page.locator('[data-e67-disclosure="quantity"] #nutritionFoodPreparationState').count() == 1 and page.locator('[data-e67-disclosure="quantity"] .e67-food-quantity-note').count() == 1)
                record(checks, f'{width}px {theme}: add action remains primary and save/favorite are optional', page.locator('#nutritionFoodCatalogActions #nutritionFoodApply').count() == 1 and page.locator('#nutritionFoodCatalogActions [data-e67-disclosure="saved-actions"] #nutritionFoodSave').count() == 1 and page.locator('#nutritionFoodCatalogActions [data-e67-disclosure="saved-actions"] #nutritionFoodFavoriteToggle').count() == 1)
                if width == 390 and theme == 'light':
                    page.screenshot(path=str(SCREENSHOTS / '390px-light-food-entry.png'), full_page=False)
                if width == 1366 and theme == 'light':
                    page.screenshot(path=str(SCREENSHOTS / '1366px-light-food-entry.png'), full_page=False)

                # Native disclosure interaction and preservation of existing handlers.
                page.locator('#nutritionFoodSelected').evaluate('(el)=>{el.hidden=false}')
                page.locator('#nutritionFoodCatalog').evaluate('(el)=>el.classList.add("has-selection")')
                page.locator('#nutritionFoodCatalogActions').evaluate('(el)=>{el.hidden=false}')
                advanced.locator('summary').click()
                page.locator('#nutritionCreateCustomFoodBtn').click()
                page.locator('#nutritionManageCustomFoodsBtn').click()
                page.locator('#nutritionFoodCatalogActions [data-e67-disclosure="saved-actions"] summary').click()
                page.locator('#nutritionFoodSave').click()
                page.locator('#nutritionFoodFavoriteToggle').click()
                clicks = page.evaluate('window.__existingClicks')
                record(checks, f'{width}px {theme}: moved controls retain their original click handlers', clicks == {'create': 1, 'manage': 1, 'save': 1, 'favorite': 1}, clicks)

                # Step progression driven by existing app events.
                page.locator('#nutritionFoodSearch').fill('ar')
                record(checks, f'{width}px {theme}: typing advances the guide from search to choosing', page.locator('#e67FoodSteps li[data-state="current"]').get_attribute('data-step') == 'choose')
                page.locator('#nutritionFoodSelected').evaluate('(el)=>{el.hidden=false;document.getElementById("nutritionFoodCatalog").classList.add("has-selection");document.dispatchEvent(new CustomEvent("agenda:nutrition-selected-food-changed",{detail:{food:{name:"Arroz"}}}));}')
                record(checks, f'{width}px {theme}: choosing a food advances to quantity and closes quick access', page.locator('#e67FoodSteps li[data-state="current"]').get_attribute('data-step') == 'add' and not quick.evaluate('(el)=>el.open'))
                page.evaluate('document.dispatchEvent(new CustomEvent("agenda:nutrition-food-added",{detail:{food:{name:"Arroz"}}}))')
                states = page.locator('#e67FoodSteps li').evaluate_all('(els)=>els.map(el=>el.dataset.state)')
                record(checks, f'{width}px {theme}: added food completes the guide', states == ['complete', 'complete', 'complete'] and 'Alimento agregado' in page.locator('.e67-food-steps-status').inner_text(), states)

                # Enter with an active autocomplete option selects only that option; it
                # must not bubble to the older full-catalog Enter handler.
                page.evaluate('''() => {
                  window.__legacyEnter=0; window.__suggestionClicks=0;
                  const input=document.getElementById('nutritionFoodSearch');
                  const box=document.getElementById('nutritionFoodAutocomplete'); box.hidden=false;
                  const option=document.createElement('button'); option.type='button'; option.id='e67-test-option'; option.textContent='Arroz'; option.addEventListener('click',()=>window.__suggestionClicks++); box.append(option);
                  input.setAttribute('aria-expanded','true'); input.setAttribute('aria-activedescendant',option.id);
                  input.addEventListener('keydown',()=>window.__legacyEnter++,false);
                  input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
                }''')
                enter_state = page.evaluate('({legacy:window.__legacyEnter,selected:window.__suggestionClicks})')
                record(checks, f'{width}px {theme}: Enter prioritizes active autocomplete option and suppresses duplicate search', enter_state == {'legacy': 0, 'selected': 1}, enter_state)

                metrics = page.evaluate('''() => ({viewport:innerWidth,document:document.documentElement.scrollWidth,overlay:document.getElementById('nutritionOverlay').scrollWidth,steps:document.getElementById('e67FoodSteps').getBoundingClientRect().width})''')
                record(checks, f'{width}px {theme}: simplified catalog has no horizontal overflow', metrics['document'] <= width + 1 and metrics['steps'] > 0, metrics)
                page.close()
        browser.close()

    failures = [item['name'] for item in checks if not item['passed']]
    report = {'passed': sum(1 for item in checks if item['passed']), 'total': len(checks), 'failures': failures, 'checks': checks, 'viewports': VIEWPORTS, 'themes': THEMES}
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'passed': report['passed'], 'total': report['total'], 'failures': failures}, ensure_ascii=False))
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
