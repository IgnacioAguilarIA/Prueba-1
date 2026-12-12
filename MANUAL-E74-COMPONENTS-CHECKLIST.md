# Checklist manual E74 — componentes generales

Realizar primero en el despliegue de prueba o una copia del sitio. No modificar ni borrar datos reales durante estas pruebas.

## Tema y acceso
- [ ] Abrir la pantalla de acceso en tema oscuro y claro.
- [ ] Confirmar que la tarjeta, títulos, descripciones, etiquetas y campos tengan contraste suficiente.
- [ ] Cambiar entre «Iniciar sesión» y «Crear cuenta» y confirmar que la pestaña activa conserve el fondo azul y se lea correctamente.
- [ ] Completar los campos y probar sus mensajes de validación actuales; E74 no debe cambiar el comportamiento del formulario.

## Botones y campos
- [ ] Recorrer con Tab y Shift+Tab; todos los controles deben mostrar foco visible.
- [ ] Probar botones principales, secundarios, pequeños, cerrar y destructivos.
- [ ] Confirmar que los controles deshabilitados se distingan y no aparenten estar disponibles.
- [ ] Probar campos de texto, búsqueda, números, fechas y selects: el foco no debe tapar el contenido ni cambiar su valor.

## Modales y mensajes
- [ ] Abrir/cerrar los modales de Agenda, Calendario, Entrenamiento y Alimentación.
- [ ] Verificar encabezado, descripción, botón cerrar, campos y acciones.
- [ ] Confirmar que errores, éxitos y avisos mantienen sus textos y aparecen cuando corresponde.
- [ ] Confirmar que los cambios visuales no agregan ni eliminan mensajes ni disparan acciones.

## Dispositivos y accesibilidad
- [ ] Revisar 320–390 px, tablet y escritorio.
- [ ] Activar tema claro/oscuro sin recargar y comprobar que la preferencia continúe funcionando.
- [ ] Activar movimiento reducido en el sistema y confirmar que las transiciones se simplifican.
- [ ] Revisar zoom del navegador y contraste con modo de alto contraste cuando esté disponible.

## Regresión funcional
- [ ] Iniciar y cerrar un entrenamiento de prueba; revisar rutina, series, reps, peso, RIR, cronómetro y cancelación.
- [ ] En Alimentación, abrir el editor de comidas y probar búsqueda, cantidades, unidades y guardar/cancelar con una cuenta de prueba.
- [ ] Confirmar que no cambió la selección de día, navegación, guardado, estados de sincronización ni mensajes de error.
- [ ] Revisar la consola del navegador y que no aparezcan errores nuevos de CSS/JS.

E74 no requiere migraciones SQL. Las pruebas locales no sustituyen pruebas reales de Supabase, RLS ni sincronización entre dispositivos.
