'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const html = read('index.html');
const css = read('css/163-nutrition-dashboard-redesign-e87-6.css');

 test('E87.6 loads one isolated visual layer after the E87.5 panel behavior', () => {
  const href = './css/163-nutrition-dashboard-redesign-e87-6.css?v=e87.6';
  assert.equal(html.split(href).length - 1, 1);
  assert.ok(html.indexOf(href) > html.indexOf('./css/162-nutrition-dashboard-compact-e87-5.css?v=e87.5'));
  assert.ok(fs.existsSync(path.join(ROOT, 'css/163-nutrition-dashboard-redesign-e87-6.css')));
});

test('E87.6 keeps every visual selector scoped to the Alimentación panel', () => {
  const source = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = [...source.matchAll(/^\s*([^@{}\s][^{}\n]*)\s*\{/gm)]
    .map(match => match[1].trim())
    .filter(Boolean);
  assert.ok(selectors.length > 20, `Unexpected selector count: ${selectors.length}`);
  for (const selectorGroup of selectors) {
    for (const selector of selectorGroup.split(',')) {
      assert.ok(selector.trim().startsWith('#nutritionPanel'), `Selector outside nutrition: ${selector.trim()}`);
    }
  }
  assert.doesNotMatch(source, /#workoutPanel|\.workout-panel|\.workout-days|#trainingPanel|\.mobile-nav|\.topbar/);
});

test('E87.6 is presentation-only and does not introduce JavaScript, network or storage behavior', () => {
  assert.doesNotMatch(css, /<script|addEventListener|localStorage|sessionStorage|fetch\s*\(|XMLHttpRequest|supabase|\.from\s*\(/i);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
});

test('E87.6 improves the nutrition header without changing its controls or content', () => {
  assert.match(css, /#nutritionPanel \.nutrition-head\s*\{/);
  assert.match(css, /#nutritionPanel \.nutrition-head::after/);
  assert.match(css, /#nutritionPanel \.nutrition-actions #addMealBtn/);
  for (const id of ['nutritionPanel', 'nutritionDaySummary', 'nutritionDays', 'mealTabs', 'mealList', 'addMealBtn']) {
    assert.ok(html.includes(`id="${id}"`), `Missing stable panel contract: ${id}`);
  }
});

test('E87.6 defines intentional horizontal scrolling for mobile meal-type tabs', () => {
  assert.match(css, /@media \(max-width: 700px\)[\s\S]*?#nutritionPanel #mealTabs\s*\{[\s\S]*?display:\s*flex/);
  assert.match(css, /overflow-x:\s*auto/);
  assert.match(css, /scroll-snap-type:\s*x proximity/);
  assert.match(css, /min-width:\s*min\(8\.25rem, 42vw\)/);
});

test('E87.6 preserves the collapsed meal details and tools behavior from E87.5', () => {
  const compactCss = read('css/162-nutrition-dashboard-compact-e87-5.css');
  const compactJs = read('js/100-nutrition-dashboard-compact-e87-5.js');
  assert.match(compactCss, /\.e13-tools-disclosure:not\(\[open\]\)/);
  assert.match(compactCss, /\.e15-meal-details:not\(\[open\]\)/);
  assert.match(compactJs, /function closeToolsAtStartup\(\)/);
  assert.match(compactJs, /details\.open = shouldOpen/);
});
