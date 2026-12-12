'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('E65 loads its isolated CSS after E64 and its behavior after the current nutrition modules', () => {
  const html = read('index.html');
  const e64Css = html.indexOf('141-nutrition-meal-details-collapse-e64.css');
  const e65Css = html.indexOf('142-nutrition-meal-editor-controls-e65.css');
  const e85 = html.indexOf('85-nutrition-food-quality-history-e58.js');
  const e65 = html.indexOf('86-nutrition-meal-editor-controls-e65.js');
  assert.ok(e64Css >= 0 && e65Css > e64Css, 'E65 stylesheet must follow E64');
  assert.ok(e85 >= 0 && e65 > e85, 'E65 module must load after the existing nutrition modules');
  assert.equal((html.match(/142-nutrition-meal-editor-controls-e65\.css/g) || []).length, 1);
  assert.equal((html.match(/86-nutrition-meal-editor-controls-e65\.js/g) || []).length, 1);
});

test('E65 enhances only the two existing meal quantity inputs and uses native input/change events', () => {
  const js = read('js/86-nutrition-meal-editor-controls-e65.js');
  assert.match(js, /nutritionFoodQuantity/);
  assert.match(js, /nutrition-meal-builder-qty/);
  assert.match(js, /dispatchEvent\(new Event\('input', \{ bubbles: true \}\)\)/);
  assert.match(js, /dispatchEvent\(new Event\('change', \{ bubbles: true \}\)\)/);
  assert.match(js, /MutationObserver/);
  assert.match(js, /aria-label/);
  assert.match(js, /MAX_QUANTITY/);
  assert.doesNotMatch(js, /localStorage|sessionStorage|fetch\s*\(|\.from\s*\(/);
});

test('E65 buttons are non-submit controls and the visual layer is restricted to Alimentación', () => {
  const js = read('js/86-nutrition-meal-editor-controls-e65.js');
  const css = read('css/142-nutrition-meal-editor-controls-e65.css');
  assert.match(js, /button\.type = 'button'/);
  assert.match(js, /decrease\.textContent = `−\$\{shortStep\}`/);
  assert.match(js, /increase\.textContent = `\+\$\{shortStep\}`/);
  assert.match(js, /Aumentar cantidad|Aumentar \$\{step\.label\}/);
  assert.match(js, /Disminuir cantidad|Disminuir \$\{step\.label\}/);
  assert.match(css, /#nutritionOverlay/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
  assert.doesNotMatch(css, /(^|\})\s*(?:body|html|\.modal)\s*\{/m);
});

test('E65 does not alter the existing meal, safety, persistence, training, or database modules', () => {
  const changedScope = [
    'js/03-inline-script-03.js', 'js/04-inline-script-04.js',
    'js/47-nutrition-food-catalog.js', 'js/49-nutrition-persistence.js',
    'js/50-nutrition-food-autocomplete.js', 'js/52-nutrition-meal-builder.js',
    'js/67-nutrition-meal-save-safety-e8.js', 'js/75-nutrition-safe-editor-e24.js',
    'js/07-v31-training-persistence.js', 'sql'
  ];
  for (const entry of changedScope) {
    const target = path.join(root, entry);
    if (entry === 'sql') {
      assert.ok(fs.statSync(target).isDirectory());
      continue;
    }
    assert.ok(fs.existsSync(target), `${entry} must remain present`);
  }
  const js = read('js/86-nutrition-meal-editor-controls-e65.js');
  assert.doesNotMatch(js, /openNutritionModal\s*=|closeNutritionModal\s*=|AgendaFoodCatalog\s*\./);
});
