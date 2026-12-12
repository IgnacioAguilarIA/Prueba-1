# AgendaFICH — E75: perfeccionamiento de paneles y navegación

## Alcance implementado

E75 agrega `css/149-layout-refinement-e75.css` y la carga después de E74. Los estilos están limitados a la presentación de la estructura superior, la navegación flotante y los paneles de Inicio.

### Elementos refinados

- Barra superior: superficie, borde, sombra y legibilidad de la marca/cuenta.
- Navegación flotante `#mobileNav`: superficie, borde, sombra, color de los destinos, estado activo, hover y transición.
- Encabezados del panel principal y fecha seleccionada.
- Resumen práctico del día (`.home-quick-item`).
- Tarjetas del resumen (`.dashboard-card`), títulos, textos auxiliares, chips, barras de progreso y acciones.
- Resumen semanal: días, día actual, indicadores y racha.
- Próximas actividades: estado actual, tiempo, título, tipo y elemento destacado.
- Centro de control: panel principal, tarjetas auxiliares, resumen compacto y acciones.

## Decisiones de compatibilidad

- Se confirmó en E72 que `#v32SectionNav` está oculto de forma global por `css/15-final-single-floating-nav.css`. E75 no intenta reactivarlo ni crea una navegación duplicada.
- Se mantiene `#mobileNav` con los mismos cinco botones y los atributos `data-v32-section` existentes.
- Se conserva el comportamiento de `body.light`.
- No se cambiaron posición, dimensiones, breakpoints, visibilidad, orden, eventos ni lógica de navegación.
- No se modificaron módulos JavaScript ni SQL.
- No se agregaron selectores para `#workoutPanel`, `#nutritionPanel` ni clases específicas de Entrenamiento/Alimentación.
- Se mantiene la regla existente de movimiento reducido.

## Validación

Ejecutar desde la raíz:

```bash
node --test tests/*.test.cjs
python tests/e75_layout_navigation_browser_audit.py
python tests/e74_components_browser_audit.py
python tests/e71_final_feedback_browser_audit.py
python tests/e10_professional_visual_audit.py
python tests/e6_mobile_viewport_audit.py
sha256sum -c E72-PROTEGIDOS.sha256
```

La auditoría E75 utiliza una fixture estática construida a partir de la estructura visual real del Inicio. No ejecuta la lógica de negocio ni autentica en Supabase.

## Capturas de referencia

- `../tests/artifacts/e75/e75-light-390px.png`
- `../tests/artifacts/e75/e75-dark-390px.png`
- `../tests/artifacts/e75/e75-light-1366px.png`
- `../tests/artifacts/e75/e75-dark-1366px.png`

Las capturas son de la fixture de validación y no incluyen datos reales de la cuenta.
