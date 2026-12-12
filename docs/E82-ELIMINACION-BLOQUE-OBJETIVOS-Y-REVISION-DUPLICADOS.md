# E82 — Eliminación del bloque de objetivos y revisión segura de posibles duplicados

## 1. Bloque de tarjetas retirado

En E81 se había ocultado únicamente `#nutritionGoalSummary`, pero las cuatro tarjetas seguían dentro del elemento `<details id="nutritionGoalsDisclosure">`. E82 oculta el contenedor completo con una regla limitada a `#nutritionPanel`:

```css
#nutritionPanel #nutritionGoalsDisclosure {
  display: none !important;
}
```

La decisión es intencionalmente visual. Se conservan `#nutritionGoals`, `#nutritionGoalSummary` y el resto de los nodos internos porque `renderNutritionGoals()` y `renderGoalCards()` siguen siendo parte de los módulos existentes. Esto evita reescribir cálculos, eventos o dependencias compartidas. La regla no afecta otras secciones ni tarjetas `.goal-card` fuera de Alimentación.

El botón separado **Configurar objetivos** permanece disponible. No restaura las cuatro tarjetas eliminadas; se conserva por sus vistas dependientes.

## 2. Revisión individual de duplicados

El módulo `js/93-nutrition-library-hub-e79.js` presenta cada candidato como un registro separado. Para ambos muestra:

- Nombre y marca (si existe).
- Estado de preparación.
- Unidad base.
- Estado de calidad nutricional.
- Acción independiente para abrir el editor de ese registro.

Las acciones A y B reutilizan `AgendaNutritionAdvanced.openCustomFood()` a través del manejador existente. La revisión no realiza escrituras ni fusiona o elimina datos. La aplicación deja explícito que el usuario debe revisar ambos registros antes de decidir.

## 3. Diseño adaptable y accesibilidad

La comparación utiliza dos columnas en pantallas amplias y una columna en anchos de hasta 440 px. Las acciones mantienen una altura mínima de 40 px y un foco de teclado visible. Los estilos están delimitados al overlay del Centro de gestión.

## 4. Archivos y alcance

- Nuevo: `css/156-nutrition-duplicate-review-e82.css`.
- Actualizado: `index.html` (carga del CSS y actualización del cache-busting del módulo de biblioteca).
- Actualizado: `js/93-nutrition-library-hub-e79.js` (presentación de ambos candidatos y sus acciones).
- Pruebas nuevas y ampliadas para la retirada visual y la revisión de ambos registros.

No se modificaron los archivos de cálculos nutricionales, guardado, sincronización, Supabase ni Entrenamiento. No hay migraciones SQL.

## 5. Límites

Las pruebas del navegador usan registros ficticios. Validan el DOM, los estilos, las acciones de apertura del editor y la ausencia de escrituras durante la revisión, pero no certifican permisos RLS ni datos de producción. La actualización de un alimento debe probarse en la cuenta conectada del usuario.
