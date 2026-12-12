'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

test('E92 carga una capa propia de consumo después de los módulos existentes',()=>{
  const html=read('index.html');
  assert.ok(html.indexOf('167-nutrition-kitchen-workflow-e91.css')<html.indexOf('168-nutrition-actual-consumption-e92.css'));
  assert.ok(html.indexOf('104-nutrition-kitchen-workflow-e91.js')<html.indexOf('105-nutrition-actual-consumption-e92.js'));
  assert.equal((html.match(/168-nutrition-actual-consumption-e92\.css/g)||[]).length,1);
  assert.equal((html.match(/105-nutrition-actual-consumption-e92\.js/g)||[]).length,1);
  assert.ok(fs.existsSync(path.join(root,'css/168-nutrition-actual-consumption-e92.css')));
  assert.ok(fs.existsSync(path.join(root,'js/105-nutrition-actual-consumption-e92.js')));
});

test('E92 intercepta Consumir/Registrar comida y mantiene la acción Marcar ninguno',()=>{
  const js=read('js/105-nutrition-actual-consumption-e92.js');
  assert.match(js,/document\.addEventListener\('click',intercept,true\)/);
  assert.match(js,/\.nutrition-consumption-toggle,\.nutrition-consumption-all/);
  assert.match(js,/Marcar ninguno/i);
  assert.match(js,/stopImmediatePropagation/);
});

test('E92 ofrece gramos editables, 0 g y deja intacta la planificación semanal',()=>{
  const js=read('js/105-nutrition-actual-consumption-e92.js');
  assert.match(js,/type="number" inputmode="decimal" min="0" max="50000" step="0\.1"/);
  assert.match(js,/Ingresá 0 g cuando no hayas comido ese alimento/);
  assert.match(js,/La planificación semanal y sus cantidades no se modificarán/);
  assert.match(js,/saveActualQuantities/);
  assert.match(js,/plannedGrams\(item\)/);
});

test('E92 persiste los gramos reales en el historial, no modifica cantidad ni unidad planificadas',()=>{
  const persistence=read('js/49-nutrition-persistence.js');
  const setter=persistence.slice(persistence.indexOf('async function setMealItemConsumed'),persistence.indexOf('async function loadRecipes'));
  assert.match(persistence,/function historySnapshot\(item,meal,consumedAt,ownerUid=currentUserId\(\),actualQuantityG=null\)/);
  assert.match(persistence,/const unit=hasActual\?'g':plannedUnit/);
  assert.match(persistence,/snapshot\.planned_quantity=plannedQuantity/);
  assert.match(persistence,/snapshot\.consumed_quantity_g=actual/);
  assert.match(setter,/actualQuantityG=null/);
  assert.match(setter,/update\(\{consumed:next,consumed_at:consumedAt\}\)/);
  assert.doesNotMatch(setter,/update\(\{[^}]*quantity:/s);
  assert.match(persistence,/select\('id,consumed_date,meal_id,meal_item_id/);
});

test('el diálogo E92 usa los tokens globales y responde al cambio de tema claro/oscuro',()=>{
  const css=read('css/168-nutrition-actual-consumption-e92.css');
  const base=read('css/00-inline-style-00.css');
  const globalTokens=new Set([...base.matchAll(/--([a-z0-9-]+)\s*:/gi)].map(match=>match[1]));
  const usedTokens=[...css.matchAll(/var\(--([a-z0-9-]+)/g)].map(match=>match[1]);
  for(const token of usedTokens)assert.ok(globalTokens.has(token),`El token --${token} debe existir en el tema global`);
  assert.match(base,/body\.light\s*\{[^}]*--card:#fff/s);
  assert.match(base,/body\.light\s*\{[^}]*--text:#0f172a/s);
  assert.match(css,/body\.light #e92ActualConsumptionModal \.e92-grams-input-wrap input\{color-scheme:light\}/);
  assert.match(css,/background:var\(--card,#111827\)/);
  assert.match(css,/color:var\(--text,#fff\)/);
  assert.doesNotMatch(css,/var\(--(?:panel|border|input-bg|text-primary|text-secondary|surface)(?:,|\))/);
  const html=read('index.html');
  assert.match(html,/168-nutrition-actual-consumption-e92\.css\?v=e92-theme1/);
});

test('el backfill histórico no sobrescribe cantidades reales guardadas',()=>{
  const persistence=read('js/49-nutrition-persistence.js');
  const history=persistence.slice(persistence.indexOf('async function recordConsumptionHistory'),persistence.indexOf('async function loadConsumptionHistory'));
  assert.match(history,/preserveExisting=true/);
  assert.match(history,/if\(preserveExisting&&consumedDate\)/);
  assert.match(history,/if\(existing\)return \{ok:true,date:consumedDate,existing:true\}/);
  assert.match(history,/upsert\(row/);
});

test('el resumen distingue cantidad planificada y cantidad real/histórica',()=>{
  const source=read('js/55-nutrition-live-summary.js');
  assert.match(source,/loadConsumptionHistory\(1\)/);
  assert.match(source,/item\.consumption_history/);
  assert.match(source,/actual_consumed_quantity_g/);
  const document={readyState:'loading',addEventListener(){}};
  const window={AgendaNutritionData:{weightInGrams:item=>item.unit==='g'?Number(item.quantity):null,missingMacroMetrics:item=>item.missing||[]}};
  const context={window,document,localStorage:{getItem(){return null},removeItem(){}},currentUser:{id:'u1'},Intl,Date,Number,Math,Object,Array,String,Set,Map,Promise,Boolean,JSON,RegExp,Error};
  vm.runInNewContext(source,context);
  const totals=window.AgendaNutritionLiveSummaryMath.itemTotals([{id:'x',name:'Pollo',quantity:200,unit:'g',calories_per_100g:165,protein_per_100g:31,carbs_per_100g:0,fat_per_100g:3.6,consumed:true,actual_consumed_quantity_g:75}]);
  assert.equal(totals.planned.calories,330);
  assert.equal(totals.consumed.calories,123.75);
  assert.equal(totals.planned.protein,62);
  assert.equal(totals.consumed.protein,23.25);
  const fromHistory=window.AgendaNutritionLiveSummaryMath.itemTotals([{id:'x',name:'Pollo',quantity:200,unit:'g',calories_per_100g:165,protein_per_100g:31,carbs_per_100g:0,fat_per_100g:3.6,consumed:true,actual_consumed_quantity_g:75,consumption_history:{calories:120,protein_g:22,carbs_g:0,fat_g:2.7}}]);
  assert.equal(fromHistory.consumed.calories,120);
  assert.equal(fromHistory.consumed.protein,22);
});

test('el reintento offline conserva los gramos reales y los envía a Supabase',async()=>{
  const source=read('js/54-nutrition-consumption.js');
  const values=new Map();
  const calls=[];
  const document={readyState:'loading',addEventListener(){},dispatchEvent(){return true}};
  const window={AgendaNutritionData:{setMealItemConsumed:async(...args)=>{calls.push(args);return {ok:true,historyOk:true}}},addEventListener(){}};
  const localStorage={getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};
  const timers=[];
  const context={window,document,localStorage,navigator:{onLine:true},currentUser:{id:'u1'},console:{warn(){},error(){},log(){}},CustomEvent:function(type,options){this.type=type;this.detail=options?.detail},setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length},clearTimeout(){},Promise,Map,Set,Date,Math,Number,String,Object,Array,Boolean,JSON,RegExp,Error};
  vm.runInNewContext(source,context);
  values.set('agendaNutritionPendingConsumption:u1',JSON.stringify({'food-1':{consumed:true,consumed_at:'2026-12-12T12:00:00.000Z',queued_at:'2026-12-12T12:00:00.000Z',meal_id:'meal-1',actual_quantity_g:82.5}}));
  await window.AgendaNutritionConsumption.flushPending();
  assert.equal(calls.length,1);
  assert.equal(calls[0][0],'food-1');
  assert.equal(calls[0][1],true);
  assert.equal(calls[0][5],82.5);
  assert.equal(JSON.parse(values.get('agendaNutritionPendingConsumption:u1'))['food-1'],undefined);
});

test('los estilos de E92 están limitados al diálogo de Alimentación y contemplan móvil/accesibilidad',()=>{
  const css=read('css/168-nutrition-actual-consumption-e92.css');
  assert.match(css,/#e92ActualConsumptionModal/);
  assert.match(css,/@media\(max-width:560px\)/);
  assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
  assert.match(css,/@media\(forced-colors:active\)/);
  assert.doesNotMatch(css,/#workoutPanel|#trainingPanel|\.workout-panel/);
});
