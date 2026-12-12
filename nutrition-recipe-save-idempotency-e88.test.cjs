'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { webcrypto } = require('node:crypto');
const { TextEncoder } = require('node:util');

const ROOT = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
const persistenceSource = read('js/49-nutrition-persistence.js');
const helperSource = read('js/101-nutrition-recipe-save-idempotency-e88.js');

function makeRecipeHarness({ loseResponseAfterInsert = false, throwResponseAfterInsert = false } = {}) {
  const state = { recipes: [], operations: [], loseResponseAfterInsert, throwResponseAfterInsert, nextId: 1 };
  class Query {
    constructor(table) { this.table = table; this.action = 'select'; this.payload = null; this.filters = []; }
    select() { return this; }
    eq(key, value) { this.filters.push(row => String(row[key] ?? '') === String(value ?? '')); return this; }
    insert(row) { this.action = 'insert'; this.payload = row; return this; }
    update(row) { this.action = 'update'; this.payload = row; return this; }
    single() { return this.execute().then(result => ({ data: Array.isArray(result.data) ? result.data[0] : result.data, error: result.error })); }
    maybeSingle() { return this.single(); }
    then(resolve, reject) { return this.execute().then(resolve, reject); }
    async execute() {
      assert.equal(this.table, 'nutrition_recipes');
      state.operations.push({ action: this.action, filters: this.filters.length });
      if (this.action === 'select') {
        const matches = state.recipes.filter(row => this.filters.every(filter => filter(row)));
        return { data: matches[0] || null, error: null };
      }
      if (this.action === 'insert') {
        const duplicate = state.recipes.find(row => row.user_id === this.payload.user_id && row.creation_request_id === this.payload.creation_request_id);
        if (duplicate) return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint' } };
        const row = { ...this.payload, id: `recipe-${state.nextId++}`, created_at: new Date().toISOString() };
        state.recipes.push(row);
        if (state.loseResponseAfterInsert) {
          state.loseResponseAfterInsert = false;
          return { data: null, error: { code: 'FETCH_ERROR', message: 'network response lost after commit' } };
        }
        if (state.throwResponseAfterInsert) {
          state.throwResponseAfterInsert = false;
          throw new Error('fetch failed after server commit');
        }
        return { data: row, error: null };
      }
      if (this.action === 'update') {
        const row = state.recipes.find(item => this.filters.every(filter => filter(item)));
        if (!row) return { data: null, error: { message: 'not found' } };
        Object.assign(row, this.payload);
        return { data: row, error: null };
      }
      return { data: null, error: null };
    }
  }
  const document = { readyState: 'complete', addEventListener() {}, getElementById() { return null; }, dispatchEvent() { return true; } };
  const window = {};
  const context = {
    window, document, console, Date, Math, Number, String, Array, Object, Map, Set, RegExp, Error, JSON, Intl, Promise,
    Uint8Array, TextEncoder, currentUser: { id: 'user-A' }, ensureSupabase: async () => ({ from: table => new Query(table) }),
    globalThis: { crypto: webcrypto, TextEncoder }
  };
  vm.createContext(context);
  vm.runInContext(persistenceSource, context, { filename: '49-nutrition-persistence.js' });
  return { api: window.AgendaNutritionData, context, state };
}

function recipe(overrides = {}) {
  return {
    operationKey: 'e8800000-0000-4000-8000-000000000001',
    name: 'Avena con yogur', notes: 'Prueba', servings: 2,
    ingredients: [{ name: 'Avena', quantity: 100, unit: 'g', calories_per_100g: 380, protein_per_100g: 13, carbs_per_100g: 67, fat_per_100g: 7, fiber_per_100g: 10 }],
    instructions: ['Mezclar'], prepTimeMinutes: 5, cookTimeMinutes: 0,
    ...overrides
  };
}


test('E87.8 and E92 preserve the historical baseline except for the three explicit Nutrition modules', () => {
  const crypto = require('node:crypto');
  const baseline = read('E87.7-PROTEGIDOS.sha256').split(/\r?\n/).filter(Boolean);
  assert.equal(baseline.length, 278);
  const changed = [];
  for (const entry of baseline) {
    const match = entry.match(/^([a-f0-9]{64})\s+\*?(.+)$/);
    assert.ok(match, `Línea inválida en manifiesto E87.7: ${entry}`);
    const [, expected, relative] = match;
    const actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, relative))).digest('hex');
    if (actual !== expected) changed.push(relative);
    if (!['js/49-nutrition-persistence.js','js/54-nutrition-consumption.js','js/55-nutrition-live-summary.js'].includes(relative)) assert.equal(actual, expected, `Cambio no autorizado: ${relative}`);
  }
  assert.deepEqual(changed.sort(), ['js/49-nutrition-persistence.js','js/54-nutrition-consumption.js','js/55-nutrition-live-summary.js'].sort());
  assert.match(read('index.html'), /49-nutrition-persistence\.js\?v=e87\.8/);
});

test('E88 SQL adds only nullable creation metadata and a per-user unique partial index', () => {
  const migration = read('sql/49-nutrition-recipe-creation-idempotency-e88.sql');
  const postcheck = read('sql/50-nutrition-recipe-creation-idempotency-postcheck-e88.sql');
  assert.match(migration, /add column if not exists creation_request_id uuid/i);
  assert.match(migration, /add column if not exists creation_request_fingerprint text/i);
  assert.match(migration, /column_name='user_id'[\s\S]*?is_nullable='NO'/i);
  assert.match(migration, /create unique index if not exists nutrition_recipes_user_creation_request_uidx_e88[\s\S]*?\(user_id, creation_request_id\)[\s\S]*?where creation_request_id is not null/i);
  assert.match(migration, /begin;[\s\S]*commit;/i);
  assert.doesNotMatch(migration, /drop policy|disable row level security|delete from|truncate table/i);
  assert.match(postcheck, /user_id_not_null/i);
  assert.match(postcheck, /unique_partial_index_ok/i);
  assert.match(postcheck, /no_duplicate_keys/i);
  assert.match(postcheck, /relrowsecurity/i);
});

test('E88 script loads after the existing recipe editor and assigns a stable key per form', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('js/58-nutrition-advanced.js') < html.indexOf('js/101-nutrition-recipe-save-idempotency-e88.js'));
  assert.ok(html.indexOf('js/100-nutrition-dashboard-compact-e87-5.js') < html.indexOf('js/101-nutrition-recipe-save-idempotency-e88.js'));
  assert.equal((html.match(/101-nutrition-recipe-save-idempotency-e88\.js/g) || []).length, 1);
});

test('E88 reuses the committed row when the first INSERT succeeded but its response was lost', async () => {
  const { api, state } = makeRecipeHarness({ loseResponseAfterInsert: true });
  const result = await api.saveRecipe(recipe());
  assert.equal(result.ok, true);
  assert.equal(result.replayed, true);
  assert.equal(result.recipe.id, 'recipe-1');
  assert.equal(state.recipes.length, 1);
  assert.equal(state.recipes[0].creation_request_id, recipe().operationKey);
  assert.match(state.recipes[0].creation_request_fingerprint, /^[0-9a-f]{64}$/);
  assert.ok(state.operations.some(item => item.action === 'select' && item.filters === 2));
});

test('E88 recovers when the INSERT commits but the network promise throws', async () => {
  const { api, state } = makeRecipeHarness({ throwResponseAfterInsert: true });
  const result = await api.saveRecipe(recipe());
  assert.equal(result.ok, true);
  assert.equal(result.replayed, true);
  assert.equal(result.recipe.id, 'recipe-1');
  assert.equal(state.recipes.length, 1);
  assert.ok(state.operations.some(item => item.action === 'select' && item.filters === 2));
});

test('E88 rejects reuse of the same key with different recipe content without creating a second row', async () => {
  const { api, state } = makeRecipeHarness();
  await api.saveRecipe(recipe());
  await assert.rejects(
    () => api.saveRecipe(recipe({ name: 'Avena con frutas' })),
    /ya se usó con otro contenido/i
  );
  assert.equal(state.recipes.length, 1);
  assert.equal(state.recipes[0].name, 'Avena con yogur');
});

test('E88 requires a valid stable key for a new recipe and does not affect updates by existing ID', async () => {
  const { api, state } = makeRecipeHarness();
  await assert.rejects(() => api.saveRecipe(recipe({ operationKey: 'not-a-uuid' })), /clave estable/i);
  assert.equal(state.recipes.length, 0);
  const first = await api.saveRecipe(recipe());
  const updated = await api.saveRecipe(recipe({ id: first.recipe.id, operationKey: undefined, name: 'Avena editada' }));
  assert.equal(updated.ok, true);
  assert.equal(updated.recipe.name, 'Avena editada');
  assert.equal(state.recipes.length, 1);
});

test('E88 modal wrapper reuses keys on failure, rotates after success and guards an in-flight account switch', async () => {
  let id = 0;
  const calls = [];
  const form = { dataset: {} };
  let currentForm = form;
  let shouldFail = true;
  const window = {
    crypto: { randomUUID: () => `e8800000-0000-4000-8000-${String(++id).padStart(12, '0')}` },
    AgendaNutritionData: {
      async saveRecipe(value) {
        calls.push(value.operationKey);
        if (shouldFail) { shouldFail = false; throw new Error('network timeout'); }
        return { ok: true };
      }
    }
  };
  const document = { getElementById: id => id === 'nutritionRecipeSaveForm' ? currentForm : null };
  const context = { window, document, currentUser: { id: 'user-A' }, Uint8Array, String, Error, Object };
  vm.createContext(context);
  vm.runInContext(helperSource, context, { filename: '101-nutrition-recipe-save-idempotency-e88.js' });
  await assert.rejects(() => window.AgendaNutritionData.saveRecipe({ name: 'Prueba' }), /network timeout/);
  await window.AgendaNutritionData.saveRecipe({ name: 'Prueba' });
  assert.equal(calls[0], calls[1]);
  assert.equal(form.dataset.e88RequestKey, undefined, 'la clave se limpia después de confirmar');
  await window.AgendaNutritionData.saveRecipe({ name: 'Nueva receta en el mismo modal' });
  assert.notEqual(calls[1], calls[2], 'un guardado nuevo recibe otra clave');

  currentForm = { dataset: {} };
  shouldFail = true;
  await assert.rejects(() => window.AgendaNutritionData.saveRecipe({ name: 'Intento pendiente' }), /network timeout/);
  const pendingKey = currentForm.dataset.e88RequestKey;
  context.currentUser.id = 'user-B';
  await assert.rejects(() => window.AgendaNutritionData.saveRecipe({ name: 'Reintento con otra cuenta' }), /cuenta activa cambió/i);
  assert.equal(currentForm.dataset.e88RequestKey, pendingKey);
});
