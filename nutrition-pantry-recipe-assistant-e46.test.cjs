'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'js/78-nutrition-pantry-recipe-assistant-e46.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/127-nutrition-pantry-recipe-assistant-e46.css'), 'utf8');

function normalize(value) {
  return String(value ?? '').trim().toLocaleLowerCase('es-AR').normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
}
const aliases = { g:'g', gram:'g', grams:'g', gramo:'g', gramos:'g', kg:'kg', kilogramo:'kg', kilogram:'kg', ml:'ml', mililitro:'ml', mililitros:'ml', l:'l', litro:'l', litros:'l', unit:'unit', unidad:'unit', unidades:'unit', piece:'unit', pieces:'unit', portion:'portion', porcion:'portion', porciones:'portion', pack:'pack', paquete:'pack', paquetes:'pack' };
const dimension = unit => ['g','kg'].includes(unit) ? 'mass' : ['ml','l'].includes(unit) ? 'volume' : unit === 'unit' ? 'count' : unit === 'portion' ? 'portion' : unit === 'pack' ? 'pack' : `custom:${unit}`;
const factor = unit => ['kg','l'].includes(unit) ? 1000 : 1;
const pantry = { normalize, canonicalUnit: value => aliases[normalize(value)] || normalize(value), dimension, factor };
const window = {};
const document = { readyState: 'loading', addEventListener() {}, getElementById() { return null; } };
vm.runInNewContext(js, { window, document, console, Date, Intl, Map, Set, Array, Object, String, Number, Math, JSON, RegExp, Error, Promise, MutationObserver: function(){}, setTimeout(){} });
const api = window.AgendaNutritionPantryRecipeAssistantE46;

 test('E46 se carga después de E45 y limita los archivos nuevos a Alimentación', () => {
  assert.ok(html.indexOf('77-nutrition-meal-shortcuts-e45.js') < html.indexOf('78-nutrition-pantry-recipe-assistant-e46.js'));
  assert.ok(html.indexOf('126-nutrition-meal-shortcuts-e45.css') < html.indexOf('127-nutrition-pantry-recipe-assistant-e46.css'));
  assert.match(html, /127-nutrition-pantry-recipe-assistant-e46\.css\?v=e46/);
  assert.match(html, /78-nutrition-pantry-recipe-assistant-e46\.js\?v=e46/);
  assert.doesNotMatch(js, /workoutPanel|calendarPanel|agendaPanel|localStorage|sessionStorage|nutrition_pantry_record_movement|nutrition_pantry_consume_planned_meal/);
  assert.match(css, /@media \(max-width: 360px\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /forced-colors: active/);
});

test('E46 usa coincidencias exactas y convierte kg a g sin confundir preparación', () => {
  const recipe = { id:'r1', name:'Pan con leche', ingredients:[
    {name:'Harina', quantity:300, unit:'g', preparation_state:'unspecified'},
    {name:'Leche', quantity:200, unit:'ml', preparation_state:'unspecified'},
    {name:'Huevo', quantity:1, unit:'unidad', preparation_state:'cocido'}
  ]};
  const stock = [
    {name:'Harina', quantity:0.2, unit:'kg', preparation_state:'unspecified'},
    {name:'Harina', quantity:0.5, unit:'kg', preparation_state:'unspecified', expires_on:'2020-01-01'},
    {name:'Leche', quantity:250, unit:'ml', preparation_state:'unspecified'},
    {name:'Huevo', quantity:2, unit:'unidad', preparation_state:'crudo'}
  ];
  const result = api.analyzeRecipe(recipe, stock, pantry, '2026-10-22');
  assert.equal(result.status, 'partial');
  assert.equal(result.shortages.length, 2);
  assert.equal(result.shortages[0].name, 'Harina');
  assert.equal(result.shortages[0].quantity, 100);
  assert.equal(result.shortages[0].unit, 'g');
  assert.equal(result.shortages[1].name, 'Huevo', 'un huevo crudo no se considera compatible con uno requerido cocido');
});

test('E46 agrega ingredientes repetidos y no cuenta dos veces la misma existencia', () => {
  const recipe = { id:'r2', name:'Masa', ingredients:[
    {name:'Harina', quantity:500, unit:'g'},
    {name:'harína', quantity:0.2, unit:'kg'}
  ]};
  const stock = [{id:'lot1', name:'Harina', quantity:0.6, unit:'kg'}];
  const result = api.analyzeRecipe(recipe, stock, pantry, '2026-10-22');
  assert.equal(result.status, 'partial');
  assert.equal(result.shortages.length, 1);
  assert.equal(result.shortages[0].quantity, 100);
});

test('E46 informa recetas disponibles cuando las existencias compatibles alcanzan', () => {
  const recipe = { id:'r3', name:'Avena', ingredients:[{name:'Ávena', quantity:100, unit:'g'}]};
  const stock = [{name:'Avena', quantity:0.15, unit:'kg', preparation_state:'unspecified'}];
  const result = api.analyzeRecipe(recipe, stock, pantry, '2026-10-22');
  assert.equal(result.status, 'available');
  assert.equal(result.shortages.length, 0);
  assert.equal(result.unknown.length, 0);
});

test('E46 nunca presenta como disponible una receta con cantidad o unidad desconocida', () => {
  const recipes = [
    {id:'r4', name:'Duda', ingredients:[{name:'Leche', quantity:null, unit:'ml'}]},
    {id:'r5', name:'Sin unidad', ingredients:[{name:'Harina', quantity:100}]},
    {id:'r6', name:'Sin ingredientes', ingredients:[]}
  ];
  const results = api.analyzeRecipes(recipes, [{name:'Leche', quantity:10, unit:'l'}], pantry, '2026-10-22');
  assert.deepEqual(Array.from(results, item => item.status), ['review','review','review']);
  assert.ok(results.every(item => item.unknown.length > 0 || item.groupedCount === 0));
});

test('E46 asigna stock con marca primero y evita reutilizar la misma cantidad para dos requisitos', () => {
  const recipe = { id:'r7', name:'Mezcla', ingredients:[
    {name:'Harina', brand:'Marca A', quantity:50, unit:'g'},
    {name:'Harina', quantity:80, unit:'g'}
  ]};
  const stock = [{name:'Harina', brand:'Marca A', quantity:100, unit:'g'}];
  const result = api.analyzeRecipe(recipe, stock, pantry, '2026-10-22');
  assert.equal(result.status, 'partial');
  assert.equal(result.shortages.length, 1);
  assert.equal(result.shortages[0].quantity, 30);
});
