# E79 — Checklist manual del Centro de gestión

## Antes de probar

- [ ] Conservar E78 como respaldo.
- [ ] Instalar la distribución completa E79 manteniendo la estructura de carpetas.
- [ ] Iniciar sesión con una cuenta que tenga alimentos propios y recetas.
- [ ] Probar primero con datos de prueba o una cuenta no crítica.

## Apertura y resumen

- [ ] Abrir Alimentación y localizar **Centro de gestión** junto al constructor de comidas.
- [ ] Abrir el centro y confirmar que aparecen alimentos propios, recetas, datos por revisar y posibles duplicados.
- [ ] Comparar los contadores con los registros existentes de esa cuenta.
- [ ] Verificar un alimento verificado, uno manual sin revisar, uno de fuente pendiente y uno incompleto.
- [ ] Confirmar que un nutriente desconocido aparece como `—`, no como cero.

## Búsqueda y filtros

- [ ] Buscar por nombre de alimento.
- [ ] Buscar por marca.
- [ ] Buscar por nombre de receta.
- [ ] Buscar por nombre de ingrediente.
- [ ] Cambiar entre Todo, Alimentos, Recetas y Alimentos por revisar.
- [ ] Abrir Posibles duplicados y comprobar que se presentan como sugerencias.
- [ ] Usar Limpiar y confirmar que se restablecen búsqueda y filtro.

## Acciones delegadas y no escritura

- [ ] Editar un alimento y comprobar que se abre el editor habitual.
- [ ] Cerrar/cancelar ese editor sin guardar y comprobar que el centro no creó otro registro.
- [ ] Usar Gestionar todos los alimentos y comprobar que abre el gestor existente.
- [ ] Usar Gestionar todas las recetas y comprobar que abre Mis recetas.
- [ ] Confirmar que abrir el centro no fusiona, elimina ni modifica datos.

## Cuenta y accesibilidad

- [ ] Cerrar con el botón X.
- [ ] Cerrar con Escape.
- [ ] Cerrar haciendo clic en el fondo.
- [ ] Confirmar que el desplazamiento de la página se restaura.
- [ ] Abrirlo y cambiar de cuenta mientras carga; no deben aparecer datos de la cuenta anterior.
- [ ] Navegar con Tab y Shift+Tab y verificar que el foco queda dentro del modal.
- [ ] Revisar tema claro y oscuro.
- [ ] Revisar 320, 360, 390, 768 y escritorio; no debe existir desbordamiento horizontal.

## Regresión del resto de la aplicación

- [ ] Abrir Inicio y cambiar entre las cinco secciones.
- [ ] Entrar en Entrenamiento y verificar rutinas, registro y controles sin cambiar nada.
- [ ] En Alimentación, abrir una comida existente y un editor de receta.
- [ ] Verificar que el historial y el consumo conservan sus datos.
- [ ] Revisar consola del navegador por errores nuevos.

## Importante

Las pruebas locales no sustituyen estas comprobaciones con la cuenta real. No ejecutar SQL por E79: esta etapa no incorpora migraciones.
