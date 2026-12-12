'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..');
const js=fs.readFileSync(path.join(ROOT,'js/83-nutrition-food-quality-e54.js'),'utf8');
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const css=fs.readFileSync(path.join(ROOT,'css/134-nutrition-food-quality-e54.css'),'utf8');
const advanced=fs.readFileSync(path.join(ROOT,'js/58-nutrition-advanced.js'),'utf8');
const autocomplete=fs.readFileSync(path.join(ROOT,'js/50-nutrition-food-autocomplete.js'),'utf8');
function loadApi(){
  const window={};
  const document={createElement(){return {set textContent(v){this._text=v},get innerHTML(){return String(this._text??'')}}}};
  vm.runInNewContext(js,{window,document,Date,Math,Number,String,JSON,Array,Object,Set,Map,RegExp,Promise});
  return window.AgendaNutritionFoodQualityE54;
}
const api=loadApi();
const food=(overrides={})=>({name:'Harina integral',brand:'Molino Norte',source:'Mis alimentos',sourceType:'user_food',userFoodId:'u1',preparationState:'unspecified',unit:'g',calories:340,protein:12,carbs:70,fat:2,fiber:8,nutritionQualityStatus:'user_verified',nutritionMissing:[],...overrides});

test('E54 está integrado una sola vez y limitado a Alimentación',()=>{
  assert.match(html,/134-nutrition-food-quality-e54\.css\?v=e54/);
  assert.match(html,/83-nutrition-food-quality-e54\.js\?v=e54/);
  assert.match(html,/50-nutrition-food-autocomplete\.js\?v=e54/);
  assert.match(html,/58-nutrition-advanced\.js\?v=e54/);
  assert.equal((html.match(/83-nutrition-food-quality-e54\.js/g)||[]).length,1);
  assert.match(advanced,/qualityGate\?\.beforeSave/);
  assert.match(autocomplete,/AgendaNutritionFoodQualityE54\?\.qualityBadge/);
  assert.match(css,/#nutritionAdvancedModal \.nutrition-food-e54-review/);
  assert.doesNotMatch(css,/(^|\n)body\s*\{/);
});

test('normalizes accents, punctuation and repeated whitespace in Spanish names',()=>{
  assert.equal(api.normalize('  Harína   ÍNTEGRAL '),'harina integral');
  assert.equal(api.nameSimilarity('Harína integral','harina integral'),1);
});

test('finds exact name and compatible brand/preparation as a high-confidence duplicate',()=>{
  const target=food({userFoodId:null,brand:'Molino Norte'});
  const match=api.classifyCandidate(target,food({userFoodId:'u2'}));
  assert.equal(match.kind,'exact');
  assert.equal(match.label,'Coincidencia de nombre');
  assert.equal(match.score,1);
});

test('does not mislabel different brand, cooking state or unit as identical',()=>{
  const target=food({userFoodId:null});
  assert.equal(api.classifyCandidate(target,food({brand:'Marca Sur'})).kind,'brand-variant');
  assert.equal(api.classifyCandidate({...target,preparationState:'raw'},food({preparationState:'cooked'})).kind,'prep-variant');
  assert.equal(api.classifyCandidate(target,food({unit:'ml'})).kind,'unit-variant');
});

test('uses conservative fuzzy matching and ignores unrelated/ambiguous short names',()=>{
  const target=food({name:'Yogur natural',userFoodId:null,brand:'',preparationState:'unspecified'});
  const typo=api.classifyCandidate(target,food({name:'Yogur naturál',brand:'',userFoodId:'u2'}));
  assert.ok(typo&&typo.score>=0.84);
  assert.equal(api.classifyCandidate(food({name:'Pan',userFoodId:null}),food({name:'Paz',userFoodId:'u2'})),null);
  assert.equal(api.classifyCandidate(target,food({name:'Carne vacuna',userFoodId:'u2'})),null);
});

test('excludes the record currently being edited and deduplicates source rows',()=>{
  const current=food({userFoodId:'u1'}),other=food({userFoodId:'u2'});
  const results=api.findCandidates(current,[current,other,other],'u1');
  assert.equal(results.length,1);
  assert.equal(results[0].food.userFoodId,'u2');
});

test('compares nutritional values without merging or rewriting either entry',()=>{
  const target=food({userFoodId:null,calories:380,protein:13});
  const candidate=food({userFoodId:'u2',calories:300,protein:13});
  const before=JSON.stringify([target,candidate]);
  const result=api.classifyCandidate(target,candidate);
  assert.ok(result.nutritionDiffs.some(x=>x.includes('kcal')));
  assert.equal(JSON.stringify([target,candidate]),before);
});

test('shows honest provenance/status badges and distinguishes unverified from user-verified',()=>{
  assert.equal(api.qualityBadge(food({nutritionQualityStatus:'user_verified'})).key,'verified');
  assert.equal(api.qualityBadge(food({nutritionQualityStatus:'incomplete',nutritionMissing:['proteínas']})).key,'incomplete');
  assert.equal(api.qualityBadge(food({nutritionQualityStatus:'source_complete'})).key,'source');
  assert.match(api.qualityBadge(food({nutritionQualityStatus:'source_complete'})).detail,/no están verificados/);
  assert.equal(api.qualityBadge(food({nutritionQualityStatus:'manual_unverified'})).key,'manual');
});


test('confirmation signature changes when brand, preparation or nutrients change',()=>{
  const base=food({userFoodId:null});
  const sig=api.signature(base,'account-1');
  assert.notEqual(api.signature({...base,brand:'Otra marca'},'account-1'),sig);
  assert.notEqual(api.signature({...base,preparationState:'cooked'},'account-1'),sig);
  assert.notEqual(api.signature({...base,protein:15},'account-1'),sig);
  assert.notEqual(api.signature(base,'account-2'),sig);
});

test('E54 performs no direct writes or destructive storage operations',()=>{
  assert.doesNotMatch(js,/\.from\(['"]user_foods['"]\)\.(insert|update|upsert|delete|truncate)/i);
  assert.doesNotMatch(js,/localStorage|sessionStorage|AgendaNutritionData\.saveUserFood/);
  assert.match(js,/AgendaNutritionData/);
});
