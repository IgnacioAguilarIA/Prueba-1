'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

const read = name => fs.readFileSync(path.join(root, name), 'utf8');

test('E63 loads the dashboard-only visual layer once, after the existing nutrition styles', () => {
  const html = read('index.html');
  const previous = './css/139-nutrition-food-quality-history-pagination-e59.css?v=e59';
  const current = './css/140-nutrition-dashboard-e63.css?v=e63';
  assert.equal((html.match(/140-nutrition-dashboard-e63\.css/g) || []).length, 1);
  assert.ok(html.indexOf(previous) >= 0 && html.indexOf(previous) < html.indexOf(current));
  assert.ok(fs.existsSync(path.join(root, current.replace('./', '').split('?')[0])));
});

test('E63 changes presentation only: it adds no nutrition handlers, storage, network or database calls', () => {
  const css = read('css/140-nutrition-dashboard-e63.css');
  assert.match(css, /#nutritionPanel/);
  assert.doesNotMatch(css, /(^|})\s*(?:html|body|main|\.workout-panel|#workoutPanel)\s*\{/m);
  assert.doesNotMatch(css, /#workoutPanel|\.workout-panel|#trainingPanel/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});

test('E63 keeps protected execution and nutrition modules present', () => {
  for (const file of [
    'js/03-inline-script-03.js', 'js/04-inline-script-04.js',
    'js/07-v31-training-persistence.js', 'js/38-v93-training-insights.js',
    'js/39-v94-rest-tracking.js', 'js/40-v96-training-final.js',
    'js/47-nutrition-food-catalog.js', 'js/49-nutrition-persistence.js',
    'js/54-nutrition-consumption.js', 'js/55-nutrition-live-summary.js',
    'js/57-nutrition-account-sync.js', 'js/70-nutrition-task-hub-e15.js'
  ]) {
    assert.ok(fs.existsSync(path.join(root, file)), `missing protected file ${file}`);
  }
  const html = read('index.html');
  for (const id of ['nutritionPanel','nutritionDaySummary','nutritionDays','nutritionGoals','mealTabs','mealList','addMealBtn','nutritionGoalBtn','nutritionHistoryBtn']) {
    assert.ok(html.includes(`id="${id}"`), `existing host ID changed: ${id}`);
  }
});
