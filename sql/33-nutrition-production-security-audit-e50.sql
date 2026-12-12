-- AgendaFICH E50 — auditoría de metadatos de seguridad en producción.
-- SOLO LECTURA: no crea/actualiza tablas, políticas, permisos ni registros.
-- Ejecutar en Supabase SQL Editor y exportar el resultado CSV para revisar E50.
-- Esta consulta revisa metadatos; no sustituye las pruebas prácticas con dos cuentas.

WITH expected(table_name, private_user_data, expects_user_id, purpose) AS (
  VALUES
    ('nutrition_meals', true, true, 'Comidas y registros diarios'),
    ('nutrition_meal_items', true, true, 'Ingredientes de comidas'),
    ('nutrition_consumption_history', true, true, 'Historial de consumo'),
    ('user_foods', true, true, 'Alimentos personalizados'),
    ('nutrition_preferences', true, true, 'Preferencias y plantillas de usuario'),
    ('nutrition_recipes', true, true, 'Recetas privadas'),
    ('nutrition_recipe_preparation_history', true, true, 'Historial de preparación de recetas'),
    ('nutrition_weekly_plan_items', true, true, 'Plan semanal fechado'),
    ('nutrition_shopping_items', true, true, 'Lista de compras por usuario y semana'),
    ('nutrition_pantry_items', true, true, 'Lotes de despensa'),
    ('nutrition_pantry_movements', true, true, 'Movimientos de despensa'),
    ('nutrition_pantry_consumption_runs', true, true, 'Idempotencia de consumo de inventario'),
    ('nutrition_meal_shortcuts', true, true, 'Comidas habituales'),
    ('food_catalog', false, false, 'Catálogo compartido de alimentos')
), relations AS (
  SELECT e.*, c.oid, c.relkind, c.relrowsecurity, c.relforcerowsecurity,
         c.relacl, c.relowner,
         owner_role.rolname AS table_owner,
         EXISTS (
           SELECT 1 FROM pg_attribute a
           WHERE a.attrelid = c.oid AND a.attname = 'user_id'
             AND a.attnum > 0 AND NOT a.attisdropped
         ) AS has_user_id_column
  FROM expected e
  LEFT JOIN pg_namespace n ON n.nspname = 'public'
  LEFT JOIN pg_class c ON c.relnamespace = n.oid AND c.relname = e.table_name
                       AND c.relkind IN ('r','p','v','m','f')
  LEFT JOIN pg_roles owner_role ON owner_role.oid = c.relowner
), table_audit AS (
  SELECT
    'TABLE_AUDIT'::text AS section,
    r.table_name AS object_name,
    CASE
      WHEN r.oid IS NULL THEN 'MISSING_TABLE'
      WHEN r.private_user_data AND NOT r.relrowsecurity THEN 'FAIL_RLS_DISABLED'
      WHEN r.expects_user_id AND NOT r.has_user_id_column THEN 'REVIEW_MISSING_USER_ID'
      WHEN r.private_user_data AND NOT EXISTS (
        SELECT 1 FROM pg_policies p
        WHERE p.schemaname = 'public' AND p.tablename = r.table_name
          AND p.roles @> ARRAY['authenticated']::name[]
          AND (
            (COALESCE(p.qual,'') ILIKE '%auth.uid%' AND COALESCE(p.qual,'') ILIKE '%user_id%')
            OR (COALESCE(p.with_check,'') ILIKE '%auth.uid%' AND COALESCE(p.with_check,'') ILIKE '%user_id%')
          )
      ) THEN 'REVIEW_OWNER_SCOPE_POLICY'
      ELSE 'REVIEW_POLICY_DETAILS'
    END AS status,
    jsonb_build_object(
      'purpose', r.purpose,
      'exists', r.oid IS NOT NULL,
      'relation_kind', r.relkind,
      'table_owner', r.table_owner,
      'private_user_data', r.private_user_data,
      'expects_user_id_column', r.expects_user_id,
      'has_user_id_column', CASE WHEN r.oid IS NULL THEN NULL ELSE r.has_user_id_column END,
      'rls_enabled', r.relrowsecurity,
      'force_rls', r.relforcerowsecurity,
      'policy_count', (SELECT COUNT(*) FROM pg_policies p WHERE p.schemaname='public' AND p.tablename=r.table_name),
      'policies', COALESCE((
        SELECT jsonb_agg(jsonb_build_object(
          'policy', p.policyname, 'command', p.cmd, 'permissive', p.permissive,
          'roles', p.roles, 'using', p.qual, 'with_check', p.with_check
        ) ORDER BY p.policyname)
        FROM pg_policies p WHERE p.schemaname='public' AND p.tablename=r.table_name
      ), '[]'::jsonb),
      'effective_privileges', CASE WHEN r.oid IS NULL THEN NULL ELSE jsonb_build_object(
        'anon', jsonb_build_object(
          'select', CASE WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN has_table_privilege('anon',r.oid,'SELECT') ELSE NULL END,
          'insert', CASE WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN has_table_privilege('anon',r.oid,'INSERT') ELSE NULL END,
          'update', CASE WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN has_table_privilege('anon',r.oid,'UPDATE') ELSE NULL END,
          'delete', CASE WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname='anon') THEN has_table_privilege('anon',r.oid,'DELETE') ELSE NULL END
        ),
        'authenticated', jsonb_build_object(
          'select', CASE WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN has_table_privilege('authenticated',r.oid,'SELECT') ELSE NULL END,
          'insert', CASE WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN has_table_privilege('authenticated',r.oid,'INSERT') ELSE NULL END,
          'update', CASE WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN has_table_privilege('authenticated',r.oid,'UPDATE') ELSE NULL END,
          'delete', CASE WHEN EXISTS (SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN has_table_privilege('authenticated',r.oid,'DELETE') ELSE NULL END
        ),
        'service_role_exists', EXISTS (SELECT 1 FROM pg_roles WHERE rolname='service_role')
      ) END,
      'public_direct_grants', COALESCE((
        SELECT jsonb_agg(jsonb_build_object('privilege',acl.privilege_type,'grantable',acl.is_grantable) ORDER BY acl.privilege_type)
        FROM aclexplode(
          CASE
            WHEN r.relowner IS NULL THEN NULL::aclitem[]
            ELSE COALESCE(r.relacl, acldefault('r', r.relowner))
          END
        ) AS acl
        WHERE acl.grantee=0
      ), '[]'::jsonb)
    ) AS details
  FROM relations r
), policy_audit AS (
  SELECT 'POLICY_DETAIL'::text AS section,
         p.tablename || '.' || p.policyname AS object_name,
         CASE WHEN p.roles @> ARRAY['authenticated']::name[]
                   AND (COALESCE(p.qual,'') ILIKE '%auth.uid%' OR COALESCE(p.with_check,'') ILIKE '%auth.uid%')
              THEN 'REVIEW_OWNER_FILTER'
              ELSE 'REVIEW_POLICY_SCOPE' END AS status,
         jsonb_build_object('command',p.cmd,'permissive',p.permissive,'roles',p.roles,'using',p.qual,'with_check',p.with_check) AS details
  FROM pg_policies p
  WHERE p.schemaname='public' AND p.tablename IN (SELECT table_name FROM expected)
), role_grants AS (
  SELECT 'ROLE_GRANT'::text AS section,
         g.table_name || ':' || g.grantee || ':' || g.privilege_type AS object_name,
         CASE WHEN g.grantee='anon' OR g.grantee='PUBLIC' THEN 'REVIEW_PUBLIC_OR_ANON_GRANT' ELSE 'REVIEW_GRANT' END AS status,
         jsonb_build_object('grantee',g.grantee,'privilege',g.privilege_type,'grantable',g.is_grantable,'table_schema',g.table_schema) AS details
  FROM information_schema.role_table_grants g
  WHERE g.table_schema='public'
    AND g.table_name IN (SELECT table_name FROM expected)
    AND g.grantee IN ('PUBLIC','anon','authenticated','service_role')
)
SELECT section, object_name, status, details FROM table_audit
UNION ALL
SELECT section, object_name, status, details FROM policy_audit
UNION ALL
SELECT section, object_name, status, details FROM role_grants
ORDER BY section, object_name;
