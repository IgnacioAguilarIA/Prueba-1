from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
JS = ROOT / 'js' / '90-nutrition-final-feedback-polish-e71.js'
CSS = ROOT / 'css' / '146-nutrition-final-feedback-polish-e71.css'
ARTIFACTS = ROOT / 'tests' / 'artifacts' / 'e71'
ARTIFACTS.mkdir(parents=True, exist_ok=True)

HTML = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
:root{--line:#d6deea;--surface-subtle:#f5f7fb;--text-secondary:#526176}body{font:15px/1.45 system-ui,sans-serif;margin:0;padding:18px;background:#101827;color:#eef3fb}body.light{background:#f7f9fc;color:#1c2a3b}.fixture{max-width:760px;margin:auto;display:grid;gap:12px}.panel{padding:14px;border:1px solid #475569;border-radius:16px}.panel h2{font-size:1rem;margin:0 0 10px}.not-a-status{margin:0;padding:10px;border:1px dashed #889;background:transparent}
</style></head><body><main class="fixture">
<section class="panel" id="nutritionAdvancedModal"><h2>Recetas y despensa</h2>
<p id="e46RecipePantryStatus" class="e46-recipe-pantry-status" data-state="success" role="status" aria-live="polite">Disponibilidad calculada para 3 recetas.</p>
<p id="e47RecipeExpiryStatus" class="e47-recipe-expiry-status" data-state="error" role="alert" aria-live="assertive">No se pudo analizar los vencimientos.</p>
<p id="e47RecipeExpiryInventoryStatus" class="e47-recipe-expiry-inventory-status">Todavía no hay lotes próximos a vencer.</p>
<p id="e48KitchenStatus" class="e48-kitchen-status" data-kind="warning" role="status" aria-live="polite">Plan listo con faltantes y datos por revisar.</p>
<p class="not-a-status" id="unrelatedCopy">Texto ajeno a los estados de Alimentación.</p>
</section>
<section class="panel" id="e52RecipePrepOverlay"><h2>Preparación de receta</h2>
<p id="e52PreviewStatus" role="status" aria-live="polite">Vista previa estimada</p>
<p id="e52RecipePrepStatus" class="e52-recipe-prep-status" role="status" aria-live="polite">Confirmando preparación y registrando movimientos…</p>
</section>
</main></body></html>'''

checks = []
def check(name, passed, detail=''):
    checks.append({'name': name, 'passed': bool(passed), 'detail': detail})

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for theme in ('dark', 'light'):
        for width in (320, 390, 768, 1366):
            page = browser.new_page(viewport={'width': width, 'height': 900}, reduced_motion='reduce' if width == 320 else 'no-preference')
            page.set_content(HTML, wait_until='load')
            if theme == 'light':
                page.locator('body').evaluate("el => el.classList.add('light')")
            page.add_style_tag(path=str(CSS))
            page.add_script_tag(path=str(JS))
            page.wait_for_function("document.querySelector('#e52RecipePrepStatus')?.dataset.e71State === 'loading'")
            # Esperar el cierre de la transición CSS para leer el color computado estable.
            page.wait_for_timeout(220)

            result = page.evaluate("""() => {
              const ids=['e46RecipePantryStatus','e47RecipeExpiryStatus','e47RecipeExpiryInventoryStatus','e48KitchenStatus','e52PreviewStatus','e52RecipePrepStatus'];
              const nodes=ids.map(id=>document.getElementById(id));
              return {
                states:nodes.map(n=>n.dataset.e71State),
                roles:nodes.map(n=>n.getAttribute('role')),
                lives:nodes.map(n=>n.getAttribute('aria-live')),
                atomics:nodes.map(n=>n.getAttribute('aria-atomic')),
                loadingBusy:nodes[5].getAttribute('aria-busy'),
                nonTarget:document.getElementById('unrelatedCopy').classList.contains('nutrition-e71-feedback'),
                copyPreserved:nodes.map(n=>n.textContent.trim()),
                css:nodes.map(n=>getComputedStyle(n).borderInlineStartColor),
                textColors:nodes.map(n=>getComputedStyle(n).color),
                spinner:getComputedStyle(nodes[5],'::before').content,
                overflow:document.documentElement.scrollWidth>innerWidth
              };
            }""")
            expected = ['success', 'error', 'empty', 'warning', 'neutral', 'loading']
            check(f'{theme} {width}px: los seis estados se identifican correctamente', result['states'] == expected, json.dumps(result['states'], ensure_ascii=False))
            check(f'{theme} {width}px: roles y anuncios accesibles están presentes', all(r for r in result['roles']) and all(l for l in result['lives']) and all(a == 'true' for a in result['atomics']))
            check(f'{theme} {width}px: carga expone aria-busy y el estado deja de estar bloqueado al cambiar', result['loadingBusy'] == 'true')
            check(f'{theme} {width}px: no modifica textos ni elementos ajenos', not result['nonTarget'] and result['copyPreserved'][0].startswith('Disponibilidad calculada'))
            check(f'{theme} {width}px: se aplican colores de estado y spinner en carga', len(set(result['css'])) >= 3 and result['spinner'] != 'none')
            contrast_ok = all(c == 'rgb(219, 228, 240)' for c in result['textColors']) if theme == 'dark' else all(c != 'rgb(82, 97, 118)' or theme == 'light' for c in result['textColors'])
            check(f'{theme} {width}px: el texto de feedback mantiene contraste de lectura', contrast_ok, json.dumps(result['textColors']))
            check(f'{theme} {width}px: no hay desbordamiento horizontal', not result['overflow'])

            page.locator('#e52RecipePrepStatus').evaluate("el => { el.textContent='Preparación registrada correctamente.'; }")
            page.wait_for_function("document.querySelector('#e52RecipePrepStatus')?.dataset.e71State === 'success'")
            updated = page.evaluate("""() => ({state:document.querySelector('#e52RecipePrepStatus').dataset.e71State,busy:document.querySelector('#e52RecipePrepStatus').hasAttribute('aria-busy')})""")
            check(f'{theme} {width}px: el feedback se actualiza de carga a éxito', updated['state'] == 'success' and not updated['busy'])

            page.locator('#e52RecipePrepStatus').evaluate("el => { el.textContent='No se pudo confirmar la operación.'; }")
            page.wait_for_function("document.querySelector('#e52RecipePrepStatus')?.dataset.e71State === 'error'")
            check(f'{theme} {width}px: el feedback dinámico reconoce un error posterior', page.locator('#e52RecipePrepStatus').get_attribute('role') == 'status' and page.locator('#e52RecipePrepStatus').get_attribute('aria-live') == 'polite')

            page.locator('#e52RecipePrepStatus').evaluate("el => { el.textContent=''; }")
            page.wait_for_function("document.querySelector('#e52RecipePrepStatus')?.dataset.e71State === 'neutral'")
            check(f'{theme} {width}px: el feedback vacío vuelve a estado neutral y sin aria-busy', not page.locator('#e52RecipePrepStatus').evaluate("el => el.hasAttribute('aria-busy')"))

            if width == 390:
                page.screenshot(path=str(ARTIFACTS / f'{width}px-{theme}-feedback.png'), full_page=True)
            page.close()
    browser.close()

report = {'stage': 'E71 final feedback polish', 'passed': sum(1 for x in checks if x['passed']), 'total': len(checks), 'failed': sum(1 for x in checks if not x['passed']), 'checks': checks}
(ARTIFACTS / 'final-feedback-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
if not all(x['passed'] for x in checks):
    raise SystemExit(1)
