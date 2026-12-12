-- AgendaFICH E87.3 — Endurecimiento acotado de ACLs predeterminadas.
-- Cambia únicamente:
--   1) ACLs predeterminadas de tablas/secuencias creadas por ROLE postgres
--      en el esquema public.
--   2) Privilegios especiales de authenticated en cuatro tablas compartidas.
--
-- NO modifica datos, columnas, funciones, políticas RLS ni código de la app.
-- NO modifica ACLs predeterminadas de supabase_admin (rol administrado).
-- Ejecutar primero en STAGING, con respaldo reciente y como postgres.
-- Todo queda dentro de una transacción: cualquier pre/postcondición fallida
-- provoca ROLLBACK completo.

BEGIN;

DO $preflight$
DECLARE
  v_postgres oid := to_regrole('postgres');
  v_anon oid := to_regrole('anon');
  v_authenticated oid := to_regrole('authenticated');
  v_public oid := to_regnamespace('public');
  v_table text;
  v_oid regclass;
  v_priv text;
  v_owner text;
BEGIN
  IF current_user <> 'postgres' OR session_user <> 'postgres' THEN
    RAISE EXCEPTION 'E87.3 requiere current_user y session_user = postgres. Sin cambios.';
  END IF;
  IF v_postgres IS NULL OR v_anon IS NULL OR v_authenticated IS NULL OR v_public IS NULL THEN
    RAISE EXCEPTION 'Falta postgres, anon, authenticated o el esquema public. Sin cambios.';
  END IF;
  IF NOT pg_has_role(current_user, v_postgres, 'MEMBER') THEN
    RAISE EXCEPTION 'La sesión no puede administrar ACLs predeterminadas de postgres. Sin cambios.';
  END IF;

  IF pg_has_role('anon', 'authenticated', 'MEMBER') OR pg_has_role('anon', 'service_role', 'MEMBER') THEN
    RAISE EXCEPTION 'anon hereda permisos de otro rol cliente/servicio; revisar membresías antes de cambiar ACLs. Sin cambios.';
  END IF;

  -- Una revocación por esquema no neutraliza concesiones globales.
  -- Si SQL46 no reflejara el estado esperado, detenerse y rediseñar el cambio.
  IF EXISTS (
    SELECT 1
    FROM pg_default_acl d
    CROSS JOIN LATERAL aclexplode(d.defaclacl) x
    WHERE d.defaclrole = v_postgres
      AND d.defaclnamespace = 0
      AND d.defaclobjtype IN ('r','S')
      AND x.grantee IN (0, v_anon, v_authenticated)
  ) THEN
    RAISE EXCEPTION 'Hay ACLs globales para PUBLIC/anon/authenticated; la revocación por public no sería suficiente. Sin cambios.';
  END IF;

  -- SQL46 no mostró concesiones a PUBLIC en public. Si ahora existen,
  -- detenerse porque anon también podría heredarlas.
  IF EXISTS (
    SELECT 1
    FROM pg_default_acl d
    CROSS JOIN LATERAL aclexplode(d.defaclacl) x
    WHERE d.defaclrole = v_postgres
      AND d.defaclnamespace = v_public
      AND d.defaclobjtype IN ('r','S')
      AND x.grantee = 0
  ) THEN
    RAISE EXCEPTION 'Hay concesiones predeterminadas a PUBLIC en public. Sin cambios.';
  END IF;

  -- Verificar que las cuatro tablas compartidas siguen siendo las esperadas.
  FOREACH v_table IN ARRAY ARRAY['tasks','personal_dates','workout_exercises','workout_logs'] LOOP
    v_oid := to_regclass(format('public.%I', v_table));
    IF v_oid IS NULL THEN
      RAISE EXCEPTION 'Falta public.%. Sin cambios.', v_table;
    END IF;

    SELECT r.rolname INTO v_owner
    FROM pg_class c JOIN pg_roles r ON r.oid = c.relowner
    WHERE c.oid = v_oid;
    IF v_owner <> 'postgres' THEN
      RAISE EXCEPTION 'public.% no pertenece a postgres (owner=%). Sin cambios.', v_table, v_owner;
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_class c WHERE c.oid=v_oid AND c.relrowsecurity) THEN
      RAISE EXCEPTION 'RLS no está habilitado en public.%. Sin cambios.', v_table;
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM pg_attribute a
      WHERE a.attrelid=v_oid AND a.attname='user_id'
        AND a.attnum>0 AND NOT a.attisdropped
    ) THEN
      RAISE EXCEPTION 'Falta user_id en public.%. Sin cambios.', v_table;
    END IF;
    IF NOT EXISTS (
      SELECT 1 FROM pg_policies p
      WHERE p.schemaname='public' AND p.tablename=v_table
        AND 'authenticated'=ANY(p.roles)
        AND (COALESCE(p.qual,'') || ' ' || COALESCE(p.with_check,'')) ILIKE '%auth.uid%'
        AND (COALESCE(p.qual,'') || ' ' || COALESCE(p.with_check,'')) ILIKE '%user_id%'
    ) THEN
      RAISE EXCEPTION 'No se encontró política de propiedad para authenticated en public.%. Sin cambios.', v_table;
    END IF;

    FOREACH v_priv IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE'] LOOP
      IF NOT has_table_privilege('authenticated', v_oid, v_priv) THEN
        RAISE EXCEPTION 'authenticated.% ya falta en public.%. Sin cambios.', v_priv, v_table;
      END IF;
    END LOOP;
  END LOOP;
END
$preflight$;

-- ACLs actuales de las cuatro tablas compartidas: mantener CRUD autenticado,
-- quitar los privilegios administrativos. anon queda sin acceso directo.
REVOKE ALL PRIVILEGES ON TABLE
  public.tasks,
  public.personal_dates,
  public.workout_exercises,
  public.workout_logs
FROM anon;

REVOKE TRUNCATE, REFERENCES, TRIGGER, MAINTAIN ON TABLE
  public.tasks,
  public.personal_dates,
  public.workout_exercises,
  public.workout_logs
FROM authenticated;

-- Defaults futuros SOLO para objetos creados por postgres en public.
-- anon no recibe permisos por defecto sobre tablas ni secuencias.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL PRIVILEGES ON TABLES FROM anon;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL PRIVILEGES ON SEQUENCES FROM anon;

-- authenticated conserva CRUD para compatibilidad con el patrón actual,
-- pero no hereda privilegios administrativos sobre tablas nuevas.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE TRUNCATE, REFERENCES, TRIGGER, MAINTAIN ON TABLES FROM authenticated;

DO $postcheck$
DECLARE
  v_postgres oid := to_regrole('postgres');
  v_anon oid := to_regrole('anon');
  v_authenticated oid := to_regrole('authenticated');
  v_public oid := to_regnamespace('public');
  v_table text;
  v_oid regclass;
  v_priv text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY['tasks','personal_dates','workout_exercises','workout_logs'] LOOP
    v_oid := to_regclass(format('public.%I', v_table));

    FOREACH v_priv IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'] LOOP
      IF has_table_privilege('anon', v_oid, v_priv) THEN
        RAISE EXCEPTION 'Sigue activo anon.% en public.%. Se revierte todo.', v_priv, v_table;
      END IF;
    END LOOP;

    FOREACH v_priv IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE'] LOOP
      IF NOT has_table_privilege('authenticated', v_oid, v_priv) THEN
        RAISE EXCEPTION 'Se perdió authenticated.% en public.%. Se revierte todo.', v_priv, v_table;
      END IF;
    END LOOP;

    FOREACH v_priv IN ARRAY ARRAY['TRUNCATE','REFERENCES','TRIGGER','MAINTAIN'] LOOP
      IF has_table_privilege('authenticated', v_oid, v_priv) THEN
        RAISE EXCEPTION 'Sigue activo authenticated.% en public.%. Se revierte todo.', v_priv, v_table;
      END IF;
    END LOOP;
  END LOOP;

  -- Confirmar que las ACLs predeterminadas de postgres no conservan
  -- concesiones a anon/PUBLIC ni privilegios especiales a authenticated.
  IF EXISTS (
    SELECT 1 FROM pg_default_acl d
    CROSS JOIN LATERAL aclexplode(d.defaclacl) x
    WHERE d.defaclrole=v_postgres AND d.defaclnamespace=v_public
      AND d.defaclobjtype IN ('r','S') AND x.grantee IN (0,v_anon)
  ) THEN
    RAISE EXCEPTION 'Persisten concesiones predeterminadas a anon/PUBLIC. Se revierte todo.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM pg_default_acl d
    CROSS JOIN LATERAL aclexplode(d.defaclacl) x
    WHERE d.defaclrole=v_postgres AND d.defaclnamespace=v_public
      AND d.defaclobjtype='r' AND x.grantee=v_authenticated
      AND x.privilege_type IN ('TRUNCATE','REFERENCES','TRIGGER','MAINTAIN')
  ) THEN
    RAISE EXCEPTION 'Persisten privilegios especiales predeterminados para authenticated. Se revierte todo.';
  END IF;

  -- Confirmar que authenticated conserva CRUD predeterminado para tablas.
  FOREACH v_priv IN ARRAY ARRAY['SELECT','INSERT','UPDATE','DELETE'] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_default_acl d
      CROSS JOIN LATERAL aclexplode(d.defaclacl) x
      WHERE d.defaclrole=v_postgres AND d.defaclnamespace=v_public
        AND d.defaclobjtype='r' AND x.grantee=v_authenticated
        AND x.privilege_type=v_priv
    ) THEN
      RAISE EXCEPTION 'Se perdió authenticated.% en defaults de tablas. Se revierte todo.', v_priv;
    END IF;
  END LOOP;

  -- No alterar silenciosamente los permisos de secuencias que pueden
  -- necesitar los inserts autenticados de futuras tablas.
  FOREACH v_priv IN ARRAY ARRAY['SELECT','UPDATE','USAGE'] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_default_acl d
      CROSS JOIN LATERAL aclexplode(d.defaclacl) x
      WHERE d.defaclrole=v_postgres AND d.defaclnamespace=v_public
        AND d.defaclobjtype='S' AND x.grantee=v_authenticated
        AND x.privilege_type=v_priv
    ) THEN
      RAISE EXCEPTION 'Se perdió authenticated.% en defaults de secuencias. Se revierte todo.', v_priv;
    END IF;
  END LOOP;
END
$postcheck$;

COMMIT;

-- Resultado inmediato sobre las cuatro tablas compartidas.
SELECT table_name, rls_enabled,
       anon_select, anon_insert, anon_update, anon_delete,
       anon_truncate, anon_references, anon_trigger, anon_maintain,
       authenticated_select, authenticated_insert,
       authenticated_update, authenticated_delete,
       authenticated_truncate, authenticated_references,
       authenticated_trigger, authenticated_maintain
FROM (
  SELECT t.table_name, c.relrowsecurity AS rls_enabled,
    has_table_privilege('anon',c.oid,'SELECT') AS anon_select,
    has_table_privilege('anon',c.oid,'INSERT') AS anon_insert,
    has_table_privilege('anon',c.oid,'UPDATE') AS anon_update,
    has_table_privilege('anon',c.oid,'DELETE') AS anon_delete,
    has_table_privilege('anon',c.oid,'TRUNCATE') AS anon_truncate,
    has_table_privilege('anon',c.oid,'REFERENCES') AS anon_references,
    has_table_privilege('anon',c.oid,'TRIGGER') AS anon_trigger,
    has_table_privilege('anon',c.oid,'MAINTAIN') AS anon_maintain,
    has_table_privilege('authenticated',c.oid,'SELECT') AS authenticated_select,
    has_table_privilege('authenticated',c.oid,'INSERT') AS authenticated_insert,
    has_table_privilege('authenticated',c.oid,'UPDATE') AS authenticated_update,
    has_table_privilege('authenticated',c.oid,'DELETE') AS authenticated_delete,
    has_table_privilege('authenticated',c.oid,'TRUNCATE') AS authenticated_truncate,
    has_table_privilege('authenticated',c.oid,'REFERENCES') AS authenticated_references,
    has_table_privilege('authenticated',c.oid,'TRIGGER') AS authenticated_trigger,
    has_table_privilege('authenticated',c.oid,'MAINTAIN') AS authenticated_maintain
  FROM (VALUES ('tasks'),('personal_dates'),('workout_exercises'),('workout_logs')) t(table_name)
  JOIN pg_namespace n ON n.nspname='public'
  JOIN pg_class c ON c.relnamespace=n.oid AND c.relname=t.table_name
) result
ORDER BY table_name;
