'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const shoppingSource = fs.readFileSync(path.join(root, 'js/62-nutrition-week-planner-shopping.js'), 'utf8');
const kitchenSource = fs.readFileSync(path.join(root, 'js/80-nutrition-kitchen-planner-e48.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/131-nutrition-kitchen-shopping-handoff-e51.css'), 'utf8');
const auditSql = fs.readFileSync(path.join(root, 'sql/33-nutrition-production-security-audit-e50.sql'), 'utf8');
const pantry = {
  normalize(value) { return String(value ?? '').trim().toLocaleLowerCase('es-AR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, ' '); },
  canonicalUnit(value) { const x=this.normalize(value); return ({gramo:'g',gramos:'g',g:'g',kilogramo:'kg',kilogramos:'kg',kg:'kg',mililitro:'ml',mililitros:'ml',ml:'ml',litro:'l',litros:'l',l:'l',unidad:'unit',unidades:'unit',unit:'unit'})[x] || x; },
  dimension(unit) { const u=this.canonicalUnit(unit); return ['g','kg'].includes(u)?'mass':['ml','l'].includes(u)?'volume':u==='unit'?'count':`custom:${u}`; },
  factor(unit) { return ['kg','l'].includes(this.canonicalUnit(unit))?1000:1; }
};
const window = { AgendaNutritionPantry: pantry };
const document = { readyState: 'loading', addEventListener() {}, getElementById() { return null; } };
const context = { window, document, Intl, Date, Map, Set, String, Number, Math, Array, Object, RegExp, Error, JSON, Promise, console, Blob, URL, setTimeout() {}, clearTimeout() {} };
vm.runInNewContext(shoppingSource, context);
const api = window.AgendaNutritionPlanner;
assert.ok(api, 'El módulo de la lista de compras debe exponer su API pura.');

test('E50/E51 carga recursos con la versión correcta y añade el puente solo a Alimentación', () => {
  assert.match(html, /js\/62-nutrition-week-planner-shopping\.js\?v=e(?:51|61)/);
  assert.match(html, /css\/131-nutrition-kitchen-shopping-handoff-e51\.css\?v=e51/);
  assert.match(html, /80-nutrition-kitchen-planner-e48\.js\?v=e51/);
  assert.ok(html.indexOf('62-nutrition-week-planner-shopping.js?v=e61') < html.indexOf('80-nutrition-kitchen-planner-e48.js?v=e51'));
  assert.match(kitchenSource, /openShopping\(\{\s*kitchenSource:\s*context\s*\}\)/);
  assert.match(css, /@media\s*\(max-width:\s*620px\)/);
  assert.match(css, /forced-colors:\s*active/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(shoppingSource, /AgendaWorkout|workoutPanel|timerPanel|trainingRoutine/);
});

test('Convierte faltantes de varias recetas en filas y consolida ingredientes equivalentes', () => {
  const result = api.kitchenPlanToShoppingRows({
    shortages: [
      { name: 'Harina', quantity: 500, unit: 'g', sources: ['Tarta'], sourceRecipeIds: ['r1'] },
      { name: 'Harina', quantity: 0.25, unit: 'kg', sources: ['Pan'], sourceRecipeIds: ['r2'] },
      { name: 'Leche', quantity: 300, unit: 'ml', sources: ['Salsa'], sourceRecipeIds: ['r3'] }
    ],
    unknown: []
  });
  assert.equal(result.rows.length, 2, 'Harina en g/kg se agrupa como una sola identidad física.');
  const flour = result.rows.find(row => row.name === 'Harina');
  assert.equal(flour.quantity, 750, 'Las cantidades kg y g deben sumarse en la misma unidad base.');
  assert.equal(flour.unit, 'g');
  assert.deepEqual(Array.from(flour.source_meals), ['r1', 'r2']);
  assert.deepEqual(Array.from(flour.recipe_names), ['Tarta', 'Pan']);
  assert.equal(result.rows.find(row => row.name === 'Leche').quantity, 300);
  assert.equal(result.omittedUnidentifiable, 0);
});

test('Un ingrediente desconocido de una receta hace que el total consolidado requiera revisión', () => {
  const result = api.kitchenPlanToShoppingRows({
    shortages: [{ name: 'Avena', quantity: 100, unit: 'g', sources: ['Receta A'], sourceRecipeIds: ['a'] }],
    unknown: [{ name: 'Avena', unit: 'g', recipeName: 'Receta B', recipeId: 'b', reason: 'Cantidad desconocida' }]
  });
  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0].quantity_known, false);
  assert.equal(result.rows[0].quantity, 0);
  assert.deepEqual(Array.from(result.rows[0].source_meals).sort(), ['a', 'b']);
  assert.deepEqual(Array.from(result.rows[0].recipe_names).sort(), ['Receta A', 'Receta B']);
});

test('Descarta valores incompatibles con los límites de la tabla sin truncar nombres ni marcas', () => {
  const result = api.kitchenPlanToShoppingRows({shortages:[
    {name:'Harina',quantity:1000001,unit:'g',sourceRecipeIds:['a']},
    {name:'X'.repeat(241),quantity:10,unit:'g',sourceRecipeIds:['b']},
    {name:'Leche',brand:'M'.repeat(161),quantity:10,unit:'ml',sourceRecipeIds:['c']},
    {name:'Avena',quantity:100,unit:'g',sourceRecipeIds:['d']}
  ],unknown:[]});
  assert.equal(result.rows.length,1);
  assert.equal(result.rows[0].name,'Avena');
  assert.equal(result.omittedUnidentifiable,3);
});

test('No mezcla productos de otra marca, preparación o unidad no convertible', () => {
  const result = api.kitchenPlanToShoppingRows({shortages:[
    {name:'Leche',brand:'A',quantity:1,unit:'l',preparation:'unspecified',sourceRecipeIds:['1']},
    {name:'Leche',brand:'B',quantity:1,unit:'l',preparation:'unspecified',sourceRecipeIds:['2']},
    {name:'Arroz',quantity:2,unit:'porciones',preparation:'cooked',sourceRecipeIds:['3']},
    {name:'Arroz',quantity:1,unit:'kg',preparation:'raw',sourceRecipeIds:['4']}
  ],unknown:[]});
  assert.equal(result.rows.length, 4);
});

test('Vista previa preserva productos existentes y archivados: solo propone nuevas filas', () => {
  const desired = [
    {item_key:'new',name:'Harina',brand:'',quantity:100,quantity_known:true,unit:'g',preparation_state:'unspecified',source:'generated',active:true},
    {item_key:'stocked',name:'Avena',brand:'Marca X',quantity:100,quantity_known:true,unit:'g',preparation_state:'unspecified',source:'generated',active:true},
    {item_key:'unknown',name:'Sal',brand:'',quantity:0,quantity_known:false,unit:'g',preparation_state:'unspecified',source:'generated',active:true}
  ];
  const existing = [
    {id:'1',item_key:'old-oats',name:'Avena',brand:'Marca X',quantity:1,quantity_known:true,unit:'kg',preparation_state:'unspecified',source:'manual',checked:true,active:true},
    {id:'2',item_key:'archived-salt',name:'Pimienta',brand:'',quantity:1,quantity_known:true,unit:'g',preparation_state:'unspecified',source:'generated',checked:false,active:false}
  ];
  const preview = api.buildKitchenShoppingPreview(existing, desired);
  assert.equal(preview.added.length, 2, 'Harina y Sal se agregan; avena compatible encuentra una compra existente.');
  assert.equal(preview.matches.length, 1);
  assert.equal(preview.matches[0].reason, 'manual');
  assert.equal(preview.archivedMatches.length, 0, 'No reactiva filas archivadas por su cuenta.');
  assert.equal(preview.updated.length, 0);
  assert.equal(preview.reactivated.length, 0);
  assert.equal(preview.archive.length, 0);
  assert.equal(preview.hasChanges, true);
  assert.equal(existing[0].quantity, 1, 'No muta el registro existente.');
  const exactOnly = api.buildKitchenShoppingPreview([], [desired[0]]);
  assert.equal(exactOnly.added.length, 1);
});

test('Sin faltantes nuevos, la vista previa no propone escritura ni revive productos archivados', () => {
  const existing = [{id:'old',item_key:'x',name:'Leche',brand:'',quantity:1,unit:'l',preparation_state:'unspecified',source:'generated',checked:false,active:false}];
  const desired = [{item_key:'new',name:'Leche',brand:'',quantity:500,quantity_known:true,unit:'ml',preparation_state:'unspecified',source:'generated',active:true}];
  const preview = api.buildKitchenShoppingPreview(existing, desired);
  assert.equal(preview.hasChanges, false);
  assert.equal(preview.added.length, 0);
  assert.equal(preview.archivedMatches.length, 1);
  assert.equal(preview.reactivated.length, 0);
  assert.equal(existing[0].active, false);
  const empty = api.buildKitchenShoppingPreview([], []);
  assert.equal(empty.hasChanges, false);
  assert.equal(empty.added.length, 0);
});

test('El código de confirmación usa inserción protegida, nunca upsert/update de productos existentes', () => {
  const kitchenConfirm = shoppingSource.slice(shoppingSource.indexOf('async function confirmKitchenShoppingProposal'), shoppingSource.indexOf('async function confirmShoppingProposal'));
  assert.match(kitchenConfirm, /\.from\('nutrition_shopping_items'\)\.insert\(newRows\)/);
  assert.doesNotMatch(kitchenConfirm, /\.upsert\(|\.update\(/);
  assert.match(kitchenConfirm, /fresh\.kitchenSignature!==proposal\.kitchenSignature/);
  assert.match(kitchenConfirm, /fresh\.existingSignature!==proposal\.existingSignature/);
  assert.match(kitchenConfirm, /assertOwner\(owner\)/);
  assert.match(kitchenConfirm, /clearShoppingPreview\(\)/);
});

test('Auditoría E50 es de solo lectura y consulta políticas, RLS y privilegios', () => {
  assert.match(auditSql, /pg_policies/);
  assert.match(auditSql, /relrowsecurity/);
  assert.match(auditSql, /has_table_privilege/);
  assert.match(auditSql, /aclexplode/);
  assert.match(auditSql, /nutrition_shopping_items/);
  assert.match(auditSql, /nutrition_pantry_items/);
  assert.match(auditSql, /nutrition_meal_shortcuts/);
  assert.match(auditSql, /auth\.uid/);
  assert.doesNotMatch(auditSql, /^\s*(?:INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|GRANT|REVOKE|TRUNCATE)\b/im, 'La consulta debe ser solo lectura.');
});

test('E50 deja claro que el CSV anterior solo verificó índices, no seguridad RLS', () => {
  const guide = fs.readFileSync(path.join(root, 'docs', 'HISTORIAL-ETAPAS.md'), 'utf8');
  assert.match(guide, /índices/i);
  assert.match(guide, /no mostraba las políticas RLS/i);
  assert.match(guide, /sql\/33-nutrition-production-security-audit-e50\.sql/);
  assert.match(guide, /dos cuentas/i);
});
