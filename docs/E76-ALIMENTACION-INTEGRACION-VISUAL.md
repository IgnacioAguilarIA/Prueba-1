# AgendaFICH E76 — Integración visual de Alimentación

## Objetivo

Completar una parte de la renovación visual concentrándose primero en Alimentación, tal como se acordó después de E75. E76 no reconstruye el panel ni cambia los flujos existentes: conecta el sistema de diseño general E73–E75 con los estilos nutricionales que ya estaban implementados en etapas anteriores.

## Qué se modificó

- Se agregó `css/150-nutrition-design-integration-e76.css`.
- Se agregó una única referencia a esa hoja en `index.html`, después de E75.
- Los tokens `--n11-*` usados por los componentes de Alimentación ahora se vinculan con los tokens `--af-*` de E73, incluidos los temas claro y oscuro.
- Se armonizaron las superficies, bordes, sombras y colores de resumen diario, indicadores de planificación/consumo, selector semanal, pestañas de comida, grupos de herramientas, tarjetas de comidas, objetivos y formularios nutricionales.
- Los modales específicos de Alimentación mantienen sus propios selectores, desplazamiento y dimensiones responsive. No se cambiaron las dimensiones estructurales ni el comportamiento de los formularios.
- Se unificaron estados de foco, hover, movimiento reducido y bordes en modo de contraste forzado dentro de los contenedores de Alimentación.
- Se corrigió `tests/e6_mobile_viewport_audit.py` para que quite el query string `?v=...` al localizar hojas CSS. Antes, el fixture omitía CSS versionado al construir las pruebas; ahora incluye las hojas actuales de E73, E74, E75 y E76.
- Se agregó `tests/e76_nutrition_design_browser_audit.py`, que revisa la integración de tokens, tarjetas, selector semanal, pestañas, modales, campos, foco y movimiento reducido.

## Qué no se modificó

- No se modificó ni agregó ningún módulo JavaScript.
- No se modificó ni agregó ningún archivo SQL.
- No se modificaron las 149 hojas CSS existentes; E76 agrega una hoja nueva.
- No se alteraron IDs HTML existentes, atributos `data-*`, eventos, funciones, cálculos, validaciones, mecanismos de guardado, sincronización ni navegación.
- No se cambió ninguna regla ni selector de Entrenamiento.
- No se requiere ejecutar SQL ni realizar cambios en Supabase.

## Verificaciones

Las auditorías de navegador usan el HTML real y hojas CSS locales con JavaScript desactivado. Los datos de comida de E76 son ficticios y sirven únicamente para mostrar y medir las tarjetas. Las pruebas no autentican en Supabase ni certifican sincronización de producción.

Para repetir las verificaciones desde la raíz del proyecto:

```bash
node --test tests/*.test.cjs
python tests/e76_nutrition_design_browser_audit.py
python tests/e75_layout_navigation_browser_audit.py
python tests/e74_components_browser_audit.py
python tests/e71_final_feedback_browser_audit.py
python tests/e10_professional_visual_audit.py
python tests/e6_mobile_viewport_audit.py
sha256sum -c E72-PROTEGIDOS.sha256
sha256sum -c E76-INTEGRIDAD.sha256
```

## Alcance pendiente

E76 es una integración visual. La experiencia de uso real —buscar un alimento, modificar cantidades, diferenciar preparación cruda/cocida, guardar, cerrar y volver a abrir— debe comprobarse en la instalación conectada. Esta entrega no declara verificados esos procesos contra una instancia real de Supabase.
