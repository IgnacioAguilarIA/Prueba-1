'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(ROOT, 'js/98-nutrition-recipe-library-integration-e85.js'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/159-nutrition-recipe-library-integration-e85.css'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function loadApi() {
  const window = {};
  const document = { readyState: 'loading', addEventListener() {}, getElementById() { return null; } };
  vm.runInNewContext(source, { window, document, String, Number, Array, Object, Set, Map, Math, Date, RegExp });
  return window.AgendaNutritionRecipeIntegrationE85;
}
const api = loadApi();

test('E85 loads one isolated stylesheet and script after E84', () => {
  assert.match(html, /159-nutrition-recipe-library-integration-e85\.css\?v=e85/);
  assert.match(html, /98-nutrition-recipe-library-integration-e85\.js\?v=e85/);
  assert.equal((html.match(/98-nutrition-recipe-library-integration-e85\.js/g) || []).length, 1);
  assert.equal((html.match(/159-nutrition-recipe-library-integration-e85\.css/g) || []).length, 1);
  assert.doesNotMatch(css, /(^|\n)body\s*\{/);
});

test('E85 identifies personal, local catalog and external sources distinctly', () => {
  assert.equal(api.classifySource('Mis alimentos · sin marca · 120 kcal'), 'mine');
  assert.equal(api.classifySource('Catálogo propio · 120 kcal'), 'catalog');
  assert.equal(api.classifySource('Open Food Facts · 120 kcal'), 'external');
});

test('E85 normalizes Spanish names for duplicate confirmation without collapsing different names', () => {
  assert.equal(api.sameIngredientName('Puré de papa', 'pure   de PAPA'), true);
  assert.equal(api.sameIngredientName('Arroz cocido', 'Arroz crudo'), false);
  assert.equal(api.sameIngredientName('', 'Arroz'), false);
});

test('E85 displays food quality without claiming unverified foods are verified', () => {
  assert.equal(api.qualityLabel({ nutritionQualityStatus: 'user_verified', nutritionMissing: [] }), 'Verificado');
  assert.equal(api.qualityLabel({ nutritionQualityStatus: 'incomplete', nutritionMissing: ['proteínas'] }), 'Datos por revisar');
  assert.equal(api.qualityLabel({ nutritionQualityStatus: 'incomplete', nutritionMissing: ['fibra'] }), 'Fibra no informada');
  assert.equal(api.qualityLabel({ nutritionQualityStatus: 'source_complete', nutritionMissing: [] }), 'Fuente sin revisar');
  assert.equal(api.qualityLabel({ nutritionQualityStatus: 'manual_unverified', nutritionMissing: [] }), 'Carga manual');
  assert.equal(api.qualityLabel({}), 'Origen sin verificar');
});

test('E85 recipe integration reuses account-scoped reads and the existing history API only', () => {
  assert.match(source, /provider\.loadUserFoods\(\)/);
  assert.match(source, /activeUserId\(\) !== uid/);
  assert.match(source, /AgendaNutritionFoodQualityHistoryE58/);
  assert.match(source, /expectedUserId: uid/);
  assert.doesNotMatch(source, /\.from\(['"]user_foods['"]\)\.(insert|update|upsert|delete)/);
  assert.doesNotMatch(source, /saveUserFood\s*\(/);
});

test('E85 requires an explicit second click before intentionally adding an existing ingredient again', () => {
  assert.match(source, /e85DuplicateArmed/);
  assert.match(source, /volvé a tocar el resultado/);
  assert.match(source, /stopImmediatePropagation\(\)/);
});
