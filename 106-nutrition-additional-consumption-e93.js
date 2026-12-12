/* Agenda FICH — E93: comidas adicionales realmente consumidas.
 * Los registros se guardan en nutrition_consumption_history con IDs propios;
 * nunca se crean ni modifican nutrition_meals/nutrition_meal_items.
 */
(function(){
  'use strict';

  const SECTION_ID='e93AdditionalConsumption';
  const MODAL_ID='e93AdditionalConsumptionModal';
  const MAX_GRAMS=50000;
  let overlay=null;
  let opener=null;
  let busy=false;
  let searchTimer=null;
  let searchSeq=0;
  let draftItems=[];
  let activeGroupId='';
  let groupsById=new Map();
  let savedRows=[];

  const $=(selector,root=document)=>root.querySelector(selector);
  const $$=(selector,root=document)=>[...root.querySelectorAll(selector)];
  const ownerId=()=>String((typeof currentUser!=='undefined'&&currentUser?.id)||'');
  const data=()=>window.AgendaNutritionData||null;
  const esc=value=>{const node=document.createElement('span');node.textContent=String(value??'');return node.innerHTML};
  const num=value=>{const n=Number(value);return Number.isFinite(n)?n:0};
  const round=value=>Math.round(num(value)*10)/10;
  const fmt=value=>{const n=round(value);return Number.isInteger(n)?String(n):n.toFixed(1)};
  const UUID_RE=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  function uuid(){
    try{if(window.crypto?.randomUUID)return window.crypto.randomUUID()}catch(_){ }
    const bytes=new Uint8Array(16);
    try{window.crypto?.getRandomValues?.(bytes)}catch(_){ }
    if(!bytes.some(Boolean))for(let i=0;i<16;i++)bytes[i]=Math.floor(Math.random()*256);
    bytes[6]=(bytes[6]&0x0f)|0x40;bytes[8]=(bytes[8]&0x3f)|0x80;
    const hex=[...bytes].map(value=>value.toString(16).padStart(2,'0')).join('');
    return `${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
  }
  function normalizeFood(food){
    const source=food&&typeof food==='object'?food:{};
    const read=(snake,camel)=>{
      const value=source[snake]??source[camel];
      return value===null||value===undefined||String(value).trim()===''?0:num(value);
    };
    const missing=Array.isArray(source.nutritionMissing)?source.nutritionMissing:(Array.isArray(source.nutrition_missing_fields)?source.nutrition_missing_fields:[]);
    return {
      name:String(source.name||source.food_name||'Alimento').trim(),
      brand:String(source.brand||''),
      calories_per_100g:read('calories_per_100g','calories'),
      protein_per_100g:read('protein_per_100g','protein'),
      carbs_per_100g:read('carbs_per_100g','carbs'),
      fat_per_100g:read('fat_per_100g','fat'),
      nutritionMissing:missing.map(value=>String(value||'').trim()).filter(Boolean),
      nutritionQualityStatus:String(source.nutritionQualityStatus||source.nutrition_quality_status||''),
      preparationState:String(source.preparationState||source.preparation_state||'unspecified'),
      source:String(source.sourceType||source.source||'unknown'),
      sourceLabel:String(source.sourceLabel||source.data_source_label||source.source||'Origen no registrado'),
      sourceUrl:String(source.sourceUrl||source.source_url||''),
      catalogId:source.catalogId||source.catalog_id||null,
      userFoodId:source.userFoodId||source.user_food_id||null
    };
  }
  function missingMetrics(food){
    const result=new Set();
    try{(data()?.missingMacroMetrics?.(food)||[]).forEach(key=>result.add(String(key)))}catch(_){ }
    const raw=Array.isArray(food?.nutritionMissing)?food.nutritionMissing:(Array.isArray(food?.nutrition_missing_fields)?food.nutrition_missing_fields:[]);
    const normalized=raw.map(value=>String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim());
    const aliases={calories:['caloria','calorias','calorie','calories','energia','energy','kcal'],protein:['proteina','proteinas','protein','proteins'],carbs:['carbohidrato','carbohidratos','carbohydrate','carbohydrates','carbs'],fat:['grasa','grasas','fat','fats']};
    Object.entries(aliases).forEach(([key,names])=>{if(normalized.some(value=>names.some(alias=>value===alias||value.startsWith(alias+' ')||value.includes(' '+alias+' ')||value.endsWith(' '+alias))))result.add(key)});
    return result;
  }
  function preview(food,grams){
    const missing=missingMetrics(food),factor=grams/100;
    return {missing,values:{
      calories:missing.has('calories')?null:round(food.calories_per_100g*factor),
      protein:missing.has('protein')?null:round(food.protein_per_100g*factor),
      carbs:missing.has('carbs')?null:round(food.carbs_per_100g*factor),
      fat:missing.has('fat')?null:round(food.fat_per_100g*factor)
    }};
  }
  function macroText(food,grams){
    const result=preview(food,grams),v=result.values,m=result.missing;
    return `${m.has('calories')?'—':`${fmt(v.calories)} kcal`} · P ${m.has('protein')?'—':fmt(v.protein)+' g'} · C ${m.has('carbs')?'—':fmt(v.carbs)+' g'} · G ${m.has('fat')?'—':fmt(v.fat)+' g'}`;
  }
  function aggregate(items){
    const totals={calories:0,protein:0,carbs:0,fat:0};
    const incomplete=new Set();
    items.forEach(item=>{
      const grams=Number(item.grams);
      if(!Number.isFinite(grams)||grams<=0)return;
      const result=preview(item.food,grams);
      Object.keys(totals).forEach(key=>{
        if(result.missing.has(key))incomplete.add(key);
        else totals[key]+=result.values[key];
      });
    });
    return {totals,incomplete};
  }
  function currentDateLabel(){
    try{return new Intl.DateTimeFormat('es-AR',{dateStyle:'full',timeZone:'America/Argentina/Cordoba'}).format(new Date())}
    catch(_){return new Date().toLocaleDateString('es-AR')}
  }
  function parseGroupId(row){
    const snap=row?.item_snapshot&&typeof row.item_snapshot==='object'?row.item_snapshot:{};
    if(snap.entry_type!=='additional_consumption')return '';
    const id=String(snap.additional_group_id||'');
    return UUID_RE.test(id)?id:'';
  }
  function parseItemId(row,groupId){
    const snap=row?.item_snapshot&&typeof row.item_snapshot==='object'?row.item_snapshot:{};
    const stored=String(snap.additional_item_id||'');
    if(UUID_RE.test(stored))return stored;
    const prefix=`additional:${groupId}:`;
    const fromId=String(row?.meal_item_id||'').startsWith(prefix)?String(row.meal_item_id).slice(prefix.length):'';
    return UUID_RE.test(fromId)?fromId:uuid();
  }
  function foodFromHistory(row){
    const snapshot=row?.item_snapshot&&typeof row.item_snapshot==='object'?row.item_snapshot:{};
    return normalizeFood({
      ...snapshot,name:snapshot.name||row.food_name,brand:snapshot.brand||row.brand,
      calories_per_100g:snapshot.calories_per_100g,protein_per_100g:snapshot.protein_per_100g,
      carbs_per_100g:snapshot.carbs_per_100g,fat_per_100g:snapshot.fat_per_100g,
      nutrition_missing_fields:snapshot.nutrition_missing_fields||[],nutrition_quality_status:snapshot.nutrition_quality_status
    });
  }
  function groupRows(rows){
    const map=new Map();
    (Array.isArray(rows)?rows:[]).forEach(row=>{
      const groupId=parseGroupId(row);if(!groupId)return;
      if(!map.has(groupId))map.set(groupId,{id:groupId,title:String(row.meal_title||'Comida adicional'),date:String(row.consumed_date||''),rows:[]});
      map.get(groupId).rows.push(row);
    });
    return [...map.values()].map(group=>{
      group.rows.sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')));
      const totals={calories:0,protein:0,carbs:0,fat:0};
      const incomplete=new Set();
      group.rows.forEach(row=>{
        const missing=missingMetrics(row.item_snapshot||{});
        const fields={calories:'calories',protein:'protein_g',carbs:'carbs_g',fat:'fat_g'};
        Object.keys(totals).forEach(key=>{if(missing.has(key))incomplete.add(key);else totals[key]+=num(row[fields[key]])});
      });
      group.totals=totals;group.incomplete=incomplete;
      return group;
    }).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  }
  function groupTotalText(group){
    const t=group.totals,m=group.incomplete;
    return `${m.has('calories')?'—':`${fmt(t.calories)} kcal`} · P ${m.has('protein')?'—':fmt(t.protein)+' g'} · C ${m.has('carbs')?'—':fmt(t.carbs)+' g'} · G ${m.has('fat')?'—':fmt(t.fat)+' g'}`;
  }
  function renderSavedGroups(){
    const host=$('#e93AdditionalGroups');if(!host)return;
    groupsById=new Map(groupRows(savedRows).map(group=>[group.id,group]));
    const groups=[...groupsById.values()];
    if(!groups.length){
      host.innerHTML='<div class="e93-empty"><span aria-hidden="true">🍽️</span><div><strong>Todavía no registraste comidas adicionales.</strong><p>Usá este espacio cuando consumas algo que no estaba en tu planificación.</p></div></div>';
      return;
    }
    host.innerHTML=groups.map(group=>{
      const names=group.rows.map(row=>`${esc(row.food_name||'Alimento')} · ${fmt(row.quantity)} g`).join(' · ');
      return `<article class="e93-saved-card" data-e93-group-card="${esc(group.id)}"><div class="e93-saved-main"><div class="e93-saved-title"><strong>${esc(group.title)}</strong><span>${group.rows.length} alimento${group.rows.length===1?'':'s'}</span></div><p>${names}</p><small>${esc(groupTotalText(group))}</small></div><div class="e93-saved-actions"><button type="button" class="e93-edit-btn" data-e93-edit="${esc(group.id)}">Editar</button><button type="button" class="e93-delete-btn" data-e93-delete="${esc(group.id)}">Eliminar</button></div></article>`;
    }).join('');
    host.querySelectorAll('[data-e93-edit]').forEach(button=>button.addEventListener('click',()=>openEditor(groupsById.get(button.dataset.e93Edit)||null,button)));
    host.querySelectorAll('[data-e93-delete]').forEach(button=>button.addEventListener('click',()=>deleteGroup(button.dataset.e93Delete,button)));
  }
  async function loadSavedGroups(){
    const host=$('#e93AdditionalGroups');if(!host)return;
    const owner=ownerId();
    if(!owner){host.innerHTML='<div class="e93-empty"><strong>Iniciá sesión para consultar tus consumos adicionales.</strong></div>';return}
    try{
      const rows=await data()?.loadConsumptionHistory?.(1)||[];
      if(ownerId()!==owner)return;
      savedRows=(Array.isArray(rows)?rows:[]).filter(row=>parseGroupId(row));
      renderSavedGroups();
    }catch(error){
      if(ownerId()!==owner)return;
      host.innerHTML=`<div class="e93-empty"><strong>No se pudo cargar el registro adicional.</strong><p>${esc(error?.message||'Revisá tu conexión e intentá nuevamente.')}</p><button type="button" class="e93-retry-btn" id="e93RetryLoad">Reintentar</button></div>`;
      $('#e93RetryLoad')?.addEventListener('click',loadSavedGroups);
    }
  }
  function createModalMarkup(group){
    const title=group?.title||'Comida adicional';
    return `<div class="e93-backdrop" id="${MODAL_ID}"><section class="e93-dialog" role="dialog" aria-modal="true" aria-labelledby="e93-title" aria-describedby="e93-description" tabindex="-1"><header class="e93-head"><div><p class="e93-eyebrow">ALIMENTACIÓN · REGISTRO ADICIONAL</p><h2 id="e93-title">${group?'Editar consumo adicional':'Registrar comida consumida'}</h2><p id="e93-description">Agregá los alimentos que realmente comiste y sus gramos. Este registro se suma a tus macros de hoy, pero no modifica la dieta semanal.</p></div><button type="button" class="e93-close" data-e93-close aria-label="Cerrar">×</button></header><div class="e93-field"><label for="e93MealTitle">Nombre de la comida</label><input id="e93MealTitle" type="text" maxlength="100" value="${esc(title)}" placeholder="Ej.: Merienda adicional" autocomplete="off"></div><section class="e93-search-block" aria-label="Buscar alimentos"><label for="e93FoodSearch">Buscar alimento</label><div class="e93-search-controls"><input id="e93FoodSearch" type="search" autocomplete="off" placeholder="Ej.: banana, yogur, arroz…"><button type="button" id="e93SearchButton">Buscar</button></div><p class="e93-search-status" id="e93SearchStatus" role="status" aria-live="polite">Buscá en tus alimentos y en el catálogo disponible.</p><div class="e93-search-results" id="e93SearchResults"></div></section><section class="e93-items-block"><div class="e93-items-heading"><div><strong>Alimentos de esta comida</strong><small>Ingresá la cantidad realmente consumida en gramos.</small></div><span id="e93ItemCount">0 alimentos</span></div><div class="e93-items" id="e93Items"></div><div class="e93-items-empty" id="e93ItemsEmpty">Todavía no agregaste alimentos. Usá el buscador para comenzar.</div></section><section class="e93-total-block" aria-live="polite"><div class="e93-total-heading"><strong>Totales del consumo adicional</strong><span>Se sumarán a los macros de hoy</span></div><div class="e93-total-grid" id="e93Totals"></div></section><p class="e93-error" id="e93Error" role="alert" aria-live="assertive"></p><footer class="e93-actions"><button type="button" class="e93-secondary" data-e93-close>Cancelar</button><button type="button" class="e93-primary" id="e93Save">Guardar consumo</button></footer><p class="e93-footnote">Los datos nutricionales se toman de la ficha del alimento por cada 100 g. Cuando falte un nutriente, se indicará como incompleto en lugar de asumir que es cero.</p></section></div>`;
  }
  function closeModal(){
    if(busy)return;
    searchSeq++;window.clearTimeout(searchTimer);
    const old=overlay;overlay=null;draftItems=[];activeGroupId='';old?.remove();
    if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;
  }
  function updateTotals(){
    if(!overlay)return;
    const {totals,incomplete}=aggregate(draftItems);
    const host=$('#e93Totals',overlay);if(!host)return;
    const rows=[['Calorías','calories','kcal'],['Proteínas','protein','g'],['Carbohidratos','carbs','g'],['Grasas','fat','g']];
    host.innerHTML=rows.map(([label,key,unit])=>`<div><strong>${incomplete.has(key)?'Incompleto':`${key==='calories'?Math.round(totals[key]):fmt(totals[key])} ${unit}`}</strong><span>${label}</span></div>`).join('');
    const count=$('#e93ItemCount',overlay);if(count)count.textContent=`${draftItems.length} alimento${draftItems.length===1?'':'s'}`;
  }
  function updateItemPreview(index){
    const item=draftItems[index],host=$(`[data-e93-macro="${index}"]`,overlay);if(!item||!host)return;
    const grams=Number(item.grams);
    host.textContent=Number.isFinite(grams)&&grams>0&&grams<=MAX_GRAMS?macroText(item.food,grams):'Ingresá una cantidad mayor que 0 y de hasta 50.000 g.';
    updateTotals();
  }
  function renderDraftItems(){
    if(!overlay)return;
    const host=$('#e93Items',overlay),empty=$('#e93ItemsEmpty',overlay);if(!host)return;
    host.innerHTML=draftItems.map((item,index)=>`<article class="e93-item-row" data-e93-item="${index}"><div class="e93-item-copy"><strong>${esc(item.food.name)}</strong><small>${item.food.brand?esc(item.food.brand)+' · ':''}${esc(item.food.sourceLabel||'Origen no registrado')}</small><p data-e93-macro="${index}">${esc(macroText(item.food,item.grams))}</p></div><div class="e93-item-quantity"><label for="e93Grams${index}">Cantidad</label><div><input type="number" id="e93Grams${index}" data-e93-grams="${index}" min="0.1" max="${MAX_GRAMS}" step="0.1" inputmode="decimal" value="${esc(fmt(item.grams))}"><span>g</span></div></div><button type="button" class="e93-remove-item" data-e93-remove="${index}" aria-label="Quitar ${esc(item.food.name)}">×</button></article>`).join('');
    if(empty)empty.hidden=draftItems.length>0;
    host.querySelectorAll('[data-e93-grams]').forEach(input=>input.addEventListener('input',()=>{
      const index=Number(input.dataset.e93Grams);if(!draftItems[index])return;
      draftItems[index].grams=input.value.trim()===''?NaN:Number(input.value);
      updateItemPreview(index);
    }));
    host.querySelectorAll('[data-e93-remove]').forEach(button=>button.addEventListener('click',()=>{
      const index=Number(button.dataset.e93Remove);if(!Number.isInteger(index))return;
      draftItems.splice(index,1);renderDraftItems();
    }));
    updateTotals();
  }
  function setStatus(message){const host=$('#e93SearchStatus',overlay);if(host)host.textContent=message||''}
  function addFood(food){
    const normalized=normalizeFood(food);
    if(!normalized.name||normalized.name==='Alimento')return;
    draftItems.push({itemId:uuid(),food:normalized,grams:100});
    renderDraftItems();
    $('#e93FoodSearch',overlay)?.focus({preventScroll:true});
  }
  function renderSearchResults(results){
    const host=$('#e93SearchResults',overlay);if(!host)return;
    const list=(Array.isArray(results)?results:[]).map(normalizeFood).filter(food=>food.name&&food.name!=='Alimento').slice(0,12);
    if(!list.length){host.innerHTML='<div class="e93-results-empty">No encontramos alimentos con esa búsqueda. Probá con otro nombre.</div>';return}
    host.innerHTML=list.map((food,index)=>`<button type="button" class="e93-result" data-e93-result="${index}"><span><strong>${esc(food.name)}</strong><small>${esc(food.brand||food.sourceLabel||'Catálogo de alimentos')}</small><span>${macroText(food,100)} <em>por 100 g</em></span></span><span class="e93-add-result" aria-hidden="true">＋</span></button>`).join('');
    host.querySelectorAll('[data-e93-result]').forEach(button=>button.addEventListener('click',()=>{
      const index=Number(button.dataset.e93Result);if(list[index])addFood(list[index]);
    }));
  }
  async function searchFoods(){
    if(!overlay||busy)return;
    const query=String($('#e93FoodSearch',overlay)?.value||'').trim();
    const request=++searchSeq;
    const host=$('#e93SearchResults',overlay);if(host)host.innerHTML='';
    if(query.length<2){setStatus('Escribí al menos dos letras para buscar.');return}
    const owner=ownerId();if(!owner){setStatus('Iniciá sesión para buscar en tus alimentos.');return}
    setStatus('Buscando en tus alimentos y en el catálogo disponible…');
    try{
      const api=data();
      if(typeof api?.searchWithLocalFirst!=='function')throw new Error('El buscador de alimentos todavía no está disponible.');
      const result=await api.searchWithLocalFirst(query,window.AgendaFoodCatalog?.search);
      if(!overlay||request!==searchSeq||ownerId()!==owner)return;
      const list=Array.isArray(result?.results)?result.results:[];
      renderSearchResults(list);
      const local=Number(result?.localCount)||0,external=Number(result?.externalCount)||0;
      setStatus(list.length?`${list.length} resultados · ${local} de tus catálogos y ${external} externos cuando estuvieron disponibles.`:'No se encontraron resultados. Podés revisar el nombre e intentar otra búsqueda.');
    }catch(error){
      if(!overlay||request!==searchSeq)return;
      setStatus(error?.message||'No se pudo realizar la búsqueda. Revisá la conexión e intentá nuevamente.');
    }
  }
  function setBusy(value){
    busy=!!value;if(!overlay)return;
    overlay.classList.toggle('is-saving',busy);
    $$('button,input',overlay).forEach(control=>{control.disabled=busy});
    const button=$('#e93Save',overlay);if(button&&busy)button.textContent='Guardando…';
  }
  async function save(){
    if(busy||!overlay)return;
    const error=$('#e93Error',overlay);if(error)error.textContent='';
    const title=String($('#e93MealTitle',overlay)?.value||'').trim()||'Comida adicional';
    if(!draftItems.length){if(error)error.textContent='Agregá al menos un alimento antes de guardar.';return}
    for(let i=0;i<draftItems.length;i++){
      const amount=Number(draftItems[i].grams);
      if(!Number.isFinite(amount)||amount<=0||amount>MAX_GRAMS){if(error)error.textContent=`Ingresá una cantidad mayor que 0 y de hasta ${MAX_GRAMS.toLocaleString('es-AR')} g para ${draftItems[i].food.name}.`;$(`[data-e93-grams="${i}"]`,overlay)?.focus();return}
    }
    const owner=ownerId();if(!owner){if(error)error.textContent='Iniciá sesión para guardar el consumo adicional.';return}
    if(!navigator.onLine){if(error)error.textContent='Necesitás conexión a internet para confirmar este registro en tu cuenta. No se modificó ningún dato.';return}
    setBusy(true);
    try{
      const result=await data()?.saveAdditionalConsumption?.({groupId:activeGroupId||uuid(),title,expectedUid:owner,items:draftItems.map(item=>({itemId:item.itemId,quantityG:Number(item.grams),food:item.food}))});
      if(ownerId()!==owner)throw new Error('La cuenta activa cambió durante el guardado. Volvé a iniciar sesión y verificá el registro.');
      if(!result?.ok)throw new Error('Supabase no confirmó el registro adicional. Intentá nuevamente.');
      busy=false;closeModal();
      await loadSavedGroups();
      window.AgendaNutritionLiveSummary?.refresh?.();
      window.showToast?.('Comida adicional registrada. Se sumó a los macros consumidos y no modificó la dieta semanal.');
    }catch(err){if(overlay){if(error)error.textContent=err?.message||'No se pudo guardar la comida adicional.';}}
    finally{if(overlay)setBusy(false)}
  }
  async function deleteGroup(groupId,button){
    if(busy||!UUID_RE.test(String(groupId||'')))return;
    const group=groupsById.get(groupId);
    const confirmed=window.confirm(`¿Eliminar “${group?.title||'esta comida adicional'}” y todos sus alimentos del consumo de hoy?`);
    if(!confirmed)return;
    const owner=ownerId();if(!owner)return;
    if(!navigator.onLine){window.showToast?.('Necesitás conexión para eliminar el registro de tu cuenta.');return}
    if(button)button.disabled=true;
    try{
      const result=await data()?.deleteAdditionalConsumption?.(groupId,owner);
      if(ownerId()!==owner)throw new Error('La cuenta activa cambió durante la eliminación.');
      if(!result?.ok)throw new Error('Supabase no confirmó la eliminación.');
      await loadSavedGroups();window.AgendaNutritionLiveSummary?.refresh?.();
      window.showToast?.('Comida adicional eliminada del consumo de hoy.');
    }catch(error){window.showToast?.(error?.message||'No se pudo eliminar el registro adicional.');if(button)button.disabled=false}
  }
  function openEditor(group=null,button=null){
    if(overlay||busy)return;
    opener=button||document.activeElement;
    activeGroupId=group?.id||'';
    draftItems=group?group.rows.map(row=>({itemId:parseItemId(row,group.id),food:foodFromHistory(row),grams:Number(row.quantity)||0})) : [];
    const root=document.createElement('div');root.innerHTML=createModalMarkup(group);
    overlay=root.firstElementChild;document.body.appendChild(overlay);
    overlay.addEventListener('click',event=>{if(event.target===overlay)closeModal()});
    $$('[data-e93-close]',overlay).forEach(button=>button.addEventListener('click',closeModal));
    $('#e93Save',overlay)?.addEventListener('click',save);
    $('#e93SearchButton',overlay)?.addEventListener('click',searchFoods);
    $('#e93FoodSearch',overlay)?.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();window.clearTimeout(searchTimer);searchFoods()}});
    $('#e93FoodSearch',overlay)?.addEventListener('input',()=>{window.clearTimeout(searchTimer);searchTimer=window.setTimeout(searchFoods,320)});
    overlay.addEventListener('keydown',event=>{if(event.key==='Escape'&&!busy){event.preventDefault();closeModal()}});
    renderDraftItems();
    $('#e93MealTitle',overlay)?.focus({preventScroll:true});
    overlay.querySelector('.e93-dialog')?.focus({preventScroll:true});
  }
  function init(){
    const section=$(`#${SECTION_ID}`);if(!section)return;
    $('#e93OpenAdditionalMeal',section)?.addEventListener('click',button=>openEditor(null,button.currentTarget));
    document.addEventListener('agenda:nutrition-additional-consumption-changed',event=>{
      const owner=String(event.detail?.userId||'');if(owner&&owner!==ownerId())return;
      loadSavedGroups();
    });
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadSavedGroups()});
    loadSavedGroups();
  }

  window.AgendaNutritionAdditionalConsumption={open:openEditor,refresh:loadSavedGroups,preview,aggregate};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
