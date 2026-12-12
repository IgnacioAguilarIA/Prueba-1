'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..');
const document={readyState:'loading',addEventListener(){},createElement(){return {set textContent(v){this._text=String(v)},get innerHTML(){return this._text||''}}}};
const window={};
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'js/65-nutrition-quality-report.js'),'utf8'),{window,document,URL,Blob,Date,String,Array,Object,Number,Math,RegExp,Intl,console,confirm:()=>true,setTimeout,clearTimeout});
const api=window.AgendaNutritionQualityReports;
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const js=fs.readFileSync(path.join(ROOT,'js/65-nutrition-quality-report.js'),'utf8');
const css=fs.readFileSync(path.join(ROOT,'css/135-nutrition-quality-workbench-e55.css'),'utf8');
const now=new Date('2026-10-22T12:00:00Z');
const foods=[
  {id:'1',name:'Harina integral',brand:'Molino Norte',source:'manual',data_source_label:'Etiqueta',nutrition_quality_status:'user_verified',nutrition_missing_fields:[],nutrition_verified_at:'2026-10-20T12:00:00Z',updated_at:'2026-10-20T12:00:00Z',calories_per_100g:192,protein_per_100g:10,carbs_per_100g:20,fat_per_100g:8,fiber_per_100g:5},
  {id:'2',name:'Yogur natural',brand:'Lácteos del Sur',source:'manual',data_source_label:'Carga manual',nutrition_quality_status:'manual_unverified',nutrition_missing_fields:[],updated_at:'2026-10-21T12:00:00Z',calories_per_100g:120,protein_per_100g:5,carbs_per_100g:15,fat_per_100g:3,fiber_per_100g:0},
  {id:'3',name:'Avena',brand:'A granel',source:'manual',data_source_label:'Carga manual',nutrition_quality_status:'incomplete',nutrition_missing_fields:['grasas'],updated_at:'2026-10-19T12:00:00Z',calories_per_100g:380,protein_per_100g:13,carbs_per_100g:68,fat_per_100g:null,fiber_per_100g:10},
  {id:'4',name:'Producto raro',brand:'Marca X',source:'manual',data_source_label:'Etiqueta',nutrition_quality_status:'user_verified',nutrition_missing_fields:[],nutrition_verified_at:'2026-10-20T12:00:00Z',updated_at:'2026-10-20T12:00:00Z',calories_per_100g:-2,protein_per_100g:10,carbs_per_100g:20,fat_per_100g:8,fiber_per_100g:5}
];

test('E55 integra los filtros del catálogo en el informe existente sin crear otro panel',()=>{
  assert.match(html,/135-nutrition-quality-workbench-e55\.css\?v=e55/);
  assert.match(js,/nutritionQualityFoodSearch/);
  assert.match(js,/nutritionQualityFoodFilter/);
  assert.match(js,/nutritionQualityFoodSort/);
  assert.match(js,/data-edit-food/);
  assert.match(js,/filterQualityFoods/);
  assert.match(css,/@media\(max-width:760px\)/);
});

test('Búsqueda por nombre, marca, procedencia y hallazgo filtra sin alterar los registros',()=>{
  const before=JSON.stringify(foods);
  assert.deepEqual(api.filterQualityFoods(foods,'harina','all','name',now).map(x=>x.name),['Harina integral']);
  assert.deepEqual(api.filterQualityFoods(foods,'lácteos','all','name',now).map(x=>x.name),['Yogur natural']);
  assert.deepEqual(api.filterQualityFoods(foods,'grasas','all','name',now).map(x=>x.name),['Avena']);
  assert.equal(JSON.stringify(foods),before);
});

test('Filtro requiere atención incluye registros no verificados y verificados con alertas',()=>{
  const names=api.filterQualityFoods(foods,'','needs_attention','priority',now).map(x=>x.name);
  assert.ok(names.includes('Yogur natural'));
  assert.ok(names.includes('Avena'));
  assert.ok(names.includes('Producto raro'));
  assert.ok(!names.includes('Harina integral'));
});

test('Filtro de incompletos no confunde cero confirmado con nutriente desconocido',()=>{
  const result=api.filterQualityFoods(foods,'','incomplete','name',now);
  assert.deepEqual(result.map(x=>x.name),['Avena']);
});

test('Filtro de registros verificados sigue mostrando un problema grave para revisión',()=>{
  const result=api.filterQualityFoods(foods,'','verified','name',now).map(x=>x.name);
  assert.deepEqual(result,['Harina integral','Producto raro']);
  assert.ok(api.auditFood(foods[3],now).issues.some(x=>x.severity==='error'));
});

test('El filtro sin verificar no etiqueta como no verificado un registro revisado, aunque tenga una alerta',()=>{
  const result=api.filterQualityFoods(foods,'','unverified','name',now).map(x=>x.name);
  assert.deepEqual(result,['Avena','Yogur natural']);
});

test('Filtro de alertas y orden de prioridad ponen errores antes que advertencias',()=>{
  const result=api.filterQualityFoods(foods,'','with_alerts','priority',now);
  assert.equal(result[0].name,'Producto raro');
  assert.ok(result.every(food=>api.auditFood(food,now).issues.length>0));
});

test('Orden por nombre y más recientes son deterministas',()=>{
  assert.deepEqual(api.filterQualityFoods(foods,'','all','name',now).map(x=>x.name),['Avena','Harina integral','Producto raro','Yogur natural']);
  assert.deepEqual(api.filterQualityFoods(foods,'','all','recent',now).slice(0,2).map(x=>x.name),['Yogur natural','Harina integral']);
});

test('El acceso directo de edición recarga el alimento propio y vuelve a comprobar la cuenta antes de abrir',()=>{
  assert.match(js,/async function editUserFood\(id\)/);
  assert.match(js,/api\.loadUserFoodById\(id\)/);
  assert.match(js,/activeUserId\(\)!==uid/);
  assert.match(js,/String\(selected\.userFoodId\|\|selected\.user_food_id\|\|'\'\)!==String\(id\)/);
  assert.match(js,/editor\.openCustomFood\(selected\)/);
  assert.match(js,/data-edit-food/);
});

test('Los filtros solo afectan la lista visual; exportaciones y auditoría siguen usando todos los alimentos',()=>{
  const renderStart=js.indexOf('function renderFoodsList()');
  const renderEnd=js.indexOf('function activeUserId()',renderStart);
  const block=js.slice(renderStart,renderEnd);
  assert.match(block,/filterQualityFoods\(foods,query,filter,sort\)/);
  assert.match(js,/auditCsvRows\(report\.foods\)/);
  assert.match(js,/foodRows\(report\.foods\)/);
});

test('La lectura directa de un alimento propio se limita al ID y al usuario activo, y comprueba la sesión antes y después',()=>{
  const persistence=fs.readFileSync(path.join(ROOT,'js/49-nutrition-persistence.js'),'utf8');
  const start=persistence.indexOf('async function loadUserFoodById(userFoodId)');
  const end=persistence.indexOf('async function saveUserFood',start);
  const body=persistence.slice(start,end);
  assert.match(body,/assertSameUser\(uid\)/);
  assert.match(body,/\.eq\('id',String\(userFoodId\)\)\.eq\('user_id',uid\)\.maybeSingle\(\)/);
  assert.match(body,/return data\?toFood\(data,'user'\):null/);
  assert.match(persistence,/window\.AgendaNutritionData=\{/);
  assert.match(persistence,/loadUserFoodById,/);
});
