const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'js/62-nutrition-week-planner-shopping.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const migration = fs.readFileSync(path.join(root, 'sql/40-nutrition-shopping-sync-transaction-e61.sql'), 'utf8');
const postcheck = fs.readFileSync(path.join(root, 'sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql'), 'utf8');
const audit = fs.readFileSync(path.join(root, 'sql/39-nutrition-production-audit-e60.sql'), 'utf8');
const fakeDocument = { readyState: 'loading', addEventListener() {}, getElementById() { return null; }, createElement() { throw new Error('DOM inesperado en prueba pura'); } };
const window = { crypto: { randomUUID: () => '00000000-0000-4000-8000-000000000061' } };
vm.runInNewContext(source, { window, document: fakeDocument, Intl, Date, Map, Set, String, Number, Math, Array, Object, RegExp, Error, JSON, Promise, console });
const api = window.AgendaNutritionPlanner;
assert.ok(api, 'El planificador debe exponer la API comprobable');

const tests = [
  ['convierte filas existentes a instantáneas estables y limita la forma de los datos', () => {
    const rows = [
      { id: 'b', item_key: 'generated:z', name: 'Sal', brand: '', quantity: '1.2346', quantity_known: true, unit: 'g', preparation_state: '', category: '', source: 'generated', source_meals: ['m2','m1','m2'], checked: false, active: true, updated_at: 'ignored' },
      { id: 'a', item_key: 'generated:a', name: 'Avena', brand: 'Marca', quantity: '99', quantity_known: false, unit: 'kg', preparation_state: 'raw', category: 'Almacén', source: 'manual', source_meals: null, checked: true, active: false }
    ];
    const out = JSON.parse(JSON.stringify(api.shoppingSyncExpectedSnapshot(rows)));
    assert.deepEqual(out.map(x => x.id), ['a', 'b']);
    assert.equal(out[0].quantity_known, false);
    assert.equal(out[0].quantity, null);
    assert.deepEqual(out[1].source_meals, ['m1','m2']);
    assert.equal(out[1].quantity, 1.235);
    assert.equal('updated_at' in out[1], false, 'el snapshot transaccional compara estado funcional, no una representación temporal volátil');
  }],
  ['ordena snapshots con orden binario consistente con SQL COLLATE C', () => {
    const rows = [{id:'2',item_key:'generated:ab',name:'ab',unit:'g',quantity:1},{id:'1',item_key:'generated:a b',name:'a b',unit:'g',quantity:1}];
    const out = JSON.parse(JSON.stringify(api.shoppingSyncExpectedSnapshot(rows)));
    assert.deepEqual(out.map(x=>x.item_key), ['generated:a b','generated:ab']);
  }],
  ['construye filas deseadas sin confiar en user_id, week_start ni flags del cliente', () => {
    const input = [{ user_id: 'attacker', week_start: '1900-01-01', item_key: 'generated:sal', name: 'Sal', brand: '', quantity: 5, quantity_known: true, unit: 'g', preparation_state: 'raw', category: 'Almacén', source: 'manual', active: false, source_meals: ['b','a','a'] }];
    const result = JSON.parse(JSON.stringify(api.shoppingSyncDesiredRows(input)))[0];
    assert.deepEqual(Object.keys(result).sort(), ['item_key','name','brand','quantity','quantity_known','unit','preparation_state','category','source_meals'].sort());
    assert.equal(result.quantity, 5);
    assert.equal(result.quantity_known, true);
    assert.deepEqual(result.source_meals, ['a','b']);
    assert.equal('user_id' in result, false);
    assert.equal('active' in result, false);
  }],
  ['una cantidad desconocida se conserva como desconocida y no se convierte en una necesidad cero conocida', () => {
    const result = JSON.parse(JSON.stringify(api.shoppingSyncDesiredRows([{ item_key:'generated:s',name:'Sal',unit:'g',quantity:17,quantity_known:false }])))[0];
    assert.equal(result.quantity_known, false);
    assert.equal(result.quantity, 0, 'el esquema persiste 0 como almacenamiento auxiliar pero el booleano mantiene explícita la incertidumbre');
  }],
  ['rechaza claves de producto duplicadas o vacías antes de llamar a Supabase', () => {
    assert.throws(() => api.shoppingSyncDesiredRows([{item_key:'',name:'A',unit:'g',quantity:1},{item_key:'generated:b',name:'B',unit:'g',quantity:1}]), /clave.*vacía/i);
    assert.throws(() => api.shoppingSyncDesiredRows([{item_key:'generated:x',name:'A',unit:'g',quantity:1},{item_key:'generated:x',name:'A',unit:'g',quantity:1}]), /repetida/i);
  }],
  ['genera claves de idempotencia con caracteres aceptados por SQL y con prefijo de operación', () => {
    const key = api.makeShoppingSyncOperationKey();
    assert.match(key, /^e61-shopping-sync:[A-Za-z0-9:_-]{1,180}$/);
    assert.ok(key.length >= 8 && key.length <= 200);
  }],
  ['la confirmación de sincronización semanal invoca una sola RPC, sin escrituras directas por fila', () => {
    const confirm = source.slice(source.indexOf('async function confirmShoppingProposal'), source.indexOf('function exportShoppingCsv'));
    assert.match(confirm, /rpc\('nutrition_apply_weekly_shopping_sync_e61'/);
    assert.match(confirm, /p_expected_rows:proposal\.atomicExpectedRows/);
    assert.match(confirm, /p_desired_rows:proposal\.atomicDesiredRows/);
    assert.match(confirm, /p_update_purchased:updatePurchased/);
    assert.doesNotMatch(confirm, /\.from\('nutrition_shopping_items'\)\.(?:insert|upsert|update|delete)\(/);
  }],
  ['la propuesta conserva la misma clave y el mismo booleano si la respuesta de la RPC es ambigua', () => {
    const confirm = source.slice(source.indexOf('async function confirmShoppingProposal'), source.indexOf('function exportShoppingCsv'));
    assert.match(confirm, /if\(!proposal\.operationKey\)\s*\{\s*proposal\.operationKey=makeShoppingSyncOperationKey\(\)/);
    assert.match(confirm, /proposal\.operationUpdatePurchased/);
    assert.match(confirm, /proposal\.operationAttempted===true/);
    assert.match(confirm, /Reintentar \/ comprobar resultado/);
    assert.match(confirm, /conservé la misma clave de operación/i);
  }],
  ['el RPC reserva la clave y devuelve el resultado previo antes de exigir que el snapshot siga idéntico', () => {
    const idempotencyStart = migration.indexOf('select * into v_prior');
    const staleCheck = migration.indexOf('if v_expected_normalized is distinct from v_actual');
    assert.ok(idempotencyStart >= 0 && staleCheck > idempotencyStart);
    assert.match(migration, /unique\(user_id, operation_key\)/);
    assert.match(migration, /request_fingerprint/);
    assert.match(migration, /return v_prior\.result \|\| jsonb_build_object\('replayed',true\)/);
  }],
  ['la RPC bloquea la lista de la cuenta/semana y verifica el estado esperado antes de mutar', () => {
    assert.match(migration, /auth\.uid\(\)/);
    assert.match(migration, /where s\.user_id=v_uid and s\.week_start=p_week_start[\s\S]*?for update/);
    assert.match(migration, /v_expected_normalized is distinct from v_actual[\s\S]*?errcode='40001'/);
    assert.match(migration, /pg_column_size\(p_expected_rows\)/);
    assert.match(migration, /v_desired_count > 2000/);
    assert.match(migration, /pg_advisory_xact_lock\(hashtext\(v_uid::text\), hashtext\(p_week_start::text\)\)/);
    assert.match(migration, /'preserved_manual_count',v_manual_active/);
    assert.match(migration, /'matched_manual_count',v_preserved_manual/);
    assert.doesNotMatch(migration, /v_manual_preserved/);
    assert.match(migration, /'preserved_manual_count',v_manual_active/);
    assert.match(migration, /'matched_manual_count',v_preserved_manual/);
    assert.doesNotMatch(migration, /v_manual_preserved/);
  }],
  ['el servidor valida límites, cantidades, unidades, preparación y claves repetidas sin aceptar el diff del cliente', () => {
    assert.match(migration, /v_key_item not like 'generated:%'/);
    assert.match(migration, /v_quantity\s*>\s*1000000/);
    assert.match(migration, /v_prep not in \('raw','cooked','prepared','unspecified'\)/);
    assert.match(migration, /v_key_item=any\(v_seen_keys\)/);
    assert.match(migration, /jsonb_typeof\(sm\.value\) is distinct from 'string'/);
    assert.match(migration, /pg_advisory_xact_lock\(hashtext\(v_uid::text\), hashtext\(p_week_start::text\)\)/);
    assert.match(migration, /select distinct sm\.meal_id[\s\S]*?jsonb_array_elements_text/);
    assert.match(migration, /Recompute and apply the diff on the server/);
  }],
  ['la migración revoca acceso al ledger, habilita solo la RPC para authenticated y usa search_path acotado', () => {
    assert.match(migration, /alter table public\.nutrition_shopping_sync_operations_e61 enable row level security/i);
    assert.match(migration, /revoke all privileges on table public\.nutrition_shopping_sync_operations_e61 from public, anon, authenticated/i);
    assert.match(migration, /security definer[\s\S]*?set search_path = pg_catalog, public/i);
    assert.match(migration, /revoke all on function public\.nutrition_apply_weekly_shopping_sync_e61[\s\S]*?from public, anon, authenticated/i);
    assert.match(migration, /grant execute on function public\.nutrition_apply_weekly_shopping_sync_e61[\s\S]*?to authenticated/i);
    assert.match(migration, /begin;[\s\S]*commit;/i);
  }],
  ['el postcheck valida RPC, RLS, privilegios de cliente e idempotencia y es de solo lectura', () => {
    for (const check of ['LEDGER_TABLE_EXISTS','LEDGER_RLS_ENABLED','LEDGER_NO_CLIENT_TABLE_PRIVILEGES','LEDGER_IDEMPOTENCY_UNIQUE','RPC_EXISTS_SECURITY_DEFINER_SAFE_PATH','RPC_AUTHENTICATED_EXECUTE_ONLY','SHOPPING_TABLE_UNIQUE_USER_WEEK_ITEM_KEY','SHOPPING_TABLE_RLS_ENABLED','RPC_SERIALIZES_ACCOUNT_WEEK']) assert.match(postcheck, new RegExp(check));
    assert.doesNotMatch(postcheck, /^\s*(?:INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|GRANT|REVOKE|TRUNCATE)\b/im);
  }],
  ['la auditoría E60 es de solo lectura e incluye seguridad de tablas, políticas, funciones y roles', () => {
    assert.match(audit, /pg_policies/);
    assert.match(audit, /has_table_privilege/);
    assert.match(audit, /has_function_privilege/);
    assert.match(audit, /aclexplode/);
    assert.match(audit, /nutrition_food_quality_history/);
    assert.match(audit, /nutrition_prepare_recipe_and_consume_pantry_e52/);
    assert.match(audit, /e\.function_name \\|\| '\(' \\|\| coalesce\(pg_get_function_identity_arguments/);
    assert.doesNotMatch(audit, /^\s*(?:INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|GRANT|REVOKE|TRUNCATE)\b/im);
  }],
  ['el módulo conserva el handoff conservador E51 para el Plan de cocina: solo insert de nuevas filas', () => {
    const kitchen = source.slice(source.indexOf('async function confirmKitchenShoppingProposal'), source.indexOf('async function confirmShoppingProposal'));
    assert.match(kitchen, /\.from\('nutrition_shopping_items'\)\.insert\(newRows\)/);
    assert.doesNotMatch(kitchen, /\.upsert\(|\.update\(/);
  }],
  ['el HTML actualiza el cache bust del reconciliador y el SQL se documenta como requisito de E61', () => {
    assert.match(html, /js\/62-nutrition-week-planner-shopping\.js\?v=e61/);
    assert.match(migration, /AgendaFICH E61/);
  }]
];

for (const [name, fn] of tests) {
  fn();
  console.log(`✓ ${name}`);
}
console.log(`E60/E61/E62 shopping sync tests: ${tests.length}/${tests.length} passed.`);
