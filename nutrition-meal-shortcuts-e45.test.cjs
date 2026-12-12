'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'js/77-nutrition-meal-shortcuts-e45.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/126-nutrition-meal-shortcuts-e45.css'), 'utf8');
const migration = fs.readFileSync(path.join(root, 'sql/31-nutrition-meal-shortcuts-e45.sql'), 'utf8');
const postcheck = fs.readFileSync(path.join(root, 'sql/32-nutrition-meal-shortcuts-postcheck-e45.sql'), 'utf8');

test('E45 carga después de E44 y no requiere cambiar el builder de Entrenamiento', () => {
  assert.ok(html.indexOf('125-nutrition-responsive-accessibility-e44.css') < html.indexOf('126-nutrition-meal-shortcuts-e45.css'));
  assert.ok(html.indexOf('76-nutrition-accessibility-e44.js') < html.indexOf('77-nutrition-meal-shortcuts-e45.js'));
  assert.match(html, /126-nutrition-meal-shortcuts-e45\.css\?v=e45" rel="stylesheet"\s*\/>/);
  assert.match(html, /77-nutrition-meal-shortcuts-e45\.js\?v=e45"><\/script>/);
  assert.doesNotMatch(js, /workoutPanel|calendarPanel|agendaPanel|nutrition_meals|nutrition_meal_items/);
  assert.doesNotMatch(js, /localStorage|sessionStorage/);
});

test('E45 tiene contratos de validación, límite y datos seguros antes de guardar/reusar', () => {
  assert.match(js, /MAX_SHORTCUTS = 40/);
  assert.match(js, /MAX_FOODS = 40/);
  assert.match(js, /MAX_SERIALIZED_BYTES = 45000/);
  assert.match(js, /function sanitizeFoods\(input\)/);
  assert.match(js, /function scaledFood\(food, multiplier\)/);
  assert.match(js, /consumed: false/);
  assert.match(js, /catalog_id: null/);
  assert.match(js, /user_food_id: null/);
  assert.match(js, /aria-modal="true"/);
  assert.match(js, /document\.addEventListener\('keydown', onDialogKeydown, true\)/);
});

test('E45 conserva los nutrientes desconocidos como null y no inventa ceros', () => {
  assert.match(js, /calories_per_100g: genericIncomplete \|\| metricIsMissing\('calories'\) \? null : number\(/);
  assert.match(js, /protein_per_100g: genericIncomplete \|\| metricIsMissing\('protein'\) \? null : number\(/);
  assert.match(js, /carbs_per_100g: genericIncomplete \|\| metricIsMissing\('carbs'\) \? null : number\(/);
  assert.match(js, /fat_per_100g: genericIncomplete \|\| metricIsMissing\('fat'\) \? null : number\(/);
  assert.match(js, /metricIsMissing\('calories'\)/);
  assert.match(js, /genericIncomplete \|\| metricIsMissing\('fiber'\) \? null/);
  assert.doesNotMatch(js, /(?:calories|protein|carbs|fat)_per_100g: number\([^\n]+\) \?\? 0/);
  assert.match(js, /scaledGrams !== null && \(!Number\.isFinite\(scaledGrams\) \|\| scaledGrams < 0 \|\| scaledGrams > 1000000\)/);
});

test('E45 ofrece alta y borrado, comprueba confirmación del servidor y controla cambios de cuenta', () => {
  assert.match(js, /\.from\(TABLE\)\.insert\(payload\)/);
  assert.match(js, /\.from\(TABLE\)\.delete\(\)/);
  assert.match(js, /await assertOwner\(owner\)/);
  assert.match(js, /response\?\.data\?\.id/);
  assert.match(js, /El servidor no confirmó la eliminación/);
  assert.match(js, /auth\.onAuthStateChange/);
  assert.match(js, /No se mezclaron datos entre cuentas/);
  assert.match(js, /event === 'SIGNED_OUT'/);
  assert.match(js, /TOKEN_REFRESHED no cierra el diálogo/);
});

test('E45 muestra estados vacíos y errores de migración sin bloquear otras funciones', () => {
  assert.match(js, /Todavía no guardaste comidas habituales/);
  assert.match(js, /sql\/31-nutrition-meal-shortcuts-e45\.sql/);
  assert.match(js, /No se guarda una comida hasta que confirmes el editor|no se guarda una comida hasta que confirmes el editor/i);
  assert.match(js, /rows = \[\]/);
  assert.match(css, /@media \(max-width: 620px\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /forced-colors: active/);
  assert.match(css, /focus-visible/);
});

test('E45 migration provides account isolation, bounded JSON snapshots and least privilege', () => {
  assert.match(migration, /create table if not exists public\.nutrition_meal_shortcuts/);
  assert.match(migration, /references auth\.users\(id\) on delete cascade/);
  assert.match(migration, /jsonb_array_length\(foods\) between 1 and 40/);
  assert.match(migration, /octet_length\(foods::text\) <= 50000/);
  assert.match(migration, /unique index if not exists nutrition_meal_shortcuts_owner_name_uniq/);
  assert.match(migration, /alter table public\.nutrition_meal_shortcuts enable row level security/);
  assert.match(migration, /revoke all privileges on table public\.nutrition_meal_shortcuts from public, anon/);
  assert.match(migration, /grant select, insert, delete on table public\.nutrition_meal_shortcuts to authenticated/);
  assert.equal((migration.match(/auth\.uid\(\) = user_id/g) || []).length, 3);
  assert.doesNotMatch(postcheck, /\b(insert|update|delete|create|alter|drop|grant|revoke)\s+(into|table|policy|index|all|select|usage|execute|privileges|or replace)/i);
});

test('Todos los recursos locales declarados en index.html existen', () => {
  const refs = [...html.matchAll(/(?:href|src)="(\.\/(?:css|js)\/[^"?#]+)(?:\?[^" ]*)?"/g)].map(m => m[1]);
  const missing = [...new Set(refs)].filter(ref => !fs.existsSync(path.join(root, ref.slice(2))));
  assert.deepEqual(missing, []);
});
