# AgendaFICH E87 — Auditoría previa a producción de Alimentación

## Objetivo y alcance

E87 congela las mejoras visuales y funcionales nuevas para concentrarse en seguridad, aislamiento entre cuentas, integridad referencial, permisos, idempotencia y sincronización. No modifica JavaScript, CSS ni migraciones existentes. Incorpora dos consultas diagnósticas nuevas y documentación de pruebas controladas.

**E87 no certifica todavía la instancia real de Supabase.** En este entorno no hay conexión autenticada al proyecto ni un motor PostgreSQL/Supabase disponible para ejecutar las consultas. La revisión de código y las pruebas locales no reemplazan resultados de producción.

## Archivos nuevos

- `sql/42-nutrition-production-security-audit-e87-readonly.sql`: consulta de catálogos de PostgreSQL sobre tablas, RLS, políticas, privilegios efectivos, grants directos y funciones/RPC. Incluye también `tasks`, `personal_dates`, `workout_exercises` y `workout_logs` porque comparten el controlador global de sesión. Corrige el tipo de `acldefault` usando `"char"`.
- `sql/43-nutrition-production-integrity-e87-readonly.sql`: cuenta vínculos entre cuentas, referencias faltantes y grupos de claves idempotentes repetidas. Solo crea y utiliza una tabla `TEMP` de la sesión para devolver contadores agregados; no inserta, actualiza ni elimina filas de tablas permanentes.
- `tests/e87-production-audit-static.test.cjs`: pruebas estáticas sobre el alcance de los diagnósticos y los patrones de aislamiento observables en el código.
- `tests/MANUAL-E87-DOS-CUENTAS-SINCRONIZACION.md`: protocolo de pruebas con dos cuentas y dos sesiones de navegador.
- `docs/E87-HALLAZGOS-CODIGO.md`: resultados de revisión estática y hallazgos pendientes.

## Orden de ejecución en Supabase

1. Abrir `sql/42-nutrition-production-security-audit-e87-readonly.sql` en SQL Editor y ejecutarlo. Exportar la salida completa a CSV.
2. Revisar `MISSING_TABLE`, `FAIL_*`, `REVIEW_*` y políticas que no se puedan interpretar. `METADATA_PRESENT_RUNTIME_TEST_REQUIRED` significa únicamente que hay metadatos relevantes; no es una certificación.
3. Ejecutar `sql/43-nutrition-production-integrity-e87-readonly.sql` después de 42. Exportar la salida. Si aparece `SKIPPED_MISSING_SCHEMA`, no se debe interpretar como PASS: falta una tabla o columna esperada.
4. No ejecutar SQL 39 como sustituto de 42. La auditoría histórica 39 conserva una llamada a `acldefault(text, oid)` que produjo el error `42883`; E87 usa el tipo correcto `"char"`.
5. No ejecutar migraciones ni scripts correctivos basándose solo en una fila `REVIEW`. Primero comparar el resultado con las políticas y restricciones previstas y respaldar los datos.

Ambos diagnósticos inspeccionan metadatos y cuentan anomalías; no prueban por sí solos que una solicitud HTTP autenticada como B no pueda leer/alterar filas de A. Esa comprobación corresponde al protocolo manual de dos cuentas.

## Lo que confirma la revisión del código

### Controles favorables observados

- El cliente de navegador contiene una clave publishable de Supabase, que por diseño no es un secreto. No se encontró una `service_role` key en `index.html` ni en los módulos JavaScript.
- `loadNutritionMeals()` filtra por `user_id`, captura la identidad al iniciar la consulta y descarta la respuesta si cambió el usuario o la secuencia de carga.
- La persistencia de Alimentación incorpora `assertSameUser()` y vuelve a comprobar la sesión después de operaciones asíncronas en sus recorridos principales.
- Las recetas se consultan, actualizan y eliminan con un filtro por `user_id`.
- Las preferencias nutricionales se consultan por `user_id` y el módulo de sincronización comprueba que la cuenta siga siendo la misma antes/después de escribir.
- Las migraciones de comidas, alimentos personales, recetas, planificación, compras y despensa definen RLS y políticas de propietario. Las migraciones de movimientos de despensa y sincronización de compras usan RPC con `auth.uid()`, `SECURITY DEFINER` y `search_path` controlado.
- Hay claves idempotentes para creación de comidas, historial de consumo, movimientos/consumo de despensa, preparaciones y sincronización transaccional de compras.

Estos son hallazgos de código y migraciones versionadas; no prueban que todas se hayan ejecutado correctamente en producción.

## Hallazgos que impiden cerrar la auditoría

### E87-F01 — Cambio de cuenta durante una actualización global

**Prioridad: alta. Alcance: controlador compartido de Agenda, Calendario y Entrenamiento. No se modificó en E87.**

En `js/03-inline-script-03.js`, `handleSession()` cambia `currentUser`, vuelve a mostrar la aplicación y luego llama a `refreshAll()`. Si ya existe una actualización en curso, `refreshAll()` retorna por `refreshInProgress` sin encolar otra actualización para la cuenta nueva. Además, `loadTasks()` y `loadPersonalDates()` asignan los resultados de sus consultas a variables globales después del `await`, sin capturar/verificar el UID de inicio; `loadWorkoutExercises()` y `loadWorkoutLogs()` siguen un patrón semejante. La clave de caché se calcula usando el `currentUser` vigente al momento de escribir.

En un cambio rápido de A a B, una respuesta que se inició con la sesión A podría terminar después del cambio y sobrescribir estado global/render o guardarse bajo la clave local B. RLS protege las consultas nuevas del servidor, pero no evita que una respuesta A ya autorizada se procese en el navegador tras el cambio de sesión.

**Estado:** riesgo de concurrencia observado en el código, no reproducido contra Supabase. Debe corregirse en una etapa separada, con control de generación/UID por sesión, reinicio del estado global y pruebas de regresión de Entrenamiento. Se deja intacto para no alterar la sección protegida durante E87.

### E87-F02 — Creación de recetas sin clave idempotente

**Prioridad: media-alta. Alcance: persistencia de recetas.**

`saveRecipe()` en `js/49-nutrition-persistence.js` inserta una receta nueva y comprueba la sesión después de la respuesta, pero la fila no contiene una clave de solicitud única. Si el servidor confirma el INSERT y la respuesta se pierde, el usuario puede reintentar y crear una segunda receta. La preparación de recetas sí tiene `operation_key`, pero eso no protege la creación de la receta.

**Estado:** corregido en E87.8 en código y migración: cada formulario de creación conserva un UUID estable, la fila guarda una huella SHA-256 y el índice único `(user_id, creation_request_id)` impide duplicados. Si se pierde la respuesta, incluso por una excepción de red, el cliente consulta y reutiliza la fila solo cuando la huella coincide. La corrección queda disponible en `sql/49-nutrition-recipe-creation-idempotency-e88.sql`; para considerarla activa en producción todavía hay que ejecutar esa migración y obtener todos los controles `true` de `sql/50-nutrition-recipe-creation-idempotency-postcheck-e88.sql`.

### E87-F03 — Auditoría histórica SQL 39 incompatible con `acldefault`

**Prioridad: media.**

`sql/39-nutrition-production-audit-e60.sql` utiliza una expresión `CASE` de tipo `text` como primer parámetro de `acldefault`, lo que coincide con el error `42883` documentado. SQL 42 utiliza `acldefault('r'::"char", ...)` y `acldefault('f'::"char", ...)`. No se altera el histórico 39.

### E87-F04 — La cola offline es parcial, no cubre todo Alimentación

**Prioridad: informativa.**

`js/57-nutrition-account-sync.js` declara que preferencias/favoritos/objetivos y ciertos cambios de consumo pueden conservarse localmente. Comidas, recetas, planificación semanal, compras y despensa necesitan conexión para confirmar el guardado, y no todos los cambios quedan automáticamente en cola. La interfaz debe seguir distinguiendo guardado local, pendiente y confirmado por servidor.

## Qué no se pudo comprobar aquí

- Estado real de RLS, grants, políticas y funciones en el proyecto conectado.
- Resultado del SQL 42 y SQL 43 en Supabase.
- Aislamiento HTTP/RLS de dos cuentas reales.
- Guardado y lectura cruzados entre dos dispositivos/navegadores.
- Recuperación de un timeout real y confirmación de idempotencia en producción.
- Backups y restauración de la instancia.

No se usaron credenciales del usuario ni se pidió una `service_role` key. No se hicieron escrituras en Supabase.

## Criterio de salida de E87

E87 puede considerarse cerrada solo cuando:

- SQL 42 no deje fallos de RLS/grants/funciones sin explicar en Alimentación ni en las cuatro tablas compartidas revisadas.
- SQL 43 no reporte vínculos cruzados ni duplicaciones de claves no justificadas.
- El protocolo de dos cuentas demuestre aislamiento por solicitud autenticada.
- Se compruebe una sincronización confirmada en otra sesión/dispositivo.
- E87-F01 y E87-F02 estén corregidos o aceptados explícitamente como riesgo residual antes de declarar producción.
