-- AgendaFICH E88 — postcheck de solo lectura.
-- Ejecutar después de sql/49-nutrition-recipe-creation-idempotency-e88.sql.
-- No muestra recetas, nombres, UUID personales ni datos de ingredientes.

with recipe_table as (
  select c.oid, c.relrowsecurity
  from pg_class c
  join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relname='nutrition_recipes' and c.relkind='r'
),
columns_check as (
  select
    count(*) filter (where column_name='user_id' and data_type='uuid' and is_nullable='NO')=1 as user_id_not_null,
    count(*) filter (where column_name='creation_request_id' and data_type='uuid')=1 as key_column_ok,
    count(*) filter (where column_name='creation_request_fingerprint' and data_type='text')=1 as fingerprint_column_ok
  from information_schema.columns
  where table_schema='public' and table_name='nutrition_recipes'
),
index_check as (
  select exists (
    select 1
    from pg_index i
    join pg_class idx on idx.oid=i.indexrelid
    cross join recipe_table t
    where i.indrelid=t.oid
      and idx.relname='nutrition_recipes_user_creation_request_uidx_e88'
      and i.indisunique and i.indisvalid
      and pg_get_indexdef(i.indexrelid) ilike '%user_id, creation_request_id%'
      and pg_get_expr(i.indpred,i.indrelid) ilike '%creation_request_id%IS NOT NULL%'
  ) as unique_partial_index_ok
),
constraint_check as (
  select exists (
    select 1 from pg_constraint c cross join recipe_table t
    where c.conrelid=t.oid
      and c.conname='nutrition_recipes_creation_request_pair_check_e88'
      and c.contype='c' and c.convalidated
      and pg_get_constraintdef(c.oid) ilike '%creation_request_id%'
      and pg_get_constraintdef(c.oid) ilike '%creation_request_fingerprint%'
  ) as pair_constraint_ok
),
duplicate_check as (
  select not exists (
    select 1 from public.nutrition_recipes
    where creation_request_id is not null
    group by user_id, creation_request_id
    having count(*)>1
  ) as no_duplicate_keys
)
select
  (select oid is not null from recipe_table) as recipe_table_exists,
  (select relrowsecurity from recipe_table) as rls_enabled,
  columns_check.user_id_not_null,
  columns_check.key_column_ok,
  columns_check.fingerprint_column_ok,
  index_check.unique_partial_index_ok,
  constraint_check.pair_constraint_ok,
  duplicate_check.no_duplicate_keys
from columns_check, index_check, constraint_check, duplicate_check;
