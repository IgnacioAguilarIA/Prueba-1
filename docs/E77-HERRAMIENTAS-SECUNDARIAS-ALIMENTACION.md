# AgendaFICH E77 — Integración visual de herramientas secundarias de Alimentación

## Objetivo

Completar la unificación visual iniciada en E76 en herramientas de Alimentación que se abren desde paneles secundarios o se montan directamente en `document.body`. Se mantiene el diseño funcional y la lógica existente; el trabajo consiste en conectar sus variables de estilo heredadas con los tokens globales E73 y aplicar coherencia tipográfica, de superficies, estados, foco y controles táctiles.

## Cambios de ejecución

- Nuevo archivo: `css/151-nutrition-secondary-tools-e77.css`.
- Una referencia nueva en `index.html`, inmediatamente después de `css/150-nutrition-design-integration-e76.css`.
- Ningún módulo JavaScript modificado.
- Ningún archivo SQL modificado ni migración nueva.
- Las 150 hojas CSS que ya existían en E76 permanecen byte por byte idénticas.
- Se conservan los nombres de clases, identificadores, atributos y contenedores que utilizan los módulos actuales.

## Componentes alcanzados

- Compatibilidad de variables antiguas de estilo dentro de `#nutritionPanel` y los diálogos específicos de Alimentación.
- Disponibilidad de recetas respecto de la despensa (E46).
- Ayuda de vencimientos y recetas (E47).
- Planificador de cocina (E48) y controles de porciones (E49).
- Puente de revisión de compras (E51).
- Accesos de comidas habituales (E45), cuyo diálogo se monta fuera del panel nutricional.
- Preparación de recetas con inventario (E52), incluidos sus campos de fecha, estados y notificación.

Los botones principales de los diálogos E45/E52 usan un tono azul más oscuro para mantener contraste con texto blanco. Se normalizan botones secundarios y de cierre a un área táctil aproximada de 44 px. Los controles de fecha respetan `color-scheme` para que el icono nativo sea visible en ambos temas.

## Límites de alcance

E77 no cambia el cálculo de porciones, la consolidación de ingredientes, la lógica de inventario, la confirmación de preparación, el texto copiado, las exportaciones, los eventos, las llamadas a Supabase ni el comportamiento de cuenta/sesión. Tampoco cambia Entrenamiento.

La auditoría visual usa el HTML y las hojas CSS reales del proyecto, desactiva JavaScript y agrega datos ficticios. No inicia sesión ni llama a Supabase. Las auditorías funcionales existentes se ejecutan con sus fixtures locales, no con datos de producción.

## Ejecución de pruebas

Desde la raíz del proyecto:

```bash
node --test tests/*.test.cjs
python tests/e77_nutrition_secondary_tools_browser_audit.py
python tests/e76_nutrition_design_browser_audit.py
python tests/e75_layout_navigation_browser_audit.py
python tests/e74_components_browser_audit.py
python tests/e71_final_feedback_browser_audit.py
python tests/e10_professional_visual_audit.py
python tests/e6_mobile_viewport_audit.py
python tests/e45_meal_shortcuts_browser_audit.py
python tests/e46_pantry_recipe_browser_audit.py
python tests/e47_expiry_recipe_browser_audit.py
python tests/e48_kitchen_planner_browser_audit.py
python tests/e51_kitchen_shopping_handoff_browser_audit.py
python tests/e52_recipe_preparation_pantry_browser_audit.py
sha256sum -c E72-PROTEGIDOS.sha256
sha256sum -c E77-INTEGRIDAD.sha256
```

## Incidencia preexistente identificada en E49

La auditoría funcional `tests/e49_kitchen_portions_browser_audit.py` devuelve 20/22 tanto en E77 como en el ZIP E76 original. Los dos controles que no pasan son:

1. Consolidación de existencias compartidas y suma de faltantes en unidades base.
2. Copia de texto legible que incluye los faltantes y conserva las compras oficiales intactas.

Se verificó el mismo resultado 20/22 ejecutando el archivo de prueba contra E76. Por tanto, no es una regresión introducida por E77. No se modificó la lógica de esas operaciones en esta etapa visual; quedan señaladas para revisión funcional específica.

## Resumen de validación E77

Consultar `E77-VALIDACION.txt` para los resultados ejecutados y el alcance exacto de cada prueba. `E77-PROTEGIDOS.sha256` conserva la lista de 278 archivos protegidos de E72.
