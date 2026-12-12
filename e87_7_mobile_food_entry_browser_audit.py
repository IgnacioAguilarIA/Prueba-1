#!/usr/bin/env python3
"""E87.7: auditoría visual del alta de alimentos, con controles reales del catálogo y datos ficticios."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / 'tests' / 'artifacts' / 'e87.7'
SHOTS = ART / 'screenshots'
ART.mkdir(parents=True, exist_ok=True)
SHOTS.mkdir(parents=True, exist_ok=True)
VIEWPORTS = [(320, 740), (360, 800), (390, 844), (600, 900), (768, 1024), (1366, 900)]
THEMES = ['dark', 'light']

HTML = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body class="THEME"><div id="nutritionOverlay"><div class="modal" role="dialog" aria-modal="true"><div class="modal-head"><h3>＋ Agregar comida</h3></div>
<section id="nutritionFoodCatalog" class="nutrition-food-catalog">
  <div class="nutrition-food-catalog-intro"><span>CATÁLOGO DE ALIMENTOS</span><h4>¿Qué alimento querés agregar?</h4><p>Escribí un nombre para buscarlo o elegí uno de tus accesos rápidos.</p></div>
  <div class="nutrition-food-catalog-head"><div class="nutrition-food-catalog-search"><label for="nutritionFoodSearch">Buscar alimento</label><input id="nutritionFoodSearch" class="input" autocomplete="off" placeholder="Ej.: arroz, huevo, leche…"><div id="nutritionFoodAutocomplete" class="nutrition-food-autocomplete" hidden></div></div><button id="nutritionFoodCatalogFind" class="nutrition-food-catalog-find" type="button">Buscar alimento</button></div>
  <div class="nutrition-advanced-catalog-actions"><div class="nutrition-advanced-catalog-actions-buttons"><button id="nutritionCreateCustomFoodBtn" type="button">Crear alimento propio</button><button id="nutritionManageCustomFoodsBtn" type="button">Mis alimentos</button></div><span>Valores de referencia por 100 g</span></div>
  <section id="nutritionFoodQuickAccess" class="nutrition-food-quick-access"><div class="nutrition-food-quick-access-head"><div><strong>Accesos rápidos</strong><small>Volvé a usar alimentos que ya cargaste</small></div><div class="nutrition-food-quick-tabs"><button type="button">Recientes</button><button type="button">★ Favoritos</button></div></div><div id="nutritionFoodQuickList"></div><p>Los accesos se guardan en este navegador por cuenta.</p></section>
  <div id="nutritionFoodCatalogStatus" class="nutrition-food-catalog-status" role="status" aria-live="polite">Escribí el nombre del alimento para ver sugerencias.</div>
  <div id="nutritionFoodCatalogResults" class="nutrition-food-catalog-results"></div>
  <div class="nutrition-food-selection-panel"><div class="nutrition-food-catalog-qty"><label for="nutritionFoodQuantity">Cantidad que vas a agregar</label><div class="nutrition-food-quantity-wrap"><input id="nutritionFoodQuantity" class="input" type="number" value="100"><select id="nutritionFoodQuantityUnit" class="input"><option value="g">Gramos (g)</option></select></div><div class="nutrition-food-preparation-field"><label for="nutritionFoodPreparationState">Estado del alimento</label><select id="nutritionFoodPreparationState"><option value="unspecified">No especificado</option><option value="raw">Crudo</option><option value="cooked">Cocido</option></select></div><small>Los ml requieren densidad (g/ml) y las unidades requieren un peso conocido.</small></div><div id="nutritionFoodCatalogActions" class="nutrition-food-catalog-actions" hidden><button id="nutritionFoodSave" type="button">Guardar en mis alimentos</button><button id="nutritionFoodFavoriteToggle" type="button">Agregar a favoritos</button><button id="nutritionFoodApply" type="button">＋ Agregar a esta comida</button></div></div>
</section></div></div></body></html>'''

checks = []
def record(name, passed, details=None):
    checks.append({'name': name, 'passed': bool(passed), 'details': details})

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None, args=['--no-sandbox'])
    for width, height in VIEWPORTS:
        for theme in THEMES:
            page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1, is_mobile=width < 500, has_touch=width < 900)
            page.set_content(HTML.replace('THEME', theme), wait_until='domcontentloaded')
            page.add_style_tag(content='*,*::before,*::after{box-sizing:border-box}body{margin:0;padding:12px;font:14px/1.45 system-ui,sans-serif;background:#0b1220;color:#e5edf8}body.light{background:#f1f5f9;color:#0f172a}#nutritionOverlay{display:grid;place-items:start center;padding:4px}#nutritionOverlay .modal{width:min(820px,100%);max-height:92vh;overflow:auto;padding:14px;border-radius:18px;background:#111b2e;color:inherit}body.light #nutritionOverlay .modal{background:#fff;border:1px solid #dbe3ee}')
            for css in ['78-nutrition-food-entry.css','79-nutrition-units-preparation.css','87-nutrition-barcode-scanner.css','68-nutrition-food-catalog.css','70-nutrition-autocomplete.css','74-nutrition-quick-access.css','144-nutrition-food-entry-simplification-e67.css','164-nutrition-mobile-food-entry-e87-7.css']:
                page.add_style_tag(path=str(ROOT / 'css' / css))
            page.add_script_tag(path=str(ROOT / 'js/64-nutrition-barcode-scanner.js'))
            page.add_script_tag(path=str(ROOT / 'js/88-nutrition-food-entry-simplification-e67.js'))
            page.wait_for_timeout(25)

            if width <= 600:
                state = page.evaluate('''() => {
                  const rect = s => { const r=document.querySelector(s).getBoundingClientRect(); return {width:r.width,height:r.height}; };
                  const visuallyHidden = s => { const r=document.querySelector(s).getBoundingClientRect(); const c=getComputedStyle(document.querySelector(s)); return r.width<=1 && r.height<=1 && c.position==='absolute'; };
                  return {
                    viewport:innerWidth, documentWidth:document.documentElement.scrollWidth,
                    introCompact:visuallyHidden('.nutrition-food-catalog-intro'),
                    stepsCompact:visuallyHidden('.e67-food-steps'),
                    searchHintCompact:visuallyHidden('.e67-food-search-hint'),
                    barcodeTitleCompact:visuallyHidden('.nutrition-barcode-head > div'),
                    searchVisible:document.getElementById('nutritionFoodSearch').getBoundingClientRect().height>=44,
                    inputHeight:rect('#nutritionFoodSearch').height,
                    findHeight:rect('#nutritionFoodCatalogFind').height,
                    findWidth:rect('#nutritionFoodCatalogFind').width,
                    barcodeHeight:rect('#nutritionBarcodeScanner').height,
                    barcodeButtonHeight:rect('#nutritionBarcodeToggle').height,
                    quickSummaryHeight:rect('[data-e67-disclosure="quick-access"] > summary').height,
                    customSummaryHeight:rect('[data-e67-disclosure="custom-foods"] > summary').height,
                    quickClosed:!document.querySelector('[data-e67-disclosure="quick-access"]').open,
                    customClosed:!document.querySelector('[data-e67-disclosure="custom-foods"]').open,
                    barcodeInitiallyClosed:document.getElementById('nutritionBarcodePanel').hidden,
                    helpStillInDom:document.getElementById('e67FoodSearchHint').textContent.includes('2 letras'),
                    theme:document.body.classList.contains('light')?'light':'dark'
                  };
                }''')
                record(f'{width}px {theme}: long intro, step guide and helper do not consume mobile space', state['introCompact'] and state['stepsCompact'] and state['searchHintCompact'], state)
                record(f'{width}px {theme}: search stays primary with comfortable 48px input', state['searchVisible'] and state['inputHeight'] >= 48, state)
                record(f'{width}px {theme}: full catalog search becomes a compact secondary action', state['findHeight'] <= 40 and state['findWidth'] < width - 30, state)
                record(f'{width}px {theme}: barcode is an accessible compact optional action', state['barcodeTitleCompact'] and state['barcodeHeight'] <= 50 and state['barcodeButtonHeight'] >= 34, state)
                record(f'{width}px {theme}: recent/favorite and custom-food options stay collapsed and compact', state['quickClosed'] and state['customClosed'] and state['quickSummaryHeight'] <= 42 and state['customSummaryHeight'] <= 42, state)
                record(f'{width}px {theme}: no horizontal overflow and helper remains available to assistive tech', state['documentWidth'] <= width and state['helpStillInDom'], state)
            else:
                state = page.evaluate('''() => ({
                  viewport:innerWidth,
                  introVisible:getComputedStyle(document.querySelector('.nutrition-food-catalog-intro')).display!=='none' && document.querySelector('.nutrition-food-catalog-intro').getBoundingClientRect().height>10,
                  stepsVisible:document.querySelector('.e67-food-steps').getBoundingClientRect().height>10,
                  searchHintVisible:document.querySelector('.e67-food-search-hint').getBoundingClientRect().height>10,
                  barcodeTitleVisible:document.querySelector('.nutrition-barcode-head > div').getBoundingClientRect().height>10,
                  searchVisible:document.getElementById('nutritionFoodSearch').getBoundingClientRect().height>0,
                  barcodePanelHidden:document.getElementById('nutritionBarcodePanel').hidden,
                  documentWidth:document.documentElement.scrollWidth
                })''')
                record(f'{width}px {theme}: desktop retains the full instructions and barcode description', state['introVisible'] and state['stepsVisible'] and state['searchHintVisible'] and state['barcodeTitleVisible'], state)
                record(f'{width}px {theme}: desktop search and barcode keep working structure', state['searchVisible'] and state['barcodePanelHidden'] and state['documentWidth'] <= width, state)

            if (width, theme) in [(390,'dark'),(390,'light'),(1366,'light')]:
                page.screenshot(path=str(SHOTS / f'{width}px-{theme}.png'), full_page=False)

            # Native actions still work: reveal barcode panel and the recent foods disclosure.
            page.locator('#nutritionBarcodeToggle').click()
            record(f'{width}px {theme}: barcode panel still opens on demand', not page.locator('#nutritionBarcodePanel').evaluate('(el)=>el.hidden'))
            page.locator('#nutritionBarcodeToggle').click()
            page.locator('[data-e67-disclosure="quick-access"] > summary').click()
            record(f'{width}px {theme}: recent foods remain manually accessible', page.locator('[data-e67-disclosure="quick-access"]').evaluate('(el)=>el.open'))

            page.close()
    browser.close()

report = {'stage':'E87.7 — simplificación móvil del alta de alimentos', 'method':'Chromium con HTML y datos ficticios, hojas locales y handlers del lector de códigos y simplificación E67.', 'passed':sum(1 for item in checks if item['passed']), 'total':len(checks), 'failed':sum(1 for item in checks if not item['passed']), 'checks':checks, 'viewports':VIEWPORTS, 'themes':THEMES}
(ART / 'E87.7-mobile-food-entry-browser-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'passed':report['passed'],'total':report['total'],'failed':[x for x in checks if not x['passed']]}, ensure_ascii=False))
if report['failed']:
    raise SystemExit(1)
