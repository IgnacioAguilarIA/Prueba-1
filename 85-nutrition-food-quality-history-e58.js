/* E58 — Historial duradero y legible de cambios en alimentos personalizados. */
(function(){
  'use strict';
  const $=(root,id)=>root?.querySelector(`#${id}`);
  const text=value=>String(value??'').trim();
  const FIELD_LABELS={
    name:'Nombre',brand:'Marca',source:'Fuente interna',external_id:'Identificador externo',
    data_source_label:'Procedencia',data_source_url:'URL de procedencia',
    nutrition_quality_status:'Estado nutricional',nutrition_missing_fields:'Nutrientes no informados',
    nutrition_verified_at:'Fecha de verificación',calories_per_100g:'Calorías (kcal/100 g)',
    protein_per_100g:'Proteínas (g/100 g)',carbs_per_100g:'Carbohidratos (g/100 g)',
    fat_per_100g:'Grasas (g/100 g)',fiber_per_100g:'Fibra (g/100 g)',
    quantity_label:'Etiqueta de cantidad',serving_size:'Tamaño de porción',serving_quantity:'Cantidad por porción',
    unit:'Unidad',preparation_state:'Preparación',density_g_per_ml:'Densidad (g/ml)',
    grams_per_unit:'Gramos por unidad',grams_per_portion:'Gramos por porción',
    ingredients:'Ingredientes declarados',categories:'Categorías',labels:'Etiquetas'
  };
  const QUALITY_LABELS={source_complete:'Datos presentes en la fuente; sin revisión personal',user_verified:'Revisado personalmente',manual_unverified:'Carga manual sin verificar',incomplete:'Datos incompletos',legacy_unverified:'Registro anterior sin verificar'};
  const OPERATION_LABELS={created:'Creación de alimento',updated:'Modificación de alimento',deleted:'Eliminación de alimento'};
  let backdrop=null,returnFocus=null,busy=false,ownerUid='',foodFilterId='',foodFilterName='',rows=[],hasMore=false,cursor=null,appliedRange={from:'',toExclusive:''};
  const PAGE_SIZE=100;
  function escape(value){const n=document.createElement('span');n.textContent=String(value??'');return n.innerHTML;}
  function activeUid(){try{if(typeof currentUser!=='undefined'&&currentUser?.id)return String(currentUser.id)}catch(_){}try{if(window.currentUser?.id)return String(window.currentUser.id)}catch(_){}return '';}
  function formatDate(value){if(!value)return 'Fecha no registrada';const date=new Date(value);return Number.isFinite(date.getTime())?new Intl.DateTimeFormat('es-AR',{dateStyle:'medium',timeStyle:'short'}).format(date):'Fecha no válida';}
  function formatValue(key,value){
    if(value===null||value===undefined||value==='')return 'Sin dato';
    if(key==='nutrition_missing_fields')return Array.isArray(value)?(value.length?value.join(', '):'Ningún nutriente marcado como faltante'):String(value);
    if(key==='nutrition_quality_status')return QUALITY_LABELS[String(value)]||String(value);
    if(key==='nutrition_verified_at')return formatDate(value);
    if(Array.isArray(value))return value.length?value.join(', '):'Vacío';
    if(typeof value==='object')return '[dato estructurado]';
    if(['calories_per_100g','protein_per_100g','carbs_per_100g','fat_per_100g','fiber_per_100g','serving_quantity','density_g_per_ml','grams_per_unit','grams_per_portion'].includes(key)){
      const n=Number(value);if(Number.isFinite(n))return new Intl.NumberFormat('es-AR',{maximumFractionDigits:2}).format(n);
    }
    return String(value);
  }
  function normalizeEntry(entry){
    const operation=Object.prototype.hasOwnProperty.call(OPERATION_LABELS,String(entry?.operation))?String(entry.operation):'updated';
    const fields=Array.isArray(entry?.changed_fields)?entry.changed_fields.map(String).filter(key=>Object.prototype.hasOwnProperty.call(FIELD_LABELS,key)):[];
    const before=entry?.before_snapshot&&typeof entry.before_snapshot==='object'?entry.before_snapshot:{};
    const after=entry?.after_snapshot&&typeof entry.after_snapshot==='object'?entry.after_snapshot:{};
    return {id:entry?.id, userFoodId:entry?.user_food_id||null, foodName:text(entry?.food_name)||text(after.name)||text(before.name)||'Alimento',operation,
      operationLabel:OPERATION_LABELS[operation],changedAt:entry?.changed_at||null,changedBy:entry?.changed_by||null,fields,before,after};
  }
  function changedRows(entry){
    const row=normalizeEntry(entry);const keys=row.fields.length?row.fields:Object.keys(FIELD_LABELS).filter(key=>Object.prototype.hasOwnProperty.call(row.after,key)||Object.prototype.hasOwnProperty.call(row.before,key));
    return keys.filter(key=>{if(key==='updated_at'||key==='created_at')return false;const value=row.operation==='deleted'?row.before[key]:row.after[key];if(row.operation==='created'||row.operation==='deleted')return value!==null&&value!==undefined&&value!==''&&!(Array.isArray(value)&&value.length===0);return true;}).map(key=>({key,label:FIELD_LABELS[key],before:formatValue(key,row.before[key]),after:formatValue(key,row.after[key])}));
  }
  function close(restore=true){if(!backdrop)return;const old=backdrop;backdrop=null;old.remove();document.removeEventListener('keydown',onKeyDown);busy=false;rows=[];ownerUid='';foodFilterId='';foodFilterName='';hasMore=false;cursor=null;appliedRange={from:'',toExclusive:''};if(restore&&returnFocus?.isConnected)returnFocus.focus();returnFocus=null;}
  function setStatus(message,isError=false){const node=$ (backdrop,'e58-status');if(node){node.textContent=message||'';node.classList.toggle('e58-error',!!isError);}}
  function filterRows(){
    const operation=$ (backdrop,'e58-operation')?.value||'all';const query=text($ (backdrop,'e58-search')?.value).toLocaleLowerCase('es-AR');
    return rows.filter(raw=>{const item=normalizeEntry(raw);if(foodFilterId&&String(item.userFoodId||'')!==foodFilterId)return false;if(operation!=='all'&&item.operation!==operation)return false;
      const corpus=[item.foodName,item.operationLabel,item.changedAt,item.changedBy,...item.fields.map(k=>FIELD_LABELS[k]),...Object.values(item.before),...Object.values(item.after)].map(value=>Array.isArray(value)?value.join(' '):String(value??'')).join(' ').toLocaleLowerCase('es-AR');return !query||corpus.includes(query);});
  }
  function localDateBoundary(value,addDay=false){
    if(!value)return '';
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error('Ingresá una fecha válida para el período del historial.');
    const [year,month,day]=value.split('-').map(Number);const date=new Date(year,month-1,day);
    if(date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day)throw new Error('Una de las fechas del historial no es válida.');
    if(addDay)date.setDate(date.getDate()+1);
    return date.toISOString();
  }
  function readDateRange(){
    const fromValue=text($(backdrop,'e59-from')?.value),toValue=text($(backdrop,'e59-to')?.value);
    const from=localDateBoundary(fromValue,false),toExclusive=localDateBoundary(toValue,true);
    if(from&&toExclusive&&new Date(from)>=new Date(toExclusive))throw new Error('La fecha inicial debe ser anterior o igual a la fecha final.');
    return {from,toExclusive,fromValue,toValue};
  }
  function cursorFrom(raw){return raw&&raw.changed_at&&raw.id!==undefined?{changedAt:String(raw.changed_at),id:String(raw.id)}:null;}
  function updatePagination(){
    if(!backdrop)return;
    const more=$(backdrop,'e59-more'),exportButton=$(backdrop,'e59-export'),note=$(backdrop,'e59-pagination-note');
    if(more){more.disabled=busy||!hasMore||!cursor;more.textContent=busy?'Consultando…':hasMore?'Cargar 100 cambios más antiguos':'No hay más cambios cargados';}
    if(exportButton)exportButton.disabled=busy||filterRows().length===0;
    if(note)note.textContent=`${rows.length} evento(s) cargado(s) de este período. La exportación incluye solo los eventos cargados que coinciden con los filtros de esta pantalla.${hasMore?' Hay más cambios anteriores disponibles.':''}`;
  }
  function render(){
    if(!backdrop)return;const list=$(backdrop,'e58-list');if(!list)return;const selected=filterRows();
    const dateLabel=appliedRange.from||appliedRange.toExclusive?' · período aplicado':' · todo el historial';
    $(backdrop,'e58-count').textContent=foodFilterId?`Historial de «${foodFilterName}». ${rows.length} evento(s) cargado(s), del más reciente al más antiguo${dateLabel}.`:`Últimos cambios de tus alimentos personalizados. ${rows.length} evento(s) cargado(s)${dateLabel}. Los resultados se cargan en páginas de hasta 100.`;
    if(!selected.length){list.innerHTML=`<div class="e58-empty"><strong>${rows.length?'No hay cambios que coincidan con estos filtros.':'Todavía no hay cambios registrados en este período.'}</strong><p>${rows.length?'Probá quitar el filtro o cambiar la búsqueda.':'El historial comienza con la instalación de E58; no se pueden reconstruir cambios anteriores.'}</p></div>`;updatePagination();return;}
    list.innerHTML=selected.map(raw=>{
      const item=normalizeEntry(raw);const details=changedRows(raw);const actor=item.changedBy?(item.changedBy===ownerUid?'Tu cuenta':'Otra cuenta autorizada'):'Usuario no identificado';
      const rowsHtml=details.map(change=>`<div class="e58-diff-row"><strong>${escape(change.label)}</strong><div class="e58-diff-values"><span class="e58-before"><small>Antes</small>${escape(change.before)}</span><span class="e58-arrow" aria-hidden="true">→</span><span class="e58-after"><small>Después</small>${escape(item.operation==='deleted'?'Registro eliminado':change.after)}</span></div></div>`).join('');
      return `<article class="e58-event e58-op-${escape(item.operation)}"><header><div><span class="e58-operation-tag">${escape(item.operationLabel)}</span><h3>${escape(item.foodName)}</h3></div><time datetime="${escape(item.changedAt||'')}">${escape(formatDate(item.changedAt))}</time></header><p class="e58-event-meta">${escape(actor)} · ${details.length} campo(s) relevante(s) · ID ${escape(item.id)}</p><div class="e58-diff-list">${rowsHtml||'<p class="e58-footnote">No se registraron cambios en los campos visibles.</p>'}</div></article>`;
    }).join('');
    updatePagination();
  }
  function csvCell(value){
    let content=String(value??'');
    if(/^[=+@\-\t\r]/.test(content))content="'"+content;
    return '"'+content.replace(/"/g,'""').replace(/\r\n/g,'\n').replace(/[\r\n]/g,' ')+'"';
  }
  function exportVisibleCsv(){
    const selected=filterRows();if(!selected.length){setStatus('No hay cambios visibles para exportar.',true);return;}
    const header=['ID evento','Fecha UTC','Operación','Alimento','ID alimento','Cuenta actora','Campos modificados','Antes (JSON)','Después (JSON)'];
    const csv=[header,...selected.map(raw=>{const item=normalizeEntry(raw);return [item.id,item.changedAt,item.operationLabel,item.foodName,item.userFoodId,item.changedBy,item.fields.map(k=>FIELD_LABELS[k]).join('; '),JSON.stringify(item.before),JSON.stringify(item.after)];})].map(row=>row.map(csvCell).join(',')).join('\r\n');
    const blob=new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`agenda-fich-historial-alimentos-${new Date().toISOString().slice(0,10)}.csv`;link.hidden=true;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    setStatus(`Exportados ${selected.length} eventos cargados que coinciden con los filtros visibles.`);
  }
  async function reload(){
    if(busy||!backdrop)return;const currentBackdrop=backdrop;const uid=activeUid();if(!uid){setStatus('No se pudo identificar la cuenta activa. Iniciá sesión nuevamente.',true);return;}
    let range;try{range=readDateRange();}catch(error){setStatus(String(error.message||error),true);return;}
    ownerUid=uid;busy=true;rows=[];cursor=null;hasMore=false;appliedRange={from:range.from,toExclusive:range.toExclusive};const reloadButton=$(backdrop,'e59-apply');const reloadButtonOld=$(backdrop,'e58-reload');if(reloadButton)reloadButton.disabled=true;if(reloadButtonOld)reloadButtonOld.disabled=true;setStatus('Consultando el historial de tu cuenta…');$(backdrop,'e58-list').innerHTML='';updatePagination();
    try{
      const api=window.AgendaNutritionData;if(typeof api?.loadFoodQualityHistory!=='function')throw new Error('No está disponible la lectura del historial. Recargá la aplicación.');
      const result=await api.loadFoodQualityHistory({userFoodId:foodFilterId||undefined,limit:PAGE_SIZE,from:range.from||undefined,toExclusive:range.toExclusive||undefined});
      if(backdrop!==currentBackdrop)return;if(activeUid()!==uid)throw new Error('La cuenta cambió durante la consulta. No se mostrarán los resultados anteriores.');
      rows=Array.isArray(result)?result:[];cursor=rows.length?cursorFrom(rows[rows.length-1]):null;hasMore=rows.length===PAGE_SIZE;setStatus(`Se cargaron ${rows.length} evento(s). El historial está limitado a tu cuenta y es de solo lectura.`);render();
    }catch(error){if(backdrop!==currentBackdrop)return;rows=[];cursor=null;hasMore=false;const message=String(error?.message||error||'Error desconocido');setStatus(message.includes('sql/37-')?message:`No se pudo cargar el historial. ${message}`,true);$(backdrop,'e58-list').innerHTML='<div class="e58-empty"><strong>No se pudo recuperar el historial</strong><p>Verificá la conexión, que la sesión siga activa y que la migración E58 esté instalada. No se mostrarán datos antiguos de otra cuenta.</p></div>';updatePagination();}
    finally{if(backdrop===currentBackdrop){busy=false;if(reloadButton)reloadButton.disabled=false;if(reloadButtonOld)reloadButtonOld.disabled=false;updatePagination();}}
  }
  async function loadMore(){
    if(busy||!backdrop||!hasMore||!cursor)return;const currentBackdrop=backdrop;const uid=ownerUid;
    if(!uid||activeUid()!==uid){rows=[];cursor=null;hasMore=false;setStatus('La cuenta cambió. Actualizá el historial para consultar los datos de la cuenta actual.',true);render();return;}
    busy=true;updatePagination();setStatus('Cargando cambios más antiguos…');
    try{
      const api=window.AgendaNutritionData;if(typeof api?.loadFoodQualityHistory!=='function')throw new Error('No está disponible la lectura del historial.');
      const result=await api.loadFoodQualityHistory({userFoodId:foodFilterId||undefined,limit:PAGE_SIZE,from:appliedRange.from||undefined,toExclusive:appliedRange.toExclusive||undefined,cursor});
      if(backdrop!==currentBackdrop)return;if(activeUid()!==uid)throw new Error('La cuenta cambió durante la consulta. No se mostrarán los resultados anteriores.');
      const page=Array.isArray(result)?result:[];const seen=new Set(rows.map(row=>String(row.id)));for(const row of page){if(!seen.has(String(row.id))){rows.push(row);seen.add(String(row.id));}}
      cursor=page.length?cursorFrom(page[page.length-1]):cursor;hasMore=page.length===PAGE_SIZE;setStatus(page.length?`Se agregaron ${page.length} evento(s) más al historial.`:'No quedan más eventos en este período.');render();
    }catch(error){if(backdrop!==currentBackdrop)return;const message=String(error?.message||error||'Error desconocido');if(activeUid()!==uid){rows=[];cursor=null;hasMore=false;render();}setStatus(`No se pudieron cargar los eventos anteriores. ${message}`,true);}
    finally{if(backdrop===currentBackdrop){busy=false;updatePagination();}}
  }
  function onKeyDown(event){if(!backdrop)return;if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();close(true);return;}if(event.key!=='Tab')return;event.stopImmediatePropagation();const nodes=[...backdrop.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])')].filter(node=>!node.hidden);if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}
  async function open(options={},opener=document.activeElement){
    const requestedId=text(typeof options==='string'?options:options?.userFoodId);const expectedOwner=text(typeof options==='object'?options?.expectedUserId:'');
    if(requestedId&&expectedOwner&&activeUid()!==expectedOwner){const parentStatus=document.getElementById('nutritionQualityStatus');if(parentStatus)parentStatus.textContent='La cuenta cambió desde que se abrió el informe. Actualizá el informe antes de consultar el historial de este alimento.';return;}
    if(backdrop)close(false);returnFocus=opener;foodFilterId=requestedId;foodFilterName=text(typeof options==='object'?options?.foodName:'');ownerUid=activeUid();
    backdrop=document.createElement('div');backdrop.className='e58-backdrop';backdrop.id='e58-history-backdrop';backdrop.innerHTML=`<section class="e58-dialog" role="dialog" aria-modal="true" aria-labelledby="e58-title" aria-describedby="e58-intro" tabindex="-1"><header class="e58-head"><div><p class="e58-eyebrow">ALIMENTACIÓN · TRAZABILIDAD</p><h2 id="e58-title">Historial de cambios</h2><p id="e58-intro">Consultá las versiones anteriores y posteriores de tus alimentos. Los eventos los registra Supabase cuando se crea, modifica o elimina una ficha.</p></div><button type="button" class="e58-close" data-e58-close aria-label="Cerrar historial">×</button></header><p id="e58-count" class="e58-context"></p><div class="e58-controls"><label>Desde<input type="date" id="e59-from"></label><label>Hasta<input type="date" id="e59-to"></label><button type="button" class="small-btn" id="e59-apply">Aplicar fechas</button><label>Tipo de cambio<select id="e58-operation"><option value="all">Todos</option><option value="created">Creación</option><option value="updated">Modificación</option><option value="deleted">Eliminación</option></select></label><label>Buscar en el historial<input type="search" id="e58-search" maxlength="120" placeholder="Nombre, campo o valor…" autocomplete="off"></label><button type="button" class="small-btn" id="e58-reload">Actualizar</button></div><div class="e59-toolbar"><button type="button" class="small-btn" id="e59-export">Exportar cambios visibles CSV</button><button type="button" class="small-btn" id="e59-more">Cargar 100 cambios más antiguos</button></div><p id="e59-pagination-note" class="e58-footnote" role="status" aria-live="polite"></p><p id="e58-status" class="e58-status" role="status" aria-live="polite">Preparando historial…</p><div id="e58-list" class="e58-list"></div><footer class="e58-footnote">El historial incluye los cambios registrados desde que se instaló la migración E58. La exportación contiene solo los eventos cargados que coinciden con los filtros aplicados; no modifica el historial ni restaura valores.</footer></section>`;
    document.body.appendChild(backdrop);backdrop.addEventListener('click',event=>{if(event.target===backdrop)close(true)});backdrop.querySelector('[data-e58-close]').addEventListener('click',()=>close(true));backdrop.querySelector('#e58-reload').addEventListener('click',reload);backdrop.querySelector('#e59-apply').addEventListener('click',reload);backdrop.querySelector('#e59-more').addEventListener('click',loadMore);backdrop.querySelector('#e59-export').addEventListener('click',exportVisibleCsv);backdrop.querySelector('#e58-operation').addEventListener('change',render);backdrop.querySelector('#e58-search').addEventListener('input',render);document.addEventListener('keydown',onKeyDown);backdrop.querySelector('[data-e58-close]').focus();await reload();
  }
  function installDelegation(){
    if(window.__agendaE58HistoryDelegationInstalled)return;window.__agendaE58HistoryDelegationInstalled=true;
    document.addEventListener('click',event=>{
      const item=event.target?.closest?.('[data-food-history]');if(item){event.preventDefault();open({userFoodId:item.dataset.foodHistory,foodName:item.dataset.foodHistoryName||'Alimento',expectedUserId:item.dataset.foodHistoryOwner||''},item);return;}
      const global=event.target?.closest?.('#nutritionQualityOpenChangeHistory');if(global){event.preventDefault();open({},global);}
    });
  }
  window.AgendaNutritionFoodQualityHistoryE58={open,close,formatValue,normalizeEntry,changedRows,fieldLabels:FIELD_LABELS,operationLabels:OPERATION_LABELS,isOpen:()=>!!backdrop};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installDelegation,{once:true});else installDelegation();
})();
