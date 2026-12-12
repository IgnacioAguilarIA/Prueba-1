# AgendaFICH E93 — Parte 2: registro de comidas adicionales

**Versión acumulativa basada en E92.1 + Parte 2 E93.** Incluye el registro de gramos reales dentro de comidas planificadas y un bloque independiente para registrar comidas/alimentos adicionales que efectivamente se consumieron, pero no estaban en la dieta semanal.

Para el detalle técnico, los controles, las pruebas y el checklist manual, leé `E93-VALIDACION.txt`. La integridad global está registrada en `E93-INTEGRIDAD.sha256`; los archivos protegidos de Entrenamiento y demás módulos estables están registrados en `E93-PROTEGIDOS.sha256`.

## E93 Parte 2: comidas adicionales
- Agrega al final de Alimentación una sección **Comidas adicionales consumidas** y el botón **＋ Registrar comida**.
- Permite crear un registro adicional con nombre, búsqueda de alimentos en tus catálogos y en Open Food Facts cuando está disponible, cantidades en gramos y cálculo previo de calorías, proteínas, carbohidratos y grasas.
- Permite editar las cantidades/alimentos y eliminar una comida adicional completa.
- Los adicionales se suman a los macros **consumidos**, pero nunca a los macros **planificados**, al contador de alimentos del plan ni a la dieta semanal.
- Los registros se guardan como filas independientes de `nutrition_consumption_history`, con IDs propios y metadatos `entry_type=additional_consumption`. No se crean ni modifican filas de `nutrition_meals` o `nutrition_meal_items`.
- La sección y el diálogo utilizan estilos aislados y los tokens de tema globales; no cambian estilos de Entrenamiento ni de otras secciones.
- Los registros adicionales de esta entrega se asocian a la fecha actual de Argentina. Al consultar otro día de la semana, esos macros no se mezclan con el resumen del día seleccionado.

## Contenido acumulado de E92.1

**Versión de trabajo basada en el paquete E87.11, con corrección visual E92.1.** Esta entrega implementa únicamente el registro ajustable de cantidades realmente consumidas dentro de las comidas planificadas. La dieta semanal conserva sus cantidades originales; el consumo real queda registrado en el historial nutricional existente.

Para conocer el alcance, las comprobaciones, los límites y el checklist manual, leé `E92-VALIDACION.txt`.

## Qué incluye E92 Parte 1
- Al presionar **Consumir** o **Registrar comida** en una comida planificada se abre un diálogo con una fila por alimento y su cantidad planificada como referencia.
- Se pueden ingresar los gramos realmente consumidos para cada alimento. `0 g` significa que ese alimento no se consumió.
- El diálogo calcula calorías, proteínas, carbohidratos y grasas antes de guardar.
- El historial guarda cantidades reales en gramos y una instantánea de la cantidad/unidad planificadas; no altera las filas del plan semanal.
- Se puede reabrir una comida consumida y corregir sus cantidades.
- El reintento offline conserva la cantidad real introducida.

La corrección E92.1 alinea el diálogo con los tokens reales del tema global (`--card`, `--card2`, `--line`, `--text`, `--muted`, etc.) y permite que cambie inmediatamente entre tema claro y oscuro, incluso mientras permanece abierto. También renueva la versión de caché del CSS.

E93 incorpora la Parte 2 descrita arriba. No agrega migraciones SQL ni cambia el esquema de Supabase.

## Validación


## Referencia del paquete base E87.11

**Leé primero `INFORMACION_COMPLETA_DEL_PROYECTO.txt`.** Ese archivo reúne el contexto general, arquitectura, funcionalidades, reglas para proteger Entrenamiento, estado de Supabase, riesgos pendientes, cómo probar y el apéndice documental consolidado.

El texto de esta sección describe únicamente los antecedentes de compactación del paquete base E87.11; no describe los cambios de E92. Para esta entrega, la versión vigente, los archivos modificados y las pruebas realizadas están detallados arriba y en `E93-VALIDACION.txt`. Las capturas PNG de auditorías de navegador y cachés temporales excluidas del paquete compacto original no forman parte de esta entrega.

Pruebas Node: `node --test tests/*.test.cjs`

Comprobación de sintaxis: `for f in js/*.js; do node --check "$f" || exit 1; done`

La documentación técnica detallada sigue también disponible en `docs/` y `sql/README.md`. No ejecutar migraciones SQL sin leer sus precondiciones.
