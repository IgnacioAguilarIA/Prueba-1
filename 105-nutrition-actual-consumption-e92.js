/* Agenda FICH — E92: registro de cantidades realmente consumidas.
 * Capa aislada de Alimentación: conserva intacta la cantidad de la dieta y
 * registra los gramos reales en el historial de consumo existente.
 */
(function(){
  'use strict';

  const MODAL_ID='e92ActualConsumptionModal';
  let overlay=null;
  let opener=null;
  let activeMealId='';
  let activeItems=[];
  let busy=false;

  const $=(selector,root=document)=>root.querySelector(selector);
  const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
  const ownerId=()=>String((typeof currentUser!=='undefined'&&currentUser?.id)||'');
  const esc=value=>{const node=document.createElement('span');node.textContent=String(value??'');return node.innerHTML};
  const number=value=>{const n=Number(value);return Number.isFinite(n)?n:0};
  const round=value=>Math.round(number(value)*10)/10;
  const fmt=value=>{const n=round(value);return Number.isInteger(n)?String(n):n.toFixed(1)};

  function data(){return window.AgendaNutritionData||null}
  function consumption(){return window.AgendaNutritionConsumption||null}
  function plannedGrams(item){
    try{
      const result=data()?.weightInGrams?.(item);
      return result===null||result===undefined||!Number.isFinite(Number(result))?null:Number(result);
    }catch(_){return null}
  }
  function missingMetrics(item){
    try{return new Set(data()?.missingMacroMetrics?.(item)||[])}catch(_){return new Set()}
  }
  function macroPreview(item,grams){
    const missing=missingMetrics(item),factor=grams/100;
    const effectiveMissing=grams===0?new Set():missing;
    const values={
      calories:effectiveMissing.has('calories')?null:round(number(item.calories_per_100g)*factor),
      protein:effectiveMissing.has('protein')?null:round(number(item.protein_per_100g)*factor),
      carbs:effectiveMissing.has('carbs')?null:round(number(item.carbs_per_100g)*factor),
      fat:effectiveMissing.has('fat')?null:round(number(item.fat_per_100g)*factor)
    };
    return {values,missing:effectiveMissing};
  }
  function formatMacros(values,missing){
    return [
      missing.has('calories')?'Calorías: dato faltante':`${fmt(values.calories)} kcal`,
      missing.has('protein')?'P: dato faltante':`P ${fmt(values.protein)} g`,
      missing.has('carbs')?'C: dato faltante':`C ${fmt(values.carbs)} g`,
      missing.has('fat')?'G: dato faltante':`G ${fmt(values.fat)} g`
    ].join(' · ');
  }
  function readCurrentHistory(items,owner){
    return (async()=>{
      try{
        const rows=await data()?.loadConsumptionHistory?.(1)||[];
        if(ownerId()!==owner)return;
        const map=new Map((Array.isArray(rows)?rows:[]).filter(row=>row?.meal_item_id).map(row=>[String(row.meal_item_id),row]));
        items.forEach(item=>{
          const row=map.get(String(item.id));
          if(!row||!item.consumed)return;
          item.consumption_history=row;
          if(String(row.unit||'').toLowerCase()==='g'&&Number.isFinite(Number(row.quantity)))item.actual_consumed_quantity_g=Number(row.quantity);
          else{
            const snapshot=row.item_snapshot&&typeof row.item_snapshot==='object'?row.item_snapshot:item;
            const weight=data()?.weightInGrams?.({...snapshot,quantity:row.quantity,unit:row.unit});
            if(weight!==null&&weight!==undefined&&Number.isFinite(Number(weight)))item.actual_consumed_quantity_g=Number(weight);
          }
        });
      }catch(_){/* Si el historial no responde, la cantidad planificada sigue visible como referencia. */}
    })();
  }
  function amountValue(item){
    if(item.consumed&&Number.isFinite(Number(item.actual_consumed_quantity_g)))return String(round(item.actual_consumed_quantity_g));
    const weight=plannedGrams(item);
    return weight===null?'':String(round(weight));
  }
  function prepLabel(item){
    const state=String(item.preparation_state||'').toLowerCase();
    if(state==='raw')return 'Crudo';
    if(state==='cooked')return 'Cocido';
    if(state==='prepared')return 'Preparado';
    return '';
  }
  function mealTitle(mealId){
    try{
      const meals=typeof nutritionMeals!=='undefined'&&Array.isArray(nutritionMeals)?nutritionMeals:[];
      const meal=meals.find(row=>String(row?.id||'')===String(mealId));
      return String(meal?.title||meal?.foods||'Comida planificada');
    }catch(_){return 'Comida planificada'}
  }
  function macroTotals(){
    const totals={calories:0,protein:0,carbs:0,fat:0};
    const incomplete=new Set();
    $$('.e92-quantity-input',overlay).forEach(input=>{
      const index=Number(input.dataset.index),item=activeItems[index];
      if(!item||item.__fallback)return;
      const raw=input.value.trim();
      if(!raw)return;
      const qty=Number(raw);
      if(!Number.isFinite(qty)||qty<0)return;
      const result=macroPreview(item,qty);
      Object.keys(totals).forEach(key=>{
        if(result.missing.has(key))incomplete.add(key);
        else totals[key]+=result.values[key];
      });
    });
    return {totals,incomplete};
  }
  function updatePreview(){
    if(!overlay)return;
    $$('.e92-quantity-input',overlay).forEach(input=>{
      const index=Number(input.dataset.index),item=activeItems[index];
      const host=$(`[data-e92-macro="${index}"]`,overlay);
      if(!item||!host)return;
      const raw=input.value.trim(),qty=Number(raw);
      if(!raw||!Number.isFinite(qty)||qty<0){host.textContent='Ingresá una cantidad válida para calcular los macros.';return}
      const result=macroPreview(item,qty);
      host.textContent=formatMacros(result.values,result.missing)+(result.missing.size?' · Datos incompletos':'');
    });
    const {totals,incomplete}=macroTotals();
    const total=$('[data-e92-total]',overlay);
    if(total){
      total.innerHTML=`<div><strong>${incomplete.has('calories')?'Datos incompletos':`${fmt(totals.calories)} kcal`}</strong><span>Calorías</span></div><div><strong>${incomplete.has('protein')?'Incompleto':`${fmt(totals.protein)} g`}</strong><span>Proteínas</span></div><div><strong>${incomplete.has('carbs')?'Incompleto':`${fmt(totals.carbs)} g`}</strong><span>Carbohidratos</span></div><div><strong>${incomplete.has('fat')?'Incompleto':`${fmt(totals.fat)} g`}</strong><span>Grasas</span></div>`;
    }
  }
  function close(){
    if(busy)return;
    const old=overlay;
    overlay=null;activeItems=[];activeMealId='';
    old?.remove();
    if(opener?.isConnected)opener.focus({preventScroll:true});
    opener=null;
  }
  function render(items,mealId){
    activeItems=items;activeMealId=String(mealId);
    const legacy=items.length>0&&items.every(item=>item.__fallback);
    const rows=items.map((item,index)=>{
      if(item.__fallback){
        return `<article class="e92-food-row e92-legacy-row"><div class="e92-food-info"><strong>${esc(item.name||'Comida completa')}</strong><p>Este registro antiguo no tiene ingredientes desglosados. Para conservar la precisión, se registra como una comida completa, sin inventar gramos por alimento.</p></div><span class="e92-legacy-state">${item.consumed?'Ya registrada':'Registro completo'}</span></article>`;
      }
      const plan=plannedGrams(item);
      const prep=prepLabel(item);
      const planText=plan===null?`Planificado: ${fmt(item.quantity)} ${item.unit||'unidad'} · sin equivalencia confirmada a gramos`:`Planificado: ${fmt(plan)} g${prep?` · ${prep}`:''}`;
      const missing=missingMetrics(item);
      const missingText=missing.size?`Datos nutricionales incompletos: ${[...missing].join(', ')}.`:'Los macros se estiman con la ficha nutricional guardada del alimento.';
      return `<article class="e92-food-row"><div class="e92-food-copy"><div class="e92-food-name"><strong>${esc(item.name||'Alimento')}</strong>${prep?`<span>${esc(prep)}</span>`:''}</div><p class="e92-planned-amount">${esc(planText)}</p><p class="e92-food-macros" data-e92-macro="${index}" aria-live="polite">${esc(missingText)}</p></div><label class="e92-grams-field"><span>Consumido</span><span class="e92-grams-input-wrap"><input class="e92-quantity-input" data-index="${index}" type="number" inputmode="decimal" min="0" max="50000" step="0.1" value="${esc(amountValue(item))}" placeholder="Gramos" aria-label="Gramos consumidos de ${esc(item.name||'alimento')}" required><small>g</small></span></label></article>`;
    }).join('');
    overlay=document.createElement('div');
    overlay.id=MODAL_ID;
    overlay.className='e92-backdrop';
    overlay.innerHTML=`<section class="e92-dialog" role="dialog" aria-modal="true" aria-labelledby="e92-title" aria-describedby="e92-description" tabindex="-1"><header class="e92-head"><div><p class="e92-eyebrow">ALIMENTACIÓN · CONSUMO REAL</p><h2 id="e92-title">Registrar consumo</h2><p id="e92-description">Ajustá los gramos que realmente comiste. La planificación semanal y sus cantidades no se modificarán.</p></div><button type="button" class="e92-close" data-e92-close aria-label="Cerrar ventana">×</button></header>${legacy?`<div class="e92-legacy-note">Esta comida está guardada como un resumen antiguo sin desglose de alimentos. Podés mantener el registro completo, pero no es posible calcular cantidades individuales con precisión.</div>`:''}<div class="e92-food-list">${rows}</div>${legacy?`<div class="e92-legacy-actions">${items.some(item=>item.consumed)?'<button type="button" class="e92-secondary" data-e92-remove-full>Quitar consumo</button>':'<button type="button" class="e92-primary" data-e92-register-full>Registrar comida completa</button>'}</div>`:`<section class="e92-total-block" aria-live="polite"><div class="e92-total-heading"><strong>Totales de lo que vas a registrar</strong><span>Se sumarán al día de hoy</span></div><div class="e92-total-grid" data-e92-total></div></section>`}<p class="e92-error" data-e92-error role="alert" aria-live="assertive"></p><footer class="e92-actions"><button type="button" class="e92-secondary" data-e92-close>Cancelar</button>${legacy?'':'<button type="button" class="e92-primary" data-e92-save>Guardar consumo real</button>'}</footer><p class="e92-footnote">Ingresá 0 g cuando no hayas comido ese alimento. Los valores nutricionales incompletos se señalarán y no se tratarán como cero.</p></section>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
    $$('[data-e92-close]',overlay).forEach(button=>button.addEventListener('click',close));
    $$('.e92-quantity-input',overlay).forEach(input=>input.addEventListener('input',updatePreview));
    $('[data-e92-save]',overlay)?.addEventListener('click',save);
    $('[data-e92-register-full]',overlay)?.addEventListener('click',()=>saveLegacy(true));
    $('[data-e92-remove-full]',overlay)?.addEventListener('click',()=>saveLegacy(false));
    overlay.addEventListener('keydown',event=>{
      if(event.key==='Escape'){event.preventDefault();close();return}
      if(event.key!=='Tab')return;
      const focusable=$$('button:not(:disabled),input:not(:disabled),[tabindex="0"]',overlay).filter(el=>!el.hidden);
      if(!focusable.length){event.preventDefault();overlay.querySelector('[role="dialog"]')?.focus();return}
      const first=focusable[0],last=focusable[focusable.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    });
    updatePreview();
    requestAnimationFrame(()=>{$('[data-e92-save]',overlay)?.focus({preventScroll:true})||$('[data-e92-register-full]',overlay)?.focus({preventScroll:true})||overlay.querySelector('[role="dialog"]')?.focus({preventScroll:true})});
  }
  function setBusy(value){
    busy=!!value;
    if(!overlay)return;
    $$('button,input',overlay).forEach(control=>{control.disabled=busy});
    overlay.classList.toggle('is-saving',busy);
    const saveButton=$('[data-e92-save]',overlay);
    if(saveButton&&busy)saveButton.textContent='Guardando…';
  }
  async function save(){
    if(busy||!overlay)return;
    const error=$('[data-e92-error]',overlay);
    const entries=[];
    for(const input of $$('.e92-quantity-input',overlay)){
      const index=Number(input.dataset.index),item=activeItems[index];
      const raw=input.value.trim(),amount=Number(raw);
      if(!item||!raw||!Number.isFinite(amount)||amount<0||amount>50000){
        error.textContent=`Revisá la cantidad de ${item?.name||'cada alimento'}. Ingresá un valor entre 0 y 50.000 gramos.`;
        input.focus();return;
      }
      entries.push({itemId:String(item.id),quantityG:round(amount)});
    }
    const owner=ownerId(),mealId=activeMealId;
    if(!owner){error.textContent='Iniciá sesión para guardar el consumo en tu cuenta.';return}
    setBusy(true);error.textContent='';
    try{
      if(ownerId()!==owner)throw new Error('La cuenta activa cambió; no se guardó el consumo.');
      const result=await consumption()?.saveActualQuantities?.(mealId,entries);
      if(!result)throw new Error('No está disponible el guardado del consumo. Actualizá la página e intentá nuevamente.');
      if(ownerId()!==owner)throw new Error('La cuenta activa cambió durante el guardado.');
      if(!result.ok)throw new Error(`Se guardaron ${result.saved} alimento(s), pero ${result.failed} no pudieron confirmarse. Revisá el estado de sincronización e intentá nuevamente.`);
      window.showToast?.(result.saved?'Consumo real actualizado. La dieta planificada permanece igual.':'No hubo cambios en las cantidades consumidas.');
      busy=false;close();
      consumption()?.refresh?.();
    }catch(err){
      if(overlay){error.textContent=err?.message||'No se pudo guardar el consumo. No se modificó la planificación.';}
    }finally{if(overlay)setBusy(false)}
  }
  async function saveLegacy(registerFull){
    if(busy||!overlay)return;
    const owner=ownerId(),mealId=activeMealId;
    const item=activeItems[0];
    if(!owner||!item)return;
    setBusy(true);
    const error=$('[data-e92-error]',overlay);
    try{
      const result=await consumption()?.saveActualQuantities?.(mealId,[{itemId:String(item.id),registerFull:!!registerFull,quantityG:registerFull?null:0}]);
      if(!result?.ok)throw new Error('No se pudo confirmar el registro. Intentá nuevamente.');
      busy=false;close();consumption()?.refresh?.();
      window.showToast?.(registerFull?'Comida completa registrada.':'Se quitó el consumo de la comida.');
    }catch(err){error.textContent=err?.message||'No se pudo guardar el consumo.'}
    finally{if(overlay)setBusy(false)}
  }
  async function open(mealId,button){
    if(busy||overlay)return;
    const api=consumption();
    if(!api?.getItems){window.showToast?.('No se pudo abrir el registro de consumo. Actualizá la página.');return}
    opener=button||document.activeElement;
    const owner=ownerId();
    try{
      const items=await api.getItems(String(mealId));
      if(ownerId()!==owner)return;
      if(!Array.isArray(items)||!items.length){window.showToast?.('Esta comida todavía no tiene alimentos para registrar.');return}
      await readCurrentHistory(items,owner);
      if(ownerId()!==owner)return;
      render(items,String(mealId));
    }catch(err){window.showToast?.(err?.message||'No se pudieron cargar los alimentos de esta comida.');}
  }
  function intercept(event){
    const button=event.target?.closest?.('.nutrition-consumption-toggle,.nutrition-consumption-all');
    if(!button||button.disabled)return;
    if(button.matches('.nutrition-consumption-all')&&/Marcar ninguno/i.test(button.textContent||''))return;
    const card=button.closest('.meal-card[data-meal-id]');
    if(!card)return;
    event.preventDefault();event.stopPropagation();event.stopImmediatePropagation?.();
    open(String(card.dataset.mealId||''),button);
  }
  document.addEventListener('click',intercept,true);
  window.AgendaNutritionActualConsumption={open,close,formatMacros,macroPreview};
})();
