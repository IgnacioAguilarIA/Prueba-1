-- AgendaFICH E87.3 — Postcheck ACLs predeterminadas y tablas compartidas.
-- SOLO LECTURA. Ejecutar después de SQL47 y exportar el resultado completo.
-- El rol supabase_admin se informa, pero no se marca como corregible desde
-- una sesión postgres que no pertenece a ese rol.

WITH role_ids AS (
  SELECT
    (SELECT oid FROM pg_roles WHERE rolname='postgres') AS postgres_oid,
    (SELECT oid FROM pg_roles WHERE rolname='anon') AS anon_oid,
    (SELECT oid FROM pg_roles WHERE rolname='authenticated') AS authenticated_oid,
    (SELECT oid FROM pg_roles WHERE rolname='service_role') AS service_role_oid,
    (SELECT oid FROM pg_namespace WHERE nspname='public') AS public_oid
), creators AS (
  SELECT r.oid, r.rolname, r.rolsuper
  FROM pg_roles r
  WHERE r.rolname IN ('postgres','supabase_admin')
), acl_rows AS (
  SELECT cr.rolname AS creator,
         CASE d.defaclobjtype WHEN 'r' THEN 'TABLES' WHEN 'S' THEN 'SEQUENCES' END AS object_type,
         CASE WHEN x.grantee=0 THEN 'PUBLIC' ELSE gr.rolname END AS grantee,
         x.privilege_type AS privilege
  FROM pg_default_acl d
  JOIN creators cr ON cr.oid=d.defaclrole
  CROSS JOIN LATERAL aclexplode(d.defaclacl) x
  LEFT JOIN pg_roles gr ON gr.oid=x.grantee
  CROSS JOIN role_ids ids
  WHERE d.defaclobjtype IN ('r','S')
    AND (d.defaclnamespace=0 OR d.defaclnamespace=ids.public_oid)
), acl_summary AS (
  SELECT creator, object_type,
    COALESCE(array_agg(privilege ORDER BY privilege) FILTER (WHERE grantee='anon'), ARRAY[]::text[]) AS anon_privileges,
    COALESCE(array_agg(privilege ORDER BY privilege) FILTER (WHERE grantee='authenticated'), ARRAY[]::text[]) AS authenticated_privileges,
    COALESCE(array_agg(privilege ORDER BY privilege) FILTER (WHERE grantee='PUBLIC'), ARRAY[]::text[]) AS public_privileges,
    COALESCE(array_agg(privilege ORDER BY privilege) FILTER (WHERE grantee='service_role'), ARRAY[]::text[]) AS service_role_privileges
  FROM acl_rows
  GROUP BY creator, object_type
), expected AS (
  SELECT c.rolname AS creator, o.object_type, c.rolsuper
  FROM creators c
  CROSS JOIN (VALUES ('TABLES'::text),('SEQUENCES'::text)) o(object_type)
), default_checks AS (
  SELECT
    'DEFAULT_ACL'::text AS component,
    e.creator||':'||e.object_type AS object_name,
    CASE
      WHEN e.creator='supabase_admin' THEN 'REVIEW_MANAGED_ROLE_DEFAULTS_UNCHANGED'
      WHEN cardinality(COALESCE(s.anon_privileges,ARRAY[]::text[]))>0
        OR cardinality(COALESCE(s.public_privileges,ARRAY[]::text[]))>0
        THEN 'FAIL_ANON_OR_PUBLIC_DEFAULT_REMAINS'
      WHEN e.object_type='TABLES'
        AND NOT (COALESCE(s.authenticated_privileges,ARRAY[]::text[]) @> ARRAY['SELECT','INSERT','UPDATE','DELETE']::text[])
        THEN 'FAIL_AUTHENTICATED_CRUD_DEFAULT_MISSING'
      WHEN e.object_type='TABLES'
        AND COALESCE(s.authenticated_privileges,ARRAY[]::text[]) && ARRAY['TRUNCATE','REFERENCES','TRIGGER','MAINTAIN']::text[]
        THEN 'FAIL_AUTHENTICATED_SPECIAL_DEFAULT_REMAINS'
      WHEN e.object_type='SEQUENCES'
        AND NOT (COALESCE(s.authenticated_privileges,ARRAY[]::text[]) @> ARRAY['SELECT','UPDATE','USAGE']::text[])
        THEN 'FAIL_AUTHENTICATED_SEQUENCE_DEFAULT_MISSING'
      ELSE 'PASS'
    END AS status,
    jsonb_build_object(
      'creator',e.creator,'creator_is_superuser',e.rolsuper,
      'anon_privileges',COALESCE(s.anon_privileges,ARRAY[]::text[]),
      'authenticated_privileges',COALESCE(s.authenticated_privileges,ARRAY[]::text[]),
      'public_privileges',COALESCE(s.public_privileges,ARRAY[]::text[]),
      'service_role_privileges',COALESCE(s.service_role_privileges,ARRAY[]::text[]),
      'note',CASE WHEN e.creator='supabase_admin'
        THEN 'Managed role intentionally left unchanged; do not create AgendaFICH application tables as this role.'
        ELSE 'Defaults apply to future objects created by this role in public.' END
    ) AS details
  FROM expected e
  LEFT JOIN acl_summary s USING (creator,object_type)
), global_checks AS (
  SELECT
    'GLOBAL_DEFAULT_ACL'::text AS component,
    'postgres:TABLES_AND_SEQUENCES'::text AS object_name,
    CASE WHEN EXISTS (
      SELECT 1 FROM pg_default_acl d
      CROSS JOIN LATERAL aclexplode(d.defaclacl) x
      CROSS JOIN role_ids ids
      WHERE d.defaclrole=ids.postgres_oid AND d.defaclnamespace=0
        AND d.defaclobjtype IN ('r','S')
        AND x.grantee IN (0,ids.anon_oid,ids.authenticated_oid)
    ) THEN 'FAIL_GLOBAL_ROLE_DEFAULT_REMAINS' ELSE 'PASS' END AS status,
    jsonb_build_object('scope','Global defaults for postgres','schema_specific_revocation_cannot_remove_global_grants',true,'checked_grantees',ARRAY['PUBLIC','anon','authenticated']) AS details
), shared_tables AS (
  SELECT t.table_name, c.oid, c.relrowsecurity,
    EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=c.oid AND a.attname='user_id' AND a.attnum>0 AND NOT a.attisdropped) AS has_user_id,
    EXISTS (SELECT 1 FROM pg_policies p WHERE p.schemaname='public' AND p.tablename=t.table_name
      AND 'authenticated'=ANY(p.roles)
      AND (COALESCE(p.qual,'')||' '||COALESCE(p.with_check,'')) ILIKE '%auth.uid%'
      AND (COALESCE(p.qual,'')||' '||COALESCE(p.with_check,'')) ILIKE '%user_id%') AS has_owner_policy
  FROM (VALUES ('tasks'),('personal_dates'),('workout_exercises'),('workout_logs')) t(table_name)
  LEFT JOIN pg_namespace n ON n.nspname='public'
  LEFT JOIN pg_class c ON c.relnamespace=n.oid AND c.relname=t.table_name
), shared_checks AS (
  SELECT
    'SHARED_TABLE'::text AS component,
    table_name AS object_name,
    CASE
      WHEN oid IS NULL THEN 'FAIL_MISSING_TABLE'
      WHEN NOT COALESCE(relrowsecurity,false) OR NOT has_user_id OR NOT has_owner_policy THEN 'FAIL_RLS_OR_OWNER_POLICY'
      WHEN has_table_privilege('anon',oid,'SELECT') OR has_table_privilege('anon',oid,'INSERT')
        OR has_table_privilege('anon',oid,'UPDATE') OR has_table_privilege('anon',oid,'DELETE')
        OR has_table_privilege('anon',oid,'TRUNCATE') OR has_table_privilege('anon',oid,'REFERENCES')
        OR has_table_privilege('anon',oid,'TRIGGER') OR has_table_privilege('anon',oid,'MAINTAIN')
        THEN 'FAIL_ANON_PRIVILEGE_REMAINS'
      WHEN NOT has_table_privilege('authenticated',oid,'SELECT')
        OR NOT has_table_privilege('authenticated',oid,'INSERT')
        OR NOT has_table_privilege('authenticated',oid,'UPDATE')
        OR NOT has_table_privilege('authenticated',oid,'DELETE') THEN 'FAIL_AUTHENTICATED_CRUD_MISSING'
      WHEN has_table_privilege('authenticated',oid,'TRUNCATE')
        OR has_table_privilege('authenticated',oid,'REFERENCES')
        OR has_table_privilege('authenticated',oid,'TRIGGER')
        OR has_table_privilege('authenticated',oid,'MAINTAIN') THEN 'FAIL_AUTHENTICATED_SPECIAL_PRIVILEGE_REMAINS'
      ELSE 'PASS'
    END AS status,
    jsonb_build_object(
      'rls_enabled',relrowsecurity,'has_user_id',has_user_id,'has_owner_policy',has_owner_policy,
      'anon',CASE WHEN oid IS NULL THEN NULL ELSE jsonb_build_object(
        'select',has_table_privilege('anon',oid,'SELECT'),'insert',has_table_privilege('anon',oid,'INSERT'),
        'update',has_table_privilege('anon',oid,'UPDATE'),'delete',has_table_privilege('anon',oid,'DELETE'),
        'truncate',has_table_privilege('anon',oid,'TRUNCATE'),'references',has_table_privilege('anon',oid,'REFERENCES'),
        'trigger',has_table_privilege('anon',oid,'TRIGGER'),'maintain',has_table_privilege('anon',oid,'MAINTAIN')) END,
      'authenticated',CASE WHEN oid IS NULL THEN NULL ELSE jsonb_build_object(
        'select',has_table_privilege('authenticated',oid,'SELECT'),'insert',has_table_privilege('authenticated',oid,'INSERT'),
        'update',has_table_privilege('authenticated',oid,'UPDATE'),'delete',has_table_privilege('authenticated',oid,'DELETE'),
        'truncate',has_table_privilege('authenticated',oid,'TRUNCATE'),'references',has_table_privilege('authenticated',oid,'REFERENCES'),
        'trigger',has_table_privilege('authenticated',oid,'TRIGGER'),'maintain',has_table_privilege('authenticated',oid,'MAINTAIN')) END
    ) AS details
  FROM shared_tables
), schema_checks AS (
  SELECT
    'PUBLIC_SCHEMA_ACCESS'::text AS component,
    r.rolname::text AS object_name,
    CASE WHEN has_schema_privilege(r.oid,n.oid,'CREATE') THEN 'REVIEW_SCHEMA_CREATE_GRANTED' ELSE 'PASS' END AS status,
    jsonb_build_object('usage',has_schema_privilege(r.oid,n.oid,'USAGE'),'create',has_schema_privilege(r.oid,n.oid,'CREATE')) AS details
  FROM pg_roles r CROSS JOIN pg_namespace n
  WHERE n.nspname='public' AND r.rolname IN ('anon','authenticated','service_role')
)
SELECT component,object_name,status,details FROM default_checks
UNION ALL SELECT component,object_name,status,details FROM global_checks
UNION ALL SELECT component,object_name,status,details FROM shared_checks
UNION ALL SELECT component,object_name,status,details FROM schema_checks
ORDER BY component,object_name;
