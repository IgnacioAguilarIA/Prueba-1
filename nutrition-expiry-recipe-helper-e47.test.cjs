'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const e46js = fs.readFileSync(path.join(root, 'js/78-nutrition-pantry-recipe-assistant-e46.js'), 'utf8');
const js = fs.readFileSync(path.join(root, 'js/79-nutrition-expiry-recipe-helper-e47.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/128-nutrition-expiry-recipe-helper-e47.css'), 'utf8');
const normalize = value => String(value ?? '').trim().toLocaleLowerCase('es-AR').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' ');
const aliases = { g:'g', gram:'g', grams:'g', gramo:'g', gramos:'g', kg:'kg', kilogramo:'kg', kilogram:'kg', ml:'ml', mililitro:'ml', mililitros:'ml', l:'l', litro:'l', litros:'l', unit:'unit', unidad:'unit', unidades:'unit', piece:'unit', pieces:'unit', portion:'portion', porcion:'portion', porciones:'portion', pack:'pack', paquete:'pack', paquetes:'pack' };
const dimension = unit => ['g','kg'].includes(unit) ? 'mass' : ['ml','l'].includes(unit) ? 'volume' : unit === 'unit' ? 'count' : unit === 'portion' ? 'portion' : unit === 'pack' ? 'pack' : `custom:${unit}`;
const factor = unit => ['kg','l'].includes(unit) ? 1000 : 1;
const pantry = { normalize, canonicalUnit: value => aliases[normalize(value)] || normalize(value), dimension, factor };
const window = {};
const document = { readyState: 'loading', addEventListener() {}, getElementById() { return null; } };
vm.runInNewContext(e46js, { window, document, console, Date, Intl, Map, Set, Array, Object, String, Number, Math, JSON, RegExp, Error, Promise, MutationObserver: function(){}, setTimeout(){} });
vm.runInNewContext(js, { window, document, console, Date, Intl, Map, Set, Array, Object, String, Number, Math, JSON, RegExp, Error, Promise, MutationObserver: function(){}, setTimeout(){} });
const api = window.AgendaNutritionExpiryRecipeHelperE47;
const assistant = window.AgendaNutritionPantryRecipeAssistantE46;
const today = '2026-10-22';

test('E47 carga después de E46 y no toca módulos de otras secciones ni almacenamiento local', () => {
  assert.ok(html.indexOf('78-nutrition-pantry-recipe-assistant-e46.js') < html.indexOf('79-nutrition-expiry-recipe-helper-e47.js'));
  assert.ok(html.indexOf('127-nutrition-pantry-recipe-assistant-e46.css') < html.indexOf('128-nutrition-expiry-recipe-helper-e47.css'));
  assert.match(html, /128-nutrition-expiry-recipe-helper-e47\.css\?v=e47/);
  assert.match(html, /79-nutrition-expiry-recipe-helper-e47\.js\?v=e47/);
  assert.doesNotMatch(js, /workoutPanel|calendarPanel|agendaPanel|localStorage|sessionStorage|nutrition_pantry_record_movement|nutrition_pantry_consume_planned_meal/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /forced-colors: active/);
});

test('E47 valida fechas ISO reales y calcula horizonte sin errores de zona horaria', () => {
  assert.equal(api.validIsoDate('2026-10-22'), true);
  assert.equal(api.validIsoDate('2026-02-29'), false);
  assert.equal(api.validIsoDate('2026-13-01'), false);
  assert.equal(api.addIsoDays(today, 3), '2026-10-25');
  assert.equal(api.addIsoDays('2026-12-31', 1), '2027-01-01');
  assert.throws(() => api.addIsoDays('not-a-date', 7), /fecha/i);
});

test('E47 lista lotes próximos a vencer por fecha y marca cantidades dudosas para revisar', () => {
  const rows = [
    {name:'Harina',quantity:1,unit:'kg',expires_on:'2026-10-28'},
    {name:'Leche',quantity:2,unit:'l',expires_on:'2026-10-24'},
    {name:'Perejil',quantity:null,unit:'g',expires_on:'2026-10-26'},
    {name:'Azúcar vencida',quantity:2,unit:'kg',expires_on:'2026-10-20'},
    {name:'Lote archivado',quantity:3,unit:'kg',expires_on:'2026-10-25',is_archived:true},
    {name:'Lote sin fecha válida',quantity:1,unit:'g',expires_on:'2026-02-30'},
    {name:'Lote agotado',quantity:0,unit:'g',expires_on:'2026-10-25'}
  ];
  const lots = api.listUpcomingStockLots(rows, today, 7, pantry);
  assert.deepEqual(Array.from(lots, item => item.name), ['Leche','Perejil','Harina']);
  assert.equal(lots[0].measurable, true);
  assert.equal(lots[1].needsReview, true);
  assert.equal(lots[1].quantity, null);
  assert.equal(lots[1].expiresOn, '2026-10-26');
});

test('E47 detecta cantidades utilizables dentro del horizonte y muestra fecha próxima', () => {
  const recipe = {id:'r1',name:'Avena y leche',ingredients:[
    {name:'Avena',quantity:100,unit:'g'}, {name:'Leche',quantity:200,unit:'ml'}
  ]};
  const rows = [
    {name:'Avena',quantity:0.15,unit:'kg',expires_on:'2026-10-25'},
    {name:'Leche',quantity:100,unit:'ml',expires_on:'2026-10-24'}
  ];
  const result = api.analyzeRecipeExpiring(recipe, rows, pantry, today, 7, assistant);
  assert.equal(result.hasExpiringIngredients, true);
  assert.equal(result.matchedIngredientCount, 2);
  assert.equal(result.earliestExpiry, '2026-10-24');
  assert.equal(result.ingredients[0].name, 'Avena');
  assert.equal(result.ingredients[0].quantity, 100);
  assert.equal(result.ingredients[0].requirementCoveredByExpiringStock, true);
  assert.equal(result.ingredients[1].quantity, 100);
  assert.equal(result.ingredients[1].requirementCoveredByExpiringStock, false);
});

test('E47 ignora vencidos, fechas inválidas, lotes archivados y preparación incompatible', () => {
  const recipe = {id:'r2',name:'Huevo cocido',ingredients:[{name:'Huevo',quantity:2,unit:'unidad',preparation_state:'cocido'}]};
  const rows = [
    {name:'Huevo',quantity:4,unit:'unidad',expires_on:'2026-10-20',preparation_state:'cocido'},
    {name:'Huevo',quantity:4,unit:'unidad',expires_on:'no-es-fecha',preparation_state:'cocido'},
    {name:'Huevo',quantity:4,unit:'unidad',expires_on:'2026-10-24',preparation_state:'cocido',is_archived:true},
    {name:'Huevo',quantity:4,unit:'unidad',expires_on:'2026-10-24',preparation_state:'crudo'}
  ];
  const result = api.analyzeRecipeExpiring(recipe, rows, pantry, today, 7, assistant);
  assert.equal(result.hasExpiringIngredients, false);
  assert.deepEqual(Array.from(result.ingredients), []);
});

test('E47 no afirma coincidencias para cantidades desconocidas y valida horizontes permitidos', () => {
  const recipe = {id:'r3',name:'Receta incompleta',ingredients:[{name:'Leche',quantity:null,unit:'ml'}]};
  const rows = [{name:'Leche',quantity:1,unit:'l',expires_on:'2026-10-25'}];
  assert.equal(api.analyzeRecipeExpiring(recipe, rows, pantry, today, 7, assistant).hasExpiringIngredients, false);
  assert.throws(() => api.analyzeRecipeExpiring(recipe, rows, pantry, today, 30, assistant), /plazo/i);
});

test('E47 no cuenta dos veces un lote compartido entre requisitos de marca y sin marca', () => {
  const recipe = {id:'r4',name:'Harinas',ingredients:[
    {name:'Harina',brand:'Marca A',quantity:70,unit:'g'},
    {name:'Harina',quantity:70,unit:'g'}
  ]};
  const rows = [{name:'Harina',brand:'Marca A',quantity:100,unit:'g',expires_on:'2026-10-25'}];
  const result = api.analyzeRecipeExpiring(recipe, rows, pantry, today, 7, assistant);
  assert.equal(result.ingredients.length, 2);
  assert.equal(result.ingredients.reduce((sum,item) => sum + item.quantity, 0), 100);
  assert.equal(result.ingredients[0].quantity, 70);
  assert.equal(result.ingredients[1].quantity, 30);
});

test('E47 respeta los días elegidos, incluidos hoy y el último día del plazo', () => {
  const recipe = {id:'r5',name:'Yogur',ingredients:[{name:'Yogur',quantity:100,unit:'g'}]};
  const rows = [{name:'Yogur',quantity:150,unit:'g',expires_on:'2026-10-25'}];
  assert.equal(api.analyzeRecipeExpiring(recipe, rows, pantry, today, 3, assistant).hasExpiringIngredients, true);
  assert.equal(api.analyzeRecipeExpiring(recipe, rows, pantry, today, 3, assistant).cutoff, '2026-10-25');
  const laterRows = [{name:'Yogur',quantity:150,unit:'g',expires_on:'2026-10-29'}];
  assert.equal(api.analyzeRecipeExpiring(recipe, laterRows, pantry, today, 3, assistant).hasExpiringIngredients, false);
  assert.equal(api.analyzeRecipeExpiring(recipe, laterRows, pantry, today, 7, assistant).hasExpiringIngredients, true);
});
