#!/usr/bin/env python3
"""E84 browser audit: readable quantities, repeat-add flow, unit conversions and equivalence guards."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ARTIFACTS = ROOT / 'tests' / 'artifacts' / 'e84'
ARTIFACTS.mkdir(parents=True, exist_ok=True)
VIEWPORTS = [(320, 740), (390, 844), (768, 900), (1366, 900)]
THEMES = ['light', 'dark']

HTML = r'''<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}body{margin:0;padding:18px;font:14px/1.45 system-ui;background:THEME_BG;color:THEME_FG}
#nutritionOverlay{display:none;position:relative;padding:10px}#nutritionOverlay.show{display:block}
#nutritionOverlay .modal{width:min(820px,100%);max-height:min(91vh,980px);overflow:auto;margin:auto;padding:18px;border-radius:18px;background:THEME_CARD;border:1px solid #64748b}
button{min-height:42px;padding:8px 12px;border-radius:9px;border:1px solid #64748b;background:#334155;color:white;cursor:pointer}
input,select{border-radius:8px;padding:9px;background:transparent;color:inherit;border:1px solid #64748b}
#nutritionFoodCatalog[hidden],.nutrition-food-selected[hidden],[hidden]{display:none!important}
@media(max-width:600px){body{padding:6px}#nutritionOverlay .modal{padding:10px}}
</style></head><body class="THEME_CLASS">
<div class="overlay" id="nutritionOverlay"><div class="modal" role="dialog" aria-modal="true">
 <div class="modal-head"><div><h3 id="nutritionModalTitle">＋ Agregar comida</h3><span id="nutritionModalInfo">Miércoles · Almuerzo</span></div></div>
 <section class="nutrition-entry-section nutrition-entry-section-basics" aria-labelledby="nutritionMealBasicsTitle">
  <div class="nutrition-entry-section-heading"><span class="nutrition-entry-step">01</span><div><strong id="nutritionMealBasicsTitle">Datos de la comida</strong><small>Elegí el horario y poné un nombre fácil de reconocer.</small></div></div>
  <div class="nutrition-entry-meta-grid">
   <div class="field"><label for="mealType">Horario de comida</label><select class="input" id="mealType"><option value="pre">Pre entrenamiento</option><option value="post">Post entrenamiento</option><option value="lunch" selected>Almuerzo</option><option value="snack">Merienda</option><option value="dinner">Cena</option><option value="sleep">Antes de dormir</option></select></div>
   <div class="field nutrition-meal-title-field"><label for="mealTitle">Nombre de la comida</label><div class="nutrition-meal-title-wrap"><input class="input" id="mealTitle" autocomplete="off" role="combobox" aria-autocomplete="list" aria-controls="nutritionMealTitleAutocomplete" aria-expanded="false" placeholder="Ej.: Avena con banana y yogur"/><div class="nutrition-food-autocomplete nutrition-meal-title-autocomplete" id="nutritionMealTitleAutocomplete" hidden role="listbox"></div></div><div class="nutrition-meal-title-help">Podés elegir una sugerencia o escribir un nombre propio.</div></div>
  </div>
 </section>
 <section class="nutrition-entry-section nutrition-entry-section-catalog" aria-labelledby="nutritionAddFoodTitle">
  <div class="nutrition-entry-section-heading"><span class="nutrition-entry-step">02</span><div><strong id="nutritionAddFoodTitle">Agregar alimentos</strong><small>Buscá en el catálogo, reutilizá un favorito o creá uno propio.</small></div></div>
  <div class="nutrition-food-catalog-wrap">
   <button class="nutrition-food-catalog-toggle" id="nutritionFoodCatalogToggle" type="button" aria-expanded="false"><span><strong>Buscar o elegir alimento</strong><small>Catálogo personal, recientes, favoritos y Open Food Facts</small></span><span class="nutrition-food-catalog-toggle-icon" aria-hidden="true">＋</span></button>
   <div class="nutrition-food-catalog" id="nutritionFoodCatalog" hidden>
    <div class="nutrition-food-catalog-intro"><span class="nutrition-food-catalog-eyebrow">CATÁLOGO DE ALIMENTOS</span><h4>¿Qué alimento querés agregar?</h4><p>Escribí un nombre para buscarlo o elegí uno de tus accesos rápidos.</p></div>
    <div class="nutrition-food-catalog-head"><div class="nutrition-food-catalog-search"><label for="nutritionFoodSearch">Buscar alimento</label><input class="input" id="nutritionFoodSearch" autocomplete="off" placeholder="Ej.: arroz, huevo, leche…"/><div class="nutrition-food-autocomplete" id="nutritionFoodAutocomplete" hidden></div></div><button class="nutrition-food-catalog-find" id="nutritionFoodCatalogFind" type="button">Buscar alimento</button></div>
    <div class="nutrition-advanced-catalog-actions"><div class="nutrition-advanced-catalog-actions-buttons"><button class="nutrition-advanced-secondary" id="nutritionCreateCustomFoodBtn" type="button">＋ Crear alimento propio</button><button class="nutrition-advanced-secondary" id="nutritionManageCustomFoodsBtn" type="button">Mis alimentos</button></div><span>Valores de referencia por 100 g</span></div>
    <div class="nutrition-food-quick-access" id="nutritionFoodQuickAccess"><div class="nutrition-food-quick-access-head"><div><strong>Accesos rápidos</strong><small>Volvé a usar alimentos que ya cargaste</small></div><div class="nutrition-food-quick-tabs"><button type="button" class="nutrition-food-quick-tab is-active" id="nutritionFoodRecentTab" data-quick-tab="recent">Recientes</button><button type="button" class="nutrition-food-quick-tab" id="nutritionFoodFavoritesTab" data-quick-tab="favorites">★ Favoritos</button></div></div><div class="nutrition-food-quick-list" id="nutritionFoodQuickList"></div><div class="nutrition-food-quick-status" id="nutritionFoodQuickStatus" role="status"></div></div>
    <div class="nutrition-food-catalog-status" id="nutritionFoodCatalogStatus" role="status" aria-live="polite"></div><div class="nutrition-food-catalog-results" id="nutritionFoodCatalogResults"></div>
    <div class="nutrition-food-selection-panel"><div class="nutrition-food-selection-heading"><span class="nutrition-entry-step small">03</span><div><strong>Revisá el alimento y la cantidad</strong><small>Confirmá los valores antes de sumarlo a la comida.</small></div></div><div class="nutrition-food-selected" id="nutritionFoodSelected" hidden></div>
     <div class="nutrition-food-catalog-qty"><label for="nutritionFoodQuantity">Cantidad que vas a agregar</label><div class="nutrition-food-quantity-wrap"><input class="input" id="nutritionFoodQuantity" min="0.1" step="0.1" inputmode="decimal" type="number" value="100"/><select class="input" id="nutritionFoodQuantityUnit" aria-label="Unidad de cantidad"><option value="g">Gramos (g)</option></select></div><div class="nutrition-food-preparation-field"><label for="nutritionFoodPreparationState">Estado del alimento</label><select class="input" id="nutritionFoodPreparationState"><option value="unspecified">No especificado</option><option value="raw">Crudo</option><option value="cooked">Cocido</option><option value="prepared">Preparado</option></select></div><small>Los ml requieren densidad (g/ml) y las unidades o porciones un peso conocido.</small></div>
     <div class="nutrition-food-catalog-actions" id="nutritionFoodCatalogActions" hidden><button class="nutrition-food-save" id="nutritionFoodSave" type="button">☆ Guardar en mis alimentos</button><button class="nutrition-food-favorite-toggle" id="nutritionFoodFavoriteToggle" type="button" aria-pressed="false">☆ Agregar a favoritos</button><button class="nutrition-food-apply" id="nutritionFoodApply" type="button">＋ Agregar a esta comida</button></div>
    </div>
   </div>
  </div>
 </section>
 <div class="nutrition-meal-builder" id="nutritionMealBuilder"><div class="nutrition-meal-builder-head"><div class="nutrition-meal-builder-heading"><span class="nutrition-entry-step">04</span><div><div class="nutrition-meal-builder-title">Alimentos de esta comida</div><div class="nutrition-meal-builder-subtitle">Ajustá cantidades y revisá el resumen calculado.</div></div></div><div class="nutrition-meal-builder-tools"><button class="nutrition-meal-builder-tool primary" id="nutritionMealBuilderAdd" type="button">＋ Agregar alimento</button><button class="nutrition-meal-builder-tool danger" id="nutritionMealBuilderClear" type="button">Limpiar</button></div></div><div class="nutrition-meal-builder-status" id="nutritionMealBuilderStatus">Agregá alimentos para calcular la comida automáticamente.</div><div class="nutrition-meal-builder-list" id="nutritionMealBuilderList"></div><div class="nutrition-meal-builder-empty" id="nutritionMealBuilderEmpty">Todavía no hay alimentos estructurados.</div><div class="nutrition-meal-builder-totals" id="nutritionMealBuilderTotals"></div></div>
 <section class="nutrition-entry-section nutrition-entry-section-details"><div class="nutrition-entry-section-heading"><span class="nutrition-entry-step">05</span><div><strong>Resumen y detalles</strong><small>Los macros se completan automáticamente al cargar alimentos.</small></div></div><div class="field"><label for="mealFoods">Resumen de alimentos</label><input class="input" id="mealFoods" placeholder="Se completa automáticamente"/></div><div class="nutrition-entry-macros-grid"><div class="field"><label for="mealCalories">Calorías (kcal)</label><input class="input" id="mealCalories" type="number"/></div><div class="field"><label for="mealProtein">Proteínas (g)</label><input class="input" id="mealProtein" type="number"/></div><div class="field"><label for="mealCarbs">Carbohidratos (g)</label><input class="input" id="mealCarbs" type="number"/></div><div class="field"><label for="mealFat">Grasas (g)</label><input class="input" id="mealFat" type="number"/></div></div><div class="nutrition-entry-extra-grid"><div class="field"><label for="mealTime">Horario</label><input class="input" id="mealTime" type="time"/></div><div class="field"><label for="mealDescription">Descripción o notas</label><input class="input" id="mealDescription" placeholder="Preparación o ingredientes extra…"/></div></div></section>
 <div class="meal-form-actions"><button class="save" id="saveMealBtn" type="button">Guardar comida</button><button class="secondary hidden" id="cancelMealBtn" type="button">Cancelar</button></div>
</div></div></body></html>'''


checks = []
def record(name, passed, result=None):
    checks.append({'name': name, 'passed': bool(passed), 'result': result})


def audit_page(page, width, theme):
    bg = '#0f172a' if theme == 'dark' else '#f1f5f9'
    fg = '#e8eef8' if theme == 'dark' else '#172033'
    card = '#111827' if theme == 'dark' else '#ffffff'
    page.set_content(HTML.replace('THEME_BG', bg).replace('THEME_FG', fg).replace('THEME_CARD', card).replace('THEME_CLASS', theme))
    for stylesheet in [
        'css/68-nutrition-food-catalog.css',
        'css/70-nutrition-autocomplete.css',
        'css/71-nutrition-meal-order.css',
        'css/72-nutrition-meal-builder.css',
        'css/78-nutrition-food-entry.css',
        'css/79-nutrition-units-preparation.css',
        'css/142-nutrition-meal-editor-controls-e65.css',
        'css/144-nutrition-food-entry-simplification-e67.css',
        'css/157-nutrition-meal-entry-assistant-e83.css',
        'css/158-nutrition-quantity-equivalence-e84.css',
    ]:
        page.add_style_tag(path=str(ROOT / stylesheet))
    page.evaluate('''() => {
      window.nutritionDay=0; window.activeMealType='lunch'; window.__recover=false; window.__persistCalls=0;
      window.AgendaNutritionData={
        normalizePreparationState:v=>v||'unspecified',
        quantityToGrams:(food,q,u)=>u==='g'?Number(q):u==='ml'&&Number(food.densityGPerMl)>0?Number(q)*Number(food.densityGPerMl):u==='unit'&&Number(food.gramsPerUnit)>0?Number(q)*Number(food.gramsPerUnit):null,
        weightInGrams:(item,q=item.quantity)=>{const saved=Number(item.quantity_in_grams),base=Number(item.quantity),amount=Number(q);return Number.isFinite(saved)&&Number.isFinite(base)&&base>0?saved*(amount/base):Number.isFinite(amount)?amount:null;},
        missingMacroMetrics:()=>[],
        snapshot:(food,q,u,prep)=>({name:food.name,quantity:q,unit:u,quantity_in_grams:Number(u==='ml'?q*Number(food.densityGPerMl||0):u==='unit'?q*Number(food.gramsPerUnit||0):u==='portion'?q*Number(food.gramsPerPortion||0):q),preparation_state:prep,calories_per_100g:food.calories,protein_per_100g:food.protein,carbs_per_100g:food.carbs,fat_per_100g:food.fat}),
        persistMealItems:async()=>{window.__persistCalls++}
      };
      window.openNutritionModal=function(meal){
        document.getElementById('nutritionOverlay').classList.add('show');
        document.getElementById('nutritionModalTitle').textContent=window.__recover?'↻ Recuperar borrador de comida':meal?'✎ Editar comida':'＋ Agregar comida';
        document.getElementById('mealTitle').value=meal?.title||'';
      };
      const toggle=document.getElementById('nutritionFoodCatalogToggle');
      toggle.addEventListener('click',()=>{const panel=document.getElementById('nutritionFoodCatalog');panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));});
    }''')
    page.add_script_tag(path=str(ROOT / 'js/47-nutrition-food-catalog.js'))
    page.add_script_tag(path=str(ROOT / 'js/52-nutrition-meal-builder.js'))
    page.add_script_tag(path=str(ROOT / 'js/86-nutrition-meal-editor-controls-e65.js'))
    page.add_script_tag(path=str(ROOT / 'js/88-nutrition-food-entry-simplification-e67.js'))
    page.add_script_tag(path=str(ROOT / 'js/96-nutrition-meal-entry-assistant-e83.js'))
    page.add_script_tag(path=str(ROOT / 'js/97-nutrition-quantity-equivalence-e84.js'))
    page.wait_for_timeout(30)
    return page


def main():
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None, args=['--no-sandbox'])
        for width, height in VIEWPORTS:
            for theme in THEMES:
                page = browser.new_page(viewport={'width': width, 'height': height})
                audit_page(page, width, theme)
                page.evaluate('window.openNutritionModal()')
                page.wait_for_timeout(100)
                opened = page.locator('#nutritionOverlay').evaluate("el=>el.classList.contains('show')") and page.locator('#nutritionFoodCatalog').is_visible()
                focused = page.locator('#nutritionFoodSearch').evaluate('(el)=>document.activeElement===el')
                record(f'{width}px {theme}: new meal opens catalog and focuses food search', opened and focused, {'catalogOpen': opened, 'searchFocused': focused})
                if width == 390:
                    page.locator('#nutritionOverlay .modal').screenshot(path=str(ARTIFACTS / f'e84-new-meal-flow-{theme}-390px.png'))

                # Builder CTA should keep the open catalog open and return focus to search.
                page.locator('#nutritionMealBuilderAdd').click()
                page.wait_for_timeout(60)
                stayed_open = page.locator('#nutritionFoodCatalog').is_visible()
                refocused = page.locator('#nutritionFoodSearch').evaluate('(el)=>document.activeElement===el')
                record(f'{width}px {theme}: Add food action never closes an already-open catalog', stayed_open and refocused, {'stayedOpen': stayed_open, 'searchFocused': refocused})

                # If the catalog was collapsed manually, the same action must reopen it.
                page.locator('#nutritionFoodCatalogToggle').click()
                collapsed = page.locator('#nutritionFoodCatalog').evaluate('(el)=>el.hidden')
                page.locator('#nutritionMealBuilderAdd').click()
                page.wait_for_timeout(50)
                reopened = page.locator('#nutritionFoodCatalog').is_visible()
                record(f'{width}px {theme}: Add food action reopens a collapsed catalog', collapsed and reopened, {'collapsedBefore': collapsed, 'reopened': reopened})

                # Select and add a first food using the real catalog module.
                page.evaluate('''() => window.AgendaFoodCatalog.select({name:'Arroz',brand:'Genérico',unit:'g',defaultQuantity:100,calories:130,protein:2.7,carbs:28,fat:0.3,nutritionQualityStatus:'source_complete',source:'Prueba'})''')
                page.wait_for_timeout(40)
                catalog_dims = page.locator('#nutritionFoodQuantity').evaluate("el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,fontSize:getComputedStyle(el).fontSize,visible:!!(el.offsetWidth&&el.offsetHeight)})")
                record(f'{width}px {theme}: catalog grams field is visible and wide enough to read', catalog_dims['visible'] and catalog_dims['width'] >= 108 and catalog_dims['height'] >= 50 and float(catalog_dims['fontSize'].replace('px','')) >= 18, catalog_dims)
                if width in (320, 390):
                    page.locator('.nutrition-food-catalog-qty').screenshot(path=str(ARTIFACTS / f'e84-catalog-quantity-{theme}-{width}px.png'))
                page.locator('#nutritionFoodQuantity').fill('80')
                page.locator('#nutritionFoodApply').click()
                page.wait_for_timeout(300)
                count1 = page.evaluate('window.AgendaFoodCatalog.getPendingMealFoods().length')
                builder_dims = page.locator('.nutrition-meal-builder-qty').evaluate("el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,fontSize:getComputedStyle(el).fontSize,visible:!!(el.offsetWidth&&el.offsetHeight)})")
                record(f'{width}px {theme}: builder grams field is visible and readable', builder_dims['visible'] and builder_dims['width'] >= 112 and builder_dims['height'] >= 48 and float(builder_dims['fontSize'].replace('px','')) >= 17, builder_dims)
                search_empty = page.locator('#nutritionFoodSearch').input_value() == ''
                selected_hidden = page.locator('#nutritionFoodSelected').evaluate('(el)=>el.hidden')
                actions_hidden = page.locator('#nutritionFoodCatalogActions').evaluate('(el)=>el.hidden')
                apply_disabled = page.locator('#nutritionFoodApply').is_disabled()
                selected_api_empty = page.evaluate('window.AgendaFoodCatalog.getSelectedFood() === null')
                search_focused = page.locator('#nutritionFoodSearch').evaluate('(el)=>document.activeElement===el')
                search_visible = page.locator('#nutritionFoodSearch').evaluate("el=>{const r=el.getBoundingClientRect(),m=document.querySelector('.modal').getBoundingClientRect();return r.top>=m.top&&r.bottom<=m.bottom}")
                status = page.locator('#nutritionFoodCatalogStatus').inner_text()
                record(f'{width}px {theme}: first food is added to draft and the visible selection resets safely', count1 == 1 and search_empty and selected_hidden and actions_hidden and apply_disabled and selected_api_empty and search_focused and search_visible and '1 ingrediente' in status, {'count': count1, 'searchEmpty': search_empty, 'selectionHidden': selected_hidden, 'actionsHidden': actions_hidden, 'applyDisabled': apply_disabled, 'selectedApiEmpty': selected_api_empty, 'searchFocused': search_focused, 'searchVisible': search_visible, 'status': status})
                # Then edit the amount: the field and the pending meal snapshot must update.
                builder_quantity = page.locator('.nutrition-meal-builder-qty').first
                builder_quantity.fill('125.5')
                builder_quantity.dispatch_event('change')
                page.wait_for_timeout(40)
                edited_quantity = page.evaluate('''() => {
                  const item=window.AgendaFoodCatalog.getPendingMealFoods()[0];
                  return {quantity:item?.quantity, grams:item?.quantity_in_grams};
                }''')
                record(f'{width}px {theme}: edited grams update the visible draft and gram snapshot', abs(float(edited_quantity['quantity'] or 0)-125.5)<0.001 and abs(float(edited_quantity['grams'] or 0)-125.5)<0.001, edited_quantity)
                if width in (320, 390):
                    page.locator('.nutrition-meal-builder-item').screenshot(path=str(ARTIFACTS / f'e84-builder-quantity-{theme}-{width}px.png'))
                    if width == 390:
                        page.screenshot(path=str(ARTIFACTS / f'e84-after-first-add-{theme}-390px.png'), full_page=True)

                # Selecting a new food restores the actions; second add preserves the first item.
                page.evaluate('''() => window.AgendaFoodCatalog.select({name:'Banana',unit:'g',defaultQuantity:100,calories:89,protein:1.1,carbs:22.8,fat:0.3,nutritionQualityStatus:'source_complete',source:'Prueba'})''')
                second_selected = page.evaluate("window.AgendaFoodCatalog.getSelectedFood()?.name === 'Banana'")
                second_selection_visible = not page.locator('#nutritionFoodSelected').evaluate('(el)=>el.hidden') and not page.locator('#nutritionFoodCatalogActions').evaluate('(el)=>el.hidden')
                page.locator('#nutritionFoodQuantity').fill('60')
                page.locator('#nutritionFoodApply').click()
                page.wait_for_timeout(150)
                names = page.evaluate('window.AgendaFoodCatalog.getPendingMealFoods().map(x=>x.name)')
                record(f'{width}px {theme}: selecting another food restores the selection controls', second_selected and second_selection_visible, {'secondSelected': second_selected, 'selectionVisible': second_selection_visible})
                record(f'{width}px {theme}: second add preserves first ingredient and accumulates both in the same draft', names == ['Arroz', 'Banana'], names)
                record(f'{width}px {theme}: adding ingredients does not call the final persistence function', page.evaluate('window.__persistCalls') == 0, page.evaluate('window.__persistCalls'))

                # Unit choices must depend on explicit positive equivalences, then preserve the gram snapshot.
                page.evaluate('''() => window.AgendaFoodCatalog.select({name:'Leche',unit:'g',densityGPerMl:1.03,gramsPerUnit:120,gramsPerPortion:200,defaultQuantity:100,calories:50,protein:3,carbs:5,fat:2,nutritionQualityStatus:'source_complete'})''')
                units = page.locator('#nutritionFoodQuantityUnit option').evaluate_all('(els)=>els.map(x=>x.value)')
                record(f'{width}px {theme}: unit selector exposes ml, unit and portion only when positive equivalences exist', units == ['g','ml','unit','portion'], units)
                page.locator('#nutritionFoodQuantityUnit').select_option('ml')
                page.locator('#nutritionFoodQuantity').fill('100')
                page.locator('#nutritionFoodApply').click()
                page.wait_for_timeout(100)
                converted = page.evaluate('''() => {const item=window.AgendaFoodCatalog.getPendingMealFoods().at(-1);return {name:item?.name,quantity:item?.quantity,unit:item?.unit,grams:item?.quantity_in_grams}}''')
                record(f'{width}px {theme}: 100 ml is recorded as 103 g when density is 1.03 g/ml', converted['quantity']==100 and converted['unit']=='ml' and abs(float(converted['grams'] or 0)-103)<0.001, converted)

                dims = page.evaluate('''() => ({viewport:innerWidth,document:document.documentElement.scrollWidth,modal:document.querySelector('.modal').getBoundingClientRect().width})''')
                record(f'{width}px {theme}: entry flow has no horizontal overflow', dims['document'] <= width + 1, dims)
                page.close()

        # The edit and recovery guards are separate because they have different expectations.
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        audit_page(page, 390, 'light')
        page.evaluate("window.openNutritionModal({id:'meal-1',title:'Desayuno existente'})")
        page.wait_for_timeout(120)
        edit_closed = page.locator('#nutritionFoodCatalog').evaluate('(el)=>el.hidden')
        record('editing an existing meal does not force-open the catalog', edit_closed)
        page.evaluate("window.__recover=true;window.openNutritionModal(null)")
        page.wait_for_timeout(120)
        recovery_closed = page.locator('#nutritionFoodCatalog').evaluate('(el)=>el.hidden')
        record('recovering an unsent draft does not reset or force-open the catalog', recovery_closed)

        # Existing custom-food equivalences are grouped without replacing inputs.
        page.evaluate('''() => {
          const modal=document.createElement('div');modal.id='nutritionAdvancedModal';
          modal.innerHTML=`<form id="nutritionCustomFoodForm"><div class="nutrition-advanced-grid">
            <div class="field"><label for="nutritionCustomFoodDensity">Densidad</label><input id="nutritionCustomFoodDensity" value="0.95"></div>
            <div class="field"><label for="nutritionCustomFoodUnitWeight">Peso por unidad</label><input id="nutritionCustomFoodUnitWeight" value="120"></div>
            <div class="field"><label for="nutritionCustomFoodPortionWeight">Peso por porción</label><input id="nutritionCustomFoodPortionWeight" value="45"></div>
          </div><div class="field"><label>Ingredientes</label><textarea id="nutritionCustomFoodIngredients"></textarea></div></form>
          <div class="nutrition-recipe-search-row"><input id="nutritionRecipeIngredientSearch"></div>`;
          document.body.append(modal);
        }''')
        page.wait_for_timeout(80)
        eq_state = page.evaluate('''() => {
          const details=document.querySelector('#nutritionCustomFoodForm .e84-equivalence-details');
          const ids=['nutritionCustomFoodDensity','nutritionCustomFoodUnitWeight','nutritionCustomFoodPortionWeight'];
          return {exists:!!details,open:!!details?.open,inside:ids.every(id=>document.querySelector('#nutritionCustomFoodForm').contains(document.getElementById(id))),values:ids.map(id=>document.getElementById(id)?.value),hint:!!document.getElementById('e84RecipeFoodHint')};
        }''')
        record('custom-food equivalence inputs stay in the same form and open when existing values are present', eq_state['exists'] and eq_state['open'] and eq_state['inside'] and eq_state['values']==['0.95','120','45'], eq_state)
        record('recipe editor explains that personal foods are searched first', eq_state['hint'], eq_state)

        # A new custom food starts with optional equivalences collapsed.
        page.evaluate('''() => {
          document.getElementById('nutritionAdvancedModal').remove();
          const modal=document.createElement('div');modal.id='nutritionAdvancedModal';
          modal.innerHTML=`<form id="nutritionCustomFoodForm"><div class="nutrition-advanced-grid">
            <div class="field"><label for="nutritionCustomFoodDensity">Densidad</label><input id="nutritionCustomFoodDensity"></div>
            <div class="field"><label for="nutritionCustomFoodUnitWeight">Peso por unidad</label><input id="nutritionCustomFoodUnitWeight"></div>
            <div class="field"><label for="nutritionCustomFoodPortionWeight">Peso por porción</label><input id="nutritionCustomFoodPortionWeight"></div>
          </div></form>`;
          document.body.append(modal);
        }''')
        page.wait_for_timeout(80)
        new_eq_collapsed = page.locator('#nutritionCustomFoodForm .e84-equivalence-details').evaluate('(el)=>!el.open')
        record('new custom foods keep optional equivalences collapsed by default', new_eq_collapsed)
        page.close()
        browser.close()

    failures = [item for item in checks if not item['passed']]
    report = {'passed': len(checks)-len(failures), 'total': len(checks), 'failures': failures, 'checks': checks, 'viewports': VIEWPORTS, 'themes': THEMES, 'scope': 'E84 local Chromium fixture with E65/E67 and real nutrition CSS; quantities, snapshots, unit equivalences, no Supabase requests'}
    (ARTIFACTS / 'E84-browser-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps({'passed': report['passed'], 'total': report['total'], 'failures': failures}, ensure_ascii=False))
    if failures:
        raise SystemExit(1)

if __name__ == '__main__':
    main()
