-- AgendaFICH E58 — Historial duradero de cambios en alimentos personalizados.
-- Audita creación, cambios relevantes y eliminación en public.user_foods.
-- Requiere que las migraciones del catálogo/procedencia (01, 12 y 21) estén aplicadas.
-- Los clientes autenticados solo pueden LEER las entradas de su propia cuenta.
-- Los registros se escriben exclusivamente mediante el trigger SECURITY DEFINER.

begin;

create table if not exists public.nutrition_food_quality_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  user_food_id uuid,
  food_name text not null,
  operation text not null check (operation in ('created','updated','deleted')),
  changed_by uuid references auth.users(id) on delete set null,
  changed_at timestamptz not null default clock_timestamp(),
  changed_fields text[] not null default '{}'::text[],
  before_snapshot jsonb,
  after_snapshot jsonb
);

create index if not exists idx_nutrition_food_quality_history_owner_time
  on public.nutrition_food_quality_history(user_id, changed_at desc);
create index if not exists idx_nutrition_food_quality_history_food_time
  on public.nutrition_food_quality_history(user_id, user_food_id, changed_at desc);

alter table public.nutrition_food_quality_history enable row level security;

drop policy if exists nutrition_food_quality_history_select_own
  on public.nutrition_food_quality_history;
create policy nutrition_food_quality_history_select_own
  on public.nutrition_food_quality_history
  for select to authenticated
  using (auth.uid() = user_id);

-- Ninguna escritura directa desde la API pública. La función dueña del trigger
-- puede insertar los eventos como SECURITY DEFINER; el cliente no puede falsificarlos.
revoke all privileges on table public.nutrition_food_quality_history from public, anon, authenticated;
grant select on table public.nutrition_food_quality_history to authenticated;

create or replace function public.nutrition_food_quality_history_snapshot(p_row jsonb)
returns jsonb
language sql
immutable
security invoker
set search_path = pg_catalog, public
as $function$
  select jsonb_build_object(
    'name', p_row -> 'name',
    'brand', p_row -> 'brand',
    'source', p_row -> 'source',
    'external_id', p_row -> 'external_id',
    'data_source_label', p_row -> 'data_source_label',
    'data_source_url', p_row -> 'data_source_url',
    'nutrition_quality_status', p_row -> 'nutrition_quality_status',
    'nutrition_missing_fields', p_row -> 'nutrition_missing_fields',
    'nutrition_verified_at', p_row -> 'nutrition_verified_at',
    'calories_per_100g', p_row -> 'calories_per_100g',
    'protein_per_100g', p_row -> 'protein_per_100g',
    'carbs_per_100g', p_row -> 'carbs_per_100g',
    'fat_per_100g', p_row -> 'fat_per_100g',
    'fiber_per_100g', p_row -> 'fiber_per_100g',
    'quantity_label', p_row -> 'quantity_label',
    'serving_size', p_row -> 'serving_size',
    'serving_quantity', p_row -> 'serving_quantity',
    'unit', p_row -> 'unit',
    'preparation_state', p_row -> 'preparation_state',
    'density_g_per_ml', p_row -> 'density_g_per_ml',
    'grams_per_unit', p_row -> 'grams_per_unit',
    'grams_per_portion', p_row -> 'grams_per_portion',
    'ingredients', p_row -> 'ingredients',
    'categories', p_row -> 'categories',
    'labels', p_row -> 'labels'
  );
$function$;

create or replace function public.audit_nutrition_food_quality_history_e58()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_old jsonb;
  v_new jsonb;
  v_user_id uuid;
  v_food_id uuid;
  v_food_name text;
  v_operation text;
  v_fields text[];
  v_actor uuid;
begin
  -- No insertar eventos durante borrados en cascada al eliminar una cuenta: el
  -- historial también se elimina por FK, y el trigger no debe bloquear la baja.
  if tg_op = 'DELETE' and pg_trigger_depth() > 1 then
    return old;
  end if;

  if tg_op in ('UPDATE','DELETE') then
    v_old := public.nutrition_food_quality_history_snapshot(to_jsonb(old));
  end if;
  if tg_op in ('INSERT','UPDATE') then
    v_new := public.nutrition_food_quality_history_snapshot(to_jsonb(new));
  end if;

  -- No crear ruido si solo cambian timestamps u otros campos operativos
  -- que no forman parte de la instantánea funcional.
  if tg_op = 'UPDATE' and v_old is not distinct from v_new then
    return new;
  end if;

  v_user_id := coalesce((to_jsonb(new) ->> 'user_id')::uuid, (to_jsonb(old) ->> 'user_id')::uuid);
  v_food_id := coalesce((to_jsonb(new) ->> 'id')::uuid, (to_jsonb(old) ->> 'id')::uuid);
  v_food_name := coalesce(nullif(to_jsonb(new) ->> 'name',''), nullif(to_jsonb(old) ->> 'name',''), 'Alimento');
  v_actor := auth.uid();
  v_operation := case tg_op when 'INSERT' then 'created' when 'UPDATE' then 'updated' else 'deleted' end;

  select coalesce(array_agg(k.key order by k.key), '{}'::text[])
    into v_fields
  from jsonb_object_keys(coalesce(v_old, '{}'::jsonb) || coalesce(v_new, '{}'::jsonb)) as k(key)
  where (v_old -> k.key) is distinct from (v_new -> k.key);

  insert into public.nutrition_food_quality_history
    (user_id, user_food_id, food_name, operation, changed_by, changed_at,
     changed_fields, before_snapshot, after_snapshot)
  values
    (v_user_id, v_food_id, v_food_name, v_operation, v_actor, clock_timestamp(),
     coalesce(v_fields, '{}'::text[]), v_old, v_new);

  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$function$;

-- La función auxiliar no es una RPC pública. La función de trigger tampoco se
-- puede invocar como función normal y no se concede EXECUTE directo a clientes.
revoke all on function public.nutrition_food_quality_history_snapshot(jsonb) from public, anon, authenticated;
revoke all on function public.audit_nutrition_food_quality_history_e58() from public, anon, authenticated;

drop trigger if exists trg_user_food_quality_history_e58 on public.user_foods;
create trigger trg_user_food_quality_history_e58
after insert or update or delete on public.user_foods
for each row execute function public.audit_nutrition_food_quality_history_e58();

comment on table public.nutrition_food_quality_history is
  'Historial append-only de cambios relevantes en alimentos personalizados. Solo lectura para el propietario; los eventos se generan con trigger.';
comment on column public.nutrition_food_quality_history.before_snapshot is 'Instantánea anterior de la ficha, limitada a datos nutricionales y de procedencia relevantes.';
comment on column public.nutrition_food_quality_history.after_snapshot is 'Instantánea posterior de la ficha, limitada a datos nutricionales y de procedencia relevantes.';

commit;
