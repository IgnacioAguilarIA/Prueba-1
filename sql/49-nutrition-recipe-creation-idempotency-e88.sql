-- AgendaFICH E88 — idempotencia para la creación de recetas.
-- Ejecutar después de sql/07-nutrition-advanced.sql y antes de publicar E87.8.
-- Migración aditiva: no modifica recetas existentes, ingredientes, historial ni políticas RLS.

begin;

do $$
begin
  if to_regclass('public.nutrition_recipes') is null then
    raise exception 'No existe public.nutrition_recipes. Ejecutá primero sql/07-nutrition-advanced.sql.';
  end if;
  if not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='nutrition_recipes' and column_name='user_id' and data_type='uuid' and is_nullable='NO'
  ) then
    raise exception 'nutrition_recipes.user_id no existe, no es uuid o permite NULL. No se aplicaron cambios.';
  end if;
end;
$$;

alter table public.nutrition_recipes
  add column if not exists creation_request_id uuid,
  add column if not exists creation_request_fingerprint text;

do $$
begin
  if not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='nutrition_recipes' and column_name='creation_request_id' and data_type='uuid'
  ) or not exists (
    select 1 from information_schema.columns
    where table_schema='public' and table_name='nutrition_recipes' and column_name='creation_request_fingerprint' and data_type='text'
  ) then
    raise exception 'Las columnas de idempotencia no tienen los tipos esperados. Revisá el esquema antes de continuar.';
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid='public.nutrition_recipes'::regclass
      and conname='nutrition_recipes_creation_request_pair_check_e88'
  ) then
    alter table public.nutrition_recipes
      add constraint nutrition_recipes_creation_request_pair_check_e88
      check (
        (creation_request_id is null and creation_request_fingerprint is null)
        or
        (creation_request_id is not null
          and creation_request_fingerprint is not null
          and creation_request_fingerprint ~ '^[0-9a-f]{64}$')
      );
  end if;
end;
$$;

-- NULL mantiene las recetas antiguas fuera del índice; solo las nuevas creaciones
-- identificadas por operación participan de la unicidad por cuenta.
create unique index if not exists nutrition_recipes_user_creation_request_uidx_e88
  on public.nutrition_recipes(user_id, creation_request_id)
  where creation_request_id is not null;

comment on column public.nutrition_recipes.creation_request_id is
  'E88: UUID estable de una solicitud de creación; evita duplicados tras reintentos.';
comment on column public.nutrition_recipes.creation_request_fingerprint is
  'E88: SHA-256 del payload de creación; impide reutilizar una clave con contenido distinto.';

commit;
