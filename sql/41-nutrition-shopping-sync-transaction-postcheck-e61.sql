-- AgendaFICH E61 — postcheck de la sincronización transaccional de compras.
-- SOLO LECTURA. Ejecutar después de sql/40-nutrition-shopping-sync-transaction-e61.sql.
-- Esperado: los nueve componentes PASS.

with ledger as (
  select c.oid,c.relrowsecurity,c.relkind,c.relacl,c.relowner
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relname='nutrition_shopping_sync_operations_e61'
), rpc as (
  select p.oid,p.prosecdef,p.proconfig,p.proacl,p.proowner
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.proname='nutrition_apply_weekly_shopping_sync_e61'
    and p.pronargs=5
    and p.proargtypes[0]='date'::regtype::oid
    and p.proargtypes[1]='text'::regtype::oid
    and p.proargtypes[2]='jsonb'::regtype::oid
    and p.proargtypes[3]='jsonb'::regtype::oid
    and p.proargtypes[4]='boolean'::regtype::oid
), checks as (
  select 'LEDGER_TABLE_EXISTS'::text component,
    case when exists(select 1 from ledger) then 'PASS' else 'FAIL' end status,
    jsonb_build_object('exists',exists(select 1 from ledger)) details
  union all
  select 'LEDGER_RLS_ENABLED',case when coalesce((select relrowsecurity from ledger),false) then 'PASS' else 'FAIL' end,
    jsonb_build_object('rls_enabled',(select relrowsecurity from ledger))
  union all
  select 'LEDGER_NO_CLIENT_TABLE_PRIVILEGES',case when exists(select 1 from ledger)
    and not has_table_privilege('authenticated',(select oid from ledger),'SELECT')
    and not has_table_privilege('authenticated',(select oid from ledger),'INSERT')
    and not has_table_privilege('authenticated',(select oid from ledger),'UPDATE')
    and not has_table_privilege('authenticated',(select oid from ledger),'DELETE')
    and not has_table_privilege('authenticated',(select oid from ledger),'TRUNCATE')
    and not has_table_privilege('authenticated',(select oid from ledger),'REFERENCES')
    and not has_table_privilege('authenticated',(select oid from ledger),'TRIGGER')
    and (not exists(select 1 from pg_roles where rolname='anon') or (
      not has_table_privilege('anon',(select oid from ledger),'SELECT')
      and not has_table_privilege('anon',(select oid from ledger),'INSERT')
      and not has_table_privilege('anon',(select oid from ledger),'UPDATE')
      and not has_table_privilege('anon',(select oid from ledger),'DELETE')
      and not has_table_privilege('anon',(select oid from ledger),'TRUNCATE')
      and not has_table_privilege('anon',(select oid from ledger),'REFERENCES')
      and not has_table_privilege('anon',(select oid from ledger),'TRIGGER')))
    and (not exists(select 1 from pg_roles where rolname='service_role') or (
      not has_table_privilege('service_role',(select oid from ledger),'SELECT')
      and not has_table_privilege('service_role',(select oid from ledger),'INSERT')
      and not has_table_privilege('service_role',(select oid from ledger),'UPDATE')
      and not has_table_privilege('service_role',(select oid from ledger),'DELETE')
      and not has_table_privilege('service_role',(select oid from ledger),'TRUNCATE')
      and not has_table_privilege('service_role',(select oid from ledger),'REFERENCES')
      and not has_table_privilege('service_role',(select oid from ledger),'TRIGGER')))
    then 'PASS' else 'FAIL' end,
    jsonb_build_object('authenticated_select',case when exists(select 1 from pg_roles where rolname='authenticated') and exists(select 1 from ledger) then has_table_privilege('authenticated',(select oid from ledger),'SELECT') else null end,
      'authenticated_insert',case when exists(select 1 from pg_roles where rolname='authenticated') and exists(select 1 from ledger) then has_table_privilege('authenticated',(select oid from ledger),'INSERT') else null end,
      'authenticated_update',case when exists(select 1 from pg_roles where rolname='authenticated') and exists(select 1 from ledger) then has_table_privilege('authenticated',(select oid from ledger),'UPDATE') else null end,
      'authenticated_delete',case when exists(select 1 from pg_roles where rolname='authenticated') and exists(select 1 from ledger) then has_table_privilege('authenticated',(select oid from ledger),'DELETE') else null end,
      'authenticated_truncate',case when exists(select 1 from pg_roles where rolname='authenticated') and exists(select 1 from ledger) then has_table_privilege('authenticated',(select oid from ledger),'TRUNCATE') else null end,
      'authenticated_references',case when exists(select 1 from pg_roles where rolname='authenticated') and exists(select 1 from ledger) then has_table_privilege('authenticated',(select oid from ledger),'REFERENCES') else null end,
      'authenticated_trigger',case when exists(select 1 from pg_roles where rolname='authenticated') and exists(select 1 from ledger) then has_table_privilege('authenticated',(select oid from ledger),'TRIGGER') else null end,
      'anon_select',case when exists(select 1 from pg_roles where rolname='anon') and exists(select 1 from ledger) then has_table_privilege('anon',(select oid from ledger),'SELECT') else null end,
      'anon_insert',case when exists(select 1 from pg_roles where rolname='anon') and exists(select 1 from ledger) then has_table_privilege('anon',(select oid from ledger),'INSERT') else null end,
      'anon_update',case when exists(select 1 from pg_roles where rolname='anon') and exists(select 1 from ledger) then has_table_privilege('anon',(select oid from ledger),'UPDATE') else null end,
      'anon_delete',case when exists(select 1 from pg_roles where rolname='anon') and exists(select 1 from ledger) then has_table_privilege('anon',(select oid from ledger),'DELETE') else null end,
      'anon_truncate',case when exists(select 1 from pg_roles where rolname='anon') and exists(select 1 from ledger) then has_table_privilege('anon',(select oid from ledger),'TRUNCATE') else null end,
      'anon_references',case when exists(select 1 from pg_roles where rolname='anon') and exists(select 1 from ledger) then has_table_privilege('anon',(select oid from ledger),'REFERENCES') else null end,
      'anon_trigger',case when exists(select 1 from pg_roles where rolname='anon') and exists(select 1 from ledger) then has_table_privilege('anon',(select oid from ledger),'TRIGGER') else null end,
      'service_role_select',case when exists(select 1 from pg_roles where rolname='service_role') and exists(select 1 from ledger) then has_table_privilege('service_role',(select oid from ledger),'SELECT') else null end,
      'service_role_insert',case when exists(select 1 from pg_roles where rolname='service_role') and exists(select 1 from ledger) then has_table_privilege('service_role',(select oid from ledger),'INSERT') else null end,
      'service_role_update',case when exists(select 1 from pg_roles where rolname='service_role') and exists(select 1 from ledger) then has_table_privilege('service_role',(select oid from ledger),'UPDATE') else null end,
      'service_role_delete',case when exists(select 1 from pg_roles where rolname='service_role') and exists(select 1 from ledger) then has_table_privilege('service_role',(select oid from ledger),'DELETE') else null end,
      'service_role_truncate',case when exists(select 1 from pg_roles where rolname='service_role') and exists(select 1 from ledger) then has_table_privilege('service_role',(select oid from ledger),'TRUNCATE') else null end,
      'service_role_references',case when exists(select 1 from pg_roles where rolname='service_role') and exists(select 1 from ledger) then has_table_privilege('service_role',(select oid from ledger),'REFERENCES') else null end,
      'service_role_trigger',case when exists(select 1 from pg_roles where rolname='service_role') and exists(select 1 from ledger) then has_table_privilege('service_role',(select oid from ledger),'TRIGGER') else null end)
  union all
  select 'LEDGER_IDEMPOTENCY_UNIQUE',case when exists(select 1 from pg_constraint where conrelid=(select oid from ledger) and contype='u' and conname='nutrition_shopping_sync_operations_user_key_e61') then 'PASS' else 'FAIL' end,
    jsonb_build_object('constraint', (select conname from pg_constraint where conrelid=(select oid from ledger) and conname='nutrition_shopping_sync_operations_user_key_e61'))
  union all
  select 'RPC_EXISTS_SECURITY_DEFINER_SAFE_PATH',case when exists(select 1 from rpc where prosecdef and coalesce(array_to_string(proconfig,','),'') ilike '%search_path=pg_catalog, public%') then 'PASS' else 'FAIL' end,
    jsonb_build_object('exists',exists(select 1 from rpc),'security_definer',(select prosecdef from rpc),'configuration',(select proconfig from rpc))
  union all
  select 'RPC_AUTHENTICATED_EXECUTE_ONLY',case when exists(select 1 from rpc)
    and has_function_privilege('authenticated',(select oid from rpc),'EXECUTE')
    and (not exists(select 1 from pg_roles where rolname='anon') or not has_function_privilege('anon',(select oid from rpc),'EXECUTE'))
    and (not exists(select 1 from pg_roles where rolname='service_role') or not has_function_privilege('service_role',(select oid from rpc),'EXECUTE'))
    and not exists(select 1 from aclexplode(coalesce((select proacl from rpc),acldefault('f',(select proowner from rpc)))) a where a.grantee=0 and a.privilege_type='EXECUTE')
    then 'PASS' else 'FAIL' end,
    jsonb_build_object('execute_authenticated',case when exists(select 1 from pg_roles where rolname='authenticated') and exists(select 1 from rpc) then has_function_privilege('authenticated',(select oid from rpc),'EXECUTE') else null end,
      'execute_anon',case when exists(select 1 from pg_roles where rolname='anon') and exists(select 1 from rpc) then has_function_privilege('anon',(select oid from rpc),'EXECUTE') else null end,
      'execute_service_role',case when exists(select 1 from pg_roles where rolname='service_role') and exists(select 1 from rpc) then has_function_privilege('service_role',(select oid from rpc),'EXECUTE') else null end,
      'public_execute',exists(select 1 from aclexplode(coalesce((select proacl from rpc),acldefault('f',(select proowner from rpc)))) a where a.grantee=0 and a.privilege_type='EXECUTE'))
  union all
  select 'SHOPPING_TABLE_UNIQUE_USER_WEEK_ITEM_KEY',case when exists(select 1 from pg_constraint c join pg_class t on t.oid=c.conrelid join pg_namespace n on n.oid=t.relnamespace
    where n.nspname='public' and t.relname='nutrition_shopping_items' and c.conname='nutrition_shopping_items_user_week_key' and c.contype='u') then 'PASS' else 'FAIL' end,
    jsonb_build_object('constraint_exists',exists(select 1 from pg_constraint c join pg_class t on t.oid=c.conrelid join pg_namespace n on n.oid=t.relnamespace where n.nspname='public' and t.relname='nutrition_shopping_items' and c.conname='nutrition_shopping_items_user_week_key'))
  union all
  select 'SHOPPING_TABLE_RLS_ENABLED',case when exists(select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname='nutrition_shopping_items' and c.relrowsecurity) then 'PASS' else 'FAIL' end,
    jsonb_build_object('rls_enabled',(select c.relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname='nutrition_shopping_items'))
  union all
  select 'RPC_SERIALIZES_ACCOUNT_WEEK',case when exists(select 1 from rpc r where pg_get_functiondef(r.oid) ilike '%pg_advisory_xact_lock%') then 'PASS' else 'FAIL' end,
    jsonb_build_object('advisory_transaction_lock',exists(select 1 from rpc r where pg_get_functiondef(r.oid) ilike '%pg_advisory_xact_lock%'))
)
select component,status,details from checks order by component;
