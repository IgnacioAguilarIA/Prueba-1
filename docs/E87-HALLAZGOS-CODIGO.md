# E87 — Hallazgos de revisión estática

| ID | Prioridad | Hallazgo | Evidencia en código | Estado |
|---|---|---|---|---|
| E87-F01 | Alta | Cambio de cuenta durante `refreshAll()` puede dejar terminar respuestas de una sesión anterior y actualizar estado/caché global de la cuenta nueva. | `js/03-inline-script-03.js`: `handleSession`, `refreshAll`, `loadTasks`, `loadPersonalDates`, `loadWorkoutExercises`, `loadWorkoutLogs`. SQL42/43 también amplían los controles de RLS y vínculos a esas tablas compartidas. | Confirmado estáticamente; no reproducido en Supabase. No corregido para no tocar el controlador compartido con Entrenamiento. |
| E87-F02 | Media-alta | La creación de receta no usaba clave idempotente única. Un timeout posterior a un INSERT confirmado podía producir duplicado al reintentar. | `js/49-nutrition-persistence.js`: `saveRecipe()`; `js/101-nutrition-recipe-save-idempotency-e88.js`; SQL49/50. | Corregido en E87.8 en código y migración aditiva; ejecución y postcheck en Supabase productivo pendientes. |
| E87-F03 | Media | SQL39 usa `acldefault` con `text`, compatible con el error `42883` ya reportado. | `sql/39-nutrition-production-audit-e60.sql`; comparación con casts de SQL42. | Corregido solo en la nueva auditoría 42; SQL39 histórico se conserva. |
| E87-F04 | Informativa | El funcionamiento offline es parcial y no pone automáticamente comidas/recetas/planificación/compras/despensa en cola. | `js/57-nutrition-account-sync.js`, mensaje de estado offline. | Documentado; no se cambia el contrato actual. |

## Controles favorables observados

- No hay clave `service_role` en `index.html` ni en `js/*.js`; el navegador usa una clave publishable.
- Las consultas de comidas, recetas, alimentos personales e historial relevante filtran por `user_id` en los módulos de Alimentación.
- `loadNutritionMeals()` descarta respuestas si cambia el UID o la secuencia de carga.
- `assertSameUser()` impide continuar determinadas operaciones de persistencia si cambia la sesión.
- Las migraciones definen políticas RLS de propietario y las RPC de movimientos tienen control de `auth.uid()` y `search_path` fijo.
- Hay claves idempotentes en varias operaciones críticas: comida (E8), movimientos/consumo de despensa, preparación de recetas y sincronización transaccional de compras.

## Límites de esta revisión

No se tuvo acceso a la consola ni a la API autenticada del proyecto Supabase del usuario. Los estados de SQL42/43 todavía no se conocen. El código de migraciones describe el diseño esperado, no acredita que las migraciones estén aplicadas en producción.
