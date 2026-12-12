/* AgendaFICH E54 — calidad del catálogo y prevención de duplicados.
 * No realiza escrituras por sí mismo: solo verifica, presenta opciones y
 * permite continuar cuando la persona lo confirma explícitamente.
 */
(function(){
  'use strict';
  const text=value=>String(value??'').trim();
  const normalize=value=>text(value).toLocaleLowerCase('es-AR').normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim();
  const num=value=>value!==null&&value!==undefined&&text(value)!==''&&Number.isFinite(Number(value))?Number(value):null;
  const prep=value=>{
    const v=normalize(value||'unspecified');
    if(['raw','crudo','cruda'].includes(v))return 'raw';
    if(['cooked','cocido','cocida'].includes(v))return 'cooked';
    if(['prepared','preparado','preparada'].includes(v))return 'prepared';
    return 'unspecified';
  };
  const unit=value=>{
    const v=normalize(value||'g');
    if(['g','gram','grams','gramo','gramos'].includes(v))return 'g';
    if(['ml','milliliter','milliliters','mililitro','mililitros'].includes(v))return 'ml';
    if(['unit','units','unidad','unidades','piece','pieces','pieza','piezas'].includes(v))return 'unit';
    if(['portion','portions','porcion','porciones','racion','raciones'].includes(v))return 'portion';
    return v;
  };
  function levenshtein(a,b){
    if(a===b)return 0;if(!a)return b.length;if(!b)return a.length;
    if(a.length>b.length)[a,b]=[b,a];
    let prev=Array.from({length:a.length+1},(_,i)=>i);
    for(let j=1;j<=b.length;j++){
      const curr=[j];
      for(let i=1;i<=a.length;i++)curr[i]=Math.min(curr[i-1]+1,prev[i]+1,prev[i-1]+(a[i-1]===b[j-1]?0:1));
      prev=curr;
    }
    return prev[a.length];
  }
  function tokenDice(a,b){
    const aa=[...new Set(normalize(a).split(' ').filter(Boolean))];
    const bb=[...new Set(normalize(b).split(' ').filter(Boolean))];
    if(!aa.length||!bb.length)return 0;
    const set=new Set(bb);const common=aa.filter(token=>set.has(token)).length;
    return 2*common/(aa.length+bb.length);
  }
  function nameSimilarity(a,b){
    const aa=normalize(a),bb=normalize(b);
    if(!aa||!bb)return 0;if(aa===bb)return 1;
    if(Math.min(aa.length,bb.length)<6)return 0;
    return Math.max(1-levenshtein(aa,bb)/Math.max(aa.length,bb.length),tokenDice(aa,bb));
  }
  function signature(food,uid){
    return JSON.stringify({uid:String(uid||''),id:text(food?.userFoodId||food?.user_food_id),name:normalize(food?.name),brand:normalize(food?.brand),prep:prep(food?.preparationState||food?.preparation_state),unit:unit(food?.unit),cal:num(food?.calories),protein:num(food?.protein),carbs:num(food?.carbs),fat:num(food?.fat),fiber:num(food?.fiber),serving:num(food?.servingQuantity||food?.serving_quantity),density:num(food?.densityGPerMl||food?.density_g_per_ml),unitWeight:num(food?.gramsPerUnit||food?.grams_per_unit),portionWeight:num(food?.gramsPerPortion||food?.grams_per_portion)});
  }
  function sourceId(food){
    if(food?.userFoodId||food?.user_food_id)return `user:${text(food.userFoodId||food.user_food_id)}`;
    if(food?.catalogId||food?.catalog_id)return `catalog:${text(food.catalogId||food.catalog_id)}`;
    return `${text(food?.sourceType||food?.source)}:${text(food?.externalId||food?.id)}:${normalize(food?.name)}:${normalize(food?.brand)}`;
  }
  function differenceSummary(target,candidate){
    const labels=[['calories','kcal'],['protein','g P'],['carbs','g C'],['fat','g G'],['fiber','g fibra']];
    const diffs=[];
    for(const [field,label] of labels){
      const a=num(target?.[field]??target?.[`${field}_per_100g`]);
      const b=num(candidate?.[field]??candidate?.[`${field}_per_100g`]);
      if(a===null||b===null)continue;
      const delta=Math.abs(a-b);const scale=Math.max(Math.abs(a),Math.abs(b),1);
      if(delta/scale>0.1)diffs.push(`${label}: ${Math.round(delta*10)/10} de diferencia`);
    }
    return diffs;
  }
  function classifyCandidate(target,candidate){
    const targetName=normalize(target?.name),candidateName=normalize(candidate?.name);
    if(!targetName||!candidateName)return null;
    const similarity=nameSimilarity(targetName,candidateName);
    const exact=targetName===candidateName;
    if(!exact&&similarity<0.84)return null;
    const tb=normalize(target?.brand),cb=normalize(candidate?.brand);
    const brandConflict=!!tb&&!!cb&&tb!==cb;
    const tp=prep(target?.preparationState||target?.preparation_state),cp=prep(candidate?.preparationState||candidate?.preparation_state);
    const prepConflict=tp!=='unspecified'&&cp!=='unspecified'&&tp!==cp;
    const tu=unit(target?.unit),cu=unit(candidate?.unit);
    const unitConflict=tu!==cu;
    let kind='possible';let label='Nombre muy parecido';let reason='Revisá si se trata del mismo alimento antes de crear otro.';let rank=2;
    if(exact&&brandConflict){kind='brand-variant';label='Mismo nombre, otra marca';reason='Puede ser un producto diferente; no se fusiona automáticamente.';rank=4;}
    else if(exact&&prepConflict){kind='prep-variant';label='Preparación diferente';reason='Crudo, cocido o preparado se conserva como variante distinta.';rank=4;}
    else if(exact&&unitConflict){kind='unit-variant';label='Unidad diferente';reason='Las unidades no coinciden; revisá la equivalencia antes de reutilizar.';rank=3;}
    else if(exact&&(!tb||!cb||tb===cb)&&!prepConflict){kind='exact';label='Coincidencia de nombre';reason='Ya existe un alimento con el mismo nombre y una marca compatible.';rank=0;}
    else if(similarity>=0.92&&!brandConflict&&!prepConflict){kind='strong';label='Posible duplicado';reason='El nombre es muy parecido y no hay una diferencia clara de marca o preparación.';rank=1;}
    const diffs=differenceSummary(target,candidate);
    return {food:candidate,kind,label,reason,score:similarity,exact,brandConflict,prepConflict,unitConflict,nutritionDiffs:diffs,rank,source: candidate?.sourceLabel||candidate?.source||candidate?.data_source_label||'Origen no registrado'};
  }
  function findCandidates(target,items,excludeUserFoodId=''){
    const excluded=String(excludeUserFoodId||target?.userFoodId||target?.user_food_id||'');
    const seen=new Set();const result=[];
    for(const item of (Array.isArray(items)?items:[])){
      if(!item)continue;
      const userId=String(item.userFoodId||item.user_food_id||'');
      if(excluded&&userId===excluded)continue;
      const id=sourceId(item);if(seen.has(id))continue;seen.add(id);
      const match=classifyCandidate(target,item);if(match)result.push(match);
    }
    return result.sort((a,b)=>a.rank-b.rank||b.score-a.score||String(a.food?.name||'').localeCompare(String(b.food?.name||''),'es')).slice(0,5);
  }
  function qualityBadge(food){
    const missing=Array.isArray(food?.nutritionMissing)?food.nutritionMissing:(Array.isArray(food?.nutrition_missing_fields)?food.nutrition_missing_fields:[]);
    const status=String(food?.nutritionQualityStatus||food?.nutrition_quality_status||'legacy_unverified').trim().toLowerCase();
    if(missing.length||status==='incomplete')return {key:'incomplete',label:'Datos incompletos',detail:missing.length?`Faltan: ${missing.join(', ')}`:'Hay datos nutricionales por revisar.'};
    if(status==='user_verified')return {key:'verified',label:'Verificado por vos',detail:'Marcado como revisado por vos contra la etiqueta.'};
    if(status==='source_complete')return {key:'source',label:'Fuente con datos · sin revisar',detail:'Hay nutrientes declarados, pero todavía no están verificados contra el envase.'};
    if(status==='manual_unverified')return {key:'manual',label:'Carga manual · sin revisar',detail:'Los valores fueron cargados manualmente y no consta una verificación.'};
    if(status==='legacy_unverified')return {key:'legacy',label:'Origen sin verificar',detail:'Registro anterior sin verificación de procedencia confirmada.'};
    if(/open food facts/i.test(String(food?.source||food?.sourceLabel||'')))return {key:'source',label:'Fuente externa',detail:'Revisá los valores contra la etiqueta del producto.'};
    return {key:'legacy',label:'Calidad sin verificar',detail:'No consta una comprobación independiente de los valores.'};
  }
  function uidNow(){
    try{if(typeof currentUser!=='undefined'&&currentUser?.id)return String(currentUser.id)}catch(_){}
    try{if(window.currentUser?.id)return String(window.currentUser.id)}catch(_){}
    return '';
  }
  function esc(value){const div=document.createElement('div');div.textContent=value??'';return div.innerHTML;}
  const reviewState={override:null,checking:false};
  function removePanel(form){form?.querySelector('#nutritionFoodE54Review')?.remove();}
  function shortId(){
    try{if(window.crypto?.randomUUID)return window.crypto.randomUUID().replace(/-/g,'').slice(0,16)}catch(_){}
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2,10)}`.slice(0,24);
  }
  function installOverride(food,uid,editing,signatureValue){
    reviewState.override={uid,signature:signatureValue,externalId:!editing?`custom-variant-${shortId()}`:null};
  }
  function renderReview(form,food,context,uid,matches,errorMessage=''){
    removePanel(form);
    const panel=document.createElement('section');panel.id='nutritionFoodE54Review';panel.className='nutrition-food-e54-review';panel.setAttribute('aria-labelledby','nutritionFoodE54ReviewTitle');
    const isError=Boolean(errorMessage);
    const head=isError?'No se pudo comprobar si existe un alimento similar':'Encontramos alimentos con nombres iguales o parecidos';
    const intro=isError?errorMessage:'No se fusionará ni modificará ningún alimento automáticamente. Revisá las coincidencias antes de continuar.';
    const matchHtml=(matches||[]).map((match,index)=>{
      const f=match.food||{};const state={raw:'Crudo',cooked:'Cocido',prepared:'Preparado',unspecified:'Sin especificar'}[prep(f.preparationState||f.preparation_state)]||'Sin especificar';
      const brand=text(f.brand)||'Sin marca indicada';const source=text(match.source||f.source||'Origen no registrado');
      const quality=qualityBadge(f);
      const macros=`${num(f.calories??f.calories_per_100g)??'—'} kcal · P ${num(f.protein??f.protein_per_100g)??'—'} g · C ${num(f.carbs??f.carbs_per_100g)??'—'} g · G ${num(f.fat??f.fat_per_100g)??'—'} g por 100 g`;
      const action= f.userFoodId ? `<button type="button" class="nutrition-food-e54-use" data-e54-use="${index}">Usar alimento existente</button>`:'';
      const diff=match.nutritionDiffs?.length?`<small class="nutrition-food-e54-diff">Valores distintos: ${esc(match.nutritionDiffs.join(' · '))}</small>`:'';
      return `<article class="nutrition-food-e54-match"><div class="nutrition-food-e54-match-top"><span class="nutrition-food-e54-match-kind is-${esc(match.kind)}">${esc(match.label)}</span><span class="nutrition-food-e54-match-source">${esc(source)}</span></div><strong>${esc(f.name||'Alimento')}</strong><span>${esc(brand)} · ${esc(state)} · Unidad: ${esc(unit(f.unit))}</span><small>${esc(macros)}</small><small class="nutrition-food-e54-quality-note is-${esc(quality.key)}">${esc(quality.label)}</small><small>${esc(match.reason)}</small>${diff}${action}</article>`;
    }).join('');
    panel.innerHTML=`<div class="nutrition-food-e54-review-head"><span aria-hidden="true">${isError?'!':'?'}</span><div><h4 id="nutritionFoodE54ReviewTitle">${esc(head)}</h4><p>${esc(intro)}</p></div></div>${matches?.length?`<div class="nutrition-food-e54-match-list">${matchHtml}</div>`:''}<div class="nutrition-food-e54-review-actions"><button type="button" class="nutrition-advanced-secondary" data-e54-dismiss>Seguir editando</button>${isError?`<button type="button" class="nutrition-advanced-secondary" data-e54-retry>Reintentar revisión</button>`:''}<button type="button" class="nutrition-food-e54-confirm" data-e54-continue>${isError?'Guardar sin verificar duplicados':(context?.editing?'Guardar cambios igualmente':'Crear igualmente como alimento separado')}</button></div><p class="nutrition-food-e54-footnote">${isError?'La comprobación no está disponible. Solo continuá si revisaste la biblioteca por tu cuenta.':(context?.editing?'Se guardarán cambios únicamente en el alimento que estás editando; la coincidencia no se modificará.':'Si confirmás, se conservará un registro independiente para evitar sobrescribir la coincidencia encontrada.')}</p>`;
    const actions=form.querySelector('.nutrition-advanced-actions');
    if(actions)form.insertBefore(panel,actions);else form.appendChild(panel);
    panel.querySelector('[data-e54-dismiss]')?.addEventListener('click',()=>removePanel(form));
    panel.querySelector('[data-e54-retry]')?.addEventListener('click',()=>{removePanel(form);form.requestSubmit()});
    panel.querySelector('[data-e54-continue]')?.addEventListener('click',()=>{
      const latestUid=uidNow();
      if(!latestUid||latestUid!==uid){
        panel.querySelector('.nutrition-food-e54-footnote').textContent='La sesión cambió. Cerrá este formulario y volvé a iniciar la operación con la cuenta actual.';return;
      }
      const currentSig=signature(food,latestUid);
      installOverride(food,latestUid,Boolean(context?.editing),currentSig);
      removePanel(form);form.requestSubmit();
    });
    panel.querySelectorAll('[data-e54-use]').forEach(button=>button.addEventListener('click',()=>{
      const match=matches[Number(button.dataset.e54Use)];if(!match?.food)return;
      const foodApi=window.AgendaFoodCatalog;
      const catalogHost=document.getElementById('nutritionFoodCatalog');
      if(catalogHost&&!catalogHost.hidden&&typeof foodApi?.select==='function'){
        foodApi.select(match.food);
        document.querySelector('#nutritionAdvancedModal [data-advanced-close]')?.click();
      }else{
        document.querySelector('#nutritionAdvancedModal [data-advanced-close]')?.click();
        if(typeof window.AgendaNutritionAdvanced?.openUserFoods==='function'){
          window.AgendaNutritionAdvanced.openUserFoods();
          window.setTimeout(()=>{const input=document.getElementById('nutritionUserFoodsSearch');if(input){input.value=text(match.food.name);input.dispatchEvent(new Event('input',{bubbles:true}));input.focus()}},40);
        }
      }
    }));
    panel.focus?.();
  }
  async function beforeSave(food,context={}){
    const form=context.form||document.getElementById('nutritionCustomFoodForm');
    if(!form||!food)return true;
    const uid=uidNow();
    if(!uid){renderReview(form,food,context,'',[],'No se pudo identificar la cuenta activa. Iniciá sesión y volvé a intentar.');return false;}
    const sig=signature(food,uid);
    if(reviewState.override&&reviewState.override.uid===uid&&reviewState.override.signature===sig){
      const override=reviewState.override;reviewState.override=null;
      if(override.externalId&&!context.editing){food.externalId=override.externalId;food.fingerprint='';}
      removePanel(form);return true;
    }
    reviewState.override=null;
    if(reviewState.checking)return false;
    reviewState.checking=true;
    try{
      const provider=window.AgendaNutritionData;
      if(typeof provider?.loadUserFoods!=='function')throw new Error('La biblioteca de alimentos propios todavía no está disponible.');
      const owned=await provider.loadUserFoods();
      if(uidNow()!==uid){renderReview(form,food,context,uid,[],'La cuenta activa cambió durante la comprobación. No se guardó nada. Cerrá el formulario y volvé a intentarlo.');return false;}
      let local=[];let partialFailure='';
      if(typeof provider.searchLocal==='function'){
        try{const pack=await provider.searchLocal(food.name);local=Array.isArray(pack?.all)?pack.all:[];}
        catch(err){partialFailure=err?.message||'No se pudo consultar el catálogo general.';}
      }
      if(uidNow()!==uid){renderReview(form,food,context,uid,[],'La cuenta activa cambió durante la comprobación. No se guardó nada. Cerrá el formulario y volvé a intentarlo.');return false;}
      const combined=[];const seen=new Set();
      for(const item of [...(Array.isArray(owned)?owned:[]),...local]){const id=sourceId(item);if(!seen.has(id)){seen.add(id);combined.push(item)}}
      const matches=findCandidates(food,combined,context.editing?(context.existingFood?.userFoodId||context.existingFood?.user_food_id):'');
      if(matches.length||partialFailure){renderReview(form,food,context,uid,matches,partialFailure?`La biblioteca propia se comprobó, pero no se pudo completar la búsqueda del catálogo: ${partialFailure}`:'');return false;}
      removePanel(form);return true;
    }catch(err){
      if(uidNow()!==uid){renderReview(form,food,context,uid,[],'La cuenta activa cambió durante la comprobación. No se guardó nada.');return false;}
      renderReview(form,food,context,uid,[],`No se pudo completar la comprobación. ${text(err?.message)||'Comprobá la conexión e intentá otra vez.'}`);return false;
    }finally{reviewState.checking=false;}
  }
  window.AgendaNutritionFoodQualityE54={normalize,nameSimilarity,classifyCandidate,findCandidates,qualityBadge,beforeSave,signature};
})();
