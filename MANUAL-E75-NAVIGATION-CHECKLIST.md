# AgendaFICH — E75: checklist manual de aceptación

Las pruebas automatizadas son locales. Antes de considerar E75 aceptada, revisar también el despliegue habitual.

## Inicio y navegación

- [ ] Abrir Inicio en tema oscuro y tema claro.
- [ ] Confirmar que la barra flotante conserva los cinco destinos.
- [ ] Cambiar entre Inicio, Agenda, Calendario, Entrenamiento y Alimentación.
- [ ] Confirmar que el indicador activo acompaña la sección seleccionada.
- [ ] Confirmar que el menú no tapa botones importantes en el flujo real al desplazarse.
- [ ] Abrir Ajustes, búsqueda y recordatorios para comprobar que la barra superior mantiene sus acciones.

## Paneles de Inicio

- [ ] Revisar el resumen práctico, las tarjetas, el resumen semanal, la línea de próximas actividades y Centro de control.
- [ ] Verificar contenido largo y estados sin datos.
- [ ] Confirmar que los indicadores muestran los mismos valores que antes de E75.
- [ ] Confirmar que las acciones de las tarjetas siguen abriendo las secciones correctas.

## Dispositivos y accesibilidad

- [ ] Probar un celular pequeño (320–360 px) y uno grande (390–430 px).
- [ ] Probar tablet y escritorio.
- [ ] Verificar que no exista desplazamiento horizontal inesperado.
- [ ] Navegar con teclado y comprobar el foco visible.
- [ ] Verificar preferencia de movimiento reducido.

## Regresión funcional

- [ ] Registrar y editar una tarea.
- [ ] Cambiar de sección y volver a Inicio.
- [ ] Abrir Entrenamiento y comprobar una rutina sin modificar registros.
- [ ] Abrir Alimentación y comprobar comidas, recetas y planificación sin alterar datos.
- [ ] Confirmar que la sincronización se comporta igual que antes.

No ejecutar migraciones SQL: E75 no contiene cambios de base de datos.
