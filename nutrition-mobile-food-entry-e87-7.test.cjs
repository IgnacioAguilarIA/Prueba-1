'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const html = read('index.html');
const css = read('css/164-nutrition-mobile-food-entry-e87-7.css');
const previousCss = read('css/163-nutrition-dashboard-redesign-e87-6.css');
const barcodeJs = read('js/64-nutrition-barcode-scanner.js');

test('E87.7: la capa móvil se carga después de E87.6 y solo añade CSS', () => {
  const link = '<link href="./css/164-nutrition-mobile-food-entry-e87-7.css?v=e87.7" rel="stylesheet"/>';
  assert.equal(html.split(link).length - 1, 1);
  assert.ok(html.indexOf(link) > html.indexOf('163-nutrition-dashboard-redesign-e87-6.css?v=e87.6'));
  assert.match(css, /@media \(max-width: 600px\)/);
  assert.equal(fs.existsSync(path.join(ROOT, 'js/101-nutrition-mobile-food-entry-e87-7.js')), false);
});

test('E87.7: la versión móvil reduce el ruido visual sin eliminar controles ni instrucciones accesibles', () => {
  for (const selector of [
    '.nutrition-food-catalog-intro', '.e67-food-steps', '.e67-food-search-hint',
    '.nutrition-barcode-head > div', '.e67-food-disclosure-copy small'
  ]) assert.ok(css.includes(selector), `Falta el tratamiento móvil de ${selector}`);
  for (const id of ['nutritionFoodSearch', 'nutritionFoodCatalogFind', 'nutritionFoodQuickAccess', 'nutritionCreateCustomFoodBtn', 'nutritionManageCustomFoodsBtn', 'nutritionFoodApply']) {
    assert.match(html, new RegExp(`id="${id}"`), `No se encontró ${id}`);
  }
  for (const id of ['nutritionBarcodeToggle', 'nutritionBarcodePanel']) assert.ok(barcodeJs.includes(`id=\"${id}\"`), `No se encontró ${id} en el módulo del lector`);
  assert.match(css, /clip:\s*rect\(0, 0, 0, 0\)/);
  assert.match(css, /font-size:\s*16px/);
  assert.match(css, /min-height:\s*48px/);
});

test('E87.7: las nuevas reglas se limitan al modal de Alimentación', () => {
  const uncommented = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = [...uncommented.matchAll(/^[ \t]*([^@{}\s][^{}\n]*)[ \t]*\{/gm)].map(match => match[1].trim());
  for (const selector of selectors) assert.ok(selector.includes('#nutritionOverlay'), `Selector fuera de Alimentación: ${selector}`);
});

test('E87.7: escritorio conserva la capa visual anterior y las preferencias de E87.6', () => {
  assert.match(previousCss, /#nutritionPanel/);
  assert.match(css, /@media \(max-width: 600px\)/);
  assert.doesNotMatch(css, /@media \(min-width:/);
  assert.doesNotMatch(css, /localStorage|fetch\s*\(|\.from\s*\(/);
});
