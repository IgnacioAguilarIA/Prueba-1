-- AgendaFICH E52 — postcheck de preparación de recetas y permisos.
-- SOLO LECTURA. Ejecutar después de sql/34 y sql/35. No cambia objetos ni datos.

WITH shortcut AS (
  SELECT c.oid, c.relacl, c.relowner
  FROM pg_class c
  JOIN pg_namespace n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public' AND c.relname = 'nutrition_meal_shortcuts'
), rpc AS (
  SELECT p.oid, p.prosecdef, p.proconfig, p.proacl, p.proowner
  FROM pg_proc p
  JOIN pg_namespace n ON n.oid = p.pronamespace
  WHERE n.nspname = 'public'
    AND p.proname = 'nutrition_prepare_recipe_and_consume_pantry_e52'
    AND p.pronargs = 6
), checks AS (
  SELECT
    'MEAL_SHORTCUT_GRANTS'::text AS component,
    CASE
      WHEN s.oid IS NULL THEN 'MISSING_TABLE'
      WHEN has_table_privilege('authenticated', s.oid, 'SELECT')
       AND has_table_privilege('authenticated', s.oid, 'INSERT')
       AND has_table_privilege('authenticated', s.oid, 'DELETE')
       AND NOT has_table_privilege('authenticated', s.oid, 'UPDATE')
       AND NOT has_table_privilege('authenticated', s.oid, 'TRUNCATE')
       AND NOT has_table_privilege('authenticated', s.oid, 'REFERENCES')
       AND NOT has_table_privilege('authenticated', s.oid, 'TRIGGER')
       AND NOT EXISTS (
         SELECT 1 FROM aclexplode(COALESCE(s.relacl, acldefault('r', s.relowner))) a
         WHERE a.grantee = 0
       ) THEN 'PASS'
      ELSE 'REVIEW_PRIVILEGES'
    END AS status,
    CASE WHEN s.oid IS NULL THEN jsonb_build_object('table_exists', false) ELSE jsonb_build_object(
      'table_exists', true,
      'authenticated', jsonb_build_object(
        'select', has_table_privilege('authenticated', s.oid, 'SELECT'),
        'insert', has_table_privilege('authenticated', s.oid, 'INSERT'),
        'update', has_table_privilege('authenticated', s.oid, 'UPDATE'),
        'delete', has_table_privilege('authenticated', s.oid, 'DELETE'),
        'truncate', has_table_privilege('authenticated', s.oid, 'TRUNCATE'),
        'references', has_table_privilege('authenticated', s.oid, 'REFERENCES'),
        'trigger', has_table_privilege('authenticated', s.oid, 'TRIGGER')
      ),
      'public_direct_grants', COALESCE((
        SELECT jsonb_agg(jsonb_build_object('privilege', a.privilege_type, 'grantable', a.is_grantable) ORDER BY a.privilege_type)
        FROM aclexplode(COALESCE(s.relacl, acldefault('r', s.relowner))) a
        WHERE a.grantee = 0
      ), '[]'::jsonb)
    ) END AS details
  FROM (SELECT 1) seed LEFT JOIN shortcut s ON true
  UNION ALL
  SELECT
    'E52_PREPARATION_RPC'::text,
    CASE
      WHEN r.oid IS NULL THEN 'MISSING_FUNCTION'
      WHEN NOT r.prosecdef THEN 'FAIL_NOT_SECURITY_DEFINER'
      WHEN NOT (COALESCE(array_to_string(r.proconfig, ','), '') ILIKE '%search_path=pg_catalog, public%') THEN 'REVIEW_SEARCH_PATH'
      WHEN NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='nutrition_pantry_movements' AND column_name='source_recipe_preparation_id' AND udt_name='uuid' AND is_nullable='YES') THEN 'FAIL_SOURCE_COLUMN_MISSING_OR_WRONG_TYPE'
      WHEN NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid=to_regclass('public.nutrition_pantry_movements') AND conname='nutrition_pantry_movements_source_recipe_preparation_fk' AND contype='f') THEN 'FAIL_MOVEMENT_LINK_FK_MISSING'
      WHEN to_regclass('public.nutrition_pantry_movements_user_recipe_preparation_idx') IS NULL THEN 'FAIL_MOVEMENT_LINK_INDEX_MISSING'
      WHEN public.nutrition_pantry_normalize_unit('units') <> 'unit' OR public.nutrition_pantry_normalize_unit('paquetes') <> 'pack' OR public.nutrition_pantry_normalize_unit('portions') <> 'portion' THEN 'FAIL_UNIT_ALIAS_MISMATCH'
      WHEN NOT has_function_privilege('authenticated', r.oid, 'EXECUTE') THEN 'FAIL_AUTHENTICATED_CANNOT_EXECUTE'
      WHEN has_function_privilege('anon', r.oid, 'EXECUTE') THEN 'FAIL_ANON_CAN_EXECUTE'
      WHEN EXISTS (
        SELECT 1 FROM aclexplode(COALESCE(r.proacl, acldefault('f', r.proowner))) a
        WHERE a.grantee = 0 AND a.privilege_type = 'EXECUTE'
      ) THEN 'FAIL_PUBLIC_CAN_EXECUTE'
      ELSE 'PASS'
    END,
    CASE WHEN r.oid IS NULL THEN jsonb_build_object('function_exists', false) ELSE jsonb_build_object(
      'function_exists', true,
      'security_definer', r.prosecdef,
      'pinned_search_path', COALESCE(array_to_string(r.proconfig, ','), '') ILIKE '%search_path=pg_catalog, public%',
      'authenticated_execute', has_function_privilege('authenticated', r.oid, 'EXECUTE'),
      'anon_execute', has_function_privilege('anon', r.oid, 'EXECUTE'),
      'public_direct_execute', EXISTS (
        SELECT 1 FROM aclexplode(COALESCE(r.proacl, acldefault('f', r.proowner))) a
        WHERE a.grantee = 0 AND a.privilege_type = 'EXECUTE'
      ),
      'source_column_exists', EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema='public' AND table_name='nutrition_pantry_movements' AND column_name='source_recipe_preparation_id'
      ),
      'movement_link_fk_exists', EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid=to_regclass('public.nutrition_pantry_movements')
          AND conname='nutrition_pantry_movements_source_recipe_preparation_fk'
      ),
      'movement_link_index_exists', to_regclass('public.nutrition_pantry_movements_user_recipe_preparation_idx') IS NOT NULL,
      'unit_aliases_consistent', public.nutrition_pantry_normalize_unit('units') = 'unit' AND public.nutrition_pantry_normalize_unit('paquetes') = 'pack' AND public.nutrition_pantry_normalize_unit('portions') = 'portion'
    ) END
  FROM (SELECT 1) seed LEFT JOIN rpc r ON true
)
SELECT component, status, details FROM checks ORDER BY component;
