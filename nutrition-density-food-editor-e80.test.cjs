'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(ROOT, 'js/94-nutrition-density-food-editor-e80.js'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/154-nutrition-density-food-editor-e80.css'), 'utf8');
const baseForm = fs.readFileSync(path.join(ROOT, 'js/58-nutrition-advanced.js'), 'utf8');

test('E80 loads as an isolated additive layer after E79', () => {
  assert.match(html, /154-nutrition-density-food-editor-e80\.css\?v=e80/);
  assert.match(html, /94-nutrition-density-food-editor-e80\.js\?v=e80/);
  assert.ok(html.indexOf('153-nutrition-library-hub-e79.css') < html.indexOf('154-nutrition-density-food-editor-e80.css'));
  assert.ok(html.indexOf('93-nutrition-library-hub-e79.js') < html.indexOf('94-nutrition-density-food-editor-e80.js'));
});

test('E80 only rearranges existing DOM nodes and does not introduce persistence calls', () => {
  assert.match(js, /appendChild\(field\)/);
  assert.match(js, /appendChild\(ingredientsField\)/);
  assert.doesNotMatch(js, /saveUserFood|deleteUserFood|AgendaNutritionData|fetch\s*\(/);
  assert.match(baseForm, /nutritionCustomFoodCalories/);
  assert.match(baseForm, /saveUserFood\(food\)/);
});

test('E80 compaction CSS is scoped to the nutrition library and advanced editor', () => {
  assert.match(css, /\.e79-library-dialog/);
  assert.match(css, /#nutritionAdvancedModal/);
  assert.doesNotMatch(css, /(^|\n)body\s*\{/);
  assert.match(css, /min-height:\s*42px/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
});

test('core data fields remain part of the original editor contract', () => {
  for (const id of ['nutritionCustomFoodCalories','nutritionCustomFoodProtein','nutritionCustomFoodCarbs','nutritionCustomFoodFat','nutritionCustomFoodFiber']) {
    assert.ok(baseForm.includes(id), `missing original field ${id}`);
  }
  for (const id of ['nutritionCustomFoodServing','nutritionCustomFoodPrep','nutritionCustomFoodDensity','nutritionCustomFoodUnitWeight','nutritionCustomFoodPortionWeight','nutritionCustomFoodIngredients']) {
    assert.ok(js.includes(id), `optional field ${id} is not handled by E80`);
  }
});
