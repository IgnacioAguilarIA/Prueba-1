'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('E66 loads after E65 and adds exactly one isolated presentation module', () => {
  const html = read('index.html');
  const e65Css = html.indexOf('142-nutrition-meal-editor-controls-e65.css');
  const e66Css = html.indexOf('143-nutrition-consumption-summary-e66.css');
  const e65Js = html.indexOf('86-nutrition-meal-editor-controls-e65.js');
  const e66Js = html.indexOf('87-nutrition-consumption-presentation-e66.js');
  assert.ok(e65Css >= 0 && e66Css > e65Css, 'E66 stylesheet must follow E65');
  assert.ok(e65Js >= 0 && e66Js > e65Js, 'E66 module must follow E65');
  assert.equal((html.match(/143-nutrition-consumption-summary-e66\.css/g) || []).length, 1);
  assert.equal((html.match(/87-nutrition-consumption-presentation-e66\.js/g) || []).length, 1);
  assert.ok(fs.existsSync(path.join(root, 'css/143-nutrition-consumption-summary-e66.css')));
  assert.ok(fs.existsSync(path.join(root, 'js/87-nutrition-consumption-presentation-e66.js')));
});

test('E66 consumes only the existing summary event and already-rendered meal states', () => {
  const js = read('js/87-nutrition-consumption-presentation-e66.js');
  assert.match(js, /agenda:nutrition-consumed-summary-updated/);
  assert.match(js, /agenda:nutrition-meal-item-consumption-changed/);
  assert.match(js, /nutrition-consumption-item/);
  assert.match(js, /is-consumed/);
  assert.match(js, /aria-valuetext/);
  assert.match(js, /Comparación incompleta/);
  assert.match(js, /Sin cantidad planificada/);
  assert.doesNotMatch(js, /localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest|\.from\s*\(|AgendaNutritionData/);
});

test('E66 styles remain inside Alimentación and support accessibility preferences', () => {
  const css = read('css/143-nutrition-consumption-summary-e66.css');
  assert.match(css, /#nutritionPanel/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
  assert.doesNotMatch(css, /#workoutPanel|\.workout-panel|#trainingPanel/);
  assert.doesNotMatch(css, /(^|})\s*(?:html|main|\.workout-panel|#trainingPanel)\s*\{/m);
});

test('E66 preserves the existing calculation, consumption, persistence and training modules', () => {
  for (const file of [
    'js/03-inline-script-03.js', 'js/04-inline-script-04.js',
    'js/07-v31-training-persistence.js', 'js/47-nutrition-food-catalog.js',
    'js/49-nutrition-persistence.js', 'js/54-nutrition-consumption.js',
    'js/55-nutrition-live-summary.js', 'js/75-nutrition-safe-editor-e24.js',
    'js/86-nutrition-meal-editor-controls-e65.js'
  ]) assert.ok(fs.existsSync(path.join(root, file)), `missing protected module ${file}`);
  const html = read('index.html');
  for (const id of [
    'nutritionPanel', 'nutritionDaySummary', 'nutritionSummaryCaloriesPlanned',
    'nutritionSummaryCalories', 'nutritionGoals', 'mealList'
  ]) assert.ok(html.includes(`id="${id}"`), `existing host ID changed: ${id}`);
});
