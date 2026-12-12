'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'js/80-nutrition-kitchen-planner-e48.js'), 'utf8');
const e78js = fs.readFileSync(path.join(root, 'js/92-nutrition-kitchen-results-e78.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/130-nutrition-kitchen-portions-e49.css'), 'utf8');
const e78css = fs.readFileSync(path.join(root, 'css/152-nutrition-kitchen-results-e78.css'), 'utf8');
function normalize(value) { return String(value ?? '').trim().toLocaleLowerCase('es-AR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' '); }
const aliases = { g:'g', gramo:'g', gramos:'g', kg:'kg', kilogramo:'kg', kilogramoS:'kg', ml:'ml', mililitro:'ml', mililitros:'ml', l:'l', litro:'l', litros:'l', unit:'unit', unidad:'unit', unidades:'unit', portion:'portion', porcion:'portion', porciones:'portion', pack:'pack', paquete:'pack', paquetes:'pack' };
const dimension = unit => ['g','kg'].includes(unit) ? 'mass' : ['ml','l'].includes(unit) ? 'volume' : unit === 'unit' ? 'count' : unit === 'portion' ? 'portion' : unit === 'pack' ? 'pack' : `custom:${unit}`;
const factor = unit => ['kg','l'].includes(unit) ? 1000 : 1;
const pantry = { normalize, canonicalUnit: value => aliases[normalize(value)] || normalize(value), dimension, factor };
const window = {};
const document = { readyState:'loading', addEventListener(){}, getElementById(){ return null; } };
const ctx = { window, document, console, Date, Intl, Map, Set, Array, Object, String, Number, Math, JSON, RegExp, Error, Promise, MutationObserver:function(){}, setTimeout(){}, Blob, URL };
vm.runInNewContext(fs.readFileSync(path.join(root, 'js/78-nutrition-pantry-recipe-assistant-e46.js'), 'utf8'), ctx);
window.AgendaNutritionPantryRecipeAssistantE46 = Object.freeze({ ...window.AgendaNutritionPantryRecipeAssistantE46, argentinaToday:()=>'2026-10-22' });
vm.runInNewContext(js, ctx);
const api = window.AgendaNutritionKitchenPlannerE48;
const assistant = window.AgendaNutritionPantryRecipeAssistantE46;
const calc = (recipe, stock, planned) => api.buildCombinedPlan([recipe], stock, [recipe.id], pantry, assistant, '2026-10-22', new Map([[recipe.id, planned]]));

test('E49 carga una sola vez el planificador actualizado y sus estilos nuevos', () => {
  assert.match(html, /130-nutrition-kitchen-portions-e49\.css\?v=e49/);
  assert.match(html, /80-nutrition-kitchen-planner-e48\.js\?v=e51/);
  assert.equal((html.match(/80-nutrition-kitchen-planner-e48\.js/g) || []).length, 1);
  assert.match(css, /\.e49-kitchen-portions-control/);
  assert.match(css, /@media \(max-width: 620px\)/);
  assert.match(css, /forced-colors: active/);
});

test('E78 agrega indicadores de cobertura y filtros accesibles sin cambiar el esquema de datos', () => {
  assert.match(html, /152-nutrition-kitchen-results-e78\.css\?v=e78/);
  assert.match(html, /92-nutrition-kitchen-results-e78\.js\?v=e78/);
  assert.match(e78js, /e78KitchenOverview/);
  assert.match(e78js, /e78KitchenFilters/);
  assert.match(e78js, /e78ResultKind/);
  assert.match(e78js, /data-e78-filter/);
  assert.match(e78css, /\.e78-kitchen-metrics/);
  assert.match(e78css, /\.e78-kitchen-coverage-track/);
  assert.match(e78css, /aria-pressed/);
  assert.match(e78css, /prefers-reduced-motion/);
  assert.match(e78css, /forced-colors/);
});

test('Reduce cantidades según las porciones objetivo y registra rendimiento original', () => {
  const result = calc({id:'r', name:'Pan de avena', servings:4, ingredients:[{name:'Harina', quantity:200, unit:'g'}]}, [{name:'Harina', quantity:75, unit:'g'}], 2);
  assert.equal(result.shortages.length, 1);
  assert.equal(result.shortages[0].quantity, 25);
  assert.equal(result.recipePortions[0].baseServings, 4);
  assert.equal(result.recipePortions[0].plannedServings, 2);
  assert.equal(result.recipePortions[0].scaleFactor, 0.5);
  assert.equal(result.recipePortions[0].baselineAssumed, false);
});

test('Aumenta cantidades proporcionalmente al preparar más porciones', () => {
  const result = calc({id:'r', name:'Sopa', servings:4, ingredients:[{name:'Calabaza', quantity:400, unit:'g'}]}, [{name:'Calabaza', quantity:100, unit:'g'}], 8);
  assert.equal(result.shortages[0].quantity, 700);
  assert.equal(result.recipePortions[0].scaleFactor, 2);
});

test('Marca de forma explícita cuando falta el rendimiento guardado', () => {
  const result = calc({id:'r', name:'Receta antigua', ingredients:[{name:'Arroz', quantity:100, unit:'g'}]}, [{name:'Arroz', quantity:100, unit:'g'}], 3);
  assert.equal(result.shortages[0].quantity, 200);
  assert.equal(result.recipePortions[0].baseServings, 1);
  assert.equal(result.recipePortions[0].baselineAssumed, true);
  assert.match(api.planToText(result), /base asumida porque la receta no tiene rendimiento registrado/);
  assert.match(api.planToCsv(result), /base asumida por dato ausente/);
});

test('Rechaza porciones vacías, fuera de rango y escalas extremas', () => {
  const recipe = {id:'r', name:'Tarta', servings:4, ingredients:[{name:'Harina', quantity:200, unit:'g'}]};
  assert.throws(() => calc(recipe, [], ''), /entre 0,1 y 1000 porciones/i);
  assert.throws(() => calc(recipe, [], 1001), /entre 0,1 y 1000 porciones/i);
  assert.throws(() => calc(recipe, [], 1000), /más de 100 veces/i);
  assert.throws(() => calc({...recipe, servings:0.1}, [], 100), /más de 100 veces/i);
});

test('Mantiene nutrientes/cantidades desconocidos como desconocidos al escalar', () => {
  const result = calc({id:'r', name:'Crema', servings:2, ingredients:[
    {name:'Leche', quantity:null, unit:'ml'},
    {name:'Avena', quantity:100, unit:'g', quantity_known:false}
  ]}, [{name:'Leche', quantity:2, unit:'l'}, {name:'Avena', quantity:1, unit:'kg'}], 4);
  assert.equal(result.shortages.length, 0);
  assert.equal(result.unknown.length, 2);
});

test('La exportación incluye el objetivo y la base de porciones sin alterar los faltantes consolidados', () => {
  const result = calc({id:'r', name:'Galletas', servings:5, ingredients:[{name:'Avena', quantity:250, unit:'g'}]}, [{name:'Avena', quantity:100, unit:'g'}], 10);
  assert.match(api.planToText(result), /Galletas: 10 porciones \(rendimiento base: 5/);
  assert.match(api.planToCsv(result), /Porciones planificadas;Galletas/);
  assert.match(api.planToCsv(result), /Objetivo: 10; rendimiento base: 5/);
  assert.equal(result.shortages[0].quantity, 400);
});
