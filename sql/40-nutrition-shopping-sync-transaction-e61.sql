-- AgendaFICH E61 — sincronización transaccional del plan semanal con la lista de compras.
-- Requiere sql/17-nutrition-shopping-list.sql y sql/19-nutrition-weekly-plan.sql.
-- Todas las altas/actualizaciones/archivados de UNA confirmación se aplican en una RPC.
-- La RPC verifica el estado esperado, la cuenta y la clave idempotente; no utiliza UPSERT del navegador.

begin;

do $$
begin
  if to_regclass('public.nutrition_shopping_items') is null then
    raise exception 'Falta public.nutrition_shopping_items. Ejecutá primero sql/17-nutrition-shopping-list.sql.';
  end if;
  if not exists (select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_shopping_items' and column_name='quantity_known') then
    raise exception 'Falta nutrition_shopping_items.quantity_known. Ejecutá primero sql/19-nutrition-weekly-plan.sql.';
  end if;
end $$;

create table if not exists public.nutrition_shopping_sync_operations_e61 (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  week_start date not null check (extract(isodow from week_start)=1),
  operation_key text not null check (length(btrim(operation_key)) between 8 and 200),
  request_fingerprint text not null check (request_fingerprint ~ '^[0-9a-f]{32}$'),
  result jsonb null check (result is null or jsonb_typeof(result)='object'),
  created_at timestamptz not null default now(),
  constraint nutrition_shopping_sync_operations_user_key_e61 unique(user_id, operation_key)
);
create index if not exists nutrition_shopping_sync_operations_user_date_e61_idx
  on public.nutrition_shopping_sync_operations_e61(user_id, created_at desc);

alter table public.nutrition_shopping_sync_operations_e61 enable row level security;
revoke all privileges on table public.nutrition_shopping_sync_operations_e61 from public, anon, authenticated;
revoke all privileges on table public.nutrition_shopping_sync_operations_e61 from service_role;

create or replace function public.nutrition_apply_weekly_shopping_sync_e61(
  p_week_start date,
  p_operation_key text,
  p_expected_rows jsonb,
  p_desired_rows jsonb,
  p_update_purchased boolean default false
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_uid uuid := auth.uid();
  v_key text := btrim(coalesce(p_operation_key,''));
  v_fingerprint text;
  v_operation_id uuid;
  v_prior public.nutrition_shopping_sync_operations_e61%rowtype;
  v_expected_normalized jsonb;
  v_actual jsonb;
  v_item jsonb;
  v_key_item text;
  v_name text;
  v_brand text;
  v_unit text;
  v_prep text;
  v_category text;
  v_quantity numeric(12,3);
  v_quantity_known boolean;
  v_source_meals text[];
  v_existing public.nutrition_shopping_items%rowtype;
  v_found boolean;
  v_same_quantity boolean;
  v_changed boolean;
  v_seen_keys text[] := '{}'::text[];
  v_desired_keys text[] := '{}'::text[];
  v_added integer := 0;
  v_updated integer := 0;
  v_reactivated integer := 0;
  v_archived integer := 0;
  v_preserved_purchased integer := 0;
  v_preserved_manual integer := 0;
  v_unchanged integer := 0;
  v_unknown integer := 0;
  v_manual_active integer := 0;
  v_result jsonb;
  v_expected_count integer;
  v_desired_count integer;
begin
  if v_uid is null then raise exception 'Iniciá sesión para sincronizar la lista.' using errcode='28000'; end if;
  if p_week_start is null or extract(isodow from p_week_start) <> 1 then
    raise exception 'La semana debe comenzar un lunes.' using errcode='22023';
  end if;
  if length(v_key)<8 or length(v_key)>200 or v_key !~ '^[A-Za-z0-9:_-]+$' then
    raise exception 'La clave de operación no es válida.' using errcode='22023';
  end if;
  if jsonb_typeof(p_expected_rows) is distinct from 'array' or jsonb_typeof(p_desired_rows) is distinct from 'array' then
    raise exception 'La vista previa debe contener listas JSON válidas.' using errcode='22023';
  end if;
  v_expected_count := jsonb_array_length(p_expected_rows);
  v_desired_count := jsonb_array_length(p_desired_rows);
  if v_expected_count > 5000 or v_desired_count > 2000 then
    raise exception 'La lista supera los límites seguros por operación. Reducí el tamaño y volvé a intentarlo.' using errcode='22023';
  end if;
  if pg_column_size(p_expected_rows)>6000000 or pg_column_size(p_desired_rows)>3000000 then
    raise exception 'La propuesta es demasiado grande para una sola operación.' using errcode='22023';
  end if;
  v_fingerprint := md5(jsonb_build_object('week',p_week_start,'expected',p_expected_rows,'desired',p_desired_rows,'update_purchased',coalesce(p_update_purchased,false))::text);

  -- Serialize synchronizations for the same account/week, including an empty list
  -- where row locks alone cannot prevent two concurrent first inserts.
  -- A hash collision only serializes unrelated operations; it never weakens isolation.
  perform pg_advisory_xact_lock(hashtext(v_uid::text), hashtext(p_week_start::text));

  -- The operation ledger and all list changes commit or roll back together.
  select * into v_prior from public.nutrition_shopping_sync_operations_e61
    where user_id=v_uid and operation_key=v_key for update;
  if found then
    if v_prior.request_fingerprint is distinct from v_fingerprint then
      raise exception 'La clave de operación ya se usó para otra propuesta. Generá una vista previa nueva.' using errcode='23505';
    end if;
    if v_prior.result is not null then return v_prior.result || jsonb_build_object('replayed',true); end if;
    raise exception 'La operación anterior todavía no tiene un resultado confirmado. Reintentá con la misma clave.' using errcode='40001';
  end if;

  insert into public.nutrition_shopping_sync_operations_e61(user_id,week_start,operation_key,request_fingerprint,result)
  values(v_uid,p_week_start,v_key,v_fingerprint,null)
  on conflict (user_id,operation_key) do nothing
  returning id into v_operation_id;
  if v_operation_id is null then
    select * into v_prior from public.nutrition_shopping_sync_operations_e61
      where user_id=v_uid and operation_key=v_key for update;
    if not found or v_prior.request_fingerprint is distinct from v_fingerprint or v_prior.result is null then
      raise exception 'No se pudo resolver el estado de la operación. Reintentá con la misma clave.' using errcode='40001';
    end if;
    return v_prior.result || jsonb_build_object('replayed',true);
  end if;

  -- Lock every currently existing row for this account/week in a stable order.
  perform s.id from public.nutrition_shopping_items s
    where s.user_id=v_uid and s.week_start=p_week_start
    order by s.id for update;

  -- Normalize the client snapshot independently, then compare it with the locked server state.
  select coalesce(jsonb_agg(x.value order by x.value->>'item_key' collate "C", x.value->>'id' collate "C"),'[]'::jsonb)
    into v_expected_normalized
  from jsonb_array_elements(p_expected_rows) as x(value);

  select coalesce(jsonb_agg(jsonb_build_object(
      'id',s.id::text,
      'item_key',s.item_key,
      'name',s.name,
      'brand',s.brand,
      'quantity_known',(s.quantity_known and s.quantity is not null and s.quantity>=0),
      'quantity',case when s.quantity_known and s.quantity is not null and s.quantity>=0 then round(s.quantity,3) else null end,
      'unit',s.unit,
      'preparation_state',s.preparation_state,
      'category',s.category,
      'source',s.source,
      'source_meals',to_jsonb(coalesce((select array_agg(z.meal_id order by z.meal_id collate "C") from (select distinct unnest(coalesce(s.source_meals,'{}'::text[])) as meal_id) z where z.meal_id is not null),'{}'::text[])),
      'checked',s.checked,
      'active',s.active
    ) order by s.item_key collate "C",s.id), '[]'::jsonb)
    into v_actual
  from public.nutrition_shopping_items s
  where s.user_id=v_uid and s.week_start=p_week_start;

  if v_expected_normalized is distinct from v_actual then
    raise exception 'La lista de compras cambió desde la vista previa. No se aplicó ningún cambio; generá una revisión nueva.' using errcode='40001';
  end if;

  -- Validate all desired rows before changing anything. The transaction is atomic,
  -- but early validation also produces clear errors instead of silent truncation.
  for v_item in select value from jsonb_array_elements(p_desired_rows) order by value->>'item_key' collate "C" loop
    if jsonb_typeof(v_item) is distinct from 'object' then raise exception 'Una fila deseada no es un objeto.' using errcode='22023'; end if;
    v_key_item := btrim(coalesce(v_item->>'item_key',''));
    v_name := btrim(coalesce(v_item->>'name',''));
    v_brand := btrim(coalesce(v_item->>'brand',''));
    v_unit := btrim(coalesce(v_item->>'unit',''));
    v_prep := coalesce(nullif(v_item->>'preparation_state',''),'unspecified');
    v_category := btrim(coalesce(v_item->>'category','Otros'));
    if jsonb_typeof(v_item->'quantity_known') is distinct from 'boolean' then raise exception 'La certeza de cantidad debe ser explícita.' using errcode='22023'; end if;
    v_quantity_known := (v_item->>'quantity_known')::boolean;
    if v_key_item not like 'generated:%' or length(v_key_item)>600 then raise exception 'El identificador de producto generado no es válido.' using errcode='22023'; end if;
    if length(v_name)<1 or length(v_name)>240 or length(v_brand)>160 or length(v_unit)<1 or length(v_unit)>32 or length(v_category)<1 or length(v_category)>80 then
      raise exception 'Nombre, marca, unidad o categoría exceden los límites admitidos.' using errcode='22023';
    end if;
    if v_prep not in ('raw','cooked','prepared','unspecified') then raise exception 'El estado de preparación no es válido.' using errcode='22023'; end if;
    if v_key_item=any(v_seen_keys) then raise exception 'La propuesta contiene una clave de producto duplicada.' using errcode='22023'; end if;
    v_seen_keys := array_append(v_seen_keys,v_key_item);
    v_desired_keys := array_append(v_desired_keys,v_key_item);
    if v_quantity_known then
      if coalesce(v_item->>'quantity','') !~ '^[0-9]+(\.[0-9]{1,3})?$' then raise exception 'La cantidad conocida debe ser un decimal no negativo con hasta tres decimales.' using errcode='22023'; end if;
      v_quantity := (v_item->>'quantity')::numeric;
      if v_quantity<0 or v_quantity>1000000 then raise exception 'La cantidad supera el rango admitido por la lista de compras.' using errcode='22023'; end if;
    else
      v_quantity := 0;
      v_unknown := v_unknown + 1;
    end if;
    if v_item->'source_meals' is not null and jsonb_typeof(v_item->'source_meals') is distinct from 'array' then raise exception 'El origen de comidas debe ser una lista.' using errcode='22023'; end if;
    if jsonb_array_length(coalesce(v_item->'source_meals','[]'::jsonb))>500 then raise exception 'Una fila supera el límite de comidas de origen.' using errcode='22023'; end if;
    if exists(select 1 from jsonb_array_elements(coalesce(v_item->'source_meals','[]'::jsonb)) as sm(value)
      where jsonb_typeof(sm.value) is distinct from 'string' or length(sm.value #>> '{}')>600) then
      raise exception 'Las referencias de comidas de origen deben ser textos de hasta 600 caracteres.' using errcode='22023';
    end if;
  end loop;


  select count(*) into v_manual_active from public.nutrition_shopping_items s
    where s.user_id=v_uid and s.week_start=p_week_start and s.source='manual' and s.active=true;

  -- Recompute and apply the diff on the server; never trust client-provided update/archive lists.
  for v_item in select value from jsonb_array_elements(p_desired_rows) order by value->>'item_key' collate "C" loop
    v_key_item := btrim(v_item->>'item_key');
    v_name := btrim(v_item->>'name');
    v_brand := btrim(coalesce(v_item->>'brand',''));
    v_unit := btrim(v_item->>'unit');
    v_prep := coalesce(nullif(v_item->>'preparation_state',''),'unspecified');
    v_category := btrim(coalesce(v_item->>'category','Otros'));
    v_quantity_known := (v_item->>'quantity_known')::boolean;
    v_quantity := case when v_quantity_known then (v_item->>'quantity')::numeric else 0 end;
    select coalesce(array_agg(src.meal_id order by src.meal_id collate "C"),'{}'::text[]) into v_source_meals
      from (select distinct sm.meal_id
        from jsonb_array_elements_text(coalesce(v_item->'source_meals','[]'::jsonb)) as sm(meal_id)
      ) src
      where src.meal_id is not null;

    select * into v_existing from public.nutrition_shopping_items s
      where s.user_id=v_uid and s.week_start=p_week_start and s.item_key=v_key_item for update;
    v_found := found;
    if not v_found then
      insert into public.nutrition_shopping_items(
        user_id,week_start,item_key,name,brand,quantity,quantity_known,unit,preparation_state,category,
        checked,source,source_meals,active,updated_at
      ) values (
        v_uid,p_week_start,v_key_item,v_name,v_brand,v_quantity,v_quantity_known,v_unit,v_prep,v_category,
        false,'generated',v_source_meals,true,now()
      );
      v_added := v_added+1;
      continue;
    end if;

    if v_existing.source='manual' then
      v_preserved_manual := v_preserved_manual+1;
      continue;
    end if;

    v_same_quantity := (v_existing.quantity_known and v_quantity_known and round(v_existing.quantity,3)=round(v_quantity,3))
      or ((not v_existing.quantity_known) and (not v_quantity_known));
    if v_existing.source='generated' and v_existing.checked=true and not v_same_quantity and not coalesce(p_update_purchased,false) then
      v_preserved_purchased := v_preserved_purchased+1;
      continue;
    end if;

    v_changed := (not v_existing.active)
      or v_existing.name is distinct from v_name
      or v_existing.brand is distinct from v_brand
      or v_existing.quantity_known is distinct from v_quantity_known
      or (v_quantity_known and round(v_existing.quantity,3) is distinct from round(v_quantity,3))
      or v_existing.unit is distinct from v_unit
      or v_existing.preparation_state is distinct from v_prep
      or v_existing.category is distinct from v_category
      or v_existing.source_meals is distinct from v_source_meals;
    if not v_changed then
      v_unchanged := v_unchanged+1;
      continue;
    end if;
    update public.nutrition_shopping_items s set
      name=v_name,brand=v_brand,quantity=v_quantity,quantity_known=v_quantity_known,unit=v_unit,
      preparation_state=v_prep,category=v_category,source_meals=v_source_meals,active=true,updated_at=now()
    where s.id=v_existing.id and s.user_id=v_uid and s.week_start=p_week_start;
    if not v_existing.active then v_reactivated:=v_reactivated+1; else v_updated:=v_updated+1; end if;
  end loop;

  -- Archive only generated pending rows that were present in the locked preview snapshot.
  -- Rows inserted concurrently after the snapshot are not swept into this archive step.
  update public.nutrition_shopping_items s set active=false,updated_at=now()
  where s.user_id=v_uid and s.week_start=p_week_start and s.source='generated' and s.active=true and s.checked=false
    and s.id in (select (x.value->>'id')::uuid from jsonb_array_elements(p_expected_rows) x(value) where coalesce(x.value->>'id','') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
    and not (s.item_key=any(v_desired_keys));
  get diagnostics v_archived = row_count;

  v_result := jsonb_build_object(
    'ok',true,'replayed',false,'week_start',p_week_start,'operation_key',v_key,
    'added_count',v_added,'updated_count',v_updated,'reactivated_count',v_reactivated,
    'archived_count',v_archived,'preserved_purchased_count',v_preserved_purchased,
    'preserved_manual_count',v_manual_active,'matched_manual_count',v_preserved_manual,
    'unchanged_count',v_unchanged,'unknown_quantity_count',v_unknown
  );
  update public.nutrition_shopping_sync_operations_e61 set result=v_result where id=v_operation_id and user_id=v_uid;
  return v_result;
end;
$$;

revoke all on function public.nutrition_apply_weekly_shopping_sync_e61(date,text,jsonb,jsonb,boolean) from public, anon, authenticated, service_role;
grant execute on function public.nutrition_apply_weekly_shopping_sync_e61(date,text,jsonb,jsonb,boolean) to authenticated;

commit;
