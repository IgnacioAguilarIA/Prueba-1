# Checklist manual E77 — Herramientas secundarias de Alimentación

Estas pruebas deben hacerse en la instalación conectada a la cuenta de prueba. E77 no requiere migraciones SQL.

## Presentación

- [ ] Abrir Alimentación en tema claro y oscuro.
- [ ] Abrir “Mis comidas habituales”; revisar encabezado, tarjetas, campo de nombre, acciones y cierre.
- [ ] Abrir “Disponibilidad de recetas” desde Mis recetas.
- [ ] Consultar la ayuda de vencimientos y recetas.
- [ ] Abrir el Planificador de cocina y el ajuste de porciones.
- [ ] Abrir la revisión o transferencia a compras.
- [ ] Abrir “Preparar receta”; revisar fecha, porciones, peso opcional, notas, vista previa e ingredientes.
- [ ] Comprobar que el ícono del selector de fecha se ve en ambos temas.
- [ ] Comprobar que el contenido de los diálogos se puede desplazar hasta sus acciones finales en pantallas pequeñas.
- [ ] Repetir en un ancho aproximado de 320–390 px y en escritorio.

## Comportamiento que debe conservarse

- [ ] Guardar y volver a cargar una comida habitual.
- [ ] Aplicar una comida habitual al borrador y confirmar el guardado solo desde el editor original.
- [ ] Consultar disponibilidad de una receta sin modificar el inventario.
- [ ] Calcular el plan de cocina y ajustar porciones sin alterar las recetas originales.
- [ ] Comprobar que la revisión de compras no cambia la lista oficial hasta la acción explícita correspondiente.
- [ ] En preparación de receta, revisar la vista previa antes de confirmar.
- [ ] Solo confirmar una preparación real; verificar el historial y los movimientos de inventario devueltos por el servidor.
- [ ] Cerrar y volver a abrir los diálogos; verificar que no queden capas bloqueando la pantalla.
- [ ] Confirmar que Entrenamiento, navegación y otras secciones continúan funcionando.

## Sincronización y cuenta

- [ ] Repetir las pruebas con dos cuentas de prueba diferentes y confirmar que cada una ve solamente sus propios datos.
- [ ] Guardar una comida habitual en la cuenta A y comprobar que no aparezca en la cuenta B.
- [ ] Validar la sincronización desde un segundo dispositivo.
- [ ] Verificar que cualquier operación de preparación muestre confirmación únicamente después de que Supabase confirme la transacción.

No marcar como verificados en producción los puntos de cuenta, inventario o sincronización a partir de las auditorías estáticas de Chromium.
