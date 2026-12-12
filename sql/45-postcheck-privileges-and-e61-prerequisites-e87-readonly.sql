-- AgendaFICH E87.1 — Postcheck de permisos y precondiciones E61.
-- SOLO LECTURA. Exportar el resultado como CSV.

with target(table_name) as (
  values ('tasks'),('personal_dates'),('workout_exercises'),('workout_logs')
), rels as (
  select t.table_name, c.oid, c.relrowsecurity,
         exists(select 1 from pg_attribute a where a.attrelid=c.oid and a.attname='user_id' and a.attnum>0 and not a.attisdropped) as has_user_id,
         exists(
           select 1 from pg_policies p
           where p.schemaname='public' and p.tablename=t.table_name
             and 'authenticated'=any(p.roles)
             and (coalesce(p.qual,'')||' '||coalesce(p.with_check,'')) ilike '%auth.uid%'
             and (coalesce(p.qual,'')||' '||coalesce(p.with_check,'')) ilike '%user_id%'
         ) as has_owner_policy
  from target t
  left join pg_namespace n on n.nspname='public'
  left join pg_class c on c.relnamespace=n.oid and c.relname=t.table_name
), permission_checks as (
  select
    'SHARED_TABLE_PRIVILEGES'::text as component,
    table_name as object_name,
    case
      when oid is null then 'FAIL_MISSING_TABLE'
      when not coalesce(relrowsecurity,false) or not has_user_id or not has_owner_policy then 'FAIL_RLS_OR_OWNER_GUARD'
      when has_table_privilege('anon',oid,'SELECT')
        or has_table_privilege('anon',oid,'INSERT')
        or has_table_privilege('anon',oid,'UPDATE')
        or has_table_privilege('anon',oid,'DELETE')
        or has_table_privilege('anon',oid,'TRUNCATE')
        or has_table_privilege('anon',oid,'REFERENCES')
        or has_table_privilege('anon',oid,'TRIGGER') then 'FAIL_ANON_PRIVILEGE_REMAINS'
      when not has_table_privilege('authenticated',oid,'SELECT')
        or not has_table_privilege('authenticated',oid,'INSERT')
        or not has_table_privilege('authenticated',oid,'UPDATE')
        or not has_table_privilege('authenticated',oid,'DELETE') then 'FAIL_AUTHENTICATED_CRUD_MISSING'
      when has_table_privilege('authenticated',oid,'TRUNCATE')
        or has_table_privilege('authenticated',oid,'REFERENCES')
        or has_table_privilege('authenticated',oid,'TRIGGER') then 'FAIL_AUTHENTICATED_SPECIAL_PRIVILEGE_REMAINS'
      else 'PASS'
    end as status,
    jsonb_build_object(
      'rls_enabled',relrowsecurity,'has_user_id',has_user_id,'has_owner_policy',has_owner_policy,
      'anon',case when oid is null then null else jsonb_build_object(
        'select',has_table_privilege('anon',oid,'SELECT'),
        'insert',has_table_privilege('anon',oid,'INSERT'),
        'update',has_table_privilege('anon',oid,'UPDATE'),
        'delete',has_table_privilege('anon',oid,'DELETE'),
        'truncate',has_table_privilege('anon',oid,'TRUNCATE'),
        'references',has_table_privilege('anon',oid,'REFERENCES'),
        'trigger',has_table_privilege('anon',oid,'TRIGGER')) end,
      'authenticated',case when oid is null then null else jsonb_build_object(
        'select',has_table_privilege('authenticated',oid,'SELECT'),
        'insert',has_table_privilege('authenticated',oid,'INSERT'),
        'update',has_table_privilege('authenticated',oid,'UPDATE'),
        'delete',has_table_privilege('authenticated',oid,'DELETE'),
        'truncate',has_table_privilege('authenticated',oid,'TRUNCATE'),
        'references',has_table_privilege('authenticated',oid,'REFERENCES'),
        'trigger',has_table_privilege('authenticated',oid,'TRIGGER')) end
    ) as details
  from rels
), e61_checks as (
  select
    'E61_PREREQUISITE'::text as component,
    'nutrition_shopping_items'::text as object_name,
    case when to_regclass('public.nutrition_shopping_items') is not null
      and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_shopping_items' and column_name='quantity_known')
      and to_regclass('public.nutrition_weekly_plan_items') is not null
      then 'PASS_READY_FOR_SQL40' else 'FAIL_RUN_OR_REPAIR_SQL17_SQL19_FIRST' end as status,
    jsonb_build_object(
      'shopping_table_exists',to_regclass('public.nutrition_shopping_items') is not null,
      'quantity_known_exists',exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_shopping_items' and column_name='quantity_known'),
      'weekly_plan_table_exists',to_regclass('public.nutrition_weekly_plan_items') is not null
    ) as details
), e61_install as (
  select
    'E61_INSTALLATION'::text as component,
    'shopping_sync_ledger_and_rpc'::text as object_name,
    case when to_regclass('public.nutrition_shopping_sync_operations_e61') is not null
      and exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='nutrition_apply_weekly_shopping_sync_e61')
      then 'PRESENT_RUN_SQL41_POSTCHECK' else 'NOT_INSTALLED_SQL40_REQUIRED' end as status,
    jsonb_build_object(
      'ledger_exists',to_regclass('public.nutrition_shopping_sync_operations_e61') is not null,
      'rpc_exists',exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname='nutrition_apply_weekly_shopping_sync_e61')
    ) as details
), default_acl as (
  select
    'DEFAULT_TABLE_PRIVILEGES'::text as component,
    'public_schema'::text as object_name,
    case when count(*) filter (where (a.grantee=0 or gr.rolname='anon') and a.privilege_type in ('SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER')) > 0
      then 'REVIEW_ANON_OR_PUBLIC_DEFAULTS'
      when count(*) filter (where gr.rolname='authenticated' and a.privilege_type in ('TRUNCATE','REFERENCES','TRIGGER')) > 0
      then 'REVIEW_AUTHENTICATED_SPECIAL_DEFAULTS'
      else 'NO_EXCESS_DEFAULTS_FOUND' end as status,
    jsonb_build_object('entries',coalesce(jsonb_agg(jsonb_build_object(
      'creator',creator.rolname,
      'schema',coalesce(ns.nspname,'ALL_SCHEMAS'),
      'grantee',case when a.grantee=0 then 'PUBLIC' else gr.rolname end,
      'privilege',a.privilege_type,
      'grantable',a.is_grantable
    ) order by creator.rolname,ns.nspname,gr.rolname,a.privilege_type) filter (where a.grantee=0 or gr.rolname in ('anon','authenticated')), '[]'::jsonb)) as details
  from pg_default_acl d
  join pg_roles creator on creator.oid=d.defaclrole
  left join pg_namespace ns on ns.oid=d.defaclnamespace
  cross join lateral aclexplode(d.defaclacl) a
  left join pg_roles gr on gr.oid=a.grantee
  where d.defaclobjtype='r'
    and (d.defaclnamespace=0 or ns.nspname='public')
)
select component,object_name,status,details from permission_checks
union all select component,object_name,status,details from e61_checks
union all select component,object_name,status,details from e61_install
union all select component,object_name,status,details from default_acl
order by component,object_name;
