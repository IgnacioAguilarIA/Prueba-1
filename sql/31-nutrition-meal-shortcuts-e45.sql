-- AgendaFICH E45 — biblioteca privada de comidas habituales.
-- Ejecutar en Supabase SQL Editor después de las migraciones base de Alimentación.
-- No modifica ni copia registros de comidas existentes y no toca Entrenamiento.

begin;

create table if not exists public.nutrition_meal_shortcuts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  foods jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint nutrition_meal_shortcuts_name_check
    check (name = btrim(name) and char_length(name) between 1 and 100),
  constraint nutrition_meal_shortcuts_foods_check
    check (
      case
        when jsonb_typeof(foods) = 'array'
          then jsonb_array_length(foods) between 1 and 40
               and octet_length(foods::text) <= 50000
        else false
      end
    )
);

create unique index if not exists nutrition_meal_shortcuts_owner_name_uniq
  on public.nutrition_meal_shortcuts (user_id, lower(name));

create index if not exists nutrition_meal_shortcuts_owner_updated_idx
  on public.nutrition_meal_shortcuts (user_id, updated_at desc);

alter table public.nutrition_meal_shortcuts enable row level security;

revoke all privileges on table public.nutrition_meal_shortcuts from public, anon;
grant select, insert, delete on table public.nutrition_meal_shortcuts to authenticated;

drop policy if exists nutrition_meal_shortcuts_select_own on public.nutrition_meal_shortcuts;
create policy nutrition_meal_shortcuts_select_own
  on public.nutrition_meal_shortcuts
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists nutrition_meal_shortcuts_insert_own on public.nutrition_meal_shortcuts;
create policy nutrition_meal_shortcuts_insert_own
  on public.nutrition_meal_shortcuts
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists nutrition_meal_shortcuts_delete_own on public.nutrition_meal_shortcuts;
create policy nutrition_meal_shortcuts_delete_own
  on public.nutrition_meal_shortcuts
  for delete to authenticated
  using (auth.uid() = user_id);

commit;
