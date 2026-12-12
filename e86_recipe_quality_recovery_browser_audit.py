from pathlib import Path
import json
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'tests' / 'artifacts' / 'e86'
OUT.mkdir(parents=True, exist_ok=True)
REPORT = OUT / 'e86-browser-audit.json'


def main():
    checks = []
    failures = []

    def record(name, passed, details=None):
        checks.append({'name': name, 'passed': bool(passed), 'details': details})
        if not passed:
            failures.append(name)

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--no-zygote', '--single-process'])
        page = browser.new_page(viewport={'width': 390, 'height': 844}, accept_downloads=True)
        page.set_content('''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;padding:12px;background:var(--af-color-canvas,#0f172a);color:var(--af-color-text-primary,#f8fafc);font:14px/1.5 Arial,sans-serif}body.light{background:var(--af-color-canvas,#eef2f7);color:var(--af-color-text-primary,#0f172a)}</style></head><body>
          <main id="nutritionAdvancedModal" class="nutrition-advanced-overlay">
            <section class="nutrition-advanced-modal"><header class="nutrition-advanced-head"><div><h3>Editor de recetas</h3><p>Revisá los ingredientes y guardá cuando esté listo.</p></div></header><section id="nutritionAdvancedBody" class="nutrition-advanced-body">
              <form id="nutritionRecipeSaveForm">
                <div id="nutritionRecipePreview"></div>
                <section id="nutritionRecipeQualityE53" class="e53-recipe-quality">
                  <div data-e53-summary></div><div data-e53-per-serving></div>
                  <ul data-e53-issues></ul><ul data-e53-notes></ul>
                </section>
                <label>Nombre<input id="nutritionRecipeName" value="Avena y fruta"></label>
                <div id="nutritionRecipeIngredientResults"></div>
                <button type="button" id="nutritionRecipeIngredientSearchBtn">Buscar</button>
                <p id="nutritionRecipeSaveStatus" role="status" aria-live="polite"></p>
              </form>
            </section>
          </section></section>
          </main>
        </body></html>''')
        page.add_style_tag(path=str(ROOT / 'css/147-design-tokens-e73.css'))
        page.add_style_tag(path=str(ROOT / 'css/76-nutrition-advanced.css'))
        page.add_style_tag(path=str(ROOT / 'css/133-nutrition-recipe-quality-e53.css'))
        page.add_style_tag(path=str(ROOT / 'css/160-nutrition-recipe-quality-recovery-e86.css'))
        page.evaluate('''() => {
          window.currentUser = { id: 'user-e86' };
          window.AgendaNutritionRecipeIntegrationE85 = {
            qualityLabel(food) {
              if (food.nutrition_quality_status === 'user_verified' && !(food.nutrition_missing_fields || []).length) return 'Verificado';
              if (food.nutrition_quality_status === 'incomplete' || (food.nutrition_missing_fields || []).length) return 'Datos por revisar';
              if (food.nutrition_quality_status === 'source_complete') return 'Fuente sin revisar';
              if (food.nutrition_quality_status === 'manual_unverified') return 'Carga manual';
              return 'Origen sin verificar';
            }
          };
          window.AgendaNutritionData = {
            weightInGrams(food, quantity) {
              if (food.unit === 'g') return Number(quantity);
              if (food.unit === 'ml' && Number(food.density_g_per_ml) > 0) return Number(quantity) * Number(food.density_g_per_ml);
              if (Number(food.quantity_in_grams) > 0) return Number(food.quantity_in_grams);
              return null;
            }
          };
          const draft = {
            name: 'Avena y fruta', servings: 2,
            ingredients: [
              { name: 'Avena casera', brand: 'Mi cocina', user_food_id: 'food-1', source: 'user_food', nutrition_quality_status: 'user_verified', nutrition_missing_fields: [], quantity: 100, unit: 'g', quantity_in_grams: 100, preparation_state: 'raw' },
              { name: 'Harina de ejemplo', catalog_id: 'catalog-2', source: 'catalog', nutrition_quality_status: 'incomplete', nutrition_missing_fields: ['fiber'], quantity: 1, unit: 'portion', quantity_in_grams: null, preparation_state: 'unspecified' }
            ]
          };
          window.__draft = draft;
          window.__agendaNutritionRecipeDraftE53 = { getDraft: () => window.__draft };
          window.__searchClicks = 0;
          document.getElementById('nutritionRecipeIngredientSearchBtn').addEventListener('click', () => { window.__searchClicks++; });
          document.getElementById('nutritionRecipeIngredientResults').textContent = 'No se pudo buscar el alimento. Comprobá la conexión.';
          const status = document.getElementById('nutritionRecipeSaveStatus');
          status.textContent = 'No se pudo guardar la receta. Comprobá la conexión y los permisos de Supabase.';
        }''')
        page.add_script_tag(path=str(ROOT / 'js/99-nutrition-recipe-quality-recovery-e86.js'))
        page.wait_for_selector('[data-e86-ingredient-review] details', timeout=5000)
        page.wait_for_selector('[data-e86-save-recovery]')
        page.wait_for_selector('[data-e86-retry-search]')

        summary_text = page.locator('[data-e86-ingredient-review] details summary').inner_text()
        record('per-ingredient quality summary includes source and review counts', '2 ingredientes' in summary_text and '1 verificado' in summary_text and '1 por revisar' in summary_text, summary_text)
        page.locator('[data-e86-ingredient-review] summary').click()
        row_text = page.locator('[data-e86-ingredient-review] details').inner_text()
        record('personal food origin is clearly distinguished', 'Mis alimentos' in row_text, row_text)
        record('incomplete metric and missing equivalence are exposed', 'Datos por revisar' in row_text and 'fibra' in row_text and 'Equivalencia pendiente' in row_text, row_text)
        record('ingredient details are progressively disclosed', page.locator('.e86-ingredient-row').count() == 2 and page.locator('.e86-ingredient-review-details').evaluate('(el)=>el.open'))

        recovery_text = page.locator('[data-e86-save-recovery]').inner_text()
        record('save failure explains that remote confirmation is uncertain', 'No se confirmó el guardado' in recovery_text and 'revisá Mis recetas' in recovery_text)
        dark_panel_bg = page.locator('.e53-recipe-quality').evaluate('(el)=>getComputedStyle(el).backgroundColor')
        page.locator('body').evaluate("el=>el.classList.add('light')")
        light_panel_bg = page.locator('.e53-recipe-quality').evaluate('(el)=>getComputedStyle(el).backgroundColor')
        page.locator('body').evaluate("el=>el.classList.remove('light')")
        record('existing E53 recipe-quality container follows the actual body.light theme contract', dark_panel_bg != light_panel_bg and dark_panel_bg == 'rgb(30, 41, 59)', {'dark': dark_panel_bg, 'light': light_panel_bg})
        with page.expect_download() as download_info:
            page.locator('.e86-download-draft').click()
        download = download_info.value
        target = OUT / 'e86-recovery-draft-download.json'
        download.save_as(target)
        payload = json.loads(target.read_text(encoding='utf-8'))
        record('draft recovery download contains the current editable recipe snapshot', payload.get('format') == 'agenda-fich-recipe-draft' and payload.get('recipe', {}).get('name') == 'Avena y fruta' and len(payload.get('recipe', {}).get('ingredients', [])) == 2, payload)
        record('download explicitly does not claim remote persistence', 'No confirma que la receta se haya guardado' in payload.get('purpose', ''))

        page.locator('[data-e86-retry-search]').click()
        record('ingredient search retry delegates to the existing read-only search button', page.evaluate('window.__searchClicks') == 1)
        page.locator('#nutritionRecipeIngredientResults').evaluate("el=>{el.textContent='Se encontraron 2 resultados. Elegí el alimento que querés incorporar.'}")
        page.wait_for_timeout(40)
        record('search recovery action disappears after a successful result state', page.locator('[data-e86-retry-search]').count() == 0)

        # Restore an active error state for narrow viewport screenshots.
        page.locator('#nutritionRecipeSaveStatus').evaluate("el=>{el.textContent='No se pudo guardar la receta. Comprobá la conexión y los permisos de Supabase.'}")
        page.wait_for_selector('[data-e86-save-recovery]')
        layout = []
        for width in [320, 360, 390, 768, 1024, 1366]:
            page.set_viewport_size({'width': width, 'height': 844})
            page.wait_for_timeout(35)
            dims = page.evaluate('''() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth,
              modal: document.querySelector('#nutritionAdvancedModal')?.getBoundingClientRect().width,
              recovery: document.querySelector('[data-e86-save-recovery]')?.getBoundingClientRect().width,
              summary: document.querySelector('.e86-ingredient-review-details > summary')?.getBoundingClientRect().width })''')
            layout.append(dims)
        record('no horizontal overflow across six responsive widths', all(x['document'] <= x['viewport'] + 1 for x in layout), layout)

        page.set_viewport_size({'width': 390, 'height': 844})
        page.locator('#nutritionRecipeIngredientResults').evaluate("el=>{el.textContent='Se encontraron 2 resultados. Elegí el alimento que querés incorporar.'}")
        page.wait_for_timeout(40)
        page.locator('body').evaluate("el=>el.classList.add('light')")
        page.screenshot(path=str(OUT / 'e86-recipe-quality-recovery-light-390px.png'), full_page=True)
        page.locator('body').evaluate("el=>el.classList.remove('light')")
        page.screenshot(path=str(OUT / 'e86-recipe-quality-recovery-dark-390px.png'), full_page=True)
        browser.close()

    report = {'stage': 'E86', 'passed': sum(1 for item in checks if item['passed']), 'total': len(checks), 'failures': failures, 'checks': checks}
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if failures:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
