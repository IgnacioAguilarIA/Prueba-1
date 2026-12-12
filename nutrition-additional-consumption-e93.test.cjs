'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

const GROUP='123e4567-e89b-42d3-a456-426614174000';
const ITEM='223e4567-e89b-42d3-a456-426614174001';

function persistenceHarness(initialRows=[]){
  const rows=initialRows.map(row=>({...row}));
  const calls=[];
  let nextId=1;
  const client={from(table){
    const query={table,op:'select',filters:[],selected:'*',payload:null,options:null,inIds:null,then(resolve,reject){
      try{
        let result;
        if(this.op==='select'){
          const data=rows.filter(row=>this.filters.every(filter=>{
            if(filter.kind==='eq')return String(row[filter.key]??'')===String(filter.value);
            if(filter.kind==='like'){const prefix=String(filter.value).replace(/%$/,'');return String(row[filter.key]||'').startsWith(prefix)}
            if(filter.kind==='in')return filter.value.map(String).includes(String(row[filter.key]));
            return true;
          })).map(row=>({...row}));
          result={data,error:null};
        }else if(this.op==='upsert'){
          calls.push({table,rows:this.payload.map(row=>({...row})),options:this.options});
          for(const row of this.payload){
            const index=rows.findIndex(existing=>existing.user_id===row.user_id&&existing.meal_item_id===row.meal_item_id&&existing.consumed_date===row.consumed_date);
            if(index>=0)rows[index]={...rows[index],...row};
            else rows.push({id:`row-${nextId++}`,...row});
          }
          result={data:null,error:null};
        }else if(this.op==='delete'){
          calls.push({table,deleteIds:this.inIds||[]});
          for(let i=rows.length-1;i>=0;i--)if(this.filters.every(filter=>filter.kind!=='eq'||String(rows[i][filter.key]??'')===String(filter.value))&&(!this.inIds||this.inIds.map(String).includes(String(rows[i].id))))rows.splice(i,1);
          result={data:null,error:null};
        }else result={data:null,error:null};
        return Promise.resolve(result).then(resolve,reject);
      }catch(error){return Promise.reject(error).then(resolve,reject)}
    },select(value){this.selected=value;return this},eq(key,value){this.filters.push({kind:'eq',key,value});return this},like(key,value){this.filters.push({kind:'like',key,value});return this},in(key,value){this.inIds=value;this.filters.push({kind:'in',key,value});return this},upsert(payload,options){this.op='upsert';this.payload=payload;this.options=options;return this},delete(){this.op='delete';return this}};
    return query;
  }};
  const dispatched=[];
  const document={readyState:'loading',addEventListener(){},dispatchEvent(event){dispatched.push(event);return true}};
  const window={};
  class CustomEvent{constructor(type,options={}){this.type=type;this.detail=options.detail}}
  const context={window,document,currentUser:{id:'user-1'},ensureSupabase:async()=>client,CustomEvent,Date,Intl,Number,String,Object,Array,Set,Map,Math,JSON,RegExp,Error,Promise,crypto:{randomUUID:()=>ITEM},console:{warn(){},error(){},log(){}}};
  vm.runInNewContext(read('js/49-nutrition-persistence.js'),context);
  return {api:window.AgendaNutritionData,rows,calls,dispatched,context};
}

test('E93 coloca el registro adicional al final de Alimentación y carga su CSS/JS aislados',()=>{
  const html=read('index.html');
  assert.ok(html.indexOf('id="nutritionMealOrderToggle"')<html.indexOf('id="e93AdditionalConsumption"'));
  assert.ok(html.indexOf('id="e93AdditionalConsumption"')<html.indexOf('id="conflictPanel"'));
  assert.match(html,/id="e93OpenAdditionalMeal"[^>]*>＋ Registrar comida/);
  assert.ok(html.indexOf('168-nutrition-actual-consumption-e92.css')<html.indexOf('169-nutrition-additional-consumption-e93.css'));
  assert.ok(html.indexOf('105-nutrition-actual-consumption-e92.js')<html.indexOf('106-nutrition-additional-consumption-e93.js'));
  assert.ok(fs.existsSync(path.join(root,'css/169-nutrition-additional-consumption-e93.css')));
  assert.ok(fs.existsSync(path.join(root,'js/106-nutrition-additional-consumption-e93.js')));
});

test('E93 guarda consumos adicionales en historial con IDs propios y macros según gramos',async()=>{
  const h=persistenceHarness();
  const result=await h.api.saveAdditionalConsumption({groupId:GROUP,title:'Merienda extra',expectedUid:'user-1',items:[{itemId:ITEM,quantityG:150,food:{name:'Yogur natural',brand:'Marca',calories_per_100g:60,protein_per_100g:4,carbs_per_100g:5,fat_per_100g:2,nutritionMissing:[],nutritionQualityStatus:'source_complete',sourceLabel:'Catálogo'}}]});
  assert.equal(result.ok,true);assert.equal(result.saved,1);
  assert.equal(h.rows.length,1);
  const row=h.rows[0];
  assert.equal(row.user_id,'user-1');assert.equal(row.meal_id,'');
  assert.equal(row.meal_item_id,`additional:${GROUP}:${ITEM}`);
  assert.equal(row.meal_title,'Merienda extra');
  assert.equal(row.quantity,150);assert.equal(row.unit,'g');
  assert.equal(row.calories,90);assert.equal(row.protein_g,6);assert.equal(row.carbs_g,7.5);assert.equal(row.fat_g,3);
  assert.equal(row.item_snapshot.entry_type,'additional_consumption');
  assert.equal(row.item_snapshot.additional_group_id,GROUP);
  assert.equal(row.item_snapshot.additional_item_id,ITEM);
  assert.equal(h.calls[0].options.onConflict,'user_id,meal_item_id,consumed_date');
  assert.equal(h.dispatched[0].type,'agenda:nutrition-additional-consumption-changed');
});

test('E93 actualizar grupo conserva IDs existentes y elimina alimentos quitados',async()=>{
  const initial=[
    {id:'row-old-1',user_id:'user-1',consumed_date:'2026-12-12',meal_item_id:`additional:${GROUP}:${ITEM}`},
    {id:'row-old-2',user_id:'user-1',consumed_date:'2026-12-12',meal_item_id:`additional:${GROUP}:323e4567-e89b-42d3-a456-426614174002`}
  ];
  const h=persistenceHarness(initial);
  const result=await h.api.saveAdditionalConsumption({groupId:GROUP,title:'Cena extra',expectedUid:'user-1',items:[{itemId:ITEM,quantityG:80,food:{name:'Pan',calories:250,protein:9,carbs:49,fat:3,nutritionMissing:[]}}]});
  assert.equal(result.saved,1);assert.equal(result.removed,1);
  assert.equal(h.rows.length,1);assert.equal(h.rows[0].meal_title,'Cena extra');
  assert.ok(h.calls.some(call=>Array.isArray(call.deleteIds)&&call.deleteIds.includes('row-old-2')));
});

test('E93 no guarda consumos de otra cuenta ni acepta cantidades fuera de rango',async()=>{
  const h=persistenceHarness();
  await assert.rejects(()=>h.api.saveAdditionalConsumption({groupId:GROUP,title:'Prueba',expectedUid:'other-user',items:[{itemId:ITEM,quantityG:100,food:{name:'Manzana',calories:50}}]}),/cuenta activa cambió/);
  await assert.rejects(()=>h.api.saveAdditionalConsumption({groupId:GROUP,title:'Prueba',expectedUid:'user-1',items:[{itemId:ITEM,quantityG:0,food:{name:'Manzana',calories:50}}]}),/mayor que 0/);
  assert.equal(h.rows.length,0);assert.equal(h.calls.length,0);
});

test('E93 permite eliminar una comida adicional completa sin afectar comidas planificadas',async()=>{
  const initial=[
    {id:'row-1',user_id:'user-1',consumed_date:'2026-12-12',meal_item_id:`additional:${GROUP}:${ITEM}`},
    {id:'planned-row',user_id:'user-1',consumed_date:'2026-12-12',meal_item_id:'planned-item-1'}
  ];
  const h=persistenceHarness(initial);
  const result=await h.api.deleteAdditionalConsumption(GROUP,'user-1');
  assert.equal(result.ok,true);assert.equal(result.deleted,1);
  assert.deepEqual(h.rows.map(row=>row.id),['planned-row']);
});

test('E93 suma los macros adicionales al consumo real, sin mezclarlos con el planificado',()=>{
  const source=read('js/55-nutrition-live-summary.js');
  const document={readyState:'loading',addEventListener(){}};
  const window={AgendaNutritionData:{weightInGrams:item=>item.unit==='g'?Number(item.quantity):null,missingMacroMetrics:item=>(item.nutrition_missing_fields||[]).some(x=>String(x).includes('calor'))?['calories']:[]}};
  vm.runInNewContext(source,{window,document,localStorage:{getItem(){return null},removeItem(){}},currentUser:{id:'u1'},getArgentinaWeekday:()=>5,Intl,Date,Number,Math,Object,Array,String,Set,Map,Promise,Boolean,JSON,RegExp,Error,console:{warn(){}}});
  const math=window.AgendaNutritionLiveSummaryMath;
  const rows=[{meal_item_id:`additional:${GROUP}:${ITEM}`,item_snapshot:{entry_type:'additional_consumption',nutrition_missing_fields:[]},calories:120,protein_g:8,carbs_g:12,fat_g:3}];
  const t=math.additionalHistoryTotals(rows);
  assert.equal(t.count,1);assert.equal(t.macros.calories,120);assert.equal(t.macros.protein,8);assert.equal(t.macros.carbs,12);assert.equal(t.macros.fat,3);
  const incomplete=math.additionalHistoryTotals([{meal_item_id:`additional:${GROUP}:${ITEM}`,item_snapshot:{entry_type:'additional_consumption',nutrition_missing_fields:['calorías']},calories:0,protein_g:8,carbs_g:12,fat_g:3}]);
  assert.equal(incomplete.incomplete.calories,true);assert.equal(incomplete.macros.calories,0);assert.equal(incomplete.macros.protein,8);
  assert.equal(math.isAdditionalHistory({meal_item_id:'planned-item',item_snapshot:{entry_type:'additional_consumption'}}),false);
  assert.equal(math.isCurrentPlanDay(5),true);
  assert.equal(math.isCurrentPlanDay(4),false);
});

test('E93 no modifica tablas del plan ni agrega migraciones SQL',()=>{
  const persistence=read('js/49-nutrition-persistence.js');
  assert.match(persistence,/async function saveAdditionalConsumption/);
  assert.match(persistence,/async function deleteAdditionalConsumption/);
  assert.match(persistence,/entry_type:'additional_consumption'/);
  assert.match(persistence,/meal_id:''/);
  assert.doesNotMatch(persistence.slice(persistence.indexOf('async function saveAdditionalConsumption'),persistence.indexOf('async function setMealItemConsumed')),/from\('nutrition_(?:meals|meal_items)'\)/);
  const sql=fs.readdirSync(path.join(root,'sql')).filter(name=>/^e93|93-nutrition/i.test(name));
  assert.equal(sql.length,0);
});

test('E93 mantiene los estilos dentro de su propia sección y diálogo y soporta ambos temas',()=>{
  const css=read('css/169-nutrition-additional-consumption-e93.css');
  const base=read('css/00-inline-style-00.css');
  const tokens=new Set([...base.matchAll(/--([a-z0-9-]+)\s*:/gi)].map(match=>match[1]));
  const used=[...css.matchAll(/var\(--([a-z0-9-]+)/g)].map(match=>match[1]);
  for(const token of used)assert.ok(tokens.has(token),`El token --${token} debe existir en el tema global`);
  assert.match(css,/#e93AdditionalConsumptionModal/);
  assert.match(css,/body\.light #e93AdditionalConsumptionModal input\{color-scheme:light\}/);
  assert.match(css,/@media\(max-width:620px\)/);
  assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
  assert.doesNotMatch(css,/#workoutPanel|#trainingPanel|\.workout-panel/);
});
