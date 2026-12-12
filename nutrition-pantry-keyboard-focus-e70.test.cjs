const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const pantry = fs.readFileSync(path.join(root, 'js/66-nutrition-pantry.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function showTabSource() {
  const start = pantry.indexOf('async function showTab(id)');
  assert.notEqual(start, -1, 'showTab must exist in the pantry module');
  const end = pantry.indexOf('\n  async function loadTab()', start);
  assert.notEqual(end, -1, 'showTab must end before loadTab');
  return pantry.slice(start, end);
}

test('Pantry tabs detect whether focus came from the tab navigation before rebuilding it', () => {
  assert.match(showTabSource(), /shell\?\.tabs&&shell\.tabs\.contains\(document\.activeElement\)/);
});

test('The active pantry tab receives focus after its button is recreated', () => {
  assert.match(showTabSource(), /buildTabs\(\);if\(restoreTabFocus\)shell\.tabs\.querySelector\('\.nutrition-pantry-tab\[aria-current="true"\]'\)\?\.focus/);
});

test('Restoring focus does not cause a scroll jump', () => {
  assert.match(showTabSource(), /focus\(\{preventScroll:true\}\)/);
});

test('The pantry script cache key is bumped for E70', () => {
  assert.match(html, /js\/66-nutrition-pantry\.js\?v=e70/);
});

test('The change stays inside the pantry tab navigation and does not add persistence writes', () => {
  assert.doesNotMatch(showTabSource(), /\.from\(|\.rpc\(|localStorage|sessionStorage/);
  assert.match(showTabSource(), /await loadTab\(\)/);
});
