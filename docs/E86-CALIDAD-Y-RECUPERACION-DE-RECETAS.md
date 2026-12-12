# E86 — Calidad por ingrediente y recuperación segura de recetas

## Objetivo

Hacer más claro qué información nutricional y de equivalencias tiene cada ingrediente de una receta, y reducir el riesgo de perder un borrador cuando la respuesta de guardado no se confirma.

## Detalle por ingrediente

El panel se inserta dentro del panel de calidad de recetas E53 y permanece plegado inicialmente. Al abrirlo presenta:

- Nombre del ingrediente.
- Procedencia disponible: `Mis alimentos`, `Catálogo` u origen registrado.
- Estado de calidad existente.
- Nutrientes que la ficha declara como no informados.
- Unidad y preparación.
- Equivalencia a gramos, solo si la API existente puede determinarla.

El resumen del panel informa total de ingredientes, alimentos propios, registros verificados, registros por revisar, nutrientes incompletos y equivalencias pendientes. La palabra `Verificado` representa una revisión del usuario, no una certificación externa.

## Recuperación del guardado

Cuando el estado existente de guardado informa que la receta no pudo guardarse, E86 agrega un aviso de recuperación. El editor se mantiene abierto y se ofrece descargar el borrador actual en formato JSON usando la interfaz de borrador E53 existente.

El archivo JSON:

- Incluye una marca de formato y versión.
- Incluye fecha de exportación.
- Conserva el borrador devuelto por E53.
- Indica expresamente que la descarga local no confirma una escritura en Supabase.

No hay reintento automático de guardado. Si la conexión se interrumpe, la operación puede haber llegado al servidor aunque el navegador no haya recibido confirmación. Por eso, antes de volver a guardar, se recomienda revisar `Mis recetas` y comprobar si la receta ya existe.

## Reintento de búsqueda

Cuando el estado del buscador de ingredientes identifica un error de consulta, E86 ofrece un botón que activa el botón de búsqueda ya existente. No se agrega una consulta nueva ni una ruta de escritura. El reintento queda deshabilitado cuando el navegador informa que está sin conexión y desaparece cuando el buscador reemplaza el estado de error.

## Tema oscuro

La aplicación usa `body.light` para activar el tema claro y deja el tema oscuro como estado por defecto. El CSS histórico E53 tenía reglas oscuras asociadas a `body.dark`, que no corresponden al contrato real. E86 corrige el aspecto del contenedor E53 únicamente dentro del editor avanzado de recetas, sin alterar el CSS histórico.

## Archivos

- JS: `js/99-nutrition-recipe-quality-recovery-e86.js`
- CSS: `css/160-nutrition-recipe-quality-recovery-e86.css`
- Prueba Node: `tests/nutrition-recipe-quality-recovery-e86.test.cjs`
- Auditoría Chromium: `tests/e86_recipe_quality_recovery_browser_audit.py`

## Límites

Las pruebas de E86 verifican la interfaz con datos ficticios y APIs simuladas. No verifican la instancia real de Supabase, permisos RLS ni el resultado remoto de una escritura. El módulo E86 no modifica operaciones de persistencia.
