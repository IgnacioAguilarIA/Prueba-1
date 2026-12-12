-- AgendaFICH E58 — Postcheck de solo lectura.
-- Ejecutar después de sql/37-nutrition-food-quality-history-e58.sql.
-- Esperado: todos los componentes PASS. No modifica datos ni permisos.

with table_meta as (
  select c.oid, c.relrowsecurity, c.relkind
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relname='nutrition_food_quality_history'
), checks as (
  select 'HISTORY_TABLE_EXISTS'::text as component,
         case when exists(select 1 from table_meta) then 'PASS' else 'FAIL' end as status,
         jsonb_build_object('exists', exists(select 1 from table_meta)) as details
  union all
  select 'RLS_ENABLED', case when coalesce((select relrowsecurity from table_meta),false) then 'PASS' else 'FAIL' end,
         jsonb_build_object('rls_enabled',(select relrowsecurity from table_meta))
  union all
  select 'OWNER_SELECT_POLICY', case when exists(
    select 1 from pg_policies p where p.schemaname='public' and p.tablename='nutrition_food_quality_history'
      and p.policyname='nutrition_food_quality_history_select_own' and p.cmd='SELECT'
      and p.roles @> array['authenticated']::name[] and coalesce(p.qual,'') ilike '%auth.uid%' and coalesce(p.qual,'') ilike '%user_id%'
  ) then 'PASS' else 'FAIL' end,
  jsonb_build_object('policy', (select jsonb_agg(jsonb_build_object('name',p.policyname,'command',p.cmd,'roles',p.roles,'using',p.qual)
    order by p.policyname) from pg_policies p where p.schemaname='public' and p.tablename='nutrition_food_quality_history'))
  union all
  select 'AUTHENTICATED_SELECT_ONLY', case when
    exists(select 1 from pg_roles where rolname='authenticated')
    and has_table_privilege('authenticated','public.nutrition_food_quality_history','SELECT')
    and not has_table_privilege('authenticated','public.nutrition_food_quality_history','INSERT')
    and not has_table_privilege('authenticated','public.nutrition_food_quality_history','UPDATE')
    and not has_table_privilege('authenticated','public.nutrition_food_quality_history','DELETE')
    and not has_table_privilege('authenticated','public.nutrition_food_quality_history','TRUNCATE')
    and not has_table_privilege('authenticated','public.nutrition_food_quality_history','REFERENCES')
    and not has_table_privilege('authenticated','public.nutrition_food_quality_history','TRIGGER')
    then 'PASS' else 'FAIL' end,
    jsonb_build_object('select',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated','public.nutrition_food_quality_history','SELECT') else null end,
      'insert',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated','public.nutrition_food_quality_history','INSERT') else null end,
      'update',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated','public.nutrition_food_quality_history','UPDATE') else null end,
      'delete',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated','public.nutrition_food_quality_history','DELETE') else null end,
      'truncate',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated','public.nutrition_food_quality_history','TRUNCATE') else null end,
      'references',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated','public.nutrition_food_quality_history','REFERENCES') else null end,
      'trigger',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated','public.nutrition_food_quality_history','TRIGGER') else null end)
  union all
  select 'ANON_NO_ACCESS', case when not exists(select 1 from pg_roles where rolname='anon') or (
    not has_table_privilege('anon','public.nutrition_food_quality_history','SELECT') and
    not has_table_privilege('anon','public.nutrition_food_quality_history','INSERT') and
    not has_table_privilege('anon','public.nutrition_food_quality_history','UPDATE') and
    not has_table_privilege('anon','public.nutrition_food_quality_history','DELETE')) then 'PASS' else 'FAIL' end,
    jsonb_build_object('anon_role_exists',exists(select 1 from pg_roles where rolname='anon'),
      'select',case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon','public.nutrition_food_quality_history','SELECT') else null end,
      'insert',case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon','public.nutrition_food_quality_history','INSERT') else null end)
  union all
  select 'AUDIT_TRIGGER_ENABLED', case when exists(
    select 1 from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname='user_foods' and t.tgname='trg_user_food_quality_history_e58' and not t.tgisinternal and t.tgenabled in ('O','A')
  ) then 'PASS' else 'FAIL' end,
  jsonb_build_object('trigger', (select jsonb_build_object('enabled',t.tgenabled,'definition',pg_get_triggerdef(t.oid))
    from pg_trigger t join pg_class c on c.oid=t.tgrelid join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relname='user_foods' and t.tgname='trg_user_food_quality_history_e58' and not t.tgisinternal))
  union all
  select 'TRIGGER_FUNCTION_SECURITY_DEFINER_SAFE_SEARCH_PATH', case when exists(
    select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='public' and p.proname='audit_nutrition_food_quality_history_e58' and p.prosecdef
      and coalesce(array_to_string(p.proconfig,','),'') ilike '%search_path=pg_catalog, public%'
  ) then 'PASS' else 'FAIL' end,
  jsonb_build_object('security_definer', (select p.prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='audit_nutrition_food_quality_history_e58'),
    'proconfig',(select p.proconfig from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='audit_nutrition_food_quality_history_e58'))
)
select component,status,details from checks order by component;
