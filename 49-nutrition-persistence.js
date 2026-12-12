(function(){
  'use strict';

  /*
   * Persistencia de alimentación:
   * - food_catalog: catálogo genérico compartido (solo lectura para usuarios).
   * - user_foods: copia personalizada de alimentos usados/guardados por cada usuario.
   * - nutrition_meal_items: instantánea de los alimentos seleccionados dentro de una comida.
   *
   * El módulo es tolerante a tablas todavía no creadas: la app sigue funcionando con
   * nutrition_meals + Open Food Facts hasta ejecutar sql/01-nutrition-food-catalog.sql.
   */
  const $=id=>document.getElementById(id);
  const text=v=>String(v??'').trim();
  const num=v=>{const n=Number(v);return Number.isFinite(n)?n:0};
  const mealSaveQueues=new Map();

  function assertSameUser(expectedUid){
    if(!expectedUid||currentUserId()!==expectedUid)throw new Error('La cuenta activa cambió durante el guardado. No se continuó la sincronización; volvé a abrir la comida con la cuenta correcta.');
  }

  function normalizeSearch(v){
    return text(v)
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g,'')
      .replace(/[^a-z0-9ñü]+/g,' ')
      .replace(/\s+/g,' ')
      .trim();
  }

  function escapeLike(v){return text(v).replace(/[\\%_]/g,' ').replace(/\s+/g,' ').trim()}

  function currentUserId(){return typeof currentUser!=='undefined'&&currentUser?.id?String(currentUser.id):''}

  const UNIT_ALIASES={
    g:['g','gram','grams','gramo','gramos'],
    ml:['ml','milliliter','milliliters','mililitro','mililitros'],
    unit:['unit','units','unidad','unidades','piece','pieces','pieza','piezas'],
    portion:['portion','portions','porcion','porciones','racion','raciones'],
    plan:['plan']
  };
  function normalizeUnit(value){
    const raw=text(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
    for(const [unit,aliases] of Object.entries(UNIT_ALIASES))if(aliases.includes(raw))return unit;
    return raw||'g';
  }
  function normalizePreparationState(value,name=''){
    const raw=text(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
    if(['raw','cooked','prepared'].includes(raw))return raw;
    const n=text(name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
    if(/\b(crudo|cruda|raw)\b/.test(n))return 'raw';
    if(/\b(cocido|cocida|hervido|hervida|asado|asada|horneado|horneada|frito|frita|cooked)\b/.test(n))return 'cooked';
    if(/\b(preparado|preparada)\b/.test(n))return 'prepared';
    return 'unspecified';
  }
  function positiveMeta(value){const n=Number(value);return value!==null&&value!==undefined&&String(value).trim()!==''&&Number.isFinite(n)&&n>0?n:null}
  function quantityToGrams(food,quantity,unitOverride=null){
    const amount=Number(quantity);
    if(!Number.isFinite(amount)||amount<0)return null;
    const unit=normalizeUnit(unitOverride??food?.unit??'g');
    if(unit==='g')return amount;
    const density=positiveMeta(food?.densityGPerMl??food?.density_g_per_ml);
    const gramsPerUnit=positiveMeta(food?.gramsPerUnit??food?.grams_per_unit);
    const gramsPerPortion=positiveMeta(food?.gramsPerPortion??food?.grams_per_portion);
    if(unit==='ml')return density===null?null:amount*density;
    if(unit==='unit')return gramsPerUnit===null?null:amount*gramsPerUnit;
    if(unit==='portion')return gramsPerPortion===null?null:amount*gramsPerPortion;
    return null;
  }
  function defaultUnit(food){
    const raw=normalizeUnit(food?.unit||'g');
    return quantityToGrams(food,1,raw)!==null?raw:'g';
  }
  function weightInGrams(item,quantity=item?.quantity){
    const amount=Number(quantity);
    if(!Number.isFinite(amount)||amount<0)return null;
    const saved=Number(item?.quantity_in_grams??item?.quantityInGrams);
    const sourceQty=Number(item?.quantity);
    // Una instantánea guardada es la fuente de verdad: cambios posteriores en el
    // catálogo no deben alterar cantidades históricas. Si cambia la cantidad,
    // escalamos esa instantánea proporcionalmente.
    if(Number.isFinite(saved)&&saved>=0&&Number.isFinite(sourceQty)&&sourceQty>0)return saved*(amount/sourceQty);
    if(Number.isFinite(saved)&&saved===0&&amount===0)return 0;
    return quantityToGrams(item,amount,item?.unit||'g');
  }

  async function client(){
    if(typeof ensureSupabase!=='function')throw new Error('Supabase todavía no está disponible.');
    return ensureSupabase();
  }

  function hasNumericValue(value){return value!==null&&value!==undefined&&String(value).trim()!==''&&Number.isFinite(Number(value))}
  function normalizedMissingToken(value){return text(value).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim()}
  function inferredNutritionMissing(row){
    const declared=Array.isArray(row?.nutrition_missing_fields)?row.nutrition_missing_fields.map(text).filter(Boolean):(Array.isArray(row?.nutritionMissing)?row.nutritionMissing.map(text).filter(Boolean):[]);
    const normalized=declared.map(normalizedMissingToken);
    const metrics=[
      {field:'calories_per_100g',label:'calorías',aliases:['caloria','calorias','calories','energy','kcal']},
      {field:'protein_per_100g',label:'proteínas',aliases:['proteina','proteinas','protein','proteins']},
      {field:'carbs_per_100g',label:'carbohidratos',aliases:['carbohidrato','carbohidratos','carbohydrate','carbohydrates','carbs']},
      {field:'fat_per_100g',label:'grasas',aliases:['grasa','grasas','fat','fats']}
    ];
    for(const metric of metrics){
      const declaredForMetric=normalized.some(name=>metric.aliases.some(alias=>{const token=normalizedMissingToken(alias);return name===token||name.startsWith(token+' ')||name.includes(' '+token+' ')||name.endsWith(' '+token)}));
      if(!hasNumericValue(row?.[metric.field])&&!declaredForMetric)declared.push(metric.label);
    }
    if(String(row?.nutrition_quality_status||row?.nutritionQualityStatus||'').toLowerCase()==='incomplete'&&!declared.length)declared.push('datos nutricionales por revisar');
    return [...new Set(declared)];
  }

  // Fuente única para interpretar nutrientes ausentes en editor, consumo y resumen.
  // Un cero numérico explícito no se considera ausente; la procedencia se decide
  // mediante la lista de campos faltantes y el estado de calidad de la instantánea.
  function missingMacroMetrics(row){
    const declared=inferredNutritionMissing(row).map(normalizedMissingToken);
    const status=String(row?.nutrition_quality_status||row?.nutritionQualityStatus||'').trim().toLowerCase();
    const genericIncomplete=declared.some(value=>/datos nutricionales por revisar|nutricion incompleta|nutrientes? sin verificar|nutrition data incomplete/.test(value));
    const metrics=[
      {key:'calories',aliases:['caloria','calorias','calorie','calories','energy','kcal']},
      {key:'protein',aliases:['proteina','proteinas','protein','proteins']},
      {key:'carbs',aliases:['carbohidrato','carbohidratos','carbohydrate','carbohydrates','carbs']},
      {key:'fat',aliases:['grasa','grasas','fat','fats']}
    ];
    if(status==='incomplete'&&genericIncomplete)return metrics.map(metric=>metric.key);
    return metrics.filter(metric=>declared.some(name=>metric.aliases.some(alias=>{
      const token=normalizedMissingToken(alias);
      return name===token||name.startsWith(token+' ')||name.includes(' '+token+' ')||name.endsWith(' '+token);
    }))).map(metric=>metric.key);
  }

  function toFood(row,kind){
    if(!row)return null;
    const userFood=kind==='user';
    const nutritionMissing=inferredNutritionMissing(row);
    return {
      id:String(row.external_id||row.id||row.catalog_id||row.food_id||''),
      code:String(row.external_id||row.code||''),
      name:text(row.name)||'Alimento',
      brand:text(row.brand),
      quantity:text(row.quantity_label||row.quantity),
      servingSize:text(row.serving_size),
      servingQuantity:num(row.serving_quantity)||null,
      quantityBase:100,
      unit:normalizeUnit(row.unit||'g'),
      preparationState:normalizePreparationState(row.preparation_state,row.name),
      densityGPerMl:positiveMeta(row.density_g_per_ml),
      gramsPerUnit:positiveMeta(row.grams_per_unit),
      gramsPerPortion:positiveMeta(row.grams_per_portion),
      calories:num(row.calories_per_100g),
      protein:num(row.protein_per_100g),
      carbs:num(row.carbs_per_100g),
      fat:num(row.fat_per_100g),
      fiber:num(row.fiber_per_100g),
      ingredients:text(row.ingredients),
      categories:text(row.category||row.categories),
      labels:text(row.labels),
      imageUrl:text(row.image_url),
      source:userFood?'Mis alimentos':(kind==='catalog'?'Catálogo propio':'Catálogo'),
      sourceType:userFood?'user_food':(kind==='catalog'?'food_catalog':text(row.source||'external')),
      recordSource:text(row.source),
      sourceLabel:text(row.data_source_label||row.source)||'Origen no registrado',
      sourceUrl:text(row.data_source_url||row.source_url),
      nutritionQualityStatus:text(row.nutrition_quality_status)||(nutritionMissing.length?'incomplete':'legacy_unverified'),
      nutritionMissing,
      nutritionVerifiedAt:row.nutrition_verified_at||null,
      catalogId:row.catalog_id??(kind==='catalog'?row.id:null),
      userFoodId:userFood?row.id:null,
      externalId:text(row.external_id),
      fingerprint:text(row.fingerprint),
      isGeneric:row.is_generic!==false
    };
  }

  function relevance(food,q){
    const needle=normalizeSearch(q);
    const name=normalizeSearch(food?.name);
    const hay=normalizeSearch([food?.name,food?.brand,food?.categories,food?.labels].filter(Boolean).join(' '));
    if(!needle||!hay)return 0;
    if(name===needle)return 1000;
    if(name.startsWith(needle+' '))return 930;
    if(name.includes(' '+needle+' '))return 880;
    if(name.includes(needle))return 820;
    const words=needle.split(' ').filter(Boolean);
    const hits=words.filter(w=>hay.includes(w)).length;
    return hits?500+(hits/words.length)*120:0;
  }

  function dedupe(items){
    const seen=new Set();
    return items.filter(item=>{
      if(!item)return false;
      const key=(item.sourceType==='user_food'?'user:':'all:')+normalizeSearch(item.name)+'|'+normalizeSearch(item.brand)+'|'+text(item.externalId||item.catalogId||item.id);
      if(seen.has(key))return false;
      seen.add(key);return true;
    });
  }

  async function searchLocal(query){
    const q=normalizeSearch(query);
    if(!q||!currentUserId())return {user:[],catalog:[],all:[]};
    const owner=currentUserId();
    const c=await client();
    assertSameUser(owner);
    const pattern=`%${q}%`;
    const [userRes,catalogRes]=await Promise.all([
      c.from('user_foods').select('id,user_id,catalog_id,source,external_id,fingerprint,name,brand,quantity_label,serving_size,serving_quantity,unit,preparation_state,density_g_per_ml,grams_per_unit,grams_per_portion,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g,ingredients,categories,labels,image_url,is_generic,data_source_label,data_source_url,nutrition_quality_status,nutrition_missing_fields,nutrition_verified_at').eq('user_id',owner).ilike('search_text',pattern).order('updated_at',{ascending:false}).limit(12),
      c.from('food_catalog').select('id,name,brand,category,aliases,serving_size,serving_quantity,unit,preparation_state,density_g_per_ml,grams_per_unit,grams_per_portion,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g,source,source_url,data_source_label,nutrition_quality_status,nutrition_missing_fields,nutrition_verified_at,locale,is_generic').eq('active',true).ilike('search_text',pattern).limit(12)
    ]);
    const errors=[userRes.error,catalogRes.error].filter(Boolean);
    if(errors.length)throw errors[0];
    assertSameUser(owner);
    const user=userRes.data||[];
    const catalog=catalogRes.data||[];
    const userFoods=user.map(x=>toFood(x,'user')).sort((a,b)=>relevance(b,q)-relevance(a,q));
    const catalogFoods=catalog.map(x=>toFood(x,'catalog')).sort((a,b)=>relevance(b,q)-relevance(a,q));
    return {user:userFoods,catalog:catalogFoods,all:dedupe([...userFoods,...catalogFoods]).sort((a,b)=>relevance(b,q)-relevance(a,q))};
  }

  function snapshot(food,quantity,unitOverride=null,preparationOverride=null){
    const rawQty=Number(quantity);
    const qty=Number.isFinite(rawQty)?Math.max(0,rawQty):100;
    const unit=normalizeUnit(unitOverride??defaultUnit(food));
    const density=positiveMeta(food?.densityGPerMl??food?.density_g_per_ml);
    const gramsPerUnit=positiveMeta(food?.gramsPerUnit??food?.grams_per_unit);
    const gramsPerPortion=positiveMeta(food?.gramsPerPortion??food?.grams_per_portion);
    const grams=quantityToGrams({...food,densityGPerMl:density,gramsPerUnit,gramsPerPortion},qty,unit);
    if(grams===null)throw new Error(`No se puede convertir ${unit} a gramos para “${text(food?.name)||'este alimento'}”. Definí una densidad o un peso por unidad/porción antes de agregarlo.`);
    return {
      catalog_id:food?.catalogId||null,
      user_food_id:food?.userFoodId||null,
      source:text(food?.sourceType||food?.source||'external'),
      external_id:text(food?.externalId||food?.code||food?.id),
      data_source_label:text(food?.sourceLabel||food?.source||food?.recordSource)||'Origen no registrado',
      data_source_url:text(food?.sourceUrl||food?.source_url)||null,
      nutrition_quality_status:text(food?.nutritionQualityStatus)||((Array.isArray(food?.nutritionMissing)&&food.nutritionMissing.length)?'incomplete':'legacy_unverified'),
      nutrition_missing_fields:Array.isArray(food?.nutritionMissing)?food.nutritionMissing.map(String).filter(Boolean):[],
      nutrition_verified_at:food?.nutritionVerifiedAt||null,
      name:text(food?.name)||'Alimento',
      brand:text(food?.brand),
      quantity:qty,
      unit,
      quantity_in_grams:Math.round(grams*1000)/1000,
      preparation_state:normalizePreparationState(preparationOverride??food?.preparationState??food?.preparation_state,food?.name),
      density_g_per_ml:density,
      grams_per_unit:gramsPerUnit,
      grams_per_portion:gramsPerPortion,
      serving_size:text(food?.servingSize),
      calories_per_100g:num(food?.calories??food?.calories_per_100g),
      protein_per_100g:num(food?.protein??food?.protein_per_100g),
      carbs_per_100g:num(food?.carbs??food?.carbs_per_100g),
      fat_per_100g:num(food?.fat??food?.fat_per_100g),
      fiber_per_100g:num(food?.fiber??food?.fiber_per_100g),
      ingredients:text(food?.ingredients),
      categories:text(food?.categories),
      labels:text(food?.labels),
      image_url:text(food?.imageUrl||food?.image_url),
      consumed:false,
      consumed_at:null
    };
  }

  function fingerprintFor(food){
    const source=text(food?.sourceType||food?.source||'external').toLowerCase();
    const external=text(food?.externalId||food?.code||food?.id);
    if(external)return `${source}:${external}`;
    return `${source}:name:${normalizeSearch(food?.name)}:brand:${normalizeSearch(food?.brand)}`;
  }

  async function loadUserFoods(){
    const uid=currentUserId();
    if(!uid)throw new Error('Iniciá sesión para consultar tus alimentos personalizados.');
    const c=await client();
    assertSameUser(uid);
    const {data,error}=await c.from('user_foods')
      .select('id,user_id,catalog_id,source,external_id,fingerprint,name,brand,quantity_label,serving_size,serving_quantity,unit,preparation_state,density_g_per_ml,grams_per_unit,grams_per_portion,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g,ingredients,categories,labels,image_url,is_generic,data_source_label,data_source_url,nutrition_quality_status,nutrition_missing_fields,nutrition_verified_at,updated_at')
      .eq('user_id',uid).order('updated_at',{ascending:false}).limit(300);
    if(error)throw error;
    assertSameUser(uid);
    return Array.isArray(data)?data.map(row=>toFood(row,'user')):[];
  }

  // E55: load one account-owned food by its database ID instead of relying on the
  // latest-300 list. Both the query and the post-await check are scoped to the active user.
  async function loadUserFoodById(userFoodId){
    const uid=currentUserId();
    if(!uid||!userFoodId)throw new Error('Iniciá sesión y elegí un alimento propio válido.');
    const c=await client();
    assertSameUser(uid);
    const {data,error}=await c.from('user_foods')
      .select('id,user_id,catalog_id,source,external_id,fingerprint,name,brand,quantity_label,serving_size,serving_quantity,unit,preparation_state,density_g_per_ml,grams_per_unit,grams_per_portion,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g,ingredients,categories,labels,image_url,is_generic,data_source_label,data_source_url,nutrition_quality_status,nutrition_missing_fields,nutrition_verified_at,updated_at')
      .eq('id',String(userFoodId)).eq('user_id',uid).maybeSingle();
    if(error)throw error;
    assertSameUser(uid);
    return data?toFood(data,'user'):null;
  }

  async function saveUserFood(food){
    const uid=currentUserId();
    if(!uid||!food)return {ok:false,skipped:true};
    const c=await client();
    assertSameUser(uid);
    const userFoodId=text(food.userFoodId||food.user_food_id);
    const row={
      user_id:uid,
      catalog_id:food.catalogId||null,
      source:text(food.recordSource||(text(food.sourceType)==='user_food'?'':food.sourceType)||food.source||'external'),
      external_id:text(food.externalId||food.code||food.id)||null,
      fingerprint:text(food.fingerprint)||fingerprintFor(food),
      name:text(food.name)||'Alimento',
      brand:text(food.brand),
      quantity_label:text(food.quantity),
      serving_size:text(food.servingSize),
      serving_quantity:num(food.servingQuantity)||null,
      unit:normalizeUnit(food.unit||'g'),
      preparation_state:normalizePreparationState(food.preparationState??food.preparation_state,food.name),
      density_g_per_ml:positiveMeta(food.densityGPerMl??food.density_g_per_ml),
      grams_per_unit:positiveMeta(food.gramsPerUnit??food.grams_per_unit),
      grams_per_portion:positiveMeta(food.gramsPerPortion??food.grams_per_portion),
      calories_per_100g:num(food.calories),
      protein_per_100g:num(food.protein),
      carbs_per_100g:num(food.carbs),
      fat_per_100g:num(food.fat),
      fiber_per_100g:num(food.fiber),
      ingredients:text(food.ingredients),
      categories:text(food.categories),
      labels:text(food.labels),
      image_url:text(food.imageUrl),
      is_generic:food.isGeneric!==false,
      data_source_label:text(food.sourceLabel||food.source||food.recordSource)||(text(food.sourceType)==='open_food_facts'?'Open Food Facts':'Carga manual'),
      data_source_url:(()=>{const u=text(food.sourceUrl||food.source_url);return /^https?:\/\//i.test(u)?u:null})(),
      nutrition_quality_status:(()=>{const q=text(food.nutritionQualityStatus);if(['source_complete','user_verified','manual_unverified','incomplete','legacy_unverified'].includes(q))return q;return (Array.isArray(food.nutritionMissing)&&food.nutritionMissing.length)?'incomplete':(text(food.sourceType)==='open_food_facts'||/open food facts/i.test(text(food.source))?'source_complete':'manual_unverified')})(),
      nutrition_missing_fields:Array.isArray(food.nutritionMissing)?food.nutritionMissing.map(String).filter(Boolean):[],
      nutrition_verified_at:food.nutritionVerifiedAt||null
    };
    let result;
    if(userFoodId){
      const {data,error}=await c.from('user_foods').update(row).eq('id',userFoodId).eq('user_id',uid).select('*').single();
      if(error)throw error;
      if(!data)throw new Error('No se encontró ese alimento dentro de tu cuenta.');
      result=data;
    }else{
      const {data,error}=await c.from('user_foods').upsert(row,{onConflict:'user_id,fingerprint'}).select('*').single();
      if(error)throw error;
      result=data;
    }
    assertSameUser(uid);
    return {ok:true,food:toFood(result,'user')};
  }

  async function deleteUserFood(userFoodId){
    const uid=currentUserId();
    if(!uid||!userFoodId)throw new Error('No se pudo identificar el alimento propio.');
    const c=await client();
    assertSameUser(uid);
    const {data,error}=await c.from('user_foods').delete().eq('id',String(userFoodId)).eq('user_id',uid).select('id');
    if(error)throw error;
    if(!Array.isArray(data)||data.length===0)throw new Error('No se encontró ese alimento dentro de tu cuenta.');
    assertSameUser(uid);
    return {ok:true};
  }

  function itemBaseKey(item){
    return [text(item?.source||item?.sourceType),text(item?.external_id||item?.externalId||item?.code),normalizeSearch(item?.name),normalizeSearch(item?.brand),text(item?.unit||'g')].join('|');
  }
  function itemExactKey(item){return itemBaseKey(item)+'|'+String(num(item?.quantity));}

  function persistMealItems(mealId,items,expectedUid=null){
    const activeUid=currentUserId();
    const uid=expectedUid===null||expectedUid===undefined?activeUid:String(expectedUid);
    if(!uid)throw new Error('No hay una cuenta activa para guardar los alimentos detallados. No se omitió el guardado silenciosamente.');
    if(activeUid!==uid)throw new Error('La cuenta activa cambió antes de guardar los alimentos detallados. Volvé a la cuenta que inició la operación; no se mezclaron datos.');
    if(!mealId||!String(mealId).trim())throw new Error('Falta el identificador de la comida. No se guardaron alimentos sin una comida asociada.');
    if(!Array.isArray(items))throw new Error('La lista de alimentos detallados no es válida. No se omitió el guardado.');
    const key=`${uid}::${String(mealId)}`;
    const previous=mealSaveQueues.get(key)||Promise.resolve();
    const operation=previous.catch(()=>{}).then(()=>persistMealItemsUnlocked(mealId,items,uid));
    const tracked=operation.finally(()=>{if(mealSaveQueues.get(key)===tracked)mealSaveQueues.delete(key)});
    mealSaveQueues.set(key,tracked);
    return tracked;
  }

  async function persistMealItemsUnlocked(mealId,items,uid){
    assertSameUser(uid);
    const c=await client();
    assertSameUser(uid);
    const {data:oldRows,error:readError}=await c.from('nutrition_meal_items').select('*').eq('meal_id',String(mealId)).eq('user_id',uid).order('created_at',{ascending:true});
    if(readError)throw readError;
    assertSameUser(uid);
    const old=Array.isArray(oldRows)?oldRows:[];
    if(!items.length){
      const removedIds=old.map(item=>String(item.id)).filter(Boolean);
      assertSameUser(uid);
      const {error}=await c.from('nutrition_meal_items').delete().eq('meal_id',String(mealId)).eq('user_id',uid);
      if(error)throw error;
      document.dispatchEvent(new CustomEvent('agenda:nutrition-meal-items-saved',{detail:{mealId:String(mealId),count:0,cleared:true,removedIds,userId:uid}}));
      return {ok:true,count:0,cleared:true,removed:removedIds.length};
    }
    const rows=items.map(item=>{
      const quantity=Math.max(0,num(item.quantity));
      const unit=normalizeUnit(item.unit||'g');
      const density=positiveMeta(item.density_g_per_ml??item.densityGPerMl);
      const gramsPerUnit=positiveMeta(item.grams_per_unit??item.gramsPerUnit);
      const gramsPerPortion=positiveMeta(item.grams_per_portion??item.gramsPerPortion);
      const conversionItem={...item,quantity,unit,density_g_per_ml:density,grams_per_unit:gramsPerUnit,grams_per_portion:gramsPerPortion};
      const grams=weightInGrams(conversionItem,quantity);
      if(grams===null)throw new Error(`No se guardó la comida: “${text(item.name)||'Un alimento'}” está en ${unit} pero no tiene una conversión fiable a gramos. Elegí gramos o agregá el factor correspondiente en Mis alimentos.`);
      return {
        meal_id:String(mealId),user_id:uid,catalog_id:item.catalog_id??item.catalogId??null,
        user_food_id:item.user_food_id??item.userFoodId??null,source:text(item.source||item.sourceType||'external'),
        external_id:text(item.external_id||item.externalId)||null,
        data_source_label:text(item.data_source_label||item.sourceLabel||item.source||item.recordSource)||'Origen no registrado',
        data_source_url:(()=>{const u=text(item.data_source_url||item.sourceUrl||item.source_url);return /^https?:\/\//i.test(u)?u:null})(),
        nutrition_quality_status:text(item.nutrition_quality_status||item.nutritionQualityStatus)||((Array.isArray(item.nutrition_missing_fields||item.nutritionMissing)&& (item.nutrition_missing_fields||item.nutritionMissing).length)?'incomplete':'legacy_unverified'),
        nutrition_missing_fields:Array.isArray(item.nutrition_missing_fields||item.nutritionMissing)?(item.nutrition_missing_fields||item.nutritionMissing).map(String).filter(Boolean):[],
        nutrition_verified_at:item.nutrition_verified_at||item.nutritionVerifiedAt||null,
        name:text(item.name)||'Alimento',brand:text(item.brand),
        quantity,unit,quantity_in_grams:Math.round(grams*1000)/1000,
        preparation_state:normalizePreparationState(item.preparation_state??item.preparationState,item.name),
        density_g_per_ml:density,grams_per_unit:gramsPerUnit,grams_per_portion:gramsPerPortion,
        serving_size:text(item.serving_size||item.servingSize),
        calories_per_100g:num(item.calories_per_100g??item.calories),protein_per_100g:num(item.protein_per_100g??item.protein),
        carbs_per_100g:num(item.carbs_per_100g??item.carbs),fat_per_100g:num(item.fat_per_100g??item.fat),
        fiber_per_100g:num(item.fiber_per_100g??item.fiber),ingredients:text(item.ingredients),categories:text(item.categories),
        labels:text(item.labels),image_url:text(item.image_url||item.imageUrl),consumed:Boolean(item.consumed),
        consumed_at:item.consumed&&item.consumed_at?item.consumed_at:null
      };
    });
    const unused=new Set(old.map((_,i)=>i));
    const updates=[],inserts=[];
    for(const row of rows){
      let match=-1;
      for(const i of unused){if(itemExactKey(old[i])===itemExactKey(row)){match=i;break}}
      if(match<0){for(const i of unused){if(itemBaseKey(old[i])===itemBaseKey(row)){match=i;break}}}
      if(match>=0){unused.delete(match);updates.push({id:old[match].id,row,previous:old[match]});}
      else inserts.push(row);
    }
    // Insertamos nuevas filas antes de tocar/eliminar las antiguas. Si falla una
    // fase posterior, intentamos compensar los cambios para evitar duplicados.
    let insertedIds=[];const appliedUpdates=[];
    const rollback=async()=>{
      if(currentUserId()!==uid){
        console.error('No se pudo completar el rollback automático porque cambió la cuenta activa. Los cambios previos permanecen restringidos a la cuenta original y requieren revisar la sincronización.');
        return false;
      }
      let ok=true;
      for(const entry of [...appliedUpdates].reverse()){
        const restore={...entry.previous};delete restore.id;
        try{const {error}=await c.from('nutrition_meal_items').update(restore).eq('id',String(entry.id)).eq('user_id',uid);if(error)ok=false}catch(_){ok=false}
      }
      if(insertedIds.length){try{const {error}=await c.from('nutrition_meal_items').delete().in('id',insertedIds).eq('user_id',uid);if(error)ok=false}catch(_){ok=false}}
      if(!ok)console.error('El rollback de una operación nutricional no se pudo confirmar por completo. Revisá la conexión antes de volver a guardar.');
      return ok;
    };
    try{
      if(inserts.length){
        assertSameUser(uid);
        const {data,error}=await c.from('nutrition_meal_items').insert(inserts).select('id');
        if(error)throw error;
        insertedIds=(Array.isArray(data)?data:[]).map(x=>String(x.id)).filter(Boolean);
        assertSameUser(uid);
      }
      for(const entry of updates){
        assertSameUser(uid);
        const {error}=await c.from('nutrition_meal_items').update(entry.row).eq('id',String(entry.id)).eq('user_id',uid);
        if(error)throw error;
        appliedUpdates.push(entry);
        assertSameUser(uid);
      }
      const staleIds=[...unused].map(i=>old[i]?.id).filter(Boolean).map(String);
      if(staleIds.length){
        assertSameUser(uid);
        const {error}=await c.from('nutrition_meal_items').delete().in('id',staleIds).eq('meal_id',String(mealId)).eq('user_id',uid);
        if(error)throw error;
      }
    }catch(error){
      const rolledBack=await rollback();
      if(rolledBack===false)throw new Error(`${error?.message||error} La cuenta cambió; no se pudo verificar la reversión automática.`);
      throw error;
    }
    const staleIds=[...unused].map(i=>old[i]?.id).filter(Boolean).map(String);
    document.dispatchEvent(new CustomEvent('agenda:nutrition-meal-items-saved',{detail:{mealId:String(mealId),count:rows.length,removedIds:staleIds,userId:uid}}));
    return {ok:true,count:rows.length,updated:updates.length,inserted:inserts.length,removed:staleIds.length};
  }

  async function deleteMealItems(mealId){
    const uid=currentUserId();
    if(!uid||!mealId)return {ok:true,skipped:true};
    const c=await client();
    assertSameUser(uid);
    const {error}=await c.from('nutrition_meal_items').delete().eq('meal_id',String(mealId)).eq('user_id',uid);
    if(error)throw error;
    document.dispatchEvent(new CustomEvent('agenda:nutrition-meal-items-saved',{detail:{mealId:String(mealId),count:0,cleared:true,deleted:true,userId:uid}}));
    return {ok:true};
  }

  async function loadMealItems(mealId,expectedUid=null){
    const uid=currentUserId();
    if(!uid||!mealId)return [];
    if(expectedUid&&expectedUid!==uid)throw new Error('La cuenta activa cambió antes de recuperar los alimentos.');
    const c=await client();
    assertSameUser(uid);
    const {data,error}=await c.from('nutrition_meal_items').select('*').eq('meal_id',String(mealId)).eq('user_id',uid).order('created_at',{ascending:true});
    if(error)throw error;
    assertSameUser(uid);
    return Array.isArray(data)?data:[];
  }

  function dateKeyInCordoba(value=new Date()){
    const d=value instanceof Date?value:new Date(value);
    if(!Number.isFinite(d.getTime()))return '';
    const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Argentina/Cordoba',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);
    const map=Object.fromEntries(parts.map(p=>[p.type,p.value]));
    return `${map.year}-${map.month}-${map.day}`;
  }

  function historySnapshot(item,meal,consumedAt,ownerUid=currentUserId(),actualQuantityG=null){
    const plannedQuantity=Math.max(0,num(item?.quantity));
    const plannedUnit=text(item?.unit)||'g';
    const hasActual=actualQuantityG!==null&&actualQuantityG!==undefined&&Number.isFinite(Number(actualQuantityG));
    const actual=Math.max(0,Number(actualQuantityG));
    const qty=hasActual?actual:plannedQuantity;
    const unit=hasActual?'g':plannedUnit;
    const grams=hasActual?actual:(plannedUnit==='plan'?null:weightInGrams(item,qty));
    if(!hasActual&&plannedUnit!=='plan'&&grams===null)throw new Error(`No se puede registrar el historial de “${text(item?.name)||'este alimento'}”: falta una conversión fiable a gramos.`);
    const factor=hasActual?actual/100:(plannedUnit==='plan'?1:grams/100);
    const snapshot={...item,quantity:qty,unit,consumed:true,consumed_at:consumedAt};
    if(hasActual){
      snapshot.planned_quantity=plannedQuantity;
      snapshot.planned_unit=plannedUnit;
      snapshot.consumed_quantity_g=actual;
      snapshot.consumed_unit='g';
    }
    return {
      user_id:ownerUid,
      consumed_date:dateKeyInCordoba(consumedAt),
      meal_id:String(item?.meal_id||''),
      meal_item_id:String(item?.id||''),
      meal_title:text(meal?.title)||'Comida',
      meal_type:text(meal?.meal_type),
      meal_time:text(meal?.meal_time)||null,
      food_name:text(item?.name)||'Alimento',
      brand:text(item?.brand),
      quantity:qty,
      unit,
      calories:Math.round(num(item?.calories_per_100g)*factor*10)/10,
      protein_g:Math.round(num(item?.protein_per_100g)*factor*10)/10,
      carbs_g:Math.round(num(item?.carbs_per_100g)*factor*10)/10,
      fat_g:Math.round(num(item?.fat_per_100g)*factor*10)/10,
      item_snapshot:snapshot
    };
  }

  async function recordConsumptionHistory(item,consumedAt=item?.consumed_at,expectedUid=null,actualQuantityG=null,preserveExisting=true){
    const uid=currentUserId();
    if(!uid||!item?.id||!consumedAt)return {ok:false,skipped:true};
    if(expectedUid&&expectedUid!==uid)throw new Error('La cuenta activa cambió; el historial no se modificó.');
    const c=await client();
    assertSameUser(uid);
    let meal=null;
    if(item.meal_id){
      const {data,error}=await c.from('nutrition_meals').select('title,meal_type,meal_time').eq('id',String(item.meal_id)).eq('user_id',uid).maybeSingle();
      if(error)throw error;
      meal=data||null;
    }
    assertSameUser(uid);
    const consumedDate=dateKeyInCordoba(consumedAt);
    if(preserveExisting&&consumedDate){
      const {data:existing,error:existingError}=await c.from('nutrition_consumption_history').select('id').eq('user_id',uid).eq('meal_item_id',String(item.id)).eq('consumed_date',consumedDate).maybeSingle();
      if(existingError)throw existingError;
      assertSameUser(uid);
      if(existing)return {ok:true,date:consumedDate,existing:true};
    }
    const row=historySnapshot(item,meal,consumedAt,uid,actualQuantityG);
    if(!row.consumed_date||!row.meal_item_id)return {ok:false,skipped:true};
    const {error}=await c.from('nutrition_consumption_history').upsert(row,{onConflict:'user_id,meal_item_id,consumed_date',ignoreDuplicates:preserveExisting});
    if(error)throw error;
    assertSameUser(uid);
    return {ok:true,date:row.consumed_date};
  }

  async function loadConsumptionHistory(days=30){
    const uid=currentUserId();
    if(!uid)throw new Error('Iniciá sesión para consultar el historial nutricional.');
    const c=await client();
    const today=dateKeyInCordoba(new Date());
    const [y,m,d]=today.split('-').map(Number);
    const rangeDays=Math.max(1,Math.min(365,Number(days)||30));
    const start=new Date(Date.UTC(y,m-1,d-(rangeDays-1)));
    const since=`${start.getUTCFullYear()}-${String(start.getUTCMonth()+1).padStart(2,'0')}-${String(start.getUTCDate()).padStart(2,'0')}`;
    const {data,error}=await c.from('nutrition_consumption_history').select('id,consumed_date,meal_id,meal_item_id,meal_title,meal_type,meal_time,food_name,brand,quantity,unit,calories,protein_g,carbs_g,fat_g,item_snapshot,created_at').eq('user_id',uid).gte('consumed_date',since).lte('consumed_date',today).order('consumed_date',{ascending:false}).order('created_at',{ascending:false}).limit(1500);
    if(error)throw error;
    assertSameUser(uid);
    return Array.isArray(data)?data:[];
  }

  // E93: registra alimentos consumidos fuera de la planificación semanal.
  // Usa nutrition_consumption_history con identificadores sintéticos namespaced;
  // no crea nutrition_meals ni nutrition_meal_items y, por tanto, no altera el plan.
  const ADDITIONAL_GROUP_RE=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  function additionalPrefix(groupId){return `additional:${String(groupId)}:`}
  function additionalMetric(food,key){
    const fields={calories:['calories_per_100g','calories'],protein:['protein_per_100g','protein'],carbs:['carbs_per_100g','carbs'],fat:['fat_per_100g','fat']};
    for(const field of fields[key]){
      const value=food?.[field];
      if(value!==null&&value!==undefined&&String(value).trim()!==''&&Number.isFinite(Number(value)))return Math.max(0,Number(value));
    }
    return 0;
  }
  function additionalMissingFields(food){
    const raw=Array.isArray(food?.nutritionMissing)?food.nutritionMissing:(Array.isArray(food?.nutrition_missing_fields)?food.nutrition_missing_fields:[]);
    const values=raw.map(text).filter(Boolean);
    const missing=new Set(typeof missingMacroMetrics==='function'?missingMacroMetrics(food):[]);
    const aliases={calories:['caloria','calorias','calorie','calories','energia','energy','kcal'],protein:['proteina','proteinas','protein','proteins'],carbs:['carbohidrato','carbohidratos','carbohydrate','carbohydrates','carbs'],fat:['grasa','grasas','fat','fats']};
    const normalized=values.map(normalizedMissingToken);
    Object.entries(aliases).forEach(([key,names])=>{if(normalized.some(value=>names.some(alias=>value===alias||value.startsWith(alias+' ')||value.includes(' '+alias+' ')||value.endsWith(' '+alias))))missing.add(key)});
    const labels={calories:'calorías',protein:'proteínas',carbs:'carbohidratos',fat:'grasas'};
    MACRO_KEYS_FOR_ADDITIONAL.forEach(key=>{if(missing.has(key)&&!values.some(value=>normalizedMissingToken(value).includes(normalizedMissingToken(labels[key]))))values.push(labels[key])});
    return [...new Set(values)];
  }
  const MACRO_KEYS_FOR_ADDITIONAL=['calories','protein','carbs','fat'];

  async function saveAdditionalConsumption(input={}){
    const uid=currentUserId();
    if(!uid)throw new Error('Iniciá sesión para registrar una comida adicional.');
    if(input.expectedUid&&String(input.expectedUid)!==uid)throw new Error('La cuenta activa cambió; no se guardó el consumo adicional.');
    const groupId=text(input.groupId);
    if(!ADDITIONAL_GROUP_RE.test(groupId))throw new Error('El identificador de la comida adicional no es válido.');
    const title=text(input.title).slice(0,100)||'Comida adicional';
    const items=Array.isArray(input.items)?input.items:[];
    if(!items.length)throw new Error('Agregá al menos un alimento antes de guardar.');
    const date=dateKeyInCordoba(new Date());
    if(!date)throw new Error('No se pudo determinar la fecha local del consumo.');
    const c=await client();assertSameUser(uid);
    const prefix=additionalPrefix(groupId);
    const {data:existing,error:readError}=await c.from('nutrition_consumption_history')
      .select('id,meal_item_id').eq('user_id',uid).eq('consumed_date',date).like('meal_item_id',`${prefix}%`);
    if(readError)throw readError;
    assertSameUser(uid);
    const seen=new Set();
    const rows=items.map(entry=>{
      const itemId=text(entry?.itemId);
      if(!ADDITIONAL_GROUP_RE.test(itemId))throw new Error('Uno de los alimentos tiene un identificador inválido.');
      if(seen.has(itemId))throw new Error('Hay alimentos duplicados en el formulario.');
      seen.add(itemId);
      const grams=Number(entry?.quantityG);
      if(!Number.isFinite(grams)||grams<=0||grams>50000)throw new Error(`La cantidad de ${text(entry?.food?.name)||'un alimento'} debe ser mayor que 0 y no superar 50.000 g.`);
      const food=entry?.food&&typeof entry.food==='object'?entry.food:{};
      const name=text(food.name||food.food_name);
      if(!name)throw new Error('Hay un alimento sin nombre. Volvé a seleccionarlo.');
      const missing=additionalMissingFields(food);
      const per100={calories:additionalMetric(food,'calories'),protein:additionalMetric(food,'protein'),carbs:additionalMetric(food,'carbs'),fat:additionalMetric(food,'fat')};
      const factor=grams/100;
      const macro=(key)=>Math.round(per100[key]*factor*10)/10;
      const mealItemId=`${prefix}${itemId}`;
      const snapshot={
        entry_type:'additional_consumption',additional_group_id:groupId,additional_item_id:itemId,
        name,food_name:name,brand:text(food.brand),quantity:grams,unit:'g',quantity_in_grams:grams,
        consumed_quantity_g:grams,consumed_unit:'g',
        calories_per_100g:per100.calories,protein_per_100g:per100.protein,carbs_per_100g:per100.carbs,fat_per_100g:per100.fat,
        nutrition_missing_fields:missing,nutrition_quality_status:text(food.nutritionQualityStatus||food.nutrition_quality_status)||(missing.length?'incomplete':'legacy_unverified'),
        preparation_state:text(food.preparationState||food.preparation_state)||'unspecified',
        source:text(food.sourceType||food.source)||'unknown',sourceLabel:text(food.sourceLabel||food.data_source_label||food.source)||'Origen no registrado',
        sourceUrl:text(food.sourceUrl||food.source_url),catalog_id:food.catalogId||food.catalog_id||null,user_food_id:food.userFoodId||food.user_food_id||null,
        consumed_date:date,meal_title:title
      };
      return {
        user_id:uid,consumed_date:date,meal_id:'',meal_item_id:mealItemId,meal_title:title,meal_type:'',meal_time:null,
        food_name:name,brand:text(food.brand),quantity:grams,unit:'g',
        calories:missing.some(value=>normalizedMissingToken(value).includes('caloria'))?0:macro('calories'),
        protein_g:missing.some(value=>normalizedMissingToken(value).includes('proteina'))?0:macro('protein'),
        carbs_g:missing.some(value=>normalizedMissingToken(value).includes('carbohidrato'))?0:macro('carbs'),
        fat_g:missing.some(value=>normalizedMissingToken(value).includes('grasa'))?0:macro('fat'),
        item_snapshot:snapshot
      };
    });
    if(!rows.length)throw new Error('Agregá al menos un alimento antes de guardar.');
    assertSameUser(uid);
    const {error:upsertError}=await c.from('nutrition_consumption_history').upsert(rows,{onConflict:'user_id,meal_item_id,consumed_date'});
    if(upsertError)throw upsertError;
    assertSameUser(uid);
    const activeIds=new Set(rows.map(row=>row.meal_item_id));
    const stale=(Array.isArray(existing)?existing:[]).filter(row=>!activeIds.has(String(row.meal_item_id))).map(row=>String(row.id)).filter(Boolean);
    if(stale.length){
      assertSameUser(uid);
      const {error:deleteError}=await c.from('nutrition_consumption_history').delete().eq('user_id',uid).in('id',stale);
      if(deleteError)throw new Error(`Los alimentos se guardaron, pero no se pudieron quitar ${stale.length} elemento(s) que eliminaste: ${deleteError.message||deleteError}`);
      assertSameUser(uid);
    }
    try{document.dispatchEvent(new CustomEvent('agenda:nutrition-additional-consumption-changed',{detail:{groupId,date,userId:uid}}))}catch(_){ }
    return {ok:true,groupId,date,saved:rows.length,removed:stale.length};
  }

  async function deleteAdditionalConsumption(groupId,expectedUid=null){
    const uid=currentUserId();
    if(!uid)throw new Error('Iniciá sesión para eliminar una comida adicional.');
    if(expectedUid&&String(expectedUid)!==uid)throw new Error('La cuenta activa cambió; no se eliminó el registro.');
    const id=text(groupId);
    if(!ADDITIONAL_GROUP_RE.test(id))throw new Error('El identificador de la comida adicional no es válido.');
    const date=dateKeyInCordoba(new Date());
    const c=await client();assertSameUser(uid);
    const {data:rows,error:readError}=await c.from('nutrition_consumption_history').select('id')
      .eq('user_id',uid).eq('consumed_date',date).like('meal_item_id',`${additionalPrefix(id)}%`);
    if(readError)throw readError;
    assertSameUser(uid);
    const ids=(Array.isArray(rows)?rows:[]).map(row=>String(row.id||'')).filter(Boolean);
    if(ids.length){
      const {error}=await c.from('nutrition_consumption_history').delete().eq('user_id',uid).in('id',ids);
      if(error)throw error;
      assertSameUser(uid);
    }
    try{document.dispatchEvent(new CustomEvent('agenda:nutrition-additional-consumption-changed',{detail:{groupId:id,date,userId:uid,deleted:true}}))}catch(_){ }
    return {ok:true,deleted:ids.length,date};
  }

  async function setMealItemConsumed(itemId,consumed,requestedConsumedAt=null,changedAt=new Date().toISOString(),expectedUid=null,actualQuantityG=null){
    const uid=currentUserId();
    if(!uid||!itemId)return {ok:false,skipped:true};
    if(expectedUid&&expectedUid!==uid)throw new Error('La cuenta activa cambió; el consumo quedó pendiente para la cuenta original.');
    const c=await client();
    assertSameUser(uid);
    const {data:before,error:readError}=await c.from('nutrition_meal_items').select('*').eq('id',String(itemId)).eq('user_id',uid).maybeSingle();
    if(readError)throw readError;
    if(!before)throw new Error('No se encontró ese alimento dentro de la cuenta activa.');
    assertSameUser(uid);
    const next=Boolean(consumed);
    let actualGrams=null;
    if(next&&actualQuantityG!==null&&actualQuantityG!==undefined){
      actualGrams=Number(actualQuantityG);
      if(!Number.isFinite(actualGrams)||actualGrams<=0||actualGrams>50000)throw new Error('La cantidad real debe ser mayor que 0 y no superar 50.000 g.');
    }
    if(next&&actualGrams===null&&text(before.unit)!=='plan'&&weightInGrams(before)===null)throw new Error(`No se puede marcar “${text(before.name)||'este alimento'}” como consumido hasta definir una conversión fiable a gramos.`);
    const consumedAt=next?(text(requestedConsumedAt)||text(changedAt)||new Date().toISOString()):null;
    const {data,error}=await c.from('nutrition_meal_items').update({consumed:next,consumed_at:consumedAt}).eq('id',String(itemId)).eq('user_id',uid).select('*').single();
    if(error)throw error;
    if(currentUserId()!==uid)throw new Error('El estado de consumo se actualizó, pero la cuenta cambió antes de confirmar el historial. Volvé a iniciar sesión en la cuenta original para reintentar.');
    let historyOk=true,historyError=null;
    try{
      if(next)await recordConsumptionHistory(data||{...{},id:String(itemId),consumed_at:consumedAt},consumedAt,uid,actualGrams,false);
      else{
        const changedDate=dateKeyInCordoba(changedAt||new Date());
        assertSameUser(uid);
        const {error:deleteError}=await c.from('nutrition_consumption_history').delete().eq('user_id',uid).eq('meal_item_id',String(itemId)).eq('consumed_date',changedDate);
        if(deleteError)throw deleteError;
        assertSameUser(uid);
      }
    }catch(err){
      historyOk=false;historyError=err;
      try{document.dispatchEvent(new CustomEvent('agenda:nutrition-history-warning',{detail:{message:err?.message||'No se pudo actualizar el historial. Ejecutá sql/07-nutrition-advanced.sql.'}}))}catch(_){}
    }
    return {ok:true,item:data||null,historyOk,historyError:historyError?.message||null};
  }

  async function loadRecipes(){
    const uid=currentUserId();if(!uid)throw new Error('Iniciá sesión para consultar tus recetas.');
    const c=await client();
    const {data,error}=await c.from('nutrition_recipes').select('*').eq('user_id',uid).order('updated_at',{ascending:false}).limit(200);
    if(error)throw error;
    assertSameUser(uid);
    return Array.isArray(data)?data:[];
  }

  function recipeIngredientMissingMetrics(item){
    const missing=new Set(typeof missingMacroMetrics==='function'?missingMacroMetrics(item):[]);
    const declared=Array.isArray(item?.nutrition_missing_fields)?item.nutrition_missing_fields.map(text):Array.isArray(item?.nutritionMissing)?item.nutritionMissing.map(text):[];
    const normalized=declared.map(value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim());
    const quality=text(item?.nutrition_quality_status||item?.nutritionQualityStatus).toLowerCase();
    const genericIncomplete=normalized.some(value=>/datos nutricionales por revisar|nutricion incompleta|nutrientes? sin verificar|nutrition data incomplete/.test(value));
    if(normalized.some(value=>/(^| )(fibra|fibras|fiber|dietary fiber)( |$)/.test(value))||(quality==='incomplete'&&(genericIncomplete||normalized.length===0)))missing.add('fiber');
    return missing;
  }

  function calculateRecipe(ingredients,finishedWeightG=null){
    const list=(Array.isArray(ingredients)?ingredients:[]).filter(x=>x&&Number(x.quantity)>0);
    if(!list.length)return {total_weight_g:0,ingredient_weight_g:0,finished_weight_g:null,total_calories:0,total_protein_g:0,total_carbs_g:0,total_fat_g:0,total_fiber_g:0,calories_per_100g:0,protein_per_100g:0,carbs_per_100g:0,fat_per_100g:0,fiber_per_100g:0,unknownMetrics:[]};
    let ingredientWeight=0;
    const unknownMetrics=new Set();
    const total=list.reduce((acc,x)=>{
      const grams=weightInGrams(x);
      if(grams===null)throw new Error(`No se puede calcular la receta: “${text(x.name)||'un ingrediente'}” está en ${normalizeUnit(x.unit||'g')} sin una conversión fiable a gramos.`);
      ingredientWeight+=grams;
      const factor=grams/100;
      const missing=recipeIngredientMissingMetrics(x);
      for(const key of missing)unknownMetrics.add(key);
      acc.calories+=num(x.calories_per_100g??x.calories)*factor;
      acc.protein+=num(x.protein_per_100g??x.protein)*factor;
      acc.carbs+=num(x.carbs_per_100g??x.carbs)*factor;
      acc.fat+=num(x.fat_per_100g??x.fat)*factor;
      acc.fiber+=num(x.fiber_per_100g??x.fiber)*factor;
      return acc;
    },{calories:0,protein:0,carbs:0,fat:0,fiber:0});
    const requested=finishedWeightG===null||finishedWeightG===undefined||text(finishedWeightG)===''?null:positiveMeta(finishedWeightG);
    if(finishedWeightG!==null&&finishedWeightG!==undefined&&text(finishedWeightG)!==''&&requested===null)throw new Error('El peso final preparado debe ser un número mayor que cero, en gramos.');
    const effectiveWeight=requested??ingredientWeight;
    if(!(effectiveWeight>0))throw new Error('La receta debe tener un peso total mayor que cero. Revisá las cantidades y las unidades.');
    const per100=100/effectiveWeight;
    const round=v=>Math.round(v*10)/10;
    // nutrition_recipes aún requiere columnas numéricas NOT NULL. Para un nutriente
    // incompleto se guarda un cero técnico, pero también se devuelve unknownMetrics;
    // la interfaz debe mostrar «Datos incompletos» y no presentar ese cero como real.
    const value=(key,raw)=>unknownMetrics.has(key)?0:round(raw);
    return {total_weight_g:round(effectiveWeight),ingredient_weight_g:round(ingredientWeight),finished_weight_g:requested,
      total_calories:value('calories',total.calories),total_protein_g:value('protein',total.protein),total_carbs_g:value('carbs',total.carbs),total_fat_g:value('fat',total.fat),total_fiber_g:value('fiber',total.fiber),
      calories_per_100g:value('calories',total.calories*per100),protein_per_100g:value('protein',total.protein*per100),carbs_per_100g:value('carbs',total.carbs*per100),fat_per_100g:value('fat',total.fat*per100),fiber_per_100g:value('fiber',total.fiber*per100),unknownMetrics:[...unknownMetrics]};
  }

  async function recipeCreationFingerprint(row){
    const cryptoApi=(typeof globalThis!=='undefined'&&globalThis.crypto)||window.crypto;
    const Encoder=(typeof TextEncoder!=='undefined'?TextEncoder:(typeof globalThis!=='undefined'?globalThis.TextEncoder:null));
    if(!cryptoApi?.subtle?.digest||typeof Encoder!=='function')throw new Error('Este navegador no permite confirmar un reintento seguro. Actualizá el navegador e intentá nuevamente.');
    const bytes=new Encoder().encode(JSON.stringify(row));
    const digest=await cryptoApi.subtle.digest('SHA-256',bytes);
    return Array.from(new Uint8Array(digest),value=>value.toString(16).padStart(2,'0')).join('');
  }

  async function saveRecipe(recipe){
    const uid=currentUserId();if(!uid)throw new Error('Iniciá sesión para guardar recetas.');
    const name=text(recipe?.name);const ingredients=(Array.isArray(recipe?.ingredients)?recipe.ingredients:[]).filter(x=>x&&num(x.quantity)>0).map(x=>({...x,consumed:false,consumed_at:null}));
    if(!name)throw new Error('Escribí un nombre para la receta.');
    if(!ingredients.length)throw new Error('Agregá al menos un alimento con cantidad para guardar la receta.');
    const instructionsRaw=Array.isArray(recipe?.instructions)?recipe.instructions:(typeof recipe?.instructions==='string'?recipe.instructions.split(/\r?\n/):[]);
    const instructions=instructionsRaw.map(step=>text(step)).filter(Boolean);
    if(instructions.length>40)throw new Error('Una receta puede tener como máximo 40 pasos.');
    if(instructions.some(step=>step.length>1000))throw new Error('Cada paso de preparación puede tener como máximo 1000 caracteres.');
    const parseDuration=(raw,label)=>{const value=raw===null||raw===undefined||text(raw)===''?0:Number(raw);if(!Number.isInteger(value)||value<0||value>1440)throw new Error(`${label}: ingresá minutos enteros entre 0 y 1440.`);return value};
    const prepTime=parseDuration(recipe?.prepTimeMinutes??recipe?.prep_time_minutes,'Tiempo de preparación');
    const cookTime=parseDuration(recipe?.cookTimeMinutes??recipe?.cook_time_minutes,'Tiempo de cocción');
    const parentRecipeId=text(recipe?.parentRecipeId??recipe?.parent_recipe_id)||null;
    const finishedWeightRaw=recipe?.finishedWeightG??recipe?.finished_weight_g??null;
    const totals=calculateRecipe(ingredients,finishedWeightRaw);if(!(totals.total_weight_g>0))throw new Error('La receta debe tener un peso total mayor que cero.');
    const c=await client();
    assertSameUser(uid);
    const row={user_id:uid,name,notes:text(recipe?.notes),servings:Math.max(0.1,num(recipe?.servings)||1),ingredients,instructions,prep_time_minutes:prepTime,cook_time_minutes:cookTime,parent_recipe_id:parentRecipeId,total_weight_g:totals.total_weight_g,finished_weight_g:totals.finished_weight_g,calories_per_100g:totals.calories_per_100g,protein_per_100g:totals.protein_per_100g,carbs_per_100g:totals.carbs_per_100g,fat_per_100g:totals.fat_per_100g,fiber_per_100g:totals.fiber_per_100g};
    const id=text(recipe?.id);
    if(id){const {data,error}=await c.from('nutrition_recipes').update({...row,updated_at:new Date().toISOString()}).eq('id',id).eq('user_id',uid).select('*').single();if(error)throw error;assertSameUser(uid);return {ok:true,recipe:data,totals,userId:uid}}

    // Las creaciones nuevas deben llevar una clave estable para que un reintento
    // después de una respuesta perdida no genere una segunda fila.
    const operationKey=text(recipe?.operationKey??recipe?.operation_key);
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(operationKey)){
      throw new Error('No se pudo identificar este guardado con una clave estable. Cerrá y volvé a abrir el formulario de receta para generar una clave nueva.');
    }
    const fingerprint=await recipeCreationFingerprint(row);
    assertSameUser(uid);
    const insertRow={...row,creation_request_id:operationKey,creation_request_fingerprint:fingerprint};
    let data=null,error=null;
    try{
      const result=await c.from('nutrition_recipes').insert(insertRow).select('*').single();
      data=result?.data||null;error=result?.error||null;
    }catch(err){error=err;}
    if(error){
      // La consulta cubre tanto conflictos devueltos por PostgREST como
      // excepciones de red cuando PostgreSQL pudo haber confirmado el INSERT.
      let existing=null,lookupError=null;
      try{
        const lookup=await c.from('nutrition_recipes').select('*').eq('user_id',uid).eq('creation_request_id',operationKey).maybeSingle();
        existing=lookup?.data||null;lookupError=lookup?.error||null;
      }catch(err){lookupError=err;}
      if(!lookupError&&existing){
        assertSameUser(uid);
        if(String(existing.creation_request_fingerprint||'')!==fingerprint){
          throw new Error('Este intento de guardado ya se usó con otro contenido. Revisá “Mis recetas” antes de volver a crearla; no se generó otra receta.');
        }
        return {ok:true,recipe:existing,totals,userId:uid,replayed:true};
      }
      throw error;
    }
    assertSameUser(uid);
    return {ok:true,recipe:data,totals,userId:uid,replayed:false};
  }

  function createRecipeOperationKey(){
    try{if(globalThis.crypto?.randomUUID)return globalThis.crypto.randomUUID()}catch(_){}
    return `recipe-prep-${Date.now()}-${Math.random().toString(36).slice(2,18)}`;
  }

  async function recordRecipePreparation(options={}){
    const uid=currentUserId();if(!uid)throw new Error('Iniciá sesión para registrar una preparación.');
    const recipeId=text(options.recipeId??options.recipe_id);if(!recipeId)throw new Error('Falta identificar la receta.');
    const preparedOn=text(options.preparedOn??options.prepared_on);
    const preparedTimestamp=Date.parse(`${preparedOn}T00:00:00Z`);
    const canonicalPreparedDate=Number.isFinite(preparedTimestamp)?new Date(preparedTimestamp).toISOString().slice(0,10):'';
    if(!/^\d{4}-\d{2}-\d{2}$/.test(preparedOn)||canonicalPreparedDate!==preparedOn)throw new Error('Ingresá una fecha de preparación válida.');
    const finishedRaw=text(options.finishedWeightG??options.finished_weight_g);
    const finishedWeight=finishedRaw===''?null:Number(finishedRaw);
    if(finishedWeight!==null&&(!Number.isFinite(finishedWeight)||finishedWeight<=0||finishedWeight>100000000))throw new Error('El peso final debe ser mayor que cero.');
    const servings=Number(options.servingsMade??options.servings_made);
    if(!Number.isFinite(servings)||servings<=0||servings>1000)throw new Error('La cantidad de porciones obtenidas debe ser mayor que cero y no superar 1000.');
    const notes=text(options.notes);if(notes.length>2000)throw new Error('Las notas no pueden superar 2000 caracteres.');
    const operationKey=text(options.operationKey??options.operation_key)||createRecipeOperationKey();
    if(operationKey.length>240)throw new Error('La clave de operación es demasiado larga.');
    const c=await client();assertSameUser(uid);
    const {data,error}=await c.rpc('nutrition_record_recipe_preparation',{
      p_recipe_id:recipeId,p_operation_key:operationKey,p_prepared_on:preparedOn,
      p_finished_weight_g:finishedWeight,p_servings_made:servings,p_notes:notes
    });
    if(error)throw error;assertSameUser(uid);
    return {...(data&&typeof data==='object'?data:{}),ok:true,userId:uid,operationKey};
  }

  async function loadRecipePreparationHistory(options={}){
    const uid=currentUserId();if(!uid)throw new Error('Iniciá sesión para consultar las preparaciones.');
    const c=await client();assertSameUser(uid);
    let query=c.from('nutrition_recipe_preparation_history').select('*').eq('user_id',uid).order('prepared_on',{ascending:false}).order('created_at',{ascending:false}).limit(Math.min(200,Math.max(1,Number(options.limit)||100)));
    const recipeId=text(options.recipeId??options.recipe_id);if(recipeId)query=query.eq('recipe_id',recipeId);
    const {data,error}=await query;if(error)throw error;assertSameUser(uid);
    return Array.isArray(data)?data:[];
  }

  async function deleteRecipe(recipeId){
    const uid=currentUserId();if(!uid||!recipeId)throw new Error('No se pudo identificar la receta.');
    const c=await client();assertSameUser(uid);const {error}=await c.from('nutrition_recipes').delete().eq('id',String(recipeId)).eq('user_id',uid);
    if(error)throw error;assertSameUser(uid);return {ok:true};
  }

  function mergeLocalFirst(localItems,externalItems,query){
    const local=Array.isArray(localItems)?localItems:[];
    const external=Array.isArray(externalItems)?externalItems:[];
    const localOrdered=[...local].sort((a,b)=>relevance(b,query)-relevance(a,query));

    // Evitamos mostrar dos veces el mismo alimento cuando Open Food Facts
    // devuelve exactamente el mismo nombre/marca que ya tenemos en el catálogo.
    const localExactKeys=new Set(localOrdered.map(item=>{
      const name=normalizeSearch(item?.name);
      const brand=normalizeSearch(item?.brand);
      return `${name}|${brand}`;
    }));

    const externalOrdered=[...external]
      .filter(Boolean)
      .sort((a,b)=>relevance(b,query)-relevance(a,query))
      .filter(item=>{
        const key=`${normalizeSearch(item?.name)}|${normalizeSearch(item?.brand)}`;
        return !localExactKeys.has(key);
      });

    // El catálogo propio siempre aparece primero. Después se agregan los
    // resultados de Open Food Facts, aunque exista una coincidencia local.
    return dedupe([...localOrdered,...externalOrdered]);
  }

  async function searchWithLocalFirst(query,externalSearch){
    const owner=currentUserId();
    if(!owner)return {results:[],source:'local',localCount:0,externalCount:0};
    let local={user:[],catalog:[],all:[]};
    try{
      local=await searchLocal(query);
      assertSameUser(owner);
    }catch(err){
      // A switch of account is not an ordinary catalogue failure: never return
      // results obtained for the previous account into the new session.
      if(currentUserId()!==owner)throw err;
      console.warn('Catálogo propio no disponible; continúo con API externa.',err);
    }

    let externalNorm=[];
    try{
      const external=typeof externalSearch==='function'?await externalSearch(query):[];
      assertSameUser(owner);
      externalNorm=Array.isArray(external)?external:[];
    }catch(err){
      if(currentUserId()!==owner)throw err;
      console.warn('Open Food Facts no disponible; mostrando catálogo propio.',err);
    }
    assertSameUser(owner);
    const merged=mergeLocalFirst(local.all,externalNorm,query);
    return {
      results:merged.slice(0,20),
      source:local.all.length&&externalNorm.length?'local+online':(local.all.length?'local':(externalNorm.length?'online':'online-error')),
      localCount:local.all.length,
      externalCount:externalNorm.length
    };
  }

  function setSavedButtonState(saved,message){
    const btn=$('nutritionFoodSave');
    if(btn){btn.disabled=!!saved;btn.textContent=saved?'✓ Guardado en mis alimentos':'☆ Guardar en mis alimentos';}
    if(message){const st=$('nutritionFoodCatalogStatus');if(st)st.textContent=message;}
  }

  async function loadNutritionQualityReport(options={}){
    const uid=currentUserId();
    if(!uid)throw new Error('Iniciá sesión para consultar la calidad de los datos nutricionales.');
    const dateFrom=text(options?.from||'');
    const dateTo=text(options?.to||'');
    const isIsoDate=value=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const [y,m,d]=value.split('-').map(Number);const date=new Date(Date.UTC(y,m-1,d));return date.getUTCFullYear()===y&&date.getUTCMonth()===m-1&&date.getUTCDate()===d};
    if((dateFrom&&!isIsoDate(dateFrom))||(dateTo&&!isIsoDate(dateTo)))throw new Error('El período del informe debe usar fechas válidas en formato AAAA-MM-DD.');
    if(dateFrom&&dateTo&&dateFrom>dateTo)throw new Error('La fecha inicial no puede ser posterior a la fecha final.');
    if(dateFrom&&dateTo){const [fy,fm,fd]=dateFrom.split('-').map(Number),[ty,tm,td]=dateTo.split('-').map(Number);const days=(Date.UTC(ty,tm-1,td)-Date.UTC(fy,fm-1,fd))/86400000+1;if(days>366)throw new Error('Elegí un período de hasta 366 días para mantener el informe ágil.');}
    const c=await client();
    assertSameUser(uid);
    async function fetchAll(table,columns,orderColumn){
      const rows=[];const pageSize=500;let offset=0;
      while(true){
        assertSameUser(uid);
        let query=c.from(table).select(columns).eq('user_id',uid);
        if(table==='nutrition_consumption_history'){
          if(dateFrom)query=query.gte('consumed_date',dateFrom);
          if(dateTo)query=query.lte('consumed_date',dateTo);
        }
        if(orderColumn)query=query.order(orderColumn,{ascending:true});
        query=query.order('id',{ascending:true});
        const {data,error}=await query.range(offset,offset+pageSize-1);
        if(error)throw error;
        assertSameUser(uid);
        const batch=Array.isArray(data)?data:[];rows.push(...batch);
        if(batch.length<pageSize)break;
        offset+=pageSize;
      }
      return rows;
    }
    const foods=options?.includeFoods===false?[]:await fetchAll('user_foods','id,name,brand,source,external_id,data_source_label,data_source_url,nutrition_quality_status,nutrition_missing_fields,nutrition_verified_at,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g,updated_at','name');
    assertSameUser(uid);
    const history=await fetchAll('nutrition_consumption_history','id,consumed_date,meal_id,meal_item_id,meal_title,meal_type,meal_time,food_name,brand,quantity,unit,calories,protein_g,carbs_g,fat_g,item_snapshot,created_at','consumed_date');
    assertSameUser(uid);
    return {userId:uid,foods,history,historyRange:{from:dateFrom||null,to:dateTo||null},loadedAt:new Date().toISOString()};
  }

  async function markUserFoodVerified(userFoodId, options={}){
    const uid=currentUserId();
    if(!uid||!userFoodId)throw new Error('No se pudo identificar el alimento propio.');
    const expected=options&&options.expectedSnapshot;
    if(!expected||typeof expected!=='object')throw new Error('La revisión no contiene la instantánea que viste. Actualizá el informe y volvé a revisar el alimento.');
    const c=await client();assertSameUser(uid);
    const columns='id,user_id,updated_at,name,brand,source,data_source_label,data_source_url,nutrition_quality_status,nutrition_missing_fields,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g';
    const {data:before,error:readError}=await c.from('user_foods').select(columns).eq('id',String(userFoodId)).eq('user_id',uid).maybeSingle();
    if(readError)throw readError;
    assertSameUser(uid);
    if(!before)throw new Error('No se encontró el alimento dentro de tu cuenta. Actualizá el informe.');
    if(!before.updated_at||!expected.updated_at||String(before.updated_at)!==String(expected.updated_at)){
      throw new Error('El alimento cambió desde que abriste el informe. Recargá el informe y revisá los valores actuales antes de confirmar.');
    }
    const textFields=['name','brand','source','data_source_label','data_source_url','nutrition_quality_status'];
    for(const field of textFields){
      if(String(before[field]??'').trim()!==String(expected[field]??'').trim())throw new Error('El alimento cambió mientras lo revisabas. Recargá el informe y comprobá de nuevo los datos.');
    }
    const numericFields=['calories_per_100g','protein_per_100g','carbs_per_100g','fat_per_100g','fiber_per_100g'];
    for(const field of numericFields){
      const actual=before[field]===null||before[field]===undefined||String(before[field]).trim()===''?null:Number(before[field]);
      const seen=expected[field]===null||expected[field]===undefined||String(expected[field]).trim()===''?null:Number(expected[field]);
      if(actual!==seen)throw new Error('Los valores nutricionales cambiaron desde que abriste el informe. Recargá y revisá la ficha actualizada.');
    }
    const missing=Array.isArray(before.nutrition_missing_fields)?before.nutrition_missing_fields.map(value=>String(value||'').trim()).filter(Boolean).sort():[];
    const expectedMissing=Array.isArray(expected.nutrition_missing_fields)?expected.nutrition_missing_fields.map(value=>String(value||'').trim()).filter(Boolean).sort():[];
    if(JSON.stringify(missing)!==JSON.stringify(expectedMissing))throw new Error('La lista de nutrientes faltantes cambió durante la revisión. Recargá el informe.');
    if(missing.length)throw new Error(`Antes de confirmar la etiqueta, completá o revisá estos nutrientes: ${missing.join(', ')}.`);
    const metricLabels={calories_per_100g:'calorías',protein_per_100g:'proteínas',carbs_per_100g:'carbohidratos',fat_per_100g:'grasas',fiber_per_100g:'fibra'};
    for(const field of numericFields){
      const raw=before[field];
      if(raw===null||raw===undefined||String(raw).trim()==='')throw new Error(`Antes de confirmar la etiqueta, completá ${metricLabels[field]} por 100 g o registrá correctamente que el dato no está disponible.`);
      const value=Number(raw);
      if(!Number.isFinite(value)||value<0)throw new Error(`El valor de ${metricLabels[field]} por 100 g no es válido. Corregilo antes de confirmar la etiqueta.`);
    }
    assertSameUser(uid);
    const verifiedAt=new Date().toISOString();
    const {data,error}=await c.from('user_foods').update({nutrition_quality_status:'user_verified',nutrition_verified_at:verifiedAt})
      .eq('id',String(userFoodId)).eq('user_id',uid).eq('updated_at',before.updated_at)
      .select('id,user_id,nutrition_quality_status,nutrition_verified_at,updated_at').maybeSingle();
    if(error)throw error;
    assertSameUser(uid);
    if(!data)throw new Error('El alimento se modificó justo antes de guardar la revisión. No se marcó como verificado; recargá y revisá de nuevo.');
    return {ok:true,verifiedAt,data};
  }

  // E57: apply a label transcription with ownership + optimistic concurrency checks.
  // Values remain per 100 g; nutrients not declared by the reviewed source are retained
  // as old raw values (if any) but explicitly marked missing, so reports do not count them.
  async function applyNutritionLabelTranscription(userFoodId, options={}){
    const uid=currentUserId();
    if(!uid||!userFoodId)throw new Error('No se pudo identificar el alimento propio.');
    if(options?.confirmed!==true)throw new Error('Confirmá explícitamente la transcripción antes de guardar.');
    const expected=options?.expectedSnapshot;
    if(!expected||typeof expected!=='object'||String(expected.id||'')!==String(userFoodId)||!expected.updated_at)throw new Error('No se recibió la instantánea exacta que revisaste. Recargá el informe.');
    const sourceLabel=text(options?.sourceLabel);
    if(!sourceLabel||sourceLabel.length>160)throw new Error('Indicá una procedencia de entre 1 y 160 caracteres.');
    let sourceUrl=null;const rawUrl=text(options?.sourceUrl);
    if(rawUrl){let parsed;try{parsed=new URL(rawUrl)}catch(_){throw new Error('La URL de origen no es válida. Usá una dirección completa https:// o http://.');}if(!['http:','https:'].includes(parsed.protocol)||rawUrl.length>500)throw new Error('La URL debe usar http:// o https:// y no superar 500 caracteres.');sourceUrl=parsed.href;}
    const allowedMissing=['Calorías kcal','Proteínas g','Carbohidratos g','Grasas g','Fibra g'];
    const missing=Array.isArray(options?.missingFields)?[...new Set(options.missingFields.map(value=>text(value)).filter(Boolean))]:[];
    if(missing.some(value=>!allowedMissing.includes(value)))throw new Error('La lista de nutrientes no informados contiene un campo desconocido.');
    const fields=[
      {key:'calories_per_100g',label:'Calorías kcal',max:1000},
      {key:'protein_per_100g',label:'Proteínas g',max:100},
      {key:'carbs_per_100g',label:'Carbohidratos g',max:100},
      {key:'fat_per_100g',label:'Grasas g',max:100},
      {key:'fiber_per_100g',label:'Fibra g',max:100}
    ];
    const inputValues=options?.valuesPer100g&&typeof options.valuesPer100g==='object'?options.valuesPer100g:{};
    const c=await client();assertSameUser(uid);
    const columns='id,user_id,updated_at,name,brand,source,data_source_label,data_source_url,nutrition_quality_status,nutrition_missing_fields,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g';
    const {data:before,error:readError}=await c.from('user_foods').select(columns).eq('id',String(userFoodId)).eq('user_id',uid).maybeSingle();
    if(readError)throw readError;
    assertSameUser(uid);
    if(!before)throw new Error('No se encontró ese alimento en tu cuenta. Actualizá el informe.');
    if(String(before.updated_at||'')!==String(expected.updated_at||''))throw new Error('El alimento cambió desde que abriste la transcripción. Recargá el informe y revisá de nuevo.');
    const textFields=['name','brand','source','data_source_label','data_source_url','nutrition_quality_status'];
    for(const field of textFields){if(String(before[field]??'').trim()!==String(expected[field]??'').trim())throw new Error('La ficha cambió mientras la revisabas. Recargá el informe antes de guardar.');}
    for(const field of fields){const actual=before[field.key]===null||before[field.key]===undefined||String(before[field.key]).trim()===''?null:Number(before[field.key]);const seen=expected[field.key]===null||expected[field.key]===undefined||String(expected[field.key]).trim()===''?null:Number(expected[field.key]);if(actual!==seen)throw new Error('Los valores nutricionales cambiaron desde que abriste la transcripción. Recargá y revisá los valores actuales.');}
    const currentMissing=Array.isArray(before.nutrition_missing_fields)?before.nutrition_missing_fields.map(value=>String(value||'').trim()).filter(Boolean).sort():[];
    const expectedMissing=Array.isArray(expected.nutrition_missing_fields)?expected.nutrition_missing_fields.map(value=>String(value||'').trim()).filter(Boolean).sort():[];
    if(JSON.stringify(currentMissing)!==JSON.stringify(expectedMissing))throw new Error('La lista de nutrientes faltantes cambió durante la transcripción. Recargá el informe.');
    const payload={data_source_label:sourceLabel,data_source_url:sourceUrl,nutrition_missing_fields:missing,nutrition_quality_status:missing.length?'incomplete':'user_verified',nutrition_verified_at:missing.length?null:new Date().toISOString(),updated_at:new Date().toISOString()};
    for(const field of fields){
      if(missing.includes(field.label)){
        // Preserve the numeric value as historical/third-party information; the missing
        // marker ensures calculations treat it as unconfirmed for the newly reviewed source.
        payload[field.key]=before[field.key];
        continue;
      }
      const value=inputValues[field.key]===null||inputValues[field.key]===undefined||String(inputValues[field.key]).trim()===''?NaN:Number(inputValues[field.key]);
      if(!Number.isFinite(value)||value<0||value>field.max)throw new Error(`${field.label} debe ser un número entre 0 y ${field.max} por 100 g.`);
      payload[field.key]=Math.round((value+Number.EPSILON)*100)/100;
    }
    assertSameUser(uid);
    const {data,error}=await c.from('user_foods').update(payload).eq('id',String(userFoodId)).eq('user_id',uid).eq('updated_at',before.updated_at).select('id,user_id,updated_at,nutrition_quality_status,nutrition_missing_fields,nutrition_verified_at,data_source_label,data_source_url,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g').maybeSingle();
    if(error)throw error;
    assertSameUser(uid);
    if(!data)throw new Error('La ficha cambió justo antes de guardar. No se guardó la transcripción; recargá y volvé a revisar.');
    return {ok:true,data,status:payload.nutrition_quality_status,missingFields:missing};
  }

  // E57: compare and replace nutrition values transcribed from a label/source.
  // The change is conditional on the exact user-owned row snapshot reviewed in the UI.
  async function applyNutritionLabelTranscription(userFoodId, options={}){
    const uid=currentUserId();
    if(!uid||!userFoodId)throw new Error('No se pudo identificar el alimento propio.');
    if(options?.confirmed!==true)throw new Error('Confirmá explícitamente la transcripción antes de guardar.');
    const expected=options?.expectedSnapshot;
    if(!expected||typeof expected!=='object'||String(expected.id||'')!==String(userFoodId)||!expected.updated_at)throw new Error('No se recibió la instantánea exacta que revisaste. Recargá el informe.');
    const sourceLabel=text(options?.sourceLabel);
    if(!sourceLabel||sourceLabel.length>160)throw new Error('Indicá una procedencia de entre 1 y 160 caracteres.');
    let sourceUrl=null;const rawUrl=text(options?.sourceUrl);
    if(rawUrl){let parsed;try{parsed=new URL(rawUrl)}catch(_){throw new Error('La URL de origen no es válida. Usá una dirección completa https:// o http://.');}if(!['http:','https:'].includes(parsed.protocol)||rawUrl.length>500)throw new Error('La URL debe usar http:// o https:// y no superar 500 caracteres.');sourceUrl=parsed.href;}
    const allowedMissing=['Calorías kcal','Proteínas g','Carbohidratos g','Grasas g','Fibra g'];
    const missing=Array.isArray(options?.missingFields)?[...new Set(options.missingFields.map(value=>text(value)).filter(Boolean))]:[];
    if(missing.some(value=>!allowedMissing.includes(value)))throw new Error('La lista de nutrientes no informados contiene un campo desconocido.');
    const fields=[
      {key:'calories_per_100g',label:'Calorías kcal',max:1000},
      {key:'protein_per_100g',label:'Proteínas g',max:100},
      {key:'carbs_per_100g',label:'Carbohidratos g',max:100},
      {key:'fat_per_100g',label:'Grasas g',max:100},
      {key:'fiber_per_100g',label:'Fibra g',max:100}
    ];
    const inputValues=options?.valuesPer100g&&typeof options.valuesPer100g==='object'?options.valuesPer100g:{};
    const c=await client();assertSameUser(uid);
    const columns='id,user_id,updated_at,name,brand,source,data_source_label,data_source_url,nutrition_quality_status,nutrition_missing_fields,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g';
    const {data:before,error:readError}=await c.from('user_foods').select(columns).eq('id',String(userFoodId)).eq('user_id',uid).maybeSingle();
    if(readError)throw readError;
    assertSameUser(uid);
    if(!before)throw new Error('No se encontró ese alimento en tu cuenta. Actualizá el informe.');
    if(String(before.updated_at||'')!==String(expected.updated_at||''))throw new Error('El alimento cambió desde que abriste la transcripción. Recargá el informe y revisá de nuevo.');
    const textFields=['name','brand','source','data_source_label','data_source_url','nutrition_quality_status'];
    for(const field of textFields){if(String(before[field]??'').trim()!==String(expected[field]??'').trim())throw new Error('La ficha cambió mientras la revisabas. Recargá el informe antes de guardar.');}
    for(const field of fields){const actual=before[field.key]===null||before[field.key]===undefined||String(before[field.key]).trim()===''?null:Number(before[field.key]);const seen=expected[field.key]===null||expected[field.key]===undefined||String(expected[field.key]).trim()===''?null:Number(expected[field.key]);if(actual!==seen)throw new Error('Los valores nutricionales cambiaron desde que abriste la transcripción. Recargá y revisá los valores actuales.');}
    const currentMissing=Array.isArray(before.nutrition_missing_fields)?before.nutrition_missing_fields.map(value=>String(value||'').trim()).filter(Boolean).sort():[];
    const expectedMissing=Array.isArray(expected.nutrition_missing_fields)?expected.nutrition_missing_fields.map(value=>String(value||'').trim()).filter(Boolean).sort():[];
    if(JSON.stringify(currentMissing)!==JSON.stringify(expectedMissing))throw new Error('La lista de nutrientes faltantes cambió durante la transcripción. Recargá el informe.');
    const payload={data_source_label:sourceLabel,data_source_url:sourceUrl,nutrition_missing_fields:missing,nutrition_quality_status:missing.length?'incomplete':'user_verified',nutrition_verified_at:missing.length?null:new Date().toISOString(),updated_at:new Date().toISOString()};
    for(const field of fields){
      if(missing.includes(field.label)){
        // Retain a sane previous value as reference, but mark it as unconfirmed by this
        // source. Invalid old values are cleared rather than perpetuated as nutrition data.
        const old=before[field.key]===null||before[field.key]===undefined||String(before[field.key]).trim()===''?null:Number(before[field.key]);
        payload[field.key]=Number.isFinite(old)&&old>=0&&old<=field.max?old:null;
        continue;
      }
      const value=inputValues[field.key]===null||inputValues[field.key]===undefined||String(inputValues[field.key]).trim()===''?NaN:Number(inputValues[field.key]);
      if(!Number.isFinite(value)||value<0||value>field.max)throw new Error(`${field.label} debe ser un número entre 0 y ${field.max} por 100 g.`);
      payload[field.key]=Math.round((value+Number.EPSILON)*100)/100;
    }
    assertSameUser(uid);
    const {data,error}=await c.from('user_foods').update(payload).eq('id',String(userFoodId)).eq('user_id',uid).eq('updated_at',before.updated_at).select('id,user_id,updated_at,nutrition_quality_status,nutrition_missing_fields,nutrition_verified_at,data_source_label,data_source_url,calories_per_100g,protein_per_100g,carbs_per_100g,fat_per_100g,fiber_per_100g').maybeSingle();
    if(error)throw error;
    assertSameUser(uid);
    if(!data)throw new Error('La ficha cambió justo antes de guardar. No se guardó la transcripción; recargá y volvé a revisar.');
    return {ok:true,data,status:payload.nutrition_quality_status,missingFields:missing};
  }

  // E59: lectura paginada del historial de alimentos, siempre limitada a la cuenta activa.
  // Usa cursor estable (fecha + id) para evitar duplicados o saltos al llegar eventos nuevos.
  async function loadFoodQualityHistory(options={}){
    const uid=currentUserId();
    if(!uid)throw new Error('Iniciá sesión para consultar el historial de cambios nutricionales.');
    const maxRaw=Number(options?.limit);
    const limit=Number.isFinite(maxRaw)?Math.max(1,Math.min(100,Math.floor(maxRaw))):100;
    const foodId=text(options?.userFoodId);
    const fromRaw=text(options?.from);
    const toExclusiveRaw=text(options?.toExclusive);
    const parseBoundary=(value,label)=>{
      if(!value)return '';
      const parsed=new Date(value);
      if(!Number.isFinite(parsed.getTime()))throw new Error(`La fecha ${label} del historial no es válida.`);
      return parsed.toISOString();
    };
    const from=parseBoundary(fromRaw,'inicial');
    const toExclusive=parseBoundary(toExclusiveRaw,'final');
    if(from&&toExclusive&&new Date(from)>=new Date(toExclusive))throw new Error('El período del historial no es válido: la fecha inicial debe ser anterior a la fecha final.');
    const cursor=options?.cursor&&typeof options.cursor==='object'?options.cursor:null;
    let cursorAt='',cursorId='';
    if(cursor){
      cursorAt=text(cursor.changedAt);cursorId=text(cursor.id);
      // Solo acepta valores devueltos por Postgres: previene inyección en el filtro OR de PostgREST.
      if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(cursorAt)||!Number.isFinite(Date.parse(cursorAt))||!/^\d+$/.test(cursorId))
        throw new Error('El cursor del historial no es válido. Actualizá la consulta e intentá nuevamente.');
    }
    const c=await client();assertSameUser(uid);
    let query=c.from('nutrition_food_quality_history')
      .select('id,user_id,user_food_id,food_name,operation,changed_by,changed_at,changed_fields,before_snapshot,after_snapshot')
      .eq('user_id',uid).order('changed_at',{ascending:false}).order('id',{ascending:false}).limit(limit);
    if(foodId)query=query.eq('user_food_id',foodId);
    if(from)query=query.gte('changed_at',from);
    if(toExclusive)query=query.lt('changed_at',toExclusive);
    if(cursor)query=query.or(`changed_at.lt.${cursorAt},and(changed_at.eq.${cursorAt},id.lt.${cursorId})`);
    const {data,error}=await query;
    if(error){
      const message=String(error.message||error.details||'');
      if(/nutrition_food_quality_history|relation .* does not exist|schema cache/i.test(message))
        throw new Error('El historial no está instalado todavía. Ejecutá sql/37-nutrition-food-quality-history-e58.sql y verificá el resultado con sql/38-nutrition-food-quality-history-postcheck-e58.sql.');
      throw error;
    }
    assertSameUser(uid);
    return Array.isArray(data)?data:[];
  }

  function installHooks(){
    /* Los guardados de comidas se conectan desde 03-inline-script-03.js para
     * garantizar que la instantánea se escriba solo después de que Supabase
     * haya confirmado nutrition_meals. */
  }

  window.AgendaNutritionData={
    searchLocal,
    searchWithLocalFirst,
    loadUserFoods,
    loadUserFoodById,
    saveUserFood,
    deleteUserFood,
    snapshot,
    persistMealItems,
    deleteMealItems,
    loadMealItems,
    setMealItemConsumed,
    recordConsumptionHistory,
    loadConsumptionHistory,
    saveAdditionalConsumption,
    deleteAdditionalConsumption,
    loadNutritionQualityReport,
    markUserFoodVerified,
    applyNutritionLabelTranscription,
    applyNutritionLabelTranscription,
    loadFoodQualityHistory,
    loadRecipes,
    saveRecipe,
    deleteRecipe,
    recordRecipePreparation,
    loadRecipePreparationHistory,
    calculateRecipe,
    recipeIngredientMissingMetrics,
    normalizeUnit,
    normalizePreparationState,
    missingMacroMetrics,
    quantityToGrams,
    weightInGrams,
    defaultUnit,
    setSavedButtonState,
    installHooks
  };

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installHooks,{once:true});else installHooks();
})();
