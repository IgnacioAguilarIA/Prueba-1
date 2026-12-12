# E85 — Mis alimentos, recetas e historial

## Propósito

Reducir los pasos para reutilizar ingredientes personales en recetas y hacer más clara la procedencia de cada resultado, sin sustituir los mecanismos existentes de búsqueda, edición, persistencia o historial.

## Acceso rápido a Mis alimentos

Al abrir el editor de recetas, E85 agrega un bloque con hasta seis alimentos personales recientemente actualizados. Los registros se consultan mediante `AgendaNutritionData.loadUserFoods()`, que ya aplica el ámbito de cuenta. E85 verifica además que el identificador de usuario siga siendo el mismo cuando termina la carga; un resultado de una cuenta anterior no se representa en la sesión nueva.

Al seleccionar un alimento rápido:

1. El nombre se coloca en el buscador de ingredientes existente.
2. Se dispara el botón de búsqueda ya existente.
3. La resolución de la ficha sigue utilizando la búsqueda local primero (`searchWithLocalFirst`).
4. El usuario elige el resultado que se incorpora mediante el editor original.

El acceso rápido no inserta alimentos ni ingredientes por sí solo y no guarda la receta.

## Procedencia y filtros

Los resultados se identifican visualmente como `Mis alimentos`, `Catálogo` o `Fuente externa`. Los filtros Todos / Mis alimentos / Catálogos ocultan temporalmente resultados ya renderizados; no modifican la respuesta del proveedor ni el contenido de la receta.

El estado de calidad se presenta de manera conservadora. Un registro con fuente completa, pero aún no verificado por el usuario, no recibe la etiqueta `Verificado`. La ausencia de fibra se muestra como `Fibra no informada` cuando ese es el único nutriente pendiente.

## Confirmación de ingredientes repetidos

E85 normaliza mayúsculas, espacios y tildes para detectar una coincidencia por nombre. Si ya existe un ingrediente con ese nombre en la receta, la primera activación se detiene y muestra una advertencia. La segunda activación explícita permite agregar otra aparición. Esto evita duplicaciones accidentales sin impedir recetas que intencionalmente repitan el mismo alimento con preparaciones o cantidades distintas.

La detección es una ayuda de interfaz, no una fusión de registros. No modifica el catálogo ni la persistencia.

## Historial por alimento

Las tarjetas de la biblioteca personal y las sugerencias de posibles duplicados incorporan un botón Historial. Este botón utiliza `AgendaNutritionFoodQualityHistoryE58.open()` con el identificador del alimento y el usuario esperado. La biblioteca se cierra antes de abrir el historial, evitando que dos modales compitan por Escape o el foco.

E85 no crea tablas, eventos de historial ni snapshots nuevos.

## Archivos

- `js/98-nutrition-recipe-library-integration-e85.js`: acceso rápido, etiquetas, filtros, guardia de duplicados y delegación al historial.
- `css/159-nutrition-recipe-library-integration-e85.css`: estilos aislados y responsive de E85.
- `tests/nutrition-recipe-library-integration-e85.test.cjs`: contratos y reglas puras.
- `tests/e85_recipe_library_integration_browser_audit.py`: auditoría de navegador con datos de prueba.

## Límites de la validación

Las pruebas de E85 ejercitan una interfaz realista con respuestas locales simuladas; no validan credenciales, políticas RLS, sincronización ni guardado contra un proyecto de Supabase en producción. Los flujos de guardado continúan delegados en los módulos existentes.
