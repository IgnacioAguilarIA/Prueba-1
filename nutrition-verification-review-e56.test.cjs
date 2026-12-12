'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..');
const document={readyState:'loading',addEventListener(){},createElement(){return {set textContent(v){this._text=String(v)},get innerHTML(){return this._text||''}}}};
const window={};
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'js/65-nutrition-quality-report.js'),'utf8'),{window,document,URL,Blob,Date,String,Array,Object,Number,Math,RegExp,Intl,console,setTimeout,clearTimeout});
const api=window.AgendaNutritionQualityReports;
const base={id:'food-1',updated_at:'2026-10-21T12:00:00Z',name:'Arroz integral',brand:'Marca Norte',source:'manual',data_source_label:'Etiqueta del envase',data_source_url:'https://example.test/arroz',nutrition_quality_status:'manual_unverified',nutrition_missing_fields:[],calories_per_100g:151,protein_per_100g:3,carbs_per_100g:31,fat_per_100g:1,fiber_per_100g:4};

test('E56 expone un resumen de verificación completo y la instantánea incluye fecha, origen y nutrientes',()=>{
 const readiness=api.verificationReadiness({...base});
 assert.equal(readiness.ok,true);assert.equal(readiness.blockers.length,0);assert.equal(readiness.metrics.length,5);
 const snapshot=api.verificationSnapshot({...base});
 assert.equal(snapshot.id,'food-1');assert.equal(snapshot.updated_at,base.updated_at);assert.equal(snapshot.data_source_url,base.data_source_url);assert.equal(snapshot.calories_per_100g,151);assert.equal(snapshot.fiber_per_100g,4);
});
test('E56 bloquea la verificación si faltan campos marcados como desconocidos',()=>{
 const result=api.verificationReadiness({...base,nutrition_missing_fields:['fibra']});
 assert.equal(result.ok,false);assert.ok(result.blockers.some(x=>/fibra/i.test(x)));
});
test('E56 bloquea valores negativos o no numéricos antes de permitir verificar',()=>{
 const negative=api.verificationReadiness({...base,calories_per_100g:-5});
 const invalid=api.verificationReadiness({...base,protein_per_100g:'no es número'});
 assert.equal(negative.ok,false);assert.ok(negative.blockers.some(x=>/negativo/i.test(x)));
 assert.equal(invalid.ok,false);assert.ok(invalid.blockers.some(x=>/no es numérico/i.test(x)));
});
test('E56 exige valores numéricos para los cinco campos de la ficha y fecha de actualización',()=>{
 assert.equal(api.verificationReadiness({...base,fiber_per_100g:null}).ok,false);
 assert.equal(api.verificationReadiness({...base,updated_at:null}).ok,false);
});
test('E56 permite abrir la revisión con advertencias visibles cuando no hay errores bloqueantes',()=>{
 const result=api.verificationReadiness({...base,calories_per_100g:700,protein_per_100g:2,carbs_per_100g:2,fat_per_100g:2});
 assert.equal(result.ok,true);assert.ok(result.warnings.some(x=>x.code==='energy_macro_mismatch'));
});
test('E56 integra diálogo, consentimiento explícito y control de concurrencia en el informe',()=>{
 const js=fs.readFileSync(path.join(ROOT,'js/65-nutrition-quality-report.js'),'utf8');
 assert.match(js,/role="dialog" aria-modal="true"/);assert.match(js,/nutritionQualityVerifyAcknowledged/);assert.match(js,/expectedSnapshot:verificationSnapshot\(food\)/);
 assert.match(js,/expectedSnapshot:verificationSnapshot\(food\)/);
 const persistence=fs.readFileSync(path.join(ROOT,'js/49-nutrition-persistence.js'),'utf8');assert.match(persistence,/El alimento cambió desde que abriste el informe/);assert.match(js,/nutrition-quality-verify-warnings/);
});
test('E56 usa actualización condicionada a id, usuario y updated_at para impedir confirmar una instantánea antigua',()=>{
 const persistence=fs.readFileSync(path.join(ROOT,'js/49-nutrition-persistence.js'),'utf8');
 const start=persistence.indexOf('async function markUserFoodVerified');const end=persistence.indexOf('function installHooks',start);const body=persistence.slice(start,end);
 assert.match(body,/expectedSnapshot/);assert.match(body,/nutrition_missing_fields,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g/);
 assert.match(body,/\.eq\('id',String\(userFoodId\)\)\.eq\('user_id',uid\)\.eq\('updated_at',before\.updated_at\)/);
 assert.match(body,/if\(!data\)throw new Error\('El alimento se modificó justo antes de guardar la revisión/);
});
test('E56 invalida la caché de informe y agrega CSS aislado sin migración SQL nueva',()=>{
 const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');const css=fs.readFileSync(path.join(ROOT,'css/136-nutrition-verification-review-e56.css'),'utf8');
 assert.match(html,/49-nutrition-persistence\.js\?v=e87\.8/);assert.match(html,/65-nutrition-quality-report\.js\?v=e57/);assert.match(html,/136-nutrition-verification-review-e56\.css\?v=e56/);assert.match(html,/84-nutrition-label-transcription-e57\.js\?v=e57/);assert.match(html,/137-nutrition-label-transcription-e57\.css\?v=e57/);
 assert.match(css,/prefers-reduced-motion/);assert.match(css,/forced-colors/);assert.match(css,/nutrition-quality-verify-backdrop/);
});
