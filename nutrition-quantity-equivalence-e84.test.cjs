'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('E84 loads after E83 and keeps the quantity fix in an isolated stylesheet and module', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('157-nutrition-meal-entry-assistant-e83.css') < html.indexOf('158-nutrition-quantity-equivalence-e84.css'));
  assert.ok(html.indexOf('96-nutrition-meal-entry-assistant-e83.js') < html.indexOf('97-nutrition-quantity-equivalence-e84.js'));
  assert.equal((html.match(/158-nutrition-quantity-equivalence-e84\.css/g) || []).length, 1);
  assert.equal((html.match(/97-nutrition-quantity-equivalence-e84\.js/g) || []).length, 1);
});

test('Catalog grams input receives a full row and readable dimensions on mobile', () => {
  const css = read('css/158-nutrition-quantity-equivalence-e84.css');
  assert.match(css, /\.nutrition-food-catalog-qty\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)\s*!important/);
  assert.match(css, /#nutritionFoodQuantity\s*\{[\s\S]*?min-height:\s*56px/);
  assert.match(css, /#nutritionFoodQuantity\s*\{[\s\S]*?font-size:\s*1\.2rem/);
  assert.match(css, /\.nutrition-food-quantity-wrap\s*\{[\s\S]*?grid-template-columns:\s*minmax\(112px,\s*1fr\)/);
});

test('Builder quantity input is enlarged and uses a mobile-first row layout', () => {
  const css = read('css/158-nutrition-quantity-equivalence-e84.css');
  assert.match(css, /\.nutrition-meal-builder-item\s*\{[\s\S]*?minmax\(118px,\s*\.42fr\)/);
  assert.match(css, /\.nutrition-meal-builder-qty\s*\{[\s\S]*?min-height:\s*52px/);
  assert.match(css, /\.nutrition-meal-builder-qty\s*\{[\s\S]*?font-size:\s*1\.12rem/);
  assert.match(css, /@media\s*\(max-width:\s*620px\)[\s\S]*?\.nutrition-meal-builder-item-main\s*\{[\s\S]*?grid-column:\s*1\s*!important/);
  assert.match(css, /\.nutrition-meal-builder-item-qty\s*\{[\s\S]*?grid-column:\s*1\s*!important/);
  assert.match(css, /@media\s*\(max-width:\s*420px\)[\s\S]*?\.nutrition-food-quantity-wrap\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  assert.match(css, /@media\s*\(max-width:\s*420px\)[\s\S]*?\.nutrition-food-quantity-wrap\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0,\s*1fr\)/);
});

test('Custom-food equivalences remain existing fields inside the same form', () => {
  const js = read('js/97-nutrition-quantity-equivalence-e84.js');
  for (const id of ['nutritionCustomFoodDensity', 'nutritionCustomFoodUnitWeight', 'nutritionCustomFoodPortionWeight']) {
    assert.ok(js.includes(id));
  }
  assert.match(js, /field\.appendChild\(help\)/);
  assert.match(js, /body\.appendChild\(field\)/);
  assert.match(js, /details\.open\s*=\s*fields\.some/);
  assert.doesNotMatch(js, /localStorage|sessionStorage|fetch\s*\(|\.from\s*\(|\.rpc\s*\(/);
});

test('Recipe ingredient search explains local-first lookup and recipe amounts are readable', () => {
  const js = read('js/97-nutrition-quantity-equivalence-e84.js');
  const css = read('css/158-nutrition-quantity-equivalence-e84.css');
  assert.match(js, /La búsqueda prioriza tus alimentos de Mis alimentos/);
  assert.match(css, /\.nutrition-recipe-editor-quantity input\s*\{[\s\S]*?min-height:\s*50px/);
  assert.match(css, /\.nutrition-recipe-editor-quantity input\s*\{[\s\S]*?font-size:\s*1\.05rem/);
});

test('E84 remains scoped to nutrition and does not replace persistence or training code', () => {
  const css = read('css/158-nutrition-quantity-equivalence-e84.css');
  const js = read('js/97-nutrition-quantity-equivalence-e84.js');
  const changedScope = [
    'js/03-inline-script-03.js', 'js/47-nutrition-food-catalog.js',
    'js/49-nutrition-persistence.js', 'js/52-nutrition-meal-builder.js',
    'js/07-v31-training-persistence.js'
  ];
  for (const file of changedScope) assert.ok(fs.existsSync(path.join(root, file)), `${file} remains present`);
  assert.doesNotMatch(js, /openNutritionModal\s*=|saveMeal\s*=|AgendaTraining|localStorage|fetch\s*\(/i);
  assert.doesNotMatch(css, /(^|\n)\s*(?:body|html|\.workout)[^{]*\{/i);
});

test('Unit choices require explicit positive equivalences and use the established conversions', () => {
  const catalog = read('js/47-nutrition-food-catalog.js');
  const persistence = read('js/49-nutrition-persistence.js');
  assert.match(catalog, /if\(Number\(food\?\.densityGPerMl\)>0\)options\.push\(\['ml'/);
  assert.match(catalog, /if\(Number\(food\?\.gramsPerUnit\)>0\)options\.push\(\['unit'/);
  assert.match(catalog, /if\(Number\(food\?\.gramsPerPortion\)>0\)options\.push\(\['portion'/);
  assert.match(persistence, /if\(unit==='ml'\)return density===null\?null:amount\*density/);
  assert.match(persistence, /if\(unit==='unit'\)return gramsPerUnit===null\?null:amount\*gramsPerUnit/);
  assert.match(persistence, /if\(unit==='portion'\)return gramsPerPortion===null\?null:amount\*gramsPerPortion/);
});

test('E84 mobile quantity controls stack on a full-width numeric field without reducing touch targets', () => {
  const css = read('css/158-nutrition-quantity-equivalence-e84.css');
  assert.match(css, /@media\s*\(max-width:\s*420px\)[\s\S]*?#nutritionFoodQuantity\s*\{[\s\S]*?min-height:\s*62px/);
  assert.match(css, /@media\s*\(max-width:\s*420px\)[\s\S]*?#nutritionFoodQuantity\s*\{[\s\S]*?font-size:\s*1\.3rem/);
  assert.match(css, /@media\s*\(max-width:\s*620px\)[\s\S]*?\.nutrition-meal-builder-qty\s*\{[\s\S]*?min-height:\s*62px/);
});
