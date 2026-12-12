-- AgendaFICH E50 follow-up — least privilege for nutrition_meal_shortcuts.
-- TARGETED SECURITY FIX: resets direct table grants for authenticated to the
-- exact operations used by E45 (SELECT, INSERT, DELETE). It does not change data
-- or RLS policies. Review and run in Supabase SQL Editor after confirming backup.

begin;

do $$
begin
  if to_regclass('public.nutrition_meal_shortcuts') is null then
    raise exception 'No existe public.nutrition_meal_shortcuts. Ejecutá primero sql/31-nutrition-meal-shortcuts-e45.sql.';
  end if;
end;
$$;

-- Previous grants may survive a later narrower GRANT. Revoke everything first,
-- then restore only the three operations E45 actually uses.
revoke all privileges on table public.nutrition_meal_shortcuts from authenticated;
revoke all privileges on table public.nutrition_meal_shortcuts from public, anon;
grant select, insert, delete on table public.nutrition_meal_shortcuts to authenticated;

commit;

-- Post-check (read only): authenticated should have SELECT/INSERT/DELETE only;
-- has_table_privilege for UPDATE/TRUNCATE/REFERENCES/TRIGGER should return false.
select
  'nutrition_meal_shortcuts' as table_name,
  has_table_privilege('authenticated','public.nutrition_meal_shortcuts','SELECT') as auth_select,
  has_table_privilege('authenticated','public.nutrition_meal_shortcuts','INSERT') as auth_insert,
  has_table_privilege('authenticated','public.nutrition_meal_shortcuts','UPDATE') as auth_update,
  has_table_privilege('authenticated','public.nutrition_meal_shortcuts','DELETE') as auth_delete,
  has_table_privilege('authenticated','public.nutrition_meal_shortcuts','TRUNCATE') as auth_truncate,
  has_table_privilege('authenticated','public.nutrition_meal_shortcuts','REFERENCES') as auth_references,
  has_table_privilege('authenticated','public.nutrition_meal_shortcuts','TRIGGER') as auth_trigger;
