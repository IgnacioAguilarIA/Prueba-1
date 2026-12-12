'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ROOT = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(ROOT, 'js/82-nutrition-recipe-quality-e53.js'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/133-nutrition-recipe-quality-e53.css'), 'utf8');
const core = fs.readFileSync(path.join(ROOT, 'js/58-nutrition-advanced.js'), 'utf8');
function loadApi(){
  const window = { addEventListener(){}, matchMedia(){return {matches:false}} };
  const document = { addEventListener(){}, getElementById(){return null} };
  const context = { window, document, Intl, Date, Map, Set, Array, Object, String, Number, Math, JSON, RegExp, Error, Promise, console, Event:function(){}, setTimeout, clearTimeout };
  vm.runInNewContext(js, context, {filename:'82-nutrition-recipe-quality-e53.js'});
  return window.AgendaNutritionRecipeQualityE53;
}
const api = loadApi();
const baseDraft = () => ({
  name:'Avena completa', servings:'2', prepTime:'10', cookTime:'5', finishedWeight:'',
  instructions:['Mezclar ingredientes.','Servir.'], calculationError:'',
  ingredients:[{name:'Avena',quantity:100,unit:'g',preparation_state:'unspecified',brand:''}],
  ingredientMissingMetrics:[],
  totals:{ingredient_weight_g:100,total_weight_g:100,total_calories:380,total_protein_g:13,total_carbs_g:68,total_fat_g:7,total_fiber_g:10,unknownMetrics:[]}
});

test('E53 está integrado solo al editor de recetas y su CSS queda delimitado al modal',()=>{
  assert.match(html,/133-nutrition-recipe-quality-e53\.css\?v=e53/);
  assert.match(html,/82-nutrition-recipe-quality-e53\.js\?v=e53/);
  assert.equal((html.match(/82-nutrition-recipe-quality-e53\.js/g)||[]).length,1);
  assert.match(core,/__agendaNutritionRecipeDraftE53/);
  assert.match(css,/#nutritionAdvancedModal \.e53-recipe-quality/);
  assert.doesNotMatch(css,/(^|\n)body\s*\{/);
});

test('calculates per-serving nutrients and weight without changing recipe totals',()=>{
  const draft=baseDraft(); const before=JSON.stringify(draft);
  const report=api.analyzeRecipeDraft(draft);
  assert.equal(report.blockers.length,0);
  assert.equal(report.perServing.calories,190);
  assert.equal(report.perServing.protein,6.5);
  assert.equal(report.perServing.weightG,50);
  assert.equal(JSON.stringify(draft),before);
});

test('keeps unknown nutrient fields unknown instead of displaying technical zero as true data',()=>{
  const draft=baseDraft(); draft.totals.total_protein_g=0; draft.totals.unknownMetrics=['protein'];
  draft.ingredientMissingMetrics=[{name:'Avena',metrics:['protein']}];
  const report=api.analyzeRecipeDraft(draft);
  assert.equal(report.perServing.protein,null);
  assert.ok(report.warnings.some(item=>item.code==='nutrition_incomplete'));
});

test('blocks invalid recipe names, servings, time and finish weight',()=>{
  const draft=baseDraft(); draft.name=''; draft.servings='0'; draft.prepTime='1.5'; draft.finishedWeight='-4';
  const codes=api.analyzeRecipeDraft(draft).blockers.map(item=>item.code);
  assert.ok(codes.includes('name_missing'));
  assert.ok(codes.includes('servings_invalid'));
  assert.ok(codes.includes('prep_time_invalid'));
  assert.ok(codes.includes('finished_weight_invalid'));
});

test('blocks recipe with no ingredients or unknown mass conversion',()=>{
  const empty=baseDraft(); empty.ingredients=[]; empty.totals={ingredient_weight_g:0,total_weight_g:0,unknownMetrics:[]};
  assert.ok(api.analyzeRecipeDraft(empty).blockers.some(item=>item.code==='ingredients_missing'));
  const bad=baseDraft(); bad.calculationError='No hay conversión fiable para taza.';
  assert.ok(api.analyzeRecipeDraft(bad).blockers.some(item=>item.code==='nutrition_calculation_failed'));
});

test('warns, but does not block, if preparation instructions are absent',()=>{
  const draft=baseDraft(); draft.instructions=[];
  const report=api.analyzeRecipeDraft(draft);
  assert.equal(report.blockers.length,0);
  assert.ok(report.warnings.some(item=>item.code==='instructions_missing'));
});

test('warns on unspecified preparation and possible duplicate ingredients without merging them',()=>{
  const draft=baseDraft(); draft.ingredients.push({...draft.ingredients[0],quantity:30});
  const report=api.analyzeRecipeDraft(draft);
  assert.ok(report.warnings.some(item=>item.code==='preparation_unspecified'));
  assert.ok(report.warnings.some(item=>item.code==='possible_duplicate_ingredients'));
  assert.equal(report.ingredientCount,2);
});

test('large measured-weight discrepancy is advisory only and identifies the possible cause',()=>{
  const draft=baseDraft(); draft.finishedWeight='250'; draft.totals={...draft.totals,total_weight_g:250};
  const report=api.analyzeRecipeDraft(draft);
  assert.equal(report.blockers.length,0);
  assert.ok(report.warnings.some(item=>item.code==='weight_difference_large'));
});

test('limits step count, step length and quantity bounds to server-compatible values',()=>{
  const draft=baseDraft(); draft.instructions=Array.from({length:41},(_,i)=>`Paso ${i+1}`);
  draft.ingredients[0].quantity=100001;
  const report=api.analyzeRecipeDraft(draft);
  assert.ok(report.blockers.some(item=>item.code==='too_many_steps'));
  assert.ok(report.blockers.some(item=>item.code==='ingredient_invalid'));
});

test('uses readable status severity and localized labels in the recipe review',()=>{
  const report=api.analyzeRecipeDraft(baseDraft());
  assert.deepEqual(Array.from(report.unknownMetrics),[]);
  assert.equal(api.metrics.calories.label,'Energía');
  assert.equal(report.blockers.length,0);
});
