# E87.10 — Buscador del centro de herramientas de Alimentación

## Qué cambia

Se agrega un campo de búsqueda al contenido del desplegable **Más herramientas**. Las herramientas ya existentes se filtran en su lugar, dentro de sus grupos actuales: Planificar, Preparar, Organizar y Consultar. No se crea un menú nuevo ni se duplican acciones.

La búsqueda reconoce el nombre y el texto accesible de cada botón, su ID y el título del grupo. Por precisión, no utiliza las descripciones generales del grupo como alias de cada botón. Por ejemplo, `despensa` encuentra Despensa, mientras que `compras` encuentra Lista de compras.

## Comportamiento

- El campo solo se muestra dentro de Más herramientas, respetando el estado inicialmente plegado.
- Al borrar el texto reaparecen las opciones.
- Escape limpia la búsqueda, pero no cierra el panel.
- Los resultados y el estado sin coincidencias se anuncian mediante una región `aria-live`.
- Se conservan los botones originales, sus IDs y sus manejadores.
- Se actualizan los filtros si otro módulo agrega herramientas dinámicamente.
- Los estilos están limitados a `#nutritionPanel #nutritionMoreTools`.

## Archivos

- `index.html`: dos referencias para cargar las capas E90.
- `css/166-nutrition-tool-search-e90.css`: presentación del buscador.
- `js/103-nutrition-tool-search-e90.js`: filtrado local de botones existentes.

## Seguridad y datos

El módulo no accede a Supabase, no modifica el almacenamiento, no consulta alimentos ni recetas y no efectúa operaciones de guardado/eliminación. No requiere SQL.

## Pruebas

- Node: 473/473.
- Sintaxis JavaScript: 103/103.
- Navegador E90: 128/128, cuatro anchos y temas claro/oscuro.
- Regresiones E15, E77, E79 y E89: aprobadas.
- Archivos protegidos: 278/278.

Ver `E87.10-VALIDACION.txt` y `tests/MANUAL-E90-HERRAMIENTAS-CHECKLIST.md`.
