# E91 — Flujo contextual Planificar → Compras → Despensa

## Objetivo

Reducir los pasos necesarios para pasar entre el plan semanal fechado, la lista de compras y la despensa personal. Las tres herramientas ya compartían datos y procesos; E91 incorpora una navegación contextual que conserva el lunes de la semana seleccionada y evita apilar modales.

## Qué incorpora

- En **Planificar semana**: accesos directos a la lista de compras y a los faltantes de despensa para el mismo lunes seleccionado.
- En **Lista de compras**: acceso al plan semanal de la misma fecha y a los faltantes de despensa para esa semana.
- En **Despensa**: acceso al planificador y a la lista de compras de la semana que se está revisando.
- Una guía visual de tres pasos con indicación del contexto actual.
- Al abrir faltantes, la despensa espera la carga inicial, cambia a la semana solicitada y abre la pestaña «Faltantes de compras».
- Al regresar al plan, espera la carga inicial antes de cambiar la fecha; así evita que la primera carga se confunda con la semana solicitada.
- No se apilan ventanas: primero se cierra la herramienta actual y luego se abre la siguiente.
- Si una revisión de compras está abierta, se conserva y se informa que debe terminarse o cancelarse antes de navegar.

## Integración preservada

E91 usa solamente las APIs públicas existentes:

- `AgendaNutritionWeeklyPlan.open()`
- `AgendaNutritionPlanner.openShopping({ week })`
- `AgendaNutritionPantry.open()`

No modifica los módulos `js/62-nutrition-week-planner-shopping.js`, `js/63-nutrition-week-plan-editor.js` ni `js/66-nutrition-pantry.js`. Tampoco modifica sus consultas, RPC, cálculos, IDs, contratos de datos o estados internos.

Los procesos existentes siguen siendo los responsables de los datos:

- La generación de compras compara ingredientes del plan con existencias compatibles.
- La revisión de compras continúa requiriendo confirmación antes de aplicar cambios.
- Marcar un producto como comprado puede ofrecer registrarlo como lote de despensa.
- La despensa mantiene los faltantes y el descuento transaccional de ingredientes planificados.

E91 no realiza escrituras ni consultas a Supabase. No requiere SQL ni cambios de tablas/políticas.

## Archivos

Nuevos archivos de aplicación:

- `css/167-nutrition-kitchen-workflow-e91.css`
- `js/104-nutrition-kitchen-workflow-e91.js`

Archivo de aplicación actualizado:

- `index.html` (referencias únicas a la hoja CSS y al módulo E91)

Pruebas y artefactos:

- `tests/nutrition-kitchen-workflow-e91.test.cjs`
- `tests/e91_nutrition_kitchen_workflow_browser_audit.py`
- `tests/artifacts/e91/e91-kitchen-workflow-audit.json`
- `tests/artifacts/e91/e91-plan-flow-mobile-light.png`
- `tests/artifacts/e91/e91-plan-flow-desktop-light.png`
- `tests/MANUAL-E91-FLUJO-COCINA-CHECKLIST.md`

## Alcance y protecciones

- No se modifica ningún módulo JavaScript existente.
- Los 278 archivos del manifiesto de protección E87.10 conservan exactamente sus hashes.
- No se modifica Entrenamiento ni el controlador global.
- No se modifican cálculos, registros, recetas, cantidades, historial o preferencias.
- No se modifican SQL, Supabase, RLS ni datos.

## Validación

- Suite Node: 480/480.
- Auditoría E91 en Chromium: 88/88, cuatro anchuras (320, 390, 768 y 1366 px), tema claro y oscuro.
- Auditoría E90 de búsqueda de herramientas: 128/128.
- Auditoría E89 del editor de recetas: 8/8.
- Sintaxis de módulos JS: se registra en `E87.11-VALIDACION.txt`.
- Manifiesto de protección E87.10: 278/278.

## Publicación

Actualizar en GitHub los siguientes tres archivos:

1. `index.html`
2. `css/167-nutrition-kitchen-workflow-e91.css`
3. `js/104-nutrition-kitchen-workflow-e91.js`

No hay migraciones SQL para E87.11.
