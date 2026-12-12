# E78 — Checklist manual para probar el Plan de cocina

Usar primero una cuenta de prueba o datos que se puedan volver a crear. No confirmar operaciones de inventario o compras sobre datos reales hasta revisar la vista previa.

## Antes de empezar

- [ ] Abrir Alimentación y entrar a las herramientas de planificación.
- [ ] Abrir el Plan de cocina.
- [ ] Probar el tema claro y el tema oscuro.
- [ ] Probar en un celular y, si es posible, en escritorio.

## Resultado del plan

- [ ] Seleccionar dos o más recetas que compartan algún ingrediente.
- [ ] Ajustar las porciones de una receta.
- [ ] Calcular el plan y comprobar que aparecen las cuatro tarjetas: Recetas, Totalmente cubiertos, Faltantes y Por revisar.
- [ ] Comprobar que la barra y el texto de cobertura muestran `cubiertos / requisitos medibles`.
- [ ] Verificar que cambiar receta o porciones obliga a recalcular y no deja resultados antiguos presentados como actuales.

## Filtros

- [ ] En Todo, ver todos los faltantes y elementos por revisar.
- [ ] En Faltantes, comprobar que solo quedan ingredientes con cantidad faltante.
- [ ] En Por revisar, comprobar que quedan solo los elementos cuya cantidad/unidad no puede calcularse con fiabilidad.
- [ ] Volver a Todo y confirmar que las cantidades y los indicadores no cambiaron.
- [ ] Comprobar que un filtro sin elementos queda deshabilitado.

## Copia, CSV y lista oficial

- [ ] Copiar el resumen y comprobar que se entiende qué ingrediente falta y cuánto.
- [ ] Descargar el CSV y abrirlo para comprobar los ingredientes y cantidades.
- [ ] Comprobar que copiar/descargar no modifica la despensa ni la lista oficial.
- [ ] Abrir Revisar en lista oficial de compras y comprobar la vista previa.
- [ ] Cancelar la vista previa y comprobar que no se agregó nada.
- [ ] Solo confirmar una operación de prueba si se desea comprobar el flujo oficial de compras.

## Estados y regresión

- [ ] Probar una receta con cantidad/unidad desconocida y comprobar que aparece en Por revisar, no como disponible.
- [ ] Comprobar que un lote vencido no se suma como existencia disponible.
- [ ] Cerrar y volver a abrir el asistente; el cálculo anterior no debe mostrarse como vigente.
- [ ] Cambiar de cuenta (si hay una segunda cuenta de prueba) y verificar que no queden resultados de la cuenta anterior.
- [ ] Volver a Inicio y abrir Entrenamiento; verificar que sigue funcionando como antes.

## Reportar cualquier diferencia

Anotar resolución, tema, receta seleccionada, cantidades observadas y si el problema ocurre antes o después de presionar Calcular. No pegar tokens ni datos privados de cuenta.
