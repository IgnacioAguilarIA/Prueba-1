'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(ROOT, 'js/88-nutrition-food-entry-simplification-e67.js'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/144-nutrition-food-entry-simplification-e67.css'), 'utf8');

test('E67 loads as an isolated layer after the existing food catalog and E66 modules', () => {
  assert.match(html, /144-nutrition-food-entry-simplification-e67\.css\?v=e67/);
  assert.match(html, /88-nutrition-food-entry-simplification-e67\.js\?v=e67/);
  assert.ok(html.indexOf('87-nutrition-consumption-presentation-e66.js') < html.indexOf('88-nutrition-food-entry-simplification-e67.js'));
  assert.match(js, /agenda:nutrition-selected-food-changed/);
  assert.match(js, /agenda:nutrition-food-added/);
});

test('The original catalog IDs and action hooks remain unchanged for existing modules', () => {
  for (const id of ['nutritionFoodSearch', 'nutritionFoodCatalogFind', 'nutritionFoodQuickAccess', 'nutritionCreateCustomFoodBtn', 'nutritionManageCustomFoodsBtn', 'nutritionFoodQuantity', 'nutritionFoodPreparationState', 'nutritionFoodSave', 'nutritionFoodFavoriteToggle', 'nutritionFoodApply']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(js, /body\.appendChild\(node\)/);
  assert.match(js, /body\.appendChild\(save\)/);
  assert.match(js, /body\.appendChild\(favorite\)/);
});

test('Search guidance reuses existing autocomplete and preserves full-catalog search fallback', () => {
  assert.match(html, /id="nutritionFoodAutocomplete"/);
  assert.match(html, /id="nutritionFoodCatalogFind"/);
  assert.match(js, /Ver todos los resultados/);
  assert.match(js, /Escribí al menos 2 letras/);
  assert.match(js, /aria-activedescendant/);
  assert.match(js, /stopImmediatePropagation\(\)/);
});

test('Advanced choices and preparation details are progressively disclosed, not removed', () => {
  assert.match(js, /Usar recientes o favoritos/);
  assert.match(js, /Crear o administrar alimentos/);
  assert.match(js, /Opciones adicionales \(opcional\)/);
  assert.match(js, /nutrition-food-preparation-field/);
  assert.match(js, /e67-food-quantity-note/);
});

test('The primary add action remains visible and optional save/favorite actions remain accessible', () => {
  assert.match(js, /Guardar o marcar como favorito/);
  assert.match(css, /nutrition-food-catalog-actions \.nutrition-food-apply/);
  assert.match(css, /e67-food-saved-actions-body/);
  assert.match(css, /:focus-visible/);
});

test('Responsive, reduced-motion and forced-colors styles stay scoped to Nutrition', () => {
  assert.match(css, /#nutritionOverlay/);
  assert.match(css, /@media \(max-width: 600px\)/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
});

test('E67 does not add persistence, database calls or dependencies on Training modules', () => {
  assert.doesNotMatch(js, /ensureSupabase|\.from\(|localStorage|AgendaTraining|training/i);
  assert.doesNotMatch(js, /fetch\s*\(/);
});
