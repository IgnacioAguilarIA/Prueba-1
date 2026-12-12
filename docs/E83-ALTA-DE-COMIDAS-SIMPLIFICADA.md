# E83 — Alta de comidas simplificada

## Objetivo

Reducir los pasos repetitivos al crear una comida desde cero. La persona debe poder agregar varios ingredientes en una sola sesión de edición y mantener el borrador hasta utilizar el botón de guardado original.

## Recorrido

### Comida nueva

El módulo E83 envuelve `window.openNutritionModal` sin cambiar sus argumentos ni su valor de retorno. Cuando se abre una comida nueva (`meal` nulo) y no se trata de una recuperación de borrador, espera a que el modal esté visible, expande el catálogo si hace falta y enfoca `#nutritionFoodSearch`.

### Alta de un ingrediente

El catálogo original sigue calculando cantidad, equivalencia, nutrientes y snapshot. E83 escucha `agenda:nutrition-food-added` y espera brevemente para que los accesos rápidos existentes registren el alimento reciente. Luego:

- limpia la búsqueda y cancela cualquier búsqueda anterior pendiente mediante el evento `input`;
- restablece cantidad a 100 g y preparación a “No especificado”;
- oculta la ficha y las acciones de la selección ya agregada;
- deshabilita aplicar/guardar hasta que se elija otro alimento;
- expone `null` desde el getter público `AgendaFoodCatalog.getSelectedFood()` hasta que el catálogo emita una nueva selección;
- conserva intacta la lista pendiente que devuelve `getPendingMealFoods()`;
- enfoca y desplaza el modal para que el buscador quede visible.

El módulo histórico conserva su estado interno y sus métodos originales. El puente de compatibilidad solamente ordena la presentación/API pública durante el intervalo entre ingredientes; la siguiente selección vuelve a activar el getter y la ficha original.

### Botón “Agregar alimento” del constructor

El controlador histórico usa un toggle. E83 instala un listener de captura únicamente sobre `#nutritionMealBuilderAdd`, detiene el handler de toggle para ese botón y abre el catálogo si estaba cerrado. Si ya estaba abierto, solo devuelve el foco al buscador. El resto de los botones y eventos no se interceptan.

### Edición y recuperación

Si `openNutritionModal` recibe un objeto de comida, E83 no fuerza la apertura del catálogo. Tampoco altera el flujo cuyo título contiene “Recuperar borrador”.

## Unidades y equivalencias

No se agregan conversiones estimadas. Se mantiene el contrato de `AgendaNutritionData`/`AgendaFoodCatalog`:

- `g`: unidad base disponible.
- `ml`: requiere densidad `g/ml` positiva.
- `unit`: requiere gramos por unidad conocidos.
- `portion`: requiere gramos por porción conocidos.

El texto de ayuda explica estas condiciones; no crea ni infiere equivalencias.

## Persistencia

E83 no ejecuta `persistMealItems`, no realiza consultas ni escribe directamente en Supabase o `localStorage`. Los ingredientes permanecen en el borrador estructurado existente. La comida se persiste por el botón original **Guardar comida**, con sus validaciones, control de doble envío e idempotencia.

El módulo de catálogo preexistente puede guardar/actualizar alimentos propios mediante `saveUserFood` si el proveedor está configurado. Ese comportamiento ya existía en E82 y no se altera en esta etapa.

## Archivos y alcance

- Nuevo: `js/96-nutrition-meal-entry-assistant-e83.js`.
- Nuevo: `css/157-nutrition-meal-entry-assistant-e83.css`, limitado a `#nutritionOverlay`.
- Modificado: `index.html`, para cargar la capa E83.
- Sin cambios: `js/47-nutrition-food-catalog.js`, `js/52-nutrition-meal-builder.js`, demás módulos JS, CSS anteriores, SQL y `sw.js`.
- Entrenamiento no recibe cambios.

## Limitaciones de validación

Los tests de navegador cargan los módulos reales del catálogo/constructor y usan proveedores locales para aislar el recorrido. No verifican cuentas reales de Supabase, reglas RLS de producción ni sincronización entre dispositivos.
