'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(ROOT, 'js/93-nutrition-library-hub-e79.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/153-nutrition-library-hub-e79.css'), 'utf8');
function loadApi() {
  const window = {};
  const document = { readyState: 'loading', addEventListener() {}, getElementById() { return null; } };
  vm.runInNewContext(source, { window, document, Number, String, Array, Object, Set, Map, Math, Date, RegExp, Promise });
  return window.AgendaNutritionLibraryE79;
}
const api = loadApi();
const food = (overrides = {}) => ({
  userFoodId: 'food-1', name: 'Harina integral', brand: 'Molino Norte', calories: 340, protein: 12,
  carbs: 70, fat: 2, fiber: 8, nutritionQualityStatus: 'user_verified', nutritionMissing: [],
  preparationState: 'unspecified', unit: 'g', ...overrides
});

test('E79 adds one launcher and isolated assets inside the Alimentación area', () => {
  assert.match(html, /nutritionOpenLibraryE79Btn/);
  assert.match(html, /153-nutrition-library-hub-e79\.css\?v=e79/);
  assert.match(html, /93-nutrition-library-hub-e79\.js\?v=e82/);
  assert.match(html, /156-nutrition-duplicate-review-e82\.css\?v=e82/);
  assert.equal((html.match(/nutritionOpenLibraryE79Btn/g) || []).length, 1);
  assert.equal((html.match(/93-nutrition-library-hub-e79\.js/g) || []).length, 1);
  assert.match(html, /<section class="nutrition-panel[^"]*"[^>]*id="nutritionPanel"/);
  assert.doesNotMatch(css, /(^|\n)body\s*\{/);
});

test('quality state distinguishes verified, incomplete, source-only, manual and fiber-only records', () => {
  assert.equal(api.qualityState(food()).key, 'verified');
  assert.equal(api.qualityState(food({ nutritionQualityStatus: 'incomplete', nutritionMissing: ['proteínas'] })).key, 'incomplete');
  assert.equal(api.qualityState(food({ nutritionQualityStatus: 'source_complete' })).key, 'source');
  assert.equal(api.qualityState(food({ nutritionQualityStatus: 'manual_unverified' })).key, 'manual');
  assert.equal(api.qualityState(food({ nutritionQualityStatus: 'incomplete', nutritionMissing: ['fibra'] })).key, 'optional');
});

test('duplicate detection surfaces exact and high-confidence name matches without merging records', () => {
  const a = food({ userFoodId: 'a' });
  const b = food({ userFoodId: 'b' });
  const before = JSON.stringify([a, b]);
  const pairs = api.detectDuplicatePairs([a, b]);
  assert.equal(pairs.length, 1);
  assert.equal(pairs[0].kind, 'exact');
  assert.equal(JSON.stringify([a, b]), before);
});

test('brand, preparation and unit variants are not presented as duplicates', () => {
  const a = food({ userFoodId: 'a' });
  const b = food({ userFoodId: 'b', brand: 'Marca Sur' });
  const c = food({ userFoodId: 'c', preparationState: 'cooked' });
  const d = food({ userFoodId: 'd', unit: 'ml' });
  assert.equal(api.detectDuplicatePairs([a, b, c, d]).length, 0);
});

test('related recipes are linked by matching ingredient name, without changing recipe data', () => {
  const recipe = { id: 'r1', name: 'Panqueques', ingredients: [{ name: 'Avena', quantity: 50 }] };
  const before = JSON.stringify(recipe);
  assert.equal(api.relatedRecipes(food({ name: 'Avena' }), [recipe]).length, 1);
  assert.equal(api.relatedRecipes(food({ name: 'Arroz' }), [recipe]).length, 0);
  assert.equal(JSON.stringify(recipe), before);
});

test('summary counts library records, review states and recipe instructions', () => {
  const foods = [food(), food({ userFoodId: 'f2', name: 'Yogur', nutritionQualityStatus: 'source_complete' }), food({ userFoodId: 'f3', name: 'Arroz', nutritionQualityStatus: 'incomplete', nutritionMissing: ['proteínas'] })];
  const recipes = [{ name: 'Con pasos', instructions: ['Mezclar'], ingredients: [] }, { name: 'Sin pasos', instructions: [], ingredients: [] }];
  const result = api.analyzeLibrary(foods, recipes);
  assert.equal(result.foodCount, 3);
  assert.equal(result.recipeCount, 2);
  assert.equal(result.verifiedCount, 1);
  assert.equal(result.reviewCount, 2);
  assert.equal(result.incompleteCount, 1);
  assert.equal(result.recipesWithSteps, 1);
});

test('search and category filters return only matching food or recipe entries', () => {
  const foods = [food(), food({ userFoodId: 'f2', name: 'Yogur natural', nutritionQualityStatus: 'source_complete' })];
  const recipes = [{ id: 'r1', name: 'Panqueques de avena', ingredients: [{ name: 'Avena' }], instructions: ['Mezclar'] }];
  assert.equal(api.filterLibrary(foods, recipes, 'yogur', 'all').length, 1);
  assert.equal(api.filterLibrary(foods, recipes, 'panqueques', 'all')[0].kind, 'recipe');
  assert.equal(api.filterLibrary(foods, recipes, '', 'foods').length, 2);
  assert.equal(api.filterLibrary(foods, recipes, '', 'recipes').length, 1);
  assert.equal(api.filterLibrary(foods, recipes, '', 'review').length, 1);
});
