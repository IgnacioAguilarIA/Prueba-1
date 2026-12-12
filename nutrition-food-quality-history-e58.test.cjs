'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..');
const document={readyState:'loading',addEventListener(){},createElement(){return {set textContent(v){this._text=String(v)},get innerHTML(){return this._text||''}}}};
const window={};
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'js/85-nutrition-food-quality-history-e58.js'),'utf8'),{window,document,Date,String,Array,Object,Number,Math,RegExp,Intl,Set,Error});
const api=window.AgendaNutritionFoodQualityHistoryE58;
const entry={id:12,user_food_id:'f-1',food_name:'Yogur',operation:'updated',changed_by:'u-1',changed_at:'2026-10-22T12:00:00Z',changed_fields:['calories_per_100g','nutrition_quality_status','nutrition_missing_fields','data_source_label'],before_snapshot:{calories_per_100g:100,nutrition_quality_status:'manual_unverified',nutrition_missing_fields:[],data_source_label:'Carga manual'},after_snapshot:{calories_per_100g:120,nutrition_quality_status:'user_verified',nutrition_missing_fields:[],data_source_label:'Etiqueta del envase'}};

test('E58 normaliza operaciones y campos auditados sin confiar en etiquetas arbitrarias',()=>{
 const normalized=api.normalizeEntry(entry);assert.equal(normalized.operationLabel,'Modificación de alimento');assert.deepEqual(JSON.parse(JSON.stringify(normalized.fields)),['calories_per_100g','nutrition_quality_status','nutrition_missing_fields','data_source_label']);
 const unsafe=api.normalizeEntry({...entry,operation:'DROP TABLE',changed_fields:['__proto__','password','calories_per_100g']});assert.equal(unsafe.operation,'updated');assert.deepEqual(JSON.parse(JSON.stringify(unsafe.fields)),['calories_per_100g']);
});
test('E58 produces readable before/after diffs and labels quality states in Spanish',()=>{
 const changes=api.changedRows(entry);assert.equal(changes.length,4);assert.deepEqual(JSON.parse(JSON.stringify(changes[0])),{key:'calories_per_100g',label:'Calorías (kcal/100 g)',before:'100',after:'120'});assert.equal(changes.find(x=>x.key==='nutrition_quality_status').before,'Carga manual sin verificar');assert.equal(changes.find(x=>x.key==='nutrition_quality_status').after,'Revisado personalmente');assert.equal(changes.find(x=>x.key==='nutrition_missing_fields').after,'Ningún nutriente marcado como faltante');
});
test('E58 displays null and empty values as unknown rather than zero',()=>{
 assert.equal(api.formatValue('fiber_per_100g',null),'Sin dato');assert.equal(api.formatValue('nutrition_missing_fields',[]),'Ningún nutriente marcado como faltante');assert.equal(api.formatValue('calories_per_100g',0),'0');
});
test('E58 reads only allowlisted audit fields through user-scoped persistence and bounded history',()=>{
 const source=fs.readFileSync(path.join(ROOT,'js/49-nutrition-persistence.js'),'utf8');const a=source.indexOf('async function loadFoodQualityHistory');const b=source.indexOf('function installHooks',a);assert.ok(a>=0&&b>a);const fn=source.slice(a,b);
 assert.match(fn,/currentUserId\(\)/);assert.match(fn,/from\('nutrition_food_quality_history'\)/);assert.match(fn,/\.eq\('user_id',uid\)/);assert.match(fn,/\.eq\('user_food_id',foodId\)/);assert.match(fn,/Math\.min\(100/);assert.match(fn,/assertSameUser\(uid\)/);assert.match(fn,/sql\/37-nutrition-food-quality-history-e58\.sql/);
});
test('E58 SQL uses owner-scoped RLS and denies direct client writes to the audit ledger',()=>{
 const sql=fs.readFileSync(path.join(ROOT,'sql/37-nutrition-food-quality-history-e58.sql'),'utf8');
 assert.match(sql,/alter table public\.nutrition_food_quality_history enable row level security/i);assert.match(sql,/using \(auth\.uid\(\) = user_id\)/i);assert.match(sql,/revoke all privileges on table public\.nutrition_food_quality_history from public, anon, authenticated/i);assert.match(sql,/grant select on table public\.nutrition_food_quality_history to authenticated/i);assert.match(sql,/security definer/i);assert.match(sql,/set search_path = pg_catalog, public/i);assert.match(sql,/after insert or update or delete on public\.user_foods/i);assert.match(sql,/pg_trigger_depth\(\) > 1/i);
});
test('E58 postcheck covers RLS, read-only client privileges, anonymous denial and trigger state',()=>{
 const sql=fs.readFileSync(path.join(ROOT,'sql/38-nutrition-food-quality-history-postcheck-e58.sql'),'utf8');for(const token of ['HISTORY_TABLE_EXISTS','RLS_ENABLED','OWNER_SELECT_POLICY','AUTHENTICATED_SELECT_ONLY','ANON_NO_ACCESS','AUDIT_TRIGGER_ENABLED','TRIGGER_FUNCTION_SECURITY_DEFINER_SAFE_SEARCH_PATH'])assert.ok(sql.includes(token),`missing ${token}`);assert.doesNotMatch(sql,/\b(insert into|update public\.|delete from|create table|alter table|grant |revoke )/i);
});
test('E58 report and index expose per-food and global history controls',()=>{
 const report=fs.readFileSync(path.join(ROOT,'js/65-nutrition-quality-report.js'),'utf8');const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
 assert.match(report,/data-food-history=/);assert.match(report,/data-food-history-owner=/);assert.match(report,/nutritionQualityOpenChangeHistory/);assert.match(html,/85-nutrition-food-quality-history-e58\.js\?v=e59/);assert.match(html,/138-nutrition-food-quality-history-e58\.css\?v=e58/);assert.match(html,/139-nutrition-food-quality-history-pagination-e59\.css\?v=e59/);
});
