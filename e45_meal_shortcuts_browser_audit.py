#!/usr/bin/env python3
"""E45: prueba de navegador para guardar/reutilizar comidas habituales con Supabase simulado."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CSS = ROOT / 'css' / '126-nutrition-meal-shortcuts-e45.css'
JS = ROOT / 'js' / '77-nutrition-meal-shortcuts-e45.js'
checks = []
def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))
    if not ok:
        raise AssertionError(f'{name}: {detail}')

FIXTURE = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>
<section id="nutritionPanel"><div id="nutritionOverlay"></div><input id="mealTitle" value="Avena habitual">
<div id="nutritionMealBuilder"><div class="nutrition-meal-builder-tools"><button id="nutritionOpenRecipesBtn" type="button">Mis recetas</button></div><div id="nutritionMealBuilderStatus" role="status">Agregá alimentos.</div></div></section>
<script>
window.__activeUid = 'user-a';
window.__shortcutDb = [];
window.__nextId = 1;
window.sb = {
 auth: {
  async getSession(){ return {data:{session:{user:{id:window.__activeUid}}},error:null}; },
  onAuthStateChange(){ return {data:{subscription:{unsubscribe(){}}}}; }
 },
 from(table){
  if(table !== 'nutrition_meal_shortcuts') throw new Error('Tabla inesperada: '+table);
  const q={mode:'select',filters:{},payload:null,single:false,limitValue:Infinity,
   select(){return this;},eq(k,v){this.filters[k]=v;return this;},order(){return this;},limit(v){this.limitValue=v;return this;},
   insert(value){this.mode='insert';this.payload=value;return this;},delete(){this.mode='delete';return this;},single(){this.single=true;return this;},
   then(resolve,reject){try{return Promise.resolve(this.exec()).then(resolve,reject)}catch(e){return Promise.reject(e).then(resolve,reject)}},
   exec(){const owner=window.__activeUid;let filtered=window.__shortcutDb.filter(r=>Object.entries(this.filters).every(([k,v])=>String(r[k])===String(v)));
    if(this.mode==='select') return {data:filtered.slice(0,this.limitValue),error:null};
    if(this.mode==='insert') { if(!owner || owner!==this.payload.user_id) return {data:null,error:{code:'42501',message:'RLS blocked'}}; if(window.__shortcutDb.some(r=>r.user_id===owner&&r.name.toLowerCase()===this.payload.name.toLowerCase())) return {data:null,error:{code:'23505',message:'duplicate'}}; const row={...this.payload,id:'shortcut-'+window.__nextId++,created_at:new Date().toISOString(),updated_at:new Date().toISOString()};window.__shortcutDb.push(row);return {data:this.single?row:row,error:null}; }
    if(this.mode==='delete') {if(!owner)return {data:[],error:null}; const before=window.__shortcutDb.length;window.__shortcutDb=window.__shortcutDb.filter(r=>!(Object.entries(this.filters).every(([k,v])=>String(r[k])===String(v))&&r.user_id===owner));const removed=before-window.__shortcutDb.length;return {data:removed?[{id:this.filters.id}]:[],error:null};}
    return {data:[],error:null};
   }
  };return q;
 }
};
window.__foods = [{name:'Avena',brand:'',source:'snapshot',quantity:50,unit:'g',quantity_in_grams:50,preparation_state:'unspecified',calories_per_100g:380,protein_per_100g:13,carbs_per_100g:67,fat_per_100g:7,fiber_per_100g:10,nutrition_quality_status:'user_verified',nutrition_missing_fields:[],consumed:true,consumed_at:'2026-10-22T08:00:00Z',catalog_id:22,user_food_id:'food-123'}];
window.AgendaFoodCatalog={getPendingMealFoods:()=>window.__foods.slice(),setPendingMealFoods(items){window.__foods=items.slice()}};
</script></body></html>'''

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':390,'height':844}, device_scale_factor=1)
    page.set_content(FIXTURE)
    page.add_style_tag(content=CSS.read_text())
    page.add_script_tag(content=JS.read_text())
    page.wait_for_selector('#nutritionMealShortcutsBtn')
    check('El acceso se integra al constructor de comidas', page.locator('#nutritionMealShortcutsBtn').inner_text() == '☆ Comidas habituales')
    page.locator('#nutritionMealShortcutsBtn').click()
    page.wait_for_selector('.e45-shortcut-dialog')
    page.wait_for_function("document.querySelector('#e45MealShortcutStatus')?.textContent.includes('Acá podés guardar')")
    check('Se abre diálogo accesible con texto y estado inicial', page.locator('.e45-shortcut-dialog').get_attribute('aria-modal') == 'true' and page.locator('#e45MealShortcutDescription').count() == 1)
    page.locator('#e45MealShortcutName').fill('Desayuno habitual')
    page.locator('#e45MealShortcutSave').click()
    page.wait_for_function("window.__shortcutDb.length === 1")
    page.wait_for_function("document.querySelector('#e45MealShortcutStatus')?.textContent.includes('quedó guardada')")
    stored = page.evaluate('window.__shortcutDb[0]')
    check('Guardar exige sesión y deja un snapshot sin IDs vinculados ni estado consumido', stored['name']=='Desayuno habitual' and stored['foods'][0]['catalog_id'] is None and stored['foods'][0]['user_food_id'] is None and stored['foods'][0]['consumed'] is False)
    check('Los datos de calidad nutricional se conservan', stored['foods'][0]['nutrition_quality_status']=='user_verified' and stored['foods'][0]['nutrition_missing_fields']==[])
    unknown = page.evaluate("""() => window.AgendaNutritionMealShortcutsE45.sanitizeFoods([{name:'Alimento incompleto',quantity:1,unit:'g'}])[0]""")
    check('Los nutrientes ausentes se conservan como desconocidos, no como cero', all(unknown[key] is None for key in ['calories_per_100g','protein_per_100g','carbs_per_100g','fat_per_100g','fiber_per_100g']))
    declared_unknown = page.evaluate("""() => window.AgendaNutritionMealShortcutsE45.sanitizeFoods([{name:'Etiqueta incompleta',quantity:100,unit:'g',calories_per_100g:0,protein_per_100g:0,carbs_per_100g:0,fat_per_100g:0,fiber_per_100g:0,nutrition_quality_status:'incomplete',nutrition_missing_fields:['calorías','proteínas','carbohidratos','grasas','fibra']}])[0]""")
    check('Los ceros internos de un snapshot se convierten en desconocidos cuando así lo declara la calidad nutricional', all(declared_unknown[key] is None for key in ['calories_per_100g','protein_per_100g','carbs_per_100g','fat_per_100g','fiber_per_100g']))
    overflow = page.evaluate("""() => { try { window.AgendaNutritionMealShortcutsE45.scaledFood({name:'Avena',quantity:500000,unit:'g',quantity_in_grams:500000},10); return false; } catch (_) { return true; } }""")
    check('El multiplicador rechaza equivalencias de gramos fuera de rango', overflow)
    page.evaluate("window.__foods = [{name:'Yogur',quantity:100,unit:'g',quantity_in_grams:100,calories_per_100g:60,protein_per_100g:4,carbs_per_100g:5,fat_per_100g:2,preparation_state:'unspecified'}]; document.querySelector('#mealTitle').value='';")
    card = page.locator('[data-shortcut-card="shortcut-1"]')
    card.locator('[data-shortcut-scale]').fill('2')
    card.locator('[data-shortcut-use]').click()
    page.wait_for_selector('.e45-shortcut-dialog', state='detached')
    foods = page.evaluate('window.__foods')
    check('Agregar reutiliza la cantidad multiplicada en el borrador, sin guardar una comida', len(foods)==2 and foods[0]['name']=='Yogur' and foods[1]['name']=='Avena' and foods[1]['quantity']==100 and 'borrador' in page.locator('#nutritionMealBuilderStatus').inner_text())
    check('La comida aplicada no queda marcada como consumida', foods[1]['consumed'] is False and foods[1]['consumed_at'] is None)
    check('El título vacío adopta el nombre de la combinación', page.locator('#mealTitle').input_value()=='Desayuno habitual')
    page.locator('#nutritionMealShortcutsBtn').click(); page.wait_for_selector('.e45-shortcut-dialog')
    page.locator('[data-shortcut-card="shortcut-1"]').wait_for()
    page.locator('[data-shortcut-delete="shortcut-1"]').click()
    check('Eliminar primero pide confirmación', page.locator('[data-shortcut-delete-confirm="shortcut-1"]').count()==1 and page.evaluate('window.__shortcutDb.length')==1)
    page.locator('[data-shortcut-delete-confirm="shortcut-1"]').click()
    page.wait_for_function('window.__shortcutDb.length === 0')
    check('La eliminación se refleja solo tras confirmación del proveedor', page.evaluate('window.__shortcutDb.length')==0)
    page.keyboard.press('Escape')
    page.wait_for_selector('.e45-shortcut-dialog', state='detached')
    check('Escape cierra el diálogo', page.locator('.e45-shortcut-dialog').count()==0)
    # Account isolation: store a row for user A, switch to B and make sure it never appears.
    page.evaluate("window.__shortcutDb=[{id:'shortcut-belongs-a',user_id:'user-a',name:'Solo cuenta A',foods:[{name:'Avena',quantity:50,unit:'g'}],created_at:new Date().toISOString()}]; window.__activeUid='user-b';")
    page.locator('#nutritionMealShortcutsBtn').click(); page.wait_for_selector('.e45-shortcut-dialog')
    page.wait_for_function("document.querySelector('#e45MealShortcutStatus')?.textContent.includes('Acá podés guardar')")
    check('La cuenta B no recibe resultados de la cuenta A', page.locator('.e45-shortcut-card').count()==0 and page.locator('.e45-shortcut-empty').count()==1)
    measurements={}
    for width in [320,360,390,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':844})
        m=page.evaluate('''() => ({viewport:innerWidth, scrollWidth:document.documentElement.scrollWidth, dialog:document.querySelector('.e45-shortcut-dialog')?.getBoundingClientRect().width, right:document.querySelector('.e45-shortcut-dialog')?.getBoundingClientRect().right})''')
        measurements[str(width)]=m
        check(f'Diálogo sin desbordamiento horizontal a {width}px', m['scrollWidth'] <= width and m['right'] <= width+1)
    page.set_viewport_size({'width':390,'height':844})
    page.screenshot(path=str(ROOT/'tests'/'artifacts'/'e45-meal-shortcuts-mobile.png'), full_page=True)
    page.close(); browser.close()
print(f'E45 auditoría de navegador: {sum(1 for _,passed,_ in checks if passed)}/{len(checks)} aprobadas')
for name, passed, details in checks:
    print(('✓' if passed else '✗') + ' ' + name + (f' — {details}' if details else ''))
