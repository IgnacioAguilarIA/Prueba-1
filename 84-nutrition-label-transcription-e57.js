(function(){
  'use strict';
  const FIELDS=[
    {key:'calories_per_100g',label:'Calorías',unit:'kcal',max:1000,aliases:['calorias','calories','kcal','energia','energy']},
    {key:'protein_per_100g',label:'Proteínas',unit:'g',max:100,aliases:['proteinas','proteina','protein','proteins']},
    {key:'carbs_per_100g',label:'Carbohidratos',unit:'g',max:100,aliases:['carbohidratos','carbohidrato','carbs','carbohydrates']},
    {key:'fat_per_100g',label:'Grasas',unit:'g',max:100,aliases:['grasas','grasa','fat','fats']},
    {key:'fiber_per_100g',label:'Fibra',unit:'g',max:100,aliases:['fibra','fiber','fibre']}
  ];
  const $=id=>document.getElementById(id);
  const text=value=>String(value??'').trim();
  const esc=value=>{const el=document.createElement('span');el.textContent=value??'';return el.innerHTML};
  function activeUid(){try{if(typeof currentUser!=='undefined'&&currentUser?.id)return String(currentUser.id)}catch(_){}try{if(window.currentUser?.id)return String(window.currentUser.id)}catch(_){}return ''}
  function normalizeToken(value){return text(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
  function parseNumber(value){if(value===null||value===undefined||String(value).trim()==='')return null;const s=String(value).trim().replace(',','.');if(!/^(?:\d+\.?\d*|\.\d+)$/.test(s))return NaN;const n=Number(s);return Number.isFinite(n)?n:NaN}
  function missingAliases(food){const values=Array.isArray(food?.nutrition_missing_fields)?food.nutrition_missing_fields:[];return new Set(values.map(normalizeToken))}
  function isDeclaredMissing(food,field){const vals=missingAliases(food);return field.aliases.some(alias=>{const token=normalizeToken(alias);return [...vals].some(value=>value===token||value.startsWith(token+' ')||value.includes(' '+token+' ')||value.endsWith(' '+token))})}
  function round2(value){return Math.round((value+Number.EPSILON)*100)/100}
  function labelSourceUrl(value){const raw=text(value);if(!raw)return null;if(raw.length>500)throw new Error('La URL de la fuente no puede superar 500 caracteres.');let url;try{url=new URL(raw)}catch(_){throw new Error('La URL de la fuente no es válida. Usá una dirección completa https:// o http://.')}if(!['http:','https:'].includes(url.protocol))throw new Error('La fuente debe utilizar https:// o http://.');return url.href}
  function normalizeTranscription(input,food){
    const basis=input?.basis==='portion'?'portion':'100g';
    const portion=parseNumber(input?.portionGrams);
    if(basis==='portion'&&(!Number.isFinite(portion)||portion<1||portion>5000))throw new Error('Indicá el peso de una porción entre 1 y 5000 gramos.');
    const notReported=new Set(Array.isArray(input?.notReported)?input.notReported.map(String):[]);
    const valuesPer100g={};const missingFields=[];const changes=[];
    for(const field of FIELDS){
      const oldRaw=food?.[field.key];
      const oldValue=oldRaw===null||oldRaw===undefined||String(oldRaw).trim()===''?null:Number(oldRaw);
      if(notReported.has(field.key)){
        // Preserve a previously known number but mark that this label did not confirm it.
        valuesPer100g[field.key]=Number.isFinite(oldValue)&&oldValue>=0&&oldValue<=field.max?oldValue:null;
        missingFields.push(`${field.label}${field.key==='calories_per_100g'?' kcal':' g'}`);
        changes.push({key:field.key,label:field.label,oldValue:Number.isFinite(oldValue)?oldValue:null,newValue:Number.isFinite(oldValue)?oldValue:null,missing:true,changed:false});
        continue;
      }
      const raw=parseNumber(input?.values?.[field.key]);
      if(raw===null||!Number.isFinite(raw)||raw<0)throw new Error(`Ingresá un valor numérico válido para ${field.label}, o marcá que la fuente no lo informa.`);
      const value=basis==='portion'?round2(raw*100/portion):round2(raw);
      if(value>field.max)throw new Error(`${field.label} convertido a por 100 g supera el límite de validación (${field.max} ${field.unit}). Revisá el peso de la porción y el valor transcrito.`);
      valuesPer100g[field.key]=value;
      changes.push({key:field.key,label:field.label,oldValue:Number.isFinite(oldValue)?oldValue:null,newValue:value,missing:false,changed:oldValue===null||!Number.isFinite(oldValue)||Math.abs(oldValue-value)>0.005,delta:oldValue===null||!Number.isFinite(oldValue)?null:round2(value-oldValue),percent:oldValue===null||!Number.isFinite(oldValue)||oldValue===0?null:round2((value-oldValue)/Math.abs(oldValue)*100)});
    }
    const sourceLabel=text(input?.sourceLabel);
    if(!sourceLabel||sourceLabel.length>160)throw new Error('Indicá la fuente revisada (entre 1 y 160 caracteres).');
    const sourceUrl=labelSourceUrl(input?.sourceUrl);
    const macros=['protein_per_100g','carbs_per_100g','fat_per_100g','fiber_per_100g'].filter(key=>!notReported.has(key)).reduce((sum,key)=>sum+valuesPer100g[key],0);
    const warnings=[];
    if(macros>100.5)warnings.push('La suma de proteínas, carbohidratos, grasas y fibra supera 100 g por 100 g. Revisá que no se hayan mezclado unidades o bases.');
    const energy=valuesPer100g.calories_per_100g;
    if(!notReported.has('calories_per_100g')&&['protein_per_100g','carbs_per_100g','fat_per_100g'].every(key=>!notReported.has(key))){const estimate=valuesPer100g.protein_per_100g*4+valuesPer100g.carbs_per_100g*4+valuesPer100g.fat_per_100g*9;const tolerance=Math.max(60,Math.max(energy,estimate)*0.35);if(Math.abs(energy-estimate)>tolerance)warnings.push(`La energía indicada (${energy} kcal/100 g) difiere de una estimación simple de macros (${round2(estimate)} kcal/100 g). Puede haber redondeos u otros componentes; comprobá la transcripción.`)}
    return {basis,portionGrams:basis==='portion'?portion:null,valuesPer100g,missingFields,sourceLabel,sourceUrl,changes,warnings,status:missingFields.length?'incomplete':'user_verified',verifiedAt:missingFields.length?null:new Date().toISOString()};
  }
  function format(value,unit=''){if(value===null||value===undefined||!Number.isFinite(Number(value)))return 'Sin dato';return new Intl.NumberFormat('es-AR',{maximumFractionDigits:2}).format(Number(value))+(unit?` ${unit}`:'')}
  function snapshot(food){const reports=window.AgendaNutritionQualityReports;return typeof reports?.verificationSnapshot==='function'?reports.verificationSnapshot(food):null}
  let backdrop=null,returnFocus=null,busy=false,currentFood=null,currentUid='';
  function close(restore=true){if(backdrop)backdrop.remove();backdrop=null;currentFood=null;currentUid='';busy=false;if(restore&&returnFocus?.isConnected)returnFocus.focus();returnFocus=null}
  function setError(message){const node=backdrop?.querySelector('[data-e57-error]');if(node)node.textContent=message||''}
  function readForm(){
    const basis=backdrop.querySelector('[name=e57-basis]:checked')?.value||'100g';
    const values={};const notReported=[];
    for(const field of FIELDS){const node=backdrop.querySelector(`[data-e57-value="${field.key}"]`);const missing=backdrop.querySelector(`[data-e57-missing="${field.key}"]`);if(missing?.checked)notReported.push(field.key);else values[field.key]=node?.value??'';}
    return {basis,portionGrams:backdrop.querySelector('[data-e57-portion]')?.value,values,notReported,sourceLabel:backdrop.querySelector('[data-e57-source-label]')?.value,sourceUrl:backdrop.querySelector('[data-e57-source-url]')?.value};
  }
  function preview(){
    if(!backdrop||!currentFood)return;
    const previewNode=backdrop.querySelector('[data-e57-preview]');const warningNode=backdrop.querySelector('[data-e57-warnings]');const submit=backdrop.querySelector('[data-e57-submit]');
    try{
      const result=normalizeTranscription(readForm(),currentFood);
      const rows=result.changes.map(change=>`<tr><th>${esc(change.label)}</th><td>${esc(format(change.oldValue,change.key==='calories_per_100g'?'kcal':'g'))}</td><td>${change.missing?`${esc(format(change.newValue,change.key==='calories_per_100g'?'kcal':'g'))}<small>No informado por esta fuente</small>`:esc(format(change.newValue,change.key==='calories_per_100g'?'kcal':'g'))}</td><td class="${change.changed?'e57-changed':''}">${change.changed?(change.percent===null?'Cambio':`${change.percent>0?'+':''}${format(change.percent,'%')}`):'Sin cambio'}</td></tr>`).join('');
      previewNode.innerHTML=`<div class="e57-preview-title"><strong>Comparación antes de guardar</strong><span>${result.status==='incomplete'?'Quedará como incompleto':'Podrá quedar verificado por vos'}</span></div><div class="e57-table-wrap"><table><thead><tr><th>Nutriente</th><th>Valor actual</th><th>Valor transcrito / 100 g</th><th>Diferencia</th></tr></thead><tbody>${rows}</tbody></table></div>`;
      warningNode.innerHTML=result.warnings.map(w=>`<p class="e57-warning">${esc(w)}</p>`).join('');
      const acknowledged=backdrop.querySelector('[data-e57-ack]')?.checked;
      submit.disabled=!acknowledged||busy;
      submit.dataset.valid='true';submit.dataset.result=JSON.stringify(result);
    }catch(error){previewNode.innerHTML='<p class="e57-preview-placeholder">Completá los campos para ver la comparación.</p>';warningNode.textContent=error?.message||'Revisá los valores.';submit.disabled=true;submit.dataset.valid='false';delete submit.dataset.result;}
  }
  function renderDialog(food){
    const sourceText=text(food.data_source_label)||'Etiqueta del envase';
    const missing=new Set(Array.isArray(food.nutrition_missing_fields)?food.nutrition_missing_fields.map(normalizeToken):[]);
    const fields=FIELDS.map(field=>{
      const raw=food[field.key];const known=raw!==null&&raw!==undefined&&String(raw).trim()!==''&&Number.isFinite(Number(raw));
      const marker=field.aliases.some(alias=>{const t=normalizeToken(alias);return [...missing].some(v=>v===t||v.startsWith(t+' ')||v.includes(' '+t+' ')||v.endsWith(' '+t))});
      const isMissing=marker||!known;
      return `<div class="e57-field"><div class="e57-field-row"><label for="e57-${field.key}">${esc(field.label)} (${field.unit})</label><label class="e57-missing-toggle"><input type="checkbox" data-e57-missing="${field.key}" ${isMissing?'checked':''}>La fuente no lo informa</label></div><input id="e57-${field.key}" data-e57-value="${field.key}" type="number" min="0" max="${field.max*50}" step="any" inputmode="decimal" value="${isMissing?'':esc(known?String(raw):'')}" ${isMissing?'disabled':''}><small>Actual: ${esc(format(known?Number(raw):null,field.unit))} por 100 g. Si está sin informar, el valor previo se conserva pero queda marcado como no confirmado por esta fuente.</small></div>`;
    }).join('');
    const oldSource=text(food.data_source_label||food.source)||'Origen no registrado';let oldUrl='';try{const parsed=new URL(text(food.data_source_url||''));if(['http:','https:'].includes(parsed.protocol))oldUrl=`<a href="${esc(parsed.href)}" target="_blank" rel="noopener noreferrer">Abrir fuente guardada ↗</a>`;}catch(_){}
    backdrop.innerHTML=`<section class="e57-dialog" role="dialog" aria-modal="true" aria-labelledby="e57-title" aria-describedby="e57-intro" tabindex="-1"><header><div><p class="e57-eyebrow">E57 · Trazabilidad nutricional</p><h3 id="e57-title">Transcribir etiqueta</h3><p id="e57-intro">${esc(food.name||'Alimento')} · ${esc(food.brand||'Sin marca')}. Compará los valores actuales con los de una etiqueta o fuente confiable antes de guardar.</p></div><button type="button" data-e57-close aria-label="Cerrar">×</button></header><aside class="e57-existing-source"><strong>Procedencia guardada actualmente</strong><span>${esc(oldSource)}</span>${oldUrl}<p>Al guardar, la procedencia visible se reemplazará por la que ingreses abajo. Copiá o conservá el enlace anterior si todavía lo necesitás.</p></aside><div class="e57-source-grid"><label>Fuente revisada<input data-e57-source-label maxlength="160" value="Etiqueta del envase" autocomplete="off" required></label><label>URL de la fuente (opcional)<input data-e57-source-url maxlength="500" type="url" placeholder="https://…" value="" autocomplete="url"></label></div><fieldset class="e57-basis"><legend>¿Cómo aparecen los valores en la fuente?</legend><label><input type="radio" name="e57-basis" value="100g" checked>Por 100 g</label><label><input type="radio" name="e57-basis" value="portion">Por porción</label><label data-e57-portion-wrap hidden>Peso de la porción (g)<input data-e57-portion type="number" min="1" max="5000" step="any" value="100"></label><p>Para líquidos, utilizá valores por 100 g o una porción pesada en gramos. No se convierten mililitros a gramos sin una densidad conocida. Al cambiar de base, los campos se limpian para evitar mezclar unidades.</p></fieldset><div class="e57-fields">${fields}</div><div data-e57-preview class="e57-preview"><p class="e57-preview-placeholder">Completá los campos para ver la comparación.</p></div><div data-e57-warnings class="e57-warnings" role="status" aria-live="polite"></div><label class="e57-ack"><input type="checkbox" data-e57-ack><span>Confirmo que transcribí fielmente los valores desde la fuente indicada y revisé las diferencias. Los nutrientes no informados permanecerán sin confirmar.</span></label><p data-e57-error class="e57-error" role="alert" aria-live="assertive"></p><footer><button type="button" data-e57-close>Cancelar</button><button type="button" data-e57-submit disabled>Guardar transcripción</button></footer><p class="e57-footnote">Si todos los nutrientes están informados, la ficha quedará marcada como revisada por vos. Si falta alguno, conservará el estado incompleto y no tendrá fecha de verificación. Los valores anteriores no se alteran en comidas e historiales ya registrados.</p></section>`;
    const dialog=backdrop.querySelector('.e57-dialog');
    backdrop.querySelectorAll('[data-e57-close]').forEach(button=>button.addEventListener('click',()=>close(true)));
    backdrop.addEventListener('click',event=>{if(event.target===backdrop)close(true)});
    const update=()=>preview();
    backdrop.querySelectorAll('input').forEach(input=>input.addEventListener('input',update));
    backdrop.querySelectorAll('[name=e57-basis]').forEach(radio=>radio.addEventListener('change',()=>{
      const portion=radio.value==='portion'&&radio.checked;
      backdrop.querySelector('[data-e57-portion-wrap]').hidden=!portion;
      for(const field of FIELDS){const node=backdrop.querySelector(`[data-e57-value="${field.key}"]`);const missing=backdrop.querySelector(`[data-e57-missing="${field.key}"]`);if(missing?.checked){node.disabled=true;node.value='';continue;}node.disabled=false;node.value='';}
      update();
    }));
    backdrop.querySelectorAll('[data-e57-missing]').forEach(box=>box.addEventListener('change',()=>{const input=backdrop.querySelector(`[data-e57-value="${box.dataset.e57Missing}"]`);input.disabled=box.checked;if(box.checked)input.value='';else input.value='';update()}));
    backdrop.querySelector('[data-e57-ack]').addEventListener('change',update);
    backdrop.querySelector('[data-e57-submit]').addEventListener('click',save);
    preview();dialog.focus();backdrop.querySelector('[data-e57-source-label]').focus();
  }
  async function save(){
    if(busy||!backdrop)return;const submit=backdrop.querySelector('[data-e57-submit]');if(submit.disabled||submit.dataset.valid!=='true')return;
    const uid=activeUid();if(!uid||uid!==currentUid){setError('La cuenta cambió. Cerrá el cuadro y volvé a abrir la ficha con la cuenta correcta.');return;}
    const result=JSON.parse(submit.dataset.result||'null');if(!result){setError('No se pudo validar la transcripción. Volvé a revisar los campos.');return;}
    const api=window.AgendaNutritionData;if(typeof api?.applyNutritionLabelTranscription!=='function'){setError('La función de guardado no está disponible. Recargá la aplicación e intentá de nuevo.');return;}
    busy=true;backdrop.querySelectorAll('button,input,select').forEach(node=>node.disabled=true);setError('');
    try{
      await api.applyNutritionLabelTranscription(currentFood.id,{expectedSnapshot:snapshot(currentFood),valuesPer100g:result.valuesPer100g,missingFields:result.missingFields,sourceLabel:result.sourceLabel,sourceUrl:result.sourceUrl,confirmed:true});
      if(activeUid()!==uid)throw new Error('La cuenta cambió durante el guardado. Recargá el informe para comprobar el resultado.');
      const name=currentFood.name;close(false);const reports=window.AgendaNutritionQualityReports;
      if(typeof reports?.refresh==='function')await reports.refresh();
      $('nutritionQualityStatus')?.replaceChildren(document.createTextNode(result.status==='user_verified'?`Se corrigieron los datos de «${name}» y se registró tu revisión.`:`Se actualizaron los datos de «${name}». La ficha sigue incompleta porque esta fuente no informa todos los nutrientes.`));
    }catch(error){busy=false;backdrop.querySelectorAll('button,input,select').forEach(node=>node.disabled=false);setError(error?.message||'No se pudo guardar la transcripción. Verificá la conexión y volvé a intentar.');preview();}
  }
  function handleKeydown(event){
    if(!backdrop)return false;
    if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close(true);return true;}
    if(event.key==='Tab'){
      const nodes=[...backdrop.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])')].filter(node=>!node.hidden);
      if(!nodes.length)return true;const first=nodes[0],last=nodes[nodes.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
      return true;
    }
    return false;
  }
  function open(food){
    if(!food?.id||!food?.updated_at){const status=$('nutritionQualityStatus');if(status)status.textContent='No se puede abrir la transcripción porque falta el identificador o la fecha de actualización del alimento. Recargá el informe.';return;}
    if(backdrop)close(false);returnFocus=document.activeElement;currentFood=food;currentUid=activeUid();
    if(!currentUid){const status=$('nutritionQualityStatus');if(status)status.textContent='Iniciá sesión para corregir alimentos propios.';return;}
    backdrop=document.createElement('div');backdrop.className='e57-backdrop';backdrop.id='e57-label-transcription-backdrop';document.body.appendChild(backdrop);renderDialog(food);
  }
  window.AgendaNutritionLabelTranscriptionE57={FIELDS,parseNumber,normalizeTranscription,isDeclaredMissing,open,close,handleKeydown};
})();
