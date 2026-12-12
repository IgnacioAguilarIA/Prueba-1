-- AgendaFICH E87.1 — Endurecimiento mínimo de permisos en tablas compartidas.
-- Cambia SOLO ACLs de estas cuatro tablas; no modifica filas, políticas RLS,
-- funciones, columnas, triggers ni datos de Entrenamiento.
--
-- Efecto esperado:
--   anon:          sin privilegios de tabla.
--   authenticated: conserva SELECT/INSERT/UPDATE/DELETE; pierde únicamente
--                  TRUNCATE/REFERENCES/TRIGGER.
--   service_role y owner: sin cambios.
--
-- PRECAUCIÓN: ejecutar primero en staging y con respaldo reciente.
-- La transacción aborta y revierte todo si las tablas, RLS, user_id,
-- políticas de propietario o privilegios esperados no coinciden.

begin;

do $preflight$
declare
  v_table text;
  v_oid regclass;
begin
  if to_regrole('anon') is null or to_regrole('authenticated') is null then
    raise exception 'No existen los roles anon y authenticated esperados. No se cambió ningún permiso.';
  end if;

  foreach v_table in array array['tasks','personal_dates','workout_exercises','workout_logs'] loop
    v_oid := to_regclass(format('public.%I', v_table));
    if v_oid is null then
      raise exception 'Falta public.%. No se cambió ningún permiso.', v_table;
    end if;

    if not exists (
      select 1 from pg_class c
      where c.oid=v_oid and c.relrowsecurity
    ) then
      raise exception 'RLS no está habilitado en public.%. No se cambió ningún permiso.', v_table;
    end if;

    if not exists (
      select 1 from pg_attribute a
      where a.attrelid=v_oid and a.attname='user_id'
        and a.attnum>0 and not a.attisdropped
    ) then
      raise exception 'Falta user_id en public.%. No se cambió ningún permiso.', v_table;
    end if;

    if not exists (
      select 1
      from pg_policies p
      where p.schemaname='public'
        and p.tablename=v_table
        and 'authenticated'=any(p.roles)
        and (coalesce(p.qual,'') || ' ' || coalesce(p.with_check,'')) ilike '%auth.uid%'
        and (coalesce(p.qual,'') || ' ' || coalesce(p.with_check,'')) ilike '%user_id%'
    ) then
      raise exception 'No se encontró una política de propiedad para authenticated en public.%. No se cambió ningún permiso.', v_table;
    end if;
  end loop;
end
$preflight$;

-- anon no necesita ningún acceso directo a información personal.
revoke all privileges on table
  public.tasks,
  public.personal_dates,
  public.workout_exercises,
  public.workout_logs
from anon;

-- Los clientes autenticados conservan CRUD, pero no deben poder truncar
-- tablas completas ni administrar referencias o triggers.
revoke truncate, references, trigger on table
  public.tasks,
  public.personal_dates,
  public.workout_exercises,
  public.workout_logs
from authenticated;

do $postcheck$
declare
  v_table text;
  v_oid regclass;
  v_priv text;
begin
  foreach v_table in array array['tasks','personal_dates','workout_exercises','workout_logs'] loop
    v_oid := to_regclass(format('public.%I', v_table));

    foreach v_priv in array array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE','REFERENCES','TRIGGER'] loop
      if has_table_privilege('anon', v_oid, v_priv) then
        raise exception 'Sigue activo anon.% en public.%. Se revierte la transacción.', v_priv, v_table;
      end if;
    end loop;

    foreach v_priv in array array['SELECT','INSERT','UPDATE','DELETE'] loop
      if not has_table_privilege('authenticated', v_oid, v_priv) then
        raise exception 'Se perdió authenticated.% en public.%. Se revierte la transacción.', v_priv, v_table;
      end if;
    end loop;

    foreach v_priv in array array['TRUNCATE','REFERENCES','TRIGGER'] loop
      if has_table_privilege('authenticated', v_oid, v_priv) then
        raise exception 'Sigue activo authenticated.% en public.%. Se revierte la transacción.', v_priv, v_table;
      end if;
    end loop;
  end loop;
end
$postcheck$;

commit;

-- Resultado visible al terminar: debe mostrar anon_* = false,
-- authenticated CRUD = true y authenticated_* especial = false.
with target(table_name) as (
  values ('tasks'),('personal_dates'),('workout_exercises'),('workout_logs')
), rels as (
  select t.table_name, c.oid, c.relrowsecurity
  from target t
  left join pg_namespace n on n.nspname='public'
  left join pg_class c on c.relnamespace=n.oid and c.relname=t.table_name
)
select table_name, relrowsecurity as rls_enabled,
       has_table_privilege('anon',oid,'SELECT') as anon_select,
       has_table_privilege('anon',oid,'INSERT') as anon_insert,
       has_table_privilege('anon',oid,'UPDATE') as anon_update,
       has_table_privilege('anon',oid,'DELETE') as anon_delete,
       has_table_privilege('anon',oid,'TRUNCATE') as anon_truncate,
       has_table_privilege('anon',oid,'REFERENCES') as anon_references,
       has_table_privilege('anon',oid,'TRIGGER') as anon_trigger,
       has_table_privilege('authenticated',oid,'SELECT') as authenticated_select,
       has_table_privilege('authenticated',oid,'INSERT') as authenticated_insert,
       has_table_privilege('authenticated',oid,'UPDATE') as authenticated_update,
       has_table_privilege('authenticated',oid,'DELETE') as authenticated_delete,
       has_table_privilege('authenticated',oid,'TRUNCATE') as authenticated_truncate,
       has_table_privilege('authenticated',oid,'REFERENCES') as authenticated_references,
       has_table_privilege('authenticated',oid,'TRIGGER') as authenticated_trigger
from rels
order by table_name;
