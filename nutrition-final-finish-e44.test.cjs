'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/125-nutrition-responsive-accessibility-e44.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'js/76-nutrition-accessibility-e44.js'), 'utf8');

test('E40 y E41 se declaran como hojas independientes y bien formadas', () => {
  assert.match(html, /<link href="\.\/css\/121-nutrition-week-template-shopping-impact-e40\.css\?v=e40" rel="stylesheet"\s*\/>/);
  assert.match(html, /<link href="\.\/css\/122-nutrition-week-template-shopping-handoff-e41\.css\?v=e41" rel="stylesheet"\s*\/>/);
  assert.equal((html.match(/121-nutrition-week-template-shopping-impact-e40\.css/g) || []).length, 1);
  assert.equal((html.match(/122-nutrition-week-template-shopping-handoff-e41\.css/g) || []).length, 1);
});

test('E44 CSS and runtime load after the existing Alimentación layers', () => {
  const e43 = html.indexOf('124-nutrition-week-template-post-apply-export-e43.css');
  const css44 = html.indexOf('125-nutrition-responsive-accessibility-e44.css');
  const js44 = html.indexOf('76-nutrition-accessibility-e44.js');
  assert.ok(e43 >= 0 && css44 > e43 && js44 > css44);
  assert.match(html, /125-nutrition-responsive-accessibility-e44\.css\?v=e44" rel="stylesheet"\s*\/>/);
  assert.match(html, /76-nutrition-accessibility-e44\.js\?v=e44"><\/script>/);
});

test('Todos los recursos CSS/JS locales declarados en index.html existen', () => {
  const refs = [...html.matchAll(/(?:href|src)="(\.\/(?:css|js)\/[^"?#]+)(?:\?[^" ]*)?"/g)].map(m => m[1]);
  const missing = [...new Set(refs)].filter(ref => !fs.existsSync(path.join(root, ref.slice(2))));
  assert.deepEqual(missing, []);
});

test('E44 expone barras accesibles sin escribir datos ni tocar otras secciones', () => {
  assert.match(js, /getElementById\(ROOT_ID\)/);
  assert.match(js, /setAttribute\('role', 'progressbar'\)/);
  assert.match(js, /aria-valuenow/);
  assert.match(js, /MutationObserver/);
  assert.doesNotMatch(js, /ensureSupabase|localStorage|sessionStorage|\.from\s*\(/);
  assert.doesNotMatch(js, /workoutPanel|calendarPanel|agendaPanel|\.workout-panel/);
});

test('E44 adapta las barras a móvil/tablet y conserva movimiento reducido y colores forzados', () => {
  assert.match(css, /@media \(max-width: 700px\)/);
  assert.match(css, /@media \(min-width: 701px\) and \(max-width: 900px\)/);
  assert.match(css, /min-width: 0/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /forced-colors: active/);
  assert.doesNotMatch(css, /(^|\n)\s*(button|input|section|\.workout-panel)\s*\{/);
});
