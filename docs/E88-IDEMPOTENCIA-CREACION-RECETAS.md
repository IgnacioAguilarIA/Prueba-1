# E87.8 — Idempotencia para crear recetas

## Alcance

Esta etapa corrige un riesgo de persistencia en Alimentación: si Supabase confirma la creación de una receta pero se pierde la respuesta HTTP, un reintento desde el mismo formulario no debe crear otra receta. La mejora se limita a la creación de recetas. Las actualizaciones de recetas existentes conservan su ruta previa. No se cambian comidas, historial nutricional, cálculos, planificación, despensa ni Entrenamiento.

## Cómo funciona

1. Cada formulario de creación recibe un UUID estable. Mientras el guardado no se confirme, los reintentos del mismo formulario reutilizan esa clave.
2. La fila almacena la clave y una huella SHA-256 del contenido que se intentó guardar.
3. Un índice único parcial garantiza una sola fila por `(user_id, creation_request_id)` sin cambiar las recetas históricas, que mantienen ambos campos en `NULL`.
4. Si el INSERT devuelve un error o lanza una excepción de red, el cliente consulta por usuario y clave. Si encuentra la fila y la huella coincide, devuelve esa receta como resultado recuperado.
5. Si la clave ya existe con otro contenido, el cliente informa el conflicto y no crea una segunda receta.
6. Una vez confirmado el guardado, se elimina la clave del formulario para que la siguiente receta reciba otra.

## Orden obligatorio en Supabase

**No publiques los archivos JavaScript de esta etapa antes de ejecutar la migración.**

1. Guardá una copia de seguridad habitual de la base antes de modificar el esquema.
2. En Supabase SQL Editor, ejecutá `sql/49-nutrition-recipe-creation-idempotency-e88.sql`. La migración es aditiva: agrega dos columnas anulables, una restricción de consistencia y un índice único parcial. No borra recetas ni modifica políticas RLS o grants.
3. Ejecutá `sql/50-nutrition-recipe-creation-idempotency-postcheck-e88.sql`. Deben resultar `true` todos estos campos: `recipe_table_exists`, `rls_enabled`, `user_id_not_null`, `key_column_ok`, `fingerprint_column_ok`, `unique_partial_index_ok`, `pair_constraint_ok` y `no_duplicate_keys`.
4. Si algún resultado es `false` o `NULL`, no publiques la nueva versión de la aplicación. Conservá el resultado y revisá el esquema antes de continuar.
5. Solo después de obtener todos los controles `true`, publicá los archivos de aplicación de E87.8.

## Archivos modificados o añadidos

- `js/49-nutrition-persistence.js`: incluye la clave y la recuperación de una inserción confirmada aunque se pierda la respuesta. Es el único archivo de la lista histórica de protegidos que cambia, por ser el módulo de persistencia propio de Alimentación.
- `js/101-nutrition-recipe-save-idempotency-e88.js`: asigna y conserva la clave estable en el formulario de recetas.
- `index.html`: renueva la versión de caché del módulo 49 y carga el nuevo helper al final de la secuencia de Alimentación.
- `sql/49-...sql` y `sql/50-...sql`: migración y comprobación posterior.

Los otros 277 archivos que figuraban en el manifiesto de protección E87.7 mantienen exactamente los mismos hashes. Esto incluye todos los archivos de Entrenamiento y el controlador compartido `js/03-inline-script-03.js`.

## Pruebas realizadas

La suite automatizada simula tanto un error devuelto por PostgREST como una excepción de red después de que el INSERT ya quedó confirmado. También verifica la huella, la unicidad por cuenta, el rechazo de una clave reutilizada con contenido diferente, la creación de una clave nueva tras un guardado confirmado, y el bloqueo de reintentos si cambia la cuenta mientras el formulario conserva una operación pendiente. Estas pruebas locales no sustituyen la ejecución de SQL49/50 en la instancia real.
