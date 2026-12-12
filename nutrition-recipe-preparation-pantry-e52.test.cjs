'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(ROOT, 'js/81-nutrition-recipe-preparation-pantry-e52.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const migration = fs.readFileSync(path.join(ROOT, 'sql/35-nutrition-recipe-preparation-pantry-e52.sql'), 'utf8');
const hardening = fs.readFileSync(path.join(ROOT, 'sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql'), 'utf8');
const postcheck = fs.readFileSync(path.join(ROOT, 'sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql'), 'utf8');
const auditSql = fs.readFileSync(path.join(ROOT, 'sql/33-nutrition-production-security-audit-e50.sql'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/132-nutrition-recipe-preparation-pantry-e52.css'), 'utf8');

function loadApi() {
  const window = {};
  const document = { readyState: 'loading', addEventListener() {} };
  const ctx = { window, document, Date, Intl, Map, Set, Array, Object, String, Number, Math, JSON, RegExp, Error, Promise, MutationObserver: function(){}, setTimeout(){}, console };
  vm.runInNewContext(js, ctx, { filename: '81-nutrition-recipe-preparation-pantry-e52.js' });
  return window.AgendaNutritionRecipePreparationPantryE52;
}
const api = loadApi();
const today = '2026-10-22';
const baseRecipe = () => ({ id: 'recipe-1', user_id: 'user-a', name: 'Panqueques', servings: 4, ingredients: [
  { name: 'Harina', brand: '', quantity: 200, unit: 'g', preparation_state: 'unspecified' },
  { name: 'Leche', brand: '', quantity: 500, unit: 'ml', preparation_state: 'unspecified' }
] });

test('E52 queda cargada una sola vez junto con el CSS y la migración en el proyecto', () => {
  assert.match(html, /132-nutrition-recipe-preparation-pantry-e52\.css\?v=e52/);
  assert.match(html, /81-nutrition-recipe-preparation-pantry-e52\.js\?v=e52/);
  assert.equal((html.match(/81-nutrition-recipe-preparation-pantry-e52\.js/g) || []).length, 1);
  assert.match(css, /@media\(max-width:620px\)/);
  assert.match(css, /forced-colors:active/);
  assert.match(migration, /security definer/i);
  assert.match(migration, /nutrition_prepare_recipe_and_consume_pantry_e52/);
  assert.match(migration, /on conflict \(user_id,operation_key\) do nothing/i);
  assert.match(hardening, /revoke all privileges on table public\.nutrition_meal_shortcuts from authenticated/i);
  assert.match(postcheck, /MEAL_SHORTCUT_GRANTS/);
  assert.match(postcheck, /E52_PREPARATION_RPC/);
  assert.match(postcheck, /security_definer/i);
  assert.match(postcheck, /source_recipe_preparation_id/);
  assert.match(postcheck, /unit_aliases_consistent/i);
  assert.match(auditSql, /c\.relacl, c\.relowner/);
  assert.match(auditSql, /r\.relacl, acldefault\('r', r\.relowner\)/);
  assert.doesNotMatch(auditSql, /FROM aclexplode\(COALESCE\(c\.relacl/);
});

test('Escala cantidades según porciones con rendimiento base guardado', () => {
  const recipe = baseRecipe();
  const plan = api.buildPreview(recipe, [], 8, today);
  assert.equal(plan.baseServings, 4);
  assert.equal(plan.scaleFactor, 2);
  assert.equal(plan.ingredients[0].required, 400);
  assert.equal(plan.ingredients[1].required, 1000);
  assert.equal(plan.validCount, 2);
});

test('Convierte kg a g y l a ml al estimar existencias sin cambiar la despensa original', () => {
  const recipe = baseRecipe();
  const stock = [
    { id: 'flour', name: 'Harína', brand: '', quantity: 0.1, unit: 'kg', preparation_state: 'unspecified', expires_on: null, is_archived: false },
    { id: 'milk', name: 'Leche', brand: '', quantity: 0.3, unit: 'l', preparation_state: 'unspecified', expires_on: null, is_archived: false }
  ];
  const before = JSON.stringify(stock);
  const plan = api.buildPreview(recipe, stock, 4, today);
  assert.equal(plan.ingredients[0].available, 100);
  assert.equal(plan.ingredients[0].missing, 100);
  assert.equal(plan.ingredients[1].available, 300);
  assert.equal(plan.ingredients[1].missing, 200);
  assert.equal(JSON.stringify(stock), before);
});

test('No cuenta lotes vencidos, archivados ni con preparación incompatible', () => {
  const recipe = { id: 'r', name: 'Huevo cocido', servings: 1, ingredients: [{ name: 'Huevo', quantity: 2, unit: 'unidad', preparation_state: 'cooked' }] };
  const stock = [
    { id: 'expired', name: 'Huevo', quantity: 8, unit: 'unit', preparation_state: 'cooked', expires_on: '2026-10-21', is_archived: false },
    { id: 'archived', name: 'Huevo', quantity: 8, unit: 'unit', preparation_state: 'cooked', expires_on: null, is_archived: true },
    { id: 'raw', name: 'Huevo', quantity: 8, unit: 'unit', preparation_state: 'raw', expires_on: null, is_archived: false }
  ];
  const result = api.buildPreview(recipe, stock, 1, today);
  assert.equal(result.ingredients[0].available, 0);
  assert.equal(result.ingredients[0].missing, 2);
  assert.equal(result.ingredients[0].status, 'missing');
});

test('Ingredientes repetidos comparten el stock: no cuentan el mismo lote dos veces', () => {
  const recipe = { id: 'r', name: 'Harina doble', servings: 1, ingredients: [
    { name: 'Harina', quantity: 100, unit: 'g' }, { name: 'Harina', quantity: 50, unit: 'g' }
  ] };
  const result = api.buildPreview(recipe, [{ id: 'h', name: 'Harina', quantity: 0.12, unit: 'kg', expires_on: null, is_archived: false }], 1, today);
  assert.equal(result.ingredients[0].status, 'covered');
  assert.equal(result.ingredients[1].available, 20);
  assert.equal(result.ingredients[1].missing, 30);
  assert.equal(result.partialOrMissing, 1);
});

test('Mantiene cantidades desconocidas para revisión y bloquea si todos los ingredientes son inválidos', () => {
  const recipe = { id: 'r', name: 'Crema', servings: 1, ingredients: [
    { name: 'Leche', quantity: null, unit: 'ml' }, { name: 'Avena', quantity: 40, unit: 'g' }
  ] };
  const plan = api.buildPreview(recipe, [], 1, today);
  assert.equal(plan.reviewCount, 1);
  assert.equal(plan.validCount, 1);
  assert.equal(plan.ingredients[0].status, 'review');
  assert.equal(plan.canConfirm, true);
  const onlyUnknown = api.buildPreview({ ...recipe, ingredients: [{ name: 'Leche', quantity: null, unit: 'ml' }] }, [], 1, today);
  assert.equal(onlyUnknown.canConfirm, false);
});

test('Rechaza fechas inválidas, porciones fuera de rango y factores extremos', () => {
  assert.throws(() => api.buildPreview(baseRecipe(), [], 0, today), /entre 0,1 y 1000/i);
  assert.throws(() => api.buildPreview(baseRecipe(), [], 1001, today), /entre 0,1 y 1000/i);
  assert.throws(() => api.buildPreview({ ...baseRecipe(), servings: 0.1 }, [], 100, today), /100 veces/i);
  assert.throws(() => api.buildPreview(baseRecipe(), [], 4, '2026-02-30'), /fecha local/i);
});

test('El normalizador coincide con las unidades comunes de Supabase', () => {
  assert.equal(api.normalizeText('Harína Ñandú'), 'harina nandu');
  assert.equal(api.canonicalUnit('Kilogramos'), 'kg');
  assert.equal(api.canonicalUnit('mililitros'), 'ml');
  assert.equal(api.dimension('g'), api.dimension('kg'));
  assert.equal(api.dimension('ml'), api.dimension('l'));
  assert.notEqual(api.dimension('cucharada'), api.dimension('ml'));
});

test('La migración mantiene la operación transaccional e idempotente y enlaza movimientos', () => {
  assert.match(migration, /alter table public\.nutrition_pantry_movements[\s\S]*source_recipe_preparation_id/);
  assert.match(migration, /foreign key \(source_recipe_preparation_id\)/i);
  assert.match(migration, /for update/i);
  assert.match(migration, /on conflict \(user_id,operation_key\) do nothing/i);
  assert.match(migration, /source_recipe_preparation_id\s*\)/i);
  assert.match(migration, /when 'units' then 'unit'/i);
  assert.match(migration, /when 'paquetes' then 'pack'/i);
  assert.match(migration, /when 'portions' then 'portion'/i);
  assert.match(migration, /revoke all on function public\.nutrition_prepare_recipe_and_consume_pantry_e52/i);
  assert.match(migration, /grant execute on function public\.nutrition_prepare_recipe_and_consume_pantry_e52[\s\S]*to authenticated/i);
  assert.match(js, /PENDING_STORAGE_PREFIX/);
  assert.match(js, /window\.sessionStorage\.setItem/);
  assert.match(js, /findPreparationByOperation/);
  assert.match(js, /recipeFingerprint/);
  assert.match(js, /Encontré la preparación pendiente en el historial/);
});
