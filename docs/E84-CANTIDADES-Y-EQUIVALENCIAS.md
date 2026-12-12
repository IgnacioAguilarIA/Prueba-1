# E84 — Cantidades legibles, unidades y equivalencias

## Objetivo

Resolver el problema informado en el campo editable de gramos: en algunos tamaños de pantalla el número quedaba demasiado comprimido por la distribución conjunta del campo numérico y el selector de unidad. E84 mejora la dimensión y disposición del control en el catálogo, en cada ingrediente del constructor y en el editor de recetas.

## Cambios de interfaz

### Catálogo de alimentos

- Hasta 420 px: el input de cantidad ocupa una fila completa; el selector de unidad pasa a la fila siguiente.
- El input mantiene un mínimo de 60–62 px de altura y tipografía de aproximadamente 20 px.
- Los botones rápidos existentes −/+ quedan en dos columnas de ancho completo.
- En pantallas mayores, número y unidad vuelven a mostrarse lado a lado.

### Constructor de comidas

- Hasta 620 px, cada ingrediente usa una disposición vertical: datos del alimento, campo numérico, total/estado y acciones.
- El input de cantidad ocupa el ancho disponible y muestra con claridad valores decimales.
- Se preservan los eventos `input` y `change` del constructor. Al editar, el borrador mantiene `quantity` y recalcula su snapshot `quantity_in_grams` según la función existente.
- No se introduce una escritura adicional al guardar ni se altera el momento en que el usuario confirma la comida.

### Equivalencias de alimentos personalizados

Los campos existentes de densidad, peso por unidad y peso por porción permanecen en el mismo formulario y con los mismos IDs. Se agrupan en un desplegable opcional para reducir ruido visual. Si un alimento ya tiene equivalencias guardadas, el desplegable se abre automáticamente al editarlo.

No se agregan conversiones supuestas. La disponibilidad de ml/unidad/porción continúa condicionada a las equivalencias positivas existentes.

### Editor de recetas

Se mejora la legibilidad del input de cantidad y se conserva la búsqueda local prioritaria para reutilizar alimentos de la biblioteca personal.

## Archivos de implementación

- `css/158-nutrition-quantity-equivalence-e84.css`: estilos limitados a `#nutritionOverlay` y `#nutritionAdvancedModal`.
- `js/97-nutrition-quantity-equivalence-e84.js`: ayudas y agrupación de campos existentes; no contiene lógica de guardado, cálculos o consultas.
- `index.html`: referencia de carga E84.

## Medidas verificadas en Chromium

| Viewport | Catálogo: ancho x alto | Constructor: ancho x alto | Tema |
|---:|---:|---:|---|
| 320 px | 173 x 60 px | 201 x 62 px | claro y oscuro |
| 390 px | 233 x 62 px | 259 x 62 px | claro y oscuro |
| 768 px | 348 x 56 px | 123 x 52 px | claro y oscuro |
| 1366 px | 406 x 56 px | 151 x 52 px | claro y oscuro |

Los anchos corresponden al fixture de prueba local, no a todas las combinaciones posibles de navegador y contenido. En móvil el campo ocupa la fila completa; el valor se probó con `125.5` y se verificó que el snapshot de gramos pase a `125.5` para un alimento medido en gramos.

## Límites

- Las auditorías usan Chromium local con proveedores simulados; no verifican la instancia real de Supabase.
- No se cambian consultas, tablas, políticas, migraciones, cálculos nutricionales compartidos ni módulos de Entrenamiento.
- E84 conserva `js/47-nutrition-food-catalog.js`, `js/49-nutrition-persistence.js` y `js/52-nutrition-meal-builder.js` sin modificaciones.
