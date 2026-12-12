# Checklist manual E83 — Alta de comidas

Probar en una cuenta de ensayo antes de reemplazar la versión estable.

## Alta desde cero

- [ ] Abrir Alimentación → **Agregar comida**.
- [ ] Confirmar que el modal abre el catálogo y deja el cursor en “Buscar alimento”.
- [ ] Elegir un horario y escribir opcionalmente un nombre para la comida.
- [ ] Buscar un alimento del catálogo y seleccionarlo.
- [ ] Cambiar cantidad, unidad disponible y estado (si corresponde).
- [ ] Pulsar **Agregar a esta comida**.
- [ ] Confirmar que el alimento aparece en el constructor, aumenta el contador y el buscador vuelve a quedar visible.
- [ ] Confirmar que la ficha y los botones del ingrediente anterior desaparecen hasta elegir otro.
- [ ] Agregar un segundo y un tercer alimento. Verificar que los anteriores no desaparezcan ni se dupliquen.
- [ ] Usar un alimento de Recientes y otro de Favoritos, si hay elementos guardados.
- [ ] Usar **Crear alimento propio** y comprobar que puede volver al flujo de la comida.

## Botón del constructor

- [ ] Con el catálogo abierto, pulsar **Agregar alimento**. Debe permanecer abierto y enfocar el buscador.
- [ ] Cerrar el catálogo y volver a pulsar **Agregar alimento**. Debe abrirlo.

## Unidades

- [ ] Comprobar que gramos está disponible.
- [ ] Comprobar que `ml` aparece únicamente cuando el alimento tiene densidad positiva.
- [ ] Comprobar que unidad/porción aparecen únicamente con equivalencia de peso.
- [ ] Confirmar que no se inventan equivalencias cuando faltan datos.

## Guardado y recuperación

- [ ] Verificar que los ingredientes se acumulan en el borrador sin ejecutar el guardado final de la comida.
- [ ] Revisar cantidades, preparación y nutrientes en el constructor.
- [ ] Pulsar **Guardar comida** una sola vez y comprobar el resultado en la lista del día.
- [ ] Cerrar y volver a abrir una comida existente: no debe forzar la apertura del catálogo.
- [ ] Recuperar un borrador pendiente: no debe reiniciarlo ni forzar la apertura del catálogo.
- [ ] Probar cancelar y reabrir para confirmar que no quedan ingredientes de una comida distinta.

## Responsive y accesibilidad

- [ ] Repetir en tema claro y oscuro.
- [ ] Probar 320, 390, 768 y escritorio.
- [ ] Comprobar que el buscador vuelve a estar visible después de cada ingrediente en el celular.
- [ ] Completar el flujo con teclado y confirmar el foco visible.
- [ ] Confirmar que el modal no produce desbordamiento horizontal.

## Regresión

- [ ] Abrir Entrenamiento y comprobar una rutina y un registro existentes.
- [ ] Revisar que otras secciones no hayan cambiado.
- [ ] Confirmar la sincronización real en Supabase con la cuenta de prueba.
