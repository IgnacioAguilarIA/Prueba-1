'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function loadApi() {
  const window = {
    AgendaNutritionRecipeIntegrationE85: {
      qualityLabel(food) {
        const status = String(food?.nutrition_quality_status || 'legacy_unverified');
        if (status === 'user_verified' && !(food?.nutrition_missing_fields || []).length) return 'Verificado';
        if (status === 'incomplete' || (food?.nutrition_missing_fields || []).length) return 'Datos por revisar';
        if (status === 'source_complete') return 'Fuente sin revisar';
        if (status === 'manual_unverified') return 'Carga manual';
        return 'Origen sin verificar';
      }
    },
    AgendaNutritionData: {
      weightInGrams(food, quantity) {
        if (food?.unit === 'g') return Number(quantity);
        if (food?.unit === 'ml' && Number(food.density_g_per_ml) > 0) return Number(quantity) * Number(food.density_g_per_ml);
        if (Number(food?.quantity_in_grams) > 0) return Number(food.quantity_in_grams);
        return null;
      }
    },
    addEventListener() {},
    setTimeout,
    URL: { createObjectURL() { return 'blob:test'; }, revokeObjectURL() {} }
  };
  const document = { body: null, readyState: 'complete', getElementById() { return null; } };
  const context = { window, document, navigator: { onLine: true }, console, Blob, URL: window.URL, setTimeout, Promise, Intl, Number, String, Array, Object, JSON, Date };
  vm.runInNewContext(read('js/99-nutrition-recipe-quality-recovery-e86.js'), context, { filename: 'e86.js' });
  return window.AgendaNutritionRecipeQualityRecoveryE86;
}

const verifiedFood = {
  name: 'Avena casera', user_food_id: 'food-1', source: 'user_food',
  nutrition_quality_status: 'user_verified', nutrition_missing_fields: [],
  quantity: 100, unit: 'g', quantity_in_grams: 100, preparation_state: 'raw'
};
const incompleteFood = {
  name: 'Harina de ejemplo', catalog_id: 'catalog-2', source: 'open_food_facts',
  nutrition_quality_status: 'incomplete', nutrition_missing_fields: ['fiber'],
  quantity: 1, unit: 'portion', quantity_in_grams: null, preparation_state: 'unspecified'
};

test('E86 classifies a verified personal food without overclaiming source certification', () => {
  const api = loadApi();
  const row = api.assessIngredient(verifiedFood, 0);
  assert.equal(row.source, 'Mis alimentos');
  assert.equal(row.quality, 'Verificado');
  assert.equal(row.equivalenceKnown, true);
  assert.equal(row.grams, 100);
  assert.equal(row.userFoodId, 'food-1');
});

test('E86 identifies incomplete catalog data and missing portion equivalence', () => {
  const api = loadApi();
  const row = api.assessIngredient(incompleteFood, 1);
  assert.equal(row.source, 'Catálogo');
  assert.equal(row.quality, 'Datos por revisar');
  assert.deepEqual(Array.from(row.missing), ['fibra']);
  assert.equal(row.equivalenceKnown, false);
  assert.equal(row.needsReview, true);
});

test('E86 summarizes personal, verified, incomplete and equivalence-pending ingredients', () => {
  const api = loadApi();
  const summary = api.summarizeDraft({ ingredients: [verifiedFood, incompleteFood] });
  assert.equal(summary.ingredientCount, 2);
  assert.equal(summary.personalCount, 1);
  assert.equal(summary.verifiedCount, 1);
  assert.equal(summary.reviewCount, 1);
  assert.equal(summary.missingNutritionCount, 1);
  assert.equal(summary.missingEquivalenceCount, 1);
});

test('E86 recognizes recipe save failures but not advisory validation states', () => {
  const api = loadApi();
  assert.equal(api.isRecipeSaveFailure('No se pudo guardar la receta. Comprobá la conexión.'), true);
  assert.equal(api.isRecipeSaveFailure('No se puede guardar todavía: falta un ingrediente.'), false);
  assert.equal(api.isRecipeSaveFailure('Receta guardada correctamente.'), false);
});

test('E86 recognizes ingredient search failures without treating empty results as errors', () => {
  const api = loadApi();
  assert.equal(api.isIngredientSearchFailure('No se pudo buscar el alimento. Comprobá la conexión.'), true);
  assert.equal(api.isIngredientSearchFailure('No se encontraron alimentos. Probá otro nombre.'), false);
});

test('E86 exports a stable local recovery envelope without claiming a remote save', () => {
  const api = loadApi();
  const payload = api.createDraftExport({ name: 'Receta de prueba', ingredients: [verifiedFood] }, '2026-12-10T12:00:00.000Z');
  assert.equal(payload.format, 'agenda-fich-recipe-draft');
  assert.equal(payload.version, 1);
  assert.equal(payload.exportedAt, '2026-12-10T12:00:00.000Z');
  assert.match(payload.purpose, /No confirma que la receta se haya guardado/);
  assert.equal(payload.recipe.name, 'Receta de prueba');
});

test('E86 loads after E85 and scopes its stylesheet to the nutrition recipe editor', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('98-nutrition-recipe-library-integration-e85.js') < html.indexOf('99-nutrition-recipe-quality-recovery-e86.js'));
  assert.ok(html.indexOf('159-nutrition-recipe-library-integration-e85.css') < html.indexOf('160-nutrition-recipe-quality-recovery-e86.css'));
  const css = read('css/160-nutrition-recipe-quality-recovery-e86.css');
  assert.match(css, /#nutritionAdvancedModal/);
  assert.match(css, /body:not\(\.light\) #nutritionAdvancedModal \.e53-recipe-quality/);
  assert.doesNotMatch(css, /(^|\n)\s*(#workoutPanel|\.workout-panel|#calendarPanel)\s*\{/i);
});
