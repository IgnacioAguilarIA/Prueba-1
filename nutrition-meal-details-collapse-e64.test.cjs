'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

test('E64 loads after the existing nutrition presentation layers and is scoped to meal details', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const e63 = html.indexOf('./css/140-nutrition-dashboard-e63.css');
  const e64 = html.indexOf('./css/141-nutrition-meal-details-collapse-e64.css');
  assert.ok(e63 >= 0 && e64 > e63, 'E64 must load after E63');
  assert.equal((html.match(/141-nutrition-meal-details-collapse-e64\.css/g) || []).length, 1);

  const css = fs.readFileSync(path.join(root, 'css/141-nutrition-meal-details-collapse-e64.css'), 'utf8');
  assert.match(css, /#nutritionPanel #mealList \.e15-meal-details:not\(\[open\]\)\s*>\s*\.e15-meal-details-body\s*\{\s*display:\s*none;/);
  assert.match(css, /#nutritionPanel #mealList \.e15-meal-details\[open\]\s*>\s*\.e15-meal-details-body\s*\{\s*display:\s*grid;/);
  assert.doesNotMatch(css, /(^|})\s*(?:body|html|\.meal-card|button)\s*\{/m, 'must not affect other app sections');
});

test('E64 changes only the visibility of the details body, not its content or card controls', () => {
  const css = fs.readFileSync(path.join(root, 'css/141-nutrition-meal-details-collapse-e64.css'), 'utf8');
  assert.equal((css.match(/^\s*display:\s*none;/gm) || []).length, 1);
  assert.equal((css.match(/^\s*display:\s*grid;/gm) || []).length, 1);
  assert.doesNotMatch(css, /pointer-events|visibility|opacity|position:\s*absolute/);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const id of ['nutritionPanel', 'mealList', 'addMealBtn']) assert.ok(html.includes(`id="${id}"`));
});
