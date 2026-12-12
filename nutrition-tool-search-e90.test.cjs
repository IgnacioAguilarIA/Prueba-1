'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');

const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('E90 loads after the existing E15 tool hub and is registered once', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('97-nutrition-task-hub-e15.css') < html.indexOf('166-nutrition-tool-search-e90.css'));
  assert.ok(html.indexOf('70-nutrition-task-hub-e15.js') < html.indexOf('103-nutrition-tool-search-e90.js'));
  assert.equal((html.match(/166-nutrition-tool-search-e90\.css/g) || []).length, 1);
  assert.equal((html.match(/103-nutrition-tool-search-e90\.js/g) || []).length, 1);
});

test('E90 filters existing grouped buttons without cloning, replacing or invoking data operations', () => {
  const js = read('js/103-nutrition-tool-search-e90.js');
  assert.match(js, /\.e15-tool-group-actions > button/);
  assert.match(js, /classList\.toggle\(FILTERED_CLASS/);
  assert.match(js, /new MutationObserver/);
  assert.match(js, /addEventListener\('input'/);
  assert.match(js, /event\.key === 'Escape'/);
  assert.doesNotMatch(js, /innerHTML|\.from\(['"]|fetch\(|localStorage|\.insert\(|\.update\(|\.delete\(/,
    'search layer must not render app data or perform persistence/network operations');
});

test('E90 styles remain scoped to the nutrition tool disclosure and accessible controls', () => {
  const css = read('css/166-nutrition-tool-search-e90.css');
  assert.match(css, /#nutritionPanel #nutritionMoreTools/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /body\.light/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
  assert.doesNotMatch(css, /(^|})\s*(?:body|html|button)\s*\{/m);
});
