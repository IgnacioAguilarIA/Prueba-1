# E87 — Pruebas manuales de dos cuentas y sincronización

## Seguridad antes de probar

- Usar dos cuentas de prueba A y B, nunca dos cuentas con datos personales reales si se puede evitar.
- Usar dos perfiles de navegador separados (por ejemplo, perfil normal y perfil privado).
- Crear únicamente registros de prueba con nombres reconocibles `E87-TEST-...`.
- No compartir contraseñas, access tokens, cookies ni claves privadas. Nunca pegar una `service_role` key en el navegador o en este chat.
- No ejecutar DELETE masivos ni modificar políticas durante esta prueba.
- Registrar resultados y borrar los registros de prueba desde la interfaz después de confirmar que ya no se necesitan.

## A. SQL de diagnóstico

1. Ejecutar `sql/42-nutrition-production-security-audit-e87-readonly.sql` en Supabase SQL Editor.
2. Exportar la salida completa como CSV.
3. Revisar los estados `MISSING_TABLE`, `FAIL_*`, `REVIEW_*` y los grants de `PUBLIC`/`anon`.
4. Ejecutar `sql/43-nutrition-production-integrity-e87-readonly.sql`.
5. Exportar la salida. `FAIL_CROSS_ACCOUNT_LINK` o `FAIL_DUPLICATE_KEY` requiere investigación. `SKIPPED_MISSING_SCHEMA` no significa aprobado.
6. No ejecutar scripts correctivos ni SQL39 basándose en estos resultados sin revisar primero el esquema y tener respaldo.

## B. Aislamiento funcional entre cuentas

1. En el perfil A, iniciar sesión con la cuenta de prueba A.
2. Crear un alimento personalizado con nombre único `E87-TEST-FOOD-A-<fecha-hora>`.
3. Crear una comida con título único `E87-TEST-MEAL-A-<fecha-hora>` y agregar ese alimento.
4. Crear una receta `E87-TEST-RECIPE-A-<fecha-hora>` que use el alimento anterior.
5. Confirmar que cada operación muestra estado guardado/confirmado, y anotar hora y resultado sin guardar datos personales.
6. En el perfil B, iniciar sesión con la cuenta B y actualizar la aplicación.
7. Verificar que el alimento, la comida, la receta y el historial de A no aparecen en el Centro de gestión, buscadores, historial, despensa ni planificación de B. Verificar además que tareas, fechas personales, ejercicios y registros de Entrenamiento de A no aparecen en B.
8. Crear registros equivalentes B y volver al perfil A. Verificar que A tampoco ve datos B en Alimentación, Agenda ni Entrenamiento.
9. Si se realiza una prueba API de acceso directo por ID, usar exclusivamente IDs de registros de prueba y el token autenticado de B. Las lecturas de registros A deben devolver cero filas/no revelar datos; update/delete sobre IDs A no deben alterar filas. No usar rol `service_role` para estas pruebas.

## C. Cambio rápido de cuenta en una misma pestaña

Este caso es especialmente importante por el hallazgo E87-F01:

1. Iniciar sesión como A y disparar una actualización (por ejemplo, recargar o cambiar de sección) en una conexión deliberadamente lenta.
2. Antes de que termine, cerrar sesión e iniciar B en la misma pestaña.
3. Confirmar que no aparecen tareas, fechas, historial de entrenamiento ni comidas de A mientras carga B ni después de terminar las peticiones.
4. Cerrar sesión y repetir B→A.
5. Revisar también que no se guarden en el almacenamiento local de B los datos que pertenecían a A.

Si aparece información anterior, detener la prueba, cerrar sesión y registrar el resultado. No seguir usando esa sesión compartida para datos reales hasta resolverlo.

## D. Sincronización entre dispositivos/sesiones

1. Iniciar A en el perfil/dispositivo 1.
2. Crear una comida `E87-TEST-SYNC-<fecha-hora>` y esperar una confirmación explícita de guardado.
3. Abrir la cuenta A en el perfil/dispositivo 2 y actualizar la sección.
4. Confirmar que la comida y sus ingredientes aparecen con las cantidades correctas.
5. Editar el registro desde el dispositivo 2, esperar confirmación y verificar la actualización en el dispositivo 1.
6. Repetir con una receta, un favorito y una preferencia, observando el estado de sincronización específico de cada operación.

## E. Conexión interrumpida

1. Usar solo registros de prueba.
2. Desconectar la red antes de crear/editar comida o receta. La interfaz no debe mostrar falsamente que Supabase confirmó el guardado.
3. Reconectar y revisar el estado y los registros en el servidor antes de repetir una operación cuyo resultado sea incierto.
4. En recetas, ejecutar SQL49 y confirmar SQL50. Los ocho campos (`recipe_table_exists`, `rls_enabled`, `user_id_not_null`, `key_column_ok`, `fingerprint_column_ok`, `unique_partial_index_ok`, `pair_constraint_ok`, `no_duplicate_keys`) deben ser `true`. Simular una respuesta perdida y reintentar desde el mismo formulario sin cambiar contenido: debe aparecer una sola receta. Si el contenido se modificó tras un intento incierto, revisar `Mis recetas` antes de crear otra.
5. Comprobar que la cola de preferencias/consumo muestra pendiente cuando corresponde. Comidas, recetas, planificación, compras y despensa necesitan conexión para confirmar el guardado según el estado actual del código.

## F. Cierre

- Eliminar solo los registros `E87-TEST-...` de las cuentas de prueba mediante la interfaz.
- No borrar registros reales ni ejecutar `TRUNCATE`/DELETE masivos.
- Conservar los CSV de SQL42/43 y un breve resultado de cada sección A–E.
