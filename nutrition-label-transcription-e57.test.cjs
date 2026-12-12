'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..');
const document={createElement(){return {set textContent(v){this._text=String(v)},get innerHTML(){return this._text||''}}}};
const window={};
vm.runInNewContext(fs.readFileSync(path.join(ROOT,'js/84-nutrition-label-transcription-e57.js'),'utf8'),{window,document,URL,Date,String,Array,Object,Number,Math,RegExp,Intl,Set,Error});
const api=window.AgendaNutritionLabelTranscriptionE57;
const food={id:'food-1',user_id:'user-a',updated_at:'2026-10-22T12:00:00Z',name:'Yogur natural',brand:'Marca Norte',source:'open_food_facts',data_source_label:'Open Food Facts',data_source_url:'https://world.openfoodfacts.org/product/123',nutrition_quality_status:'source_complete',nutrition_missing_fields:[],calories_per_100g:151,protein_per_100g:3,carbs_per_100g:31,fat_per_100g:1,fiber_per_100g:4};
function input(overrides={}){return {basis:'100g',portionGrams:100,values:{calories_per_100g:'160',protein_per_100g:'4',carbs_per_100g:'30',fat_per_100g:'1.5',fiber_per_100g:'4'},notReported:[],sourceLabel:'Etiqueta del envase',sourceUrl:'',...overrides}}
test('E57 convierte valores por porción a valores por 100 g sin alterar el resultado de base',()=>{
 const result=api.normalizeTranscription(input({basis:'portion',portionGrams:'50',values:{calories_per_100g:'75',protein_per_100g:'2',carbs_per_100g:'15',fat_per_100g:'0.5',fiber_per_100g:'2'}}),food);
 assert.deepEqual(JSON.parse(JSON.stringify(result.valuesPer100g)),{calories_per_100g:150,protein_per_100g:4,carbs_per_100g:30,fat_per_100g:1,fiber_per_100g:4});
 assert.equal(result.status,'user_verified');assert.equal(result.missingFields.length,0);
});
test('E57 keeps an undisclosed nutrient as unknown for this source and does not turn it into zero',()=>{
 const result=api.normalizeTranscription(input({notReported:['fiber_per_100g']}),food);
 assert.equal(result.valuesPer100g.fiber_per_100g,4);assert.deepEqual(JSON.parse(JSON.stringify(result.missingFields)),['Fibra g']);assert.equal(result.status,'incomplete');assert.equal(result.verifiedAt,null);
});
test('E57 blocks blank, negative, non-numeric and implausibly high normalized values',()=>{
 for(const bad of ['', '-1', 'NaN', 'abc', '1001']) assert.throws(()=>api.normalizeTranscription(input({values:{...input().values,calories_per_100g:bad}}),food));
 assert.throws(()=>api.normalizeTranscription(input({basis:'portion',portionGrams:50,values:{...input().values,calories_per_100g:600}}),food),/supera el límite/);
 assert.throws(()=>api.normalizeTranscription(input({basis:'portion',portionGrams:0}),food),/peso de una porción/);
});
test('E57 normalizes decimal comma, preserves explicit zero and rejects unsafe source URLs',()=>{
 const result=api.normalizeTranscription(input({values:{calories_per_100g:'0',protein_per_100g:'3,5',carbs_per_100g:'30',fat_per_100g:'1',fiber_per_100g:'2'}}),food);
 assert.equal(result.valuesPer100g.calories_per_100g,0);assert.equal(result.valuesPer100g.protein_per_100g,3.5);
 assert.throws(()=>api.normalizeTranscription(input({sourceUrl:'javascript:alert(1)'}),food),/http/);
});
test('E57 surfaces energy/macronutrient disagreement before allowing correction',()=>{
 const result=api.normalizeTranscription(input({values:{calories_per_100g:'800',protein_per_100g:'2',carbs_per_100g:'2',fat_per_100g:'2',fiber_per_100g:'1'}}),food);
 assert.ok(result.warnings.some(w=>w.includes('difiere de una estimación')));
});
test('E57 persistence method uses owner scope, exact reviewed snapshot and conditional updated_at write',()=>{
 const js=fs.readFileSync(path.join(ROOT,'js/49-nutrition-persistence.js'),'utf8');const start=js.indexOf('async function applyNutritionLabelTranscription');const end=js.indexOf('function installHooks',start);assert.ok(start>=0&&end>start);const fn=js.slice(start,end);
 assert.match(fn,/eq\('id',String\(userFoodId\)\)\.eq\('user_id',uid\)/);assert.match(fn,/eq\('updated_at',before\.updated_at\)/);assert.match(fn,/nutrition_missing_fields:missing/);assert.match(fn,/missing\.length\?'incomplete':'user_verified'/);assert.match(fn,/if\(!data\)throw new Error\('La ficha cambió justo antes de guardar/);
});
test('E57 is wired into the review workbench without introducing a SQL migration',()=>{
 const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');const report=fs.readFileSync(path.join(ROOT,'js/65-nutrition-quality-report.js'),'utf8');
 assert.match(html,/84-nutrition-label-transcription-e57\.js\?v=e57/);assert.match(html,/137-nutrition-label-transcription-e57\.css\?v=e57/);assert.match(report,/data-label-correction=/);assert.match(report,/AgendaNutritionLabelTranscriptionE57/);
 assert.ok(!fs.readdirSync(path.join(ROOT,'sql')).some(file=>/e57/i.test(file)),'No SQL migration should be added for E57');
});
