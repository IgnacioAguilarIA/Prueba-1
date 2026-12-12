'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const main = read('js/03-inline-script-03.js');
const persistence = read('js/49-nutrition-persistence.js');
const accountSync = read('js/57-nutrition-account-sync.js');
const sql42 = read('sql/42-nutrition-production-security-audit-e87-readonly.sql');
const sql43 = read('sql/43-nutrition-production-integrity-e87-readonly.sql');
const report = read('docs/E87-HALLAZGOS-CODIGO.md');

function section(source, start, end) {
  const a = source.indexOf(start);
  assert.notEqual(a, -1, `No se encontró inicio: ${start}`);
  const b = source.indexOf(end, a + start.length);
  assert.notEqual(b, -1, `No se encontró fin: ${end}`);
  return source.slice(a, b);
}

test('E87-01: auditoría de metadatos usa solo consultas SELECT/CTE', () => {
  assert.match(sql42.trimStart(), /^--[\s\S]*?with expected\(/i);
  assert.match(sql42, /acldefault\('r'::"char",\s*r\.relowner\)/i);
  assert.match(sql42, /acldefault\('f'::"char",\s*p\.proowner\)/i);
  assert.doesNotMatch(sql42, /^\s*(?:insert|update|delete|alter|create|drop|truncate|grant|revoke|do)\b/im);
});

test('E87-02: auditoría de metadatos cubre tablas de Alimentación críticas', () => {
  for (const table of [
    'nutrition_meals','nutrition_meal_items','nutrition_consumption_history','user_foods',
    'nutrition_preferences','nutrition_recipes','nutrition_recipe_preparation_history',
    'nutrition_weekly_plan_items','nutrition_shopping_items','nutrition_pantry_items',
    'nutrition_pantry_movements','nutrition_pantry_consumption_runs',
    'nutrition_meal_shortcuts','nutrition_food_quality_history',
    'nutrition_shopping_sync_operations_e61','tasks','personal_dates','workout_exercises','workout_logs','food_catalog'
  ]) assert.ok(sql42.includes(`'${table}'`), `Falta ${table}`);
});

test('E87-03: la auditoría relacional solo crea y escribe en una tabla temporal', () => {
  assert.match(sql43, /create temporary table/i);
  assert.match(sql43, /truncate table pg_temp\.e87_audit_results/i);
  assert.match(sql43, /insert into pg_temp\.e87_audit_results/i);
  assert.doesNotMatch(sql43, /\b(?:insert\s+into|update|delete\s+from|alter\s+table|drop\s+table)\s+public\./i);
  assert.match(sql43, /select component,status,anomaly_groups,note/i);
});

test('E87-04: auditoría relacional verifica referencias cruzadas e idempotencia', () => {
  for (const marker of [
    'MEAL_ITEMS_PARENT_OTHER_ACCOUNT','MEAL_ITEMS_USER_FOOD_OTHER_ACCOUNT',
    'WEEKLY_PLAN_SOURCE_MEAL_OTHER_ACCOUNT','PANTRY_MOVEMENT_ITEM_OTHER_ACCOUNT',
    'PANTRY_MOVEMENT_PLAN_OTHER_ACCOUNT','PANTRY_CONSUMPTION_PLAN_OTHER_ACCOUNT',
    'PANTRY_MOVEMENT_RECIPE_PREPARATION_OTHER_ACCOUNT','RECIPE_PREPARATION_OTHER_ACCOUNT',
    'FOOD_QUALITY_HISTORY_OTHER_ACCOUNT','MEAL_SAVE_IDEMPOTENCY_DUPLICATE_GROUPS',
    'CONSUMPTION_HISTORY_DUPLICATE_GROUPS','PANTRY_MOVEMENT_DUPLICATE_OPERATION_GROUPS',
    'PANTRY_CONSUMPTION_DUPLICATE_RUN_GROUPS','RECIPE_PREPARATION_DUPLICATE_OPERATION_GROUPS',
    'SHOPPING_SYNC_DUPLICATE_OPERATION_GROUPS','SHOPPING_DUPLICATE_ITEM_KEY_GROUPS','WORKOUT_LOG_EXERCISE_OTHER_ACCOUNT'
  ]) assert.ok(sql43.includes(marker), `Falta control ${marker}`);
});

test('E87-05: SQL43 comprueba columnas antes de ejecutar consultas dinámicas', () => {
  for (const col of ['meal_id','user_food_id','source_meal_id','pantry_item_id','source_plan_item_id',
    'source_recipe_preparation_id','exercise_id','plan_item_id','recipe_id','consumed_date','operation_key',
    'save_request_id','week_start','item_key']) {
    assert.match(sql43, new RegExp(`column_name='${col}'`), `Falta preflight de ${col}`);
  }
});

test('E87-06: la carga de comidas filtra por usuario y descarta respuestas de sesiones anteriores', () => {
  const fn = section(main, 'async function loadNutritionMeals(', '\nfunction ');
  assert.match(fn, /\.eq\('user_id',uid\)/);
  assert.match(fn, /requestSeq!==nutritionLoadSeq/);
  assert.match(fn, /String\(currentUser\?\.id\|\|'\'\)!==uid/);
  assert.match(fn, /x\.user_id\|\|''\)===uid/);
});

test('E87-07: persistencia nutricional valida la identidad después de operaciones asíncronas', () => {
  assert.match(persistence, /function assertSameUser\(expectedUid\)/);
  assert.match(persistence, /currentUserId\(\)!==expectedUid/);
  assert.match(persistence, /assertSameUser\(uid\)/);
  assert.match(persistence, /\.eq\('user_id',uid\)/);
});

test('E87-08: preferencias se consultan por usuario y se descarta una respuesta al cambiar la sesión', () => {
  assert.match(accountSync, /from\('nutrition_preferences'\)[\s\S]{0,180}\.eq\('user_id',user\)/);
  assert.match(accountSync, /if\(uid\(\)!==user\)return/);
});

test('E87-09: el bundle de navegador no contiene una clave service_role', () => {
  const files = ['index.html', ...fs.readdirSync(path.join(root,'js')).filter(x=>x.endsWith('.js')).map(x=>'js/'+x)];
  const runtime = files.map(read).join('\n');
  assert.doesNotMatch(runtime, /SUPABASE_SERVICE_ROLE_KEY|service_role\s*[:=]/i);
  assert.match(runtime, /SUPABASE_PUBLISHABLE_KEY/);
});

test('E87-10: hallazgo de cambio de cuenta compartido queda documentado y sin modificar el controlador', () => {
  const auth = section(main, 'async function handleSession(', '\nfunction ignoredConflictStorageKey');
  const refresh = section(main, 'async function refreshAll(', '\nfunction setRefreshStatus');
  const tasks = section(main, 'async function loadTasks()', '\nasync function loadSharedEvents');
  assert.match(auth, /currentUser=session\.user/);
  assert.match(auth, /\$\('app'\)\.classList\.remove\('hidden'\)/);
  assert.match(auth, /await refreshAll\(\)/);
  assert.match(refresh, /if\(!currentUser \|\| refreshInProgress\) return/);
  assert.match(tasks, /sb\.from\('tasks'\)\.select\('\*'\)/);
  assert.doesNotMatch(tasks, /\.eq\('user_id'/);
  assert.match(report, /E87-F01/);
  assert.match(report, /js\/03-inline-script-03\.js/);
});

test('E87-11: la idempotencia de creación de recetas queda implementada como E88', () => {
  const save = section(persistence, 'async function saveRecipe(', '\n  function createRecipeOperationKey');
  const migration = read('sql/49-nutrition-recipe-creation-idempotency-e88.sql');
  const helper = read('js/101-nutrition-recipe-save-idempotency-e88.js');
  assert.match(save, /creation_request_id/);
  assert.match(save, /creation_request_fingerprint/);
  assert.match(save, /maybeSingle\(\)/);
  assert.match(migration, /create unique index if not exists nutrition_recipes_user_creation_request_uidx_e88/i);
  assert.match(helper, /dataset\.e88RequestKey/);
  assert.match(report, /E87-F02/);
  assert.match(report, /corregido en E87\.8|implementado en E87\.8/i);
});

test('E87-12: la app informa con precisión qué operaciones no quedan en cola offline', () => {
  assert.match(accountSync, /Comidas, recetas, planificación semanal, compras y despensa necesitan conexión/);
  assert.match(report, /funcionamiento offline es parcial/);
});

test('E87-13: se identifica la incompatibilidad histórica del acldefault de SQL39', () => {
  const sql39 = read('sql/39-nutrition-production-audit-e60.sql');
  assert.match(sql39, /acldefault\(case when r\.relkind='S' then 'S' else 'r' end, r\.relowner\)/i);
  assert.match(sql42, /acldefault\('r'::"char"/i);
  assert.match(report, /SQL39/);
});
