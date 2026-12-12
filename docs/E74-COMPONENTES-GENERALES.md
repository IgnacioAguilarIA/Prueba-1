# AgendaFICH — E74: modernización de componentes generales

## Alcance implementado

E74 agrega `css/148-component-system-e74.css` y lo carga después de los tokens E73. La capa aplica una primera unificación visual a componentes comunes:

- Foco de teclado visible y consistente.
- Transiciones discretas, estados hover/active y estados disabled para botones comunes.
- Superficie, borde, texto y sombra del acceso.
- Contraste de etiquetas y campos de formulario en tema oscuro y claro.
- Acciones secundarias y destructivas con colores semánticos.
- Superficies de tarjetas generales del Inicio y panel del Calendario.
- Superficie, sombra y overlay de los modales estándar.
- Mensajes de éxito/error y avisos de advertencia.
- Respeto por `prefers-reduced-motion` y `forced-colors`.

## Límites para proteger funcionalidad

- No se modificó ningún módulo JavaScript ni archivo SQL.
- No se cambiaron IDs, atributos `data-*`, etiquetas, textos, eventos, cálculos, validaciones ni contratos de persistencia.
- Se conservaron dimensiones/padding/anchos/estructura de los controles; los cambios se limitan a colores, bordes, sombras, foco y transiciones.
- No se aplicaron selectores generales a todos los `button`, `.card` o `.modal` personalizados. Los diálogos sin la estructura `.overlay > .modal` mantienen sus estilos específicos.
- No se reemplazó el mecanismo de tema: continúa siendo `body.light`.
- Los archivos protegidos de E72 se verifican contra `E72-PROTEGIDOS.sha256`.

## Validación

Ejecutar desde la raíz:

```bash
node --test tests/*.test.cjs
python tests/e74_components_browser_audit.py
python tests/e71_final_feedback_browser_audit.py
python tests/e10_professional_visual_audit.py
sha256sum -c E72-PROTEGIDOS.sha256
```

La auditoría Chromium E74 usa una fixture de componentes comunes en tema claro/oscuro y anchos de 320, 390, 768 y 1366 px. Comprueba estados visuales, foco de teclado, movimiento reducido y ausencia de desbordamiento. Es una prueba visual local; no conecta con Supabase ni sustituye la comprobación manual en el despliegue.
