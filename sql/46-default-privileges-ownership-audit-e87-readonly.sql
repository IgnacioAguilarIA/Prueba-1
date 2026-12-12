-- AgendaFICH E87.2 — Diagnóstico de privilegios predeterminados.
-- SOLO LECTURA. No modifica roles, ACL, tablas, políticas ni datos.
--
-- Motivo:
-- SQL45 reportó DEFAULT_TABLE_PRIVILEGES = REVIEW_ANON_OR_PUBLIC_DEFAULTS.
-- Esta consulta separa los defaults por rol creador, destinatario y tipo
-- de objeto; también muestra si la sesión actual puede administrar los
-- defaults de postgres / supabase_admin.
--
-- No revocar defaults de supabase_admin sin confirmar que ese rol sea
-- administrado por el proyecto y que la sesión tenga autoridad explícita.

WITH creator_roles AS (
  SELECT r.oid, r.rolname, r.rolsuper
  FROM pg_roles r
  WHERE r.rolname IN ('postgres', 'supabase_admin')
),
session_info AS (
  SELECT current_user::text AS current_user_name,
         session_user::text AS session_user_name
),
creator_access AS (
  SELECT
    'CREATOR_ROLE_ACCESS'::text AS component,
    cr.rolname AS object_name,
    CASE
      WHEN si.current_user_name = cr.rolname
        OR pg_has_role(si.current_user_name, cr.oid, 'MEMBER')
        THEN 'MEMBER_OR_CURRENT_ROLE'
      ELSE 'NO_MEMBERSHIP_REPORTED'
    END AS status,
    jsonb_build_object(
      'current_user', si.current_user_name,
      'session_user', si.session_user_name,
      'creator_role', cr.rolname,
      'creator_is_superuser', cr.rolsuper,
      'current_user_is_member', (
        si.current_user_name = cr.rolname
        OR pg_has_role(si.current_user_name, cr.oid, 'MEMBER')
      )
    ) AS details
  FROM creator_roles cr
  CROSS JOIN session_info si
),
default_acl_rows AS (
  SELECT
    'DEFAULT_ACL_ENTRY'::text AS component,
    cr.rolname || ':' ||
      CASE d.defaclnamespace
        WHEN 0 THEN 'ALL_SCHEMAS'
        ELSE COALESCE(ns.nspname, 'UNKNOWN_SCHEMA')
      END || ':' ||
      CASE d.defaclobjtype
        WHEN 'r' THEN 'TABLES'
        WHEN 'S' THEN 'SEQUENCES'
        ELSE d.defaclobjtype::text
      END AS object_name,
    'REVIEW_ENTRY'::text AS status,
    jsonb_build_object(
      'creator', cr.rolname,
      'schema', CASE d.defaclnamespace
        WHEN 0 THEN 'ALL_SCHEMAS'
        ELSE COALESCE(ns.nspname, 'UNKNOWN_SCHEMA')
      END,
      'object_type', CASE d.defaclobjtype
        WHEN 'r' THEN 'TABLES'
        WHEN 'S' THEN 'SEQUENCES'
        ELSE d.defaclobjtype::text
      END,
      'grantee', CASE WHEN x.grantee = 0 THEN 'PUBLIC' ELSE COALESCE(gr.rolname, 'UNKNOWN_ROLE') END,
      'privilege', x.privilege_type,
      'grantable', x.is_grantable
    ) AS details
  FROM pg_default_acl d
  JOIN creator_roles cr ON cr.oid = d.defaclrole
  LEFT JOIN pg_namespace ns ON ns.oid = d.defaclnamespace
  CROSS JOIN LATERAL aclexplode(d.defaclacl) x
  LEFT JOIN pg_roles gr ON gr.oid = x.grantee
  WHERE (d.defaclnamespace = 0 OR ns.nspname = 'public')
    AND d.defaclobjtype IN ('r', 'S')
    AND (
      x.grantee = 0
      OR gr.rolname IN ('anon', 'authenticated', 'service_role')
    )
),
schema_access AS (
  SELECT
    'PUBLIC_SCHEMA_ACCESS'::text AS component,
    r.rolname::text AS object_name,
    'CURRENT_EFFECTIVE_SCHEMA_PRIVILEGES'::text AS status,
    jsonb_build_object(
      'usage', has_schema_privilege(r.oid, n.oid, 'USAGE'),
      'create', has_schema_privilege(r.oid, n.oid, 'CREATE')
    ) AS details
  FROM pg_roles r
  CROSS JOIN pg_namespace n
  WHERE n.nspname = 'public'
    AND r.rolname IN ('anon', 'authenticated', 'service_role')
)
SELECT component, object_name, status, details
FROM creator_access
UNION ALL
SELECT component, object_name, status, details
FROM default_acl_rows
UNION ALL
SELECT component, object_name, status, details
FROM schema_access
ORDER BY component, object_name;
