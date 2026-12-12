-- AgendaFICH E60 — auditoría extendida de producción, estrictamente de solo lectura.
-- No ejecuta INSERT/UPDATE/DELETE ni cambia permisos, políticas, tablas o funciones.
-- Ejecutar en Supabase SQL Editor y exportar el resultado completo a CSV.
-- Interpretar los estados como señales para revisar, no como sustituto de pruebas prácticas.

with expected(table_name, private_data, expects_user_id, purpose) as (
  values
    ('nutrition_meals', true, true, 'Registro diario de comidas'),
    ('nutrition_meal_items', true, true, 'Ingredientes de comidas'),
    ('nutrition_consumption_history', true, true, 'Historial de consumo'),
    ('user_foods', true, true, 'Alimentos personalizados'),
    ('nutrition_preferences', true, true, 'Preferencias y plantillas de usuario'),
    ('nutrition_recipes', true, true, 'Recetas privadas'),
    ('nutrition_recipe_preparation_history', true, true, 'Historial de preparaciones'),
    ('nutrition_weekly_plan_items', true, true, 'Plan semanal fechado'),
    ('nutrition_shopping_items', true, true, 'Lista oficial de compras'),
    ('nutrition_pantry_items', true, true, 'Lotes de despensa'),
    ('nutrition_pantry_movements', true, true, 'Movimientos de inventario'),
    ('nutrition_pantry_consumption_runs', true, true, 'Idempotencia de consumo planificado'),
    ('nutrition_meal_shortcuts', true, true, 'Comidas habituales'),
    ('nutrition_food_quality_history', true, true, 'Auditoría de cambios nutricionales'),
    ('food_catalog', false, false, 'Catálogo compartido de alimentos')
), relations as (
  select e.*, c.oid, c.relkind, c.relrowsecurity, c.relforcerowsecurity, c.relacl, c.relowner,
         owner_role.rolname as table_owner,
         exists (
           select 1 from pg_attribute a
           where a.attrelid = c.oid and a.attname = 'user_id'
             and a.attnum > 0 and not a.attisdropped
         ) as has_user_id
  from expected e
  left join pg_namespace n on n.nspname = 'public'
  left join pg_class c on c.relnamespace = n.oid and c.relname = e.table_name
                       and c.relkind in ('r','p','v','m','f')
  left join pg_roles owner_role on owner_role.oid = c.relowner
), table_audit as (
  select
    'TABLE_AUDIT'::text as section,
    r.table_name as object_name,
    case
      when r.oid is null then 'MISSING_TABLE'
      when r.private_data and not r.relrowsecurity then 'FAIL_RLS_DISABLED'
      when r.expects_user_id and not r.has_user_id then 'REVIEW_MISSING_USER_ID'
      when r.private_data and not exists (
        select 1 from pg_policies p
        where p.schemaname='public' and p.tablename=r.table_name
          and p.roles @> array['authenticated']::name[]
          and (coalesce(p.qual,'') ilike '%auth.uid%' or coalesce(p.with_check,'') ilike '%auth.uid%')
      ) then 'REVIEW_OWNER_SCOPE_POLICY'
      else 'REVIEW_POLICY_DETAILS'
    end as status,
    jsonb_build_object(
      'purpose', r.purpose, 'exists', r.oid is not null, 'relation_kind', r.relkind,
      'table_owner', r.table_owner, 'private_user_data', r.private_data,
      'expects_user_id', r.expects_user_id, 'has_user_id', case when r.oid is null then null else r.has_user_id end,
      'rls_enabled', r.relrowsecurity, 'force_rls', r.relforcerowsecurity,
      'policy_count', (select count(*) from pg_policies p where p.schemaname='public' and p.tablename=r.table_name),
      'policies', coalesce((select jsonb_agg(jsonb_build_object('name',p.policyname,'command',p.cmd,'permissive',p.permissive,'roles',p.roles,'using',p.qual,'with_check',p.with_check) order by p.policyname)
        from pg_policies p where p.schemaname='public' and p.tablename=r.table_name), '[]'::jsonb),
      'effective_privileges', case when r.oid is null then null else jsonb_build_object(
        'anon', jsonb_build_object(
          'select', case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'SELECT') else null end,
          'insert', case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'INSERT') else null end,
          'update', case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'UPDATE') else null end,
          'delete', case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'DELETE') else null end,
          'truncate', case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'TRUNCATE') else null end,
          'references', case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'REFERENCES') else null end,
          'trigger', case when exists(select 1 from pg_roles where rolname='anon') then has_table_privilege('anon',r.oid,'TRIGGER') else null end
        ),
        'authenticated', jsonb_build_object(
          'select', case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'SELECT') else null end,
          'insert', case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'INSERT') else null end,
          'update', case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'UPDATE') else null end,
          'delete', case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'DELETE') else null end,
          'truncate', case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'TRUNCATE') else null end,
          'references', case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'REFERENCES') else null end,
          'trigger', case when exists(select 1 from pg_roles where rolname='authenticated') then has_table_privilege('authenticated',r.oid,'TRIGGER') else null end
        )
      ) end,
      'public_direct_grants', coalesce((
        select jsonb_agg(jsonb_build_object('privilege',x.privilege_type,'grantable',x.is_grantable) order by x.privilege_type)
        from aclexplode(coalesce(r.relacl, acldefault(case when r.relkind='S' then 'S' else 'r' end, r.relowner))) x
        where x.grantee=0
      ),'[]'::jsonb),
      'important_columns', (select jsonb_object_agg(k.column_name, true order by k.column_name)
        from information_schema.columns k where k.table_schema='public' and k.table_name=r.table_name
          and k.column_name in ('user_id','week_start','operation_key','quantity_known','updated_at','created_at','changed_at','changed_by','before_snapshot','after_snapshot'))
    ) as details
  from relations r
), function_audit as (
  select
    'FUNCTION_AUDIT'::text as section,
    e.function_name || '(' || coalesce(pg_get_function_identity_arguments(p.oid), 'signature not found') || ')' as object_name,
    case
      when p.oid is null then 'MISSING_FUNCTION'
      when p.prosecdef and coalesce(array_to_string(p.proconfig,','),'') not ilike '%search_path=pg_catalog, public%' then 'REVIEW_SECURITY_DEFINER_SEARCH_PATH'
      when p.proname in ('audit_nutrition_food_quality_history_e58','nutrition_food_quality_history_snapshot','nutrition_recipes_validate_procedure','nutrition_recipes_validate_parent_owner')
        and has_function_privilege('authenticated',p.oid,'EXECUTE') then 'REVIEW_TRIGGER_FUNCTION_EXECUTE'
      else 'REVIEW_FUNCTION_PRIVILEGES'
    end as status,
    jsonb_build_object(
      'security_definer',p.prosecdef,'language',(select l.lanname from pg_language l where l.oid=p.prolang),
      'configuration',p.proconfig,
      'execute_anon',case when exists(select 1 from pg_roles where rolname='anon') then has_function_privilege('anon',p.oid,'EXECUTE') else null end,
      'execute_authenticated',case when exists(select 1 from pg_roles where rolname='authenticated') then has_function_privilege('authenticated',p.oid,'EXECUTE') else null end,
      'execute_service_role',case when exists(select 1 from pg_roles where rolname='service_role') then has_function_privilege('service_role',p.oid,'EXECUTE') else null end,
      'acl',coalesce((select jsonb_agg(jsonb_build_object('grantee',case when a.grantee=0 then 'PUBLIC' else gr.rolname end,'privilege',a.privilege_type,'grantable',a.is_grantable) order by a.grantee,a.privilege_type)
        from aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a left join pg_roles gr on gr.oid=a.grantee), '[]'::jsonb)
    ) as details
  from (values
    ('nutrition_prepare_recipe_and_consume_pantry_e52'),
    ('nutrition_record_recipe_preparation'),
    ('nutrition_pantry_record_movement'),
    ('nutrition_pantry_update_item_details'),
    ('nutrition_pantry_consume_planned_meal'),
    ('audit_nutrition_food_quality_history_e58'),
    ('nutrition_food_quality_history_snapshot'),
    ('nutrition_recipes_validate_procedure'),
    ('nutrition_recipes_validate_parent_owner')
  ) e(function_name)
  left join pg_namespace n on n.nspname='public'
  left join pg_proc p on p.pronamespace=n.oid and p.proname=e.function_name
), policy_detail as (
  select 'POLICY_DETAIL'::text as section, p.tablename||'.'||p.policyname as object_name,
    case when p.roles @> array['authenticated']::name[] and (coalesce(p.qual,'') ilike '%auth.uid%' or coalesce(p.with_check,'') ilike '%auth.uid%') then 'REVIEW_OWNER_FILTER' else 'REVIEW_POLICY_SCOPE' end as status,
    jsonb_build_object('command',p.cmd,'permissive',p.permissive,'roles',p.roles,'using',p.qual,'with_check',p.with_check) as details
  from pg_policies p where p.schemaname='public' and p.tablename in (select table_name from expected)
), grants_audit as (
  select 'ROLE_GRANT'::text as section,
    g.table_name||':'||g.grantee||':'||g.privilege_type as object_name,
    case when g.grantee in ('anon','PUBLIC') then 'REVIEW_PUBLIC_OR_ANON_GRANT' else 'REVIEW_GRANT' end as status,
    jsonb_build_object('grantee',g.grantee,'privilege',g.privilege_type,'grantable',g.is_grantable,'table_schema',g.table_schema) as details
  from information_schema.role_table_grants g
  where g.table_schema='public' and g.table_name in (select table_name from expected)
    and g.grantee in ('PUBLIC','anon','authenticated','service_role')
)
select section, object_name, status, details from table_audit
union all select section, object_name, status, details from function_audit
union all select section, object_name, status, details from policy_detail
union all select section, object_name, status, details from grants_audit
order by section, object_name;
