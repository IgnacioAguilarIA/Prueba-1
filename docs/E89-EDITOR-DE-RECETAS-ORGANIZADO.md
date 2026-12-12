# E89 — Organización guiada del editor de recetas

## Objetivo

Reducir la carga visual al crear una receta, especialmente en teléfonos, dando prioridad al nombre, las porciones y la búsqueda de ingredientes. La información complementaria sigue disponible, pero se presenta en un bloque opcional.

## Comportamiento

- El orden principal es: resumen existente, nombre, porciones, búsqueda y selección de ingredientes, revisión de calidad, detalles opcionales, estado y acciones.
- La búsqueda y el listado de ingredientes permanecen dentro del mismo formulario y conservan sus IDs y eventos existentes.
- En móvil, al crear una receta nueva, los detalles opcionales comienzan plegados.
- Los detalles opcionales incluyen notas, instrucciones, tiempos de preparación/cocción y peso final.
- En escritorio, los detalles opcionales permanecen abiertos.
- Al editar una receta que ya contiene datos opcionales, el bloque se abre automáticamente para no ocultar información existente.
- Todos los campos conservan sus IDs originales y siguen dentro del formulario; el cambio no crea una ruta alternativa de guardado.
- El guardado continúa delegándose al recorrido existente con idempotencia E88.

## Archivos de aplicación

- `css/165-nutrition-recipe-editor-layout-e89.css` (nuevo): presentación acotada al modal de recetas.
- `js/102-nutrition-recipe-editor-layout-e89.js` (nuevo): reordena nodos existentes cuando se monta el formulario.
- `index.html`: incorpora la hoja CSS y el módulo nuevos.

## Límites

No se reemplazan IDs, controles, nombres de campos, cálculos, eventos, callbacks, proveedores de datos ni funciones de persistencia. No se modifican cantidades, equivalencias, snapshots, alimentos, comidas, planificación, despensa, historial ni la estructura de Supabase. No se requiere migración SQL adicional. No se modifican Entrenamiento, el controlador compartido ni los estilos globales de otras secciones.

## Verificación automatizada

- Suite Node: 470/470.
- Sintaxis JavaScript: 102/102.
- Auditoría E89 del editor guiado en navegador: 8/8.
- Auditoría E25 del editor de recetas: 5/5.
- Auditoría E53 de calidad nutricional: 7/7.
- Auditoría E85 de biblioteca y alimentos personales: 20/20.
- Auditoría E86 de calidad y recuperación: 11/11.
- Auditoría E24 del editor seguro: 8/8.
- Manifiesto de archivos protegidos: 278/278 hashes coincidentes.

Las pruebas de navegador usan fixtures locales y no sustituyen una prueba manual desde la aplicación conectada a la cuenta real.
