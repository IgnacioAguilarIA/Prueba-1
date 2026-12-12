# Configuración del catálogo de alimentos

1. Abrí el proyecto de Supabase de Agenda FICH.
2. Entrá a **SQL Editor**.
3. Pegá y ejecutá `01-nutrition-food-catalog.sql`.
4. Recargá la Agenda FICH.

El script crea:
- `food_catalog`: catálogo genérico compartido.
- `user_foods`: alimentos guardados automáticamente por cada usuario.
- `nutrition_meal_items`: instantánea estructurada de los alimentos seleccionados dentro de cada comida.

También crea RLS para que los usuarios solamente puedan ver/modificar sus propios alimentos y detalles de comida. `food_catalog` queda en lectura para usuarios autenticados.

La aplicación sigue funcionando aunque todavía no hayas ejecutado el SQL: en ese caso continúa usando `nutrition_meals` y Open Food Facts, y deja la persistencia nueva como una función opcional.

## D3 — permisos de funciones de trigger

- Ejecutá `15-nutrition-trigger-function-rpc-lockdown.sql` después de revisar la auditoría SQL 13. Revoca la ejecución directa de funciones de trigger de Alimentación para `PUBLIC`, `anon` y `authenticated`, sin modificar filas ni los triggers existentes.
- Después ejecutá `16-nutrition-sync-postcheck-readonly.sql`; devuelve permisos efectivos, RLS, funciones de trigger y conteos de relaciones inconsistentes, sin exponer contenido de comidas o recetas.

## Etapa D7 — calidad y procedencia nutricional

1. Ejecutá `21-nutrition-quality-provenance.sql` antes de publicar los archivos D7. Es una migración aditiva: agrega campos de procedencia/estado en catálogo, alimentos propios y detalle de comidas; los registros anteriores quedan `legacy_unverified` y no se tratan como verificados.
2. Ejecutá `22-nutrition-quality-postcheck.sql` después para comprobar columnas, RLS, privilegios y contadores de integridad.
3. Los CSV de D7 incluyen fuente, estado de calidad y campos faltantes disponibles en las instantáneas. Los datos históricos no se reescriben a partir del catálogo actual.

## Etapa E3 — despensa personal

`23-nutrition-pantry.sql` crea el inventario, movimientos y guardas de descuento de comidas planificadas. Requiere `nutrition_weekly_plan_items` de E2. La escritura de cantidades se hace mediante RPC transaccionales con comprobación de cuenta; la interfaz no tiene permisos directos para modificar stock o historial. Ejecutar el archivo una vez y luego inspeccionar `24-nutrition-pantry-postcheck.sql` (solo lectura). No ejecutar sobre una base sin las tablas requeridas de E2.


### E32 — Plantillas semanales

`29-nutrition-weekly-plan-templates.sql` agrega `weekly_plan_templates` a `nutrition_preferences`, con límites de tamaño y cantidad, y conserva el aislamiento RLS existente por cuenta. Requiere `06-nutrition-account-sync.sql`. Después, inspeccioná `30-nutrition-weekly-plan-templates-postcheck.sql` (solo lectura). La aplicación puede seguir usando el editor semanal si la migración falta, pero el panel de plantillas mostrará un mensaje y no guardará nada.

## E60 — Auditoría de seguridad en producción (solo lectura)

`39-nutrition-production-audit-e60.sql` inspecciona metadatos de seguridad, RLS, políticas, grants y funciones sensibles del esquema público de Alimentación. Exportá el resultado completo a CSV. Los estados `REVIEW_*` señalan revisión necesaria; no equivalen por sí solos a una vulnerabilidad.

## E61 — Sincronización semanal transaccional de compras

1. Requiere `17-nutrition-shopping-list.sql` y `19-nutrition-weekly-plan.sql` aplicados.
2. Ejecutá `40-nutrition-shopping-sync-transaction-e61.sql` en staging. Agrega un ledger privado de idempotencia y una RPC que aplica la sincronización como una única transacción.
3. Ejecutá `41-nutrition-shopping-sync-transaction-postcheck-e61.sql`; los nueve componentes deben dar `PASS` antes de publicar el frontend.
4. La lista oficial se vuelve a validar contra el snapshot esperado bajo bloqueo transaccional. Productos manuales se preservan y cantidades compradas no cambian por defecto.

E62 añade pruebas de regresión y un checklist manual; no requiere SQL adicional. Las auditorías simuladas no sustituyen las pruebas reales con dos cuentas.

---

<!-- Archivo original: sql/03-nutrition-food-catalog-large-expansion.README.md -->

## 03-nutrition-food-catalog-large-expansion.README.md

# Gran ampliacion del catalogo local

Esta migracion agrega 491 alimentos nuevos al catalogo local, llevando el catalogo total esperado a aproximadamente 998 registros despues de ejecutar las migraciones anteriores.

- Todos los valores son referencias por 100 g de parte comestible.
- `source = curated-reference-2026` indica que son datos de referencia curados para el catalogo; los productos comerciales de marca siguen delegandose a Open Food Facts.
- La migracion es incremental y evita duplicar nombres normalizados que ya existan.
- No modifica ninguna tabla ni logica de entrenamiento.

Como referencia metodologica, USDA FoodData Central publica descargas de Foundation Foods y otros conjuntos de composicion nutricional, con valores por alimento y documentacion de campos.

Para ejecutar: Supabase -> SQL Editor -> pegar/ejecutar `03-nutrition-food-catalog-large-expansion.sql`.

---

<!-- Archivo original: sql/README-05-nutrition-meal-item-consumption.md -->

## README-05-nutrition-meal-item-consumption.md

# Migración 05 — consumo de alimentos

Ejecutá `05-nutrition-meal-item-consumption.sql` en Supabase después de las migraciones 01–04.

Agrega a `nutrition_meal_items`:
- `consumed`: indica si el usuario consumió ese alimento.
- `consumed_at`: fecha y hora en la que se marcó como consumido.

La interfaz tiene un fallback local para que marcar/desmarcar no rompa la aplicación mientras esta migración todavía no fue ejecutada. Para sincronizar el estado entre dispositivos, la migración sí es necesaria.

---

<!-- Archivo original: sql/README-meal-order.md -->

## README-meal-order.md

# Orden personalizado de comidas

Ejecutá `04-nutrition-meal-order.sql` en Supabase SQL Editor, después de las migraciones del catálogo.

La tabla `nutrition_preferences` guarda el orden elegido por cada usuario. La aplicación también mantiene un fallback local por usuario/navegador para no bloquear la sección de Alimentación si la tabla todavía no fue creada o no hay conexión.

## E87.3 — ACL predeterminadas de objetos nuevos

1. SQL46 es una auditoría de solo lectura que desglosa las ACL por rol creador. Si confirma concesiones amplias para `postgres`, ejecutar SQL47 **primero en staging**.
2. SQL47 solo cambia defaults del rol `postgres` en `public`; deja `supabase_admin` intacto. También quita `MAINTAIN` y otros privilegios administrativos de las cuatro tablas compartidas actuales, conservando CRUD autenticado.
3. Ejecutar SQL48 (solo lectura) y exportar el resultado. Las filas `postgres:TABLES`, `postgres:SEQUENCES`, `GLOBAL_DEFAULT_ACL` y las cuatro `SHARED_TABLE` deben dar `PASS`.
4. `supabase_admin` aparece como `REVIEW_MANAGED_ROLE_DEFAULTS_UNCHANGED`; no modificar sus defaults con esta migración.
5. Completar las pruebas manuales de dos cuentas y cambio de sesión. No cerrar E87 hasta que SQL48 no presente `FAIL_*` y el recorrido runtime esté comprobado.
