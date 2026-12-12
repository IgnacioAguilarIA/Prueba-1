-- AgendaFICH E87 — Auditoría de metadatos de seguridad de Alimentación.
-- SOLO LECTURA: consulta catálogos de PostgreSQL; no modifica tablas, filas,
-- políticas, grants, funciones ni datos personales.
-- Ejecutar en Supabase SQL Editor y exportar el resultado como CSV.
-- IMPORTANTE: un resultado de catálogo no sustituye una prueba HTTP/RLS con dos cuentas.
-- Corrección de compatibilidad: acldefault recibe "char", no text.

with expected(table_name, private_data, expects_user_id, purpose) as (
  values
    ('nutrition_meals', true, true, 'Registro diario de comidas'),
    ('nutrition_meal_items', true, true, 'Ingredientes de comidas'),
    ('nutrition_consumption_history', true, true, 'Historial de consumo'),
    ('user_foods', true, true, 'Alimentos personalizados'),
    ('nutrition_preferences', true, true, 'Preferencias y accesos rápidos'),
    ('nutrition_recipes', true, true, 'Recetas personales'),
    ('nutrition_recipe_preparation_history', true, true, 'Historial de preparación de recetas'),
    ('nutrition_weekly_plan_items', true, true, 'Plan semanal fechado'),
    ('nutrition_shopping_items', true, true, 'Lista de compras'),
    ('nutrition_pantry_items', true, true, 'Lotes de despensa'),
    ('nutrition_pantry_movements', true, true, 'Movimientos de inventario'),
    ('nutrition_pantry_consumption_runs', true, true, 'Idempotencia de consumo de despensa'),
    ('nutrition_meal_shortcuts', true, true, 'Comidas habituales'),
    ('nutrition_food_quality_history', true, true, 'Historial de calidad de alimentos'),
    ('nutrition_shopping_sync_operations_e61', true, true, 'Ledger de sincronización de compras'),
    ('tasks', true, true, 'Tareas personales; tabla compartida por el controlador global'),
    ('personal_dates', true, true, 'Fechas personales; tabla compartida por el controlador global'),
    ('workout_exercises', true, true, 'Ejercicios de Entrenamiento; tabla compartida por el controlador global'),
    ('workout_logs', true, true, 'Registros de Entrenamiento; tabla compartida por el controlador global'),
    ('food_catalog', false, false, 'Catálogo compartido de alimentos')
), relations as (
  select e.*, c.oid, c.relkind, c.relrowsecurity, c.relforcerowsecurity,
         c.relacl, c.relowner, owner_role.rolname as table_owner,
         exists (
           select 1 from pg_attribute a
           where a.attrelid=c.oid and a.attname='user_id'
             and a.attnum>0 and not a.attisdropped
         ) as has_user_id
  from expected e
  left join pg_namespace n on n.nspname='public'
  left join pg_class c on c.relnamespace=n.oid and c.relname=e.table_name and c.relkind in ('r','p')
  left join pg_roles owner_role on owner_role.oid=c.relowner
), table_audit as (
  select
    'TABLE'::text as section,
    r.table_name as object_name,
    case
      when r.oid is null then 'MISSING_TABLE'
      when r.private_data and not coalesce(r.relrowsecurity,false) then 'FAIL_RLS_DISABLED'
      when r.expects_user_id and not coalesce(r.has_user_id,false) then 'FAIL_MISSING_USER_ID'
      when r.private_data and not exists (
        select 1 from pg_policies p
        where p.schemaname='public' and p.tablename=r.table_name
          and p.permissive='PERMISSIVE'
          and ('authenticated'=any(p.roles) or 'public'=any(p.roles))
          and p.cmd in ('SELECT','ALL')
          and coalesce(p.qual,'') ilike '%auth.uid%'
          and coalesce(p.qual,'') ilike '%user_id%'
      ) then 'REVIEW_OWNER_SELECT_POLICY'
      when not r.private_data and not coalesce(r.relrowsecurity,false) then 'FAIL_SHARED_CATALOG_RLS_DISABLED'
      else 'METADATA_PRESENT_RUNTIME_TEST_REQUIRED'
    end as status,
    jsonb_build_object(
      'purpose',r.purpose,
      'exists',r.oid is not null,
      'relation_kind',r.relkind,
      'table_owner',r.table_owner,
      'private_user_data',r.private_data,
      'expects_user_id',r.expects_user_id,
      'has_user_id',case when r.oid is null then null else r.has_user_id end,
      'rls_enabled',r.relrowsecurity,
      'force_rls',r.relforcerowsecurity,
      'policy_count',(select count(*) from pg_policies p where p.schemaname='public' and p.tablename=r.table_name),
      'policies',coalesce((
        select jsonb_agg(jsonb_build_object(
          'name',p.policyname,'command',p.cmd,'permissive',p.permissive,
          'roles',p.roles,'using',p.qual,'with_check',p.with_check
        ) order by p.policyname)
        from pg_policies p where p.schemaname='public' and p.tablename=r.table_name
      ),'[]'::jsonb),
      'effective_privileges',case when r.oid is null then null else jsonb_build_object(
        'anon',jsonb_build_object(
          'select',case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'SELECT') else null end,
          'insert',case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'INSERT') else null end,
          'update',case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'UPDATE') else null end,
          'delete',case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'DELETE') else null end,
          'truncate',case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'TRUNCATE') else null end
        ),
        'authenticated',jsonb_build_object(
          'select',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'SELECT') else null end,
          'insert',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'INSERT') else null end,
          'update',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'UPDATE') else null end,
          'delete',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'DELETE') else null end,
          'truncate',case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'TRUNCATE') else null end
        ),
        'service_role_exists',exists(select 1 from pg_roles where rolname='service_role')
      ) end,
      'public_direct_grants',coalesce((
        select jsonb_agg(jsonb_build_object('privilege',acl.privilege_type,'grantable',acl.is_grantable) order by acl.privilege_type)
        from aclexplode(coalesce(r.relacl,acldefault('r'::"char",r.relowner))) as acl
        where acl.grantee=0
      ),'[]'::jsonb),
      'important_columns',coalesce((
        select jsonb_agg(c.column_name order by c.column_name)
        from information_schema.columns c
        where c.table_schema='public' and c.table_name=r.table_name
          and c.column_name in ('user_id','meal_id','user_food_id','source_meal_id','recipe_id','plan_item_id','week_start','operation_key','save_request_id','updated_at','changed_at')
      ),'[]'::jsonb)
    ) as details
  from relations r
), policy_audit as (
  select
    'POLICY'::text as section,
    p.tablename||'.'||p.policyname as object_name,
    case
      when p.permissive='PERMISSIVE'
       and ('authenticated'=any(p.roles) or 'public'=any(p.roles))
       and ((coalesce(p.qual,'') ilike '%auth.uid%' and coalesce(p.qual,'') ilike '%user_id%')
         or (coalesce(p.with_check,'') ilike '%auth.uid%' and coalesce(p.with_check,'') ilike '%user_id%'))
      then 'OWNER_SCOPE_TEXT_PRESENT_REVIEW_EFFECTIVE_POLICY'
      else 'REVIEW_POLICY_SCOPE'
    end as status,
    jsonb_build_object('command',p.cmd,'permissive',p.permissive,'roles',p.roles,'using',p.qual,'with_check',p.with_check) as details
  from pg_policies p
  where p.schemaname='public' and p.tablename in (select table_name from expected)
), function_expected(function_name, function_role) as (
  values
    ('delete_nutrition_meal_and_items','rpc_invoker'),
    ('nutrition_pantry_record_movement','rpc_definer'),
    ('nutrition_pantry_update_item_details','rpc_definer'),
    ('nutrition_pantry_consume_planned_meal','rpc_definer'),
    ('nutrition_record_recipe_preparation','rpc_definer'),
    ('nutrition_prepare_recipe_and_consume_pantry_e52','rpc_definer'),
    ('nutrition_apply_weekly_shopping_sync_e61','rpc_definer'),
    ('audit_nutrition_food_quality_history_e58','trigger'),
    ('nutrition_food_quality_history_snapshot','trigger'),
    ('nutrition_recipes_validate_procedure','trigger'),
    ('nutrition_recipes_validate_parent_owner','trigger')
), function_audit as (
  select
    'FUNCTION'::text as section,
    e.function_name||'('||coalesce(pg_get_function_identity_arguments(p.oid),'signature missing')||')' as object_name,
    case
      when p.oid is null then 'MISSING_FUNCTION'
      when e.function_role='rpc_definer' and not p.prosecdef then 'FAIL_EXPECTED_SECURITY_DEFINER'
      when e.function_role='rpc_definer' and coalesce(array_to_string(p.proconfig,','),'') not ilike '%search_path=pg_catalog, public%' then 'FAIL_UNSAFE_SEARCH_PATH'
      when e.function_role='rpc_invoker' and p.prosecdef then 'REVIEW_UNEXPECTED_SECURITY_DEFINER'
      when e.function_role like 'rpc%' and not has_function_privilege('authenticated',p.oid,'EXECUTE') then 'FAIL_AUTHENTICATED_EXECUTE_MISSING'
      when e.function_role like 'rpc%' and exists(select 1 from pg_roles where rolname='anon') and has_function_privilege('anon',p.oid,'EXECUTE') then 'FAIL_ANON_EXECUTE_GRANTED'
      when e.function_role='trigger' and has_function_privilege('authenticated',p.oid,'EXECUTE') then 'FAIL_TRIGGER_FUNCTION_CLIENT_EXECUTE'
      else 'METADATA_PRESENT_RUNTIME_TEST_REQUIRED'
    end as status,
    jsonb_build_object(
      'expected_role',e.function_role,
      'exists',p.oid is not null,
      'security_definer',p.prosecdef,
      'language',(select l.lanname from pg_language l where l.oid=p.prolang),
      'configuration',p.proconfig,
      'execute_public',case when p.oid is null then null else exists(
        select 1 from aclexplode(coalesce(p.proacl,acldefault('f'::"char",p.proowner))) a where a.grantee=0 and a.privilege_type='EXECUTE'
      ) end,
      'execute_anon',case when p.oid is not null and exists(select 1 from pg_roles where rolname='anon') then has_function_privilege('anon',p.oid,'EXECUTE') else null end,
      'execute_authenticated',case when p.oid is not null and exists(select 1 from pg_roles where rolname='authenticated') then has_function_privilege('authenticated',p.oid,'EXECUTE') else null end,
      'execute_service_role',case when p.oid is not null and exists(select 1 from pg_roles where rolname='service_role') then has_function_privilege('service_role',p.oid,'EXECUTE') else null end,
      'acl',case when p.oid is null then '[]'::jsonb else coalesce((
        select jsonb_agg(jsonb_build_object('grantee',case when a.grantee=0 then 'PUBLIC' else gr.rolname end,'privilege',a.privilege_type,'grantable',a.is_grantable) order by a.grantee,a.privilege_type)
        from aclexplode(coalesce(p.proacl,acldefault('f'::"char",p.proowner))) a
        left join pg_roles gr on gr.oid=a.grantee
      ),'[]'::jsonb) end
    ) as details
  from function_expected e
  left join pg_namespace n on n.nspname='public'
  left join pg_proc p on p.pronamespace=n.oid and p.proname=e.function_name
), grant_audit as (
  select
    'ROLE_GRANT'::text as section,
    g.table_name||':'||g.grantee||':'||g.privilege_type as object_name,
    case when g.grantee in ('PUBLIC','anon') then 'REVIEW_PUBLIC_OR_ANON_GRANT' else 'REVIEW_GRANT' end as status,
    jsonb_build_object('grantee',g.grantee,'privilege',g.privilege_type,'grantable',g.is_grantable) as details
  from information_schema.role_table_grants g
  where g.table_schema='public'
    and g.table_name in (select table_name from expected)
    and g.grantee in ('PUBLIC','anon','authenticated','service_role')
)
select section,object_name,status,details from table_audit
union all select section,object_name,status,details from policy_audit
union all select section,object_name,status,details from function_audit
union all select section,object_name,status,details from grant_audit
order by section,object_name;
