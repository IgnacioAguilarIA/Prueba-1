'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const e46js = fs.readFileSync(path.join(root, 'js/78-nutrition-pantry-recipe-assistant-e46.js'), 'utf8');
const e48js = fs.readFileSync(path.join(root, 'js/80-nutrition-kitchen-planner-e48.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/129-nutrition-kitchen-planner-e48.css'), 'utf8');

function normalize(value) {
  return String(value ?? '').trim().toLocaleLowerCase('es-AR').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}
const aliases = { g:'g', gramo:'g', gramos:'g', kg:'kg', kilogramo:'kg', kilogramos:'kg', ml:'ml', mililitro:'ml', mililitros:'ml', l:'l', litro:'l', litros:'l', unit:'unit', unidad:'unit', unidades:'unit', portion:'portion', porcion:'portion', porciones:'portion', pack:'pack', paquete:'pack', paquetes:'pack' };
const dimension = unit => ['g','kg'].includes(unit) ? 'mass' : ['ml','l'].includes(unit) ? 'volume' : unit === 'unit' ? 'count' : unit === 'portion' ? 'portion' : unit === 'pack' ? 'pack' : `custom:${unit}`;
const factor = unit => ['kg','l'].includes(unit) ? 1000 : 1;
const pantry = { normalize, canonicalUnit: value => aliases[normalize(value)] || normalize(value), dimension, factor };
const window = {};
const document = { readyState: 'loading', addEventListener() {}, getElementById() { return null; } };
const ctx = { window, document, console, Date, Intl, Map, Set, Array, Object, String, Number, Math, JSON, RegExp, Error, Promise, MutationObserver: function(){}, setTimeout(){}, Blob, URL };
vm.runInNewContext(e46js, ctx);
window.AgendaNutritionPantryRecipeAssistantE46 = Object.freeze({
  ...window.AgendaNutritionPantryRecipeAssistantE46,
  argentinaToday: () => '2026-10-22'
});
vm.runInNewContext(e48js, ctx);
const api = window.AgendaNutritionKitchenPlannerE48;
const assistant = window.AgendaNutritionPantryRecipeAssistantE46;

test('E48 se carga después de E47 y queda aislada en recursos nuevos de Alimentación', () => {
  assert.ok(html.indexOf('79-nutrition-expiry-recipe-helper-e47.js') < html.indexOf('80-nutrition-kitchen-planner-e48.js'));
  assert.ok(html.indexOf('128-nutrition-expiry-recipe-helper-e47.css') < html.indexOf('129-nutrition-kitchen-planner-e48.css'));
  assert.match(html, /129-nutrition-kitchen-planner-e48\.css\?v=e48/);
  assert.match(html, /80-nutrition-kitchen-planner-e48\.js\?v=e51/);
  assert.match(html, /130-nutrition-kitchen-portions-e49\.css\?v=e49/);
  assert.equal((html.match(/80-nutrition-kitchen-planner-e48\.js/g) || []).length, 1);
  assert.match(css, /@media \(max-width: 620px\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /forced-colors: active/);
  assert.doesNotMatch(e48js, /localStorage|sessionStorage|nutrition_pantry_record_movement|nutrition_pantry_consume_planned_meal|AgendaWorkout|workoutPanel|calendarPanel|agendaPanel/);
});

test('Consolida faltantes de varias recetas y no cuenta dos veces el stock compartido', () => {
  const recipes = [
    { id:'a', name:'Masa', ingredients:[{name:'Harina', quantity:300, unit:'g'}, {name:'Leche', quantity:200, unit:'ml'}] },
    { id:'b', name:'Panqueques', ingredients:[{name:'Harina', quantity:200, unit:'g'}, {name:'Huevo', quantity:1, unit:'unidad'}] }
  ];
  const stock = [
    {name:'Harina', quantity:0.4, unit:'kg'},
    {name:'Leche', quantity:100, unit:'ml'},
    {name:'Huevo', quantity:2, unit:'unidades'}
  ];
  const result = api.buildCombinedPlan(recipes, stock, ['a','b'], pantry, assistant, '2026-10-22');
  assert.equal(result.selectedRecipeCount, 2);
  assert.equal(result.knownRequirementCount, 4);
  assert.equal(result.coveredCount, 2);
  assert.equal(result.shortages.length, 2);
  assert.deepEqual(Array.from(result.shortages, x => [x.name, x.quantity, x.unit]), [['Harina',100,'g'], ['Leche',100,'ml']]);
  assert.equal(result.shortages.find(x => x.name === 'Harina').sources[0], 'Panqueques');
  assert.equal(stock[0].quantity, 0.4, 'la función no debe mutar los datos de inventario originales');
});

test('El mismo lote compartido solo cubre una vez recetas distintas', () => {
  const recipes = [
    {id:'a', name:'Avena 1', ingredients:[{name:'Avena', quantity:100, unit:'g'}]},
    {id:'b', name:'Avena 2', ingredients:[{name:'Avena', quantity:100, unit:'g'}]}
  ];
  const result = api.buildCombinedPlan(recipes, [{name:'Avena', quantity:150, unit:'g'}], ['a','b'], pantry, assistant, '2026-10-22');
  assert.equal(result.shortages.length, 1);
  assert.equal(result.shortages[0].quantity, 50);
  assert.deepEqual(Array.from(result.shortages[0].sources), ['Avena 2']);
});

test('Prioriza requisitos de marca explícita antes de asignar stock a requisitos genéricos', () => {
  const recipes = [
    {id:'generic', name:'Receta genérica', ingredients:[{name:'Harina', quantity:50, unit:'g'}]},
    {id:'brand', name:'Receta marca A', ingredients:[{name:'Harina', brand:'Marca A', quantity:80, unit:'g'}]}
  ];
  const result = api.buildCombinedPlan(recipes, [{name:'Harina', brand:'Marca A', quantity:100, unit:'g'}], ['generic','brand'], pantry, assistant, '2026-10-22');
  assert.equal(result.shortages.length, 1);
  assert.equal(result.shortages[0].quantity, 30);
  assert.deepEqual(Array.from(result.shortages[0].sources), ['Receta genérica']);
});

test('No cuenta stock vencido, archivado ni incompatible por preparación como disponible', () => {
  const recipes = [{id:'r', name:'Receta', ingredients:[
    {name:'Huevo', quantity:1, unit:'unidad', preparation_state:'cocido'},
    {name:'Harina', quantity:100, unit:'g'}
  ]}];
  const stock = [
    {name:'Huevo', quantity:2, unit:'unidad', preparation_state:'crudo'},
    {name:'Harina', quantity:1, unit:'kg', expires_on:'2026-10-21'},
    {name:'Harina', quantity:1, unit:'kg', is_archived:true}
  ];
  const result = api.buildCombinedPlan(recipes, stock, ['r'], pantry, assistant, '2026-10-22');
  assert.equal(result.shortages.length, 2);
  assert.ok(result.shortages.some(x => x.name === 'Huevo' && x.quantity === 1));
  assert.ok(result.shortages.some(x => x.name === 'Harina' && x.quantity === 100));
});

test('Mantiene ingredientes con cantidad desconocida separados para revisión', () => {
  const recipes = [{id:'r', name:'Receta incierta', ingredients:[
    {name:'Leche', quantity:null, unit:'ml'}, {name:'Avena', quantity:100, unit:'g'}
  ]}];
  const result = api.buildCombinedPlan(recipes, [{name:'Leche', quantity:5, unit:'l'}, {name:'Avena', quantity:1, unit:'kg'}], ['r'], pantry, assistant, '2026-10-22');
  assert.equal(result.shortages.length, 0);
  assert.equal(result.unknown.length, 1);
  assert.equal(result.unknown[0].name, 'Leche');
  assert.equal(result.isComplete, false);
});

test('Rechaza fechas inválidas y selecciones que ya no existen', () => {
  const recipes = [{id:'r', name:'Avena', ingredients:[{name:'Avena', quantity:10, unit:'g'}]}];
  assert.throws(() => api.buildCombinedPlan(recipes, [], ['r'], pantry, assistant, '2026-02-30'), /fecha/i);
  assert.throws(() => api.buildCombinedPlan(recipes, [], ['missing'], pantry, assistant, '2026-10-22'), /ya no están disponibles/i);
  assert.throws(() => api.buildCombinedPlan(recipes, [], [], pantry, assistant, '2026-10-22'), /al menos una receta/i);
});

test('Exporta CSV escapando separadores y genera un resumen de solo lectura', () => {
  const plan = { generatedOn:'2026-10-22', selectedRecipeCount:1, selectedRecipeNames:['Tarta; especial'], shortages:[{name:'Harina "000"', quantity:100, unit:'g', brand:'', preparation:'unspecified', sources:['Tarta; especial']}], unknown:[{name:'Leche', unit:'ml', brand:'', preparation:'', recipeName:'Tarta; especial', reason:'Cantidad desconocida'}] };
  const csv = api.planToCsv(plan);
  assert.match(csv, /"Harina ""000"""/);
  assert.match(csv, /"Tarta; especial"/);
  assert.match(csv, /Por revisar/);
  const text = api.planToText(plan);
  assert.match(text, /100 g/);
  assert.match(text, /No se modificó la despensa ni la lista oficial de compras/);
});
