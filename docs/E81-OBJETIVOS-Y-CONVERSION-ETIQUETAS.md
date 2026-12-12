# E81 — Compactación de objetivos y conversión de etiquetas por porción

## 1. Franja redundante del panel de objetivos

En la pantalla observada, las cuatro tarjetas ya mostraban el valor consumido y el objetivo de cada nutriente (por ejemplo, `0 / objetivo`). Debajo, `#nutritionGoalSummary` repetía los mismos cuatro objetivos en una segunda línea.

E81 aplica `display: none` a `#nutritionPanel #nutritionGoalSummary` y elimina el margen inferior de `#nutritionGoals`. No elimina el elemento del DOM porque `renderNutritionGoals()` en el módulo central todavía actualiza `nutritionGoalSummary.innerHTML`.

Esto permite reducir el alto visual del panel sin tocar:

- `nutritionGoals` ni sus valores guardados;
- el cálculo de progreso de cada tarjeta;
- `renderNutritionGoals()`;
- `openGoalsModal()` / `saveGoalsBtn`;
- la sincronización de preferencias.

Las cuatro tarjetas y la cabecera plegable `Objetivos del día` siguen disponibles.

## 2. Conversor de valores por porción

### Problema que resuelve

El editor de alimentos personalizados almacena y valida nutrientes por 100 g. Sin embargo, algunas etiquetas declaran sus valores por porción. Antes de E81 la persona debía convertirlos manualmente.

### Flujo

1. Abrir el editor de alimentos propios.
2. Desplegar `¿La etiqueta informa valores por porción?`.
3. Ingresar el peso de la porción, en gramos, y los nutrientes declarados.
4. Revisar la vista previa equivalente por 100 g.
5. Pulsar `Aplicar valores por 100 g`.
6. Revisar los campos principales y usar el botón habitual `Guardar alimento` o `Guardar cambios`.

La conversión es:

`valor por 100 g = valor por porción × 100 / peso de la porción en gramos`

Los resultados se redondean a dos decimales, de la misma manera que la normalización de las etiquetas existente en E57.

### Validaciones

- Porción entre 1 y 5000 g.
- Calorías convertidas hasta 1000 kcal/100 g.
- Proteínas, carbohidratos, grasas y fibra convertidas hasta 100 g/100 g.
- No se permiten valores negativos ni valores no numéricos.
- Proteínas + carbohidratos + grasas no deben superar 100,5 g por 100 g.
- Se acepta coma o punto decimal. Las cadenas con separadores de miles ambiguos se rechazan para evitar conversiones incorrectas.
- La fibra es opcional. Si se deja vacía, el campo Fibra principal no se modifica; esto evita reemplazar un dato previo por un cero inventado.

### Límites de unidades

El conversor requiere peso real en gramos. No convierte directamente ml a g porque volumen y masa no son equivalentes sin una densidad conocida. La ayuda lo aclara antes de permitir aplicar valores.

### Separación entre conversión y guardado

`calculate()` es una función pura. `Aplicar` solamente copia los resultados a los inputs ya existentes y emite eventos `input` para que el aviso E68 vuelva a validarse. No llama a `AgendaNutritionData`, Supabase, localStorage ni APIs de guardado.

La persistencia permanece en `js/58-nutrition-advanced.js`; el guardado normal conserva todas sus validaciones, detección de posibles duplicados y control de sesión.

## 3. Accesibilidad y presentación

- La ayuda comienza plegada, por lo que no añade altura al formulario mientras no se necesite.
- Tiene controles etiquetados, mensajes `role=status` y foco visible.
- Los inputs permiten coma decimal y usan `inputmode=decimal`.
- El diseño se adapta a 320, 360, 390, 768 y 1366 px en tema claro y oscuro.
- Se mantiene el botón de guardado habitual fijo en el área inferior del modal en móvil.

## 4. Protección del proyecto

- No se editan los módulos JavaScript previos.
- No se editan las hojas CSS previas.
- No se modifican archivos SQL ni Supabase.
- No se cambia Entrenamiento.
- Los 278 archivos protegidos de E72 deben coincidir con `E81-PROTEGIDOS.sha256`.
