-- AgendaFICH E87 — Auditoría agregada de integridad relacional.
-- SOLO LECTURA DE TABLAS PERMANENTES. Crea únicamente una tabla TEMPORAL en la
-- sesión actual para devolver contadores agregados; no conserva datos al cerrar sesión.
-- No devuelve nombres, IDs ni filas personales: solamente cantidades de anomalías.
-- Ejecutar DESPUÉS de 42-nutrition-production-security-audit-e87-readonly.sql y
-- solo si las tablas/columnas requeridas aparecen presentes.

create temporary table if not exists e87_audit_results (
  component text not null,
  status text not null,
  anomaly_groups bigint,
  note text not null default ''
) on commit preserve rows;

truncate table pg_temp.e87_audit_results;

do $e87$
declare
  v_count bigint;
  v_ready boolean;
begin
  -- Detalles de comida: referencia a comida y propiedad del alimento personalizado.
  v_ready := to_regclass('public.nutrition_meal_items') is not null
    and to_regclass('public.nutrition_meals') is not null
    and to_regclass('public.user_foods') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_meal_items' and column_name='meal_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_meal_items' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_meal_items' and column_name='user_food_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_meals' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_meals' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='user_foods' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='user_foods' and column_name='user_id');
  if v_ready then
    execute $q$select count(*) from public.nutrition_meal_items i
      where not exists(select 1 from public.nutrition_meals m where m.id::text=i.meal_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('MEAL_ITEMS_PARENT_MISSING',case when v_count=0 then 'PASS' else 'REVIEW' end,v_count,'Cantidad de detalles sin comida padre.');
    execute $q$select count(*) from public.nutrition_meal_items i
      where exists(select 1 from public.nutrition_meals m where m.id::text=i.meal_id and m.user_id<>i.user_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('MEAL_ITEMS_PARENT_OTHER_ACCOUNT',case when v_count=0 then 'PASS' else 'FAIL_CROSS_ACCOUNT_LINK' end,v_count,'Cantidad de detalles vinculados a una comida de otra cuenta.');
    execute $q$select count(*) from public.nutrition_meal_items i
      where i.user_food_id is not null and not exists(select 1 from public.user_foods f where f.id=i.user_food_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('MEAL_ITEMS_USER_FOOD_MISSING',case when v_count=0 then 'PASS' else 'REVIEW' end,v_count,'Referencias a alimentos personalizados inexistentes.');
    execute $q$select count(*) from public.nutrition_meal_items i
      where i.user_food_id is not null and exists(select 1 from public.user_foods f where f.id=i.user_food_id and f.user_id<>i.user_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('MEAL_ITEMS_USER_FOOD_OTHER_ACCOUNT',case when v_count=0 then 'PASS' else 'FAIL_CROSS_ACCOUNT_LINK' end,v_count,'Detalles que apuntan a un alimento personalizado de otra cuenta.');
  else
    insert into pg_temp.e87_audit_results values('MEAL_ITEMS_RELATIONSHIPS','SKIPPED_MISSING_SCHEMA',null,'Faltan tablas o columnas para evaluar los vínculos de los detalles de comidas.');
  end if;

  -- Plan semanal: una comida origen solo puede pertenecer a la misma cuenta.
  v_ready := to_regclass('public.nutrition_weekly_plan_items') is not null and to_regclass('public.nutrition_meals') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_weekly_plan_items' and column_name='source_meal_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_weekly_plan_items' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_weekly_plan_items' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_meals' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_meals' and column_name='user_id');
  if v_ready then
    execute $q$select count(*) from public.nutrition_weekly_plan_items p
      where p.source_meal_id is not null and exists(select 1 from public.nutrition_meals m where m.id=p.source_meal_id and m.user_id<>p.user_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('WEEKLY_PLAN_SOURCE_MEAL_OTHER_ACCOUNT',case when v_count=0 then 'PASS' else 'FAIL_CROSS_ACCOUNT_LINK' end,v_count,'Comidas de origen que pertenecen a otra cuenta.');
  else
    insert into pg_temp.e87_audit_results values('WEEKLY_PLAN_SOURCE_MEAL','SKIPPED_MISSING_SCHEMA',null,'Faltan tablas o columnas del plan semanal.');
  end if;

  -- Despensa: movimientos y corridas deben pertenecer al dueño del lote/plan.
  v_ready := to_regclass('public.nutrition_pantry_movements') is not null and to_regclass('public.nutrition_pantry_items') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_movements' and column_name='pantry_item_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_movements' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_items' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_items' and column_name='user_id');
  if v_ready then
    execute $q$select count(*) from public.nutrition_pantry_movements m
      where exists(select 1 from public.nutrition_pantry_items p where p.id=m.pantry_item_id and p.user_id<>m.user_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('PANTRY_MOVEMENT_ITEM_OTHER_ACCOUNT',case when v_count=0 then 'PASS' else 'FAIL_CROSS_ACCOUNT_LINK' end,v_count,'Movimientos asociados a un lote de otra cuenta.');
  else
    insert into pg_temp.e87_audit_results values('PANTRY_MOVEMENT_ITEM','SKIPPED_MISSING_SCHEMA',null,'Faltan tablas o columnas de movimientos/lotes.');
  end if;

  v_ready := to_regclass('public.nutrition_pantry_movements') is not null and to_regclass('public.nutrition_weekly_plan_items') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_movements' and column_name='source_plan_item_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_movements' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_weekly_plan_items' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_weekly_plan_items' and column_name='user_id');
  if v_ready then
    execute $q$select count(*) from public.nutrition_pantry_movements m
      where m.source_plan_item_id is not null and exists(select 1 from public.nutrition_weekly_plan_items p where p.id=m.source_plan_item_id and p.user_id<>m.user_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('PANTRY_MOVEMENT_PLAN_OTHER_ACCOUNT',case when v_count=0 then 'PASS' else 'FAIL_CROSS_ACCOUNT_LINK' end,v_count,'Movimientos vinculados a una comida planificada de otra cuenta.');
  else
    insert into pg_temp.e87_audit_results values('PANTRY_MOVEMENT_PLAN','SKIPPED_MISSING_SCHEMA',null,'Faltan tablas o columnas para revisar el origen de los movimientos.');
  end if;

  v_ready := to_regclass('public.nutrition_pantry_consumption_runs') is not null and to_regclass('public.nutrition_weekly_plan_items') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_consumption_runs' and column_name='plan_item_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_consumption_runs' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_weekly_plan_items' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_weekly_plan_items' and column_name='user_id');
  if v_ready then
    execute $q$select count(*) from public.nutrition_pantry_consumption_runs r
      where exists(select 1 from public.nutrition_weekly_plan_items p where p.id=r.plan_item_id and p.user_id<>r.user_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('PANTRY_CONSUMPTION_PLAN_OTHER_ACCOUNT',case when v_count=0 then 'PASS' else 'FAIL_CROSS_ACCOUNT_LINK' end,v_count,'Registros de consumo vinculados a planes de otra cuenta.');
  else
    insert into pg_temp.e87_audit_results values('PANTRY_CONSUMPTION_PLAN','SKIPPED_MISSING_SCHEMA',null,'Faltan tablas del registro idempotente de consumo.');
  end if;

  -- Historiales: referencias opcionales no deben atravesar cuentas.
  v_ready := to_regclass('public.nutrition_recipe_preparation_history') is not null and to_regclass('public.nutrition_recipes') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_recipe_preparation_history' and column_name='recipe_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_recipe_preparation_history' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_recipes' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_recipes' and column_name='user_id');
  if v_ready then
    execute $q$select count(*) from public.nutrition_recipe_preparation_history h
      where h.recipe_id is not null and exists(select 1 from public.nutrition_recipes r where r.id=h.recipe_id and r.user_id<>h.user_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('RECIPE_PREPARATION_OTHER_ACCOUNT',case when v_count=0 then 'PASS' else 'FAIL_CROSS_ACCOUNT_LINK' end,v_count,'Preparaciones asociadas a recetas de otra cuenta.');
  else
    insert into pg_temp.e87_audit_results values('RECIPE_PREPARATION_RELATIONSHIP','SKIPPED_MISSING_SCHEMA',null,'Faltan tablas del historial de preparación.');
  end if;

  v_ready := to_regclass('public.nutrition_food_quality_history') is not null and to_regclass('public.user_foods') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_food_quality_history' and column_name='user_food_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_food_quality_history' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='user_foods' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='user_foods' and column_name='user_id');
  if v_ready then
    execute $q$select count(*) from public.nutrition_food_quality_history h
      where h.user_food_id is not null and exists(select 1 from public.user_foods f where f.id=h.user_food_id and f.user_id<>h.user_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('FOOD_QUALITY_HISTORY_OTHER_ACCOUNT',case when v_count=0 then 'PASS' else 'FAIL_CROSS_ACCOUNT_LINK' end,v_count,'Eventos de historial asociados a alimentos personalizados de otra cuenta.');
  else
    insert into pg_temp.e87_audit_results values('FOOD_QUALITY_HISTORY_RELATIONSHIP','SKIPPED_MISSING_SCHEMA',null,'Faltan tablas del historial de calidad.');
  end if;

  -- Un movimiento puede referirse a una preparación; esa relación también debe
  -- permanecer dentro de la misma cuenta.
  v_ready := to_regclass('public.nutrition_pantry_movements') is not null and to_regclass('public.nutrition_recipe_preparation_history') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_movements' and column_name='source_recipe_preparation_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_movements' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_recipe_preparation_history' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_recipe_preparation_history' and column_name='user_id');
  if v_ready then
    execute $q$select count(*) from public.nutrition_pantry_movements m
      where m.source_recipe_preparation_id is not null and exists(select 1 from public.nutrition_recipe_preparation_history h where h.id=m.source_recipe_preparation_id and h.user_id<>m.user_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('PANTRY_MOVEMENT_RECIPE_PREPARATION_OTHER_ACCOUNT',case when v_count=0 then 'PASS' else 'FAIL_CROSS_ACCOUNT_LINK' end,v_count,'Movimientos vinculados a preparaciones de recetas de otra cuenta.');
  else
    insert into pg_temp.e87_audit_results values('PANTRY_MOVEMENT_RECIPE_PREPARATION','SKIPPED_MISSING_SCHEMA',null,'Faltan columnas o tablas para revisar el origen de los movimientos de recetas.');
  end if;

  -- Control complementario del vínculo entre logs y ejercicios de Entrenamiento,
  -- incluido porque comparte el controlador de sesión con Alimentación.
  v_ready := to_regclass('public.workout_logs') is not null and to_regclass('public.workout_exercises') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='workout_logs' and column_name='exercise_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='workout_logs' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='workout_exercises' and column_name='id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='workout_exercises' and column_name='user_id');
  if v_ready then
    execute $q$select count(*) from public.workout_logs l
      where l.exercise_id is not null and exists(select 1 from public.workout_exercises e where e.id=l.exercise_id and e.user_id<>l.user_id)$q$ into v_count;
    insert into pg_temp.e87_audit_results values('WORKOUT_LOG_EXERCISE_OTHER_ACCOUNT',case when v_count=0 then 'PASS' else 'FAIL_CROSS_ACCOUNT_LINK' end,v_count,'Registros de entrenamiento vinculados a ejercicios de otra cuenta.');
  else
    insert into pg_temp.e87_audit_results values('WORKOUT_LOG_EXERCISE','SKIPPED_MISSING_SCHEMA',null,'Faltan tablas o columnas del vínculo log-ejercicio.');
  end if;

  -- Idempotencia: contar grupos duplicados, no mostrar claves ni identificadores.
  if to_regclass('public.nutrition_meals') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_meals' and column_name='save_request_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_meals' and column_name='user_id') then
    execute $q$select count(*) from (select user_id,save_request_id from public.nutrition_meals where save_request_id is not null group by user_id,save_request_id having count(*)>1) d$q$ into v_count;
    insert into pg_temp.e87_audit_results values('MEAL_SAVE_IDEMPOTENCY_DUPLICATE_GROUPS',case when v_count=0 then 'PASS' else 'FAIL_DUPLICATE_KEY' end,v_count,'Grupos duplicados de claves de creación de comidas.');
  else
    insert into pg_temp.e87_audit_results values('MEAL_SAVE_IDEMPOTENCY','SKIPPED_MISSING_SCHEMA',null,'No está disponible la columna save_request_id.');
  end if;

  if to_regclass('public.nutrition_consumption_history') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_consumption_history' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_consumption_history' and column_name='meal_item_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_consumption_history' and column_name='consumed_date') then
    execute $q$select count(*) from (select user_id,meal_item_id,consumed_date from public.nutrition_consumption_history group by user_id,meal_item_id,consumed_date having count(*)>1) d$q$ into v_count;
    insert into pg_temp.e87_audit_results values('CONSUMPTION_HISTORY_DUPLICATE_GROUPS',case when v_count=0 then 'PASS' else 'FAIL_DUPLICATE_KEY' end,v_count,'Grupos duplicados por cuenta, ingrediente y fecha.');
  else
    insert into pg_temp.e87_audit_results values('CONSUMPTION_HISTORY','SKIPPED_MISSING_SCHEMA',null,'No existe el historial de consumo.');
  end if;

  if to_regclass('public.nutrition_pantry_movements') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_movements' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_movements' and column_name='operation_key') then
    execute $q$select count(*) from (select user_id,operation_key from public.nutrition_pantry_movements group by user_id,operation_key having count(*)>1) d$q$ into v_count;
    insert into pg_temp.e87_audit_results values('PANTRY_MOVEMENT_DUPLICATE_OPERATION_GROUPS',case when v_count=0 then 'PASS' else 'FAIL_DUPLICATE_KEY' end,v_count,'Grupos duplicados de claves idempotentes de movimientos.');
  else
    insert into pg_temp.e87_audit_results values('PANTRY_MOVEMENT_IDEMPOTENCY','SKIPPED_MISSING_SCHEMA',null,'No existe la tabla de movimientos.');
  end if;

  if to_regclass('public.nutrition_pantry_consumption_runs') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_consumption_runs' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_pantry_consumption_runs' and column_name='plan_item_id') then
    execute $q$select count(*) from (select user_id,plan_item_id from public.nutrition_pantry_consumption_runs group by user_id,plan_item_id having count(*)>1) d$q$ into v_count;
    insert into pg_temp.e87_audit_results values('PANTRY_CONSUMPTION_DUPLICATE_RUN_GROUPS',case when v_count=0 then 'PASS' else 'FAIL_DUPLICATE_KEY' end,v_count,'Grupos duplicados de consumos de una misma comida planificada.');
  else
    insert into pg_temp.e87_audit_results values('PANTRY_CONSUMPTION_IDEMPOTENCY','SKIPPED_MISSING_SCHEMA',null,'No existe el registro de corridas de consumo.');
  end if;

  if to_regclass('public.nutrition_recipe_preparation_history') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_recipe_preparation_history' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_recipe_preparation_history' and column_name='operation_key') then
    execute $q$select count(*) from (select user_id,operation_key from public.nutrition_recipe_preparation_history group by user_id,operation_key having count(*)>1) d$q$ into v_count;
    insert into pg_temp.e87_audit_results values('RECIPE_PREPARATION_DUPLICATE_OPERATION_GROUPS',case when v_count=0 then 'PASS' else 'FAIL_DUPLICATE_KEY' end,v_count,'Grupos duplicados de claves idempotentes de preparación.');
  else
    insert into pg_temp.e87_audit_results values('RECIPE_PREPARATION_IDEMPOTENCY','SKIPPED_MISSING_SCHEMA',null,'No existe el historial de preparación.');
  end if;

  if to_regclass('public.nutrition_shopping_sync_operations_e61') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_shopping_sync_operations_e61' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_shopping_sync_operations_e61' and column_name='operation_key') then
    execute $q$select count(*) from (select user_id,operation_key from public.nutrition_shopping_sync_operations_e61 group by user_id,operation_key having count(*)>1) d$q$ into v_count;
    insert into pg_temp.e87_audit_results values('SHOPPING_SYNC_DUPLICATE_OPERATION_GROUPS',case when v_count=0 then 'PASS' else 'FAIL_DUPLICATE_KEY' end,v_count,'Grupos duplicados de claves idempotentes de sincronización.');
  else
    insert into pg_temp.e87_audit_results values('SHOPPING_SYNC_IDEMPOTENCY','SKIPPED_MISSING_SCHEMA',null,'No existe el ledger de sincronización transaccional.');
  end if;

  if to_regclass('public.nutrition_shopping_items') is not null
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_shopping_items' and column_name='user_id')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_shopping_items' and column_name='week_start')
    and exists(select 1 from information_schema.columns where table_schema='public' and table_name='nutrition_shopping_items' and column_name='item_key') then
    execute $q$select count(*) from (select user_id,week_start,item_key from public.nutrition_shopping_items group by user_id,week_start,item_key having count(*)>1) d$q$ into v_count;
    insert into pg_temp.e87_audit_results values('SHOPPING_DUPLICATE_ITEM_KEY_GROUPS',case when v_count=0 then 'PASS' else 'FAIL_DUPLICATE_KEY' end,v_count,'Grupos duplicados de claves por usuario y semana.');
  else
    insert into pg_temp.e87_audit_results values('SHOPPING_ITEM_KEYS','SKIPPED_MISSING_SCHEMA',null,'No existe la lista de compras.');
  end if;
end;
$e87$;

select component,status,anomaly_groups,note
from pg_temp.e87_audit_results
order by component;
