'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(ROOT, 'css/156-nutrition-duplicate-review-e82.css'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const library = fs.readFileSync(path.join(ROOT, 'js/93-nutrition-library-hub-e79.js'), 'utf8');
const sourceCss = fs.readFileSync(path.join(ROOT, 'css/153-nutrition-library-hub-e79.css'), 'utf8');

test('E82 hides the entire redundant daily-goals block only inside Alimentación', () => {
  assert.match(css, /#nutritionPanel\s+#nutritionGoalsDisclosure\s*\{\s*display:\s*none\s*!important/s);
  assert.match(html, /id="nutritionGoalsDisclosure"/);
  assert.match(html, /id="nutritionGoals"/);
  assert.match(html, /id="nutritionGoalBtn"/);
  assert.match(html, /156-nutrition-duplicate-review-e82\.css\?v=e82/);
  assert.doesNotMatch(css, /(^|\n)body\s*\{/);
});

test('E82 preserves legacy render targets and removes presentation instead of data or calculations', () => {
  const core = fs.readFileSync(path.join(ROOT, 'js/03-inline-script-03.js'), 'utf8');
  const live = fs.readFileSync(path.join(ROOT, 'js/55-nutrition-live-summary.js'), 'utf8');
  assert.match(core, /function renderNutritionGoals\(\)/);
  assert.match(core, /\$\('nutritionGoals'\)/);
  assert.match(core, /\$\('nutritionGoalSummary'\)/);
  assert.match(live, /function renderGoalCards\(/);
  assert.match(live, /host\.innerHTML\s*=\s*''/);
  assert.doesNotMatch(css, /#nutritionGoals\s*\{\s*display:\s*none/);
});

test('duplicate comparison uses existing edit actions for both candidates and never auto-merges', () => {
  assert.match(library, /data-e79-edit-food="\$\{escapeHtml\(id\)\}"/);
  assert.match(library, /candidate\(pair\.a, 'A'\)/);
  assert.match(library, /candidate\(pair\.b, 'B'\)/);
  assert.match(library, /Revisar registro \$\{slot\}/);
  assert.match(library, /No se fusiona, elimina ni modifica ninguno automáticamente/);
  assert.match(sourceCss, /\.e79-library-duplicate/);
});
