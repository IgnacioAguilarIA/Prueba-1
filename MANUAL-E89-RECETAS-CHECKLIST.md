# Checklist manual E89 — Editor de recetas

Probar primero en una copia de la aplicación y con una receta de prueba.

## Teléfono — crear una receta

- [ ] Abrir Alimentación y entrar en crear receta.
- [ ] Confirmar que aparecen primero nombre, porciones y búsqueda de ingredientes.
- [ ] Confirmar que «Detalles opcionales» empieza cerrado para una receta nueva.
- [ ] Buscar un alimento y agregarlo.
- [ ] Agregar un segundo alimento y comprobar que ambos aparecen en la lista.
- [ ] Cambiar las cantidades y comprobar que los valores se mantienen al plegar/desplegar detalles opcionales.
- [ ] Abrir «Detalles opcionales» y completar notas, instrucciones y tiempos.
- [ ] Guardar y comprobar que la receta aparece una sola vez en Mis recetas.

## Teléfono — editar una receta existente

- [ ] Abrir una receta que tenga notas, instrucciones o peso final.
- [ ] Confirmar que «Detalles opcionales» se abre automáticamente.
- [ ] Comprobar que todos los datos anteriores siguen presentes.
- [ ] Cambiar un campo y guardar.
- [ ] Confirmar que se actualizó la receta existente y no se creó otra.

## Escritorio

- [ ] Abrir el editor de recetas.
- [ ] Confirmar que los detalles opcionales permanecen abiertos.
- [ ] Buscar, agregar y quitar ingredientes.
- [ ] Comprobar que el modal no tiene desplazamiento horizontal ni controles superpuestos.

## Regresión

- [ ] Cerrar el editor sin guardar y comprobar que no se creó una receta.
- [ ] Confirmar que la búsqueda de alimentos, Mis alimentos y los resultados siguen disponibles.
- [ ] Confirmar que la revisión de calidad nutricional sigue presente.
- [ ] Comprobar el flujo normal de guardado E88 que quedó habilitado por la migración SQL49/SQL50.
- [ ] Revisar Alimentación y Entrenamiento después de navegar entre secciones.

La etapa E89 no agrega SQL ni modifica el esquema de Supabase. La habilitación de la idempotencia E88 depende de la migración y postcheck SQL49/SQL50 realizados previamente.
