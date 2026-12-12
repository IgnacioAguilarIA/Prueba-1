-- AgendaFICH E45 — posverificación de solo lectura.
-- No modifica datos, políticas ni privilegios.

select
  to_regclass('public.nutrition_meal_shortcuts') as table_name,
  coalesce((select c.relrowsecurity from pg_class c where c.oid = to_regclass('public.nutrition_meal_shortcuts')), false) as rls_enabled;

select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name = 'nutrition_meal_shortcuts'
order by ordinal_position;

select policyname, permissive, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'nutrition_meal_shortcuts'
order by policyname;

select grantee, privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name = 'nutrition_meal_shortcuts'
  and grantee in ('anon', 'authenticated', 'PUBLIC')
order by grantee, privilege_type;

select indexname, indexdef
from pg_indexes
where schemaname = 'public'
  and tablename = 'nutrition_meal_shortcuts'
order by indexname;
