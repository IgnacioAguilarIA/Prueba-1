# E80 — Compactación del Centro de gestión y del editor de alimentos

## Objetivo

Reducir espacio vertical innecesario en Alimentación sin ocultar información esencial ni reducir las áreas táctiles. E80 se construye sobre E79 y mantiene aislada la capa de presentación.

## Centro de gestión

- Cabecera, resumen de cuatro indicadores, buscador y filtros con menor padding y separación.
- Indicadores compactos en dos columnas en móvil.
- Tarjetas con nombre, estado de calidad, resumen nutricional y acciones visibles.
- Origen, descripción de ingredientes y recetas relacionadas pasan a un `details/summary` accesible.
- La información secundaria sigue disponible; solo deja de ocupar espacio de manera permanente.

## Editor de alimentos personalizados

- Nombre y marca se agrupan en una grilla cuando el ancho lo permite.
- Los cinco campos nutricionales principales se mantienen visibles.
- Porción, preparación, categoría, densidad, pesos por unidad/porción e ingredientes quedan bajo “Porciones y datos adicionales”.
- En registros existentes la sección se abre automáticamente cuando encuentra metadatos opcionales no predeterminados.
- En alimentos nuevos se inicia plegada para reducir la carga visual inicial.
- Los campos originales se mueven dentro del DOM; no se recrean. Esto conserva IDs, valores, validaciones y listeners vinculados.
- Se conserva el aviso de calidad de E68 y su actualización ante cambios en macronutrientes.

## Protección técnica

El módulo `js/94-nutrition-density-food-editor-e80.js` solo reorganiza nodos de interfaz. No invoca métodos de persistencia ni modifica el payload de guardado. El observador limita el escaneo a inserciones que contengan el formulario o tarjetas de la biblioteca.

La hoja `css/154-nutrition-density-food-editor-e80.css` aplica los cambios visuales. Los selectores quedan limitados al modal de alimentos y al Centro de gestión de Alimentación.

## Archivos

- `js/94-nutrition-density-food-editor-e80.js`
- `css/154-nutrition-density-food-editor-e80.css`
- Referencias de carga en `index.html`
- Prueba Node: `tests/nutrition-density-food-editor-e80.test.cjs`
- Auditoría Chromium: `tests/e80_food_editor_density_browser_audit.py`

## Pruebas manuales sugeridas

Ver `tests/MANUAL-E80-ALIMENTACION-CHECKLIST.md`.
