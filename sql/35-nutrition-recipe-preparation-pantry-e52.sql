-- AgendaFICH E52 — preparación real de receta + descuento de despensa atómico.
-- Requiere: sql/23-nutrition-pantry.sql y sql/25-nutrition-recipes-advanced.sql.
-- Una sola RPC registra la instantánea de preparación, actualiza lotes y crea
-- movimientos auditables en una única transacción. Reintentos idempotentes.
-- Ejecutar primero sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql.

begin;

-- Fail early with a clear message if prerequisite migrations are missing.
do $$
begin
  if to_regclass('public.nutrition_pantry_items') is null then
    raise exception 'Falta public.nutrition_pantry_items. Ejecutá primero sql/23-nutrition-pantry.sql.';
  end if;
  if to_regclass('public.nutrition_pantry_movements') is null then
    raise exception 'Falta public.nutrition_pantry_movements. Ejecutá primero sql/23-nutrition-pantry.sql.';
  end if;
  if to_regclass('public.nutrition_recipes') is null then
    raise exception 'Falta public.nutrition_recipes. Ejecutá primero sql/07-nutrition-advanced.sql.';
  end if;
  if to_regclass('public.nutrition_recipe_preparation_history') is null then
    raise exception 'Falta public.nutrition_recipe_preparation_history. Ejecutá primero sql/25-nutrition-recipes-advanced.sql.';
  end if;
end;
$$;

-- Keep the server-side unit aliases in sync with the E52 preview. Without these
-- aliases, the preview could count e.g. "paquetes" as compatible while the RPC
-- conservatively treats it as a different custom unit. CREATE OR REPLACE keeps
-- the function's existing owner and EXECUTE ACLs.
create or replace function public.nutrition_pantry_normalize_unit(p_unit text)
returns text
language sql immutable parallel safe
set search_path = pg_catalog, public
as $$
  select case public.nutrition_pantry_normalize_text(p_unit)
    when 'gramo' then 'g' when 'gramos' then 'g' when 'gram' then 'g' when 'grams' then 'g' when 'g' then 'g'
    when 'kilogramo' then 'kg' when 'kilogramos' then 'kg' when 'kilogram' then 'kg' when 'kilograms' then 'kg' when 'kg' then 'kg'
    when 'mililitro' then 'ml' when 'mililitros' then 'ml' when 'milliliter' then 'ml' when 'milliliters' then 'ml' when 'ml' then 'ml'
    when 'litro' then 'l' when 'litros' then 'l' when 'liter' then 'l' when 'liters' then 'l' when 'l' then 'l'
    when 'unidad' then 'unit' when 'unidades' then 'unit' when 'pieza' then 'unit' when 'piezas' then 'unit' when 'unit' then 'unit' when 'units' then 'unit'
    when 'porcion' then 'portion' when 'porciones' then 'portion' when 'racion' then 'portion' when 'raciones' then 'portion' when 'portion' then 'portion' when 'portions' then 'portion'
    when 'pack' then 'pack' when 'paquete' then 'pack' when 'paquetes' then 'pack'
    else public.nutrition_pantry_normalize_text(p_unit)
  end;
$$;

alter table public.nutrition_pantry_movements
  add column if not exists source_recipe_preparation_id uuid null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'nutrition_pantry_movements_source_recipe_preparation_fk'
      and conrelid = 'public.nutrition_pantry_movements'::regclass
  ) then
    alter table public.nutrition_pantry_movements
      add constraint nutrition_pantry_movements_source_recipe_preparation_fk
      foreign key (source_recipe_preparation_id)
      references public.nutrition_recipe_preparation_history(id)
      on delete set null;
  end if;
end;
$$;

create index if not exists nutrition_pantry_movements_user_recipe_preparation_idx
  on public.nutrition_pantry_movements(user_id, source_recipe_preparation_id)
  where source_recipe_preparation_id is not null;

create or replace function public.nutrition_prepare_recipe_and_consume_pantry_e52(
  p_recipe_id uuid,
  p_operation_key text,
  p_prepared_on date,
  p_finished_weight_g numeric,
  p_servings_made numeric,
  p_notes text default ''
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_uid uuid := auth.uid();
  v_recipe public.nutrition_recipes%rowtype;
  v_record public.nutrition_recipe_preparation_history%rowtype;
  v_existing public.nutrition_recipe_preparation_history%rowtype;
  v_key text := btrim(coalesce(p_operation_key,''));
  v_name text;
  v_brand text;
  v_unit text;
  v_prep text;
  v_need_dimension text;
  v_qty numeric;
  v_scaled_qty numeric;
  v_remaining_base numeric;
  v_stock_factor numeric;
  v_take_units numeric;
  v_before numeric;
  v_after numeric;
  v_stock public.nutrition_pantry_items%rowtype;
  v_ing jsonb;
  v_ordinal bigint;
  v_scale numeric;
  v_valid_count integer := 0;
  v_review_count integer := 0;
  v_missing_count integer := 0;
  v_deducted_count integer := 0;
  v_snapshot jsonb;
  v_result jsonb;
  v_today date := (now() at time zone 'America/Argentina/Cordoba')::date;
begin
  if v_uid is null then
    raise exception 'Iniciá sesión para registrar la preparación y usar la despensa.' using errcode = '28000';
  end if;
  if p_recipe_id is null then raise exception 'Falta identificar la receta.' using errcode = '22023'; end if;
  if length(v_key) < 1 or length(v_key) > 240 then raise exception 'La clave de operación no es válida.' using errcode = '22023'; end if;
  if p_prepared_on is null or p_prepared_on > v_today then raise exception 'La fecha de preparación debe ser válida y no puede estar en el futuro.' using errcode = '22023'; end if;
  if p_finished_weight_g is not null and (p_finished_weight_g <= 0 or p_finished_weight_g > 100000000) then raise exception 'El peso final debe ser mayor que cero y estar dentro del límite.' using errcode = '22023'; end if;
  if p_servings_made is null or p_servings_made <= 0 or p_servings_made > 1000 then raise exception 'Las porciones preparadas deben estar entre 0 y 1000.' using errcode = '22023'; end if;
  if length(coalesce(p_notes,'')) > 2000 then raise exception 'Las notas no pueden superar 2000 caracteres.' using errcode = '22023'; end if;

  -- Retried requests are resolved before looking up the recipe, so a deleted
  -- recipe does not cause a second stock deduction or make a successful retry fail.
  select * into v_existing from public.nutrition_recipe_preparation_history
    where user_id = v_uid and operation_key = v_key;
  if found then
    if coalesce(v_existing.recipe_id::text, v_existing.recipe_snapshot->>'recipe_id') is distinct from p_recipe_id::text then
      raise exception 'La clave de operación ya se utilizó para otra receta.' using errcode = '23505';
    end if;
    if v_existing.recipe_snapshot->>'e52_workflow' is distinct from 'recipe_pantry_v1' then
      raise exception 'Esta clave ya registra una preparación sin descuento de despensa. No se volvió a descontar stock.' using errcode = '23505';
    end if;
    return coalesce(v_existing.recipe_snapshot->'e52_consumption','{}'::jsonb) || jsonb_build_object(
      'ok',true,'duplicate',true,'preparation_id',v_existing.id,
      'recipe_name',v_existing.recipe_name,'prepared_on',v_existing.prepared_on
    );
  end if;

  -- Serialize changes to a recipe, then recheck the operation key for races.
  select * into v_recipe from public.nutrition_recipes
    where id = p_recipe_id and user_id = v_uid for update;
  if not found then raise exception 'La receta no existe en la cuenta activa.' using errcode = 'P0002'; end if;
  if length(btrim(coalesce(v_recipe.name,''))) < 1 or length(v_recipe.name) > 120 then
    raise exception 'El nombre de la receta debe tener entre 1 y 120 caracteres para guardar el historial.' using errcode = '22023';
  end if;
  -- Separate type and length checks: jsonb_array_length must never receive a
  -- NULL or non-array value (SQL boolean evaluation order is not guaranteed).
  if jsonb_typeof(v_recipe.ingredients) is distinct from 'array' then
    raise exception 'La receta debe tener una lista de ingredientes válida.' using errcode = '22023';
  end if;
  if jsonb_array_length(v_recipe.ingredients) < 1 or jsonb_array_length(v_recipe.ingredients) > 200 then
    raise exception 'La receta debe tener entre 1 y 200 ingredientes para registrar una preparación.' using errcode = '22023';
  end if;
  if coalesce(v_recipe.servings,0) <= 0 then raise exception 'El rendimiento base de la receta no es válido.' using errcode = '22023'; end if;
  v_scale := p_servings_made / v_recipe.servings;
  if v_scale > 100 then raise exception 'El ajuste supera 100 veces el rendimiento original. Dividí la preparación en tandas más pequeñas.' using errcode = '22023'; end if;

  select * into v_existing from public.nutrition_recipe_preparation_history
    where user_id = v_uid and operation_key = v_key;
  if found then
    if coalesce(v_existing.recipe_id::text, v_existing.recipe_snapshot->>'recipe_id') is distinct from p_recipe_id::text then
      raise exception 'La clave de operación ya se utilizó para otra receta.' using errcode = '23505';
    end if;
    if v_existing.recipe_snapshot->>'e52_workflow' is distinct from 'recipe_pantry_v1' then
      raise exception 'Esta clave ya registra una preparación sin descuento de despensa. No se volvió a descontar stock.' using errcode = '23505';
    end if;
    return coalesce(v_existing.recipe_snapshot->'e52_consumption','{}'::jsonb) || jsonb_build_object(
      'ok',true,'duplicate',true,'preparation_id',v_existing.id,
      'recipe_name',v_existing.recipe_name,'prepared_on',v_existing.prepared_on
    );
  end if;

  v_snapshot := jsonb_build_object(
    'schema_version',1,
    'recipe_id',v_recipe.id,
    'name',v_recipe.name,
    'notes',v_recipe.notes,
    'servings',v_recipe.servings,
    'ingredients',v_recipe.ingredients,
    'instructions',v_recipe.instructions,
    'prep_time_minutes',v_recipe.prep_time_minutes,
    'cook_time_minutes',v_recipe.cook_time_minutes,
    'parent_recipe_id',v_recipe.parent_recipe_id,
    'total_weight_g',v_recipe.total_weight_g,
    'finished_weight_g',v_recipe.finished_weight_g,
    'calories_per_100g',v_recipe.calories_per_100g,
    'protein_per_100g',v_recipe.protein_per_100g,
    'carbs_per_100g',v_recipe.carbs_per_100g,
    'fat_per_100g',v_recipe.fat_per_100g,
    'fiber_per_100g',v_recipe.fiber_per_100g,
    'e52_workflow','recipe_pantry_v1',
    'e52_requested_servings',p_servings_made,
    'e52_base_servings',v_recipe.servings,
    'captured_at',now()
  );

  -- Reserve the unique operation key before touching stock. If any later step
  -- fails, PostgreSQL rolls the history insert, stock updates and movements back.
  insert into public.nutrition_recipe_preparation_history(
    user_id,recipe_id,recipe_name,recipe_snapshot,operation_key,prepared_on,
    finished_weight_g,servings_made,notes
  ) values (
    v_uid,v_recipe.id,v_recipe.name,v_snapshot,v_key,p_prepared_on,
    p_finished_weight_g,p_servings_made,btrim(coalesce(p_notes,''))
  ) on conflict (user_id,operation_key) do nothing returning * into v_record;

  if not found then
    select * into v_existing from public.nutrition_recipe_preparation_history
      where user_id=v_uid and operation_key=v_key;
    if not found then raise exception 'No se pudo reservar la clave de la preparación.' using errcode = '40001'; end if;
    if coalesce(v_existing.recipe_id::text, v_existing.recipe_snapshot->>'recipe_id') is distinct from p_recipe_id::text
       or v_existing.recipe_snapshot->>'e52_workflow' is distinct from 'recipe_pantry_v1' then
      raise exception 'La clave de operación ya se utilizó en otra operación.' using errcode = '23505';
    end if;
    return coalesce(v_existing.recipe_snapshot->'e52_consumption','{}'::jsonb) || jsonb_build_object(
      'ok',true,'duplicate',true,'preparation_id',v_existing.id,
      'recipe_name',v_existing.recipe_name,'prepared_on',v_existing.prepared_on
    );
  end if;

  -- Process ingredients in deterministic key order to reduce row-lock deadlocks.
  -- Unknown/incompatible ingredients are reported; they are never guessed or
  -- deducted under an approximate name/unit/preparation match.
  for v_ing, v_ordinal in
    select value, ordinality
    from jsonb_array_elements(v_recipe.ingredients) with ordinality
    order by public.nutrition_pantry_normalize_text(coalesce(value->>'name',value->>'food_name','')),
             public.nutrition_pantry_normalize_text(coalesce(value->>'brand','')),
             coalesce(value->>'preparation_state',value->>'preparationState','unspecified'),
             public.nutrition_pantry_normalize_unit(value->>'unit'), ordinality
  loop
    if jsonb_typeof(v_ing) <> 'object' then v_review_count := v_review_count + 1; continue; end if;
    v_name := btrim(coalesce(v_ing->>'name',v_ing->>'food_name',''));
    v_brand := btrim(coalesce(v_ing->>'brand',''));
    v_unit := public.nutrition_pantry_normalize_unit(v_ing->>'unit');
    v_prep := coalesce(nullif(v_ing->>'preparation_state',''),nullif(v_ing->>'preparationState',''),'unspecified');

    if length(v_name) < 1 or length(v_name) > 240 or length(v_brand) > 160
       or length(v_unit) < 1 or length(v_unit) > 32
       or v_prep not in ('raw','cooked','prepared','unspecified')
       or coalesce(v_ing->>'quantity','') !~ '^[0-9]+(\.[0-9]+)?$' then
      v_review_count := v_review_count + 1;
      continue;
    end if;

    v_qty := (v_ing->>'quantity')::numeric;
    if v_qty <= 0 or v_qty > 1000000000 then v_review_count := v_review_count + 1; continue; end if;
    v_scaled_qty := round(v_qty * v_scale,3);
    if v_scaled_qty <= 0 or v_scaled_qty > 999999999.999 then v_review_count := v_review_count + 1; continue; end if;
    v_remaining_base := round(v_scaled_qty * public.nutrition_pantry_unit_factor(v_unit),3);
    if v_remaining_base <= 0 then v_review_count := v_review_count + 1; continue; end if;

    v_valid_count := v_valid_count + 1;
    v_need_dimension := public.nutrition_pantry_unit_dimension(v_unit);

    for v_stock in
      select i.*
      from public.nutrition_pantry_items i
      where i.user_id = v_uid
        and i.is_archived = false
        and i.quantity > 0
        and (i.expires_on is null or i.expires_on >= v_today)
        and public.nutrition_pantry_normalize_text(i.name) = public.nutrition_pantry_normalize_text(v_name)
        and public.nutrition_pantry_normalize_text(i.brand) = public.nutrition_pantry_normalize_text(v_brand)
        and i.preparation_state = v_prep
        and public.nutrition_pantry_unit_dimension(i.unit) = v_need_dimension
      order by i.expires_on asc nulls last, i.created_at asc, i.id asc
      for update
    loop
      exit when v_remaining_base <= 0;
      v_stock_factor := public.nutrition_pantry_unit_factor(v_stock.unit);
      if v_stock_factor <= 0 then continue; end if;
      v_take_units := least(v_stock.quantity, floor((v_remaining_base / v_stock_factor) * 1000) / 1000);
      if v_take_units <= 0 then continue; end if;

      v_before := v_stock.quantity;
      v_after := round(v_before - v_take_units,3);
      update public.nutrition_pantry_items
        set quantity = v_after, updated_at = now()
        where id = v_stock.id and user_id = v_uid;

      insert into public.nutrition_pantry_movements(
        user_id,pantry_item_id,movement_type,quantity_delta,quantity_before,
        quantity_after,unit,reason,operation_key,source_recipe_preparation_id
      ) values (
        v_uid,v_stock.id,'consumption',-v_take_units,v_before,v_after,v_stock.unit,
        left('Preparación de receta «'||v_recipe.name||'» · ingrediente: '||v_name||' · registro: '||v_record.id::text,500),
        left('recipe-prep-e52:'||v_record.id::text||':'||v_ordinal::text||':'||v_stock.id::text,240),
        v_record.id
      );

      v_remaining_base := greatest(0,round(v_remaining_base - v_take_units * v_stock_factor,3));
      v_deducted_count := v_deducted_count + 1;
    end loop;

    if v_remaining_base > 0 then v_missing_count := v_missing_count + 1; end if;
  end loop;

  if v_valid_count = 0 then
    raise exception 'La receta no contiene ingredientes con cantidades y unidades suficientemente fiables para descontar stock. No se guardó la preparación.' using errcode = '22023';
  end if;

  v_result := jsonb_build_object(
    'ok',true,'duplicate',false,'preparation_id',v_record.id,
    'recipe_id',v_recipe.id,'recipe_name',v_recipe.name,'prepared_on',p_prepared_on,
    'servings_made',p_servings_made,'base_servings',v_recipe.servings,'scale_factor',round(v_scale,6),
    'ingredients_considered',v_valid_count,'inventory_batches_deducted',v_deducted_count,
    'ingredients_without_full_stock',v_missing_count,'ingredients_needing_review',v_review_count,
    'message',case
      when v_missing_count = 0 and v_review_count = 0 then 'Preparación registrada. Se descontó el stock compatible de todos los ingredientes identificados.'
      when v_missing_count > 0 and v_review_count > 0 then 'Preparación registrada. Se descontó el stock compatible disponible; algunos ingredientes quedaron sin cobertura completa o necesitan revisión.'
      when v_missing_count > 0 then 'Preparación registrada. Se descontó el stock compatible disponible; algunos ingredientes no tenían existencias suficientes.'
      else 'Preparación registrada. Se descontó el stock compatible; algunos ingredientes necesitan revisión de cantidad o unidad.'
    end
  );

  update public.nutrition_recipe_preparation_history
    set recipe_snapshot = v_snapshot || jsonb_build_object('e52_consumption',v_result)
    where id = v_record.id and user_id = v_uid;

  return v_result;
end;
$$;

revoke all on function public.nutrition_prepare_recipe_and_consume_pantry_e52(uuid,text,date,numeric,numeric,text) from public, anon, authenticated;
grant execute on function public.nutrition_prepare_recipe_and_consume_pantry_e52(uuid,text,date,numeric,numeric,text) to authenticated;

commit;
