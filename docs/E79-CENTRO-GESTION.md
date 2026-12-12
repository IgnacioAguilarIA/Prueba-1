# E79 — Centro de gestión de alimentos y recetas

## Objetivo

Ofrecer un punto de entrada dentro de Alimentación que permita revisar la biblioteca personal sin sustituir los administradores existentes ni alterar el modelo de datos.

## Acceso

El botón **Centro de gestión** se encuentra junto a los accesos existentes del constructor de comidas. Su contenedor se crea bajo demanda y usa identificadores/clases exclusivos `e79-library-*`.

## Datos y aislamiento

El módulo reutiliza exclusivamente los proveedores existentes:

- `AgendaNutritionData.loadUserFoods()`
- `AgendaNutritionData.loadRecipes()`

Antes de presentar el resultado compara el identificador de la cuenta capturado al iniciar la consulta con el usuario activo al terminarla. Un cambio de cuenta invalida la respuesta pendiente. El módulo no crea un segundo almacén local ni replica las escrituras de otros editores.

## Información presentada

### Resumen

- Cantidad de alimentos propios.
- Cantidad de recetas guardadas.
- Alimentos cuyo origen o datos requieren revisión.
- Posibles coincidencias para comprobar.

### Búsqueda y filtros

La búsqueda normaliza tildes, mayúsculas y espacios y contempla nombre, marca, receta, ingredientes y notas. Los filtros son Todo, Alimentos, Recetas, Alimentos por revisar y Posibles duplicados.

### Calidad y procedencia

Las etiquetas diferencian registros verificados por el usuario, datos provenientes de una fuente aún no comprobada, carga manual pendiente, información incompleta y registros históricos cuyo origen no consta. Un dato ausente se muestra como `—`, no como cero. La ausencia de fibra se trata separadamente de la falta de nutrientes principales.

### Relaciones

La relación de un alimento con una receta es una coincidencia normalizada del nombre de ingrediente. Es un acceso de ayuda y no un vínculo persistido. No se infiere equivalencia entre marcas, preparación ni composición nutricional.

### Posibles duplicados

Se reutiliza el clasificador de calidad E54, aplicando además restricciones para no etiquetar como duplicados variantes de marca conocidas, estado de preparación o unidad. El resultado es una sugerencia para revisar manualmente; no existe acción de fusionar ni eliminar en este módulo.

## Acciones delegadas

- **Editar alimento** usa `AgendaNutritionAdvanced.openCustomFood()`.
- **Gestionar todos los alimentos** usa `AgendaNutritionAdvanced.openUserFoods()`.
- **Gestionar todas las recetas** usa `AgendaNutritionAdvanced.openRecipes()`.

La extensión cierra el panel y deriva la acción al editor existente. No implementa una ruta paralela de edición o guardado.

## Accesibilidad y diseño

El modal incluye nombre y descripción accesibles, región de estado `aria-live`, foco inicial, ciclo de foco, Escape, cierre por fondo, restauración del foco anterior y restauración del overflow de la página. El CSS está acotado a `e79-library-*` y a su botón de entrada. Contempla tema claro/oscuro, 320 px en adelante, `prefers-reduced-motion` y `forced-colors`.

## Fuera de alcance

- No fusiona ni elimina alimentos.
- No modifica recetas ni ingredientes.
- No altera historial, snapshots, consumo o planificación.
- No escribe en inventario ni lista de compras.
- No cambia cálculos nutricionales.
- No agrega consultas ni migraciones SQL.
- No implementa Harris-Benedict ni objetivos de déficit/superávit calórico.

## Pruebas

La auditoría automatizada está en `tests/e79_nutrition_library_browser_audit.py`; las pruebas unitarias, en `tests/nutrition-library-hub-e79.test.cjs`. El checklist manual está en `tests/MANUAL-E79-CENTRO-GESTION-CHECKLIST.md`.
