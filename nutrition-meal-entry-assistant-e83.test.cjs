'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const catalog = fs.readFileSync(path.join(ROOT, 'js/47-nutrition-food-catalog.js'), 'utf8');
const builder = fs.readFileSync(path.join(ROOT, 'js/52-nutrition-meal-builder.js'), 'utf8');
const assistant = fs.readFileSync(path.join(ROOT, 'js/96-nutrition-meal-entry-assistant-e83.js'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/157-nutrition-meal-entry-assistant-e83.css'), 'utf8');
const protectedManifest = fs.readFileSync(path.join(ROOT, 'E82-PROTEGIDOS.sha256'), 'utf8');

test('E83 loads after the existing food catalog, builder and E82 layers', () => {
  assert.match(html, /157-nutrition-meal-entry-assistant-e83\.css\?v=e83/);
  assert.match(html, /96-nutrition-meal-entry-assistant-e83\.js\?v=e83/);
  assert.ok(html.indexOf('95-nutrition-label-portion-converter-e81.js') < html.indexOf('96-nutrition-meal-entry-assistant-e83.js'));
  assert.match(html, /47-nutrition-food-catalog\.js(?:\"|')/);
  assert.match(html, /52-nutrition-meal-builder\.js\?v=e23/);
});

test('New meal opens the existing catalog directly and preserves draft-recovery behavior', () => {
  assert.match(assistant, /function openNewMealFlow\(meal\)/);
  assert.match(assistant, /if \(meal\) return/);
  assert.match(assistant, /recuperar borrador/i);
  assert.match(assistant, /ensureCatalogOpen\(\)/);
  assert.match(assistant, /focusSearch\(\)/);
});

test('After each successful add, E83 clears the visible selection without modifying the protected catalog module', () => {
  assert.match(assistant, /function clearSelectionAfterAddView\(\)/);
  assert.match(assistant, /selected\.hidden = true/);
  assert.match(assistant, /const actions = \$\('nutritionFoodCatalogActions'\)/);
  assert.match(assistant, /button\.disabled = true/);
  assert.match(assistant, /selectionClearedForNextSearch = true/);
  assert.match(assistant, /getPendingMealFoods\?\.\(\)\.length/);
  const catalogHash = crypto.createHash('sha256').update(catalog).digest('hex');
  const builderHash = crypto.createHash('sha256').update(builder).digest('hex');
  assert.match(protectedManifest, new RegExp(`${catalogHash}\\s+js/47-nutrition-food-catalog\\.js`));
  assert.match(protectedManifest, new RegExp(`${builderHash}\\s+js/52-nutrition-meal-builder\\.js`));
});

test('Add-food button is intercepted before the legacy toggle handler can close an open catalog', () => {
  assert.match(builder, /function openAddFood\(\)/);
  assert.match(builder, /toggle\.click\(\)/);
  assert.match(assistant, /function handleBuilderAddClick\(event\)/);
  assert.match(assistant, /\$\('nutritionMealBuilderAdd'\)\?\.addEventListener\('click', handleBuilderAddClick, true\)/);
  assert.match(assistant, /event\.stopImmediatePropagation\(\)/);
});

test('E83 explains the multi-ingredient draft flow and one final save action', () => {
  assert.match(assistant, /Agregá todos los ingredientes antes de guardar/);
  assert.match(assistant, /La comida se guarda una sola vez/);
  assert.match(assistant, /ingrediente\$\{count === 1 \? '' : 's'\}/);
});

test('Unit choices remain tied to verified conversions to grams', () => {
  assert.match(catalog, /function unitOptions\(food\)/);
  assert.match(catalog, /densityGPerMl\)>0\)options\.push\(\['ml'/);
  assert.match(catalog, /gramsPerUnit\)>0\)options\.push\(\['unit'/);
  assert.match(catalog, /gramsPerPortion\)>0\)options\.push\(\['portion'/);
  assert.match(assistant, /ml requiere densidad/);
  assert.match(assistant, /peso conocido/);
});

test('The assistant does not write to Supabase, local storage or alter training', () => {
  assert.doesNotMatch(assistant, /ensureSupabase|\.from\(|\.rpc\(|localStorage|AgendaTraining|fetch\s*\(/i);
  assert.doesNotMatch(css, /(^|\n)body\s*\{|(^|\n)\.workout[^\{]*\{/i);
});

test('The original meal save and structured persistence flow remains in place', () => {
  const core = fs.readFileSync(path.join(ROOT, 'js/03-inline-script-03.js'), 'utf8');
  assert.match(core, /saveSafety\.upsertMeal/);
  assert.match(core, /AgendaNutritionData\.persistMealItems/);
  assert.match(core, /nutritionMealSaveRequestId/);
  assert.match(builder, /getPendingMealFoods/);
});
