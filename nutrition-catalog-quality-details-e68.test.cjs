'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const html = read('index.html');
const catalogSource = read('js/47-nutrition-food-catalog.js');
const adapterSource = read('js/48-openfoodfacts-adapter.js');
const advancedSource = read('js/58-nutrition-advanced.js');
const detailSource = read('js/89-nutrition-catalog-quality-details-e68.js');
const css = read('css/145-nutrition-catalog-quality-details-e68.css');

function catalogApi() {
  let ready;
  const document = {
    readyState: 'loading',
    addEventListener(name, callback) { if (name === 'DOMContentLoaded') ready = callback; },
    getElementById() { return null; },
    createElement() { return { set textContent(value) { this._text = value; }, get innerHTML() { return String(this._text ?? ''); } }; },
    dispatchEvent() { return true; }
  };
  const window = {};
  vm.runInNewContext(catalogSource, {
    window, document, URL, Intl, Date, Math, Number, String, Boolean, Array, Object,
    Set, Map, RegExp, JSON, CustomEvent: function CustomEvent() {}, console
  });
  assert.equal(typeof ready, 'function');
  ready();
  return window.AgendaFoodCatalog;
}

const catalog = catalogApi();

test('E68 se carga después de E67 y conserva un solo punto de entrada por archivo', () => {
  assert.match(html, /145-nutrition-catalog-quality-details-e68\.css\?v=e68/);
  assert.match(html, /89-nutrition-catalog-quality-details-e68\.js\?v=e68/);
  assert.ok(html.indexOf('144-nutrition-food-entry-simplification-e67.css') < html.indexOf('145-nutrition-catalog-quality-details-e68.css'));
  assert.ok(html.indexOf('88-nutrition-food-entry-simplification-e67.js') < html.indexOf('89-nutrition-catalog-quality-details-e68.js'));
  assert.equal((html.match(/145-nutrition-catalog-quality-details-e68\.css/g) || []).length, 1);
  assert.equal((html.match(/89-nutrition-catalog-quality-details-e68\.js/g) || []).length, 1);
});

test('El catálogo normaliza tanto columnas snake_case como camelCase de calidad', () => {
  const food = catalog.normalize({
    id: 'food-1', name: 'Leche de prueba', calories_per_100g: 45,
    protein_per_100g: 3, carbs_per_100g: 4, fat_per_100g: 1,
    nutrition_quality_status: 'incomplete', nutrition_missing_fields: ['grasas']
  });
  assert.ok(food);
  assert.equal(food.nutritionQualityStatus, 'incomplete');
  assert.ok(food.nutritionMissing.includes('grasas'));
  assert.equal(catalog.metricIsMissing(food, 'fat'), true);
  assert.equal(catalog.metricIsMissing(food, 'protein'), false);
  assert.equal(catalog.qualityPresentation(food).key, 'incomplete');
});

test('Un estado incompleto sin lista concreta se mantiene explícitamente como dato desconocido', () => {
  const food = catalog.normalize({
    name: 'Producto antiguo', calories: 100, protein: 0, carbs: 20, fat: 2,
    nutritionQualityStatus: 'incomplete'
  });
  assert.ok(food.nutritionMissing.length > 0);
  assert.equal(catalog.metricIsMissing(food, 'calories'), true);
  assert.equal(catalog.metricIsMissing(food, 'fat'), true);
  assert.equal(catalog.qualityPresentation(food).key, 'incomplete');
});

test('Un cero numérico explícito y confirmado no se confunde con un campo ausente', () => {
  const food = catalog.normalize({
    name: 'Agua', calories: 0, protein: 0, carbs: 0, fat: 0,
    nutritionQualityStatus: 'user_verified', nutritionMissing: []
  });
  assert.equal(catalog.metricIsMissing(food, 'calories'), false);
  assert.equal(catalog.metricIsMissing(food, 'protein'), false);
  assert.equal(catalog.qualityPresentation(food).key, 'verified');
});

test('La tarjeta de selección no presenta totales falsos cuando hay nutrientes sin informar', () => {
  assert.match(catalogSource, /No disponible: faltan \$\{esc\(missingNutrition\.join\(', '\)\)\}/);
  assert.match(catalogSource, /apply\.disabled=!totals\?\.valid\|\|qty<=0\|\|missingCoreNutrition/);
  assert.match(catalogSource, /displayMetric\(selectedFood,'calories'\)/);
  assert.match(catalogSource, /const qualityStatus=onlyFiberMissing\?'fiber_optional'/);
});

test('La fibra faltante queda como dato opcional y no bloquea el uso de macros completos', () => {
  const food = catalog.normalize({
    id: 'food-fiber', name: 'Avena de prueba', calories: 380, protein: 13,
    carbs: 68, fat: 7, fiber: 0, nutritionQualityStatus: 'incomplete', nutritionMissing: ['fibra']
  });
  assert.equal(catalog.metricIsMissing(food, 'fiber'), true);
  for (const key of ['calories', 'protein', 'carbs', 'fat']) assert.equal(catalog.metricIsMissing(food, key), false);
  assert.equal(catalog.qualityPresentation(food).key, 'optional');
  assert.match(catalog.qualityPresentation(food).label, /Fibra no informada/);
  assert.match(catalogSource, /apply\.disabled=!totals\?\.valid\|\|qty<=0\|\|missingCoreNutrition/);
  assert.match(catalogSource, /save\.disabled=incompleteNutrition/);
});

test('El formulario de alimentos propios exige valores principales explícitos y permite corregir incompletos', () => {
  for (const id of ['nutritionCustomFoodCalories', 'nutritionCustomFoodProtein', 'nutritionCustomFoodCarbs', 'nutritionCustomFoodFat']) {
    const input = advancedSource.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`));
    assert.ok(input, `no se encontró ${id}`);
    assert.match(input[0], /required/);
    assert.doesNotMatch(input[0], /value="0"/);
    assert.match(input[0], /data-e68-macro=/);
  }
  assert.match(advancedSource, /input\.required=!missing/);
  assert.match(advancedSource, /dataset\.e68OriginallyMissing/);
  assert.match(advancedSource, /nutritionCustomFoodCategory/);
  assert.match(advancedSource, /nutritionCustomFoodIngredients/);
  assert.match(advancedSource, /nutritionMissing:remainingMissing/);
  const fiber = advancedSource.match(/<input[^>]*id="nutritionCustomFoodFiber"[^>]*>/);
  assert.ok(fiber, 'debe existir el campo opcional de fibra');
  assert.doesNotMatch(fiber[0], /required|value="0"/);
  assert.match(fiber[0], /data-e68-fiber/);
  assert.match(advancedSource, /inputsForMissing=\{\.\.\.macroInputs,fiber:\$\('nutritionCustomFoodFiber'\)\}/);
});

test('Los alimentos propios muestran calidad, datos ausentes y procedencia sin reinterpretar ceros', () => {
  assert.match(advancedSource, /function foodMetricMissing/);
  assert.match(advancedSource, /function foodQualityInfo/);
  assert.match(advancedSource, /e68-user-food-quality/);
  assert.match(advancedSource, /e68-user-food-missing/);
  assert.match(advancedSource, /Origen:/);
  assert.match(advancedSource, /foodMetricMissing\(food,key\)\?'—'/);
});

test('El ranking de Open Food Facts utiliza la calidad nutricional para desempatar resultados', () => {
  assert.match(adapterSource, /nutrition_missing_fields/);
  assert.match(adapterSource, /nutritionQualityStatus\|\|item\?\.nutrition_quality_status/);
  assert.match(adapterSource, /productQuality\(b\)-productQuality\(a\)/);
  const adapterWindow = {};
  vm.runInNewContext(adapterSource, {window:adapterWindow, URL, AbortController, setTimeout, clearTimeout, fetch:async()=>{throw new Error('No network in test')}, console});
  const off = adapterWindow.AgendaFoodCatalogOFF;
  const ranked = off.rankResults([
    {id:'no-list',name:'Avena',brand:'Marca',nutritionQualityStatus:'incomplete',nutritionMissing:[]},
    {id:'core-unknown',name:'Avena',brand:'Marca',nutritionQualityStatus:'incomplete',nutritionMissing:['proteínas']},
    {id:'fiber-unknown',name:'Avena',brand:'Marca',nutritionQualityStatus:'incomplete',nutritionMissing:['fibra']}
  ], 'avena');
  assert.equal(ranked[0].id, 'fiber-unknown', 'la fibra opcional no debe penalizar cobertura de macros principales');
  assert.equal(ranked[1].id, 'core-unknown');
  assert.equal(ranked[2].id, 'no-list', 'un estado incompleto sin lista concreta no debe considerarse nutricionalmente completo');
});

test('El plegado de la comida también oculta la vista previa sin borrar su contenido', () => {
  assert.match(detailSource, /preview\.hidden = !details\.open/);
  assert.match(detailSource, /aria-hidden/);
  assert.match(detailSource, /details\.addEventListener\('toggle', sync\)/);
  assert.match(detailSource, /agenda:nutrition-meals-loaded/);
  assert.match(css, /\.e15-meal-card-preview\[hidden\]\s*\{\s*display:\s*none !important/s);
});

test('E68 no agrega escrituras, llamadas de red ni dependencias de Entrenamiento', () => {
  assert.doesNotMatch(detailSource, /fetch\s*\(|ensureSupabase|\.from\(|localStorage|sessionStorage|AgendaTraining/i);
  assert.doesNotMatch(css, /(^|\n)body\s*\{/);
  assert.match(css, /#nutritionPanel/);
  assert.match(css, /#nutritionOverlay/);
  assert.match(css, /#nutritionAdvancedModal/);
  assert.match(css, /#nutritionCustomFoodForm \.nutrition-advanced-grid/);
  assert.match(css, /grid-template-columns: minmax\(0, 1fr\)/);
  assert.match(css, /#nutritionCustomFoodForm \.field > label/);
});
