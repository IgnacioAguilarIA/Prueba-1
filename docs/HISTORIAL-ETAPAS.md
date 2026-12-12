## E87.10 — Buscador dentro de Más herramientas (Etapa 7)

Continúa desde E87.9, probada por el usuario. Incorpora un buscador accesible dentro del desplegable existente «Más herramientas», filtrando los nueve botones agrupados sin reemplazar nodos ni handlers. La búsqueda reconoce el nombre de la herramienta y el título de su grupo; evita usar descripciones generales como coincidencias indirectas. Escape limpia la búsqueda y conserva abierto el panel; se admiten herramientas insertadas dinámicamente. El CSS queda limitado al panel de Alimentación. No hay cambios de Supabase/SQL ni de Entrenamiento.

Validación: Node 473/473; sintaxis JS 103/103; auditoría E90 128/128; E77 66/66; E79 22/22; E89 8/8; regresión E15 en cuatro viewports; 278/278 archivos protegidos. Ver `E87.10-VALIDACION.txt`, `docs/E90-BUSCADOR-HERRAMIENTAS.md` y la checklist manual E90.

---

# Etapa actual: E74 — Modernización de componentes generales

E74 consume los tokens `--af-*` de E73 desde `css/148-component-system-e74.css` y unifica de forma progresiva los componentes comunes: tarjeta de acceso, pestañas, etiquetas y campos, botones compartidos, modales estándar, mensajes y avisos. Añade foco visible, estados deshabilitados, transiciones discretas y colores semánticos para ambos temas; respeta `prefers-reduced-motion` y `forced-colors`. Durante la revisión visual se corrigió la pestaña activa de autenticación en tema claro para conservar el fondo azul y el texto blanco. Se mantienen las dimensiones y la estructura. No se modifican módulos JavaScript, SQL, eventos, validaciones funcionales, cálculos, persistencia, sincronización ni identificadores. Guía: `docs/E74-COMPONENTES-GENERALES.md`; prueba Node: `tests/design-components-e74.test.cjs`; auditoría Chromium: `tests/e74_components_browser_audit.py`; checklist manual: `tests/MANUAL-E74-COMPONENTS-CHECKLIST.md`.

Validación E74: Node 365/365; auditoría Chromium E74 65/65 (tema claro/oscuro y 320, 390, 768 y 1366 px); regresión E71 80/80 y E10 14/14; sintaxis JavaScript 91/91; referencias locales 237/237; 530 IDs HTML únicos; los 278 archivos protegidos de E72 conservan sus hashes. No se requieren migraciones SQL. Las pruebas locales no certifican autenticación productiva, RLS ni sincronización real de Supabase.

---

## Etapa anterior: E73 — Sistema de diseño unificado

E73 establece una capa centralizada de tokens CSS `--af-*` para paleta de marca, superficies, estados, tipografía, espaciado, radios, sombras, controles, movimiento y capas. La hoja `css/147-design-tokens-e73.css` respeta el tema `body.light` y deriva las superficies principales de las variables base de E72. E73 declara los tokens sin rediseñar componentes existentes, ni modificar JavaScript, SQL, eventos, consultas, persistencia, Supabase o identificadores HTML. Guía: `docs/E73-SISTEMA-DE-DISENO.md`; prueba Node: `tests/design-tokens-e73.test.cjs`; auditoría Chromium: `tests/e73_design_tokens_browser_audit.py`.

Validación E73: Node 360/360; auditoría Chromium E73 40/40; regresiones E71 80/80 y E10 14/14; los 278 archivos protegidos de E72 conservaron sus hashes. No se requieren migraciones SQL. Las pruebas locales no certifican Supabase productivo, RLS ni sincronización entre dispositivos.

---

# Historial técnico y documentación de etapas

Documento consolidado generado al compactar E71. Cada sección conserva el nombre del archivo original para facilitar búsquedas.

---

<!-- Archivo original: README.md -->

## README.md

# Etapa actual: E71 — Acabado profesional de Alimentación

E71 unifica los estados de carga, éxito, advertencia, error, neutral y sin datos en los paneles de recetas, despensa, vencimientos, plan de cocina y preparación. Añade colores coherentes para temas claro/oscuro, anuncios accesibles, `aria-busy`, soporte de movimiento reducido y adaptación responsive. No modifica operaciones, datos, guardados, peticiones ni SQL. Agrega `js/90-nutrition-final-feedback-polish-e71.js` y `css/146-nutrition-final-feedback-polish-e71.css`; `index.html` los carga después de las etapas anteriores. También hace que la prueba E47 use fechas relativas al día de ejecución para evitar fixtures vencidos. Guía: `README-ETAPA-E71.md`; validación: `E71-VALIDACION.txt`; auditoría Chromium: `tests/e71_final_feedback_browser_audit.py`; pruebas Node: `tests/nutrition-final-feedback-polish-e71.test.cjs`; checklist manual: `tests/MANUAL-E71-FINAL-VALIDATION-CHECKLIST.md`.

Validación: Node 353/353; JavaScript 91/91; referencias locales 236/236; 530 IDs únicos; E71 80/80; E47 20/20; E46 17/17; E48 18/18; E51 17/17; E52 17/17; E53 7/7; E61 17/17; E69 32/32; E70 7/7. Los 90 JS, 145 CSS y 45 recursos SQL de E70 permanecen idénticos. No se modifica Entrenamiento ni se requiere SQL nuevo. Las pruebas simuladas no certifican Supabase productivo ni RLS.

---

# Etapa actual: E70 — Auditoría de flujos y accesibilidad de la despensa

E70 continúa la auditoría integral con revisiones de despensa, recetas, plan de cocina, preparación transaccional y sincronización de compras. Corrige la pérdida de foco de teclado cuando la despensa reconstruye su navegación entre Inventario, Faltantes, Uso de comidas y Movimientos: el foco vuelve a la pestaña activa sin provocar scroll. Solo se modifica `js/66-nutrition-pantry.js` y se actualiza su clave de caché en `index.html`; no se agregan consultas ni escrituras, CSS o SQL. Guía: `README-ETAPA-E70.md`; validación: `E70-VALIDACION.txt`; auditoría Chromium: `tests/e70_pantry_keyboard_focus_browser_audit.py`; prueba contractual: `tests/nutrition-pantry-keyboard-focus-e70.test.cjs`; checklist manual: `tests/MANUAL-E70-FLOW-AUDIT-CHECKLIST.md`.

Validación: Node 347/347; JavaScript 90/90; referencias locales 233/233; 530 IDs únicos; E70 7/7; E69 32/32; E20 7/7; E24 8/8; E46 17/17; E48 18/18; E51 17/17; E52 17/17; E53 7/7; E61 17/17. Los otros 89 JS, 145 CSS y los 45 recursos bajo `sql/` (41 `.sql` y 4 documentos Markdown) permanecen idénticos a E69. No se modifica Entrenamiento ni se requiere SQL nuevo. Las pruebas simuladas no certifican Supabase productivo ni RLS.

---

# Etapa actual: E69 — Auditoría integral y corrección del plegado manual

E69 corrige la reapertura inesperada de «Ocultar detalles» cuando el contenido de una tarjeta se actualizaba. La capa de preferencias ahora conserva las decisiones manuales por comida y solo aplica preferencias automáticas a tarjetas o bloques details realmente nuevos. Una preferencia general explícita puede sobrescribir la decisión anterior. Se actualiza la clave de caché del script E18. Además, se hacen reproducibles dos auditorías históricas: E48 usa vencimientos relativos al día de ejecución y E61 selecciona la semana de sus datos simulados. Guía: `README-ETAPA-E69.md`; validación: `E69-VALIDACION.txt`; auditoría Chromium: `tests/e69_meal_details_toggle_browser_audit.py`; pruebas adicionales en `tests/nutrition-view-preferences-e18.test.cjs`; checklist manual: `tests/MANUAL-E69-COMPREHENSIVE-AUDIT-CHECKLIST.md`.

Validación: Node 342/342; JavaScript 90/90; referencias locales 233/233; 530 IDs únicos; navegador E69 32/32 (390, 611, 768 y 1366 px; tema claro/oscuro). Los otros 89 archivos JS, 145 CSS y 45 SQL permanecen idénticos a E68. No se modifica Entrenamiento ni se requiere SQL nuevo. La instancia real de Supabase/RLS debe comprobarse mediante la checklist manual.

---

# Etapa actual: E68 — Calidad del catálogo y alimentos personalizados

E68 refuerza la calidad y procedencia de los alimentos del catálogo, diferencia nutrientes no informados de ceros confirmados y ordena los resultados usando la cobertura de calorías, proteínas, carbohidratos y grasas. La fibra queda como dato opcional: puede no informarse sin bloquear el uso de los macronutrientes principales. El formulario de alimentos propios exige ingresar los cuatro nutrientes principales, conserva los marcadores de campos desconocidos al editar y muestra procedencia/calidad en «Mis alimentos». También corrige el plegado de las comidas: la vista previa de alimentos de la cabecera se sincroniza con el desplegable de detalles y desaparece al cerrarlo, sin borrar el texto. En móvil el formulario utiliza una columna con etiquetas de mayor contraste.

Archivos nuevos: `css/145-nutrition-catalog-quality-details-e68.css` y `js/89-nutrition-catalog-quality-details-e68.js`. Módulos existentes actualizados: `js/47-nutrition-food-catalog.js`, `js/48-openfoodfacts-adapter.js` y `js/58-nutrition-advanced.js`. Guía: `README-ETAPA-E68.md`; validación: `E68-VALIDACION.txt`; auditoría: `tests/e68_catalog_quality_details_browser_audit.py`; pruebas Node: `tests/nutrition-catalog-quality-details-e68.test.cjs`; checklist: `tests/MANUAL-E68-CATALOG-CHECKLIST.md`.

Suite Node: 339/339; auditoría E68: 112/112; 90/90 JS con sintaxis correcta; 234/234 referencias locales CSS/JS; 530 IDs HTML únicos. Los 45 recursos SQL y los módulos de Entrenamiento permanecen intactos. No requiere migración SQL. Las pruebas usan datos controlados y no certifican Supabase productivo, RLS ni sincronización remota.

---

# Etapa actual: E67 — Búsqueda y asignación sencilla de alimentos

E67 reduce la complejidad visual del menú «Agregar alimentos» con un recorrido guiado Buscar → Elegir → Cantidad y agregar. La búsqueda y el autocompletado quedan al frente; recientes/favoritos y crear/administrar alimentos pasan a grupos plegables; las opciones de preparación y las acciones secundarias quedan disponibles sin competir con «Agregar a esta comida». Enter prioriza la sugerencia activa para evitar disparar también la búsqueda completa. Se conservan los IDs, los nodos y los eventos de los módulos existentes de catálogo, autocompletado, accesos rápidos y alimentos personalizados. Archivos nuevos: `css/144-nutrition-food-entry-simplification-e67.css` y `js/88-nutrition-food-entry-simplification-e67.js`. Guía: `README-ETAPA-E67.md`; validación: `E67-VALIDACION.txt`; auditoría de navegador: `tests/e67_food_entry_simplification_browser_audit.py`; pruebas estáticas: `tests/nutrition-food-entry-simplification-e67.test.cjs`; checklist: `tests/MANUAL-E67-FOOD-SEARCH-CHECKLIST.md`.

Las comprobaciones E67 usan DOM y datos locales controlados; no certifican conexión a Supabase productivo, RLS ni sincronización entre dispositivos. E67 no requiere migraciones SQL. Los 276 archivos JavaScript/CSS/SQL existentes en E66 quedan protegidos mediante `E67-PROTEGIDOS.sha256`.

---

## Etapa anterior: E66 — Resumen nutricional y avance de consumo

E66 agrega porcentajes comparativos por nutriente (consumido frente a planificado) y una barra de progreso por comida. Los porcentajes no se muestran cuando faltan datos nutricionales o no existe una cantidad planificada. Los estados por comida distinguen entre pendiente, en progreso y completada. La capa se limita a `#nutritionPanel` y consume los eventos y las filas que ya producen E54/E1; no cambia cálculos, guardados, sincronización, SQL ni Entrenamiento. Guía: `README-ETAPA-E66.md`; validación: `E66-VALIDACION.txt`; auditoría de navegador: `tests/e66_consumption_presentation_browser_audit.py`; pruebas estáticas: `tests/nutrition-consumption-presentation-e66.test.cjs`; checklist manual: `tests/MANUAL-E66-CONSUMPTION-CHECKLIST.md`.

La auditoría E66 utiliza datos controlados y el módulo real `js/55`; no conecta a Supabase. No certifica RLS, persistencia remota ni sincronización entre dispositivos. E66 no requiere migraciones SQL.

---

## Etapa anterior: E65 — Controles rápidos de cantidad en el editor de comidas

E65 incorpora controles `−` y `+` para ajustar cantidades desde la selección de alimentos y desde cada ingrediente agregado. El incremento visible depende de la unidad (10 g/ml, 0,1 kg o 1 unidad). Los controles reutilizan los eventos `input`/`change` para que el constructor actualice los totales y E24 mantenga su validación, bloqueo de cantidades inválidas y protección de cambios sin guardar. Los estilos quedan limitados a `#nutritionOverlay`. No se modifican los módulos existentes de persistencia, SQL, Supabase ni Entrenamiento. Guía: `README-ETAPA-E65.md`; validación: `E65-VALIDACION.txt`; auditoría de navegador: `tests/e65_meal_editor_quantity_browser_audit.py`; pruebas estáticas: `tests/nutrition-meal-editor-e65.test.cjs`; checklist manual: `tests/MANUAL-E65-MEAL-EDITOR-CHECKLIST.md`.

La auditoría Chromium usa datos locales simulados. No sustituye las pruebas con una cuenta real de Supabase ni certifica RLS o sincronización entre dispositivos. E65 no requiere migraciones SQL.

---

## Etapa anterior: E63 — Jerarquía visual del panel principal de Alimentación

E63 agrega una capa CSS exclusivamente visual para ordenar la cabecera, el resumen diario, los indicadores de planificación/consumo, el selector de días, los objetivos y las pestañas de comidas. Se limita a `#nutritionPanel`, respeta tema claro/oscuro, tamaños móviles, movimiento reducido y alto contraste. No cambia JavaScript, consultas, eventos, cálculos, persistencia, SQL ni módulos de Entrenamiento. Instalación: agregar `css/140-nutrition-dashboard-e63.css` y cargarlo desde `index.html` después de CSS139. No requiere migración SQL. Guía: `README-ETAPA-E63.md`; validación: `E63-VALIDACION.txt`; auditoría de navegador: `tests/e63_dashboard_browser_audit.py`; pruebas estáticas: `tests/nutrition-dashboard-e63.test.cjs`; checklist manual: `tests/MANUAL-E63-DASHBOARD-CHECKLIST.md`.

La suite Node y las auditorías E15, E44 y E63 usan datos controlados; no certifican la instancia real de Supabase, RLS ni sincronización entre dispositivos. Todos los archivos JS y SQL existentes permanecen sin cambios en esta etapa.

## Etapa anterior: E51 — Plan de cocina → lista oficial de compras

E51 conecta el Plan de cocina E48/E49 con la lista oficial de compras mediante una vista previa y confirmación explícita. Al preparar la propuesta vuelve a consultar recetas, despensa y lista; en este modo solo inserta productos nuevos y conserva sin cambios los artículos existentes, manuales, comprados o archivados. Si la fuente, la lista o la cuenta cambia durante la revisión, bloquea la confirmación y pide recalcular. Las cantidades de masa/volumen se consolidan en unidades base; cantidades desconocidas o datos que no caben en la tabla no se truncan silenciosamente. Guía: `README-INSTALACION-E51.md`; checklist: `tests/MANUAL-E51-KITCHEN-TO-SHOPPING-CHECKLIST.md`; auditoría de navegador: `tests/e51_kitchen_shopping_handoff_browser_audit.py`; pruebas puras: `tests/nutrition-kitchen-shopping-handoff-e51.test.cjs`.

E50 incluye `sql/33-nutrition-production-security-audit-e50.sql`, una consulta de metadatos de solo lectura para inspeccionar RLS, policies y grants de Supabase. El CSV compartido anteriormente solo contenía índices, así que la auditoría real de producción queda pendiente de ejecutar/exportar y revisar. Ni el CSV ni las pruebas simuladas certifican el aislamiento entre cuentas o la persistencia entre dispositivos. E51 no requiere una migración SQL nueva; la lista previa (`sql/17` y `sql/19`) debe estar instalada. Los módulos de ejecución de Entrenamiento, Agenda y Calendario permanecen fuera de los cambios.

---

# Etapa anterior: E49 — Ajuste de porciones en el Plan de cocina

E49 amplía el Plan de cocina de E48 con una cantidad objetivo de porciones para cada receta seleccionada. Escala los ingredientes proporcionalmente al rendimiento original, indica el objetivo/rendimiento/factor por receta en la pantalla y en las exportaciones, y exige recalcular cuando cambian las porciones. Si una receta no tiene rendimiento guardado, comunica que asume una base de 1 porción. Rechaza objetivos inválidos y escalas extremas, conserva cantidades desconocidas como desconocidas y mantiene el cálculo en solo lectura. No requiere SQL nuevo ni modifica la receta guardada, el inventario ni la lista oficial de compras. Guía: `README-ETAPA-E49.md`; instalación: `README-INSTALACION-E49.md`; validación: `E49-VALIDACION.txt`; pruebas: `tests/nutrition-kitchen-portions-e49.test.cjs` y `tests/e49_kitchen_portions_browser_audit.py`.

La suite Node y las auditorías de navegador E44–E49 usan datos controlados y no certifican por sí solas la instancia real de Supabase, RLS ni la sincronización entre dispositivos. No se modificaron los módulos de ejecución de Entrenamiento, Agenda ni Calendario.

---

# Etapa anterior: E48 — Plan de cocina y faltantes consolidados

E48 agrega a «Mis recetas → Comprobar con mi despensa» un planificador de varias recetas. Permite buscar y seleccionar las recetas que se quiere preparar, vuelve a consultar la despensa antes de calcular y consolida los ingredientes faltantes sin contar dos veces una misma existencia. Conserva las unidades/preparaciones compatibles, prioriza las necesidades con marca explícita, separa cantidades desconocidas para revisión y permite copiar o descargar un CSV independiente de la lista oficial de compras. No escribe en Supabase, no reserva stock y no requiere SQL nuevo. Guía: `README-ETAPA-E48.md`; instalación: `README-INSTALACION-E48.md`; validación: `E48-VALIDACION.txt`; pruebas: `tests/nutrition-kitchen-planner-e48.test.cjs` y `tests/e48_kitchen_planner_browser_audit.py`.

Las validaciones usan proveedores simulados y no certifican por sí solas la instancia real de Supabase, RLS ni sincronización entre dispositivos. No se modificaron los módulos de ejecución de Entrenamiento, Agenda ni Calendario.

---

# Etapa anterior: E47 — Aprovechar ingredientes próximos a vencer

E47 amplía el asistente de despensa E46 con una comparación de solo lectura para encontrar recetas que pueden utilizar cantidades medibles de lotes cuyo vencimiento registrado sea hoy o dentro de 3, 7 o 14 días. Muestra cantidades y fechas, incluye una lista consolidada plegable de lotes próximos a vencer, aplica un filtro adicional compatible con el filtro de disponibilidad y limpia resultados obsoletos si cambia la cuenta o falla una consulta. No modifica recetas, comidas, despensa, movimientos ni compras; no requiere SQL nuevo. Guía: `README-ETAPA-E47.md`; instalación: `README-INSTALACION-E47.md`; validación: `E47-VALIDACION.txt`; auditoría de navegador: `tests/e47_expiry_recipe_browser_audit.py`.

La recomendación es orientativa: las fechas registradas no garantizan que un alimento sea seguro. Las pruebas utilizan datos controlados y no certifican las políticas RLS ni la persistencia de Supabase real.

---

# Etapa anterior: E46 — Asistente de recetas según la despensa

E46 agrega en «Mis recetas» una comprobación de solo lectura que compara ingredientes, cantidades, unidades, preparación y vencimientos contra las existencias activas. Presenta recetas disponibles, con faltantes o con datos por revisar; permite filtrar por estado y vuelve a validar los datos si cambia la cuenta durante la consulta. No descuenta inventario, no modifica la lista de compras y no guarda comidas. No requiere SQL nuevo: reutiliza los módulos y tablas ya instalados de recetas y despensa. Guía: `README-ETAPA-E46.md`; instalación: `README-INSTALACION-E46.md`; lista manual: `tests/MANUAL-E46-RECIPE-PANTRY-CHECKLIST.md`; validación: `E46-VALIDACION.txt`; análisis del CSV recibido: `E45-POSTCHECK-CSV-ANALISIS.txt`.

La validación usa datos controlados y no certifica por sí misma las políticas RLS ni la persistencia del proyecto Supabase real.

---

# Etapa actual: E45 — Biblioteca privada de comidas habituales

E45 agrega a Alimentación una biblioteca de combinaciones exactas de alimentos y cantidades guardadas por cuenta en Supabase. Se pueden guardar hasta 40 accesos, reutilizarlos en un borrador con multiplicador de cantidades, y eliminarlos con confirmación. La función conserva metadatos nutricionales, no marca los alimentos como consumidos y no guarda comidas de forma automática. La instalación requiere ejecutar `sql/31-nutrition-meal-shortcuts-e45.sql` y revisar el poscheck `sql/32-nutrition-meal-shortcuts-postcheck-e45.sql` en Supabase real. Guía: `README-ETAPA-E45.md`; instalación: `README-INSTALACION-E45.md`; validación: `E45-VALIDACION.txt`; manifiesto: `E45-MANIFEST.sha256`; pruebas: `tests/nutrition-meal-shortcuts-e45.test.cjs` y `tests/e45_meal_shortcuts_browser_audit.py`.

Alcance de regresión: no se modifican archivos de ejecución de Entrenamiento, Agenda o Calendario. Las pruebas usan Supabase simulado y no certifican la instancia real ni la persistencia entre dispositivos.

---

# Etapa actual: E44 — Ajuste responsivo y accesibilidad de Alimentación

E44 corrige el cierre del enlace de estilos E40/E41, elimina una restricción de ancho que interfería con el resumen nutricional en teléfonos y expone las barras de progreso con semántica accesible. No cambia los cálculos, el almacenamiento ni la conexión con Supabase, no requiere SQL y no modifica la lógica de Entrenamiento. Guía: `README-ETAPA-E44.md`; instalación: `README-INSTALACION-E44.md`; pruebas manuales: `tests/MANUAL-E44-ALIMENTACION-CHECKLIST.md`.

---

# Etapa actual: E42 — Recibo detallado del impacto en compras después de aplicar una plantilla

Después de aplicar una plantilla semanal, E42 conserva un desplegable de solo lectura con el desglose estimado de compras: productos nuevos, cambios, reactivaciones, archivados, compras en conflicto y cantidades desconocidas. La lista de compras sigue siendo una operación independiente que requiere su propia vista previa y confirmación. No requiere SQL nuevo y no modifica archivos de ejecución de Entrenamiento. Guía: `README-ETAPA-E42.md`; instalación: `README-INSTALACION-E42.md`; pruebas manuales: `tests/MANUAL-E42-POST-APPLY-SHOPPING-IMPACT-CHECKLIST.md`.

---


Después de aplicar una plantilla semanal, E41 ofrece un acceso directo a la lista de compras de esa misma semana, explica que el plan ya se guardó pero que compras no se ha modificado aún, y mantiene la vista previa/confirmación de compras como una operación separada. No requiere SQL. Guía: `README-ETAPA-E41.md`; instalación: `README-INSTALACION-E41.md`; pruebas manuales: `tests/MANUAL-E41-PLAN-TO-SHOPPING-HANDOFF-CHECKLIST.md`.

---

## Historial de mejoras y documentación del proyecto

## Última mejora incluida: E40 — Estimación del impacto en compras

E40 agrega a la revisión consolidada de plantillas una proyección de cómo cambiaría la lista de compras con el plan propuesto. Resume productos nuevos, cambios, reactivaciones, archivados, productos ya comprados en conflicto y cantidades desconocidas. La proyección es de solo lectura; aplicar una plantilla no modifica la lista de compras. Antes de confirmar, se verifica que la lista no haya cambiado desde la vista previa. No requiere SQL y no modifica archivos de ejecución de Entrenamiento.

- Guía: `README-ETAPA-E40.md`
- Instalación: `README-INSTALACION-E40.md`
- CSS nuevo: `css/121-nutrition-week-template-shopping-impact-e40.css`
- Pruebas: `tests/nutrition-week-template-shopping-impact-e40.test.cjs` y `tests/e40_week_template_shopping_impact_browser_audit.py`
- Validación: `E40-VALIDACION.txt`
- Manifiesto SHA-256: `E40-MANIFEST.txt`
- Prueba manual: `tests/MANUAL-E40-SHOPPING-IMPACT-CHECKLIST.md`

Para instalar E40 sobre E39, reemplazá `index.html`, `js/62-nutrition-week-planner-shopping.js` y `js/63-nutrition-week-plan-editor.js`; agregá el CSS E40 en `css/`. No se requiere SQL nuevo. La validación de producción en la instancia real de Supabase sigue siendo una comprobación manual separada.

---

## Última mejora incluida: E39 — Revisión consolidada de cambios de plantillas

E39 añade una revisión consolidada y detallada por comida a la vista previa de aplicación de plantillas semanales. Resume comidas nuevas, ya presentes, días ocupados, registros que se conservarán, cantidades desconocidas y comidas con nutrientes incompletos. El detalle identifica el día de origen/destino y las comidas que se conservarán o se omitirán, sin realizar escrituras. Al cambiar el plan o la selección, se sigue exigiendo una vista previa nueva. No necesita SQL nuevo y no modifica los archivos de ejecución de Entrenamiento.

- Guía técnica: `README-ETAPA-E39.md`
- Instalación: `README-INSTALACION-E39.md`
- CSS nuevo: `css/120-nutrition-week-template-change-review-e39.css`
- Pruebas: `tests/nutrition-week-template-change-review-e39.test.cjs` y `tests/e39_week_template_change_review_browser_audit.py`
- Validación: `E39-VALIDACION.txt`
- Prueba manual: `tests/MANUAL-E39-CHANGE-REVIEW-CHECKLIST.md`

Para instalar E39 sobre E38, reemplazá `index.html` y `js/63-nutrition-week-plan-editor.js`, y agregá `css/120-nutrition-week-template-change-review-e39.css` dentro de `css/`. No hay SQL nuevo. Las pruebas de navegador usan datos controlados; la instancia real de Supabase debe validarse en el entorno correspondiente.

---

## Última mejora incluida: E38 — Acciones en bloque para destinos de comidas seleccionadas

E38 añade acciones por lotes al selector de comidas de plantillas: asignar un mismo día a todas las comidas seleccionadas y restaurar las comidas elegidas a sus días originales. Los cambios se reflejan en los selectores individuales, el resumen se recalcula, las acciones sin cambios se deshabilitan y cualquier vista previa existente se invalida antes de confirmar. Las acciones en bloque modifican solo el borrador; no escriben en la planificación hasta que se genera y confirma una vista previa. No requiere SQL nuevo y no modifica los archivos de ejecución de Entrenamiento.

- Guía técnica: `README-ETAPA-E38.md`
- Instalación: `README-INSTALACION-E38.md`
- CSS nuevo: `css/119-nutrition-week-template-bulk-target-e38.css`
- Pruebas: `tests/nutrition-week-template-bulk-target-e38.test.cjs` y `tests/e38_week_template_bulk_target_browser_audit.py`
- Validación: `E38-VALIDACION.txt`
- Manifiesto SHA-256: `E38-MANIFEST.txt`
- Lista manual: `tests/MANUAL-E38-BULK-TARGET-CHECKLIST.md`

Para instalar E38 sobre E37, reemplazá `index.html` y `js/63-nutrition-week-plan-editor.js`, y agregá `css/119-nutrition-week-template-bulk-target-e38.css` dentro de `css/`. No hay migración SQL nueva. Las pruebas usan datos de prueba y un proveedor Supabase simulado; la conexión real debe comprobarse en el entorno correspondiente.

---

## Etapa anterior: E37 — Día de destino por comida en plantillas

E37 permite seleccionar comidas de una plantilla y asignar cada una a un día de destino diferente antes de previsualizar y aplicar. La hora y tipo se conservan; solo cambia el día. La vista previa muestra los traslados, queda invalidada si cambia la selección o el destino y protege las comidas existentes y contra cambios concurrentes. No modifica la plantilla original, no requiere SQL nuevo y no modifica archivos de ejecución de Entrenamiento.

- Guía técnica: `README-ETAPA-E37.md`
- Instalación: `README-INSTALACION-E37.md`
- CSS nuevo: `css/118-nutrition-week-template-target-day-e37.css`
- Pruebas: `tests/nutrition-week-template-target-day-e37.test.cjs` y `tests/e37_week_template_target_day_browser_audit.py`
- Validación: `E37-VALIDACION.txt`
- Lista manual: `tests/MANUAL-E37-WEEK-TEMPLATE-TARGET-DAY-CHECKLIST.md`

Para instalar E37 sobre E36, reemplazá `index.html` y `js/63-nutrition-week-plan-editor.js`, y agregá el CSS nuevo en `css/`. No hay migración SQL nueva. Las pruebas automáticas utilizan datos controlados; Supabase real debe verificarse en el entorno correspondiente.

---

## Última mejora incluida: E36 — Selección de comidas desde plantillas semanales

E36 permite seleccionar una o varias comidas de una plantilla semanal guardada y aplicar solo esa selección a otra semana. La vista previa informa cuántas comidas seleccionadas se agregarán, conserva todas las comidas existentes, invalida la previsualización al cambiar casillas, detecta cambios concurrentes y usa claves estables para evitar duplicados en reintentos. Conserva snapshots e información de calidad/procedencia y no modifica las plantillas guardadas. No requiere SQL nuevo y no modifica archivos de ejecución de Entrenamiento.

- Guía técnica: `README-ETAPA-E36.md`
- Instalación: `README-INSTALACION-E36.md`
- CSS nuevo y aislado: `css/117-nutrition-week-template-selection-e36.css`
- Pruebas: `tests/nutrition-week-template-selective-apply-e36.test.cjs` y `tests/e36_week_template_selective_apply_browser_audit.py`
- Validación: `E36-VALIDACION.txt`
- Prueba manual: `tests/MANUAL-E36-WEEK-TEMPLATE-SELECTIVE-APPLY-CHECKLIST.md`

Para instalar E36 sobre E35, reemplazá `index.html` y `js/63-nutrition-week-plan-editor.js`, y agregá el CSS E36 dentro de `css/`. No hace falta SQL nuevo. Las pruebas de navegador usan datos controlados; la conexión real de Supabase debe validarse en el entorno correspondiente.

---

## Última mejora incluida: E35 — Comparación de plantillas semanales

E35 permite seleccionar dos plantillas semanales guardadas y comparar comidas, ingredientes, cantidades, notas, porciones y nutrientes disponibles antes de decidir cuál aplicar. Distingue valores cero explícitos de datos desconocidos, identifica comidas modificadas o exclusivas de cada plantilla y funciona como una vista de solo lectura. El panel incluye navegación accesible, tema claro/oscuro y diseño adaptable. No necesita SQL nuevo.

- Guía técnica: `README-ETAPA-E35.md`
- Instalación: `README-INSTALACION-E35.md`
- CSS nuevo y aislado: `css/116-nutrition-week-template-comparison-e35.css`
- Pruebas: `tests/nutrition-week-template-comparison-e35.test.cjs` y `tests/e35_week_template_comparison_browser_audit.py`
- Validación: `E35-VALIDACION.txt`

Para instalar E35 sobre E34, reemplazá `index.html` y `js/63-nutrition-week-plan-editor.js`, y agregá el CSS E35 a `css/`. No hace falta SQL nuevo. Las pruebas de navegador usan datos controlados y no certifican Supabase de producción. No se modifican archivos de ejecución de Entrenamiento.

---

## Última mejora incluida: E34 — Gestión profesional de plantillas semanales

E34 permite consultar los detalles de cada plantilla semanal, renombrarla sin reconstruir su contenido y duplicarla con identificadores independientes y nombres únicos automáticos. El resumen muestra los días con comidas, la cantidad de ingredientes, las cantidades por revisar y las comidas con información nutricional incompleta. Las operaciones verifican la revisión de preferencias para evitar sobrescribir cambios hechos desde otra sesión. No requiere SQL nuevo y no modifica archivos de ejecución de Entrenamiento.

- Guía técnica: `README-ETAPA-E34.md`
- Instalación: `README-INSTALACION-E34.md`
- CSS nuevo y aislado: `css/115-nutrition-week-template-management-e34.css`
- Pruebas específicas: `tests/nutrition-week-template-management-e34.test.cjs` y `tests/e34_week_template_management_browser_audit.py`
- Informe de validación: `E34-VALIDACION.txt`

Para instalar E34 sobre E33, reemplazá `index.html` y `js/63-nutrition-week-plan-editor.js`, y agregá el CSS nuevo dentro de `css/`. No hay migración SQL nueva. La automatización de navegador usa datos de prueba; la sincronización con Supabase real y la separación real entre cuentas deben validarse manualmente antes de producción.

---

E33 agrega un modo opcional para incluir plantillas en días que ya contienen comidas: por defecto continúa omitiéndolos; al activar “Combinar también en días ocupados”, únicamente se agregan las comidas faltantes y se conservan las existentes. La vista previa detalla cada día y la confirmación vuelve a comprobar los cambios concurrentes. No requiere SQL nuevo y no modifica archivos de ejecución de Entrenamiento. Guías: `README-ETAPA-E33.md`, `README-INSTALACION-E33.md` y `tests/MANUAL-E33-WEEK-TEMPLATE-MERGE-CHECKLIST.md`.
## Última mejora incluida: E33 — Combinar plantillas semanales sin sobrescribir

E32 permite guardar una semana del plan de Alimentación como plantilla sincronizada por cuenta y aplicarla a otra semana desde una vista previa no destructiva. Por defecto agrega comidas a días vacíos y omite días ocupados; E33 añade la opción de combinar días ocupados con una confirmación explícita, sin reemplazar las comidas existentes. También protege frente a cambios concurrentes y evita duplicados en reintentos. Requiere `sql/29-nutrition-weekly-plan-templates.sql` y la verificación de solo lectura `sql/30-nutrition-weekly-plan-templates-postcheck.sql`. Guías: `README-ETAPA-E32.md`, `README-INSTALACION-E32.md` y `tests/MANUAL-E32-WEEK-TEMPLATES-CHECKLIST.md`. No modifica los archivos de ejecución de Entrenamiento.

## Etapa anterior: E31 — Copiar un día completo con vista previa segura

E31 permite copiar todas las comidas de un día del plan semanal a otro después de revisar una vista previa. Conserva las comidas existentes del destino, crea copias independientes con instantáneas nutricionales y de ingredientes intactas, verifica en el servidor que origen y destino no hayan cambiado desde la vista previa y usa claves idempotentes para evitar duplicados si se pierde una respuesta. No requiere migraciones SQL nuevas y no modifica los archivos de ejecución de Entrenamiento. Guía: `README-ETAPA-E31.md`; pruebas manuales: `tests/MANUAL-E31-COPY-DAY-CHECKLIST.md`.

## Etapa anterior: E30 — Ajuste de porciones y preservación de instantáneas de recetas

E30 permite ajustar porciones de una comida planificada desde una acción directa, recalcula las cantidades y los nutrientes conocidos a partir de la instantánea guardada, conserva los campos desconocidos como desconocidos y no modifica la receta original. También conserva metadatos de procedencia y calidad al guardar cambios sencillos en una comida planificada. No necesita nuevas migraciones SQL. Guía: `README-ETAPA-E30.md`.

## Etapa E22 — Pulido del tablero y del flujo diario de Alimentación

E22 añade una capa visual acotada a Alimentación para mejorar la lectura rápida del resumen diario, hacer menos dominante el estado rutinario de sincronización sin ocultar advertencias o errores, pulir la guía del primer uso y dar una jerarquía más clara al editor de comidas en pantallas pequeñas. No cambia el modelo de datos ni la lógica de guardado, no agrega migraciones SQL y no modifica archivos JavaScript.

- Guía de instalación: `README-ETAPA-E22.md`
- Nueva capa visual: `css/103-nutrition-workflow-polish-e22.css`
- Enlace de carga: `index.html` (se agregó solamente el enlace a la nueva hoja de estilos)
- Pruebas E22: `tests/nutrition-dashboard-workflow-e22.test.cjs`

Para instalar E22, reemplazá `index.html` y agregá `css/103-nutrition-workflow-polish-e22.css` en la carpeta `css/` del proyecto. No hay SQL nuevo. Las pruebas locales de esta entrega pasaron: `node --test tests/*.test.cjs` (155/155), auditoría de tarjetas con Chromium (8/8), auditoría de accesibilidad del autocompletado (7/7) y auditoría visual E19 de regresión (8/8). Las pruebas de navegador usan datos simulados; no certifican Supabase en producción ni sustituyen una prueba manual en un teléfono.

## Etapa anterior: E21 — Fiabilidad del autocompletado de Alimentación

E21 mejora la calidad de los resultados del buscador sin cambiar la lógica de Entrenamiento, Agenda ni Calendario. Conserva la diferencia entre un cero numérico real y un dato ausente, transporta la procedencia y los campos faltantes, muestra avisos para los resultados incompletos y evita que una sugerencia del título se añada como ingrediente. También conserva la opción activa del teclado cuando se actualiza la lista y distingue variantes por estado de preparación, unidad y porción.

- Guía de instalación: `README-ETAPA-E21.md`
- Runtime de búsqueda: `js/50-nutrition-food-autocomplete.js`
- Adaptador de búsqueda local: `js/49-nutrition-persistence.js`
- Capa visual localizada: `css/102-nutrition-autocomplete-accessibility-e20.css`
- Pruebas E21: `tests/nutrition-autocomplete-quality-e21.test.cjs`
- Auditoría funcional Chromium: `tests/e20_autocomplete_accessibility_browser_audit.py`

E21 requirió que `sql/21-nutrition-quality-provenance.sql` estuviera aplicada, como confirmaste. E22 no necesita SQL nuevo.

## Etapas anteriores

- **E20 — Autocompletado accesible:** navegación por teclado, roles ARIA, estado de carga y estado sin resultados, junto con soporte visual para alto contraste y movimiento reducido. Detalles en `README-ETAPA-E20.md` y `tests/MANUAL-AUTOCOMPLETE-ACCESSIBILITY-E20-CHECKLIST.md`.
- **E19 — Unificación visual:** `css/101-nutrition-visual-consistency-e19.css`; detalles en `README-ETAPA-E19.md` y `tests/MANUAL-VISUAL-CONSISTENCY-E19-CHECKLIST.md`.
- **E18 — Personalizar la vista de Alimentación:** opciones Adaptable, Compacta y Completa, además de acceso directo opcional a la última herramienta. Detalles en `README-ETAPA-E18.md`.

Para conocer los antecedentes y las instrucciones de cada etapa, consultá los respectivos `README-ETAPA-*.md`.

## Etapa E43 — Informe exportable del impacto en compras

E43 permite copiar o descargar un informe de la estimación de cambios en compras después de aplicar una plantilla. El informe incluye todas las diferencias, cantidades previas/proyectadas, avisos por cantidades desconocidas y un aviso explícito de que no es la lista oficial sincronizada. Exportar no escribe en Supabase. Consultá `README-ETAPA-E43.md` y `README-INSTALACION-E43.md`.

---

<!-- Archivo original: README-ETAPA-B1.md -->

## README-ETAPA-B1.md

# Agenda FICH — Etapa B1: edición de alimentos propios y recetas

Esta entrega continúa sobre el proyecto de Alimentación que ya recibió las correcciones de las etapas A1/A2. Los cambios se limitan a la gestión de alimentos guardados y recetas; no incorpora una migración SQL nueva.

## Cambios incluidos

- Nuevo acceso **Mis alimentos** dentro del catálogo de Alimentación.
- Lista los alimentos guardados por la cuenta activa y permite editar sus valores nutricionales, nombre, marca y porción habitual.
- Permite eliminar un alimento propio con confirmación; las comidas e historiales conservan las instantáneas nutricionales guardadas previamente.
- La persistencia actualiza por `user_foods.id` y `user_id` al editar, evitando crear un duplicado por cambiar el nombre.
- Las recetas existentes ahora tienen **Editar receta**: permite cambiar nombre, notas, rendimiento, cantidades de ingredientes, quitar ingredientes y buscar/agregar ingredientes del catálogo disponible.
- Los totales de la receta se vuelven a calcular a medida que se modifican sus ingredientes.
- Se añadieron pruebas para confirmar el filtrado por cuenta activa, la edición sin duplicación, el rechazo de modificación de alimentos ajenos y la actualización de recetas.

## Archivos de aplicación modificados

- `index.html` — añade el acceso a Mis alimentos dentro del catálogo de alimentación.
- `js/49-nutrition-persistence.js` — lista, actualiza y elimina alimentos personalizados por cuenta.
- `js/58-nutrition-advanced.js` — formularios de edición de alimentos y recetas.
- `css/76-nutrition-advanced.css` — estilos responsivos para las nuevas interfaces.

Se actualizó `tests/nutrition-stage-a.test.cjs` con pruebas automatizadas. Ningún archivo específico de Entrenamiento o Agenda se modificó en esta etapa. No hace falta ejecutar una migración SQL nueva.

## Verificación local

- Sintaxis de JavaScript y CSS.
- Unicidad de IDs del HTML y referencias locales a recursos.
- Pruebas de persistencia con Supabase simulado; incluyen filtrado por `user_id`.

Estas pruebas no sustituyen una prueba en vivo con tu cuenta. Después de subir los archivos, probá primero editar un alimento propio y una receta de prueba, comprobá los cambios al recargar, y recién después usá las funciones con datos habituales.

---

<!-- Archivo original: README-ETAPA-C1.md -->

## README-ETAPA-C1.md

# Agenda FICH — Etapa C1: accesibilidad y acabado final de Alimentación

Esta actualización parte de la Etapa B3 y limita su alcance a Alimentación.

## Cambios
- Los selectores de día y de categoría exponen su estado seleccionado con `aria-pressed` y nombres accesibles.
- Los diálogos estáticos de Alimentación y objetivos se anuncian como diálogos modales; se gestiona el foco, Escape, retorno de foco y bloqueo de desplazamiento mientras están abiertos.
- Los diálogos de herramientas de Alimentación incorporan `aria-describedby`, trampa de foco y retorno del foco al control que los abrió.
- Las etiquetas de los campos de Alimentación y objetivos que no tenían asociación explícita se enlazan con su único control correspondiente.
- Mejora de contraste en tema claro, foco visible, objetivos táctiles, zoom/teclado y modo de movimiento reducido/colores forzados.
- La reinstalación del manejador de deshacer se agrupa por frame para evitar repetir comprobaciones cientos de veces durante un solo repintado.

## Archivos cambiados
- `index.html`
- `js/58-nutrition-advanced.js`
- `js/59-nutrition-routine-tools.js`

## Archivos nuevos
- `js/60-nutrition-accessibility-final.js`
- `css/81-nutrition-accessibility-final.css`
- `tests/nutrition-stage-c1.test.cjs`

No requiere migración SQL. No modifica los módulos de Entrenamiento, Agenda, autenticación o navegación.

---

<!-- Archivo original: README-ETAPA-D1.md -->

## README-ETAPA-D1.md

# Agenda FICH — Etapa D1: sincronización segura por alimento

## Alcance

Esta etapa corrige una carrera en la cola local de estados de consumo de Alimentación. Antes, `flushPending()` leía la cola completa una sola vez y, después de esperar respuestas de red, escribía esa copia antigua en `localStorage`. Si la entrada del mismo alimento se actualizaba mientras la solicitud estaba en vuelo, ese cambio más reciente podía ser sobrescrito o eliminado.

Cambios realizados en `js/54-nutrition-consumption.js`:

- Las operaciones directas y los reintentos de sincronización comparten un bloqueo por usuario y alimento.
- `flushPending()` vuelve a leer la entrada al adquirir el bloqueo y solo la elimina si la entrada sigue siendo exactamente la que Supabase confirmó.
- Ya no se escribe en bloque una instantánea obsoleta de toda la cola después de operaciones asíncronas.
- Si el historial no se confirma, se conserva la entrada para reintentar.
- Si cambia la cuenta durante la petición, la cola de la cuenta original se conserva.
- Si otra operación escribió un cambio más reciente, se mantiene y se programa otro intento.

## Pruebas automatizadas

Ejecutar desde la carpeta del proyecto:

```sh
node tests/nutrition-sync-hardening-d1.test.cjs
```

Las pruebas cubren la modificación de una entrada durante una respuesta de red, limpieza exacta de entradas confirmadas, cambio de usuario, fallo del historial y dos intentos de sincronización simultáneos.

Estas pruebas usan un Supabase simulado. No prueban la latencia ni las políticas de tu instancia real.

## Auditoría de Supabase real

El archivo `sql/13-nutrition-sync-audit-readonly.sql` es de solo lectura. Ejecutalo en Supabase SQL Editor, exportá el resultado a CSV y revisá los permisos efectivos, políticas RLS, restricciones, índices, funciones y triggers de Alimentación. No devuelve comidas, recetas ni datos personales.

## Pruebas manuales recomendadas en una cuenta de prueba

1. Crear una comida de prueba y añadir un alimento detallado.
2. Marcarlo como consumido, desmarcarlo y volver a marcarlo. Confirmar que el estado final coincide con la última acción y que no aparecen registros históricos duplicados para la misma fecha.
3. En DevTools, activar modo sin conexión, cambiar el estado de consumo y confirmar que la interfaz informa que está pendiente. Volver a conectar y verificar que desaparezca de la cola solo después de confirmación.
4. Repetir el caso con desconexión después de enviar la petición, cuando sea posible, porque el cliente puede no saber si el servidor llegó a procesarla. Confirmar que el reintento sea idempotente.
5. Iniciar sesión en una segunda cuenta de prueba y verificar que no se muestren comidas, favoritos, preferencias ni avisos de sincronización de la primera cuenta.
6. Recargar la página y comprobar que el historial refleje el estado final.

No compartas claves `service_role`, tokens de sesión, contraseñas ni datos personales al devolver el CSV. El diagnóstico es suficiente para la revisión de configuración.

## Hallazgo real de privilegios y siguiente paso

La auditoría real mostró permisos adicionales para `authenticated` (`TRUNCATE`, `TRIGGER`, `REFERENCES`, `MAINTAIN`) en las seis tablas personales. D2 añade una migración específica para reducirlos a CRUD y dejar `food_catalog` como solo lectura. Consultá `README-ETAPA-D2.md` y ejecutá esa migración únicamente tras revisar sus precondiciones.

---

<!-- Archivo original: README-ETAPA-E1.md -->

## README-ETAPA-E1.md

# Agenda FICH — Etapa E1: primera protección del respaldo y restauración de Alimentación

## Alcance

Esta etapa trabaja solo las rutas de importación relacionadas con Alimentación. Los cambios de lógica se limitan a los bloques nutricionales de `js/03-inline-script-03.js` (importación) y `js/04-inline-script-04.js` (normalización de la cola en la exportación). No modifica cálculos, vistas ni operaciones de Entrenamiento, Agenda o Calendario; cuando Alimentación no está seleccionada, el flujo anterior de importación se conserva. No requiere migración SQL.

## Cambios

- Cuando se selecciona Alimentación, valida el formato y la versión declarados en el respaldo. Rechaza metadatos inconsistentes, formatos ajenos o versiones no compatibles antes de consultar o escribir datos.
- Para un respaldo versión 3, exige las seis colecciones nutricionales esperadas y la configuración local de Alimentación.
- La confirmación muestra nombre del archivo, versión, fecha/cuenta indicadas en el respaldo y cantidades de comidas, detalles, alimentos personales, recetas, historial y preferencias.
- El modo reemplazo no continúa si faltan colecciones nutricionales necesarias. Una copia parcial todavía puede utilizarse en modo agregar cuando sus datos sean compatibles.
- Captura de forma paginada los IDs históricos de la cuenta con un orden estable.
- Las inserciones del historial ocurren antes de limpiar los registros nutricionales anteriores. La limpieza histórica se limita a los IDs preexistentes capturados, en lugar de borrar toda la tabla del usuario después de insertar el nuevo historial.
- Los registros de consumo que estaban pendientes se remapean a los IDs nuevos de comidas y alimentos generados durante la importación, para no perder la intención de reintento por depender de identificadores antiguos.

## Pruebas locales

Ejecutar:

```sh
node tests/nutrition-restore-hardening-e1.test.cjs
node tests/nutrition-stage-a.test.cjs
node tests/nutrition-sync-hardening-d1.test.cjs
```

También conviene ejecutar todas las suites `tests/*.test.cjs` del proyecto.

## Límites que siguen abiertos

Esta es una mejora incremental de seguridad del flujo, **no convierte toda la restauración en una única transacción de Supabase**. Las solicitudes HTTP siguen siendo operaciones separadas; si la conexión se interrumpe durante la fase final de limpieza, puede quedar una combinación de filas importadas y antiguas. Además, la importación de alimentos personales utiliza una clave única por cuenta y huella, por lo que una coincidencia puede actualizar el registro existente antes de que termine todo el proceso. La solución completa requiere una función transaccional del lado servidor, contrastada con el esquema real instalado.

Por ese motivo, el reemplazo debe probarse primero con una cuenta de prueba y una copia recuperable. No se ejecutó ninguna operación contra Supabase real ni se considera cerrada la auditoría de producción con las pruebas locales solamente.

## Verificación local realizada

En la revisión de esta entrega:

- Pasaron las 16 suites automatizadas disponibles (`tests/*.test.cjs`), incluidas las pruebas de restauración, sincronización, aislamiento de cuentas, catálogo, recetas, unidades, accesibilidad, planificación e informes.
- Los 66 archivos JavaScript del proyecto pasaron la comprobación de sintaxis.
- No se ejecutaron migraciones ni operaciones contra una cuenta real de Supabase.

Estos resultados validan el código local y los escenarios simulados por las pruebas; no reemplazan el checklist manual de producción de `tests/MANUAL-SYNC-PRODUCTION-CHECKLIST.md`.

---

<!-- Archivo original: README-ETAPA-B2.md -->

## README-ETAPA-B2.md

# Alimentación — Etapa B2

Esta etapa incorpora unidades con equivalencias explícitas y etiquetado del estado de preparación.

## Antes de publicar los archivos
1. Hacé un backup reciente desde la app/Supabase.
2. En Supabase SQL Editor ejecutá `sql/12-nutrition-units-preparation.sql` una sola vez. Es idempotente y no elimina filas. El backfill solo asigna `quantity_in_grams` cuando hay una equivalencia segura (gramos, densidad conocida, gramos por unidad conocidos o gramos por porción conocidos).
3. Verificá que Supabase responda `Success. No rows returned`.
4. Publicá el ZIP completo conservando la estructura de carpetas.

## Comportamiento
- Los nutrientes del catálogo siguen expresados por 100 g.
- `ml` solo aparece si existe densidad positiva en g/ml.
- `unidad` y `porción` solo aparecen si se conoce su peso en gramos.
- No se supone que 100 ml = 100 g.
- El estado crudo/cocido/preparado se guarda como etiqueta y no convierte nutrientes por sí solo. Los valores por 100 g deben corresponder al estado elegido.
- En recetas se puede indicar el peso final medido tras cocinar. Si se deja vacío, se usa la suma estimada de los ingredientes convertidos a gramos.
- Las comidas antiguas en gramos se backfillean sin recalcular sus nutrientes. Las filas históricas en ml/unidades/porciones solo reciben equivalencia si la propia fila ya contiene el factor explícito; no se copian conversiones actuales del catálogo a registros antiguos. Las filas sin conversión fiable se mantienen con peso equivalente desconocido y no se recalculan en silencio.

## Pruebas locales
Con Node.js, ejecutá `node tests/nutrition-stage-b2.test.cjs` desde la carpeta del proyecto.

Esta migración y las pruebas locales no sustituyen una prueba visual en tu dispositivo ni una verificación completa con dos cuentas de Supabase.

---

<!-- Archivo original: README-ETAPA-C2.md -->

## README-ETAPA-C2.md

# Agenda FICH — Etapa C2: auditoría final de Alimentación

Esta etapa parte de la C1 aceptada y se limita a estados, mensajes, sincronización y pruebas de regresión de Alimentación.

## Cambios
- Normaliza roles `status`, `aria-live="polite"` y `aria-atomic` para estados estáticos y generados dinámicamente en Alimentación.
- Clasifica mensajes de estado para dar señales visuales coherentes de error, pendiente o éxito sin sustituir el texto original.
- Añade una acción de **Reintentar sincronización** cuando la aplicación detecta un estado de error/advertencia, hay una cuenta activa y el dispositivo está en línea.
- El reintento lanza los mecanismos existentes de sincronización de preferencias y cola de consumo. No marca nada como guardado por sí mismo; solo los módulos propietarios pueden confirmar ese estado.
- El reintento está asociado al usuario activo, deshabilitado mientras trabaja y oculto si no hay conexión o si la sincronización ya se informó como guardada.
- Los módulos existentes de búsqueda ya descartan respuestas obsoletas; se agregaron pruebas de regresión para esa garantía.
- Se mantiene la navegación por teclado, el foco visible y los objetivos táctiles de la C1.

## Archivos modificados
- `index.html` (solo referencias al nuevo CSS/JS de Alimentación).

## Archivos nuevos
- `js/61-nutrition-final-audit.js`
- `css/82-nutrition-final-audit.css`
- `tests/nutrition-stage-c2.test.cjs`

## Pruebas
Ejecutar desde la carpeta del proyecto:

```bash
node tests/nutrition-stage-c2.test.cjs
```

No requiere migración SQL adicional. Las pruebas locales no sustituyen una prueba de integración contra el proyecto Supabase real o una inspección visual manual en dispositivos reales.

---

<!-- Archivo original: README-ETAPA-D2.md -->

## README-ETAPA-D2.md

# Agenda FICH — Etapa D2: privilegios mínimos en Supabase

## Qué reveló la auditoría real

El CSV exportado el 2026-10-12 muestra RLS habilitado en las siete tablas de Alimentación y policies propias para las operaciones esperadas. También muestra que `authenticated` conserva permisos de tabla más amplios en las seis tablas personales: `TRUNCATE`, `TRIGGER`, `REFERENCES` y `MAINTAIN`, además de CRUD. RLS no protege contra `TRUNCATE`, por lo que no conviene mantener ese permiso innecesario.

## Corrección

Ejecutar `sql/14-nutrition-minimum-privileges.sql` en Supabase SQL Editor. La migración:

- verifica que estén las siete tablas, RLS y las policies de lectura/CRUD que espera la app;
- revoca privilegios de tabla a `PUBLIC`, `anon` y `authenticated` en esas tablas;
- concede solo `SELECT` en `food_catalog` para `authenticated`;
- concede solo `SELECT`, `INSERT`, `UPDATE`, `DELETE` en las seis tablas personales;
- conserva sin cambios las policies RLS, las filas y los grants directos de `service_role`;
- verifica los privilegios efectivos después del cambio. Si alguna comprobación falla, la transacción se aborta y revierte.

El SQL no modifica datos ni elimina tablas, políticas o índices. No corrige datos históricos porque el CSV de auditoría es un reporte de esquema/permisos, no un informe de anomalías de filas.

## Verificación posterior

1. Ejecutar el SQL de D2 una sola vez en SQL Editor.
2. Esperar `Success. No rows returned`.
3. Volver a ejecutar `sql/13-nutrition-sync-audit-readonly.sql` y exportar el resultado. En `table_grant`, `authenticated` debe tener solo CRUD en tablas personales, `SELECT` en `food_catalog`, y no deben aparecer grants `anon`.
4. Probar con cuentas de prueba: guardar y desmarcar un consumo, recargar y confirmar estado e historial; repetir sin conexión y al reconectar. Verificar que el historial no se duplique.

## Límites de la verificación

Las pruebas automatizadas de la app usan Supabase simulado. No sustituyen la ejecución del SQL en el proyecto real ni la prueba manual con dos cuentas y dispositivos. Nunca compartir una clave `service_role` ni tokens de sesión.

---

<!-- Archivo original: README-ETAPA-E2.md -->

## README-ETAPA-E2.md

# Agenda FICH — Etapa E2: recetas, plan semanal y lista de compras

## Objetivo

Conectar el planificador por fechas con las recetas guardadas y con la lista semanal de compras, sin sustituir la rutina habitual ni convertir una comida planificada en un consumo ficticio.

Esta etapa trabaja dentro de Alimentación. No modifica Entrenamiento, Agenda, Calendario, autenticación ni navegación general.

## Qué cambia

### 1. Planificar desde una receta guardada

- El editor semanal carga las recetas mediante `AgendaNutritionData.loadRecipes()`, que consulta la sesión activa y limita los resultados a la cuenta autenticada.
- Al elegir una receta se pueden indicar las porciones que se planea preparar.
- Las cantidades de los ingredientes se escalan según `porciones planificadas / rendimiento guardado`.
- La planificación conserva una instantánea independiente de los ingredientes (nombre, marca, cantidad, unidad, estado crudo/cocido/preparado y categoría) y de los nutrientes disponibles.
- La instantánea conserva la referencia a la receta y las porciones elegidas. Editar la receta original más adelante no cambia silenciosamente una semana ya planificada.
- Se validan cantidades, unidades y rendimiento. Si los ingredientes no tienen cantidades/unidades utilizables, el guardado se detiene con un mensaje accionable en vez de inventar cantidades.

### 2. Alimentar la lista de compras desde el plan fechado

- «Generar desde el plan» lee exclusivamente las comidas de la cuenta activa y de la semana seleccionada.
- Usa las instantáneas guardadas en `nutrition_weekly_plan_items`, no la definición actual de la receta, para que el contenido de una semana no cambie de forma retroactiva.
- Agrupa ingredientes compatibles y suma cantidades cuando coinciden producto, marca, unidad, estado de preparación y condición de cantidad conocida.
- No mezcla gramos con mililitros, ni alimentos crudos con cocidos. Las cantidades desconocidas se mantienen explícitas y no se presentan como cero conocido. Si una comida heredada no trae unidad, no se asumen gramos: se conserva como «sin unidad» y cantidad desconocida.
- Omite la unidad especial `plan`, porque no representa una unidad medible para sumar.
- Conserva las referencias de las comidas que aportan cada producto en `source_meals`.

### 3. Proteger la lista existente durante la regeneración

- Los productos añadidos manualmente no se sobrescriben al regenerar la lista.
- Los productos generados no comprados que dejan de formar parte del plan se archivan en lugar de borrarse físicamente.
- Los productos marcados como comprados nunca se eliminan automáticamente por dejar de aparecer en el plan.
- Si un producto generado ya marcado como comprado coincide con un artículo del plan nuevo pero su cantidad cambió, se pregunta qué hacer. Aceptar actualiza la cantidad desde el plan conservando la marca de compra; Cancelar conserva exactamente la cantidad comprada y aun así continúa la regeneración del resto de la lista.
- Se conservan las protecciones por cuenta activa y los filtros del lado de Supabase. Se valida que la fecha de la lista corresponda al lunes de la semana.

## Archivos de código modificados

- `js/62-nutrition-week-planner-shopping.js`: protege cantidades de productos comprados ante cambios del plan, mejora la agrupación y expone funciones puras para pruebas.
- `js/63-nutrition-week-plan-editor.js`: editor semanal con selector de recetas, escalado por porciones, instantáneas de ingredientes/nutrientes y lectura segura de esas instantáneas para compras.
- `tests/nutrition-week-plan-recipes-e2.test.cjs`: pruebas unitarias y de integración simulada para recetas, semana, agrupación de ingredientes, permisos por cuenta y conflicto con productos comprados.

El `index.html` de la entrega ya carga `js/62-nutrition-week-planner-shopping.js`, `js/63-nutrition-week-plan-editor.js` y sus hojas de estilo locales. No hace falta modificar navegación ni HTML para esta etapa.

## Supabase y migraciones

Esta etapa no requiere una migración nueva. La funcionalidad necesita que ya estén instaladas las tablas de etapas anteriores:

- `nutrition_shopping_items`, creada por `sql/17-nutrition-shopping-list.sql`.
- `nutrition_weekly_plan_items`, creada por `sql/19-nutrition-weekly-plan.sql`.
- `nutrition_recipes`, creada por la migración de recetas de etapas previas.

No vuelvas a ejecutar una migración únicamente por esta etapa si ya está instalada. Si no tenés claro el estado del esquema, ejecutá primero los postchecks de solo lectura y revisá su resultado. Esta entrega no ejecutó ni puede certificar operaciones en tu proyecto real de Supabase.

## Pruebas locales realizadas

- 12 pruebas de E2: escala porciones, conserva instantáneas, valida ingredientes, comprueba filtros de cuenta/semana, detecta cambios en productos comprados y confirma que la agregación no mezcla unidades o preparaciones incompatibles.
- Las 17 suites automatizadas disponibles (`tests/*.test.cjs`) pasan.
- Los 66 archivos JavaScript pasan `node --check`.

Las pruebas de integración usan un cliente Supabase simulado. No sustituyen la validación manual en el navegador y en una cuenta de prueba.

## Prueba manual recomendada después de subir los archivos

1. Abrí Alimentación y entrá a «Planificar semana». Elegí una receta guardada, indicá una cantidad de porciones y guardala para una fecha concreta.
2. Cerrá y volvé a abrir el editor. Verificá que se conserva el nombre de la receta, las porciones y la cantidad de ingredientes.
3. Abrí «Lista de compras», elegí la misma semana y generá la lista. Verificá que se usan las cantidades escaladas, y que los mismos ingredientes compatibles de varias comidas se suman.
4. Confirmá que ingredientes en gramos y mililitros, o en estado crudo y cocido, permanecen en filas separadas.
5. Marcá como comprado un ingrediente generado. Cambiá las porciones de la receta y volvé a generar la lista. Probá ambas opciones del aviso: actualizar cantidad manteniendo la marca, o conservar la cantidad comprada.
6. Añadí un artículo manual y regenerá la lista. El artículo manual debe conservarse. Los productos generados antiguos no comprados deben archivarse si ya no son necesarios; los marcados como comprados no deben borrarse automáticamente.
7. Repetí una comprobación con una segunda cuenta de prueba y verificá que no se carguen datos de la primera.
8. Registrá un consumo real desde el flujo habitual únicamente cuando hayas consumido la comida. El plan semanal no registra consumos por sí mismo.

## Límites conocidos

La generación de la lista realiza varias escrituras remotas para actualizar, insertar y archivar productos. Las operaciones usan claves idempotentes y mensajes de error conservadores, pero el conjunto completo no es una transacción única del servidor. Si se pierde la conexión a mitad de la generación, revisá la lista al recuperar la conexión y volvé a generar: no des por terminada la operación solo porque se inició.

---

<!-- Archivo original: README-ETAPA-B3.md -->

## README-ETAPA-B3.md

# Agenda FICH — Etapa B3

## Alcance
Esta etapa modifica únicamente funciones de Alimentación. No agrega migraciones SQL ni toca módulos específicos de Agenda o Entrenamiento.

## Funciones nuevas
- **Copiar día**: copia todas las comidas desde un día de la semana a otro, incluye los alimentos estructurados y deja todos los alimentos nuevos como no consumidos. No reemplaza las comidas existentes. Si el destino ya contiene comidas, pide confirmación. Si una copia falla, intenta eliminar las comidas nuevas ya creadas mediante la función transaccional `delete_nutrition_meal_and_items`.
- **Deshacer eliminación**: antes de permitir eliminar una comida, guarda temporalmente en memoria la fila de la comida y sus alimentos. Después de eliminar, ofrece deshacer durante 30 segundos. La restauración conserva los IDs de la comida y de los alimentos para mantener referencias existentes al historial. Si la preparación del respaldo falla, no deja eliminar la comida. La opción solo está disponible en la página actual y no sobrevive a una recarga.
- **Estadísticas nutricionales**: consulta `nutrition_consumption_history` de la cuenta activa y presenta promedios de 7 o 30 días. Los promedios solo usan los días que tienen registros. Los días sin registros se muestran aparte de los días que sí tienen entradas con nutrientes en cero.
- **Duplicación individual más segura**: impide duplicar cuando no pudo cargar el detalle de alimentos; si falla guardar el detalle después de crear la comida, intenta retirar la copia incompleta.

## Archivos modificados/nuevos
- `index.html`: enlaza el nuevo módulo y su hoja de estilos.
- `js/53-nutrition-meal-copy.js`: evita copias individuales incompletas y comprueba que no cambie la cuenta durante la operación.
- `js/59-nutrition-routine-tools.js`: módulo nuevo con repetición del día, deshacer y estadísticas.
- `css/80-nutrition-routine-tools.css`: estilos del nuevo panel y diálogos.
- `tests/nutrition-stage-b3.test.cjs`: pruebas automatizadas locales.

## Instalación
1. Hacé una copia de seguridad del proyecto antes de reemplazar archivos.
2. Subí los archivos conservando exactamente las rutas indicadas.
3. No ejecutar SQL nuevo para esta etapa. La función de eliminación transaccional ya utilizada por la app debe estar presente en Supabase (se incorporó en la etapa de estabilización previa).
4. Probá copiar un día de prueba a otro día, confirmar que ningún alimento quede marcado como consumido, borrar una comida y usar Deshacer, y abrir Estadísticas.

## Validación realizada
- 11 pruebas de Etapa A, 7 de A2, 20 de B2 y 13 de B3 aprobadas localmente.
- Sintaxis JS revisada para los 60 módulos.
- Las 81 hojas CSS pasan el parser.
- No hay IDs HTML duplicados ni referencias locales rotas desde el HTML.
- Estos tests locales no sustituyen una prueba con tu sesión real de Supabase, celular y escritorio.

---

<!-- Archivo original: README-ETAPA-D3.md -->

## README-ETAPA-D3.md

# Agenda FICH — Etapa D3: verificación final de privilegios de Alimentación

## Resultado del CSV de SQL 13

El CSV adjunto confirma que la migración D2 quedó aplicada de forma coherente:

- RLS habilitado en las siete tablas de Alimentación.
- `authenticated`: solo `SELECT` en `food_catalog` y `SELECT/INSERT/UPDATE/DELETE` en las seis tablas personales.
- No aparecen grants de tabla para `anon` ni para `PUBLIC`.
- Las políticas por cuenta verifican `auth.uid() = user_id`; el detalle de comida además comprueba la propiedad de la comida padre y de los alimentos personalizados vinculados.
- La función `delete_nutrition_meal_and_items(text)` es `SECURITY INVOKER`, usa `search_path=""` y está concedida a `authenticated` y `service_role`.
- Se conserva la restricción única del historial `(user_id, meal_item_id, consumed_date)`.

El privilegio amplio de `service_role` es esperado para operaciones administrativas de servidor. Su clave nunca debe aparecer en el frontend.

## Hallazgo residual y ajuste D3

El CSV mostró `EXECUTE` para `PUBLIC`, `anon` y `authenticated` en `touch_nutrition_preferences_updated_at()`, una función de trigger. SQL 13 filtra la lista de funciones y no reporta todos los helpers de trigger; por eso D3 inspecciona todas las funciones asociadas a triggers de las siete tablas de Alimentación.

La migración revoca la ejecución directa de estas funciones para `PUBLIC`, `anon` y `authenticated`, sin tocar datos, tablas, políticas ni los triggers existentes. Si encuentra un trigger `SECURITY DEFINER`, se aborta para permitir una revisión manual en lugar de cambiarlo automáticamente. Los permisos de `service_role` no se modifican.

## Pasos

1. Guardá una copia de seguridad reciente.
2. En Supabase SQL Editor, ejecutá `sql/15-nutrition-trigger-function-rpc-lockdown.sql` una sola vez.
3. Ejecutá `sql/16-nutrition-sync-postcheck-readonly.sql` y exportá el resultado CSV.
4. Confirmá que RLS siga habilitado, los permisos de tabla conserven el alcance esperado, `anon`/`authenticated` no puedan ejecutar directamente las funciones de trigger y los tres contadores de integridad sean cero.

## Validación funcional pendiente

El CSV de SQL 13 es una auditoría de esquema y privilegios; no prueba por sí solo los flujos reales del navegador. Para cerrar la sincronización, usá una cuenta de prueba:

1. Registrá una comida con un alimento de prueba y recargá para comprobar persistencia.
2. Marcá el alimento como consumido, desmarcalo, recargá y verifica que el estado final corresponda a la última acción.
3. Repetí la operación mientras bloqueás la red del navegador; recuperá la conexión y usá el reintento de Alimentación.
4. Revisa el historial para asegurarte de que no aparezcan filas repetidas.
5. Iniciá sesión con una segunda cuenta de prueba y verifica que no pueda consultar ni modificar los datos de la primera.

No compartas contraseñas, tokens de sesión ni claves `service_role`. Estos cambios se limitan a Alimentación; no alteran Entrenamiento, Agenda ni navegación.

---

<!-- Archivo original: README-ETAPA-E3.md -->

## README-ETAPA-E3.md

# Agenda FICH — Etapa E3: despensa personal

## Qué incluye

La despensa agrega un inventario opcional por lotes personales, con cantidad, unidad, estado de preparación, vencimiento, ubicación y notas. Se integra con el plan semanal y la lista de compras de E2 sin modificar la rutina habitual ni registrar consumos ficticios.

- **Inventario:** crear lotes, sumar y retirar cantidades, editar metadatos y archivar/reactivar artículos sin borrar el historial.
- **Movimientos auditables:** cada existencia inicial, ingreso, retiro, corrección, compra y consumo queda registrada con cantidad anterior y posterior.
- **Faltantes de la semana:** compara los ingredientes planificados con los lotes activos y no vencidos. Solo convierte g ↔ kg y ml ↔ L; separa marcas, preparaciones y unidades incompatibles. No convierte volumen a masa ni inventa equivalencias.
- **Integración de compras:** cuando se regenera la lista, descuenta del requerimiento las existencias que coinciden con seguridad. Al marcar un producto comprado se ofrece agregarlo como lote nuevo a la despensa; la acción es idempotente para ese artículo de compra.
- **Uso confirmado de ingredientes:** permite confirmar una comida planificada y descontar los lotes compatibles con vencimiento más próximo primero. Se registra en una operación transaccional y no deja cantidades negativas. Una misma comida planificada no se puede descontar dos veces automáticamente.
- **Aislamiento por cuenta:** tablas con RLS, lectura de filas propias y funciones RPC `SECURITY DEFINER` con chequeo explícito de `auth.uid()`. Los usuarios no reciben permisos directos de escritura sobre las tablas de movimientos/stock; las cantidades se cambian por funciones transaccionales.
- **Accesibilidad y móvil:** controles táctiles, estados anunciados, foco visible, Escape y gestión del foco dentro del diálogo.

## Archivos cambiados o agregados

- `index.html`: carga el CSS y el módulo de despensa.
- `js/66-nutrition-pantry.js`: interfaz, inventario, faltantes, registro de compras y uso confirmado.
- `css/89-nutrition-pantry.css`: estilos encapsulados para la herramienta.
- `js/62-nutrition-week-planner-shopping.js`: integra la cobertura de despensa en la generación de compras y ofrece importar una compra marcada.
- `sql/23-nutrition-pantry.sql`: tablas, RLS, permisos mínimos y RPC de stock/consumo.
- `sql/24-nutrition-pantry-postcheck.sql`: postcheck de solo lectura.
- `tests/nutrition-pantry-stage-e3.test.cjs`: pruebas de cálculos, unidades, seguridad y carga.
- `tests/MANUAL-PANTRY-E3-CHECKLIST.md`: prueba manual en cuenta de prueba.

## Instalación

1. Hacé primero una copia de seguridad de Alimentación.
2. Verificá que estén instaladas las tablas de E2: `nutrition_weekly_plan_items`, `nutrition_shopping_items` y la tabla de recetas utilizada por el editor.
3. Ejecutá **una sola vez** `sql/23-nutrition-pantry.sql` en el SQL Editor de Supabase. La migración crea objetos nuevos de despensa; no elimina ni actualiza los registros de alimentación, agenda o entrenamiento existentes.
4. Ejecutá `sql/24-nutrition-pantry-postcheck.sql` y verificá que las tres tablas nuevas existan con RLS habilitado y los permisos RPC esperados.
5. Publicá `index.html`, `js/62-nutrition-week-planner-shopping.js`, `js/66-nutrition-pantry.js` y `css/89-nutrition-pantry.css`, respetando sus rutas.
6. Seguí `tests/MANUAL-PANTRY-E3-CHECKLIST.md` usando cuentas de prueba antes de cargar datos importantes.

## Límites que permanecen explícitos

- El inventario no es un sistema de lotes alimentarios certificado ni valida seguridad alimentaria; las fechas y cantidades son datos que ingresa el usuario.
- Los cálculos usan coincidencia conservadora por nombre, marca, unidad compatible y estado de preparación. No intentan inferir sinónimos.
- Las cantidades tienen precisión de tres decimales. En conversiones pequeñas de una unidad grande a una unidad pequeña, el descuento transaccional prefiere no retirar una fracción que la unidad almacenada no pueda representar con seguridad.
- Si la tabla de despensa aún no está instalada, la lista de compras E2 conserva el comportamiento previo y genera la lista completa sin descontar inventario, mostrando un aviso.
- Las pruebas locales inspeccionan el código y los cálculos puros, pero no prueban el proyecto real de Supabase. Deben verificarse RPC, permisos, RLS y consumo transaccional en una cuenta de prueba.

## Pruebas locales

Ejecutar desde el directorio del proyecto:

```bash
node tests/nutrition-pantry-stage-e3.test.cjs
for f in tests/*.test.cjs; do node "$f"; done
find js -name '*.js' -print0 | xargs -0 -n1 node --check
```

No se ejecutó la migración en la base real de Supabase desde esta entrega.

---

<!-- Archivo original: README-ETAPA-D4.md -->

## README-ETAPA-D4.md

# Agenda FICH — Etapa D4: plan semanal y lista de compras

## Qué incorpora

- Botón **Ver semana** dentro de Alimentación: muestra la plantilla de lunes a domingo de la cuenta activa, el número de comidas y los ingredientes detallados; el botón de cada día vuelve a la pantalla diaria existente.
- Botón **Lista de compras**: mantiene una lista independiente por usuario y semana del calendario, sincronizada en Supabase.
- Generación a partir de los ingredientes detallados del plan semanal habitual. Agrupa solo alimentos que coinciden tras normalizar tildes/capitalización y que tienen la misma marca, estado de preparación y unidad. No mezcla gramos con mililitros ni crudo con cocido.
- Los artículos generados se suman con precisión de tres decimales. Los estados de compra se preservan al regenerar. Los ingredientes generados que dejan de estar planificados y no están comprados se archivan (`active=false`) en lugar de eliminarse; los elementos manuales y los marcados como comprados permanecen.
- Permite añadir productos manuales, marcarlos comprados, eliminarlos y exportar la lista a CSV.
- La lista y las marcas se guardan por `user_id`/`week_start`, por lo que se comparten entre dispositivos al iniciar sesión con la misma cuenta.
- Las operaciones comprueban la cuenta activa antes y después de leer/escribir. Los errores no se presentan como guardados.
- El CSV neutraliza celdas que podrían ejecutarse como fórmulas en Excel/hojas de cálculo.

## Importante sobre el modelo semanal

Las comidas actuales de Agenda FICH usan una plantilla recurrente con `day` del 0 al 6. La vista semanal describe esa plantilla, no versiones históricas de cada semana. La lista de compras tiene fechas de semana propias, pero al generarla usa la plantilla semanal actual. El proyecto no reescribe ni crea comidas y no cambia la semántica de consumo.

Solo se agrupan ingredientes almacenados en `nutrition_meal_items`. Las comidas antiguas con solo una descripción de texto no se convierten automáticamente en productos, porque no se pueden deducir sus cantidades de forma fiable.

## Instalación

1. Guardá una copia de seguridad de la versión anterior.
2. En Supabase SQL Editor, ejecutá `sql/17-nutrition-shopping-list.sql` una sola vez.
3. Ejecutá `sql/18-nutrition-shopping-list-postcheck.sql` y revisá que RLS esté activo, `anon`/`PUBLIC` no tengan permisos y `authenticated` tenga solo CRUD. Compartí el CSV si hay errores; no compartas tokens, contraseñas ni claves privadas.
4. Subí todos los archivos del proyecto respetando sus rutas. El HTML referencia `css/83-nutrition-week-planner-shopping.css` y `js/62-nutrition-week-planner-shopping.js`.
5. Probá primero con una cuenta de prueba. No se requiere modificar ni borrar las tablas previas de Alimentación.

## Pruebas locales

```sh
node tests/nutrition-week-planner-d4.test.cjs
node tests/nutrition-sync-hardening-d1.test.cjs
```

El resto de `tests/*.test.cjs` son las comprobaciones regresivas heredadas de etapas previas.

## Prueba funcional real de sincronización pendiente

La auditoría SQL D3 no puede simular un navegador en modo offline. Antes de considerar la sincronización de producción completamente certificada, hacer esta prueba con una cuenta de test:

1. Crear una comida temporal y agregar un alimento detallado con conversión válida.
2. Marcar el alimento como consumido, desmarcarlo y volver a marcarlo; recargar la página y confirmar que persiste el último estado.
3. En herramientas de desarrollador del navegador, activar Offline, cambiar el consumo y confirmar que la interfaz dice pendiente (no guardado en servidor).
4. Volver Online y usar reintentar sincronización. Confirmar que el estado final coincide con la última acción y no aparecen duplicados en el historial.
5. Repetir con una interrupción después de enviar una petición cuando sea posible; si el cliente no sabe si el servidor alcanzó a escribir, confirmar que el reintento no genere filas duplicadas.
6. Iniciar sesión con una segunda cuenta de prueba y verificar que no vea ni pueda modificar la comida/lista de la primera.
7. Borrar solo los datos de prueba desde la interfaz y confirmar que no queden filas en el historial de prueba.

No compartas credenciales, tokens de sesión ni `service_role`.

## Alcance protegido

Esta etapa solo incorpora recursos de Alimentación, una nueva tabla con RLS y documentación/pruebas. No modifica los módulos existentes de Entrenamiento, Agenda, autenticación o navegación, ni las filas nutricionales existentes.

---

<!-- Archivo original: README-ETAPA-E4A.md -->

## README-ETAPA-E4A.md

# Agenda FICH — Etapa E4A: recetas avanzadas y registro de preparaciones

## Alcance

Esta entrega se concentra en **Alimentación**. Amplía el sistema de recetas que ya existía; no cambia Entrenamiento, Agenda, Calendario, autenticación ni navegación general.

### Funciones incluidas

- **Instrucciones paso a paso:** cada receta puede conservar hasta 40 pasos; se recortan espacios y no se guardan líneas vacías. Cada paso admite hasta 1000 caracteres.
- **Tiempos:** tiempo estimado de preparación y de cocción, en minutos enteros de 0 a 1440.
- **Modo de cocina:** presenta un paso grande por pantalla/modal con progreso, navegación anterior/siguiente, compatibilidad con pantallas estrechas y solicitud de `Screen Wake Lock` cuando el navegador seguro lo permite. Al cerrar el modo, libera la solicitud de pantalla activa.
- **Variantes independientes:** “Crear variante” copia ingredientes, instrucciones y tiempos a una receta nueva relacionada con la original. La edición posterior no modifica la receta original. El servidor verifica que la relación padre-variante pertenezca a la misma cuenta.
- **Registrar preparación real:** fecha, porciones obtenidas, peso final medido opcional y notas de esa tanda.
- **Historial inmutable de preparaciones:** cada registro captura desde el servidor el nombre, los ingredientes, las instrucciones, tiempos y valores nutricionales de la receta tal como existían al registrar la tanda. Editar o eliminar la receta no reescribe esa instantánea histórica.
- **Idempotencia:** el registro usa una clave de operación única por cuenta; un reintento con la misma clave devuelve la preparación anterior en lugar de crear un duplicado.
- **Seguridad:** RLS para lectura del historial, escritura mediante RPC autenticada, verificación explícita del usuario dueño de la receta y permisos mínimos para el historial.
- **Sin efectos colaterales en inventario/consumo:** registrar una tanda no inventa consumos y no descuenta automáticamente la despensa.

## Archivos modificados o añadidos

- `js/49-nutrition-persistence.js`: guarda los metadatos de receta y expone operaciones de historial.
- `js/58-nutrition-advanced.js`: editor, variantes, modo paso a paso y registro/historial de preparaciones.
- `css/76-nutrition-advanced.css`: estilos locales y adaptables para las nuevas vistas.
- `sql/25-nutrition-recipes-advanced.sql`: migración aditiva de campos, vínculo de variantes, tabla de historial y RPC.
- `sql/26-nutrition-recipes-advanced-postcheck.sql`: comprobación SQL de solo lectura.
- `tests/nutrition-recipes-advanced-e4.test.cjs`: pruebas estáticas y dinámicas de la etapa.
- `tests/MANUAL-RECIPES-E4A-CHECKLIST.md`: validación manual en Supabase y navegador.

## Instalación

1. Hacé una exportación/copia de seguridad de Alimentación antes de modificar el esquema.
2. En Supabase SQL Editor, ejecutá **una sola vez** `sql/25-nutrition-recipes-advanced.sql`. Es una migración aditiva; no elimina filas ni reescribe las recetas que ya existen.
3. Ejecutá `sql/26-nutrition-recipes-advanced-postcheck.sql` y verificá que aparezcan las cuatro columnas nuevas, la tabla de historial con RLS habilitado, su política de lectura y el permiso `EXECUTE` de `nutrition_record_recipe_preparation` para `authenticated`.
4. Subí a GitHub los tres archivos de runtime modificados, respetando exactamente sus rutas. No se necesita editar `index.html`; estos módulos y estilos ya se cargaban.
5. Seguí la lista `tests/MANUAL-RECIPES-E4A-CHECKLIST.md` con una cuenta de prueba antes de usar datos importantes.

La migración no se ejecutó desde esta entrega porque no tengo una conexión autorizada a tu proyecto Supabase activo. No marques la etapa como probada en producción hasta completar el postcheck y la lista manual.

## Pruebas locales

```bash
node tests/nutrition-recipes-advanced-e4.test.cjs
for f in tests/*.test.cjs; do node "$f"; done
find js -name '*.js' -print0 | xargs -0 -n1 node --check
```

Las pruebas automáticas verifican las reglas de validación, el envío de los datos al RPC, el aislamiento por usuario en las consultas y la estructura de seguridad prevista. No reemplazan una prueba real con dos cuentas de Supabase ni una comprobación visual en todos los teléfonos.

## Reversión segura

Para volver a los archivos JavaScript/CSS anteriores, revertí esos archivos en GitHub. **No borres las columnas, la tabla de historial ni la función SQL después de haber registrado preparaciones**, ya que podrías eliminar el acceso a datos históricos. La migración está diseñada para permitir que el código anterior ignore los campos nuevos.

---

<!-- Archivo original: README-ETAPA-E4B.md -->

## README-ETAPA-E4B.md

# Agenda FICH — Etapa E4B: auditoría nutricional y comparación de períodos

## Alcance

Esta etapa continúa desde E4A y se limita al módulo de **Calidad, historial y exportación de Alimentación**. Amplía los campos de trazabilidad que ya existen desde las etapas D7/D8; no requiere una migración SQL nueva y no modifica deliberadamente Entrenamiento, Agenda, Calendario, autenticación ni la navegación general.

## Mejoras incluidas

### 1. Auditoría orientativa de datos nutricionales

- Revisa alimentos personales que estén guardados en `user_foods`.
- Señala valores negativos en calorías, proteínas, carbohidratos, grasas o fibra.
- Advierte sobre cantidades que superan umbrales orientativos por 100 g (más de 950 kcal o más de 100 g para un nutriente expresado en gramos).
- Compara de forma aproximada la energía de etiqueta con `4 kcal/g` para proteínas y carbohidratos y `9 kcal/g` para grasas. La discrepancia solo genera una advertencia: fibra, alcoholes, redondeos y criterios de etiquetado pueden explicar diferencias. **No es una verificación científica ni certifica un alimento.**
- Identifica metadatos contradictorios entre estado de calidad, campos faltantes y fecha de verificación.
- Detecta nutrientes sin valor numérico que no figuren declarados como faltantes y registros con procedencia insuficiente.
- Nunca cambia ni elimina los valores auditados. Cada hallazgo incluye detalle y puede exportarse en CSV para una revisión manual.

### 2. Comparación de períodos equivalentes

- Compara el período seleccionado con el período inmediatamente anterior de igual duración.
- Muestra días con registros, días sin registros, totales, diferencias y cambios porcentuales cuando ambos totales son completos.
- Si algún día registrado no tiene el nutriente completo, el total no se presenta como completo. Cuando existen días con datos válidos, el informe puede mostrar un subtotal claramente etiquetado como parcial y el promedio acompañado por su denominador (`N` días con dato).
- Diferencia un día sin consumos registrados de un día registrado cuyo total real es cero.
- Si no se puede obtener el período anterior, conserva el informe actual y muestra que la comparación no está disponible.
- Para evitar bajar los mismos alimentos dos veces, la segunda consulta acepta `includeFoods:false` y recupera únicamente el historial del período anterior. La consulta sigue comprobando la identidad de la cuenta, aplicando `user_id`, filtrando el período en Supabase y paginando las filas.

### 3. Filtro por categoría de comida

- Añade un filtro para todas las comidas, desayuno, media mañana, pre/post entrenamiento, almuerzo, merienda, cena, colación, antes de dormir y otra/sin categoría.
- Reconoce las claves históricas (`lunch`, `snack`, `dinner`, etc.) y las claves en español de las versiones nuevas (`almuerzo`, `merienda`, `cena`, etc.).
- Aplica el filtro a los resúmenes diarios, comparación e historial exportado. Al cambiar las fechas sin aplicarlas, las exportaciones del historial y del resumen quedan desactivadas para no descargar datos antiguos con un nombre de rango nuevo.

### 4. Exportaciones ampliadas

- Conserva las exportaciones de alimentos, historial y resumen diario.
- Añade auditoría CSV con una fila por hallazgo y una fila explícita para cada alimento sin alertas detectadas.
- Añade a la exportación de alimentos el número y los títulos de las alertas orientativas.
- Mantiene la neutralización de fórmulas en celdas CSV.

## Archivos de runtime modificados

- `js/49-nutrition-persistence.js`: permite omitir la descarga de alimentos al consultar solo el período comparativo.
- `js/65-nutrition-quality-report.js`: auditoría orientativa, comparación, filtro y exportación de auditoría.
- `css/88-nutrition-quality-report.css`: estilos de los nuevos paneles, responsivos y acotados al informe de Alimentación.

`index.html` ya carga el JavaScript y la hoja de estilos necesarios; no se modifica en esta entrega. No se añade SQL porque las columnas de procedencia y estado de calidad usadas por esta etapa ya forman parte de las migraciones anteriores.

## Instalación

1. Hacé una copia de seguridad normal de los datos antes de reemplazar archivos de la aplicación.
2. Reemplazá en GitHub los tres archivos de runtime de la sección anterior, respetando exactamente las rutas.
3. No ejecutes una migración SQL nueva para E4B.
4. Publicá/desplegá la aplicación y probá la lista manual `tests/MANUAL-QUALITY-REPORT-E4B-CHECKLIST.md` con una cuenta de prueba.

## Pruebas automatizadas

```bash
node tests/nutrition-stage-e4b-quality-comparison.test.cjs
for f in tests/*.test.cjs; do node "$f"; done
find js -name '*.js' -print0 | xargs -0 -n1 node --check
```

Las pruebas locales no reemplazan una comprobación con la instancia real de Supabase ni una prueba visual en dispositivos físicos.

## Interpretación de las alertas

- `error`: regla simple que merece revisión inmediata (por ejemplo, un nutriente negativo).
- `warning`: inconsistencia o dato incompleto que debe verificarse contra una fuente fiable.
- `info`: recordatorio de mantenimiento, como una fecha de verificación antigua.

Los umbrales y la regla de energía frente a macronutrientes son heurísticos; pueden dar falsos positivos y falsos negativos. La aplicación no debe editar automáticamente un alimento por un hallazgo. Verificar un alimento sigue siendo una confirmación del usuario, no una certificación independiente de la exactitud de los valores.

## Datos del CSV de Supabase adjunto

El CSV de salida aportado con la entrega anterior indica que `nutrition_recipe_preparation_history` existe, tiene RLS habilitado y una política de `SELECT` propia; también lista las columnas avanzadas de recetas y `EXECUTE` para `nutrition_record_recipe_preparation` en `authenticated`, `postgres` y `service_role`. Ese resultado es consistente con la instalación de E4A, pero no prueba por sí solo todos los casos de aislamiento, permisos ni comportamiento transaccional en producción. E4B no altera esa tabla ni requiere modificar sus permisos.

---

<!-- Archivo original: README-ETAPA-D5.md -->

## README-ETAPA-D5.md

# Agenda FICH — Etapa D5: planificación semanal con fechas reales

## Qué incorpora
- Nuevo botón **Planificar semana**, separado de la rutina habitual.
- Cada plan pertenece a un lunes de calendario y contiene comidas fechadas, horario, categoría y notas.
- Permite añadir comidas manuales o seleccionar una comida de la rutina habitual para copiar su título, hora, ingredientes y nutrientes como instantánea.
- **Copiar rutina habitual** crea el plan fechado solo si la semana está vacía; nunca reemplaza una planificación existente.
- Permite editar o quitar comidas de la semana sin modificar la rutina habitual ni los registros históricos.
- La lista de compras D4 ahora se genera desde los ingredientes detallados de la semana fechada elegida, no desde la rutina repetida genérica.
- El modelo guarda instantáneas de ingredientes/nutrientes para que futuras ediciones de la rutina no cambien lo que ya se planificó.
- La lista de compras distingue `quantity_known` de cero real; una cantidad desconocida no se suma a una cantidad conocida ni se muestra como cero inventado.
- Aislamiento de usuario con RLS, permisos CRUD mínimos, clave única por usuario/semana/plan y vínculo de plantilla con `ON DELETE SET NULL`.

## Instalación
1. Guardá una copia de seguridad de la versión anterior.
2. En Supabase SQL Editor ejecutá `sql/19-nutrition-weekly-plan.sql` una sola vez. Además de crear el plan fechado, añade la columna `quantity_known` a la tabla de compras que ya existe; no borra ni reescribe artículos.
3. Ejecutá `sql/20-nutrition-weekly-plan-postcheck.sql`, exportá el resultado y adjuntalo si algún permiso o contador no coincide.
4. Subí los archivos respetando sus rutas, incluido `index.html`, `js/62-nutrition-week-planner-shopping.js`, `js/63-nutrition-week-plan-editor.js` y `css/86-nutrition-week-plan-editor.css`.
5. Abrí **Alimentación → Planificar semana**. Importá la rutina habitual o añadí unas comidas de prueba. Después abrí **Lista de compras → Generar desde el plan**.

## Importante
- La tabla nueva no modifica las comidas habituales ni el historial existente.
- La planificación semanal guarda instantáneas. Si editás ingredientes de una plantilla más tarde, un plan ya creado no se actualiza hasta que lo edites/cambies por otra plantilla.
- Si se elimina una plantilla original, `source_meal_id` pasa a null; la instantánea queda disponible.
- No se suman gramos y mililitros ni se inventan ingredientes. Comidas sin `nutrition_meal_items` detallados se pueden planificar, pero no generan artículos automáticamente; añadí los productos manualmente si corresponde.
- La generación de lista usa upserts por clave estable y preserva artículos comprados/manuales. Las operaciones de varias filas no son una transacción única; si se interrumpen, la aplicación indica el error y se puede reintentar sin duplicar claves generadas.

## Pruebas locales
```sh
node tests/nutrition-week-planner-d5.test.cjs
node tests/nutrition-week-planner-d4.test.cjs
```
Pruebas reales pendientes: crear una semana de prueba, validar persistencia entre dispositivos con la misma cuenta, verificar aislamiento con una segunda cuenta y comprobar que la lista de compras refleja solo esa semana. El CSV SQL 18 confirmó que la lista de compras estaba vacía antes de esta ampliación; aun así, la prueba funcional de nuevas filas sigue pendiente.

## Alcance protegido
Solo se agrega una tabla nueva y recursos de Alimentación. No se cambian los módulos de Entrenamiento, Agenda, autenticación ni navegación, ni se actualizan registros nutricionales existentes.

---

<!-- Archivo original: README-ETAPA-E5.md -->

## README-ETAPA-E5.md

# Agenda FICH — Etapa E5: exportación útil y acabado cotidiano de Alimentación

## Alcance

Etapa incremental sobre E4B, limitada a los módulos propios de Alimentación para planificación fechada, despensa y estado de sincronización nutricional. No requiere migraciones SQL y no necesita cambios en `index.html`, CSS, Entrenamiento, Agenda ni Calendario.

## Mejoras incluidas

### 1. Exportar plan semanal fechado

- El editor de `Planificar semana` incorpora **Exportar plan CSV**.
- La exportación usa los registros cargados para la semana activa y vuelve a verificar que la cuenta no haya cambiado.
- El CSV incluye una fila resumen por comida y filas específicas de ingredientes. El resumen contiene las notas, los macros de referencia y la procedencia/rendimiento de la receta cuando están disponibles; las filas de ingrediente contienen marca, cantidad, estado de conocimiento de cantidad, unidad, preparación y categoría.
- Cuando una cantidad es desconocida se exporta vacía y marcada como no definida: no se convierte en cero.
- Al cambiar de semana, la caché anterior se limpia antes de iniciar la nueva lectura. Si la lectura falla, el botón permanece deshabilitado y no puede descargar filas antiguas con el nombre de una semana nueva.

### 2. Exportar las vistas de despensa

El botón **Exportar vista CSV** descarga los datos de la vista actualmente seleccionada:

- **Inventario:** lotes activos y archivados, marca, cantidad, unidad, preparación, vencimiento, ubicación, notas y fecha de actualización.
- **Faltantes de compras:** cantidad necesaria, stock compatible y cantidad faltante; los casos desconocidos continúan identificándose como desconocidos.
- **Uso de comidas:** instantáneas del plan fechado y los ingredientes que se seleccionaron para esa semana.
- **Movimientos:** últimos 100 movimientos que presenta la vista, con fecha, tipo, cambio, saldo anterior y posterior y motivo. El nombre del archivo indica expresamente que es la ventana de los últimos 100 registros, no un historial ilimitado.

Las exportaciones verifican la cuenta activa y limpian las cachés al cerrar la despensa o detectar un cambio de sesión. La exportación no modifica datos ni registra compras/consumos.

### 3. Seguridad y compatibilidad CSV

- Los archivos usan UTF-8 con BOM y separador `;`, apropiado para abrirse con aplicaciones de hojas de cálculo configuradas para español.
- Las celdas que comienzan con caracteres susceptibles de interpretarse como fórmula (`=`, `+`, `-`, `@`, incluso después de espacios) se neutralizan antes de entrecomillarse.
- Las URLs temporales de descarga no se revocan inmediatamente: se espera 1,5 segundos para dar tiempo al navegador a iniciar la descarga.
- Se mantiene la exportación existente de lista de compras; solo se ajusta la revocación del URL temporal.

### 4. Estado sin conexión más transparente

El aviso nutricional diferencia las preferencias/favoritos y determinados consumos que pueden conservarse localmente de las comidas, recetas, planificación, compras y despensa, que requieren conexión para confirmar el guardado. El mensaje deja explícito que no todas las operaciones se encolan automáticamente. No se agregó una promesa de funcionamiento sin conexión que el código actual no pueda garantizar.

## Archivos de runtime modificados

- `js/57-nutrition-account-sync.js`
- `js/62-nutrition-week-planner-shopping.js`
- `js/63-nutrition-week-plan-editor.js`
- `js/66-nutrition-pantry.js`
- `tests/nutrition-stage-e5-final-polish.test.cjs` (nueva suite)

No se cambian SQL, `index.html`, CSS ni módulos específicos de Entrenamiento. No se debe ejecutar ninguna migración por E5.

## Instalación

1. Si la última versión desplegada es E4B, reemplazá en GitHub los cuatro archivos JavaScript de runtime de arriba, respetando las rutas.
2. No hace falta modificar el HTML ni ejecutar consultas SQL nuevas.
3. Publicá la app y seguí la lista de pruebas manuales `tests/MANUAL-E5-EXPORT-OFFLINE-CHECKLIST.md`.
4. Verificá cada vista con una cuenta de prueba antes de exportar datos importantes.

## Pruebas automatizadas

Desde la raíz del proyecto:

```bash
node tests/nutrition-stage-e5-final-polish.test.cjs
for f in tests/*.test.cjs; do node "$f"; done
find js -name '*.js' -print0 | xargs -0 -n1 node --check
```

Estas pruebas cubren la composición del CSV, el alineamiento de columnas, la neutralización de fórmulas, el rechazo de cachés de otra semana y la separación de cuentas a nivel de código. No reemplazan la prueba visual en un teléfono ni la verificación con el proyecto real de Supabase.

---

<!-- Archivo original: README-ETAPA5.md -->

## README-ETAPA5.md

# Agenda FICH V98 — Etapa 5: acabado y verificación

Esta etapa continúa desde la versión de la Etapa 4. Los cambios se concentran en la presentación y accesibilidad de Alimentación, junto con una corrección defensiva de inicialización en Agenda.

## Cambios incluidos

- Nuevo `css/77-nutrition-stage5-polish.css`, cargado desde `index.html`, con estilos limitados principalmente a Alimentación, sus formularios y diálogos avanzados.
- Mejor legibilidad de los textos secundarios, estados, cantidades y resúmenes.
- Controles táctiles más grandes, foco visible para teclado, respeto de `prefers-reduced-motion` y ajustes para pantallas angostas.
- Diálogos avanzados con nombre accesible, cierre mediante Escape, retorno del foco al control que abrió el diálogo, bloqueo/restauración del desplazamiento del fondo y contención del foco al navegar con Tab.
- Avisos de estado con roles accesibles `status`/`alert`.
- Protección del módulo de Agenda: la opción de sugerencias automáticas se deshabilita con una explicación si `autoSuggest` no existe, en lugar de producir un `ReferenceError` durante la inicialización. La funcionalidad de sugerencias automáticas no se implementa con este cambio.

## Archivos modificados respecto de Etapa 4

- `index.html`: carga la nueva hoja de estilos.
- `js/58-nutrition-advanced.js`: accesibilidad de los diálogos y avisos.
- `js/22-v46-timeblock-script.js`: evita que la referencia inexistente a `autoSuggest` interrumpa la inicialización del módulo de Agenda.
- `css/77-nutrition-stage5-polish.css`: hoja nueva.

No se modificaron archivos específicos de Entrenamiento. No se añadieron ni cambiaron migraciones SQL en esta etapa.

## Verificaciones locales

- 60 archivos JavaScript: todos pasan `node --check`.
- 79 hojas CSS: sin errores de análisis de sintaxis.
- 515 IDs en el HTML: sin duplicados.
- 138 referencias HTML a recursos: sin rutas locales faltantes.
- Referencias `url(...)` de CSS: sin recursos locales faltantes.
- Flujo de navegador con Supabase simulado: creación de comida, alimento personalizado, receta, agregado de una porción, persistencia simulada de los alimentos de la comida, marcar/desmarcar consumo, crear/quitar registro de historial, abrir/cerrar diálogo con Escape y retorno del foco.
- Navegación regresiva por Alimentación, Entrenamiento y Agenda, y regreso a Alimentación.
- Prueba visual de diálogos en tema claro, además de anchos de 375 px y 320 px sin desbordamiento horizontal.
- Comparación de archivos contra Etapa 4: los archivos específicos de Entrenamiento permanecen idénticos.

## Límites de las pruebas

Las pruebas de navegador se realizaron con un cliente Supabase simulado en memoria; **no** prueban autenticación, políticas RLS, migraciones ni escrituras contra el proyecto real. Las peticiones de clima y Open Food Facts se bloquearon deliberadamente en el entorno aislado, así que esos servicios externos tampoco se validaron en línea. Antes de dar la sección por validada en producción, probá la versión desplegada con tu cuenta y Supabase.

## Instalación

Descomprimí el ZIP y subí el contenido completo al repositorio de GitHub Pages, conservando las carpetas. En esta etapa no hay una migración nueva: continúan siendo necesarias las migraciones de las Etapas 3 y 4 que correspondan a las funciones que uses (`06-nutrition-account-sync.sql` y `07-nutrition-advanced.sql`). No ejecutes de nuevo una migración sin comprobar primero si ya se aplicó.

---

<!-- Archivo original: README-ETAPA-D6.md -->

## README-ETAPA-D6.md

# Agenda FICH — Etapa D6: buscador inteligente y lector de códigos

## Qué incorpora
- Búsqueda externa ordenada por relevancia, coincidencias exactas primero y tolerancia conservadora a errores tipográficos comunes.
- Deduplicación de respuestas de Open Food Facts. Cuando el mismo código aparece más de una vez, prioriza la copia con datos nutricionales más completos.
- Detección explícita de energía, proteínas, carbohidratos y grasas que no estén presentes como datos por 100 g. Un campo omitido no se presenta como si su valor cero estuviera confirmado.
- Panel de código de barras dentro del catálogo de Alimentación. Permite escribir manualmente códigos EAN-8, UPC-A, EAN-13 y GTIN-14.
- Escaneo con cámara cuando el navegador admite `BarcodeDetector` y `getUserMedia` (normalmente en HTTPS o localhost). Si no están disponibles o se deniega el permiso, el ingreso manual continúa funcionando.
- Detención de la cámara al cerrar el panel, al pasar la página a segundo plano o antes de abandonar la página.
- Al localizar un producto, se envía al selector actual de alimentos; no se guarda ni se añade a una comida automáticamente. El usuario debe revisar nombre, marca, cantidad y valores antes de confirmar.
- Los productos externos con cualquiera de los cuatro valores nutricionales principales desconocido no pueden añadirse a un registro ni guardarse como alimento propio hasta completar esos datos. Esto evita interpretar datos omitidos como ceros reales.
- Caché de búsqueda con nueva versión para no reutilizar indefinidamente resultados guardados con el formato anterior.

## Instalación
1. Hacé una copia de seguridad de D5.
2. Subí los archivos del proyecto completo o aplicá el parche manteniendo las rutas.
3. No requiere SQL nuevo ni cambios en Supabase.
4. Abrí Alimentación → Buscar o elegir alimento → Escanear / ingresar código.
5. La cámara requiere permiso del navegador y un contexto seguro. Podés usar siempre la entrada manual como alternativa.

## Límites importantes
- Open Food Facts puede no contener el producto o tener datos incompletos. Siempre revisá la etiqueta física antes de confirmar sus valores.
- Un código con dígito de control no válido se consulta igualmente, pero la interfaz muestra una advertencia; no se bloquean códigos que algunas fuentes gestionen de manera excepcional.
- El soporte real de cámara depende del navegador y del dispositivo; la ruta manual es la alternativa garantizada.
- La búsqueda por texto depende de Open Food Facts para resultados externos. El catálogo personal se sigue consultando primero.
- No se modifican comidas, recetas, historial, rutina semanal ni registros existentes.

## Pruebas
Ejecutar la prueba nueva:
```sh
node tests/nutrition-stage-d6-search-barcode.test.cjs
```
Y todas las suites:
```sh
for f in tests/*.test.cjs; do node "$f" || exit 1; done
```

## Alcance protegido
Solo se modifican el adaptador externo y el módulo de catálogo de Alimentación, el HTML de referencias, y se agregan recursos de lector, estilos, pruebas y documentación. No se modifican módulos de Entrenamiento, Agenda, autenticación ni navegación.

---

<!-- Archivo original: README-ETAPA-E6.md -->

## README-ETAPA-E6.md

# Agenda FICH — Etapa E6: auditoría visual, uso táctil y accesibilidad móvil

## Objetivo

Refinar la presentación y la interacción de **Alimentación** en móviles y tabletas sin cambiar reglas globales ni lógica de Entrenamiento, Agenda o Calendario. Esta etapa no agrega funciones de nutrición ni altera datos; trabaja sobre la capa de presentación y pruebas.

## Cambios implementados

- Los nombres de calorías, proteínas, carbohidratos y grasas pueden envolverse correctamente en tarjetas estrechas; los valores largos no invaden la tarjeta contigua.
- El selector de días pasa a cuadrícula responsiva, con cuatro columnas en móviles habituales y tres en los anchos más estrechos.
- Las pestañas de comidas y las acciones principales se adaptan a columnas flexibles, sin forzar un ancho mínimo que provoque desplazamiento horizontal.
- Los objetivos táctiles de los controles importantes de Alimentación llegan a un mínimo de 44 px en teléfonos y dispositivos táctiles tipo tableta; los controles no pierden su separación ni sus rótulos.
- Los campos de texto de los formularios nutricionales usan 16 px en dispositivos táctiles pequeños para reducir el zoom automático de Safari al enfocarlos.
- Los diálogos de comida y objetivos respetan los márgenes seguros, la altura dinámica del viewport y el desplazamiento interno. La cabecera de cierre y la acción de guardar permanecen disponibles al recorrer formularios largos.
- En teléfonos apaisados y tabletas táctiles, el editor de comida mantiene el cierre y el guardado visibles mientras su contenido se desplaza.
- Se conserva un indicador de foco visible, movimiento reducido y presentación en colores forzados/alto contraste.
- Las reglas CSS están limitadas a `#nutritionPanel` y a los diálogos de Alimentación; no se añadieron reglas globales de `body`, `html`, navegación, Agenda, Calendario ni Entrenamiento.

## Archivos necesarios para instalar

Esta etapa requiere **solo dos archivos de runtime**:

1. `index.html` — incluye el enlace a la hoja E6 después de los estilos previos de Alimentación.
2. `css/90-nutrition-mobile-e6.css` — contiene los ajustes responsive y de accesibilidad.

No requiere JavaScript nuevo, migraciones SQL ni cambios en Supabase. En GitHub hay que conservar la ruta `css/90-nutrition-mobile-e6.css` exactamente.

## Comprobaciones automatizadas

- La suite `tests/nutrition-mobile-accessibility-e6.test.cjs` pasa 20 aserciones de estructura y CSS.
- La auditoría visual en Chromium comprobó 7 viewports: `320×740`, `360×800`, `390×844`, `430×932`, `768×1024` (entrada táctil), `844×390` (apaisado táctil) y `1366×768` (escritorio).
- Se agregó además una medición de altura reducida `320×400` como aproximación al área visible cuando aparece un teclado móvil. No es un teclado real.
- En los viewports táctiles evaluados no se detectó desbordamiento horizontal, etiquetas nutricionales desbordadas ni controles visibles menores de 44 px. Los diálogos permanecen dentro del ancho y su contenido se desplaza internamente; la acción de guardar queda visible en las vistas táctiles comprobadas.
- El informe JSON está en `tests/artifacts/e6/viewport-audit.json`; las capturas de vista previa están en `tests/artifacts/e6/screenshots/`.
- La batería de pruebas Node del proyecto debe ejecutarse para verificar las regresiones de las etapas anteriores.

### Reproducir la auditoría visual (opcional)

Requiere Python, Playwright para Python y Chromium:

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/e6_mobile_viewport_audit.py --screenshots
```

El script elimina los scripts de la app y crea un fixture estático a partir del HTML/CSS para evitar llamadas de autenticación o Supabase. **Evalúa layout y tamaños, no la ejecución completa de la app ni los datos reales de una cuenta.**

## Límites de la verificación

La simulación de Chromium no equivale a probar físicamente Safari/iOS, Chrome/Android, un teclado real, VoiceOver/TalkBack o la conexión a Supabase. Antes de dar por cerrada la etapa, completá `tests/MANUAL-E6-MOBILE-ACCESSIBILITY-CHECKLIST.md` en al menos un teléfono y una tableta si forman parte de los dispositivos de uso.

## Checklist manual

Ver `tests/MANUAL-E6-MOBILE-ACCESSIBILITY-CHECKLIST.md`. Es importante abrir los diálogos reales de recetas, despensa, planificación, compras, escáner e informes, ya que la auditoría automática mide principalmente la sección principal y el formulario de comida.

---

<!-- Archivo original: README-ETAPA-D7.md -->

## README-ETAPA-D7.md

# Agenda FICH — Etapa D7: calidad, procedencia y exportación nutricional

## Objetivo

Añade trazabilidad legible de la procedencia de los alimentos, distingue registros verificados por el usuario de registros antiguos o manuales no verificados y permite exportar CSV del catálogo personal y del historial de consumo.

## Instalación

1. Hacer una copia de seguridad.
2. En Supabase SQL Editor, ejecutar una sola vez `sql/21-nutrition-quality-provenance.sql`.
3. Verificar el resultado con `sql/22-nutrition-quality-postcheck.sql`.
4. Publicar el proyecto manteniendo las rutas existentes.

La migración es aditiva, habilita restricciones sobre nuevas columnas y no elimina ni actualiza nutrientes históricos. Los registros existentes quedan etiquetados como `legacy_unverified` cuando no hay prueba de procedencia/verificación. No se deduce que un cero sea correcto a partir de su valor.

## Funciones

- Los resultados de Open Food Facts incluyen etiqueta y URL de origen, el estado `source_complete` si los campos principales están informados, y sus nutrientes faltantes si la fuente no los informa.
- Al guardar alimentos propios y artículos de comidas, la procedencia y el estado de calidad quedan copiados en la fila.
- Un usuario puede marcar un alimento propio como `user_verified` después de confirmar explícitamente que revisó su etiqueta; esto registra la confirmación del usuario y fecha, no una certificación independiente.
- El diálogo «Calidad y exportar» resume el catálogo personal y exporta todo el historial recuperado por páginas, con instantánea de procedencia y calidad.
- Los CSV neutralizan valores que podrían ser interpretados como fórmulas por hojas de cálculo.
- Las consultas del informe siempre filtran por la cuenta activa y se detienen si la sesión cambia.

## Notas y límites

- Debe ejecutarse SQL 21 antes de publicar los JS, ya que los guardados consultan las columnas nuevas.
- No se guardan enlaces externos si no utilizan HTTP/HTTPS.
- Los registros históricos existentes no se reescriben con datos actuales del catálogo. En el CSV se clasifican como no verificados si no contienen metadatos de procedencia.
- Las pruebas locales no sustituyen una prueba con dos cuentas reales ni una comprobación visual de móvil/escritorio.
- No se modifican los módulos de Entrenamiento, Agenda ni navegación.

---

<!-- Archivo original: README-ETAPA-E7.md -->

## README-ETAPA-E7.md

# Agenda FICH — Etapa E7: registro rápido de alimentos

## Objetivo

Reducir los pasos para volver a añadir alimentos recientes o favoritos durante la edición de una comida, conservando las validaciones nutricionales y de unidades existentes. El alcance está limitado a Alimentación.

## Cambios principales

- Se agrega la acción **Agregar rápido** en cada tarjeta de Recientes/Favoritos. Usa la cantidad, la unidad y el estado de preparación de la última operación compatible guardada.
- Se conserva **Elegir cantidad** para editar el alimento en el formulario habitual.
- La cantidad/unidad reutilizadas se almacenan por cuenta en el navegador. Los favoritos reciben la última cantidad utilizada del alimento cuando corresponde.
- La operación reutiliza `AgendaFoodCatalog.select` y el botón existente `nutritionFoodApply`; no duplica los cálculos, instantáneas ni eventos del catálogo.
- La interfaz confirma que el alimento fue agregado al borrador de la comida y aclara que hay que guardar la comida para persistir el cambio en la cuenta.
- Si faltan datos nutricionales, la unidad no es compatible, la conversión no es fiable o la cantidad no es válida, el atajo no agrega el alimento automáticamente y orienta a revisarlo.
- Se preservan `nutritionMissing`, el estado de calidad, la fecha de verificación y la procedencia/fuente al almacenar recientes y favoritos. Esto evita que un alimento incompleto pierda sus marcadores al pasar por los accesos rápidos.
- Se evita reinterpretar como gramos cantidades antiguas cuya unidad de uso no se haya guardado.
- Se limita el almacenamiento local a 50 favoritos y 10 recientes. El panel vuelve a leer la lista cuando cambia la sesión/cuenta activa.
- Los botones nuevos usan objetivos táctiles de 44 px como mínimo (46 px en dispositivos táctiles), foco visible, etiquetas accesibles y estilos respetuosos de movimiento reducido/colores forzados.

## Archivos de runtime

Si ya está instalada la Etapa E6, reemplazar/subir estos archivos conservando sus rutas:

1. `js/56-nutrition-quick-access.js`
2. `index.html`
3. Agregar `css/91-nutrition-quick-registration-e7.css`

No requiere migración SQL ni operaciones contra Supabase. Los accesos rápidos siguen siendo locales al navegador y separados por cuenta; no se sincronizan como favoritos entre dispositivos.

## Pruebas automatizadas

- `tests/nutrition-quick-registration-e7.test.cjs`: valida cantidades, unidades, equivalencias, protección de datos nutricionales incompletos, compatibilidad con entradas antiguas, HTML y CSS.
- `tests/e7_quick_registration_browser_audit.py`: ejecuta el módulo de accesos rápidos real con Chromium a 320, 390 y 768 px. La capa de catálogo/Agregar está simulada y no contacta Supabase. Verifica el registro rápido, que se actualice Recientes, que el mensaje indique que hay que guardar la comida y que los alimentos incompletos queden bloqueados.
- Informe: `tests/artifacts/e7/quick-registration-browser-audit.json`.
- Capturas: `tests/artifacts/e7/quick-access-320px.png` y `quick-access-390px.png`.
- Mantener ejecutadas todas las suites `tests/*.test.cjs` y la auditoría visual E6.

## Pruebas manuales antes de dar por cerrada la etapa

1. Abrir una comida y añadir un alimento con cantidad personalizada (por ejemplo, 65 g); guardar la comida.
2. Abrir otra comida, seleccionar Recientes y pulsar `Agregar 65 g`. Comprobar que aparece una sola vez en el borrador y que los totales nutricionales se actualizan.
3. Guardar la comida y recargar; verificar que el alimento y los valores persisten.
4. Añadir un alimento medido en ml/unidades/porciones con su equivalencia configurada. Confirmar que se reutiliza la misma unidad; sin equivalencia válida, debe pedir revisión y no agregarlo automáticamente.
5. Favorito con nutrientes incompletos: el atajo debe abrir la selección y explicar el problema, sin añadirlo.
6. Cambiar de cuenta y confirmar que aparecen los favoritos/recientes de la cuenta correcta.
7. Repetir en pantalla de 320–390 px y escritorio. Comprobar que las acciones no se cortan, que el mensaje se ve y que `Guardar comida` sigue siendo una acción separada.

## Limitaciones

La prueba Playwright de esta etapa usa un catálogo simulado para probar la acción de la interfaz y el flujo de eventos del módulo. No certifica la persistencia de producción ni sustituye las pruebas de Supabase. La lista local no se comparte con otros dispositivos.

---

<!-- Archivo original: README-ETAPA-D8.md -->

## README-ETAPA-D8.md

# Agenda FICH — Etapa D8: informes nutricionales por período

## Objetivo

Mejora el informe de calidad/procedencia de D7 para analizar el historial por un rango de fechas sin descargar toda la historia cada vez, exportar detalle histórico y exportar un resumen diario. No requiere migración de base de datos.

## Instalación

1. Hacé una copia de seguridad de la versión D7.
2. Aplicá los archivos del parche conservando sus rutas originales; o subí el proyecto completo.
3. No ejecutes SQL: D8 solo utiliza las columnas existentes instaladas en D7.

## Cambios

- Filtros de fechas inclusivos, validados y limitados a 366 días.
- La consulta histórica aplica `user_id`, fecha inicial y final del lado de Supabase, con paginación por bloques de 500 filas y verificaciones de cambio de cuenta.
- Resumen diario de 30 días por defecto, configurable para un rango de hasta 366 días.
- Los días sin registros se distinguen de los días con registro y valores cero.
- Los nutrientes desconocidos permanecen vacíos; nunca se transforman automáticamente en cero.
- CSV separado para alimentos y procedencia, historial detallado por período y resumen diario.
- El CSV neutraliza celdas que podrían interpretarse como fórmulas.
- Si el rango es inválido o falla una consulta, se deshabilitan las exportaciones del informe anterior para no producir archivos con filtros/fechas engañosos.

## Pruebas

Ejecutar `node tests/nutrition-stage-d8-period-report.test.cjs` y las suites de `tests/*.test.cjs`. Estas pruebas no reemplazan la validación con dos cuentas reales en Supabase.

## Alcance

Solo cambia `js/49-nutrition-persistence.js`, `js/65-nutrition-quality-report.js` y `css/88-nutrition-quality-report.css`. No cambia SQL, comidas, recetas, historial ni los módulos específicos de Entrenamiento, Agenda o navegación.

---

<!-- Archivo original: README-ETAPA-E8.md -->

## README-ETAPA-E8.md

# Agenda FICH — Etapa E8: guardado idempotente y recuperación de comidas

## Objetivo

Evitar que un reintento de guardado después de una respuesta incierta de red cree una segunda fila para la misma comida, y permitir recuperar el borrador en el mismo navegador después de recargar la página. Se limita a Alimentación.

## Cambios

- Cada nuevo borrador recibe un UUID de operación estable.
- La creación usa `upsert` por `(user_id, save_request_id)` y un índice único en Supabase. Reintentar con la misma clave devuelve la misma comida en vez de insertar otra fila.
- Antes de contactar Supabase se guarda localmente una copia del formulario y de los alimentos estructurados, asociada a la cuenta activa y al día.
- Si el navegador se recarga o el resultado de una petición queda incierto, al volver a abrir una comida nueva se puede recuperar ese borrador y reintentar con la misma clave.
- La marca local se elimina solo tras confirmar el guardado de la comida y el guardado de sus alimentos estructurados. Si falla la sincronización de detalle, el borrador permanece disponible.
- Un borrador pendiente de otra cuenta/día o una clave distinta no se sobrescribe silenciosamente.
- Se refuerza el guardado frente a cambios de cuenta mientras el formulario está abierto.
- No cambia cálculos nutricionales, historial de consumo, tablas de Entrenamiento, Agenda ni Calendario.

## Archivos

Si ya está instalada E7, reemplazar `js/03-inline-script-03.js`, agregar `js/67-nutrition-meal-save-safety-e8.js`, y agregar `sql/27-nutrition-meal-save-idempotency.sql` más `sql/28-nutrition-meal-save-idempotency-postcheck.sql` al repositorio.

El `index.html` incluido agrega una referencia al módulo 67. No agregues esa referencia dos veces.

## Instalación de Supabase — obligatoria

1. Exportá una copia de seguridad antes de cambiar la base.
2. Ejecutá una vez `sql/27-nutrition-meal-save-idempotency.sql` en Supabase SQL Editor.
3. Ejecutá `sql/28-nutrition-meal-save-idempotency-postcheck.sql` y comprobá que `save_request_id_uuid_exists`, `unique_idempotency_index_valid`, `rls_enabled` y los permisos `authenticated_can_select/insert/update` sean `true`, y `duplicate_nonnull_keys` sea `0`.
4. Subí el código después de que la migración haya terminado correctamente.

La migración es aditiva: las comidas anteriores quedan con `save_request_id = NULL`. No elimina ni reescribe datos anteriores y se cancela si la tabla no existe o si RLS no está activo. No se ejecutó contra una instancia Supabase real durante el desarrollo de esta entrega.

## Pruebas automatizadas

- `tests/nutrition-meal-save-idempotency-e8.test.cjs`: valida la clave, el almacenamiento y la recuperación por cuenta/día, el rechazo de borradores incompatibles, la limpieza solo de la operación confirmada, el `upsert` y la migración.
- Ejecutar la regresión completa desde la raíz con `node --test tests/*.test.cjs`.

## Pruebas manuales requeridas

Ver `tests/MANUAL-MEAL-SAVE-E8-CHECKLIST.md`. Hay que probar una pérdida real de conexión y confirmar el resultado en Supabase; las suites locales no pueden certificar la disponibilidad ni los permisos actuales de producción.

---

<!-- Archivo original: README-ETAPA-E9.md -->

## README-ETAPA-E9.md

# Etapa E9 — auditoría integrada y reintentos seguros

## Objetivo

Esta etapa revisa operaciones que usan más de un paso en Alimentación y evita tratar una respuesta perdida como si confirmara un fallo definitivo. Se conserva el alcance de Alimentación; no se modifica deliberadamente Entrenamiento, Agenda ni Calendario.

## Cambios incluidos

- `js/49-nutrition-persistence.js`: el guardado de alimentos detallados exige una cuenta activa y acepta explícitamente la cuenta dueña que inició el flujo. Rechaza una sesión cambiada, un identificador de comida vacío o una lista inválida; ya no devuelve `skipped:true` como éxito en esos casos.
- `js/03-inline-script-03.js`: pasa el propietario capturado al guardar el detalle de la comida. Si la sesión cambia entre guardar la cabecera y los alimentos, el intento queda incompleto y se informa.
- `js/67-nutrition-meal-save-safety-e8.js`: amplía la protección E8 con un diario local de operaciones multi-paso. El diario valida cuenta, tipo, ámbito, clave UUID y tamaño; solo permite una operación pendiente por tipo y cuenta y no deja sobrescribir una instantánea pendiente con otra.
- `js/53-nutrition-meal-copy.js`: duplicar una comida conserva su instantánea y usa una clave idempotente para la fila principal. El diario de recuperación permite reabrir el origen y reintentar la misma copia; los errores al refrescar la vista se separan del resultado del guardado para no reportar como fallida una copia que ya se confirmó. El diario se retira únicamente después de confirmar también los alimentos detallados.
- `js/59-nutrition-routine-tools.js`: repetir un día captura de antemano las comidas y detalles en un lote recuperable, valida el alcance/cuenta/claves de la instantánea, asigna una clave estable a cada comida y guarda mediante `upsert` idempotente. Si una parte falla, conserva el lote y no borra filas cuya respuesta pudo haberse perdido. Al reabrir la función, recupera origen y destino y reutiliza las mismas claves. «Deshacer eliminación» restituye la comida con su ID original, reconcilia los detalles por ID, inserta solo filas faltantes y no realiza borrados compensatorios ante una respuesta incierta; se detiene si encuentra datos existentes que difieren de la instantánea.

Los alimentos copiados comienzan sin marcarse como consumidos. Una copia no modifica la comida de origen y no crea entradas nuevas de consumo. Las cantidades, unidades, procedencia y estados de preparación de los ingredientes se conservan en la instantánea.

## Instalación

1. Hacé una copia de seguridad de Alimentación.
2. Confirmá que la migración E8 `sql/27-nutrition-meal-save-idempotency.sql` ya está instalada y que `sql/28-nutrition-meal-save-idempotency-postcheck.sql` informa columna UUID, índice único válido, RLS habilitado y permisos esperados. El CSV que compartiste muestra esas condiciones, por lo que **E9 no requiere una migración SQL nueva**.
3. Reemplazá en GitHub los cinco archivos de runtime listados al final, respetando las rutas. No hace falta modificar `index.html`, CSS ni SQL para E9.
4. Ejecutá las suites automatizadas y completá el checklist manual con una cuenta de prueba.

El postcheck informado también muestra cero comidas con `save_request_id`. Eso no es un error estructural, pero significa que todavía hace falta probar un guardado nuevo en la instancia real y comprobar que la columna se llena.

## Pruebas y límites

La regresión local cubre el diario multi-paso, la protección del borrador, el aislamiento por cuenta, la secuencia plan semanal → compras → despensa y consumo → informe, duplicación individual, repetición de día y restauración de borrados. Se simula una escritura seguida de una respuesta perdida y se verifica que el reintento recupere el mismo ID. En esta entrega pasan 77 pruebas automatizadas y 68 archivos JavaScript pasan la comprobación de sintaxis. Las pruebas no se conectan a tu Supabase real y no certifican el comportamiento de red ni los permisos efectivos de producción.

## Archivos de runtime

- `js/03-inline-script-03.js`
- `js/49-nutrition-persistence.js`
- `js/53-nutrition-meal-copy.js`
- `js/59-nutrition-routine-tools.js`
- `js/67-nutrition-meal-save-safety-e8.js`

Checklist: `tests/MANUAL-INTEGRATED-E9-CHECKLIST.md`.

---

<!-- Archivo original: README-ETAPA-E10.md -->

## README-ETAPA-E10.md

# Etapa E10 — acabado visual profesional de Alimentación

## Objetivo

Unificar los detalles de presentación de Alimentación después de las mejoras funcionales de E1–E9. El cambio es intencionalmente visual y está acotado al panel `#nutritionPanel` y a diálogos exclusivos de Alimentación. No altera reglas de cálculo, persistencia, consumo, recetas, despensa ni operaciones de otras secciones.

## Cambios

- Estado de sincronización coherente en tema oscuro y claro, con tratamiento separado para guardado confirmado, pendiente, advertencia y error.
- Jerarquía tipográfica y espaciados más consistentes en encabezado, resumen diario, métricas, objetivos, selector de día y pestañas de comida.
- Estados activos y foco de teclado más fáciles de identificar.
- Tarjetas, etiquetas y controles con bordes y radios coherentes, conservando los colores de estado funcionales ya existentes.
- Lenguaje visual unificado en los diálogos de comida, objetivos, recetas, planificación semanal, informes, rutinas y despensa.
- Ajustes para móviles estrechos, alto contraste forzado y movimiento reducido.

## Archivos para actualizar desde E9

- `index.html`
- `css/92-nutrition-professional-finish-e10.css` (archivo nuevo)

No requiere migración SQL y no modifica JavaScript. El nuevo CSS se carga después de los estilos E6/E7 para que los ajustes se apliquen de forma consistente.

## Verificación

- Las suites Node de regresión existentes se ejecutan localmente.
- La auditoría Playwright de E6 se vuelve a generar usando el CSS E10 y siete tamaños de pantalla más el viewport reducido.
- Una prueba CSS estática verifica que haya estilos para tema oscuro/claro, foco, estados de sincronización, móvil, movimiento reducido y alto contraste, y que no haya selectores generales no acotados.

La vista de Chromium es una comprobación de navegador simulada; no sustituye una prueba física en iOS/Android ni una validación con sesión real de Supabase.

---

<!-- Archivo original: README-ETAPA-E11.md -->

## README-ETAPA-E11.md

# Etapa E11 — Rediseño visual premium de Alimentación

## Objetivo

Elevar la presentación real de Alimentación para que tenga una jerarquía visual más clara, superficies y controles coherentes, mejores contrastes y un uso más cuidado en escritorio, tableta y teléfono. La etapa es visual: no cambia la lógica nutricional, el guardado, las tablas ni las operaciones de Supabase.

## Cambios

- Encabezado con etiqueta editorial, título más claro y jerarquía entre acciones secundarias y acción principal.
- Estado de sincronización compacto con estados distinguibles para guardado, pendiente, advertencia y error.
- Resumen diario con contraste mejorado, barras de progreso legibles y separación clara entre planificación y consumo real.
- Tarjetas nutricionales y objetivos con cifras alineadas, bordes y espaciado coherentes.
- Selector semanal y pestañas de comidas con estados activos más visibles.
- Tarjetas de comidas con lectura más fácil, acciones consistentes y sin una barra de desplazamiento interna innecesaria.
- Formularios y paneles secundarios alineados con el mismo lenguaje visual.
- Navegación compartida ajustada solo mientras Alimentación está activa; su comportamiento en otras secciones permanece fuera del alcance de E11.
- Reglas responsive, foco visible, movimiento reducido y alto contraste conservados.

## Instalación

Si la aplicación ya utiliza E10, hay que:

1. Reemplazar `index.html` por el incluido en el paquete de actualización.
2. Añadir `css/93-nutrition-premium-dashboard-e11.css` a la carpeta `css/` respetando exactamente la ruta.
3. Publicar y recargar sin caché para comprobar la hoja nueva.

No se requiere migración SQL ni reemplazo de JavaScript.

## Pruebas

- Pruebas Node de regresión de las etapas anteriores.
- Pruebas estáticas de E11 (`tests/nutrition-premium-dashboard-e11.test.cjs`).
- Auditoría Chromium E10 en temas oscuro y claro, incluyendo siete tamaños de viewport.
- Auditoría de accesibilidad visual E6 y de registro rápido E7.

Las auditorías Chromium usan un fixture HTML estático; no equivalen a una prueba física en iOS/Android ni a verificación de Supabase en producción.

---

<!-- Archivo original: README-ETAPA-E12.md -->

## README-ETAPA-E12.md

# Etapa E12 — búsqueda y filtros profesionales en Alimentación

## Objetivo

Facilitar el uso de Alimentación cuando se acumulan alimentos propios, recetas y consumos históricos, sin cambiar el contenido guardado ni las fórmulas nutricionales.

## Novedades

- **Mis recetas:** búsqueda sin distinguir mayúsculas ni acentos; busca en el nombre, notas, ingredientes e instrucciones. Incluye filtros para recetas con/sin instrucciones, variantes y recetas originales.
- **Mis alimentos:** búsqueda por nombre, marca, procedencia, etiquetas e ingredientes y filtro por preparación (crudo, cocido, preparado o sin especificar).
- **Historial de consumo:** búsqueda por alimento, marca, nombre de la comida, horario, fecha y algunos datos de la instantánea; filtro por categoría de comida con alias en español e inglés.
- **Estados vacíos diferenciados:** separa “todavía no hay registros” de “no hay resultados con estos filtros”. Los diálogos incluyen una acción para limpiar los filtros.
- **Mejora de rendimiento de la interacción:** los filtros se aplican a los registros cargados en memoria, sin repetir una llamada a Supabase en cada tecla. El período del historial sigue siendo el que seleccionó el usuario.
- **Aislamiento de vistas por cuenta:** las cachés de recetas y alimentos se vacían al abrir una nueva vista antes de iniciar una nueva consulta, evitando mostrar fugazmente los elementos de una cuenta anterior mientras carga la cuenta activa.

## Archivos cambiados

- `js/58-nutrition-advanced.js`
- `css/94-nutrition-browse-filters-e12.css` (nuevo)
- `index.html` (incluye la hoja E12 después de E11)
- `tests/nutrition-browse-filters-e12.test.cjs` (pruebas unitarias/estructurales)
- `tests/e12_browse_filters_browser_audit.py` (pruebas en Chromium con catálogo simulado)

## Instalación

Si ya tenés E11 instalada, reemplazá el archivo `js/58-nutrition-advanced.js`, el `index.html` y agregá `css/94-nutrition-browse-filters-e12.css` en esas rutas exactas. No requiere SQL ni cambios en `index.html` distintos a la referencia CSS ya incluida en este paquete.

No se cambian tablas, datos, favoritos guardados, recetas ni consumos. Los filtros son de visualización solamente.

## Validación

- Ejecutar todas las pruebas Node: `node --test tests/*.test.cjs`.
- Ejecutar comprobación de sintaxis de JavaScript: `node --check js/58-nutrition-advanced.js`.
- Prueba de interacción Chromium: `python tests/e12_browse_filters_browser_audit.py --screenshots`.
- Completar `tests/MANUAL-BROWSE-FILTERS-E12-CHECKLIST.md` con una cuenta de prueba real. Las pruebas simuladas no verifican la conexión de producción de Supabase.

## Límites conocidos

El filtro actúa sobre los resultados que ya devuelve cada consulta. El historial rápido continúa limitado al rango seleccionado (7, 30 o 90 días) y al límite configurado en la persistencia; no busca meses que no se hayan cargado. Los informes del módulo de calidad conservan sus filtros propios por fecha y categoría.


## Resultado de validación

- **96 pruebas Node** aprobadas en la suite completa del proyecto.
- **28/28 comprobaciones de interacción Chromium** aprobadas para los filtros E12 en móvil y escritorio, con datos simulados.
- **7 vistas responsive E6** aprobadas, incluyendo diálogos a altura reducida de 320×400.
- **14/14 combinaciones E10** de tema claro/oscuro y viewport aprobadas.
- **68 archivos JavaScript** sin errores de sintaxis; 94 CSS con llaves equilibradas; 523 IDs HTML sin duplicados; 162 referencias locales sin archivos faltantes.

Informes JSON: `tests/artifacts/e12/browse-filters-browser-audit.json`, `tests/artifacts/e12/e6-regression-viewport-audit.json` y `tests/artifacts/e12/e10-regression-professional-audit.json`.

Estas pruebas verifican código y modales con datos de muestra; no reemplazan la comprobación final en una sesión real de Supabase ni las pruebas en un teléfono físico.

---

<!-- Archivo original: README-ETAPA-E13.md -->

## README-ETAPA-E13.md

# Etapa E13 — Alimentación guiada y divulgación progresiva

## Objetivo

Reducir la cantidad de información que aparece simultáneamente en teléfonos, facilitar la primera experiencia y conservar el acceso a todas las herramientas avanzadas. La reorganización es de interfaz: no modifica cálculos nutricionales, datos guardados ni operaciones de Supabase.

## Cambios

- **Acción principal única en móvil.** “Agregar comida” queda destacado. Objetivos, historial, planificación semanal, compras, despensa e informes se agrupan dinámicamente bajo “Más herramientas”. Los módulos anteriores pueden seguir agregando sus botones; un `MutationObserver` los incorpora automáticamente al grupo sin perder sus eventos.
- **Detalle nutricional plegable en móvil.** Las cifras detalladas de calorías, proteínas, carbohidratos y grasas —planificadas y consumidas— quedan detrás de “Ver detalle nutricional”. El resumen del día y las dos barras de progreso continúan a la vista.
- **Objetivos opcionales.** Las tarjetas de progreso y su explicación se agrupan en “Objetivos del día”. En escritorio los detalles siguen abiertos para conservar la vista completa.
- **Tipos de comida en una fila horizontal en móvil.** Se muestran como chips táctiles que se pueden desplazar, con una indicación explícita para descubrir las demás opciones. No se elimina ninguna categoría.
- **Guía contextual de primera comida.** Solo aparece cuando el día está vacío y no hay comidas conocidas en la caché de la cuenta. En ese caso reemplaza el mensaje vacío anterior para evitar duplicarlo. El botón de la guía activa el botón existente “Agregar comida”.
- **Accesibilidad.** Los selectores de día y tipo de comida exponen `aria-pressed`, las agrupaciones tienen etiquetas accesibles y se respetan las preferencias de movimiento reducido y alto contraste.
- **Descripción más breve.** El encabezado explica en una frase la función principal de Alimentación.

## Archivos modificados/nuevos

- `index.html` — estructura semántica y referencia de E13.
- `js/68-nutrition-guided-layout-e13.js` — divulgación progresiva, agrupación de herramientas y guía de primera comida.
- `css/95-nutrition-guided-layout-e13.css` — estilos limitados al panel de Alimentación.
- `tests/nutrition-guided-layout-e13.test.cjs` — pruebas estructurales.
- `tests/e13_progressive_disclosure_browser_audit.py` — auditoría Chromium con datos simulados.

## Instalación desde E12

Reemplazá `index.html` y agregá estos dos archivos respetando sus rutas:

- `js/68-nutrition-guided-layout-e13.js`
- `css/95-nutrition-guided-layout-e13.css`

No hace falta ejecutar SQL ni sustituir módulos de Entrenamiento, Agenda o Calendario. Hacé una copia local de la versión actual antes de publicar el cambio.

## Validación ejecutada

- `node --test tests/*.test.cjs`: **100 pruebas aprobadas**.
- `python tests/e13_progressive_disclosure_browser_audit.py --screenshots`: **sin fallos en 320×740, 390×844, 768×1024 y 1366×768**.
- Auditorías de regresión E6, E7, E10 y E12: aprobadas.
- 69 archivos JavaScript sin errores de sintaxis.
- 95 hojas CSS con llaves equilibradas.
- 529 IDs del HTML sin duplicados y todas las referencias locales resueltas.

Las pruebas Chromium simulan comidas y botones de herramientas; no llaman a Supabase. No sustituyen la comprobación final en un teléfono físico.

## Prueba manual recomendada

Ver `tests/MANUAL-GUIDED-LAYOUT-E13-CHECKLIST.md`.

---

<!-- Archivo original: README-ETAPA-E14.md -->

## README-ETAPA-E14.md

# Etapa E14 — Estados visuales y recuperación clara

## Objetivo

Unificar cómo Alimentación comunica carga, vacío, éxito, avisos y errores. La prioridad es que el usuario no confunda una consulta fallida con una lista vacía y tenga una acción segura cuando existe un camino de reintento. No se cambian los cálculos nutricionales, el esquema de Supabase ni las funciones de otras secciones.

## Cambios

- **Estado de carga de comidas explícito.** `loadNutritionMeals` distingue éxito, sesión ausente y errores tanto de respuesta de Supabase como de excepciones de red. El evento `agenda:nutrition-meals-loaded` incluye estado, cuenta, día, error resumido y si se pudo usar una caché existente.
- **Error de carga del día sin falsos vacíos.** Si falla la consulta, Alimentación muestra una tarjeta de error clara. Cuando hay comidas en caché, aclara que pueden estar desactualizadas; cuando no, no afirma que el día esté vacío. La guía de primera comida se oculta mientras el estado de carga sea desconocido.
- **Reintento seguro de la carga del día.** El botón vuelve a utilizar `selectNutritionDay` y la carga existente; verifica que la cuenta siga siendo la misma, se deshabilita mientras reintenta y refleja si falta conexión. No inserta ni borra registros.
- **Estados coherentes en los diálogos.** Los estados existentes de recetas, alimentos propios, historial, estadísticas, calidad, rutinas y planificación reciben una clasificación visual común: cargando, éxito, vacío, aviso o error. El texto original se conserva.
- **Reintentos solo donde existe una ruta segura.** Historial, recetas, alimentos propios, estadísticas, informe de calidad y repetir día usan controles existentes para volver a intentar. No se agregan botones genéricos a guardados o eliminaciones que no tengan una ruta de reintento demostrablemente segura.
- **Accesibilidad.** Los estados conservan anuncios `aria-live`, indican `aria-busy` durante carga, respetan movimiento reducido y alto contraste, y el botón de reintento móvil tiene un mínimo de 44 px.
- **Ámbito limitado.** El observador trabaja solo con selectores y diálogos nutricionales. Los estados de Entrenamiento, Agenda y Calendario no se decoran ni se cambian.

## Archivos modificados/nuevos

- `index.html` — referencia a la hoja y el módulo E14.
- `js/03-inline-script-03.js` — estado explícito de la carga de comidas.
- `js/68-nutrition-guided-layout-e13.js` — evita mostrar el onboarding o el mensaje vacío mientras la carga remota falló.
- `js/69-nutrition-feedback-states-e14.js` — clasificación visual, reintentos y estado de error del día.
- `css/96-nutrition-feedback-states-e14.css` — presentación de estados y controles de reintento.
- `tests/nutrition-feedback-states-e14.test.cjs` — pruebas estructurales.
- `tests/e14_feedback_states_browser_audit.py` — auditoría Chromium con datos sintéticos.

## Instalación desde E13

1. Hacé una copia de tu proyecto actual.
2. Reemplazá `index.html`, `js/03-inline-script-03.js` y `js/68-nutrition-guided-layout-e13.js`.
3. Agregá `js/69-nutrition-feedback-states-e14.js` y `css/96-nutrition-feedback-states-e14.css` respetando sus rutas.
4. No hace falta ejecutar SQL ni reemplazar módulos de Entrenamiento, Agenda o Calendario.

## Validación ejecutada

- Las 30 suites Node se ejecutaron en tres grupos: **108 pruebas aprobadas en total** (63 + 33 + 12). La suite E14 se volvió a ejecutar después del ajuste de tabletas y pasó.
- Se probó el error de carga, la supresión del falso estado vacío, el reintento mediante el selector de día, reintento de historial, ausencia de decoración fuera de Alimentación, ausencia de desbordamiento y botón táctil de 44 px.
- `python tests/e14_feedback_states_browser_audit.py`: **4 de 4 viewports aprobados tras el ajuste final** (320×740, 390×844, 768×1024, 1366×768). Se comprobó también que el botón de reintento mida 44 px en móvil y tableta táctil, que no haya desbordamiento y que los estados de Entrenamiento permanezcan intactos.
- Las regresiones anteriores E6, E7, E12 y E13 se validaron en ejecuciones separadas durante esta etapa.
- Las pruebas usan datos sintéticos y no llaman a Supabase; no sustituyen una prueba con cuenta real.

## Prueba manual recomendada

Ver `tests/MANUAL-FEEDBACK-STATES-E14-CHECKLIST.md`.

---

<!-- Archivo original: README-ETAPA-E15.md -->

## README-ETAPA-E15.md

# Agenda FICH — Etapa E15
## Centro de herramientas por tarea y tarjetas de comidas progresivas

### Objetivo
Reducir la carga visual de Alimentación, especialmente en celulares, sin quitar herramientas ni cambiar las reglas de negocio. La vista principal sigue priorizando **Agregar comida**; las acciones secundarias se agrupan por la tarea que ayudan a realizar.

### Qué incorpora

- Agrupa herramientas secundarias en **Planificar**, **Preparar**, **Organizar** y **Consultar**.
- Conserva todos los botones existentes y sus manejadores; la agrupación se aplica a los elementos reales y no simula acciones de base de datos.
- Añade un acceso directo a **Mis recetas** que llama a la API existente `AgendaNutritionAdvanced.openRecipes()`.
- Reagrupa herramientas que otros módulos agreguen dinámicamente y mantiene actualizado el contador del apartado.
- Las tarjetas de comidas conservan siempre el título y las acciones principales. En la vista compacta muestran un resumen corto y las calorías cuando están disponibles; los alimentos completos, las notas y los nutrientes quedan en un desplegable en móvil.
- En escritorio el detalle se abre inicialmente para aprovechar el espacio; en móvil comienza cerrado. Si la persona elige abrir/cerrar el detalle, el cambio de ancho no pisa esa preferencia de la tarjeta.
- Mantiene los IDs originales y el punto de inserción de `nutrition-consumption-panel`, usado por el registro de consumo.
- Añade etiquetas accesibles a acciones de comida que antes dependían solo de iconos.
- Mantiene el alcance visual limitado a `#nutritionPanel`, respeta los temas claro/oscuro, foco de teclado, movimiento reducido y alto contraste.

### Archivos modificados/nuevos

- `index.html`: carga el nuevo CSS y el nuevo módulo al final de los módulos existentes.
- `js/70-nutrition-task-hub-e15.js`: agrupa herramientas y presenta progresivamente las tarjetas.
- `css/97-nutrition-task-hub-e15.css`: estilos adaptables y accesibles propios de Alimentación.

### Instalación desde E14

1. Conservá una copia de la versión actual del repositorio.
2. Reemplazá `index.html` con el archivo de E15.
3. Agregá `js/70-nutrition-task-hub-e15.js` y `css/97-nutrition-task-hub-e15.css` en esas rutas exactas.
4. No ejecutes SQL: esta etapa no cambia el esquema ni los datos.
5. Publicá y probá con una cuenta de prueba: abrir «Más herramientas», abrir «Mis recetas», expandir una tarjeta y comprobar Editar/Eliminar y el panel de consumo.

### Pruebas ejecutadas

- 112 pruebas Node registradas, ejecutadas en cuatro grupos para evitar el límite de tiempo del entorno; todas pasaron.
- Auditoría Chromium con datos simulados en 320×740, 390×844, 768×1024 y 1366×768.
- Verificación de agrupación inicial, botón de recetas, acciones originales, despliegue de detalles y ausencia de desbordamiento horizontal.
- Comprobación adicional de herramienta añadida dinámicamente: se agrupa en «Otras herramientas» y actualiza el total.
- Los controles táctiles simulados de la barra de herramientas y de las tarjetas miden al menos 44 px.
- Las pruebas usan datos simulados y no llaman a Supabase. No sustituyen una prueba física en iOS/Android ni una comprobación de sesión real.

Informe: `tests/artifacts/e15/task-hub-browser-audit.json`
Capturas: `tests/artifacts/e15/screenshots/`
Pruebas de módulo: `tests/nutrition-task-hub-e15.test.cjs`
Auditoría de navegador: `tests/e15_task_hub_browser_audit.py`
Lista de pruebas manuales: `tests/MANUAL-TASK-HUB-E15-CHECKLIST.md`

---

<!-- Archivo original: README-ETAPA-E16.md -->

## README-ETAPA-E16.md

# Etapa E16 — Tarjetas de comidas más claras

## Objetivo
Refinar las tarjetas de comidas partiendo de E15, con un resumen breve y escaneable, sin perder datos existentes ni modificar la persistencia.

## Cambios
- Ordena la información visible en una fila breve con las calorías planificadas (si existen), proteína (si está disponible) y horario (si está definido).
- Las cifras se leen de los metadatos ya renderizados; no se estiman ni se inventan valores nutricionales.
- Conserva todos los chips nutricionales y la información original dentro del desplegable.
- En móvil, la acción de expansión muestra «Ver detalles»; al abrir, cambia a «Ocultar detalles». En escritorio, el texto inicial explica qué contiene el desplegable y cambia a «Ocultar detalles» al abrirse.
- Agrega `aria-expanded`, `aria-controls` hacia el cuerpo del detalle, nombres accesibles para acciones con iconos y una actualización de etiquetas al cambiar el tamaño de pantalla.
- Conserva el encabezado directo `.meal-card-head` requerido por el módulo de consumo.
- Reglas CSS limitadas a Alimentación; respeta tema claro/oscuro, foco de teclado, objetivos táctiles, movimiento reducido y alto contraste.
- No realiza operaciones de red o base de datos ni necesita migración SQL.

## Instalación desde E15
1. Reemplazar `index.html`.
2. Agregar `js/71-nutrition-meal-cards-e16.js`.
3. Agregar `css/98-nutrition-meal-cards-e16.css`.
4. Mantener las rutas originales.

## Pruebas
- `node --test tests/nutrition-meal-cards-e16.test.cjs`
- `python tests/e16_meal_cards_browser_audit.py --viewport all --theme all`
- Suite completa del proyecto ejecutada en grupos para respetar el límite de ejecución del entorno.

Las pruebas de navegador usan datos ficticios y no demuestran funcionamiento en un dispositivo físico o contra Supabase en producción.

---

<!-- Archivo original: README-ETAPA-E17.md -->

## README-ETAPA-E17.md

# Etapa E17 — Microinteracciones discretas de Alimentación

## Objetivo

Dar respuestas visuales breves y coherentes a acciones que ya se han confirmado, sin duplicar mensajes de estado, cambiar el modelo de datos ni interferir con los manejadores existentes.

## Cambios

- Destaca brevemente la tarjeta de la comida que se acaba de guardar y el detalle que se acaba de persistir.
- Resalta el campo «Resumen de alimentos» al añadir un alimento estructurado, sin escribir ni cambiar su contenido desde E17.
- Da una confirmación visual discreta cuando se confirma el guardado de objetivos o el estado de sincronización.
- Anima suavemente la expansión de los detalles de una comida.
- Añade estados táctiles de pulsación, hover sutil y foco visible a controles de Alimentación.
- Tras eliminar una comida mediante teclado, devuelve el foco a una acción útil solo cuando el control enfocado se ha eliminado realmente. No roba el foco si la operación se cancela o el usuario ya se movió a otro elemento.
- Comprueba la cuenta de los eventos que llevan `userId`; no destaca datos asociados a otra sesión.
- Respeta `prefers-reduced-motion` y `forced-colors`.
- No genera notificaciones duplicadas: utiliza los eventos existentes y la indicación de sincronización ya presente.
- No realiza consultas o escrituras a Supabase, no cambia cálculos nutricionales y no requiere SQL.

## Instalación desde E16

1. Reemplazá `index.html` por la versión incluida.
2. Agregá `js/72-nutrition-microinteractions-e17.js`.
3. Agregá `css/99-nutrition-microinteractions-e17.css`.
4. Conservá las rutas originales de las carpetas.

No hace falta ejecutar migraciones ni reemplazar otros módulos de runtime.

## Pruebas realizadas

- `node --test tests/nutrition-microinteractions-e17.test.cjs` — 5 pruebas nuevas aprobadas.
- Regresión completa del proyecto en cuatro grupos — 121 pruebas Node aprobadas.
- Auditoría Chromium: ocho combinaciones (320×740, 390×844, 768×1024 y 1366×768; temas claro y oscuro), sin fallos.
- Las pruebas de navegador revisan feedback de guardado, filtro por cuenta, resumen visual, actualización de campo, estado de sincronización, expansión y restauración de foco por teclado.
- `tests/artifacts/e17/project-integrity-audit.json` registra sintaxis, IDs, CSS y referencias locales.
- `tests/artifacts/e17/node-regression-summary.json` y `tests/artifacts/e17/microinteractions-browser-audit.json` registran los resultados consolidados.

Para repetir las comprobaciones visuales con un viewport por ejecución (recomendado en entornos con límites de tiempo):

```bash
python3 tests/e17_microinteractions_browser_audit.py --viewport 320 --theme all
python3 tests/e17_microinteractions_browser_audit.py --viewport 390 --theme all
python3 tests/e17_microinteractions_browser_audit.py --viewport 768 --theme all
python3 tests/e17_microinteractions_browser_audit.py --viewport 1366 --theme all
```

Los informes por viewport y el consolidado están en `tests/artifacts/e17/`.

## Alcance y limitaciones

La auditoría Chromium utiliza datos de prueba y no confirma el comportamiento de Supabase en producción ni sustituye una revisión en teléfonos físicos. Las microinteracciones se activan al recibir eventos de la aplicación; no se interpretan como prueba independiente de persistencia.

---

<!-- Archivo original: README-ETAPA-E18.md -->

## README-ETAPA-E18.md

# Etapa E18 — Personalización de la vista de Alimentación

## Objetivo

Permitir que cada persona ajuste cuánto detalle quiere ver al abrir Alimentación, y ofrecer un atajo opcional a la última herramienta que usó, sin cambiar datos de comidas ni la lógica de persistencia.

## Cambios incluidos

- Nuevo botón **Personalizar vista** dentro de «Más herramientas».
- Preferencia **Adaptable** (predeterminada): detalles de comidas y resumen nutricional plegados en pantallas de hasta 700 px y abiertos en pantallas mayores.
- Preferencia **Compacta**: detalles plegados al cargar la vista en todos los tamaños.
- Preferencia **Completa**: detalles abiertos al cargar la vista en todos los tamaños.
- Preferencia opcional para recordar la última herramienta utilizada y mostrar un acceso directo en «Más herramientas».
- Las preferencias se guardan en `localStorage` con una clave separada por cuenta. Se conservan en ese navegador, pero no se sincronizan a otros dispositivos ni se envían a Supabase.
- Al cambiar de cuenta, se vuelve a cargar la preferencia correspondiente; el atajo de una cuenta no se muestra a otra.
- Las preferencias aplican el modo seleccionado a las comidas ya cargadas y a las nuevas tarjetas, sin cerrar una tarjeta distinta que la persona haya abierto manualmente al añadir otra comida.
- Diálogo accesible con etiquetas asociadas, foco inicial, ciclo de foco por teclado, cierre con Escape, retorno del foco, áreas seguras de móvil y botón Guardar siempre visible en pantallas estrechas.
- No realiza consultas o escrituras a Supabase y no requiere SQL.

## Instalación desde E17

1. Reemplazá `index.html` por el incluido en esta etapa.
2. Agregá `js/73-nutrition-view-preferences-e18.js`.
3. Agregá `css/100-nutrition-view-preferences-e18.css`.
4. Conservá las rutas originales.

No hace falta modificar las tablas de Supabase ni los módulos de Entrenamiento, Agenda o Calendario.

## Pruebas realizadas

- `node --test tests/nutrition-view-preferences-e18.test.cjs`: 6 pruebas nuevas aprobadas.
- Regresión de las 34 suites Node del proyecto ejecutadas en nueve grupos: 127 pruebas aprobadas, 0 fallos.
- Chromium: 8 combinaciones aprobadas (320×740, 390×844, 768×1024 y 1366×768, tema claro y oscuro).
- Se comprobaron los tres modos de detalle, guardado local, separación por cuenta, atajo a la última herramienta, handlers originales, adición de nuevas tarjetas sin resetear una tarjeta abierta manualmente, objetivos táctiles y desbordamiento horizontal.
- Resumen Node: `tests/artifacts/e18/node-regression-summary.json`.
- Auditoría Chromium: `tests/artifacts/e18/view-preferences-browser-audit.json`.
- Vista previa móvil del diálogo: `tests/artifacts/e18/screenshots/390x844-mobile-light-preferences-dialog.png`.

## Limitaciones

Las pruebas se ejecutaron con datos de ejemplo y almacenamiento simulado para aislar el comportamiento de la interfaz. No verifican la sesión real de Supabase ni sustituyen una prueba física en iOS/Android. La configuración de vista es local al navegador y está separada por cuenta; no es una preferencia sincronizada en la nube.

---

<!-- Archivo original: README-ETAPA-E19.md -->

## README-ETAPA-E19.md

# Etapa E19 — Unificación visual final de Alimentación

## Objetivo

Unificar los últimos detalles visuales de Alimentación para que los formularios, diálogos, botones, estados y tablas se sientan parte de un único producto, manteniendo la separación respecto de Entrenamiento, Agenda y Calendario.

## Cambios incluidos

- Nueva hoja `css/101-nutrition-visual-consistency-e19.css`, cargada después de E18.
- Tokens visuales limitados al panel de Alimentación y a sus diálogos: superficies, texto, bordes, radios, foco y campos.
- Apariencia coherente para los diálogos de comidas, objetivos, recetas y alimentos propios, rutinas, planificación semanal, editor de semana, informes y despensa.
- Campos de entrada con borde, radio, tipografía, altura mínima y foco consistentes; casillas y botones de opción conservan su comportamiento nativo.
- Estados vacíos y mensajes de estado con proporciones y saltos de línea previsibles, manteniendo los estilos de severidad existentes.
- Tablas de estadísticas e informes con cabeceras diferenciadas y desplazamiento horizontal local en móvil, sin ensanchar la página completa.
- Tratamiento común del fondo de los diálogos, conservando los z-index y los controles originales.
- Compatibilidad con tema claro/oscuro, movimiento reducido, alto contraste y navegación por teclado.
- No se cambiaron funciones JavaScript, cálculos nutricionales, preferencias, persistencia ni esquema de Supabase.

## Archivos para instalar desde E18

1. Reemplazar `index.html` por el de E19.
2. Agregar `css/101-nutrition-visual-consistency-e19.css` en esa ruta exacta.

No hay migración SQL para E19 y no hace falta reemplazar ningún JavaScript. La nueva capa es exclusivamente de presentación.

## Pruebas

- 133 pruebas Node aprobadas, ejecutadas en 10 grupos para evitar límites de tiempo del entorno.
- Auditoría Chromium: 8/8 combinaciones aprobadas —320, 390, 768 y 1366 px, cada tamaño con tema claro y oscuro.
- Se comprobaron la consistencia de las superficies de los diálogos, radios de los campos, foco visible de teclado, cabeceras de tabla y ausencia de desbordamiento horizontal.
- 74 archivos JavaScript sin errores de sintaxis.
- 101 hojas CSS con llaves equilibradas.
- 529 identificadores HTML únicos.
- 170+ referencias locales verificadas contra los recursos existentes (ver `tests/artifacts/e19/project-integrity-audit.json`).
- Resultados de navegador por combinación y resumen consolidado en `tests/artifacts/e19/`.

## Comprobación manual recomendada

Usar `tests/MANUAL-VISUAL-CONSISTENCY-E19-CHECKLIST.md` para revisar los principales diálogos en un teléfono real, una tableta y una computadora. Esta auditoría de Chromium utiliza DOM y datos de ejemplo; no es una prueba física ni valida la conexión de producción a Supabase.

---

<!-- Archivo original: README-ETAPA-E20.md -->

## README-ETAPA-E20.md

# Etapa E20 — Accesibilidad funcional del autocompletado de Alimentación

## Objetivo

Completar el soporte de teclado y lector de pantalla de los dos autocompletados de Alimentación: **nombre de la comida** y **búsqueda del catálogo de alimentos**. Se conserva el diseño y el proveedor de datos existente; no se altera el registro, la sincronización ni los cálculos nutricionales.

## Cambios realizados

- Los dos campos publican el contrato accesible de `combobox`: `aria-autocomplete`, `aria-haspopup`, `aria-controls` y `aria-expanded`.
- Las sugerencias se presentan como `listbox`, agrupadas con nombres accesibles; cada resultado declara `role="option"`, un identificador estable, `aria-selected` y `tabindex="-1"` para mantener el foco en el campo mientras se navega con flechas.
- `ArrowDown` y `ArrowUp` actualizan tanto el resaltado visual como `aria-activedescendant` y la opción seleccionada para tecnologías de asistencia.
- `Enter` conserva la selección del resultado y cierra el popup; `Escape` cierra el menú y limpia la referencia a la opción activa.
- La carga y el estado sin coincidencias viven en una región `role="status"` separada de la lista de opciones, con anuncios corteses. Así, un mensaje informativo no se confunde con un alimento seleccionable.
- Se añade una capa visual localizada para el estado activo, foco visible, alto contraste y movimiento reducido.
- Se añade un parámetro de versión a la URL del runtime actualizado para reducir el riesgo de que el navegador reutilice una copia en caché.

## Archivos para instalar

1. Reemplazar `index.html`.
2. Reemplazar `js/50-nutrition-food-autocomplete.js`.
3. Agregar `css/102-nutrition-autocomplete-accessibility-e20.css`.

No hay cambios SQL, migraciones Supabase, ni nuevos datos que cargar. La etapa modifica el runtime de autocompletado ya existente; no crea un servicio o una dependencia nueva.

## Pruebas de esta etapa

- 9 pruebas automatizadas Node específicas de E20; **142/142 pruebas Node** de todo el proyecto aprobadas en la regresión completa.
- 5 verificaciones funcionales en Chromium con proveedores de prueba: contrato de combobox, roles de opciones/grupos, navegación con flechas, selección con `Enter`, cierre con `Escape` y estado vacío accesible, cubriendo ambos campos de búsqueda.
- La auditoría visual E19 sigue aprobada en 8/8 combinaciones de tamaño de pantalla/tema, y la auditoría de preferencias E18 sigue aprobada en 8/8 combinaciones.
- El informe consolidado y los reportes detallados se guardan en `tests/artifacts/e20/`, `tests/artifacts/e19/` y `tests/artifacts/e18/`.
- Las pruebas de navegador usan datos controlados y no afirman haber validado la disponibilidad real de Supabase ni del servicio externo.

## Comprobación manual recomendada

Ver `tests/MANUAL-AUTOCOMPLETE-ACCESSIBILITY-E20-CHECKLIST.md`. Comprobar teclado y lector de pantalla en un navegador de escritorio, y validar interacción táctil en el teléfono real.

---

<!-- Archivo original: README-ETAPA-E21.md -->

## README-ETAPA-E21.md

# Etapa E21 — Fiabilidad del autocompletado de Alimentación

## Alcance

Correcciones acotadas a Alimentación. No hay cambios en Entrenamiento, SQL, navegación global ni escritura de datos en Supabase.

## Cambios

- El autocompletado transporta la procedencia, el estado de calidad, los campos nutricionales ausentes y la fecha de verificación desde `food_catalog` y `user_foods`.
- Tanto la consulta directa como el adaptador de búsqueda local detectan los nutrientes principales realmente ausentes. Un cero numérico explícito sigue siendo un valor válido; un `NULL`, campo vacío o valor no numérico se marca como dato faltante.
- Los resultados con datos incompletos muestran una advertencia en lugar de presentar sus macros como ceros confirmados.
- Elegir una sugerencia en «Nombre de la comida» solo completa el título. Ya no selecciona un ingrediente, cambia la cantidad ni abre el catálogo automáticamente.
- La selección con teclado se conserva cuando llegan resultados adicionales. La deduplicación distingue estados crudo/cocido, unidades, porciones y equivalencias conocidas.
- Se añade un estilo local para las advertencias nutricionales y las variantes, respetando alto contraste y movimiento reducido.
- Se actualizan los parámetros de caché del CSS y el JavaScript del autocompletado.

## Archivos modificados

- `index.html`
- `js/50-nutrition-food-autocomplete.js`
- `js/49-nutrition-persistence.js`
- `css/102-nutrition-autocomplete-accessibility-e20.css`
- `tests/e20_autocomplete_accessibility_browser_audit.py`
- `tests/nutrition-autocomplete-quality-e21.test.cjs`
- `README-ETAPA-E21.md`

## Validación

- Ejecutar `node --test tests/*.test.cjs`.
- Ejecutar `python tests/e20_autocomplete_accessibility_browser_audit.py` en un entorno que tenga Chromium y Playwright disponibles.
- La auditoría de navegador usa respuestas simuladas. No acredita una conexión real con Supabase ni pruebas táctiles en un teléfono.
- Antes de publicar, comprobar manualmente que la base de Supabase tenga las columnas de trazabilidad agregadas en la migración `sql/21-nutrition-quality-provenance.sql` (estas columnas ya son utilizadas por el módulo de persistencia existente).

---

<!-- Archivo original: README-ETAPA-E22.md -->

## README-ETAPA-E22.md

# Etapa E22 — Pulido del tablero diario y flujo visual de Alimentación

## Alcance

Esta etapa agrega una capa CSS visual acotada a Alimentación. Conserva la lógica de guardado, los eventos, los identificadores existentes y el modelo de datos. No modifica Entrenamiento, la Agenda ni Calendario.

## Cambios

- El estado rutinario de sincronización ocupa menos espacio; los estados de advertencia y error continúan siendo visibles a ancho completo.
- El contador de comidas del día se presenta como contexto compacto y legible.
- El selector semanal aprovecha mejor el ancho en escritorio y conserva los puntos de corte móviles ya existentes.
- La guía de primer uso, las tarjetas de comida y los controles del editor tienen jerarquía visual más consistente.
- Se refuerza el indicador visual de los pasos iniciales del editor, sin ocultar campos ni acciones.
- Se conservan focos visibles, preferencias de movimiento reducido y colores forzados.

## Archivos modificados/añadidos

- `index.html` (solo se añade el enlace a la nueva hoja de estilos)
- `css/103-nutrition-workflow-polish-e22.css` (nuevo)
- `tests/nutrition-dashboard-workflow-e22.test.cjs` (nuevo)
- `README-ETAPA-E22.md` (nuevo)

## Validación

- Ejecutar `node --test tests/*.test.cjs`.
- Ejecutar `python tests/e16_meal_cards_browser_audit.py` para revisar tarjetas en cuatro tamaños de pantalla y ambos temas.
- Ejecutar `python tests/e20_autocomplete_accessibility_browser_audit.py` para comprobar que las mejoras de E21 siguen funcionando.
- Esta etapa no modifica SQL ni pretende verificar Supabase en producción.

---

<!-- Archivo original: README-ETAPA-E23.md -->

## README-ETAPA-E23.md

# AgendaFICH — Etapa E23: integridad de los cálculos nutricionales

## Objetivo

Evitar que un nutriente cuyo dato no fue informado se presente como cero o genere una barra de progreso engañosa. El cambio cubre el editor de comidas, las tarjetas de nutrientes de cada alimento, el resumen del día (planificado y consumido), los objetivos y el resumen nutricional secundario.

## Qué cambia

- Interpreta la procedencia y `nutrition_missing_fields` como señales distintas de un valor numérico real. Un cero numérico explícito sigue siendo válido.
- Si el dato de un nutriente no está disponible, el cálculo afectado aparece como **Dato incompleto** / **Datos incompletos** en vez de sumarlo como cero.
- Separa el estado de datos incompletos del total planificado y del total consumido; un alimento aún no consumido no vuelve automáticamente desconocido el total consumido.
- Si no se puede convertir una cantidad a gramos de forma fiable, no se calcula un macro como si la cantidad fuera conocida.
- Las tarjetas de objetivos ocultan el porcentaje mientras falte información necesaria y explican qué hacer para resolverlo.
- El guardado distingue entre un cero real y un campo vacío: `0` se conserva como cero y un campo vacío se mantiene como `null`.
- Añade una capa aislada para el resumen nutricional secundario, evitando modificar el módulo compartido que también contiene comportamiento de Entrenamiento.
- Los estilos se limitan a Alimentación/editor nutricional, y mantienen soporte para foco accesible, movimiento reducido y colores forzados.

## Archivos que cambia o agrega

- `index.html`
- `js/03-inline-script-03.js` — cambio limitado al parseo de valores nutricionales al guardar una comida.
- `js/49-nutrition-persistence.js`
- `js/52-nutrition-meal-builder.js`
- `js/54-nutrition-consumption.js`
- `js/55-nutrition-live-summary.js`
- `js/74-nutrition-data-integrity-e23.js` — nuevo módulo independiente.
- `css/104-nutrition-calculation-integrity-e23.css` — nueva capa visual.
- `tests/nutrition-calculation-integrity-e23.test.cjs`
- `tests/e23_calculation_integrity_browser_audit.py`
- `tests/artifacts/e23/calculation-integrity-browser-audit.json`

## Instalación

1. Hacé una copia o rama de respaldo del proyecto actual.
2. Aplicá este parche **sobre la versión E22** del proyecto, no sobre una versión anterior.
3. Copiá los archivos del paquete manteniendo exactamente sus rutas relativas: `index.html`, `js/`, `css/` y `tests/`. Reemplazá los archivos existentes cuando el nombre coincida y agregá los archivos nuevos.
4. Publicá la rama de prueba y verificá el registro/edición de una comida con datos completos, otra con un nutriente desconocido y una comida con un valor nutricional real igual a cero.
5. Confirmá en tu entorno conectado que los registros se guardan y vuelven a cargarse correctamente.

## Supabase / SQL

E23 no agrega ni modifica migraciones SQL. Usa los campos de procedencia y calidad existentes, incluida `nutrition_quality_status` y `nutrition_missing_fields` que aporta `sql/21-nutrition-quality-provenance.sql`. Como indicaste que esa migración ya está aplicada, no hace falta ejecutar SQL nuevo para esta etapa.

## Validación ejecutada

- `node --test tests/*.test.cjs`: **162 pruebas aprobadas, 0 fallidas**.
- `python tests/e23_calculation_integrity_browser_audit.py`: **7/7**.
- `python tests/e20_autocomplete_accessibility_browser_audit.py`: **7/7**.
- `python tests/e16_meal_cards_browser_audit.py`: **8/8**.
- `python tests/e17_microinteractions_browser_audit.py`: **8/8**.
- `python tests/e18_view_preferences_browser_audit.py`: **8/8**.
- `python tests/e19_visual_consistency_browser_audit.py`: **8/8**.
- `node --check` pasó para los seis archivos JavaScript modificados/nuevos.

Las pruebas automatizadas usan fixtures/datos de prueba y no sustituyen la validación de escritura/lectura en tu proyecto real de Supabase ni una comprobación manual en un teléfono.

## Alcance y compatibilidad

- Esta entrega se limita a datos/cálculos/presentación de Alimentación.
- No modifica archivos de entrenamiento ni el módulo compartido `js/36-v87-personal-suite.js`.
- En `js/03-inline-script-03.js`, el único cambio de E23 se limita al guardado de valores nutricionales de comidas.
- No elimina alimentos, comidas, recetas ni historial guardado.

---

<!-- Archivo original: README-ETAPA-E24.md -->

## README-ETAPA-E24.md

# AgendaFICH — Etapa E24: editor de comidas seguro y reversible

## Objetivo

Hacer más fiable el uso cotidiano del editor de Alimentación, reduciendo la pérdida accidental de cambios y evitando que una cantidad inválida se convierta silenciosamente en un cálculo aparentemente válido.

## Mejoras incluidas

- **Protección de cambios sin guardar:** si se modificó un campo real de la comida, el cierre con X, Cancelar, clic en el fondo del modal o Escape muestra un diálogo accesible para seguir editando o descartar explícitamente los cambios.
- **Aviso al abandonar la página:** cuando el editor abierto contiene cambios o una operación de guardado está en curso, el navegador puede mostrar su aviso nativo antes de recargar o salir.
- **Detección precisa de cambios:** escribir una búsqueda temporal en el catálogo no dispara por sí solo una falsa advertencia; sí lo hacen las modificaciones del título, horario, descripción, cantidades, ingredientes o estado de consumo.
- **Deshacer eliminación:** quitar un ingrediente del borrador ofrece una acción para recuperarlo durante 8 segundos. Se conservan hasta 10 eliminaciones recientes para deshacerlas en orden inverso.
- **Limpieza protegida:** “Limpiar” pide confirmación si hay ingredientes en el borrador; cancelar conserva todos los elementos.
- **Validación de cantidades:** rechaza cantidades vacías, iguales o menores que cero y excesivamente grandes. Muestra un mensaje asociado al campo y bloquea el guardado hasta corregir el valor.
- **Totales honestos mientras se edita:** si hay una cantidad inválida, las cifras afectadas quedan temporalmente como “Revisar cantidad” y se ocultan los totales numéricos de la comida; al corregirla, se recalculan.
- **Accesibilidad y adaptación:** diálogo con semántica `alertdialog`, foco administrado, textos de error asociados, objetivos táctiles cómodos, temas claro/oscuro, movimiento reducido y colores forzados.

## Archivos

### Necesarios para ejecutar la actualización

- `index.html` — añade las referencias a los recursos E24.
- `css/105-nutrition-safe-editor-e24.css` — nuevo estilo del diálogo de confirmación, avisos y validación.
- `js/75-nutrition-safe-editor-e24.js` — nuevas protecciones e interacciones.

### Pruebas y documentación

- `tests/nutrition-safe-editor-e24.test.cjs`
- `tests/e24_safe_editor_browser_audit.py`
- `tests/artifacts/e24/safe-editor-browser-audit.json`
- `E24-MANIFEST.txt`

## Instalación

1. Creá una rama o una copia de respaldo de tu proyecto E23.
2. Reemplazá `index.html` por el del paquete E24.
3. Agregá `css/105-nutrition-safe-editor-e24.css` a `css/` y `js/75-nutrition-safe-editor-e24.js` a `js/` respetando los nombres.
4. Los archivos de pruebas y esta documentación son opcionales para ejecutar la app, pero conviene conservarlos en el repositorio.
5. En la rama de prueba, verificá: buscar sin agregar; editar un título y cerrar; seguir editando; descartar; quitar y deshacer un ingrediente; intentar guardar con cantidad cero; corregirla; y usar Limpiar cancelando y confirmando.
6. Comprobá un guardado real y la posterior recarga de la comida con tu cuenta de Supabase.

## Base de datos y alcance

- No se añade ni modifica SQL.
- No se hacen escrituras a la base desde E24; las operaciones existentes de guardado continúan siendo responsables de persistir los datos.
- No se modifica la lógica de las otras secciones.
- Entrenamiento, Agenda y Calendario quedan fuera del alcance. Los archivos compartidos de entrenamiento verificados conservan los mismos checksums que en E23.

## Validación ejecutada

- `node --test tests/*.test.cjs`: **167 aprobadas, 0 fallidas**.
- `node --check` en todos los archivos JavaScript del proyecto: aprobado.
- Referencias locales de `src`/`href` en `index.html`: 181 comprobadas, 0 rutas ausentes.
- Auditoría de navegador E24: **8/8** escenarios aprobados con datos locales de prueba.
- Auditorías de regresión E20, E16, E17, E18, E19 y E23: aprobadas individualmente en Chromium con datos simulados.

Las pruebas de navegador no sustituyen una prueba manual con un celular físico ni verifican la escritura/lectura en la instancia de Supabase de producción. La advertencia de salida depende del diálogo nativo que presente el navegador.

## Reversión

Si necesitás volver atrás, restaurá `index.html` de la copia E23 y eliminá los dos archivos nuevos `css/105-nutrition-safe-editor-e24.css` y `js/75-nutrition-safe-editor-e24.js`. E24 no cambia tablas, migraciones ni datos guardados.

---

<!-- Archivo original: README-ETAPA-E25.md -->

## README-ETAPA-E25.md

# AgendaFICH — Etapa E25

## Objetivo

Mejorar la fiabilidad de las recetas nutricionales y la seguridad del editor, conservando la experiencia existente de Alimentación. E25 se aplica incrementalmente sobre el paquete E24 probado.

## Qué cambia

- `js/49-nutrition-persistence.js`: los cálculos de receta devuelven `unknownMetrics` cuando los ingredientes declaran nutrientes incompletos. Los nutrientes afectados usan un cero técnico únicamente para respetar las columnas numéricas `NOT NULL` del esquema actual; los controles visuales deben consultar `unknownMetrics` y mostrar “Datos incompletos”. Los ingredientes JSON mantienen la procedencia y los campos faltantes.
- `js/58-nutrition-advanced.js`: el editor, las tarjetas de recetas y el historial recalculan los valores desde las instantáneas de ingredientes para no presentar esos ceros técnicos como valores nutricionales reales. Los ingredientes sin información se etiquetan como “No informado”. El editor avisa al cerrar si hay modificaciones sin guardar y permite deshacer la eliminación de un ingrediente durante ocho segundos.
- `js/63-nutrition-week-plan-editor.js`: al planificar una receta, escala los valores conocidos al número de porciones indicado y conserva el conjunto de nutrientes incompletos en `nutrition_snapshot`. El plan muestra una advertencia y la exportación deja en blanco los valores desconocidos.
- `css/106-nutrition-recipe-quality-e25.css`: estilos acotados al editor y al plan de Alimentación, con soporte para móvil, foco visible, movimiento reducido, contraste forzado y tema oscuro de la aplicación.
- `index.html`: añade la hoja de estilos E25 y cambia las versiones de caché de los módulos modificados.

## Instalación

1. Hacé una copia de seguridad del repositorio o creá una rama de prueba.
2. Extraé `AgendaFICH_E25_patch.zip`.
3. Desde la carpeta `AgendaFICH_E25_patch`, reemplazá estos archivos conservando las rutas:
   - `index.html`
   - `js/49-nutrition-persistence.js`
   - `js/58-nutrition-advanced.js`
   - `js/63-nutrition-week-plan-editor.js`
4. Agregá `css/106-nutrition-recipe-quality-e25.css` dentro de `css/`.
5. Publicá los cambios. Después de la actualización, abrí la app con conexión para que el navegador/PWA obtenga las nuevas URLs con `?v=e25`.

**No ejecutes SQL nuevo para E25.** No se modificaron migraciones ni tablas. La base actual exige columnas numéricas `NOT NULL` para los totales de receta, por lo que un nutriente incompleto se almacena como cero técnico en esos campos; su significado se recupera desde `ingredients` y se muestra correctamente en las vistas de recetas y del plan semanal. No consumas directamente esos campos escalares como valores exactos cuando `unknownMetrics` indique datos faltantes.

## Comprobaciones automatizadas

- Node: `node --test tests/*.test.cjs` — 172/172 pruebas aprobadas.
- Sintaxis: `node --check` sobre los 76 archivos JavaScript — aprobado.
- Navegador E25: 5/5 — nutrientes desconocidos, deshacer ingrediente, cancelar cierre y confirmar descarte.
- Regresión E23: 7/7; E24: 8/8; E20: 7/7; E19: 8/8; E18: 8/8; E17: 8/8; E16: 8/8; E12: 28/28; E10: 14/14; E7: comportamiento de alta rápida; E6: 7 tamaños de pantalla.
- Recursos: 181 referencias locales del HTML, 0 faltantes.
- Alcance de entrenamiento: 29 archivos JS/CSS relacionados revisados contra E24, ninguno modificado.

## Verificación manual recomendada

- Abrir una receta con un ingrediente que indique `nutrition_missing_fields: ['proteínas']`: las proteínas deben decir “Datos incompletos”; energía, carbohidratos y grasas conocidas deben seguir visibles.
- Abrir una receta con valores cero explícitos y estado `user_verified`: esos ceros deben mantenerse como ceros válidos.
- Quitar un ingrediente y pulsar “Deshacer” dentro de ocho segundos.
- Modificar el nombre o las cantidades, pulsar cerrar y cancelar el descarte: el editor debe continuar abierto con los cambios intactos.
- Confirmar el descarte: el modal debe cerrarse.
- Planificar una receta para otra cantidad de porciones: los nutrientes conocidos deben escalar; los desconocidos deben quedar en blanco en los datos del plan y generar una advertencia.
- Verificar guardado y reapertura de una receta con la instancia real de Supabase.

Las pruebas de esta entrega usan datos controlados. No certifican la instancia real de Supabase ni reemplazan la comprobación en un dispositivo físico.

## Reversión

Restaurá los cinco archivos de ejecución indicados arriba desde tu copia de E24. E25 no cambia la base de datos, por lo que no hay migración que revertir.

---

<!-- Archivo original: README-ETAPA-E26.md -->

## README-ETAPA-E26.md

# AgendaFICH — Etapa E26: experiencia profesional de lista de compras

## Objetivo

Hacer más útil y clara la herramienta de compras de Alimentación, conectada al plan semanal existente, sin cambiar el modelo de datos ni la lógica de Entrenamiento.

## Mejoras incorporadas

- Panel de resumen con total de productos activos, pendientes y comprados.
- Barra de progreso calculada a partir de los productos marcados como comprados, con porcentaje y texto accesible para lectores de pantalla.
- Aviso cuando hay productos pendientes sin una cantidad verificable; los filtros no ocultan este resumen ni alteran los datos.
- Búsqueda local por producto, marca, categoría y preparación; ignora diferencias de mayúsculas y tildes.
- Filtros por estado (todos, pendientes, comprados) y por categoría; se pueden combinar.
- Mensaje de estado vacío que explica cómo volver a encontrar productos.
- Exportación CSV de los productos visibles conforme a los filtros vigentes, indicado explícitamente en el mensaje de confirmación.
- Mejor jerarquía visual para mostrar el nombre del producto antes de los detalles secundarios.
- Ajustes para móvil, foco visible, movimiento reducido y contraste forzado.
- Utilidades puras para resumir y filtrar la lista, cubiertas con pruebas unitarias.

## Alcance y seguridad

- La generación desde la planificación, el manejo de compras marcadas, la detección de conflictos, las claves idempotentes, el descuento de despensa y las políticas existentes de Supabase se conservan.
- La búsqueda, los filtros y el progreso se calculan en el navegador sobre la lista ya leída; no escriben datos en Supabase.
- No se modifican tablas, migraciones SQL, RLS ni datos persistidos. No ejecutar SQL para E26.
- Archivos JS/CSS respecto de E25: solo se modifica `js/62-nutrition-week-planner-shopping.js` y se agrega `css/107-nutrition-shopping-workflow-e26.css`. `index.html` solo actualiza la versión de caché del módulo 62 y añade la hoja E26.
- No se modifica ningún archivo existente de Entrenamiento.

## Instalación incremental

Partir de E25 y reemplazar/agregar respetando rutas:

1. Reemplazar `index.html`.
2. Reemplazar `js/62-nutrition-week-planner-shopping.js`.
3. Agregar `css/107-nutrition-shopping-workflow-e26.css` dentro de `css/`.

Después de publicar, abrir la aplicación conectada para que el navegador/PWA solicite el módulo con `?v=e26` y la nueva hoja con `?v=e26`. No hay migración de base de datos.

## Pruebas realizadas

- `node --test tests/*.test.cjs`: 173 aprobadas, 0 fallidas.
- `node --check` para los 76 archivos JavaScript: todos aprobados.
- E26 funciones puras: 8/8 comprobaciones.
- E26 en Chromium, viewport móvil de 390×844: 9/9 comprobaciones; resumen, porcentaje, aviso de cantidades desconocidas, búsqueda con acentos, filtros de estado y categoría, combinación de filtros, estado sin resultados y ausencia de desbordamiento horizontal.
- E25 recetas: 5/5; E24 editor seguro: 8/8; E23 integridad nutricional: 7/7; E20 autocompletado accesible: 7/7; E19 consistencia visual: 8/8; E18 preferencias: 8/8; E17 microinteracciones: 8/8; E16 tarjetas: 8/8; E15 centro de herramientas, E12 filtros (28/28), E10 visual (14/14) y E6 vista móvil (7 tamaños): aprobadas.
- Comprobación de recursos: 182 referencias locales en `index.html`, 0 ausentes.
- Comparación de los directorios `js/` y `css/` con E25: diferencias exclusivamente en el módulo de compras modificado y la nueva hoja E26.

Las pruebas de navegador usan datos de prueba y un proveedor Supabase simulado. No certifican conexión, guardado ni políticas de la instancia real de Supabase. Se recomienda validar manualmente la lista de una semana real antes de dar por terminada la publicación.

## Prueba manual recomendada

1. Abrir «Lista de compras» con una semana que tenga productos pendientes y comprados.
2. Confirmar que el resumen coincide con la lista y que el porcentaje cambia cuando se marca un producto como comprado.
3. Buscar por nombre con/sin tildes, por marca y por categoría.
4. Combinar «Pendientes» con una categoría y confirmar que el resumen general se mantiene igual mientras cambia la lista visible.
5. Comprobar un producto sin cantidad conocida y confirmar que aparece el aviso.
6. Exportar CSV con un filtro activo y comprobar que se exporten los productos visibles, tal como indica el aviso.
7. Verificar en un móvil que el diálogo no se salga de la pantalla y que los controles respondan correctamente.

## Reversión

Restaurar `index.html` y `js/62-nutrition-week-planner-shopping.js` desde la copia E25 y quitar `css/107-nutrition-shopping-workflow-e26.css`. No hay cambios de base de datos que revertir.

---

<!-- Archivo original: README-ETAPA-E27.md -->

## README-ETAPA-E27.md

# AgendaFICH — Etapa E27
## Revisión segura antes de sincronizar la lista de compras

**Base:** E26  
**Alcance:** exclusivamente Alimentación, en particular la conversión del plan semanal en una lista de compras.  
**Cambios SQL:** ninguno.  
**Entrenamiento:** no se modificó ningún archivo JavaScript o CSS existente de Entrenamiento.

## Qué cambia

- «Generar desde el plan» abre una vista previa; no escribe cambios antes de que la persona los revise y confirme.
- La vista previa desglosa productos nuevos, reactivados, actualizados y pendientes generados que se archivarán. Los productos obsoletos no se borran físicamente.
- Los productos manuales permanecen en la lista. Los productos que ya están marcados como comprados se conservan por defecto, y la cantidad comprada no cambia salvo que se active expresamente la opción para actualizarla.
- Las cantidades o unidades desconocidas se identifican como tales; no se transforman en cantidades conocidas iguales a cero.
- Antes de aplicar los cambios, el módulo vuelve a consultar el plan y la lista actuales y compara sus firmas con las de la propuesta. Si otro dispositivo o sesión modificó la información durante la revisión, se cancela la propuesta sin aplicar escrituras y se solicita volver a generar la vista previa.
- Mientras se revisa la propuesta, las acciones conflictivas de la lista quedan bloqueadas. El foco se mueve al título de revisión para mejorar la navegación por teclado y lector de pantalla.
- La interfaz se adapta a pantallas pequeñas, foco visible, movimiento reducido y modos de alto contraste.

## Archivos de ejecución incluidos en el parche

1. `index.html` — actualiza la versión del módulo y carga la nueva hoja de estilos.
2. `js/62-nutrition-week-planner-shopping.js` — genera, valida y aplica la propuesta de sincronización.
3. `css/108-nutrition-shopping-review-e27.css` — estilos de la revisión.

El parche también lleva los tests actualizados para que puedan incorporarse al repositorio.

## Instalación

1. Hacé una copia de seguridad de tu versión E26 o creá una rama de prueba en GitHub.
2. Extraé el ZIP del parche.
3. Copiá los tres archivos de ejecución a las mismas rutas de tu repositorio y reemplazá los archivos cuando corresponda.
4. Conservá el directorio `js/` y `css/`; no cambies los nombres.
5. Publicá y abrí la aplicación con conexión para que se carguen los recursos nuevos.
6. Probá generar una lista, cancelar la revisión y comprobar que no haya cambios; luego repetí y confirmá. Revisá además un producto comprado, un artículo manual y una cantidad desconocida.

**No hace falta ejecutar SQL.** E27 no agrega ni cambia columnas, tablas, políticas, funciones de base de datos ni migraciones.

## Pruebas incluidas

- `tests/nutrition-shopping-review-e27.test.cjs`: pruebas unitarias del generador de diferencias y protección de la sincronización.
- `tests/e27_shopping_review_browser_audit.py`: auditoría de navegador con proveedor Supabase simulado.
- `tests/nutrition-shopping-workflow-e26.test.cjs`: regresión del flujo de compras actualizado.
- `tests/nutrition-week-plan-recipes-e2.test.cjs`: regresión de cantidades y recetas del plan semanal.
- `tests/artifacts/e27/shopping-review-browser-audit.json`: informe de la auditoría E27.

## Validación realizada

- Suite completa Node.js: **174/174 aprobadas**.
- Auditoría E27 en Chromium: **15/15 aprobadas**.
- Auditoría de regresión E26 ejecutada con el módulo E27: **9/9 aprobadas**.
- Auditorías de navegador E25 (5/5), E24 (8/8), E23 (7/7), E20 (7/7), E19 (8/8), E18 (8/8), E17 (8/8), E16 (8/8), E12 (28/28) y E10 (14/14): aprobadas en ejecuciones individuales. También concluyeron correctamente las auditorías E14, E13, E7 y E6.
- Sintaxis JavaScript: **76/76 archivos** comprobados.
- Referencias locales de `index.html`: **183 comprobadas, 0 faltantes**.
- Comparación de archivos contra E26: solo cambia el módulo existente `js/62-nutrition-week-planner-shopping.js`; se agrega `css/108-nutrition-shopping-review-e27.css`. En `index.html` solo cambia la versión de caché del módulo 62 y se enlaza el CSS nuevo.
- Los archivos JavaScript y CSS preexistentes ajenos al módulo de compras son idénticos a E26; no se tocó Entrenamiento.

## Alcance y limitaciones

Las pruebas de navegador usan una base/proveedor Supabase simulado. Confirman el comportamiento del cliente en escenarios controlados, pero no certifican las políticas ni el funcionamiento de la instancia real de producción. Después de instalar, probá en tu entorno real la lectura y escritura de la lista, la sincronización entre dos dispositivos y los permisos de dos cuentas distintas.

## Reversión

Si necesitás volver atrás, restaurá desde tu copia de E26 `index.html` y `js/62-nutrition-week-planner-shopping.js`, y eliminá `css/108-nutrition-shopping-review-e27.css`. No hay ninguna migración SQL que revertir.

---

<!-- Archivo original: README-ETAPA-E28.md -->

## README-ETAPA-E28.md

# AgendaFICH — Etapa E28
## Recuperación de productos archivados y edición segura de compras manuales

**Base:** E27.  
**Alcance:** exclusivamente la lista de compras de Alimentación.  
**Cambios SQL:** ninguno.  
**Entrenamiento:** los archivos existentes de JavaScript y CSS de Entrenamiento se conservan sin cambios.

## Qué cambia

### 1. Recuperar productos archivados
- La lista de compras muestra un acceso a «Ver archivados» solo cuando la semana tiene productos generados archivados.
- La sección muestra nombre, categoría, cantidad conocida/desconocida y preparación.
- «Restaurar» devuelve un producto a la lista activa como pendiente de compra; no lo marca como comprado.
- La operación vuelve a leer el registro desde Supabase, valida cuenta, semana, estado de archivo y versión `updated_at`, y actualiza únicamente el registro de esa cuenta y semana.
- Los archivados siguen excluidos del resumen de progreso hasta que se restauran.

### 2. Editar productos agregados manualmente
- Los productos manuales activos y todavía pendientes incluyen una acción «Editar» en línea.
- Se pueden cambiar nombre, cantidad, unidad y categoría sin eliminar ni crear otro registro.
- Se mantienen `id`, `item_key`, cuenta, semana, origen manual y estado de compra.
- Los artículos comprados no muestran la acción de edición; primero hay que desmarcarlos conscientemente.
- Cancelar la edición no escribe cambios.
- Antes de guardar se compara la versión más reciente con `updated_at`. Si otra sesión modificó el registro, se rechaza la edición y se recarga la lista en vez de sobrescribir ese cambio.
- Se usa también un filtro de versión en la escritura para reducir la ventana de carrera entre lectura y actualización.

### 3. Presentación y accesibilidad
- Diseño adaptable para pantallas pequeñas, sin desbordamiento horizontal en el viewport móvil probado.
- Nombres accesibles de botones, mensajes de estado con `aria-live`, foco visible y soporte para movimiento reducido y colores forzados.
- Las acciones de archivados quedan bloqueadas mientras se revisa una propuesta E27 o la lista está sincronizándose.

## Archivos de ejecución para aplicar el parche

1. `index.html` — actualiza la versión de caché del módulo 62 a E28 y carga el CSS nuevo.
2. `js/62-nutrition-week-planner-shopping.js` — recuperación y edición protegida.
3. `css/109-nutrition-shopping-recovery-e28.css` — estilos nuevos.

Las pruebas actualizadas incluidas en el parche son opcionales para ejecutar la aplicación, pero se recomienda conservarlas en GitHub.

## Instalación

1. Hacé una copia de seguridad de E27 o trabajá en una rama de prueba.
2. Extraé el ZIP `AgendaFICH_Alimentacion_E28_patch.zip`.
3. Reemplazá `index.html` y `js/62-nutrition-week-planner-shopping.js` por los incluidos.
4. Agregá `css/109-nutrition-shopping-recovery-e28.css` dentro de `css/`.
5. Si guardás las pruebas en el repositorio, incorporá los archivos de `tests/` que vienen en el parche.
6. Publicá la rama y abrí la app con conexión. Probá recuperar un producto archivado y editar un producto manual pendiente.

**No hace falta ejecutar SQL.** E28 no añade ni modifica tablas, columnas, políticas, funciones de base de datos ni migraciones.

## Pruebas incluidas y realizadas

- Suite Node.js del proyecto: **175/175 aprobadas**.
- Auditoría de navegador E28: **12/12 aprobadas**.
- Auditoría de sincronización previa E27: **15/15 aprobadas**.
- Auditoría del flujo de compras E26: **9/9 aprobadas**.
- Auditorías del editor de recetas E25, editor seguro E24, integridad nutricional E23, autocompletado E20, consistencia E19, preferencias E18, microinteracciones E17, tarjetas E16, estados E14, divulgación E13, filtros E12, acabado E10, registro rápido E7 y vista móvil E6: aprobadas en sus ejecuciones individuales.
- 76 archivos JavaScript: comprobación sintáctica.
- 184 referencias locales de `index.html`: comprobadas, ninguna ausente.
- Se compararon los archivos existentes de Entrenamiento contra E27: no se modificaron.
- Se aplicó el parche sobre una copia recién extraída de E27 y se repitieron la suite Node y la auditoría de navegador E28.

## Limitaciones

La auditoría de navegador usa un proveedor Supabase simulado. No certifica las políticas ni la sincronización entre dispositivos de la instancia real de producción. Después de instalar, comprobá con una cuenta real que la restauración y edición se confirmen en el servidor. Probá también que dos cuentas distintas no puedan modificar los productos una de otra.

## Reversión

Restaurá `index.html` y `js/62-nutrition-week-planner-shopping.js` desde tu copia de E27 y eliminá `css/109-nutrition-shopping-recovery-e28.css`. No hay migraciones SQL que revertir.

---

<!-- Archivo original: README-ETAPA-E29.md -->

## README-ETAPA-E29.md

# AgendaFICH E29 — Acciones rápidas para el plan semanal

## Objetivo

E29 mejora la edición del plan semanal de Alimentación sin alterar la rutina habitual ni cambiar el esquema de Supabase. Permite mover o duplicar comidas desde la tarjeta de cada comida, muestra los datos nutricionales guardados y protege las escrituras ante cambios concurrentes.

## Cambios incluidos

- **Mover comida a otro día:** abre un selector accesible dentro de la tarjeta. La operación comprueba cuenta, semana e `updated_at`, y cambia el día con una escritura condicional.
- **Duplicar en otro día:** crea una comida independiente con clave de plan nueva. Conserva la instantánea de ingredientes y nutrientes, sus metadatos de procedencia y las banderas de datos incompletos. No comparte la clave de la rutina original.
- **Duplicar desde el editor:** abre un formulario precompletado para ajustar día, horario o notas antes de guardar la copia. La comida original queda intacta.
- **Resumen nutricional por comida:** muestra solo campos numéricos presentes y omite los nutrientes marcados explícitamente como desconocidos; un cero explícito y no marcado como desconocido se conserva.
- **Conflictos de edición:** las modificaciones usan `updated_at` como control de concurrencia. Si una comida cambió en el servidor, no se sobrescribe; se conservan los valores escritos en el formulario para que la persona revise y decida si desea volver a guardar.
- **Selectores opcionales corregidos:** los selectores de plantilla y receta, rotulados como opcionales, ya no bloquean el guardado manual.
- **Diseño responsive:** acciones, resumen y selector de día son utilizables en pantallas móviles y escritorio, con foco visible, movimiento reducido y contraste forzado.

## Archivos de ejecución

| Archivo | Acción |
|---|---|
| `index.html` | Reemplazar; carga el CSS E29 y fuerza una nueva versión de caché del editor |
| `js/63-nutrition-week-plan-editor.js` | Reemplazar |
| `css/110-nutrition-week-plan-quick-actions-e29.css` | Agregar |

Todas las rutas son relativas a la raíz del repositorio. No cambiar los nombres.

## Base de datos

E29 **no requiere SQL nuevo**: no modifica tablas, columnas, índices ni políticas RLS. Utiliza `updated_at` existente en `nutrition_weekly_plan_items` para rechazar escrituras basadas en una versión obsoleta. No se validó la conexión de producción desde este paquete; la prueba final contra el proyecto real de Supabase debe hacerse tras instalar.

## Pruebas ejecutadas

- Suite Node del proyecto: **176/176 aprobadas**.
- Pruebas puras E29: **13/13 aprobadas**.
- Auditoría de navegador E29: **20/20 aprobadas**.
- Regresión de lista de compras E26: **9/9 aprobadas**.
- Regresión de revisión de compras E27: **15/15 aprobadas**.
- Regresión de recuperación/edición de compras E28: **12/12 aprobadas**.
- 76 archivos JavaScript: sintaxis comprobada.
- 185 referencias locales de `index.html`: todas existen.
- No se modificaron archivos de ejecución de Entrenamiento. Los archivos de código modificados son el HTML principal y el editor semanal de Alimentación; se agregó un CSS nuevo.

Las pruebas usan datos controlados y una implementación simulada de Supabase. No sustituyen la prueba en producción con dos sesiones reales.

## Comprobación manual recomendada

Seguí `tests/MANUAL-E29-WEEK-PLAN-QUICK-ACTIONS-CHECKLIST.md` después de instalar la actualización en una rama de prueba.

---

<!-- Archivo original: README-ETAPA-E30.md -->

## README-ETAPA-E30.md

# AgendaFICH E30 — Ajuste de porciones en el plan semanal y preservación de instantáneas

## Objetivo

E30 mejora cómo se modifica una comida basada en una receta ya guardada dentro de la planificación semanal. Permite ajustar las porciones previstas sin editar la receta original y corrige una pérdida de metadatos que podía producirse al guardar cambios sencillos en una comida planificada.

## Cambios

- **Ajuste directo de porciones:** las comidas cuyo `nutrition_snapshot` contiene una `source_recipe` válida muestran la acción `Ajustar porciones`. Abre el editor con el campo enfocado y el número de porciones guardado.
- **Previsualización antes de guardar:** el formulario muestra el factor de escala antes de confirmar el cambio (por ejemplo, de 2 a 3 porciones = ×1,5).
- **Instantánea independiente:** escalar multiplica las cantidades conocidas y los nutrientes numéricos conocidos por la proporción entre las nuevas porciones y las actuales. Actualiza `source_recipe.planned_servings` y el factor respecto del rendimiento original. No edita la receta almacenada.
- **Incertidumbre preservada:** cantidades desconocidas siguen siendo desconocidas; los nutrientes marcados como ausentes permanecen `null` y conservan sus indicadores de calidad. Un cero explícito que no está marcado como desconocido permanece como cero.
- **Metadatos preservados al editar:** guardar solo el título, el horario o las notas ya no reconstruye los ingredientes desde una lista reducida. Se conservan procedencia, estado de calidad, campos nutricionales ausentes, factores de conversión y metadatos auxiliares de procedencia dentro de límites de tamaño.
- **Conflictos y compras:** el guardado de la comida mantiene la protección de concurrencia existente mediante `updated_at`. Tras modificar porciones, la interfaz recuerda volver a generar la vista previa de compras para reflejar las nuevas cantidades.
- **Diseño accesible:** el campo de porciones se integra con el editor existente y tiene foco visible, texto de ayuda anunciado, validación, contraste forzado y reducción de movimiento.

## Archivos de ejecución

| Archivo | Acción |
|---|---|
| `index.html` | Reemplazar; agrega el CSS E30 y actualiza la versión de caché del editor semanal |
| `js/63-nutrition-week-plan-editor.js` | Reemplazar |
| `css/111-nutrition-recipe-portion-adjustment-e30.css` | Agregar dentro de `css/` |

Las rutas son relativas a la raíz del repositorio. No renombrar archivos.

## Base de datos

E30 no requiere una nueva migración SQL. Usa el `nutrition_snapshot` y el `ingredients_snapshot` ya presentes en `nutrition_weekly_plan_items`; no agrega columnas ni modifica políticas. No hace cambios en las recetas originales ni en su historial de preparación.

Las porciones se escalan de forma proporcional a la instantánea que está guardada en la comida planificada. Si faltan cantidades o nutrientes, no se inventan valores. Para que la lista de compras refleje el plan actualizado, se debe volver a generar y revisar su vista previa; la lista no se modifica silenciosamente.

## Pruebas ejecutadas

- Suite `node --test tests/*.test.cjs`: **177/177 aprobadas**.
- Pruebas puras E30: **17/17 aprobadas**.
- Auditoría de navegador E30: **29/29 aprobadas**, incluido 390 px de ancho y escritorio.
- Regresión del editor semanal E29: **20/20 aprobadas**.
- Lista de compras E28: **12/12 aprobadas**; revisión E27: **15/15**; flujo E26: **9/9**.
- Editor seguro E24: **8/8**; integridad nutricional E23: **7/7**; autocompletado E20: **7/7**; consistencia visual E19: **8/8**; preferencias E18: **8/8**; microinteracciones E17: **8/8**; tarjetas E16: **8/8**; filtros E12: **28/28**; acabado visual E10: **14/14**; registro rápido E7: pasó; viewport móvil E6: **7 tamaños aprobados**.
- 76 archivos JavaScript: sintaxis comprobada.
- 186 referencias locales de `index.html`: todas presentes.
- No se modificaron archivos de ejecución de Entrenamiento.

Las pruebas de navegador usan una implementación simulada de Supabase. No sustituyen la validación en tu proyecto real de Supabase ni una prueba con dos cuentas o dispositivos reales.

## Comprobación manual recomendada

Seguí `tests/MANUAL-E30-RECIPE-PORTION-ADJUSTMENT-CHECKLIST.md` en una rama de prueba después de aplicar el parche sobre E29.

---

<!-- Archivo original: README-INSTALACION-E30-PATCH.md -->

## README-INSTALACION-E30-PATCH.md

# Instalación del parche E30

1. Hacé una copia de seguridad del repositorio y de los datos de prueba.
2. Extraé este ZIP.
3. Copiá los archivos conservando sus rutas relativas en la raíz del repositorio. Los archivos de ejecución son:
   - `index.html` — reemplazar.
   - `js/63-nutrition-week-plan-editor.js` — reemplazar.
   - `css/111-nutrition-recipe-portion-adjustment-e30.css` — agregar.
4. Los dos archivos `.test.cjs` antiguos incluidos aquí solo actualizan sus verificaciones del número de caché del editor a E30. Los archivos de prueba nuevos están en `tests/`.
5. No ejecutar SQL: esta etapa no agrega ni modifica migraciones.
6. Publicá primero en una rama de prueba y seguí `tests/MANUAL-E30-RECIPE-PORTION-ADJUSTMENT-CHECKLIST.md` contra tu Supabase real.

Las auditorías de navegador se deben ejecutar después de copiar el parche al repositorio completo, porque reutilizan los demás módulos y hojas de estilo de E29.

---

<!-- Archivo original: README-ETAPA-E31.md -->

## README-ETAPA-E31.md

# AgendaFICH E31 — Copiar un día completo con vista previa y control de cambios

## Objetivo

E31 facilita reutilizar un día completo del plan semanal sin tener que duplicar las comidas una por una. La nueva acción `Copiar día completo` ofrece una vista previa antes de escribir datos, conserva todas las comidas que ya existen en el destino y crea copias independientes de los registros elegidos.

## Qué incorpora

- **Selección de origen y destino:** permite elegir un día con comidas y otro día diferente de la misma semana.
- **Vista previa no destructiva:** enumera las comidas que se copiarán, cuenta ingredientes y avisa si encuentra cantidades o nutrientes incompletos. Nada se guarda hasta pulsar el botón de confirmación.
- **Destino aditivo:** las comidas que ya existían en el día destino no se reemplazan ni se eliminan. Las nuevas se agregan al final de la ordenación del día.
- **Copias independientes:** cada copia tiene `plan_key` propio y `source_meal_id = null`; se conservan los ingredientes, las instantáneas nutricionales, los metadatos de procedencia/calidad y los campos desconocidos.
- **Protección ante cambios concurrentes:** antes de escribir, relee la semana de Supabase y compara las firmas del origen y el destino con la vista previa. Si cualquiera cambió, cancela sin escribir y pide generar otra vista previa.
- **Reintento seguro:** las claves de operación son estables dentro de la vista previa. Si el servidor guardó la operación pero se perdió la respuesta, al reintentar el editor reconoce las claves ya confirmadas y evita crear una segunda copia.
- **Accesibilidad y móvil:** etiquetas explícitas, estado expandido del botón, foco que vuelve al control al cerrar y disposición responsive sin desbordamiento horizontal.

## Archivos de ejecución

| Ruta | Acción |
|---|---|
| `index.html` | Reemplazar; carga el CSS E31 y actualiza la versión de caché del editor |
| `js/63-nutrition-week-plan-editor.js` | Reemplazar |
| `css/112-nutrition-week-plan-copy-day-e31.css` | Agregar dentro de `css/` |

No renombrar archivos ni aplanar las carpetas.

## Datos y Supabase

No requiere migraciones SQL nuevas ni cambia las tablas o políticas. Usa `nutrition_weekly_plan_items` ya existente. La operación es aditiva, con claves idempotentes por comida de origen y operación. E31 nunca modifica las comidas fuente y no reemplaza filas en el destino.

Antes de publicar, debe comprobarse en Supabase real que las políticas de RLS sigan restringiendo la lectura y escritura a la cuenta autenticada. Las pruebas incluidas utilizan un proveedor Supabase simulado y no certifican producción.

## Validación ejecutada

- `node --test tests/*.test.cjs`: **178/178 pruebas automatizadas pasaron**.
- Pruebas puras E31: **12/12**.
- Auditoría de navegador E31: **18/18**, incluidos copia confirmada, destino existente preservado, cancelación sin escritura, respuesta de red ambigua, reintento idempotente, rechazo de vista previa obsoleta y viewport móvil/escritorio.
- Regresiones de navegador: E30 **29/29**, E29 **20/20**, E28 **12/12**, E27 **15/15**, E26 **9/9**, E25 **5/5**, E24 **8/8**, E23 **7/7**, E20 **7/7**, E19 **8/8**, E18 **8/8**, E17 **8/8**, E16 **8/8**, además de las auditorías E15, E14, E13, E12, E7 y E6.
- Sintaxis de JavaScript y referencias locales del HTML verificadas antes de preparar el paquete.
- No se modificaron tablas/migraciones SQL ni los archivos de ejecución de Entrenamiento.

## Prueba manual recomendada

Seguí `tests/MANUAL-E31-COPY-DAY-CHECKLIST.md` en una rama de prueba y con la instancia real de Supabase antes de publicarlo para todos los usuarios.

---

<!-- Archivo original: README-INSTALACION-E31.md -->

## README-INSTALACION-E31.md

# Instalación de AgendaFICH E31 sobre E30

## Antes de publicar
1. Conservá una copia de seguridad de la versión E30 y trabajá primero en una rama de prueba de GitHub.
2. Extraé `AgendaFICH_Alimentacion_E31_patch.zip` sin aplanar sus carpetas.
3. Copiá los archivos respetando sus rutas en el repositorio.

## Archivos de ejecución
- `index.html` — reemplazar.
- `js/63-nutrition-week-plan-editor.js` — reemplazar.
- `css/112-nutrition-week-plan-copy-day-e31.css` — agregar en `css/`.

El parche incluye también la prueba nueva E31, el informe de navegador, la lista de comprobación manual y los tres tests históricos que verifican las referencias de caché del editor. Los tests/documentación son complementarios para la ejecución de la app.

## Cómo probarlo
1. Abrí Alimentación y entrá en la planificación semanal.
2. Elegí `Copiar día completo`; comprobá que no se escriba nada al abrir la vista previa o cancelarla.
3. Confirmá una copia y comprobá que las comidas del destino queden intactas y las nuevas aparezcan una sola vez.
4. Probá que una modificación del origen/destino desde otra sesión invalide la vista previa.
5. Seguí `tests/MANUAL-E31-COPY-DAY-CHECKLIST.md` antes de publicarlo para todos los usuarios.

## Base de datos
E31 no incluye migraciones SQL nuevas ni modifica tablas o políticas. Las pruebas automatizadas usan un proveedor Supabase simulado; verificar RLS, aislamiento entre cuentas y sincronización en producción requiere una prueba manual contra la instancia real.

## Entrenamiento
El cambio existente de JavaScript se limita a `js/63-nutrition-week-plan-editor.js` (planificación de Alimentación), y el CSS añadido es nuevo y exclusivo de esa mejora. No se modifican archivos SQL ni archivos existentes de Entrenamiento.

---

<!-- Archivo original: README-ETAPA-E32.md -->

## README-ETAPA-E32.md

# AgendaFICH E32 — Plantillas semanales reutilizables

## Objetivo

E32 permite guardar una semana planificada como plantilla y reutilizarla en otras fechas sin reconstruir las comidas. La función se integra con el editor semanal de Alimentación y conserva las comidas existentes.

## Qué incorpora

- **Guardar una semana como plantilla de cuenta.** Se guarda una instantánea de las comidas, horarios, notas, ingredientes, cantidades, datos nutricionales y metadatos de procedencia/calidad permitidos. No se guardan los IDs de las filas originales ni se modifica la semana de origen.
- **Límite de tamaño y cantidad.** Hasta 12 plantillas por cuenta y 80 comidas por plantilla. Los límites se verifican en JavaScript y con una restricción `CHECK` en PostgreSQL.
- **Vista previa no destructiva.** Antes de aplicar se muestran los días y las comidas que se agregarán, las comidas ya aplicadas y los días que se omitirán porque ya tienen contenido.
- **Conservación del destino.** Solo se agregan comidas a días vacíos. Un día que ya contiene comidas manuales u otras comidas planificadas se omite completo; no se reemplazan registros existentes.
- **Reintentos idempotentes.** Cada elemento de una plantilla tiene una clave estable para el plan destino. Si se pierde una respuesta del servidor después de escribir, el reintento reconoce las filas existentes y evita duplicados.
- **Control de concurrencia.** Antes de guardar, se revalidan las filas del plan y la versión de las preferencias. Si el origen, el destino o las plantillas cambiaron desde la vista previa, se cancela y se solicita una vista previa nueva.
- **Gestión de plantillas.** Permite previsualizar, eliminar y aplicar plantillas guardadas. Eliminar una plantilla no elimina comidas que ya se hubieran aplicado.
- **Accesibilidad y adaptación.** Panel con estados ARIA, foco, estilos para celular y escritorio, movimiento reducido y contraste forzado.

## Archivos de ejecución

| Ruta | Acción |
|---|---|
| `index.html` | Reemplazar; carga el CSS E32 y actualiza la versión de caché del editor semanal |
| `js/63-nutrition-week-plan-editor.js` | Reemplazar |
| `css/113-nutrition-week-templates-e32.css` | Agregar dentro de `css/` |

No aplanes las carpetas ni cambies los nombres de archivo.

## Supabase y migración requerida

La función requiere que exista `public.nutrition_preferences` y que conserve las políticas RLS que limitan la fila a `auth.uid() = user_id` (establecidas por `sql/06-nutrition-account-sync.sql`).

1. Hacé una copia de seguridad/confirmá que podés volver a E31.
2. En Supabase SQL Editor ejecutá una vez `sql/29-nutrition-weekly-plan-templates.sql`.
3. Ejecutá `sql/30-nutrition-weekly-plan-templates-postcheck.sql`, que es **solo lectura**, para verificar columna, restricción y políticas.
4. Recién después publicá los archivos de ejecución E32.

La migración es aditiva: agrega `weekly_plan_templates` como JSONB, restringe su forma a un arreglo de hasta 12 elementos y su tamaño a 245.760 bytes, y mantiene habilitado RLS. No crea permisos públicos ni una política nueva; utiliza el aislamiento por cuenta ya existente en `nutrition_preferences`. No modifica filas de comidas, recetas, listas de compras ni tablas de Entrenamiento.

Si todavía no se aplicó la migración, la planificación semanal normal permanece disponible, pero la función de plantillas no puede guardar ni cargar sus datos y muestra un aviso. No publiques la función como disponible para uso real hasta completar el postcheck.

## Límites y comportamiento deliberado

- Máximo 12 plantillas por cuenta.
- Máximo 80 comidas por plantilla.
- Si un día destino contiene cualquier comida que no pertenezca ya a esa plantilla, ese día se omite completo para preservar lo existente.
- Reaplicar una misma plantilla no duplica las comidas ya aplicadas.
- Borrar una plantilla no elimina comidas copiadas anteriormente.
- La prueba automatizada usa un proveedor Supabase simulado; no certifica producción, RLS entre cuentas reales ni una recuperación de red con el proyecto en vivo.

## Validación ejecutada en esta entrega

- `node --test tests/*.test.cjs`: **179/179 pruebas aprobadas**.
- Pruebas E32 de lógica pura: **10/10**.
- Auditoría de navegador E32: **13/13**.
- Regresión E31: **18/18**; E30: **29/29**; E29: **20/20**; E28: **12/12**; E27: **15/15**; E26: **9/9**; E25: **5/5**; E24: **8/8**; E23: **7/7**; E20: **7/7**; E19 y E18: **8/8 cada una**; E17 y E16: **8/8 cada una**; E14 y E13 sin fallos; E12: **28/28**; E10: **14/14**; E7 y E6 aprobadas.
- Sintaxis de JavaScript: **76/76 archivos**.
- Referencias locales de recursos en `index.html`: **188 comprobadas, ninguna ausente**.
- Se comprobó la instalación del parche sobre una copia limpia de E31.
- No se modificaron archivos de ejecución existentes de Entrenamiento.

Estas pruebas usan navegador automatizado y datos/proveedores simulados. Antes de dar por validada la sincronización en producción, completá `tests/MANUAL-E32-WEEK-TEMPLATES-CHECKLIST.md` con dos cuentas de prueba y tu instancia real de Supabase.

---

<!-- Archivo original: README-INSTALACION-E32.md -->

## README-INSTALACION-E32.md

# Instalación de AgendaFICH E32

## Antes de empezar

- Trabajá en una rama de prueba de GitHub.
- Guardá una copia de la versión E31.
- Confirmá que `sql/06-nutrition-account-sync.sql` se ejecutó previamente y que `nutrition_preferences` conserva el aislamiento por cuenta.

## 1. Ejecutar la migración

En el SQL Editor de Supabase, ejecutá una sola vez:

`sql/29-nutrition-weekly-plan-templates.sql`

Luego ejecutá `sql/30-nutrition-weekly-plan-templates-postcheck.sql`. El segundo archivo es de solo lectura. Confirmá que la columna existe, que la restricción de cantidad/tamaño está activa, que RLS sigue habilitado y que las políticas de `nutrition_preferences` mantienen `auth.uid() = user_id`.

No publiques E32 como funcionalidad activa si el postcheck falla. No hace falta ejecutar la migración otra vez cuando ya está aplicada.

## 2. Copiar los archivos del parche

Extraé `AgendaFICH_Alimentacion_E32_patch.zip` y copiá estos archivos al repositorio, manteniendo sus rutas:

| Archivo del paquete | Acción |
|---|---|
| `index.html` | Reemplazar el de la raíz |
| `js/63-nutrition-week-plan-editor.js` | Reemplazar el existente |
| `css/113-nutrition-week-templates-e32.css` | Agregar en `css/` |
| `sql/29-nutrition-weekly-plan-templates.sql` | Guardar en `sql/` y ejecutar una vez en Supabase |
| `sql/30-nutrition-weekly-plan-templates-postcheck.sql` | Guardar en `sql/`; ejecutar para verificar |
| `sql/README.md` | Reemplazar el índice de migraciones si querés conservar la documentación actualizada |

El paquete también incluye pruebas automatizadas y auditoría de navegador; no son necesarias para ejecutar la interfaz, pero conviene conservarlas en el repositorio.

## 3. Prueba mínima de aceptación

1. Abrí el editor semanal con una cuenta autenticada y guardá una semana no vacía con un nombre nuevo.
2. Intentá guardar el mismo nombre de nuevo; debe impedir el duplicado.
3. Seleccioná una semana completamente vacía y previsualizá la plantilla. La vista previa no debe escribir nada.
4. Confirmá la aplicación y verificá comidas, ingredientes, cantidades, horarios y metadatos conservados.
5. Aplicá de nuevo la misma plantilla: no debe duplicar sus filas.
6. Usá un destino con una comida manual en uno de los días; ese día debe omitirse y la comida existente debe permanecer.
7. Cambiá el destino desde otra sesión entre la vista previa y la confirmación; la aplicación debe rechazar la vista previa antigua.
8. Iniciá sesión con otra cuenta y verificá que no vea, edite ni elimine las plantillas de la primera.

La lista completa está en `tests/MANUAL-E32-WEEK-TEMPLATES-CHECKLIST.md`.

## Reversión

Para volver al comportamiento de E31, revertí `index.html`, `js/63-nutrition-week-plan-editor.js` y quitá el enlace al CSS E32 (o eliminá el archivo CSS E32 si ningún HTML lo carga). La columna SQL es aditiva y no afecta los registros previos; dejala en la base mientras no haya un motivo revisado para borrarla. **No ejecutes un `DROP COLUMN` como parte de una reversión rutinaria**, porque eliminaría las plantillas guardadas.

---

<!-- Archivo original: README-ETAPA-E33.md -->

## README-ETAPA-E33.md

# AgendaFICH E33 — Combinar plantillas semanales con días ocupados

## Objetivo

E32 guardaba y aplicaba plantillas semanales, pero omitía por completo cualquier día de destino que ya tuviera comidas. Esa opción sigue siendo el comportamiento predeterminado. E33 añade una opción explícita para combinar la plantilla con esos días, agregando solo las comidas faltantes y conservando cada comida que ya existía.

## Qué incorpora

- Casilla opcional **«Combinar también en días ocupados»**, desactivada por defecto.
- La vista previa informa cuántas comidas se agregarán, cuántos días ocupados se combinarán, qué comidas de plantilla ya estaban aplicadas y qué días se omitirán.
- El modo combinar agrega las comidas de plantilla que faltan junto a las ya existentes; no actualiza, reemplaza ni elimina registros.
- Cambiar la opción invalida la vista previa anterior y exige generarla otra vez antes de confirmar.
- La confirmación vuelve a consultar el plan y rechaza una vista previa obsoleta si hubo cambios concurrentes.
- Las claves de operación de plantilla siguen siendo estables para evitar duplicados en reintentos.
- Diseño adaptable, foco visible, compatibilidad con movimiento reducido y colores forzados.

## Alcance técnico

- Modificado: `js/63-nutrition-week-plan-editor.js`.
- Modificado: `index.html` para cargar la nueva hoja y renovar la versión de caché del editor.
- Agregado: `css/114-nutrition-week-template-merge-e33.css`.
- Agregadas pruebas unitarias y de navegador E33; ajustados los tests históricos que comprueban la versión de caché del editor.
- **No requiere migraciones SQL nuevas.** Utiliza la estructura E32 existente para las plantillas semanales.
- No se modificaron scripts SQL ni archivos existentes de JavaScript/CSS de Entrenamiento.

## Pruebas

El registro de validación entregado (`E33-VALIDACION.txt`) detalla los resultados. Las pruebas automatizadas y de navegador usan datos simulados; la comprobación con la instancia real de Supabase y dos cuentas reales sigue siendo un paso manual antes de publicar en producción.

---

<!-- Archivo original: README-INSTALACION-E33.md -->

## README-INSTALACION-E33.md

# Instalación de E33

Aplicá esta actualización **sobre E32** y hacé una copia de seguridad del repositorio antes de reemplazar archivos.

## Archivos de ejecución

1. Reemplazar `index.html`.
2. Reemplazar `js/63-nutrition-week-plan-editor.js`.
3. Agregar `css/114-nutrition-week-template-merge-e33.css` dentro de `css/`.

Conservá exactamente las rutas de los archivos. No copies la carpeta `AgendaFICH_E33_patch` anidada como una carpeta nueva en la raíz del repositorio.

## Supabase

No hay que ejecutar SQL nuevo. E33 usa la columna `weekly_plan_templates` agregada por E32 y las mismas preferencias protegidas por usuario.

## Probar después de publicar

1. Abrí Planificar semana y entrá en Plantillas semanales.
2. Dejá desactivada «Combinar también en días ocupados», generá una vista previa y verificá que se omitan los días con comidas.
3. Activá la casilla. La vista previa previa se invalida; generá una nueva y comprobá que enumere los días combinados.
4. Confirmá y verificá que la comida original y las nuevas queden juntas en el día ocupado.
5. Actualizá la lista de compras desde su propia vista previa si necesitás reflejar los ingredientes añadidos.

## Reversión

Para volver al comportamiento E32, restaurá el `index.html` y `js/63-nutrition-week-plan-editor.js` de E32 y quitá el enlace a `css/114-nutrition-week-template-merge-e33.css` (o dejá el CSS sin cargar). No hace falta revertir SQL ni eliminar datos.

---

<!-- Archivo original: README-ETAPA-E34.md -->

## README-ETAPA-E34.md

# AgendaFICH E34 — gestión profesional de plantillas semanales

## Objetivo

E32/E33 permiten guardar, previsualizar y aplicar plantillas semanales, con protección contra sobrescritura. E34 mejora su mantenimiento: permite consultar el contenido, cambiar el nombre y crear una copia independiente de una plantilla guardada.

## Mejoras

- **Detalles de la plantilla:** resumen de días con comidas, cantidad de ingredientes, ingredientes cuya cantidad necesita revisión y comidas con información nutricional incompleta; además lista los días y el número de comidas de cada uno.
- **Renombrar sin reconstruir:** edición en línea accesible. Se conservan el ID, la fecha de creación, los IDs de las comidas, snapshots de ingredientes, nutrientes desconocidos y procedencia/calidad.
- **Duplicar con IDs nuevos:** crea una plantilla independiente, con nombre único automático (`(copia)`, `(copia 2)`, etc.). Todos los IDs de plantilla y de cada comida se regeneran; las instantáneas de nutrición y procedencia se clonan sin compartir referencias mutables.
- **Validaciones:** detecta nombres vacíos, nombres repetidos ignorando mayúsculas/tildes, IDs repetidos, límites de 12 plantillas y claves de comida inválidas.
- **Conflictos entre sesiones:** renombrar, duplicar y eliminar comprueban la revisión de preferencias de Supabase antes de escribir. Si otra sesión cambió la lista, la operación se rechaza en vez de sobrescribirla.
- **Detalles visuales y accesibilidad:** resumen desplegable, formulario de renombrado en línea, foco visible, tema de colores del proyecto, modo oscuro, pantallas pequeñas, movimiento reducido y colores forzados.

## Alcance técnico

- Modificado: `js/63-nutrition-week-plan-editor.js`.
- Modificado: `index.html` para cargar la hoja E34 y renovar el cache-busting del editor.
- Agregado: `css/115-nutrition-week-template-management-e34.css`.
- Agregadas: pruebas puras y prueba de navegador E34.
- Actualizadas las pruebas históricas que verificaban la versión anterior de caché del editor.
- **No requiere SQL nuevo.** E34 utiliza `weekly_plan_templates` de `nutrition_preferences`, incorporado en E32.
- No se modificaron tablas, migraciones SQL ni archivos JavaScript/CSS existentes de Entrenamiento.

## Pruebas

Consultar `E34-VALIDACION.txt` para el detalle. La automatización usa Chromium y datos controlados; la sincronización de producción y el aislamiento real entre dos cuentas siguen requiriendo comprobación manual.

---

<!-- Archivo original: README-INSTALACION-E34.md -->

## README-INSTALACION-E34.md

# Instalación de E34

Aplicá el parche **sobre E33**. Conservá una copia de seguridad antes de reemplazar archivos.

## Archivos de ejecución

1. Reemplazar `index.html`.
2. Reemplazar `js/63-nutrition-week-plan-editor.js`.
3. Agregar `css/115-nutrition-week-template-management-e34.css` dentro de `css/`.

No copies la carpeta `AgendaFICH_E34_patch` anidada como una carpeta nueva dentro del repositorio; copiá sus contenidos respetando las rutas relativas. Los archivos de `tests/` y la documentación son opcionales para ejecutar la aplicación, pero conviene guardarlos para reproducir las pruebas.

## Supabase

No se necesita una migración nueva. La función usa el campo `weekly_plan_templates` existente en `nutrition_preferences` (E32) y la escritura condicional por la revisión `updated_at` que ya utiliza la aplicación.

## Comprobación recomendada

1. Abrí Planificar semana → Plantillas semanales.
2. Abrí **Detalles** y comprobá los días, los ingredientes y los avisos de cantidades/nutrición incompletas.
3. Renombrá una plantilla. Verificá que conserve su contenido y fecha original.
4. Duplicá otra plantilla. Confirmá que aparezca con nombre único y contenido equivalente.
5. Volvé a duplicarla y revisá el sufijo `(copia 2)`.
6. Probá un nombre vacío, uno de más de 80 caracteres y un nombre repetido con diferencias de mayúsculas/tildes; ninguno debe guardarse.
7. En otra sesión, cambiá las preferencias y luego intentá renombrar o duplicar desde la primera sesión. La operación desactualizada debe rechazarse y no sobrescribir el cambio remoto.
8. Aplicá una plantilla después de renombrarla/duplicarla y verifica que no se alteren las comidas ya planificadas.

## Reversión

Restaurá `index.html` y `js/63-nutrition-week-plan-editor.js` de E33 y dejá de cargar `css/115-nutrition-week-template-management-e34.css`. No hace falta revertir SQL ni borrar datos.

---

<!-- Archivo original: README-ETAPA-E35.md -->

## README-ETAPA-E35.md

# AgendaFICH — Etapa E35: comparación de plantillas semanales

## Objetivo
E35 incorpora una comparación de solo lectura entre dos plantillas semanales guardadas. Permite ver rápidamente qué comidas e ingredientes difieren antes de elegir qué plantilla aplicar.

## Funcionalidades
- Selección de dos plantillas desde la lista existente, con estado accesible (`aria-pressed`).
- Comparación por día y tipo/nombre/horario de comida, diferenciando comidas iguales, modificadas, exclusivas de A y exclusivas de B.
- Desglose de ingredientes, cantidades, unidades, notas, porciones y nutrientes disponibles.
- Diferencia explícita entre un valor cero válido y un dato desconocido/incompleto.
- Vista previa de solo lectura: comparar, cambiar selección y limpiar no escribe en el plan ni en las preferencias.
- Panel adaptable, soporte de tema claro/oscuro, foco visible, movimiento reducido y alto contraste.

## Alcance técnico
Archivos de ejecución modificados: `index.html` y `js/63-nutrition-week-plan-editor.js`. Archivo nuevo: `css/116-nutrition-week-template-comparison-e35.css`. No se modifican migraciones ni archivos existentes de Entrenamiento. No requiere SQL nuevo y reutiliza las plantillas de E32.

## Pruebas
- `node --test tests/*.test.cjs`: 182/182 aprobadas en el entorno de desarrollo.
- Auditoría Chromium E35: 33/33 comprobaciones aprobadas.
- `node --check` en los 76 archivos JavaScript: sin errores de sintaxis.
- Referencias locales de `index.html`: 190 verificadas, ninguna ausente.
- Se comprobó el ZIP incremental aplicándolo sobre una extracción limpia de E34; ver `E35-VALIDACION.txt`.

Las pruebas utilizan datos controlados. La sincronización de las plantillas se basa en el mecanismo existente, pero este trabajo no certifica las credenciales, políticas ni escrituras contra una instancia real de Supabase.

---

<!-- Archivo original: README-INSTALACION-E35.md -->

## README-INSTALACION-E35.md

# Instalación de E35 sobre E34

1. Guardá una copia de seguridad del repositorio E34.
2. Extraé `AgendaFICH_Alimentacion_E35_patch.zip` y copiá los archivos respetando sus rutas.
3. Reemplazá `index.html` y `js/63-nutrition-week-plan-editor.js`.
4. Agregá `css/116-nutrition-week-template-comparison-e35.css` dentro de `css/`.
5. Los archivos de `tests/` y los README son documentación/pruebas; no son necesarios para ejecutar la interfaz, aunque conviene versionarlos.
6. No se requiere SQL adicional. E35 compara las plantillas almacenadas por E32/E34 y no modifica la estructura de Supabase.
7. Publicá primero en una rama de prueba, recargá la PWA para que descargue el editor con `?v=e35` y verificá tema claro, tema oscuro y pantalla móvil.

## Prueba manual rápida
- Abrí Plantillas semanales y elegí «Comparar» en una plantilla.
- Elegí una segunda plantilla. Comprobá que el panel muestre iguales/diferentes y comidas exclusivas de cada plantilla.
- Elegí dos plantillas iguales: debe indicar que no hay diferencias de contenido.
- Limpiá la selección: el panel debe cerrarse y devolver el foco al control correspondiente.
- Comprobá que la comparación no cambie las comidas del plan ni guarde preferencias.
- Repetí en móvil de 390 px, en tema claro y oscuro.

## Entrenamiento
La etapa está limitada al editor semanal de Alimentación, su hoja de estilos nueva y el HTML de carga. No se cambian archivos JavaScript/CSS existentes de Entrenamiento.

---

<!-- Archivo original: README-ETAPA-E36.md -->

## README-ETAPA-E36.md

# Etapa E36 — Selección de comidas específicas desde plantillas

E36 permite abrir una plantilla semanal guardada, seleccionar una o varias comidas y previsualizar solo la selección antes de aplicarla a otra semana. Esto evita tener que aplicar toda la plantilla cuando solo se necesitan determinados platos.

## Qué cambia

- Panel accesible por plantilla con casillas de selección, seleccionar todo, limpiar y contador de comidas seleccionadas.
- Vista previa limitada exactamente a las comidas marcadas. Si se abre una selección parcial, se preservan las comidas del destino y las comidas no seleccionadas de la plantilla no se copian.
- La vista previa se invalida al cambiar una casilla; no se puede confirmar accidentalmente un borrador viejo.
- La operación comprueba nuevamente la plantilla y la firma del plan de destino antes de guardar; si hay cambios concurrentes, cancela y solicita una nueva vista previa.
- Usa las claves estables de E32 para reconocer las comidas ya aplicadas y prevenir duplicados en reintentos.
- Conserva los ingredientes, snapshots nutricionales y metadatos de calidad/procedencia. No modifica la plantilla guardada.
- CSS aislado con soporte para temas claro/oscuro, teclado, foco visible, contraste forzado y movimiento reducido.

## Instalación

Sobre E35, respaldá el repositorio y reemplazá `index.html` y `js/63-nutrition-week-plan-editor.js`. Agregá `css/117-nutrition-week-template-selection-e36.css` respetando la ruta. No requiere SQL nuevo.

## Límites de validación

Las pruebas automatizadas usan datos controlados y un proveedor de Supabase simulado. Antes de producción, probar con la instancia real que el aislamiento por cuenta y la persistencia funcionen. La auditoría E18 anterior no se pudo completar en la tanda de esta entrega porque Chromium quedó bloqueado al arrancar; no se considera aprobada por ese intento.

---

<!-- Archivo original: README-INSTALACION-E36.md -->

## README-INSTALACION-E36.md

# Instalación incremental E36

1. Hacé una copia de seguridad de tu rama actual E35.
2. Extraé el ZIP `AgendaFICH_Alimentacion_E36_patch.zip`.
3. Copiá `AgendaFICH_E36_patch/index.html` a la raíz del repositorio, reemplazando el existente.
4. Copiá `AgendaFICH_E36_patch/js/63-nutrition-week-plan-editor.js` a `js/`, reemplazando el existente.
5. Copiá `AgendaFICH_E36_patch/css/117-nutrition-week-template-selection-e36.css` a `css/`.
6. No ejecutes SQL: E36 no cambia el esquema de Supabase.
7. Publicá primero en una rama de prueba. Abrí una plantilla, desmarcá una comida, generá la vista previa y confirma. Verificá que solo se copie esa comida, que las comidas existentes no cambien y que la comida no seleccionada no aparezca en destino.
8. Cambiá la selección tras generar una vista previa: esta debe invalidarse y requerir una nueva.
9. En una segunda sesión, modificá el destino entre preview y confirmación; la operación debe rechazarse sin sobrescribir los cambios recientes.

El parche incluye archivos de prueba y documentación. Los únicos archivos de ejecución que hay que reemplazar/agregar son los tres enumerados en los pasos 3–5. No se modifican los archivos de ejecución de Entrenamiento.

---

<!-- Archivo original: README-ETAPA-E37.md -->

## README-ETAPA-E37.md

# Etapa E37 — Asignación de día de destino por comida

E37 amplía la aplicación selectiva de E36: al elegir comidas de una plantilla semanal, cada comida tiene un selector de día de destino. La hora y el tipo de comida se conservan; solo se cambia el día.

## Comportamiento

- Cada selector comienza en el día original de la comida.
- El resumen indica cuántas comidas seleccionadas se moverán a un día diferente.
- La vista previa detalla el traslado (por ejemplo, `Avena: Lunes → Viernes`) y organiza las cantidades por día de destino.
- Cambiar la selección o un día de destino invalida la vista previa anterior. No se escribe nada hasta confirmar una vista previa nueva.
- Las comidas existentes en el destino se conservan. Las comidas seleccionadas se agregan al final del orden del día.
- Se conservan ingredientes, snapshots nutricionales, procedencia y calidad; los valores desconocidos siguen siendo desconocidos.
- Si la misma comida de la plantilla ya fue aplicada en otro día de esa semana, la operación se bloquea en lugar de moverla o duplicarla silenciosamente. Si se detecta un cambio concurrente, se solicita una nueva vista previa.
- No modifica el contenido de la plantilla original. No necesita migraciones SQL nuevas.

## Archivos modificados o añadidos

- `index.html`: carga el nuevo CSS y actualiza la versión de caché del editor.
- `js/63-nutrition-week-plan-editor.js`: valida, previsualiza y aplica días de destino personalizados.
- `css/118-nutrition-week-template-target-day-e37.css`: controles adaptables, foco visible, tema claro/oscuro, contraste forzado y movimiento reducido.
- `tests/nutrition-week-template-target-day-e37.test.cjs` y `tests/e37_week_template_target_day_browser_audit.py`: pruebas de lógica y de navegador.

## Validación y límites

La suite local y las auditorías automáticas se ejecutan con datos controlados. No equivalen a una certificación del Supabase real de producción; antes de publicar, hacer la lista manual incluida en `tests/MANUAL-E37-WEEK-TEMPLATE-TARGET-DAY-CHECKLIST.md`. E37 no modifica archivos JavaScript/CSS existentes de Entrenamiento ni añade SQL.

Informe de validación y hashes: `E37-VALIDACION.txt` y `E37-MANIFEST.txt`.

---

<!-- Archivo original: README-INSTALACION-E37.md -->

## README-INSTALACION-E37.md

# Instalación de E37 sobre E36

1. Hacé una copia de seguridad de tu repositorio o creá una rama de prueba.
2. Del ZIP pequeño, reemplazá `index.html` y `js/63-nutrition-week-plan-editor.js` respetando sus rutas.
3. Agregá `css/118-nutrition-week-template-target-day-e37.css` dentro de `css/`.
4. Publicá la rama y abrí la app con conexión para que el navegador/PWA cargue `v=e37`. Si sigue apareciendo el editor anterior, cerrá la app instalada y recargala tras actualizar la caché de recursos.
5. En Plantillas semanales, abrí «Elegir comidas», cambiá el día de destino de una comida, generá la vista previa y verificá el traslado antes de confirmar.

No hay SQL nuevo. E37 utiliza las plantillas E32 existentes. La hora, tipo de comida, ingredientes, nutrientes y metadatos de la comida seleccionada se conservan; solo cambia el día de destino. La plantilla y las comidas ya existentes no se reemplazan.

## Archivos

- `index.html` — reemplazar.
- `js/63-nutrition-week-plan-editor.js` — reemplazar.
- `css/118-nutrition-week-template-target-day-e37.css` — agregar.

Los tests y documentos del paquete son complementarios. Entrenamiento y sus archivos existentes quedan fuera del alcance. Para producción, probar lectura/escritura con Supabase real y dos cuentas de prueba.

---

<!-- Archivo original: README-ETAPA-E38.md -->

## README-ETAPA-E38.md

# Etapa E38 — Acciones en bloque para destinos de comidas seleccionadas

## Objetivo

Reducir los pasos necesarios al reorganizar varias comidas de una plantilla semanal, conservando el control individual de cada destino y la vista previa no destructiva que ya existe en E37.

## Cambios

- Añade un selector de día común a las comidas marcadas y una acción «Asignar día a seleccionadas».
- Añade «Restaurar días originales» para restablecer las comidas marcadas a su `day_offset` guardado en la plantilla.
- Actualiza al instante los selectores individuales y el resumen de cuántas comidas se apartan del día original.
- Deshabilita las acciones en bloque cuando no hay selección o cuando no producirían cambios.
- Invalida cualquier vista previa cuando se aplica una acción en bloque: requiere una nueva vista previa antes de confirmar el guardado.
- Cambiar un destino individual sincroniza el selector de día común con ese destino, evitando que el control de la acción en bloque muestre una referencia confusa.
- Añade estilos responsive y soporte de foco visible, tema claro, movimiento reducido y colores forzados.

## Seguridad de los datos

Asignar/restaurar destinos modifica solamente el borrador local de selección. No escribe en la planificación ni en las preferencias. El guardado continúa pasando por la lógica E32–E37 existente, con validación de selección, detección de cambios de destino y protección contra duplicados y conflictos concurrentes.

## Archivos modificados

- `index.html`: agrega el CSS E38 y cambia la versión de caché del editor a `e38`.
- `js/63-nutrition-week-plan-editor.js`: añade la interfaz y las acciones en bloque dentro del selector de comidas de plantillas.
- `css/119-nutrition-week-template-bulk-target-e38.css`: nuevo estilo aislado.
- Pruebas: añade cobertura estática y de navegador E38; actualiza las referencias de versión del editor en pruebas históricas.

No se modificó SQL, ni archivos JavaScript/CSS existentes de Entrenamiento.

## Validación

- `node --test tests/*.test.cjs`: 185/185 aprobadas.
- Auditoría de navegador E38: 33/33.
- Regresiones seleccionadas: E37 26/26, E36 21/21, E35 33/33, E34 25/25, E33 19/19, E32 13/13, E31 18/18, E30 29/29, E29 20/20, E28 12/12, E27 15/15 y auditorías previas de accesibilidad/visual.
- 76 archivos JavaScript sin errores de sintaxis y 194 referencias locales de `index.html` existentes.

Las pruebas de navegador emplean datos controlados y no certifican Supabase real. Para producción, comprobar operaciones de plantilla con dos sesiones/cuentas en el entorno del proyecto.

---

<!-- Archivo original: README-INSTALACION-E38.md -->

## README-INSTALACION-E38.md

# Instalación E38

## Antes de empezar

1. Hacé una copia de seguridad de tu repositorio en E37.
2. Descomprimí el parche `AgendaFICH_Alimentacion_E38_patch.zip`.
3. Conservá las carpetas y rutas originales al copiar archivos.

## Archivos necesarios

- Reemplazar `index.html`.
- Reemplazar `js/63-nutrition-week-plan-editor.js`.
- Agregar `css/119-nutrition-week-template-bulk-target-e38.css` dentro de `css/`.

No hace falta ejecutar SQL ni cambiar políticas de Supabase.

## Comprobación manual sugerida

1. Abrí Alimentación → Planificar semana → Plantillas semanales → Elegir comidas.
2. Marcá dos o más comidas y asignales un mismo día con «Día común para las comidas seleccionadas» + «Asignar día a seleccionadas».
3. Verificá que todos los selectores individuales y el resumen reflejen el cambio.
4. Pulsá «Restaurar días originales» y verificá que cada comida vuelva a su propio día guardado (pueden ser días distintos).
5. Generá una vista previa y luego cambiá un día con la acción en bloque: la vista previa debe desaparecer y se debe solicitar una nueva.
6. Confirmá que no se escriban cambios hasta generar y confirmar una vista previa válida.
7. Repetí la prueba en un celular y en tema claro/oscuro.

## Alcance

No modifica las plantillas guardadas hasta aplicar su flujo normal; las acciones en bloque ajustan el borrador local de selección. No modifica SQL ni archivos de ejecución de Entrenamiento.

La suite automatizada utiliza datos simulados. Antes de producción, verificá el guardado de la plantilla contra tu Supabase real y la separación entre dos cuentas.

---

<!-- Archivo original: README-ETAPA-E39.md -->

## README-ETAPA-E39.md

# E39 — Revisión consolidada de cambios de plantillas semanales

E39 agrega una revisión detallada, por comida, a la vista previa existente para aplicar plantillas de Alimentación. La revisión resume cuántas comidas se agregarán, ya están aplicadas o se omitirán; cuántos días de destino están ocupados; cuántas comidas existentes se preservarán; y cuántos ingredientes o resúmenes nutricionales requieren revisión.

Antes de confirmar, se puede desplegar el detalle de cada comida: día de origen y destino, tipo de comida, hora, estado de aplicación, comidas existentes que se conservarán y advertencias por cantidades desconocidas o nutrientes incompletos. En días omitidos, la revisión señala explícitamente el motivo y los registros que quedarán intactos. La vista previa sigue siendo de solo lectura y los datos desconocidos no se convierten en cero.

## Seguridad y compatibilidad

- La revisión se calcula a partir de la misma vista previa validada; no efectúa escrituras.
- La confirmación continúa revisando la firma del plan y la versión de la plantilla antes de guardar.
- Las comidas ya aplicadas no se cuentan como nuevas ni se duplican.
- Los días ocupados aparecen en el resumen tanto cuando se combinan como cuando se omiten por la configuración segura.
- El detalle es plegable para no saturar la pantalla y usa texto escapado mediante `textContent`.
- El CSS contempla tema claro/oscuro, foco visible, movimiento reducido, colores forzados y vistas móviles.
- No requiere SQL nuevo ni cambia la estructura de Supabase.
- No modifica los archivos de ejecución de Entrenamiento.

## Archivos principales

- `index.html`: carga el nuevo CSS E39 y cambia la versión de caché del editor semanal a `e39`.
- `js/63-nutrition-week-plan-editor.js`: añade el cálculo de revisión y el render del detalle de cambios.
- `css/120-nutrition-week-template-change-review-e39.css`: nueva capa visual localizada.
- `tests/nutrition-week-template-change-review-e39.test.cjs`: pruebas puras para los resúmenes, conflictos, datos incompletos y ausencia de mutaciones.
- `tests/e39_week_template_change_review_browser_audit.py`: auditoría real en Chromium con proveedor Supabase simulado.

## Validación

- `node --test tests/*.test.cjs`: 186/186.
- Auditoría E39 en navegador: 42/42.
- Regresiones E38, E37 y E36: 33/33, 26/26 y 21/21.
- E35, E34, E33, E32 y E31: 33/33, 25/25, 19/19, 13/13 y 18/18.
- E30, E29, E28, E27, E26, E25, E24 y E23: 29/29, 20/20, 12/12, 15/15, 9/9, 5/5, 8/8 y 7/7.
- E20, E19, E18 y E17: 7/7, 8/8, 8/8 y 8/8.
- Sintaxis Node: 76/76 archivos JavaScript.
- Referencias estáticas locales en `index.html`: 195, sin recursos ausentes.

La auditoría visual histórica E16 no terminó durante esta ejecución porque Chromium quedó bloqueado al iniciar el caso; por ese motivo no se la cuenta como aprobada para esta entrega. Las pruebas de E39 y las regresiones específicas de plantillas sí finalizaron sin fallos.

Las pruebas de navegador usan datos controlados y un proveedor Supabase simulado. La conexión y seguridad de la instancia real deben verificarse manualmente antes de dar la entrega por certificada en producción.

---

<!-- Archivo original: README-INSTALACION-E39.md -->

## README-INSTALACION-E39.md

# Instalar E39 sobre E38

1. Guardá una copia de seguridad de tu repositorio actual.
2. Extraé `AgendaFICH_Alimentacion_E39_patch.zip`.
3. En GitHub, reemplazá `index.html` y `js/63-nutrition-week-plan-editor.js` por los archivos del parche, respetando sus rutas.
4. Agregá `css/120-nutrition-week-template-change-review-e39.css` dentro de `css/`.
5. Incluí las pruebas y la documentación si mantenés los tests en el repositorio.
6. No ejecutes SQL: E39 no agrega migraciones ni modifica las tablas o políticas de Supabase.
7. Abrí la app con conexión y comprobá la vista previa de una plantilla, incluido el detalle desplegable de cambios y conflictos.

## Verificación manual recomendada

- Aplicá una selección parcial de una plantilla con al menos una comida reubicada.
- Revisá que el resumen muestre nuevas, ya presentes, días ocupados, comidas preservadas y avisos de datos incompletos.
- Expandí «Ver detalle de cada comida y sus posibles conflictos» y comprobá los días de origen/destino.
- Probá un día de destino ocupado: debe quedar claro qué comidas se conservarán o por qué se omite el día.
- Cambiá la selección o el día de destino después de previsualizar: la vista previa debe invalidarse y no debe guardar nada.
- Comprobá el tema claro y oscuro, y tamaños móviles.
- En un entorno de prueba, cambiá la planificación desde otra sesión entre vista previa y confirmación: la operación debe rechazarse y pedir una revisión nueva.

La automatización usa datos controlados. Confirmá persistencia y aislamiento entre cuentas contra tu propia instancia de Supabase antes de producción.

---

<!-- Archivo original: README-ETAPA-E40.md -->

## README-ETAPA-E40.md

# E40 — Estimación del impacto en la lista de compras

## Objetivo

La revisión consolidada de plantillas semanales ahora incluye una estimación de cómo cambiaría la lista de compras si se aplicara la propuesta de comidas. Esto conecta la planificación con las compras sin convertir la vista previa en una escritura.

## Qué incorpora

- Calcula una proyección a partir del plan actual más las comidas propuestas.
- Resume productos nuevos, actualizados, reactivados, pendientes que se archivarían, productos ya comprados cuya cantidad cambiaría y cantidades desconocidas.
- Detalla las cantidades anteriores y proyectadas cuando se pueden comparar con seguridad.
- Si el módulo de despensa está disponible, incluye las faltas estimadas después de considerar existencias; si no está disponible, lo informa y conserva una proyección completa sin descontar stock.
- Antes de confirmar la aplicación de una plantilla, vuelve a leer la firma de la lista de compras. Si la lista cambió desde la vista previa, bloquea la operación y solicita generar una vista previa nueva.
- La función de estimación es de solo lectura: no cambia el plan, la lista de compras, la despensa ni las preferencias.
- El aspecto visual está aislado en una hoja CSS nueva, adaptable a móvil y con soporte para temas claro/oscuro, foco visible, movimiento reducido y colores forzados.

## Comportamiento importante

La proyección utiliza el plan actual más las comidas que se propone añadir. No modifica la lista de compras en el acto de aplicar una plantilla. Una vez confirmada la planificación, abrí **Lista de compras** y utilizá el flujo existente para generar/revisar y confirmar los cambios de la lista.

Las cantidades desconocidas no se tratan como cero. Una advertencia sobre cantidad, despensa o conflicto comprado requiere revisión; no se inventa una cantidad para completar el cálculo.

## Archivos de ejecución modificados

- `index.html`: actualiza la versión de caché del módulo de compras y del editor semanal, y carga el CSS E40.
- `js/62-nutrition-week-planner-shopping.js`: añade la estimación de impacto y la firma de lista de solo lectura.
- `js/63-nutrition-week-plan-editor.js`: incorpora la estimación a la revisión de la plantilla y bloquea la confirmación si cambió la lista desde la vista previa.
- `css/121-nutrition-week-template-shopping-impact-e40.css`: nuevos estilos aislados.

No hay migraciones SQL nuevas. No se modifican archivos de ejecución de Entrenamiento.

## Pruebas

- `tests/nutrition-week-template-shopping-impact-e40.test.cjs`
- `tests/e40_week_template_shopping_impact_browser_audit.py`
- `tests/artifacts/e40/weekly-template-shopping-impact-browser-audit.json`
- `tests/MANUAL-E40-SHOPPING-IMPACT-CHECKLIST.md`
- `tests/artifacts/e40/weekly-template-change-review-mobile-light.png`
- `tests/artifacts/e40/weekly-template-change-review-mobile.png`

La auditoría de navegador usa proveedores controlados. No certifica por sí sola la conexión a la instancia real de Supabase.

---

<!-- Archivo original: README-INSTALACION-E40.md -->

## README-INSTALACION-E40.md

# Instalar E40 sobre E39

1. Guardá una copia de seguridad del repositorio o aplicá el cambio en una rama de pruebas.
2. Extraé el ZIP de actualización E40 manteniendo las carpetas.
3. Reemplazá `index.html`, `js/62-nutrition-week-planner-shopping.js` y `js/63-nutrition-week-plan-editor.js`.
4. Agregá `css/121-nutrition-week-template-shopping-impact-e40.css` dentro de `css/`.
5. No ejecutes SQL: E40 no agrega ni modifica tablas.
6. Publicá la rama y abrí la app con conexión para cargar los recursos E40. Si usás la PWA, cerrá y volvé a abrirla o recargala para obtener las nuevas rutas de caché.
7. Probá la lista de compras y la vista previa de una plantilla con alimentos; confirmá que la vista previa no escriba en la lista.
8. El paquete se probó aplicándolo sobre una extracción limpia de E39: 187/187 pruebas Node, auditoría E40 48/48 y regresión E39 42/42.

## Comprobaciones manuales recomendadas

- Abrí la revisión de una plantilla y confirma que aparezca una sección de impacto de compras.
- Verificá que la estimación distinga datos conocidos, cantidades desconocidas y cantidades compradas que entrarían en conflicto.
- Cambiá la lista de compras en otra sesión antes de confirmar la plantilla; se debe invalidar la revisión y no modificar el plan.
- Confirmá que aplicar una plantilla no actualiza la lista automáticamente. La lista se actualiza con la acción existente de generar/sincronizar compras, después de revisar su propia vista previa.
- Repetí con tema claro y oscuro, y en un teléfono.
- Verificá dos cuentas distintas en Supabase para confirmar el aislamiento de datos.

## Alcance

E40 modifica únicamente el módulo de compras de Alimentación, el editor semanal de Alimentación, las referencias de recursos del HTML y una hoja CSS nueva. No modifica archivos JavaScript/CSS de Entrenamiento ni requiere SQL.

## Limitación de pruebas

Las pruebas automatizadas usan datos controlados y un proveedor simulado; la validación de producción contra tu instancia real de Supabase debe realizarse en ese entorno.

---

<!-- Archivo original: README-ETAPA-E41.md -->

## README-ETAPA-E41.md

# Etapa E41 — Acceso guiado a compras después de aplicar una plantilla

## Objetivo

Facilitar el paso entre aplicar una plantilla semanal y revisar la lista de compras correspondiente, manteniendo ambas operaciones separadas y explícitas.

## Qué cambia

- Después de aplicar correctamente una plantilla, Alimentación muestra un panel de confirmación informativo para abrir compras en la misma semana.
- El panel aclara que el plan sí quedó guardado y que la lista de compras todavía no se modificó.
- Al pulsar **Revisar compras**, se cierra primero el editor semanal y se abre el módulo de compras para la semana aplicada. Esto evita superponer dos diálogos y mantiene una ruta accesible para volver.
- La lista de compras conserva su propia vista previa y su confirmación de escritura. E41 no sincroniza compras automáticamente.
- `AgendaNutritionPlanner.openShopping({week})` acepta una semana ISO válida que comienza un lunes. Si ya hay una revisión/operación de compras activa, evita cambiarla debajo de la vista previa.
- Se agregan estilos aislados y se actualiza el cache-busting de los módulos afectados.

## Archivos de ejecución

- `index.html`
- `js/62-nutrition-week-planner-shopping.js`
- `js/63-nutrition-week-plan-editor.js`
- `css/122-nutrition-week-template-shopping-handoff-e41.css`

También se incluyen la prueba contractual E41, la auditoría Chromium E41, las pruebas históricas actualizadas para las nuevas versiones de caché, y sus artefactos.

## Seguridad y alcance

- No hace falta ejecutar SQL nuevo.
- La operación de aplicar una plantilla y la operación de sincronizar compras siguen siendo distintas.
- La estimación de impacto anterior es informativa: la lista se abre para su revisión oficial después de aplicar el plan.
- No se modifican archivos de ejecución de Entrenamiento ni las demás secciones.
- Las pruebas de navegador utilizan un proveedor Supabase simulado; no certifican la instancia real de producción ni el aislamiento de cuentas.

## Validación realizada

- Pruebas Node: los 57 archivos `tests/*.test.cjs` pasan individualmente.
- Auditoría de navegador E41: 52/52 comprobaciones.
- Auditorías relacionadas E40 (48/48), E39 (42/42), E38 (33/33), E37 (26/26), E36 (21/21), E35 (33/33), E34 (25/25), E33 (19/19), E32 (13/13) y E31 (18/18) aprobadas en ejecuciones separadas.
- E30, E29, E28, E27, E26, E25, E24, E23, E20, E19, E18, E17, E16, E14, E13, E12 y E7 también finalizaron sin fallos en comprobaciones aisladas; E12: 28/28; E18: 8/8; E20: 7/7; E19: 8/8; E17: 8/8; E16: 8/8.
- Sintaxis JavaScript: 76/76 archivos.
- Recursos locales del HTML: 197 referencias comprobadas, 0 faltantes.
- La instalación limpia se realiza aplicando el parche sobre E40; la verificación final del ZIP se documenta en `E41-VALIDACION.txt`.

---

<!-- Archivo original: README-INSTALACION-E41.md -->

## README-INSTALACION-E41.md

# Instalación de E41 — AgendaFICH

## Antes de empezar

1. Hacé una copia de seguridad del repositorio y de los cambios locales.
2. Usá esta actualización sobre la base **E40**.
3. Descomprimí el ZIP conservando las rutas de carpetas.

## Archivos de ejecución

| Ruta del proyecto | Acción |
|---|---|
| `index.html` | Reemplazar |
| `js/62-nutrition-week-planner-shopping.js` | Reemplazar |
| `js/63-nutrition-week-plan-editor.js` | Reemplazar |
| `css/122-nutrition-week-template-shopping-handoff-e41.css` | Agregar dentro de `css/` |

El parche además actualiza las pruebas que validan las versiones de caché e incorpora los tests y la auditoría de navegador E41. Para reproducir todas las pruebas, subí esos archivos de pruebas respetando sus rutas.

## Supabase

No hace falta ejecutar SQL nuevo. E41 no cambia tablas, columnas, políticas ni migraciones.

## Probar después de publicar

1. Abrí Alimentación y aplicá una plantilla sobre una semana que puedas usar para pruebas.
2. Verificá que aparezca el panel **Plan guardado · compras por revisar**.
3. Confirmá que el panel diga que la lista de compras no se ha modificado todavía.
4. Pulsá **Revisar lista de compras**. El editor semanal debe cerrarse y la lista de compras debe abrirse en la semana aplicada.
5. Confirmá que la lista aún requiere su propia vista previa y confirmación antes de guardar cambios.
6. Cerrá compras y comprobá que el foco vuelve al acceso al editor semanal.
7. Repetí en móvil y en modo claro/oscuro.
8. Para producción, probá con tu Supabase real y dos cuentas de prueba; las auditorías automatizadas usan un proveedor simulado.

## Reversión

Restaurá los archivos de la copia de seguridad o reemplazá los archivos de ejecución por sus versiones de E40. No hay migraciones SQL que revertir.

---

<!-- Archivo original: README-ETAPA-E42.md -->

## README-ETAPA-E42.md

# Etapa E42 — Recibo detallado del impacto en compras después de aplicar una plantilla

## Objetivo

Conservar un resumen accionable de la estimación de compras al terminar de aplicar una plantilla semanal. El usuario puede revisar los productos y las cantidades estimadas después de guardar el plan, sin perder la distinción entre la operación de planificación y la sincronización oficial de compras.

## Qué cambia

- El panel posterior a aplicar una plantilla incorpora un desplegable de solo lectura con seis contadores: productos nuevos, actualizaciones, reactivaciones, archivados, productos comprados cuya cantidad requiere revisión y cantidades desconocidas.
- El detalle enumera los cambios estimados por grupo; cada grupo muestra hasta cinco elementos y un aviso si hay más.
- Las cantidades desconocidas siguen indicadas como tales; no se convierten en cero.
- Los conflictos con productos ya comprados y la disponibilidad de despensa se expresan con avisos separados.
- Si no fue posible calcular una estimación completa, el recibo lo indica y dirige a revisar la lista de compras actual.
- El desplegable aparece cerrado por defecto para no sobrecargar el panel; la lista se puede abrir cuando el usuario necesite detalle.
- Se mantienen separados los guardados: aplicar la plantilla guarda el plan; el recibo de impacto es informativo; la lista de compras requiere abrir el módulo oficial, generar su vista previa y confirmarla por separado.
- Se actualiza el cache-busting del editor semanal y se agrega CSS específico para el recibo de impacto, con modo claro/oscuro, foco visible, movimiento reducido y colores forzados.

## Archivos de ejecución

- `index.html`
- `js/63-nutrition-week-plan-editor.js`
- `css/123-nutrition-week-template-post-apply-impact-e42.css`

## Seguridad y alcance

- No requiere una migración SQL nueva.
- El detalle vuelve a mostrar la estimación ya calculada; no vuelve a calcular ni escribe sobre la lista.
- Abrir el detalle o cambiar entre cerrado/abierto no hace llamadas de escritura.
- El botón de compras conserva el flujo E41: cierra el editor semanal antes de abrir la lista de la misma semana.
- No se cambió ningún archivo de ejecución de Entrenamiento ni de otras secciones.
- Las pruebas de navegador usan datos y un proveedor Supabase simulado; no certifican el entorno de producción ni el aislamiento entre cuentas.

## Validación

- Node: 58/58 archivos `tests/*.test.cjs`.
- Auditoría de navegador E42: 61/61 comprobaciones.
- Regresión de navegador E41: 52/52 comprobaciones aprobadas.
- Sintaxis JavaScript: 76/76 archivos.
- Referencias locales de `index.html`: 197 revisadas, ninguna ausente.
- Instalación limpia: se extrajo E41 desde `AgendaFICH_Alimentacion_E41_completo.zip`, se aplicó el parche E42 y se repitieron la suite Node, la auditoría E42 y la regresión E41. El informe `E42-VALIDACION.txt` detalla los resultados.

---

<!-- Archivo original: README-INSTALACION-E42.md -->

## README-INSTALACION-E42.md

# Instalación de E42 sobre E41

1. Guardá una copia de seguridad del repositorio actual.
2. Extraé `AgendaFICH_Alimentacion_E42_patch.zip` en una carpeta temporal.
3. Reemplazá `index.html` en la raíz del repositorio.
4. Reemplazá `js/63-nutrition-week-plan-editor.js`.
5. Agregá `css/123-nutrition-week-template-post-apply-impact-e42.css` dentro de `css/`.
6. Conservá las rutas y nombres exactamente como están en el ZIP.
7. Publicá en una rama de prueba y abrí la app con conexión para que el navegador reciba el cache-busting actualizado.

## Qué comprobar manualmente

- Aplicá una plantilla con al menos un producto nuevo y uno cuya cantidad cambia.
- En el panel «Plan guardado», abrí «Ver desglose estimado de compras».
- Verificá los seis contadores y el detalle de productos, especialmente las diferencias de cantidad.
- Confirmá que abrir/cerrar el detalle no modifica ni la planificación ni la lista de compras.
- Pulsá «Revisar compras»: el editor semanal debe cerrarse y la lista debe abrirse en la misma semana.
- Verificá que la lista todavía requiere su propia vista previa y confirmación antes de escribir.
- Repetí la prueba en modo claro y oscuro y en un ancho de celular.

No hace falta ejecutar SQL nuevo. E42 no modifica tablas, columnas, políticas ni migraciones.

## Reversión

Restaurá la copia anterior de `index.html` y `js/63-nutrition-week-plan-editor.js`, y quitá `css/123-nutrition-week-template-post-apply-impact-e42.css`. No hay cambios de datos que deshacer.

## Límite de la validación

Las comprobaciones incluidas usan datos controlados y Supabase simulado. Antes de dar E42 por validada en producción, probá guardado/relectura, permisos por cuenta y sincronización en tu instancia real.

---

<!-- Archivo original: README-E43-PROYECTO.md -->

## README-E43-PROYECTO.md

# AgendaFICH E43

E43 agrega exportación y copia del informe de impacto estimado en compras después de aplicar una plantilla semanal. La operación es de solo lectura: el reporte no modifica la lista oficial ni la despensa.

Para instalar sobre E42, consultá `README-INSTALACION-E43.md`. Para detalles técnicos y resultados de las pruebas, consultá `README-ETAPA-E43.md` y `E43-VALIDACION.txt`.

---

<!-- Archivo original: README-ETAPA-E43.md -->

## README-ETAPA-E43.md

# Etapa E43 — Informe exportable del impacto estimado en compras

## Objetivo

Permitir que el usuario conserve, copie o descargue la estimación de cambios en la lista de compras que se calcula antes de aplicar una plantilla semanal, sin confundir esa proyección con la lista oficial sincronizada.

## Cambios

- Se agregan dos acciones al desglose posterior a aplicar una plantilla: **Copiar informe** y **Descargar CSV**.
- El texto copiado y el CSV incluyen semana, fecha/hora de generación, tipo de cambio, producto, marca, cantidad anterior, cantidad proyectada, unidad, preparación, categoría, estado de compra y observaciones.
- El reporte incluye todos los productos afectados, no solo las cinco filas por grupo que se muestran en pantalla.
- Los elementos se consolidan por `item_key`, de modo que una compra que requiera revisión no se duplica por aparecer también en otro grupo de advertencias.
- Se distinguen los cambios nuevos, actualizaciones, reactivaciones, archivados, conflictos con productos ya comprados y cantidades desconocidas.
- Se conserva la diferencia entre cero numérico real y cantidad desconocida.
- Las celdas CSV se escapan y se neutralizan cadenas que podrían ejecutarse como fórmulas en una hoja de cálculo.
- Se explicita en ambos formatos que se trata de una estimación capturada antes de guardar el plan: no es una lista sincronizada, no modifica la lista de compras y no descuenta inventario.
- Si el cálculo está incompleto o la cuenta activa cambió, las acciones no permiten exportar/copiar el informe como si fuera una estimación vigente.
- Se agrega CSS aislado con diseño móvil, foco visible, temas claro/oscuro, movimiento reducido, colores forzados y ocultación de controles al imprimir.

## Archivos de ejecución

- `index.html`
- `js/63-nutrition-week-plan-editor.js`
- `css/124-nutrition-week-template-post-apply-export-e43.css`

## Seguridad y alcance

- No requiere migraciones SQL nuevas.
- Copiar o descargar el informe no hace escrituras en Supabase.
- El archivo exportado es un **informe del impacto estimado**, no la lista de compras oficial ni una confirmación de sincronización.
- No se modifica la lista ni la despensa; la sincronización oficial de compras mantiene su propio flujo de vista previa y confirmación.
- No se cambió ningún archivo de ejecución de Entrenamiento ni de otras secciones.

## Validación

- `node --test tests/*.test.cjs`: 190/190 pruebas aprobadas (59 suites/archivos de prueba).
- Auditoría E43 en Chromium: 68/68 comprobaciones aprobadas, incluida descarga CSV, copia del resumen, ausencia de escrituras, contraste en modo claro/oscuro y diseño móvil/escritorio.
- Regresiones de navegador: E42 61/61, E41 52/52, E40 48/48, E39 42/42, E38 33/33, E37 26/26.
- Sintaxis JavaScript: 76/76 archivos correctos.
- Referencias locales del HTML: 200 comprobadas; ninguna ausente.
- La auditoría usa datos y un proveedor Supabase simulado; no certifica el entorno de producción ni el aislamiento entre cuentas reales.

---

<!-- Archivo original: README-INSTALACION-E43.md -->

## README-INSTALACION-E43.md

# Instalación de E43 sobre E42

1. Hacé una copia de seguridad de tu repositorio y de los archivos que vas a reemplazar.
2. Extraé `AgendaFICH_Alimentacion_E43_patch.zip` respetando las rutas relativas del ZIP.
3. Reemplazá `index.html`.
4. Reemplazá `js/63-nutrition-week-plan-editor.js`.
5. Agregá `css/124-nutrition-week-template-post-apply-export-e43.css` dentro de `css/`.
6. Publicá la rama de prueba y recargá la PWA con conexión para obtener la nueva versión en caché.

No se requiere SQL nuevo.

## Prueba funcional sugerida

1. Aplicá una plantilla semanal con un producto nuevo y otro cuya cantidad cambie.
2. En el recibo posterior al guardado, abrí «Ver desglose estimado de compras».
3. Pulsá **Copiar informe** y comprobá que el texto mencione la semana, las cantidades anterior/proyectada y la advertencia de que es una estimación.
4. Pulsá **Descargar CSV** y comprobá que el archivo contiene las diferencias y no solo los productos visibles en la pantalla.
5. Confirmá que ninguna compra se marque ni se sincronice al copiar o descargar.
6. Abrí «Revisar compras» y verificá que la lista oficial siga requiriendo su propia vista previa y confirmación.

## Reversión

Restaurá la copia anterior de `index.html` y `js/63-nutrition-week-plan-editor.js`; eliminá `css/124-nutrition-week-template-post-apply-export-e43.css` si ya no se referencia. No hay migraciones nuevas que revertir.

## Alcance

La implementación está limitada al editor semanal de Alimentación y una hoja de estilos nueva. Los reportes se generan en el navegador y no se almacenan en Supabase. El funcionamiento con la instancia de producción debe probarse manualmente; las auditorías automatizadas usan un proveedor simulado.

---

<!-- Archivo original: README-ETAPA-E44.md -->

## README-ETAPA-E44.md

# Etapa E44 — Corrección de carga y refinamiento accesible de Alimentación

## Objetivo

Corregir una referencia de hoja de estilos defectuosa y eliminar la restricción de ancho fijo heredada que puede perjudicar el resumen nutricional en pantallas estrechas. Añadir semántica de accesibilidad a los indicadores de progreso sin modificar los cálculos ni la persistencia.

## Cambios

- Cierre correcto del enlace a `css/121-nutrition-week-template-shopping-impact-e40.css`, de modo que E40 y E41 sean enlaces independientes y se carguen sus estilos respectivos.
- Nueva capa `css/125-nutrition-responsive-accessibility-e44.css`, limitada a Alimentación, con reglas específicas para la composición de las barras en escritorio, tablet y móvil.
- Nuevo módulo `js/76-nutrition-accessibility-e44.js` que expone los indicadores del resumen como `progressbar` con nombre accesible, límites y valor actualizado.
- Se refuerzan el ajuste de mensajes largos, el foco de teclado, movimiento reducido y modo de colores forzados.
- No se añaden tablas ni migraciones SQL; el módulo nuevo no hace escrituras, no almacena datos y no se comunica con Supabase.

## Archivos

- Modificado: `index.html`
- Añadido: `css/125-nutrition-responsive-accessibility-e44.css`
- Añadido: `js/76-nutrition-accessibility-e44.js`
- Añadidos: `tests/nutrition-final-finish-e44.test.cjs`, `tests/e44_nutrition_final_browser_audit.py`

## Validación

- `node --test tests/*.test.cjs`
- `python tests/e44_nutrition_final_browser_audit.py`
- Las pruebas de navegador usan una estructura controlada para verificar accesibilidad y diseño en seis anchos; no verifican la instancia de Supabase de producción.

## Alcance y límites

No se modifican los archivos de ejecución específicos de Entrenamiento, Agenda ni Calendario. La conexión, las políticas RLS y la restauración real de datos requieren pruebas contra el proyecto Supabase del usuario; no se consideran verificadas por esta etapa.

---

<!-- Archivo original: README-INSTALACION-E44.md -->

## README-INSTALACION-E44.md

# Instalación de E44

## Opción recomendada: reemplazar desde una copia de seguridad

1. Guardá una copia de tu repositorio actual y descargá una copia de seguridad de la base de datos antes de cambios futuros en ella.
2. Extraé `AgendaFICH_Alimentacion_E44_patch.zip` sobre la raíz de tu proyecto, conservando las rutas.
3. Reemplazá `index.html` y agregá `css/125-nutrition-responsive-accessibility-e44.css` y `js/76-nutrition-accessibility-e44.js`.
4. Publicá primero una rama o sitio de prueba y recargá la app con conexión para evitar recursos viejos en caché.
5. Revisá Alimentación en 320, 390, 768 y escritorio, tanto en tema claro como oscuro. Confirmá que se carguen los estilos E40 y E41 y que los indicadores Planificado/Consumido sigan sus valores.
6. Abrí Entrenamiento y comprobá una navegación básica. Esta etapa no lo modifica, pero la regresión debe formar parte de tu publicación normal.

No se requiere SQL nuevo.

## Reversión

Restaurá la copia anterior de `index.html` y eliminá los dos archivos nuevos si no querés mantener E44. No hay cambios de base de datos que revertir.

## Limitación importante

Esta entrega no certifica políticas RLS ni persistencia de producción. Las pruebas incluidas usan HTML y datos controlados. La comprobación real de dos cuentas y guardados entre dispositivos debe hacerse contra Supabase antes de considerar cerrada la auditoría de producción.

---

<!-- Archivo original: README-ETAPA-E45.md -->

## README-ETAPA-E45.md

# E45 — Biblioteca de comidas habituales

## Qué incorpora

E45 añade un acceso **Comidas habituales** al constructor de comidas de Alimentación. Permite guardar una combinación concreta de ingredientes, cantidades, unidades, preparación y metadatos de calidad nutricional como una instantánea privada de la cuenta autenticada; después se puede volver a agregar al borrador actual y escalar las cantidades entre 0,1× y 10×.

La biblioteca incluye:

- Nombre único por cuenta (sin distinguir mayúsculas/minúsculas) y un máximo de 40 accesos.
- Hasta 40 ingredientes por combinación, con límite de tamaño de la instantánea.
- Cantidades y unidades validadas antes de guardar o reutilizar.
- Instantáneas independientes de IDs del catálogo/alimentos propios, para evitar referencias colgantes si se borra un alimento original.
- Los alimentos añadidos no se marcan como consumidos y no se crea/guarda una comida automáticamente: se incorporan al borrador existente y la persona confirma el editor con el flujo normal.
- Eliminación con confirmación, confirmación de respuesta del servidor y estados visibles de carga/error.
- Comprobación de sesión antes y después de operaciones sensibles; el cambio de cuenta cierra el diálogo. No se utiliza `localStorage` para guardar la biblioteca.
- Diálogo responsivo, cierre con Escape, retorno de foco, foco visible, compatibilidad con movimiento reducido y colores forzados.

## Base de datos y seguridad

Ejecutar `sql/31-nutrition-meal-shortcuts-e45.sql` desde el SQL Editor del proyecto Supabase. La tabla `public.nutrition_meal_shortcuts` usa RLS, `auth.uid() = user_id`, privilegios mínimos para `authenticated` y ninguna concesión a `anon` o `PUBLIC`. Las operaciones admitidas en esta etapa son SELECT, INSERT y DELETE; la interfaz no ofrece UPDATE.

Después, ejecutar `sql/32-nutrition-meal-shortcuts-postcheck-e45.sql`. Es una consulta de solo lectura que muestra la tabla, RLS, columnas, políticas, grants e índices. Confirmar que RLS esté habilitado y que solo `authenticated` tenga SELECT/INSERT/DELETE. No se ha conectado este paquete a la instancia de producción del usuario; el poscheck debe ejecutarse allí para verificarla.

Las combinaciones guardadas son instantáneas: no cambian cuando se actualiza el alimento original. Para reflejar cambios de nutrientes, revisar la combinación y guardar una nueva con otro nombre o eliminar/recrear la existente. Los datos nutricionales desconocidos o incompletos siguen marcados como tales; el módulo no los sustituye por datos inventados.

## Archivos nuevos/modificados

- `index.html`: carga E45 después de E44.
- `css/126-nutrition-meal-shortcuts-e45.css`: presentación aislada y adaptable.
- `js/77-nutrition-meal-shortcuts-e45.js`: lógica aislada de la biblioteca.
- `sql/31-nutrition-meal-shortcuts-e45.sql`: migración idempotente.
- `sql/32-nutrition-meal-shortcuts-postcheck-e45.sql`: posverificación de solo lectura.
- `tests/nutrition-meal-shortcuts-e45.test.cjs`: contratos de migración, aislamiento y límites.
- `tests/e45_meal_shortcuts_browser_audit.py`: pruebas de flujo con Supabase simulado.
- `E45-VALIDACION.txt`: resultados de pruebas y verificaciones pendientes en producción.
- `E45-MANIFEST.sha256`: huellas SHA-256 de archivos relevantes de esta etapa.

No se modifican archivos de ejecución de Entrenamiento, Agenda o Calendario, ni se alteran los registros de comidas existentes. No se añade lógica de persistencia al flujo de guardado normal.

---

<!-- Archivo original: README-INSTALACION-E45.md -->

## README-INSTALACION-E45.md

# Instalación de E45 — Comidas habituales

## 1. Copia y preparación

1. Guardá una copia del repositorio y no reemplaces la versión publicada hasta probar una rama o sitio de prueba.
2. Extraé `AgendaFICH_Alimentacion_E45_patch.zip` sobre la raíz del repositorio, conservando las rutas.
3. Ejecutá `sql/31-nutrition-meal-shortcuts-e45.sql` en el SQL Editor de **tu proyecto real de Supabase**. Esta migración crea la tabla nueva de accesos habituales; no borra ni reescribe comidas existentes.
4. Ejecutá `sql/32-nutrition-meal-shortcuts-postcheck-e45.sql`. Verificá que `rls_enabled` sea `true`, que existan las tres políticas (`SELECT`, `INSERT`, `DELETE`) y que `anon`/`PUBLIC` no tengan privilegios. Si el resultado es diferente, no publiques todavía la nueva función.
5. Subí `index.html`, `css/126-nutrition-meal-shortcuts-e45.css` y `js/77-nutrition-meal-shortcuts-e45.js` al repositorio. Conservá todos los demás archivos.
6. Publicá en un entorno de prueba y recargá la app con conexión para evitar recursos antiguos en caché.

## 2. Prueba manual recomendada

1. Iniciá sesión con la cuenta de prueba A y abrí el editor de una comida.
2. Agregá al menos un alimento y ajustá su cantidad; abrí **Comidas habituales** y guardá la combinación con un nombre nuevo.
3. Cerrá la herramienta, abrila otra vez y confirmá que aparece la combinación guardada.
4. Cambiá el multiplicador a `2` y agregala a otra comida. Confirmá que los alimentos entran en el borrador con el doble de cantidad y no quedan marcados como consumidos.
5. Cerrá el editor sin guardar: no debe crearse una comida real. Luego repetí la prueba y guardá normalmente para verificar el flujo completo.
6. Volvé a abrir la biblioteca y probá la eliminación: primero debe pedir confirmación y solo después desaparecer de la lista.
7. Desde un segundo navegador/dispositivo con la misma cuenta, verificá que la biblioteca aparezca. Desde la cuenta B, verificá que no aparezcan las combinaciones de A.
8. Probá el diálogo en 320, 390 y 768 píxeles, incluyendo Escape, tabulación y botones táctiles.
9. Entrá en Entrenamiento y comprobá una navegación y el inicio/cancelación de una sesión como prueba de regresión.

## 3. Reversión

Restaurá el `index.html` anterior y eliminá los dos archivos nuevos de `css/` y `js/` para retirar la interfaz. La tabla guarda solo combinaciones habituales y no reemplaza datos de comidas. Si decidís eliminar también esos accesos, hacelo únicamente después de exportarlos o confirmar que ya no son necesarios; no borres la tabla por error desde el SQL Editor.

## Importante

El ZIP incluye una migración y pruebas con un cliente Supabase simulado. Esas pruebas no son una prueba real de políticas RLS ni de persistencia entre dispositivos. La verificación de producción requiere ejecutar el poscheck y las pruebas manuales en tu Supabase conectado.

---

<!-- Archivo original: README-ETAPA-E46.md -->

## README-ETAPA-E46.md

# E46 — Disponibilidad de recetas según la despensa

## Objetivo

Añadir al modal **Mis recetas** una comparación de solo lectura entre los ingredientes definidos en cada receta y las existencias activas de la despensa. La función prioriza coincidencias conservadoras para evitar afirmar que una receta está completa cuando no hay datos fiables.

## Comportamiento

- Añade el botón `Comprobar con mi despensa` junto al historial de preparaciones.
- Resume recetas disponibles, recetas con faltantes y recetas que necesitan revisar cantidades/unidades.
- Añade filtros por estado sin reemplazar los filtros existentes de búsqueda, instrucciones o variantes.
- Reconoce conversiones compatibles entre g/kg, ml/l y unidades compatibles.
- Excluye lotes archivados, vencidos, de otra preparación o con unidades/dimensiones incompatibles.
- Compara nombres normalizados de forma conservadora; no asume equivalencias por coincidencia parcial.
- Mantiene los ingredientes con cantidades o unidades desconocidas en el estado `Por revisar`.
- Comprueba el usuario actual después de las consultas y descarta los resultados si cambia la cuenta durante la operación.
- No modifica recetas, comidas, inventario, lista de compras ni registros de movimientos.

## Seguridad y limitaciones

E46 no agrega tablas ni migraciones SQL. Reutiliza los módulos existentes de recetas y despensa, que filtran los registros por usuario. La comprobación requiere que las recetas y la despensa ya estén instaladas y que la sesión sea válida. La comparación es orientativa de disponibilidad física; no certifica alergias, equivalencia nutricional ni aptitud alimentaria. Las coincidencias son exactas por nombre normalizado, y marca/preparación/unidad se tienen en cuenta de forma conservadora.

Las pruebas automatizadas utilizan proveedores simulados. No verifican las políticas RLS ni el rendimiento del Supabase real.

---

<!-- Archivo original: README-INSTALACION-E46.md -->

## README-INSTALACION-E46.md

# Instalación de E46 — Asistente de recetas y despensa

## Preparación

1. Hacé una copia de seguridad del proyecto E45 y probá la actualización en una rama o entorno separado.
2. Extraé `AgendaFICH_Alimentacion_E46_patch.zip` sobre la raíz del repositorio, conservando las carpetas.
3. Subí/reemplazá `index.html` y agregá los dos archivos nuevos:
   - `css/127-nutrition-pantry-recipe-assistant-e46.css`
   - `js/78-nutrition-pantry-recipe-assistant-e46.js`
4. Publicá y recargá sin caché los recursos locales.

## Supabase

E46 no requiere SQL nuevo. Reutiliza las tablas y módulos existentes:
- recetas: migraciones de recetas ya aplicadas (incluida la base `sql/07-nutrition-advanced.sql` y las ampliaciones usadas por tu instalación);
- despensa: `sql/23-nutrition-pantry.sql` y sus funciones posteriores deben estar instaladas.

Si la despensa no está instalada, el asistente muestra un error y no modifica datos.

## Prueba manual

1. Iniciá sesión en una cuenta de prueba con al menos una receta y algunos lotes activos en la despensa.
2. Abrí `Alimentación → Mis recetas` y elegí `Comprobar con mi despensa`.
3. Confirmá que aparecen los contadores de recetas disponibles, con faltantes y por revisar.
4. Verificá una receta con stock suficiente, otra con stock parcial y otra con unidad o cantidad incompleta.
5. Cambiá el filtro por disponibilidad y comprobá que no se eliminen ni alteren las recetas guardadas.
6. Confirmá que inventario, movimientos y lista de compras sigan iguales después del análisis.
7. Probá móvil y escritorio; luego hacé una verificación básica de Entrenamiento, Agenda y Calendario.

## Reversión

Restaurá el `index.html` anterior y eliminá `css/127-nutrition-pantry-recipe-assistant-e46.css` y `js/78-nutrition-pantry-recipe-assistant-e46.js`. No hay tabla nueva ni datos E46 que borrar.

---

<!-- Archivo original: README-ETAPA-E47.md -->

## README-ETAPA-E47.md

# AgendaFICH E47 — recetas para aprovechar ingredientes próximos a vencer

## Objetivo

Complementar el asistente de disponibilidad E46 con una vista orientativa que detecta recetas capaces de utilizar cantidades medibles de ingredientes cuyo vencimiento esté registrado para hoy o dentro de un plazo elegible.

## Qué incorpora

- Añade el panel **Aprovechar ingredientes por vencer** dentro de `Mis recetas → Comprobar con mi despensa`.
- Permite elegir un horizonte de hoy + 3, 7 o 14 días.
- Muestra en cada receta los ingredientes compatibles, la cantidad disponible que podría aprovecharse y la fecha de vencimiento del lote utilizado en la comparación.
- Incluye una lista consolidada plegable de lotes activos que vencen dentro del plazo, ordenada por fecha, con marca/preparación cuando están disponibles y aviso para cantidades/unidades dudosas.
- Agrega un filtro para mostrar únicamente las recetas con coincidencias de vencimiento.
- Funciona en conjunto con el filtro de disponibilidad de E46; cada filtro mantiene su propia condición.
- Usa las unidades y dimensiones conocidas de E46, conserva la distinción entre preparación cruda/cocida y respeta la marca cuando la receta la especifica.
- Excluye lotes archivados, vencidos o con fecha inválida. Las cantidades/unidades no utilizables o preparaciones incompatibles no se consideran coincidencias de receta; si el vencimiento está dentro del plazo, esos lotes pueden verse en la lista consolidada marcados para revisión.
- Comprueba que la cuenta no haya cambiado durante las consultas y limpia los resultados anteriores si hay un error.
- Deshabilita el botón y los selectores que afectan al cálculo durante una consulta para impedir que se mezclen resultados de distintos horizontes.

## Seguridad de datos y límites

E47 es **de solo lectura**. No consume ni reserva existencias, no crea movimientos, no actualiza recetas, no guarda comidas y no modifica la lista de compras. No requiere migraciones ni tablas SQL nuevas y no usa `localStorage`/`sessionStorage` para guardar resultados.

La comparación usa los vencimientos que ya están registrados. Un vencimiento próximo no indica por sí solo que un alimento sea seguro, ni una coincidencia garantiza que una receta pueda prepararse en condiciones reales. Siempre hay que revisar el estado del alimento, su envase y las indicaciones de conservación.

Las pruebas de esta etapa usan proveedores de datos simulados. No certifican la seguridad RLS de Supabase real, la sincronización real entre dispositivos ni el funcionamiento en todas las instalaciones del usuario.

## Archivos E47

- `index.html`: referencias cache-busted al módulo y estilos nuevos.
- `css/128-nutrition-expiry-recipe-helper-e47.css`: estilos limitados al panel E47 y a las marcas en tarjetas de receta.
- `js/79-nutrition-expiry-recipe-helper-e47.js`: análisis de solo lectura, estados de interfaz, filtros, validación de fechas y protección frente a cambios de cuenta.
- `tests/nutrition-expiry-recipe-helper-e47.test.cjs`: pruebas de fechas y cálculos.
- `tests/e47_expiry_recipe_browser_audit.py`: auditoría de navegador, filtros, cambio de cuenta y responsividad.
- `tests/artifacts/e47-expiry-recipes-mobile.png`: captura ilustrativa del panel en móvil.

No se modifican archivos de ejecución específicos de Entrenamiento, Agenda ni Calendario.

---

<!-- Archivo original: README-INSTALACION-E47.md -->

## README-INSTALACION-E47.md

# Instalación de AgendaFICH E47

## Actualizar desde E46

1. Guardá una copia de seguridad del proyecto y, de ser posible, probá primero en una rama o entorno de prueba.
2. Extraé `AgendaFICH_Alimentacion_E47_patch.zip` sobre la raíz del repositorio conservando la estructura de carpetas.
3. Asegurate de conservar la carga de E44, E45 y E46. E47 reutiliza `AgendaNutritionPantry` y `AgendaNutritionPantryRecipeAssistantE46`.
4. Publicá `index.html`, `css/128-nutrition-expiry-recipe-helper-e47.css` y `js/79-nutrition-expiry-recipe-helper-e47.js`.
5. Recargá la app sin caché. E47 utiliza `?v=e47` para evitar quedarse con una versión anterior del recurso.

## Supabase

**No hay una migración nueva para E47.** No ejecutes SQL adicional para instalar esta función. Se apoya en la despensa y el sistema de recetas que ya usa E46. Si alguno de esos módulos o sus tablas previas no está instalado, E47 no puede realizar la comparación.

## Prueba manual

1. Iniciá sesión con una cuenta de prueba que tenga recetas e ingredientes registrados en la despensa, incluyendo al menos una fecha de vencimiento.
2. Abrí `Alimentación → Mis recetas → Comprobar con mi despensa` y, debajo, `Aprovechar ingredientes por vencer`.
3. Ejecutá el análisis con 3 días; después probá 7 y 14 días. Verificá que el resumen y las recetas coincidan con las fechas de tu zona horaria de Argentina.
4. Abrí la lista plegable «Ver lotes con vencimiento en el plazo» y confirmá que esté ordenada por fecha, que excluya lotes archivados/vencidos y que muestre un aviso en cantidades/unidades que requieren revisión.
5. Probá ingredientes con gramos/kilogramos y mililitros/litros; revisá que no se mezclen preparación cruda y cocida ni se cuenten dos veces lotes para una misma receta.
6. Seleccioná `Solo recetas que aprovechan ingredientes por vencer` y combiná ese filtro con el filtro de disponibilidad E46.
7. Comprobá que los lotes archivados, vencidos, con fechas inválidas o cantidades desconocidas no se presenten como coincidencias válidas.
8. Verificá que el análisis no cambie el inventario, la lista de compras ni las comidas guardadas.
9. Probá los anchos de pantalla del móvil y escritorio y luego realizá una comprobación básica de Entrenamiento.

## Reversión

Restaurá el `index.html` anterior y eliminá `css/128-nutrition-expiry-recipe-helper-e47.css` y `js/79-nutrition-expiry-recipe-helper-e47.js`. E47 no crea datos en Supabase, por lo que no hay tabla E47 que eliminar.

---

<!-- Archivo original: README-ETAPA-E48.md -->

## README-ETAPA-E48.md

# AgendaFICH E48 — plan de cocina y lista consolidada de faltantes

## Objetivo

Facilitar la preparación de varias recetas en una misma tanda y evitar que la misma existencia de despensa se cuente como disponible para más de una receta. E48 arma una estimación consolidada de faltantes sin editar recetas, despensa ni compras.

## Qué incorpora

- Panel plegable **Plan de cocina · faltantes consolidados** dentro de `Alimentación → Mis recetas → Comprobar con mi despensa`.
- Carga las recetas guardadas y los registros activos de despensa mediante los módulos ya existentes.
- Búsqueda de recetas y selección múltiple, con contador, selección de resultados visibles y limpieza de selección.
- Al calcular, vuelve a consultar recetas y existencias para evitar generar el plan usando un inventario que quedó desactualizado.
- Consolida cantidades faltantes del mismo ingrediente cuando comparten nombre normalizado, marca, preparación y dimensión/unidad compatible.
- Asigna las existencias en memoria una sola vez entre todas las recetas seleccionadas; las necesidades con marca específica se consideran antes que las necesidades genéricas.
- Usa las conversiones de unidad de E46, por ejemplo kg→g y L→ml, y mantiene separadas las preparaciones incompatibles.
- No considera utilizables existencias archivadas, vencidas, de cantidad inválida, con unidad no convertible ni con fecha de vencimiento mal formada.
- Ingredientes sin cantidades o unidades fiables se muestran por separado para revisión y nunca se convierten en faltantes calculados falsamente.
- Indica qué recetas requieren cada ingrediente faltante.
- Permite copiar una lista de texto o descargar un CSV independiente.
- La lista exportada incluye una nota de que es una estimación y que no modifica la lista oficial de compras.
- Si cambia la cuenta mientras se consulta, no conserva ni presenta resultados de la cuenta anterior.
- Invalida el cálculo al ocultar el asistente o cuando se solicita actualizar la comparación principal de despensa, para no reutilizar una lista potencialmente obsoleta.
- Interfaz adaptable, controles de teclado/foco visibles, estados anunciados y estilos para reducción de movimiento y colores forzados.

## Archivos de ejecución añadidos

- `css/129-nutrition-kitchen-planner-e48.css`
- `js/80-nutrition-kitchen-planner-e48.js`

`index.html` añade las referencias versionadas `?v=e48`. La prueba de lógica está en `tests/nutrition-kitchen-planner-e48.test.cjs` y la auditoría de navegador en `tests/e48_kitchen_planner_browser_audit.py`.

## Seguridad y límites

E48 es de solo lectura. Llama a `AgendaNutritionData.loadRecipes()` y `AgendaNutritionPantry.getRows()` y reutiliza la agregación/conversión de `AgendaNutritionPantryRecipeAssistantE46`. No realiza escrituras, no crea movimientos, no consume ni reserva existencias, no modifica recetas/comidas ni la lista oficial de compras; no utiliza `localStorage` ni `sessionStorage` para guardar la selección o los resultados.

La asignación de stock del cálculo sucede solo sobre copias en memoria para impedir el doble conteo dentro del plan; no representa una reserva real. Las unidades personalizadas solo se comparan si son exactamente compatibles. Cuando hay información desconocida o incompatible se marca para revisión, no se asume un valor.

Las pruebas del navegador usan proveedores simulados. No certifican RLS, políticas, sincronización entre dispositivos ni permisos efectivos de la instancia real de Supabase. E48 no requiere SQL nuevo, pero necesita que las funciones de recetas y despensa existentes de E46 estén disponibles.

---

<!-- Archivo original: README-INSTALACION-E48.md -->

## README-INSTALACION-E48.md

# Instalación de AgendaFICH E48

## Actualizar desde E47

1. Hacé una copia de seguridad del repositorio y probá primero en una rama o copia de prueba.
2. Extraé `AgendaFICH_Alimentacion_E48_patch.zip` sobre la raíz del proyecto, conservando la estructura de carpetas.
3. Los **tres archivos de ejecución necesarios** para publicar la mejora son:
   - `index.html` (actualizado con las referencias de E48).
   - `css/129-nutrition-kitchen-planner-e48.css`.
   - `js/80-nutrition-kitchen-planner-e48.js`.
4. Subí esos archivos al repositorio y publicá. Los archivos de pruebas y documentación del parche son auxiliares; no son necesarios para que la app funcione en producción.
5. Recargá la app sin caché. El recurso usa `?v=e48` para evitar una hoja o un módulo anterior en caché.
6. Abrí `Alimentación → Mis recetas → Comprobar con mi despensa`, desplegá **Plan de cocina · faltantes consolidados**, pulsá **Actualizar recetas y despensa**, seleccioná las recetas y pulsá **Calcular lista de faltantes**.

## Supabase

**E48 no requiere migración SQL.** No ejecutes SQL adicional para instalar esta función. Reutiliza los módulos y tablas de recetas/despensa que ya usa E46.

## Prueba manual recomendada

1. Usá una cuenta de prueba con al menos dos recetas que compartan un ingrediente y una despensa conocida.
2. Elegí ambas recetas y calculá faltantes. Confirmá que cada lote disponible se utilice una sola vez en la estimación agregada.
3. Probá conversiones como 0,4 kg de harina frente a una necesidad en gramos y 0,1 l de leche frente a una necesidad en ml.
4. Comprueba que una marca especificada y una preparación cruda/cocida no se mezclen con stock incompatible.
5. Seleccioná una receta con cantidad desconocida y confirma que aparezca en «Datos por revisar», no como cantidad cero.
6. Copiá el texto o descargá el CSV y confirmá que compras e inventario oficial no hayan cambiado.
7. Probá la interfaz desde un teléfono y comprobá que Entrenamiento siga funcionando.

## Reversión

Restaurá el `index.html` anterior (E47) y eliminá `css/129-nutrition-kitchen-planner-e48.css` y `js/80-nutrition-kitchen-planner-e48.js`. No hay tabla, registro ni migración E48 que revertir.

---

<!-- Archivo original: README-ETAPA-E49.md -->

## README-ETAPA-E49.md

# AgendaFICH E49 — ajuste de porciones en el Plan de cocina

## Objetivo

Permitir que el cálculo consolidado de faltantes refleje cuántas porciones se quieren preparar de cada receta seleccionada, en lugar de asumir siempre las cantidades de la receta base.

## Qué incorpora

- Cada receta seleccionada en **Plan de cocina · faltantes consolidados** muestra un campo **Porciones a preparar**.
- El valor inicial usa `nutrition_recipes.servings`, que representa el rendimiento guardado de esa receta.
- Cambiar la cantidad de porciones invalida el resultado anterior; se debe recalcular antes de copiar o descargar la lista.
- El cálculo escala las cantidades de los ingredientes en memoria de forma proporcional al cociente `porciones objetivo / rendimiento original`.
- El resumen del plan enumera por receta el objetivo, el rendimiento base y el factor de escala aplicado.
- Los archivos de texto y CSV incluyen los objetivos de porciones para que la lista exportada conserve el contexto del cálculo.
- Las recetas sin rendimiento guardado muestran una advertencia y utilizan una base asumida de 1 porción; el resultado exportado señala esa suposición.
- Se aceptan valores de 0,1 a 1000 porciones y se rechazan factores de escala por encima de 100× o por debajo de 0,01× para evitar extrapolaciones extremas.
- Los ingredientes que ya estaban marcados como desconocidos permanecen desconocidos; no se inventan cantidades.
- La tarjeta se puede seleccionar tocando la casilla o el contenido de la tarjeta; el campo de porciones no activa/desactiva la selección accidentalmente.
- Continúa usando la despensa en modo de solo lectura y no descuenta existencias, guarda comidas ni modifica la lista oficial de compras.

## Archivos de ejecución

- `index.html` — incorpora la hoja E49 y actualiza el parámetro de caché del planificador.
- `js/80-nutrition-kitchen-planner-e48.js` — actualizado para escalar requisitos y mantener metadatos de porciones en memoria. Se conserva la ruta para minimizar el parche; su referencia usa `?v=e49`.
- `css/130-nutrition-kitchen-portions-e49.css` — estilos de los campos y del resumen de porciones, con ajustes móviles, foco visible y modo de alto contraste.

No se modificaron los módulos de Entrenamiento ni se agregaron tablas SQL.

## Seguridad y límites

El ajuste es un cálculo de preparación, no un cambio permanente en la receta. La receta guardada conserva su rendimiento y sus ingredientes originales. El resultado se invalida al cambiar el objetivo de porciones. La base asumida de 1 porción solo se usa cuando no existe un rendimiento válido guardado y se comunica explícitamente.

La validación automática usa proveedores simulados y no certifica las políticas efectivas ni la sincronización de una instancia real de Supabase.

---

<!-- Archivo original: README-INSTALACION-E49.md -->

## README-INSTALACION-E49.md

# Instalación de AgendaFICH E49

## Actualizar desde E48

1. Hacé una copia de seguridad del repositorio o trabajá en una rama de prueba.
2. Extraé `AgendaFICH_Alimentacion_E49_patch.zip` en la raíz del proyecto, conservando las carpetas.
3. Publicá/reemplazá estos tres archivos de ejecución:
   - `index.html`
   - `js/80-nutrition-kitchen-planner-e48.js` (versión actualizada; el HTML lo carga con `?v=e49`)
   - `css/130-nutrition-kitchen-portions-e49.css`
4. Subí los cambios a GitHub y recargá la aplicación sin caché.
5. Abrí `Alimentación → Mis recetas → Comprobar con mi despensa → Plan de cocina · faltantes consolidados`.
6. Actualizá recetas/despensa, seleccioná las recetas, ajustá las porciones y pulsá **Calcular lista de faltantes**. Los cambios de porciones invalidan cualquier cálculo previo.

## Supabase

**E49 no requiere una migración SQL nueva.** No ejecutes SQL para esta mejora. Se leen las recetas y la despensa mediante las funciones existentes.

## Comprobación manual recomendada

- Elegí una receta cuyo rendimiento original sea 4 y verificá 2 y 8 porciones.
- Confirma que las cantidades se reduzcan a la mitad o se dupliquen y que la receta guardada permanezca intacta.
- Revisa una receta antigua sin rendimiento: debe mostrar que se usa una base asumida de 1 porción.
- Intenta introducir una cantidad inválida o una escala superior a 100×: el plan anterior debe ocultarse y no debe permitirse copiar/exportar ese cálculo.
- Descargá el CSV y confirma que contiene los objetivos de porciones por receta.
- Confirma que el inventario y la lista oficial de compras no cambien y verifica Entrenamiento después de publicar.

## Reversión

Restaurá el `index.html` anterior de E48, que carga `js/80-nutrition-kitchen-planner-e48.js?v=e48`, y eliminá `css/130-nutrition-kitchen-portions-e49.css`. La copia actualizada de `js/80-nutrition-kitchen-planner-e48.js` se puede reemplazar por la versión E48 incluida en tu respaldo. No hay datos ni migraciones E49 que revertir.

---

<!-- Archivo original: README-ETAPA-E50.md -->

## README-ETAPA-E50.md

# AgendaFICH E50 — Auditoría de seguridad y persistencia en producción

## Alcance

E50 incluye `sql/33-nutrition-production-security-audit-e50.sql`, una consulta de metadatos de solo lectura para revisar la existencia de tablas de Alimentación, estado de RLS, presencia de `user_id`, definiciones de políticas, privilegios efectivos de `anon`/`authenticated`, ACL directas de `PUBLIC` y grants por tabla.

El CSV compartido anteriormente solo contenía índices de `nutrition_meal_shortcuts`; no mostraba las políticas RLS ni los privilegios efectivos y no permite cerrar la auditoría de seguridad de producción.

## Cómo ejecutarla

1. Abrí Supabase → SQL Editor.
2. Pegá y ejecutá `sql/33-nutrition-production-security-audit-e50.sql`.
3. Exportá el resultado completo como CSV y compartilo para revisar `MISSING_TABLE`, `FAIL_RLS_DISABLED`, `REVIEW_MISSING_USER_ID`, `REVIEW_OWNER_SCOPE_POLICY`, grants y cada detalle de políticas.

Los estados `REVIEW_*` piden lectura humana del detalle; no certifican seguridad ni necesariamente representan un error. Una consulta de metadatos no demuestra por sí sola el aislamiento práctico entre cuentas.

## Lo que queda para la instancia real

En staging, con dos cuentas de prueba, verificar lectura, edición y eliminación de filas propias y ajenas; requests manipuladas; guardado seguido de cierre/reapertura; reconexión; concurrencia y sincronización entre dos dispositivos. No usar ni compartir datos privados de producción para estas pruebas.

La consulta SQL33 no escribe ni altera ningún dato, tabla, policy o grant. No compartas claves `service_role`, tokens, correos o información personal.

---

<!-- Archivo original: README-ETAPA-E51.md -->

## README-ETAPA-E51.md

# AgendaFICH E51 — Plan de cocina conectado a la lista oficial de compras

E51 agrega una acción controlada para transferir faltantes del Plan de cocina a la lista oficial de compras. Recalcula las recetas seleccionadas y las existencias al generar la vista previa y otra vez antes de confirmar. Solo inserta ingredientes nuevos; no utiliza `upsert` ni actualiza, reactiva, archiva o elimina productos existentes en el modo de transferencia desde el Plan de cocina. Conserva productos manuales, comprados y archivados. Si cambia la cuenta, la lista, las recetas o la despensa durante la revisión, cancela la propuesta y solicita una vista previa nueva.

La consolidación normaliza cantidades de masa y volumen a g/ml antes de sumarlas, respeta cantidades desconocidas y rechaza datos que no caben en las restricciones de la tabla sin truncarlos silenciosamente. No requiere una migración SQL nueva. Reutiliza `nutrition_shopping_items` y depende de las migraciones previas `sql/17-nutrition-shopping-list.sql` y `sql/19-nutrition-weekly-plan.sql`.

## E50 — Auditoría de seguridad de producción

Incluye `sql/33-nutrition-production-security-audit-e50.sql`, una consulta estrictamente de solo lectura para inspeccionar tablas, estado de RLS, presencia de `user_id`, políticas, privilegios efectivos y grants. El CSV compartido anteriormente contenía índices de `nutrition_meal_shortcuts`, pero no políticas RLS ni privilegios efectivos; por eso la auditoría de producción sigue pendiente hasta ejecutar SQL33 en el proyecto Supabase real y revisar el resultado. Una auditoría de metadatos no sustituye pruebas prácticas con dos cuentas.

## Archivos runtime de E51

- `index.html`: referencias con versión de caché E51.
- `js/62-nutrition-week-planner-shopping.js`: vista previa y confirmación segura en lista oficial.
- `js/80-nutrition-kitchen-planner-e48.js`: apertura del puente desde Plan de cocina y firma de la propuesta.
- `css/131-nutrition-kitchen-shopping-handoff-e51.css`: estilos aislados del flujo nuevo.

Las funciones nuevas no modifican los módulos de ejecución específicos de Entrenamiento, Agenda o Calendario. No se debe considerar validada la producción hasta completar la auditoría SQL33 y las pruebas de aislamiento/persistencia en staging.

---

<!-- Archivo original: README-INSTALACION-E51.md -->

## README-INSTALACION-E51.md

# Instalación AgendaFICH E51 — Plan de cocina → lista oficial

## Alcance

E51 agrega un puente explícito entre el Plan de cocina (E48/E49) y la lista oficial de compras. La acción nueva vuelve a consultar las recetas y la despensa, abre la lista sincronizada por semana y prepara una vista previa. No se escribe nada al abrir ni al preparar la vista previa.

Tras confirmar, E51 vuelve a comprobar la cuenta activa, los faltantes calculados y el contenido actual de la lista. En modo Plan de cocina solo inserta productos nuevos; no usa `upsert` ni `update`, no archiva productos y no reactiva automáticamente productos archivados. Los productos manuales, ya comprados o ya existentes se preservan y se muestran en la revisión. Si cambian la lista, las recetas, la despensa o la cuenta mientras se revisa, se cancela la propuesta y se exige generar otra.

El cálculo consolida unidades de masa/volumen en unidades base (g/ml) antes de sumar, conserva las cantidades desconocidas como desconocidas y no trunca silenciosamente nombres o marcas que no caben en la tabla.

## Archivos del parche

- `index.html`
- `js/62-nutrition-week-planner-shopping.js`
- `js/80-nutrition-kitchen-planner-e48.js`
- `css/131-nutrition-kitchen-shopping-handoff-e51.css`
- `sql/33-nutrition-production-security-audit-e50.sql` (solo lectura, para la auditoría E50)
- Documentación y pruebas de E50/E51

## Pasos de instalación

1. Hacé una copia de seguridad de E49 y trabajá primero en una rama/copia de prueba.
2. Extraé `AgendaFICH_Alimentacion_E51_patch.zip` en la raíz del repositorio, conservando las carpetas.
3. Subí `index.html`, `js/62-nutrition-week-planner-shopping.js`, `js/80-nutrition-kitchen-planner-e48.js` y el nuevo CSS `css/131-nutrition-kitchen-shopping-handoff-e51.css`.
4. Publicá el sitio y hacé una recarga sin caché.
5. En Alimentación → Mis recetas → Comprobar con mi despensa → Plan de cocina, seleccioná recetas, calculá faltantes y elegí «Revisar en lista oficial de compras».
6. Confirmá en la lista que la vista previa no escribe. Probá cancelar, cambiar un dato durante la revisión y confirmar una propuesta nueva. Revisá especialmente productos manuales, comprados y archivados.

**No hay una migración de datos nueva para E51.** El puente utiliza `nutrition_shopping_items`, por lo que el proyecto debe tener aplicadas las migraciones previas `sql/17-nutrition-shopping-list.sql` y `sql/19-nutrition-weekly-plan.sql` (esta última añade `quantity_known`). No vuelvas a ejecutar esas migraciones únicamente por instalar E51.

## Auditoría E50 de Supabase real

El CSV compartido anteriormente solo mostró índices de `nutrition_meal_shortcuts`; no contenía las políticas RLS ni los privilegios efectivos. La parte de seguridad de producción queda abierta hasta revisar esos datos.

1. En Supabase → SQL Editor ejecutá `sql/33-nutrition-production-security-audit-e50.sql`.
2. Exportá el resultado completo como CSV y compartilo para revisar las tablas, políticas, RLS, grants y roles.
3. Los estados `REVIEW_*` son señales para inspeccionar los detalles, no una certificación automática ni necesariamente un fallo.
4. En un proyecto de prueba, verificá además el aislamiento práctico de dos cuentas: leer, editar y borrar filas propias y ajenas, guardar, volver a abrir desde otro dispositivo y probar reconexión.

La consulta SQL33 es estrictamente de solo lectura: no modifica tablas, políticas, permisos ni datos. No compartas claves `service_role`, tokens, correos ni filas personales reales.

## Reversión

Si aparece un problema, restaurá las copias E49 de `index.html`, `js/62-nutrition-week-planner-shopping.js` y `js/80-nutrition-kitchen-planner-e48.js`, y eliminá `css/131-nutrition-kitchen-shopping-handoff-e51.css`. SQL33 no modifica la base de datos, por lo que no requiere una reversión SQL.

## Validación

- Node: `node --test tests/*.test.cjs`
- Navegador: `python tests/e51_kitchen_shopping_handoff_browser_audit.py`

Las pruebas utilizan datos/proveedores simulados. No certifican por sí solas las políticas ni la persistencia de la instancia de Supabase real.

---

<!-- Archivo original: README-ETAPA-E52.md -->

## README-ETAPA-E52.md

# AgendaFICH — Etapa E50/E52

## Hallazgo real de Supabase

El CSV de SQL33 compartido en la conversación contenía 200 filas: 14 `TABLE_AUDIT`, 44 `POLICY_DETAIL` y 142 `ROLE_GRANT`.

- Las 14 tablas esperadas estaban presentes.
- RLS aparecía habilitado en las 14.
- Las 13 tablas privadas tenían `user_id`.
- Los permisos efectivos de `anon` para SELECT/INSERT/UPDATE/DELETE aparecían como `false` en las tablas revisadas.
- No había filas directas de `PUBLIC` o `anon` en `ROLE_GRANT`.
- Todas las filas `TABLE_AUDIT` mostraban `REVIEW_POLICY_DETAILS`; es una advertencia conservadora para revisar las políticas, no un veredicto automático de vulnerabilidad.
- `nutrition_meal_shortcuts` concedía a `authenticated` los privilegios directos `REFERENCES`, `TRIGGER` y `TRUNCATE`, innecesarios para el módulo E45, que solo usa SELECT, INSERT y DELETE.

SQL34 revoca privilegios directos en esa tabla y vuelve a conceder únicamente SELECT, INSERT y DELETE a `authenticated`. Aún debe ejecutarse y comprobarse en la instancia Supabase real; no se ejecutó desde este entorno.

## Interpretación de políticas

Las etiquetas `REVIEW_POLICY_DETAILS`, `REVIEW_OWNER_FILTER` y `REVIEW_POLICY_SCOPE` son heurísticas, no una afirmación automática de vulnerabilidad. El CSV incluía la lectura de `food_catalog` limitada a activos y políticas restrictivas que exigían `auth.uid() = user_id`, o comprobaban que una comida padre perteneciera a la misma cuenta. Deben interpretarse junto con las políticas permisivas aplicables y confirmarse con sesiones reales de dos usuarios.

## Cambios E52

- SQL33 corregido: la consulta ACL usa `r.relacl` / `r.relowner`, expuestos por el CTE `relations`; sigue siendo de solo lectura.
- SQL34: privilegio mínimo en `nutrition_meal_shortcuts`.
- SQL35: RPC transaccional e idempotente para registrar una preparación y descontar lotes compatibles; movimientos enlazados con historial.
- SQL36: postcheck de grants, ejecución de la RPC, search_path, FK, índice y alias de unidad.
- Frontend: vista previa, ajuste de porciones, confirmación explícita, validación de sesión, clave idempotente y recuperación tras respuesta ambigua/recarga en la misma pestaña.
- `sessionStorage` se utiliza solo para el payload temporal y la clave; los datos de la preparación, inventario y movimientos los confirma PostgreSQL.

## Qué no se certificó

No se ejecutaron SQL34/SQL35 en la base del usuario desde este entorno. Las pruebas de navegador simulan Supabase y no certifican la seguridad de producción, aislamiento real entre cuentas ni la ejecución de la función PL/pgSQL. Para cerrar la auditoría hay que respaldar, ejecutar SQL34, luego SQL35 y SQL36 en staging/producción cuidadosamente, revisar ambos estados `PASS` y hacer pruebas prácticas con dos cuentas.

---

<!-- Archivo original: README-INSTALACION-E52.md -->

## README-INSTALACION-E52.md

# AgendaFICH E52 — instalación, validación y reversión

## Alcance

E52 continúa desde E51. Añade el flujo **Preparar y descontar despensa** a las tarjetas de recetas de Alimentación. Una RPC de PostgreSQL registra la instantánea de preparación, descuenta únicamente lotes compatibles y crea los movimientos auditables en una sola transacción. La clave de operación vuelve idempotentes los reintentos.

La entrega también corrige el SQL33 de auditoría que usaba el alias `c` fuera de alcance y corrige los privilegios adicionales observados en `nutrition_meal_shortcuts`.

**No se modificaron módulos de ejecución específicos de Entrenamiento.**

## Antes de instalar

1. Hacé una copia recuperable de la base de datos y una copia del repositorio.
2. Preferí un proyecto Supabase de staging para la primera ejecución.
3. Confirmá que existan las migraciones que crean `nutrition_meal_shortcuts` (SQL31), despensa (SQL23), recetas avanzadas e historial de preparación (SQL25).
4. No compartas claves, JWT, cookies, tokens ni secretos.

## Orden recomendado en Supabase SQL Editor

### 1. (Opcional) Volver a ejecutar la auditoría corregida

`sql/33-nutrition-production-security-audit-e50.sql` es de solo lectura. El error de alias se corrigió: ahora `relations` expone `relacl`/`relowner` y la siguiente consulta usa `r.relacl`/`r.relowner`.

### 2. Corregir privilegios de comidas habituales

Ejecutá `sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql` después de confirmar una copia recuperable.

Esta migración **sí modifica privilegios** de la tabla `nutrition_meal_shortcuts`, no sus filas ni políticas RLS. Revoca los privilegios directos de `authenticated`, `PUBLIC` y `anon`, y vuelve a conceder a `authenticated` solo `SELECT`, `INSERT` y `DELETE`, que son las operaciones que usa el módulo E45.

El postcheck de SQL34 debe mostrar:
- `auth_select`, `auth_insert`, `auth_delete`: `true`.
- `auth_update`, `auth_truncate`, `auth_references`, `auth_trigger`: `false`.

Si no coincide, detenete y revisá grants heredados o membresías antes de seguir.

### 3. Instalar la operación transaccional de preparación

Ejecutá `sql/35-nutrition-recipe-preparation-pantry-e52.sql`.

La migración agrega una columna nullable para enlazar movimientos al registro de preparación, una FK, un índice y la RPC `nutrition_prepare_recipe_and_consume_pantry_e52`. La migración no descuenta inventario por sí sola; el descuento sucede solo después de que la persona elige explícitamente **Preparar y descontar despensa** y confirma que la receta fue preparada.

La RPC valida cuenta, receta, cantidades, fecha y notas; vuelve a leer los datos en el servidor; excluye lotes archivados/vencidos e ingredientes incompatibles; bloquea filas de inventario; guarda un historial y movimientos auditables con el nuevo stock en la misma transacción. Si falla un paso, la transacción revierte el conjunto. Una clave única por usuario hace idempotente el reintento.

### 4. Ejecutar el postcheck

Ejecutá `sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql` (solo lectura).

Resultados esperados:
- `MEAL_SHORTCUT_GRANTS`: `PASS`.
- `E52_PREPARATION_RPC`: `PASS`.

Si aparece `REVIEW_*`, `FAIL_*` o `MISSING_*`, no habilites el flujo de preparación para uso normal hasta investigar el resultado.

### 5. Publicar frontend

Tras validar la base, aplicá los archivos del parche:
- `index.html`
- `css/132-nutrition-recipe-preparation-pantry-e52.css`
- `js/81-nutrition-recipe-preparation-pantry-e52.js`

Subí respetando los directorios y recargá sin caché. Si frontend se publica antes que la RPC, el botón puede mostrar un error de migración, pero no debe mostrar éxito ni afirmar que descontó stock sin confirmación válida del servidor.

## Protección contra respuestas ambiguas

Antes de enviar la RPC, el navegador conserva una clave idempotente y el payload pendiente en `sessionStorage`, bajo una clave separada por cuenta y receta. Si se pierde la respuesta, los campos quedan bloqueados. Al reabrir la receta tras recargar la misma pestaña, se consulta el historial por la misma clave: si el servidor ya había confirmado la operación, se limpia la clave sin descontar otra vez; si no existe historial, se puede reintentar exactamente la misma operación.

`sessionStorage` es temporal a la sesión de la pestaña. No cierres la pestaña ni borres los datos del sitio mientras una operación siga sin resolverse. Ante una respuesta ambigua, reabrí la receta en esa misma pestaña y comprobá el historial antes de iniciar otra preparación.

## Pruebas manuales antes de producción

1. Con una cuenta de prueba, abrí una receta con cantidades conocidas y lotes vigentes.
2. Confirma que abrir el panel y ajustar porciones no modifica la despensa.
3. Cancelá con el botón, X o Escape; no debe haber historial ni movimientos nuevos.
4. Confirmá una preparación de prueba; verifica instantánea y movimientos asociados.
5. En staging, simula una respuesta perdida después del commit y reabrí tras recargar: debe encontrar la preparación existente y no descontar de nuevo.
6. Simula una pérdida antes del commit y reabrí tras recargar: debe reutilizar la misma clave y registrar como máximo una preparación.
7. Verifica lotes vencidos, archivados, marca/preparación/unidad incompatibles y que el stock no llegue a negativo.
8. Prueba con dos cuentas; una no debe ver ni modificar recetas, lotes o movimientos de la otra.
9. Confirma que el módulo E45 de comidas habituales siga guardando y borrando elementos con los privilegios mínimos.

Usá staging y una copia recuperable para las pruebas de fallo; no las provoques en producción con datos reales.

## Reversión

- Frontend: restaurá `index.html` y quitá los dos recursos E52 para volver al frontend E51.
- SQL34: no restaures automáticamente los privilegios excesivos de `TRUNCATE`, `REFERENCES` y `TRIGGER`. Si aparece una necesidad funcional real, concede solo el permiso específico después de verificarlo.
- SQL35: no ejecutes `DROP FUNCTION` ni elimines la columna/FK automáticamente después de que existan movimientos. Primero revierte el frontend y conserva el vínculo histórico. Planeá cualquier limpieza de base por separado y después de inspeccionar `source_recipe_preparation_id`.

## Límites de validación

La suite automatizada y la auditoría de navegador usan un proveedor Supabase simulado, así que demuestran el contrato del cliente y sus comportamientos bajo prueba; no certifican el SQL en tu instancia real. La auditoría de producción se cierra solo después de ejecutar SQL34, SQL35 y SQL36 en el proyecto correcto y completar pruebas reales con dos cuentas.

---

<!-- Archivo original: README-ETAPA-E53.md -->

## README-ETAPA-E53.md

# AgendaFICH E53 — Revisión de calidad de recetas

E53 añade una revisión no intrusiva al editor de recetas. Muestra una estimación por porción, distingue nutrientes desconocidos y valida que el conjunto de cantidades pueda calcularse antes de guardar. Los errores estructurales bloquean el guardado; los avisos que pueden ser intencionales piden confirmación.

Sin cambios de SQL; sin cambios en módulos de Entrenamiento. Ver `README-INSTALACION-E53.md` para instalar, probar y revertir.

---

<!-- Archivo original: README-INSTALACION-E53.md -->

## README-INSTALACION-E53.md

# AgendaFICH E53 — revisión de calidad del editor de recetas

## Alcance

E53 agrega al editor de recetas una revisión previa de calidad con estimación nutricional por porción y comprobaciones de datos. El objetivo es detectar problemas antes de guardar, sin reemplazar el cálculo existente ni convertir advertencias nutricionales en afirmaciones de certeza.

**No modifica tablas, políticas ni permisos de Supabase y no requiere SQL nuevo.** No se modificó ningún módulo específico de Entrenamiento.

## Archivos que instala el parche

1. `index.html` — agrega las referencias a los recursos E53.
2. `js/58-nutrition-advanced.js` — publica una interfaz temporal de solo lectura para que el complemento E53 pueda inspeccionar el borrador abierto. El puente desaparece al cerrar o guardar el editor.
3. `css/133-nutrition-recipe-quality-e53.css` — estilos delimitados al modal de recetas.
4. `js/82-nutrition-recipe-quality-e53.js` — lógica de revisión y guardado seguro.

El parche también incluye pruebas de lógica y navegador, una captura de muestra y este documento.

## Cómo instalar

1. Guardá una copia del proyecto E52 y, si ya hiciste cambios locales, respaldá también `index.html` y `js/58-nutrition-advanced.js` por separado.
2. Extraé `AgendaFICH_Alimentacion_E53_patch.zip` sobre una copia del repositorio, conservando la estructura de carpetas.
3. Publicá `index.html`, `js/58-nutrition-advanced.js`, `js/82-nutrition-recipe-quality-e53.js` y `css/133-nutrition-recipe-quality-e53.css`.
4. Subí los cambios a GitHub y recargá la app sin caché.
5. Abrí **Alimentación → Mis recetas → Crear/Editar receta** y verificá el panel «Revisión de calidad».

No es necesario ejecutar SQL34, SQL35 ni SQL36 otra vez para instalar E53. Esas migraciones pertenecen a E50/E52; conservá la base que ya validaste.

## Qué hace la revisión

- Muestra el peso estimado por porción y los nutrientes por porción a medida que cambian los datos.
- Conserva como «Datos incompletos» los nutrientes desconocidos, aunque la columna técnica usada por la base tenga un cero.
- Bloquea el guardado si hay datos estructuralmente inválidos o no se puede realizar una conversión de masa fiable.
- Advierte sobre instrucciones ausentes, preparación sin especificar, ingredientes posiblemente repetidos y diferencias grandes entre el peso sumado y el peso final indicado.
- Los avisos no críticos piden confirmación. Si se cancela, el borrador permanece abierto y no se guarda.
- Las advertencias son orientativas: dos filas del mismo ingrediente pueden ser intencionales, y el peso cambia con evaporación o absorción de agua.

## Comprobaciones recomendadas después de publicar

1. Abrí una receta con datos completos y confirma que los valores por porción cambian al modificar el rendimiento.
2. Abrí un alimento con nutrientes incompletos y confirma que no se muestren como cero real.
3. Intentá guardar una receta sin ingredientes; el guardado debe bloquearse y el borrador permanecer abierto.
4. Intentá guardar una receta sin instrucciones; el sistema debe pedir confirmación, permitir cancelar y conservar el borrador.
5. Probá unidades sin equivalencia a gramos y confirma que no se guarde un cálculo nutricional inventado.
6. Cerrá el editor con cambios no guardados y verifica que la protección E25 siga funcionando.
7. Revisá el editor en un teléfono y en escritorio. Entrenamiento no debe verse afectado.

## Reversión

Si necesitás volver a E52, restaurá las copias anteriores de `index.html` y `js/58-nutrition-advanced.js`, y quitá `js/82-nutrition-recipe-quality-e53.js` y `css/133-nutrition-recipe-quality-e53.css`. No hace falta revertir datos ni SQL, porque E53 no modifica la base.

## Límites

La revisión de E53 corre en el navegador y utiliza la lógica de cálculo existente. Las pruebas del repositorio y de navegador pasaron en datos controlados, pero no prueban cada alimento real ni sustituyen revisar sus etiquetas, porciones y preparación. La auditoría RLS de producción sigue dependiendo de las comprobaciones reales que ya ejecutaste en E50/E52; E53 no las cambia.

---

<!-- Archivo original: README-ETAPA-E54.md -->

## README-ETAPA-E54.md

# AgendaFICH E54 — Calidad del catálogo y prevención de duplicados

## Propósito

E54 mejora el alta y la búsqueda de alimentos propios para reducir duplicados accidentales y dejar más clara la procedencia/calidad de la información nutricional.

## Cambios

- Nueva lógica en `js/83-nutrition-food-quality-e54.js` para normalizar nombres, puntuar similitud y revisar posibles coincidencias.
- Nueva hoja de estilos `css/134-nutrition-food-quality-e54.css` para el panel de revisión y etiquetas de calidad, con adaptación móvil y temas.
- Integración de la revisión en el formulario existente de `js/58-nutrition-advanced.js` antes de guardar un alimento propio.
- Etiquetas de procedencia/calidad en el autocompletado de `js/50-nutrition-food-autocomplete.js`.
- Se distingue entre verificado por el usuario, fuente con datos aún sin revisar, carga manual sin revisar, origen anterior no verificado y datos incompletos.
- Las coincidencias no se fusionan automáticamente. Se diferencian marcas, estado de preparación y unidades; las diferencias nutricionales se muestran como contexto, sin alterar los datos.
- Si no se puede verificar el catálogo, el guardado no continúa silenciosamente: se muestra un estado explícito y se requiere una decisión consciente.
- Si el usuario confirma que va a crear un registro separado pese a una coincidencia, se utiliza una identidad independiente para evitar una sobrescritura accidental por la clave externa/fingerprint normalizada.

## Alcance y límites

- E54 no crea ni modifica tablas SQL y no necesita una migración.
- El módulo E54 no escribe directamente en Supabase. Lee mediante las APIs existentes; el guardado continúa por el flujo existente solo tras superar/confirmar la revisión.
- La detección de similitud ofrece candidatos para revisión; no determina que dos productos sean idénticos y no elimina registros.
- No se cambian los módulos específicos de Entrenamiento.
- Las pruebas automatizadas usan datos controlados/mocks y no equivalen a una certificación de producción.

---

<!-- Archivo original: README-INSTALACION-E54.md -->

## README-INSTALACION-E54.md

# Instalación de E54

## Antes de empezar

1. Hacé una copia de seguridad del proyecto E53 y trabajá primero sobre una rama/copia de prueba.
2. Extraé el parche E54 sobre la raíz del repositorio conservando las rutas.
3. Subí los archivos indicados abajo a GitHub.

## Archivos que hay que agregar o reemplazar

- `index.html` (actualizado con las referencias E54 y cache-busting actualizado)
- `js/50-nutrition-food-autocomplete.js` (etiquetas de calidad en resultados)
- `js/58-nutrition-advanced.js` (verificación antes de guardar alimentos propios)
- `js/83-nutrition-food-quality-e54.js` (nuevo)
- `css/134-nutrition-food-quality-e54.css` (nuevo)

Las carpetas `js/` y `css/` deben quedar al mismo nivel y con los mismos nombres que en el proyecto original.

## Pruebas manuales sugeridas

1. Abrí Alimentación y el formulario de creación de un alimento personalizado.
2. Intentá crear un alimento con mismo nombre y marca que uno ya guardado. Debe mostrar coincidencias y no guardar hasta que elijas una opción.
3. Elegí **Usar alimento existente** y comprobá que te lleva al alimento coincidente sin crear otro registro.
4. Probá **Seguir editando** y comprobá que el formulario queda disponible sin guardar.
5. Probá **Crear igualmente como alimento separado** solo si realmente son alimentos distintos; la app debe conservar una identidad separada y no sobrescribir la coincidencia.
6. Desconectá la red o simulá un error de búsqueda en un entorno de prueba: el formulario debe informar que no pudo verificar y pedir confirmación explícita antes de guardar.
7. En la búsqueda de alimentos, comprobá que se distingan los registros verificados, no revisados y con datos incompletos.
8. Probá al menos una pantalla de 320–390 px y el tema claro/oscuro.
9. Comprobá de manera básica que Entrenamiento siga navegando y funcionando.

## Base de datos

E54 no requiere SQL nuevo. Los estados de SQL34 y SQL36 que informó el usuario no cambian por esta entrega. Las pruebas de E54 no acceden a la base de producción.

## Reversión

Si detectás un problema, restaurá las copias anteriores de `index.html`, `js/50-nutrition-food-autocomplete.js` y `js/58-nutrition-advanced.js`, y quitá `js/83-nutrition-food-quality-e54.js` y `css/134-nutrition-food-quality-e54.css`. E54 no crea datos/tablas nuevos que haya que revertir.

---

<!-- Archivo original: README-ETAPA-E55.md -->

## README-ETAPA-E55.md

# AgendaFICH E55 — Mesa de revisión del catálogo nutricional

## Objetivo

Convertir el apartado existente **Calidad, historial y exportación → Mis alimentos** en una cola de revisión práctica, sin crear una segunda pantalla paralela ni cambiar los registros guardados al filtrar.

## Qué incluye

- Búsqueda por nombre, marca, procedencia, URL, identificador y textos de las alertas automáticas.
- Filtros para todos los alimentos, requieren atención, incompletos, sin verificar, verificados y con alertas.
- Orden por prioridad de revisión, nombre o modificación más reciente.
- Indicador de cuántos resultados se muestran; la auditoría y los CSV siguen utilizando la colección completa, sin aplicar los filtros de presentación.
- Acceso directo al editor del alimento propio seleccionado.
- Lectura individual de `user_foods` por `id` **y** `user_id`, con comprobación de cuenta antes y después de la solicitud. Esto evita depender del límite de 300 elementos del listado general cuando la biblioteca contiene más registros.
- Confirmación de que el registro retornado corresponde al ID solicitado y manejo seguro de cambio de cuenta, error o registro eliminado.
- Estilos aislados del informe de calidad, con adaptación móvil, foco visible, alto contraste y reducción de movimiento.

## Alcance y seguridad

E55 no crea tablas ni requiere una migración SQL. No modifica recetas, alimentos, compras, despensa ni registros históricos por el mero hecho de usar los filtros. La acción de edición usa el editor existente y obtiene de nuevo el alimento de la cuenta activa. No se alteraron los módulos específicos de Entrenamiento.

Las pruebas utilizan datos controlados; no sustituyen una prueba de producción ni una comprobación real de RLS.

---

<!-- Archivo original: README-INSTALACION-E55.md -->

## README-INSTALACION-E55.md

# Instalación de E55

## Antes de empezar

1. Hacé una copia de seguridad de E54 y trabajá primero sobre una rama o copia de prueba.
2. Extraé `AgendaFICH_Alimentacion_E55_patch.zip` sobre la raíz del repositorio, conservando las carpetas.
3. Subí a GitHub los archivos de ejecución indicados abajo.

## Archivos que hay que agregar o reemplazar

- `index.html` — referencia al CSS E55 y actualización de la clave de caché de `js/65`.
- `js/49-nutrition-persistence.js` — nueva función de lectura individual `loadUserFoodById`, filtrada por ID y cuenta activa.
- `js/65-nutrition-quality-report.js` — búsqueda, filtros, orden y acceso directo al editor desde el informe.
- `css/135-nutrition-quality-workbench-e55.css` — estilos aislados de la mesa de revisión.

Los archivos de `tests/` y la documentación incluidos en el parche son para validar y mantener el cambio; no son necesarios para que el sitio funcione, pero conviene conservarlos en el repositorio.

## Prueba manual recomendada

1. Abrí **Alimentación → Calidad, historial y exportación → Mis alimentos**.
2. Buscá por nombre, marca o procedencia y probá los distintos filtros y órdenes.
3. Comprobá que el resumen indique cuántas coincidencias se ven y que la exportación siga incluyendo todos los alimentos, incluso cuando hay filtros.
4. Elegí un alimento propio y pulsá **Editar alimento**. Debe abrirse el editor estándar con el registro correcto.
5. Probá un registro de prueba que no exista y una interrupción de conexión; el informe debe mostrar un error y no abrir un editor con datos viejos.
6. En un entorno de prueba, iniciá la carga y cambiá de cuenta mientras la solicitud está pendiente. El editor no debe abrir con la cuenta anterior.
7. Probá en teléfono, tema claro/oscuro y con teclado.
8. Comprobá de forma básica que Entrenamiento siga navegando y funcionando.

## Base de datos

E55 no necesita SQL ni modifica tablas, RLS o permisos. La consulta individual de un alimento propio reutiliza la tabla `user_foods` y filtra por el usuario activo.

## Reversión

Restaurá las copias E54 de `index.html`, `js/49-nutrition-persistence.js` y `js/65-nutrition-quality-report.js`, y eliminá `css/135-nutrition-quality-workbench-e55.css`. No hay datos ni migraciones E55 que revertir.

---

<!-- Archivo original: README-ETAPA-E56.md -->

## README-ETAPA-E56.md

# AgendaFICH E56 — Revisión explícita y segura de datos nutricionales

## Objetivo

Hacer que la acción **«Confirmé la etiqueta»** en *Calidad, historial y exportación → Mis alimentos* sea más informada y resistente a cambios concurrentes. La revisión ahora muestra los datos que se van a confirmar, expone las advertencias y requiere consentimiento explícito antes de registrar la verificación personal.

## Qué cambia

- Diálogo accesible con nombre, marca, procedencia, URL de origen y cinco valores por 100 g.
- Si hay advertencias automáticas (por ejemplo, una diferencia importante entre energía y macronutrientes o procedencia insuficiente), aparecen antes de confirmar y la persona debe reconocerlas.
- No permite confirmar si faltan nutrientes declarados, falta cualquier valor numérico de la ficha, hay valores no numéricos/negativos, no hay ID o falta `updated_at`.
- El cliente envía una instantánea de los valores y metadatos visibles.
- `markUserFoodVerified` vuelve a leer la fila filtrando por `id` y `user_id`, compara la instantánea actual contra la revisada y actualiza usando `id`, `user_id` y `updated_at` como condición de concurrencia.
- Si el alimento cambió, la operación se cancela y pide recargar; no marca como revisados valores que la persona no vio.
- El registro conserva valores nutricionales y procedencia: E56 solo actualiza `nutrition_quality_status` y `nutrition_verified_at` tras la confirmación.
- El resumen indica que la verificación es una confirmación personal, no una certificación independiente del producto.
- Diálogo adaptable, teclado/foco, alto contraste y reducción de movimiento.

## Alcance y riesgos

- No agrega tablas ni necesita una migración SQL.
- No cambia valores nutricionales, recetas, historial, compras ni despensa.
- La validación es deliberadamente conservadora: antes de marcar la ficha como verificada deben estar presentes los cinco campos numéricos de nutrición por 100 g y ninguno puede ser negativo. Si la etiqueta realmente no informa un nutriente, completá primero su representación como dato incompleto según las reglas existentes; no inventes un cero.
- Una advertencia orientativa no demuestra que el producto esté mal. El usuario debe comparar con la etiqueta o una fuente fiable.
- Las pruebas automáticas usan proveedores y datos simulados; no sustituyen una prueba de producción en Supabase.

## Archivos de ejecución

- Modificados: `js/49-nutrition-persistence.js`, `js/65-nutrition-quality-report.js`, `index.html` (versiones de caché y referencia CSS).
- Nuevo: `css/136-nutrition-verification-review-e56.css`.
- Pruebas: `tests/nutrition-verification-review-e56.test.cjs`, `tests/e56_nutrition_verification_browser_audit.py` y ajustes de expectativas de caché en pruebas antiguas.

## Validación prevista

- Suite Node completa: 289/289.
- Sintaxis JavaScript: 84/84.
- Auditoría de navegador E56: 13/13.
- Regresiones de navegador seleccionadas E20, E25, E44–E49 y E51–E55 aprobadas; consultar `E56-VALIDACION.txt` para los resultados enumerados.

---

<!-- Archivo original: README-INSTALACION-E56.md -->

## README-INSTALACION-E56.md

# Instalación de AgendaFICH E56

## Recomendación

Probá primero en una copia del repositorio E55. Guardá un respaldo de `index.html`, `js/49-nutrition-persistence.js` y `js/65-nutrition-quality-report.js` antes de reemplazarlos.

## Archivos de ejecución

Extraé `AgendaFICH_Alimentacion_E56_patch.zip` en la raíz de la app, conservando las rutas, o copiá estos archivos manualmente:

- `index.html`
- `js/49-nutrition-persistence.js`
- `js/65-nutrition-quality-report.js`
- `css/136-nutrition-verification-review-e56.css` (nuevo)

El parche también contiene las pruebas E56, algunos test files existentes actualizados para el nuevo cache-busting, un informe y una captura. Esos archivos de QA no se necesitan para ejecutar la app, pero se incluyen para reproducir las comprobaciones.

## No requiere SQL nuevo

E56 reutiliza `user_foods` y las columnas de procedencia/calidad existentes. No ejecutes migraciones nuevas para instalar esta etapa. La verificación ya había sido habilitada por las migraciones anteriores de procedencia/calidad.

## Comprobación manual

1. Entrá en Alimentación → Calidad, historial y exportación → Mis alimentos.
2. Para una ficha con cinco valores numéricos completos y no negativos, pulsá **Revisar y confirmar etiqueta**.
3. Comprobá nombre, marca, fuente y valores por 100 g.
4. Si aparece una advertencia, leela; el botón final permanece bloqueado hasta marcar la confirmación explícita.
5. Probá **Volver sin guardar** y verificá que no se modifique la ficha.
6. En otra pestaña, editá un alimento después de abrir el diálogo original e intentá confirmar la instantánea vieja. La app debe rechazar la revisión y pedir recargar.
7. Confirmá una ficha revisada de prueba y comprobá que cambien solo el estado de calidad y la fecha de revisión, no sus valores nutricionales.
8. Repetí una comprobación básica de Entrenamiento; los módulos específicos de esa sección no forman parte de E56.

## Reversión

Si aparece un problema, restaurá los tres archivos anteriores (`index.html`, `js/49-nutrition-persistence.js`, `js/65-nutrition-quality-report.js`) y eliminá `css/136-nutrition-verification-review-e56.css`. No se requiere SQL de reversión porque E56 no cambia el esquema.

---

<!-- Archivo original: README-ETAPA-E57.md -->

## README-ETAPA-E57.md

# E57 — Transcripción guiada y comparación de etiqueta nutricional

## Objetivo

Permitir corregir valores nutricionales propios directamente desde el informe de calidad, sin obligar a cerrar el informe y editar la ficha en otra pantalla. La herramienta muestra una comparación antes/después, normaliza valores por porción a la base de 100 g y conserva la distinción entre cero y dato desconocido.

## Funcionalidades

- Acción **Transcribir etiqueta** en cada alimento propio del área *Calidad, historial y exportación → Mis alimentos*.
- Entrada en una de dos bases: por 100 g o por porción pesada en gramos (1–5000 g). Si se cambia la base, los campos editables se limpian para evitar mezclar bases.
- Nutrientes admitidos: energía (kcal), proteínas, carbohidratos, grasas y fibra.
- Comparación visual del valor actual, valor transcrito por 100 g y diferencia antes de escribir.
- Campo de procedencia explícito y URL opcional limitada a HTTP(S). Al guardar, la procedencia elegida reemplaza la etiqueta de origen visible; una URL vacía elimina la URL anterior para no atribuir datos nuevos a una fuente vieja.
- Para nutrientes no informados por la fuente, la aplicación conserva un valor anterior válido solo como referencia y agrega el indicador de dato faltante. Esos valores se deben tratar como no confirmados por esta fuente. Si faltan uno o más nutrientes, el estado queda `incomplete` y `nutrition_verified_at` queda vacío.
- Si los cinco nutrientes están disponibles y la persona confirma expresamente la transcripción, el estado pasa a `user_verified` con fecha.
- Avisa si la suma de macronutrientes supera el peso por 100 g o si la estimación de energía difiere mucho; son avisos orientativos, no una corrección automática.
- Rechaza cantidades no válidas, valores negativos, datos fuera de los límites definidos, URLs no HTTP(S), cambios concurrentes y cambios de cuenta.
- La escritura se limita al alimento de la cuenta activa y utiliza `id + user_id + updated_at` como control optimista de concurrencia.
- No modifica comidas, recetas, compras, despensa ni instantáneas históricas. No agrega tablas y no requiere migración SQL.
- Diálogo accesible con foco atrapado, Escape, confirmación explícita, modos claro/oscuro, seis tamaños de pantalla, alto contraste y reducción de movimiento.

## Uso recomendado

1. Abrir *Alimentación → Calidad, historial y exportación → Mis alimentos*.
2. Pulsar **Transcribir etiqueta** en un alimento propio.
3. Elegir si los valores de la fuente son por 100 g o por una porción y, si corresponde, indicar el peso en gramos.
4. Introducir los valores tal como figuran en la fuente. Para cada nutriente que la fuente no informa, marcar explícitamente **La fuente no lo informa**.
5. Revisar la comparación y cualquier advertencia. Ingresar la procedencia revisada y, opcionalmente, su URL.
6. Marcar la confirmación explícita y guardar. Si falta algún nutriente, la ficha queda incompleta en vez de ser presentada como completamente verificada.

Para datos líquidos, esta etapa no convierte automáticamente valores por 100 ml a valores por 100 g, salvo que la etiqueta dé una porción pesada en gramos. No se inventa densidad.

## Archivos de ejecución

- Modificados: `index.html`, `js/49-nutrition-persistence.js`, `js/65-nutrition-quality-report.js`.
- Nuevos: `js/84-nutrition-label-transcription-e57.js`, `css/137-nutrition-label-transcription-e57.css`.
- Pruebas: `tests/nutrition-label-transcription-e57.test.cjs`, `tests/e57_nutrition_label_transcription_browser_audit.py`.

## Limitaciones y seguridad

Las pruebas del navegador usan filas y proveedor de datos simulados. La escritura real utiliza RLS y un filtro por propietario, pero la suite no sustituye probar la operación con una cuenta de prueba en el Supabase conectado. La verificación por usuario no es una certificación nutricional independiente. La transcripción debe cotejarse con el envase/fuente y no debe usarse para inventar nutrientes que no figuran.

---

<!-- Archivo original: README-INSTALACION-E57.md -->

## README-INSTALACION-E57.md

# Instalar AgendaFICH E57 desde E56

## Antes de empezar

1. Guardá una copia de seguridad de la versión E56 y probá primero en una copia del repositorio o staging.
2. Extraé `AgendaFICH_Alimentacion_E57_patch.zip` sobre la raíz del proyecto, conservando las rutas.
3. Publicá los archivos de ejecución listados abajo. No subas archivos de pruebas al sitio de producción; quedan incluidos en el ZIP para reproducir la validación.

## Archivos que se deben publicar

- `index.html`
- `js/49-nutrition-persistence.js`
- `js/65-nutrition-quality-report.js`
- `js/84-nutrition-label-transcription-e57.js` (nuevo)
- `css/137-nutrition-label-transcription-e57.css` (nuevo)

No hace falta modificar ningún módulo específico de Entrenamiento.

## No requiere SQL nuevo

E57 reutiliza `user_foods` y las columnas existentes de procedencia, estado de calidad, nutrientes faltantes, fecha de revisión y `updated_at`. No ejecutes migraciones nuevas para esta etapa. La actualización de una ficha está limitada por `id`, `user_id` y el `updated_at` exacto que se revisó.

## Prueba manual

1. Abrí *Alimentación → Calidad, historial y exportación → Mis alimentos*.
2. Pulsá **Transcribir etiqueta** para un alimento de prueba.
3. En base por 100 g, cambiá un valor y comprobá que la tabla muestre la diferencia antes de guardar.
4. Elegí *Por porción*, poné un peso en gramos y revisá que los valores se normalicen a 100 g. Si cambiás de base, los campos se limpian intencionalmente para evitar una mezcla.
5. Marcá un nutriente como no informado. Al guardar, la ficha debe quedar `incomplete`, sin fecha de verificación y con el nutriente en `nutrition_missing_fields`; el sistema conserva solo un valor anterior válido como referencia, pero los informes lo tratan como no confirmado por la nueva fuente.
6. Con todos los valores completos, revisá procedencia, URL y alertas. La confirmación explícita debe guardar los nuevos valores y dejar estado `user_verified`.
7. Probá una URL `javascript:` y valores negativos/fuera de rango: se deben rechazar antes de persistir.
8. Abrí dos pestañas, cambiá la ficha en una y tratá de guardar la transcripción obsoleta en la otra. Debe rechazarse y pedir revisar nuevamente.
9. Cambiá de cuenta durante una revisión y confirmá que la operación no se aplique a la nueva sesión.
10. Probá cancelar y usar Escape; solo se debe cerrar el diálogo de transcripción, no el informe completo.
11. Comprobá en paralelo una función básica de Entrenamiento.

## Reversión

Restaurá los archivos anteriores `index.html`, `js/49-nutrition-persistence.js` y `js/65-nutrition-quality-report.js` de E56. Eliminá `js/84-nutrition-label-transcription-e57.js` y `css/137-nutrition-label-transcription-e57.css`. No hay migración SQL para revertir.

## Alcance de las pruebas

Las pruebas automatizadas usan datos controlados y proveedor simulado. Después de publicar, comprobá con una fila de prueba en tu Supabase real antes de usarlo con alimentos habituales. No se certifica la configuración completa de producción únicamente con estas pruebas.

---

<!-- Archivo original: README-ETAPA-E58.md -->

## README-ETAPA-E58.md

# AgendaFICH E58 — Historial de cambios nutricionales

## Objetivo

E58 agrega trazabilidad persistente para los alimentos personalizados (`public.user_foods`). La aplicación anterior permitía revisar y reemplazar los valores/procedencia; después de guardar, el contexto visible anterior podía perderse. E58 registra una instantánea acotada antes/después cada vez que se crea, cambia o elimina una ficha.

## Alcance

- Eventos `created`, `updated` y `deleted` capturados por un trigger de Supabase.
- El registro incluye fecha, cuenta propietaria, actor autenticado cuando se identifica, campos cambiados y snapshots de datos nutricionales/de procedencia.
- La tabla `nutrition_food_quality_history` tiene RLS; el usuario autenticado solo puede leer eventos de su propia cuenta.
- Los clientes no reciben privilegios directos para insertar, editar, borrar, truncar, crear referencias o triggers sobre la tabla de auditoría. Las entradas las genera el trigger con `SECURITY DEFINER` y `search_path` fijo.
- La interfaz ofrece un historial global y un acceso por alimento, compara antes/después, y filtra por operación o texto.
- Los resultados están acotados a los 100 eventos más recientes por consulta. No hay función de restauración automática.

## Esquema

1. Ejecutar `sql/37-nutrition-food-quality-history-e58.sql` después de tener instaladas las tablas y columnas del catálogo/procedencia (etapas SQL01, SQL12 y SQL21 o sus equivalentes ya aplicadas).
2. Ejecutar `sql/38-nutrition-food-quality-history-postcheck-e58.sql` y confirmar que todos los componentes devuelvan `PASS`.
3. Publicar la interfaz E58 solo cuando la migración pase el postcheck.

La migración es transaccional e idempotente respecto de la tabla, índices, política y trigger. No reconstruye historial anterior: registra cambios a partir de la instalación. Las eliminaciones en cascada de una cuenta no intentan añadir filas que serían borradas junto con esa cuenta.

## Limitaciones

- No se pueden recuperar cambios ocurridos antes de instalar E58.
- Se auditan campos nutricionales, estado de calidad y datos relacionados con la ficha; campos puramente operativos como `updated_at` no generan eventos por sí solos.
- La lista de cambios es una pista de auditoría, no una certificación de que los valores nutricionales sean correctos.
- Las pruebas locales utilizan un proveedor Supabase simulado. Hace falta ejecutar SQL37/SQL38 en la instancia real y probar con dos cuentas separadas para confirmar la configuración de producción.

---

<!-- Archivo original: README-INSTALACION-E58.md -->

## README-INSTALACION-E58.md

# Instalar AgendaFICH E58 desde E57

## Antes de empezar

1. Guardá una copia recuperable de la versión E57 y, de ser posible, probá primero en staging.
2. No publiques la interfaz nueva antes de crear y verificar la tabla de historial.
3. Confirmá que las migraciones del catálogo, unidades y procedencia (SQL01, SQL12 y SQL21, o equivalentes ya aplicadas) estén instaladas.

## Paso 1 — Migración

En Supabase SQL Editor ejecutá el contenido de `sql/37-nutrition-food-quality-history-e58.sql`.

La migración crea `public.nutrition_food_quality_history`, índices, política de lectura propia y el trigger `trg_user_food_quality_history_e58` sobre `public.user_foods`. El trigger conserva snapshots antes/después para creación, cambios relevantes y eliminación. No actualiza ni corrige alimentos, comidas, recetas, compras o despensa.

## Paso 2 — Postcheck

Ejecutá `sql/38-nutrition-food-quality-history-postcheck-e58.sql`. Lo esperado es que los siete componentes resulten `PASS`:

- `HISTORY_TABLE_EXISTS`
- `RLS_ENABLED`
- `OWNER_SELECT_POLICY`
- `AUTHENTICATED_SELECT_ONLY`
- `ANON_NO_ACCESS`
- `AUDIT_TRIGGER_ENABLED`
- `TRIGGER_FUNCTION_SECURITY_DEFINER_SAFE_SEARCH_PATH`

Si alguno devuelve `FAIL`, no publiques todavía la interfaz: compartí el resultado para analizarlo. El postcheck es de solo lectura.

## Paso 3 — Publicar archivos frontend

Extraé el parche E58 sobre la raíz del repositorio conservando rutas y subí a GitHub estos archivos de ejecución:

- `index.html`
- `js/49-nutrition-persistence.js`
- `js/65-nutrition-quality-report.js`
- `js/85-nutrition-food-quality-history-e58.js` (nuevo)
- `css/138-nutrition-food-quality-history-e58.css` (nuevo)

Los archivos de prueba/documentación que también se incluyen en el parche no hace falta publicarlos al sitio.

## Pruebas manuales sugeridas

1. Abrí Calidad, historial y exportación, y verificá que aparezca el botón general «Historial de cambios».
2. Creá un alimento de prueba y comprobá que aparece un evento `created`.
3. Modificá sus valores nutricionales y procedencia; comprobá un evento `updated` con antes/después.
4. Eliminá otro alimento de prueba y buscá el evento `deleted` en el historial global.
5. Iniciá sesión con una segunda cuenta: no debe ver eventos de la primera.
6. Probá el panel en móvil y el cierre con Escape; el informe padre debe permanecer abierto cuando se cierra solo el historial.
7. Confirmá que el botón «Historial» de cada tarjeta solo consulta ese alimento.

## Notas de datos y seguridad

- El historial empieza en el momento de instalar SQL37; los cambios anteriores no pueden reconstruirse.
- El acceso del cliente es de solo lectura y RLS restringe `user_id` al usuario autenticado.
- El trigger evita insertar un evento durante la eliminación en cascada de una cuenta; el historial de esa cuenta también se elimina por la FK.
- No se concede una acción para restaurar snapshots automáticamente. Si hay que corregir un valor, usá los flujos actuales de edición/transcripción.

## Reversión

Para revertir solo el frontend, restaurá `index.html`, `js/49-nutrition-persistence.js` y `js/65-nutrition-quality-report.js` desde E57, y eliminá `js/85-nutrition-food-quality-history-e58.js` y `css/138-nutrition-food-quality-history-e58.css`.

No borres automáticamente la tabla histórica al revertir frontend: primero exportá los eventos que necesites conservar y decidí aparte si corresponde una reversión de esquema. El SQL37 no cambia datos de las tablas originales; el trigger solo agrega filas en la tabla de historial.

## Alcance de validación

Las pruebas automatizadas y el navegador de desarrollo usan datos controlados/proveedores simulados; no certifican por sí solos la seguridad real de Supabase. La verificación de producción requiere ejecutar SQL37/SQL38 en tu proyecto y hacer pruebas prácticas con dos cuentas.

---

<!-- Archivo original: README-ETAPA-E59.md -->

## README-ETAPA-E59.md

# AgendaFICH E59 — Historial de cambios con paginación y exportación

## Objetivo

Hacer más útil el historial persistente de alimentos añadido en E58, permitiendo consultar más de 100 eventos sin cargar todos a la vez, acotar el período, seguir buscando/filtrando y exportar los eventos visibles en CSV.

## Cambios

- Paginación por cursor estable basado en `changed_at` + `id`, con orden descendente por ambos campos para evitar repetir eventos cuando existen marcas temporales iguales o aparecen eventos nuevos.
- Filtros opcionales desde/hasta aplicados en la consulta a Supabase. Los días elegidos son inclusivos según la zona horaria local del navegador; internamente el fin se envía como inicio del día posterior (exclusivo).
- Filtros de texto y tipo de operación se aplican a todos los eventos ya cargados.
- Exportación CSV de los eventos cargados que coinciden con los filtros visibles, con instantáneas antes/después y neutralización de prefijos que podrían interpretarse como fórmulas en hojas de cálculo.
- Mensajes que explican el número cargado y dejan claro que el CSV no equivale a exportar registros que aún no se han cargado.
- Comprobaciones de cuenta antes y después de cada petición; los resultados se limpian si la sesión cambia durante la paginación.
- Consultas acotadas a 100 eventos cada una; no se agregan permisos de escritura ni tablas nuevas.

## Instalación

No requiere migración SQL nueva. E59 usa la tabla `nutrition_food_quality_history` de E58, cuyo RLS y trigger se validaron en la instancia del usuario mediante SQL37/SQL38.

Publicar el `index.html`, `js/49-nutrition-persistence.js`, `js/85-nutrition-food-quality-history-e58.js` y agregar `css/139-nutrition-food-quality-history-pagination-e59.css`.

## Límites y seguridad

- La exportación incluye solo los eventos ya descargados y que coinciden con los filtros de pantalla. Para exportar historial antiguo hay que cargar más eventos primero.
- La consulta permanece limitada a `user_id` de la sesión activa; RLS sigue siendo la protección final del servidor.
- CSV se genera en el navegador y no modifica el historial.
- Las pruebas de navegador usan Supabase simulado; no sustituyen una comprobación en producción.

---

<!-- Archivo original: README-INSTALACION-E59.md -->

## README-INSTALACION-E59.md

# Instalación de AgendaFICH E59 desde E58

## Antes de instalar

1. Guardá una copia de seguridad del repositorio E58.
2. Confirmá que SQL37 se ejecutó correctamente y que SQL38 devolvió `PASS` en los siete controles (confirmado por el usuario en el intercambio anterior).
3. Aplicá primero el parche sobre una copia del repositorio o sobre una rama de prueba.

## Archivos de ejecución

- Reemplazar `index.html`.
- Reemplazar `js/49-nutrition-persistence.js`.
- Reemplazar `js/85-nutrition-food-quality-history-e58.js`.
- Agregar `css/139-nutrition-food-quality-history-pagination-e59.css`.

Los archivos de prueba y documentación incluidos en el parche son opcionales para la ejecución publicada, pero recomendados para mantener el proyecto reproducible.

## Prueba manual recomendada

1. Abrir `Alimentación → Calidad, historial y exportación → Historial de cambios`.
2. Confirmar que aparecen los eventos más recientes y el botón `Cargar 100 cambios más antiguos` cuando hay 100 eventos.
3. Cargar páginas adicionales; comprobar que no se repiten IDs.
4. Seleccionar un período desde/hasta y verificar que las fechas de ambos extremos sean inclusivas en la zona horaria local.
5. Filtrar por tipo o texto, exportar CSV y confirmar que el archivo declara exactamente los eventos visibles/cargados.
6. Probar una fecha inicial posterior a la final; debe mostrarse un mensaje y no enviarse otra consulta.
7. Con dos cuentas de prueba, cambiar de cuenta mientras carga una página y comprobar que los resultados de la cuenta anterior desaparezcan.

## Reversión

Restaurá los archivos anteriores `index.html`, `js/49-nutrition-persistence.js` y `js/85-nutrition-food-quality-history-e58.js`, y quitá `css/139-nutrition-food-quality-history-pagination-e59.css`. No borres la tabla del historial ni ejecutes SQL de reversión: E59 no cambia el esquema de la base de datos.

## Nota

La exportación CSV solo contiene los eventos que ya se cargaron y pasan los filtros actuales. No es una exportación de todos los registros de la base si quedan páginas antiguas sin cargar.

---

<!-- Archivo original: README-ETAPA-E60.md -->

## README-ETAPA-E60.md

# AgendaFICH E60 — Auditoría de producción de solo lectura

E60 incorpora `sql/39-nutrition-production-audit-e60.sql` para inspeccionar los metadatos de seguridad de las tablas privadas de Alimentación, sus políticas RLS, privilegios efectivos, grants directos y funciones sensibles.

- No crea ni modifica objetos ni filas.
- Debe ejecutarse en Supabase SQL Editor y exportar el resultado completo a CSV.
- Los estados `REVIEW_*` requieren interpretación: no significan automáticamente que exista una vulnerabilidad.
- La auditoría estructural no sustituye las pruebas prácticas con dos cuentas ni verifica por sí sola el flujo de guardado en navegador.
- La tabla de idempotencia y la RPC añadidas por E61 se verifican específicamente con `sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql` después de instalar `sql/40-nutrition-shopping-sync-transaction-e61.sql`.

---

<!-- Archivo original: README-INSTALACION-E60-E62.md -->

## README-INSTALACION-E60-E62.md

# Instalación AgendaFICH E60–E62

## Resumen

Esta entrega parte de E59 y mejora el diagnóstico de seguridad, la sincronización del plan semanal con la lista oficial de compras y las pruebas de recuperación. Entrenamiento no forma parte del alcance.

## Orden recomendado

1. Hacé un respaldo del repositorio y de la base de datos. Probá primero en staging.
2. Ejecutá `sql/39-nutrition-production-audit-e60.sql` en Supabase SQL Editor. Es solo lectura; exportá el resultado a CSV y revisá las políticas/grants. Los estados `REVIEW_*` requieren interpretación, no son automáticamente un fallo.
3. Verificá que las migraciones preexistentes `sql/17-nutrition-shopping-list.sql` y `sql/19-nutrition-weekly-plan.sql` estén aplicadas.
4. Ejecutá `sql/40-nutrition-shopping-sync-transaction-e61.sql`. Es transaccional y agrega el ledger de idempotencia y una RPC. No reescribe filas existentes como parte de la instalación.
5. Ejecutá `sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql`. Deben salir los nueve componentes `PASS`. Si alguno da `FAIL`, no publiques el frontend y compartí el CSV/resultado para revisarlo.
6. Solo después de confirmar SQL41, publicá `index.html` y `js/62-nutrition-week-planner-shopping.js` desde el parche. Los demás elementos del ZIP son pruebas/documentación y no necesitan subirse para que la función se ejecute.
7. Probá en staging con dos cuentas, listas vacías y no vacías, productos manuales, productos comprados, cantidades desconocidas, desconexión antes de enviar y pérdida de respuesta después de confirmar. Reintentá usando la misma propuesta para probar la idempotencia.
8. Solo entonces publicá en producción.

## Comportamiento y límites

- La auditoría SQL39 no modifica la base.
- La RPC de SQL40 aplica los cambios de una sincronización en una única transacción.
- El cliente no envía un diff de INSERT/UPDATE/archivado como autoridad; el servidor compara el snapshot esperado y vuelve a calcular el diff.
- El modo de Plan de cocina E51 es independiente y continúa siendo insert-only para productos nuevos.
- Las pruebas de navegador de esta entrega usan un proveedor simulado y no prueban permisos efectivos de la instancia real.

## Reversión

Si el frontend falla, restaurá desde el respaldo las versiones previas de `index.html` y `js/62-nutrition-week-planner-shopping.js` (E59). No borres automáticamente la RPC ni la tabla `nutrition_shopping_sync_operations_e61`: pueden contener claves/recibos de operaciones confirmadas y son inocuas si la versión anterior no las llama. Cualquier limpieza SQL debe planificarse después, con un respaldo y revisión específica.

---

<!-- Archivo original: README-ETAPA-E61.md -->

## README-ETAPA-E61.md

# AgendaFICH E61 — Sincronización transaccional de compras

E61 reemplaza el flujo semanal de múltiples escrituras desde el navegador por una sola RPC transaccional: `nutrition_apply_weekly_shopping_sync_e61`.

La RPC:

- exige una sesión autenticada y usa `auth.uid()` como propietario de la operación;
- valida semana, payload, unidades/cantidades, longitudes y claves repetidas;
- serializa operaciones de una cuenta/semana mediante un advisory transaction lock, incluso cuando la lista está vacía;
- vuelve a comprobar el snapshot de la lista después del bloqueo;
- calcula el diff en el servidor, preserva productos manuales y por defecto no cambia cantidades de productos marcados como comprados;
- archiva solo filas generadas que formaban parte de la vista previa, sin eliminarlas;
- usa una clave idempotente por operación para resolver respuestas perdidas sin repetir cambios;
- guarda el resultado de la operación y los cambios de la lista en una única transacción.

Requisitos: `sql/17-nutrition-shopping-list.sql` y `sql/19-nutrition-weekly-plan.sql` ya instalados. Después de SQL40 se debe ejecutar SQL41 y comprobar los nueve componentes `PASS` antes de publicar el frontend actualizado.

La tabla de idempotencia queda sin permisos directos para clientes y la función se concede a `authenticated` con `search_path` acotado. Revisar igualmente la seguridad real mediante SQL39, SQL41 y pruebas con cuentas separadas.

---

<!-- Archivo original: README-ETAPA-E62.md -->

## README-ETAPA-E62.md

# AgendaFICH E62 — Regresión y recuperación

E62 consolida la validación de E60/E61, añade pruebas para el formato de los snapshots, el orden estable compatible con `COLLATE "C"`, la idempotencia y el manejo de una respuesta ambigua. La auditoría de navegador de E61 usa Supabase simulado: cubre la vista previa sin escrituras, la cancelación, la protección frente a una propuesta desactualizada y el reintento tras perder la respuesta después de que el servidor haya aplicado la operación.

Estos tests no reemplazan una prueba de staging contra el proyecto real de Supabase.

---

<!-- Archivo original: README-ETAPA-E63.md -->

## README-ETAPA-E63.md

# E63 — Jerarquía visual del panel principal de Alimentación

## Objetivo

Perfeccionar la lectura del panel principal de Alimentación sin reconstruir sus componentes ni alterar su comportamiento. La etapa se implementa como una hoja de estilos adicional e independiente.

## Cambios incluidos

- Refuerza la jerarquía de la cabecera y destaca la acción principal de agregar comida sin quitar las acciones existentes.
- Compacta el estado de sincronización para que siga visible sin competir con el resumen.
- Reorganiza el resumen diario: fecha y estado a un lado y progreso planificado/consumido al otro en escritorio.
- Presenta los bloques de nutrientes planificados y consumidos en paralelo en escritorio, y apilados en tabletas y móviles.
- Ordena los siete días con una grilla adaptable; reduce las columnas en anchos pequeños para conservar controles táctiles cómodos.
- Da consistencia visual al desplegable de objetivos, las pestañas de comidas y la guía de desplazamiento.
- Respeta el tema claro/oscuro, `prefers-reduced-motion` y `forced-colors`.

Los datos numéricos de las capturas de auditoría son datos de prueba, no datos reales de una cuenta.

## Archivos de esta etapa

| Archivo | Función |
|---|---|
| `index.html` | Agrega una única referencia a la nueva hoja de estilos, después de CSS139. |
| `css/140-nutrition-dashboard-e63.css` | Nueva capa visual, limitada a `#nutritionPanel`. |
| `tests/nutrition-dashboard-e63.test.cjs` | Comprueba carga, ámbito visual y presencia de interfaces existentes. |
| `tests/e63_dashboard_browser_audit.py` | Auditoría responsiva de la pantalla con datos simulados. |
| `tests/artifacts/e63/` | Resultado JSON y capturas de prueba. |
| `E63-VALIDACION.txt` | Registro de validaciones ejecutadas. |
| `E63-MANIFEST.sha256` | Huellas de los archivos incorporados/modificados. |
| `E63-PROTEGIDOS.sha256` | Huellas de los archivos JavaScript y SQL que deben permanecer intactos en esta etapa. |

## Límites de alcance y compatibilidad

E63 no modifica ningún archivo de `js/`, ningún archivo de `sql/`, las reglas de base de datos, los eventos, los cálculos ni las operaciones de guardado/consumo. Tampoco modifica los módulos de Entrenamiento. En `index.html`, el único cambio respecto de E62 es una línea `<link>` para cargar el CSS nuevo.

No se requiere SQL ni una migración de Supabase. No se reemplaza ningún identificador HTML existente.

## Instalación sobre E62

1. Hacé una copia de seguridad de la versión desplegada.
2. Copiá `css/140-nutrition-dashboard-e63.css` a la carpeta `css/`.
3. En `index.html`, agregá esta referencia después de `css/139-nutrition-food-quality-history-pagination-e59.css`:

   ```html
   <link href="./css/140-nutrition-dashboard-e63.css?v=e63" rel="stylesheet"/>
   ```
4. Publicá `index.html` y el CSS nuevo. No hace falta reemplazar `js/`, `sql/` ni ejecutar migraciones.
5. Recargá la aplicación sin caché y revisá la checklist manual.

El ZIP de entrega contiene el proyecto completo ya integrado, por lo que también se puede usar como paquete completo en lugar de hacer la instalación incremental.

## Validación

Ver `E63-VALIDACION.txt`. Las pruebas automatizadas se ejecutaron con fixtures/datos controlados. No sustituyen la verificación manual de la cuenta Supabase real ni la prueba de persistencia entre dispositivos.

---

<!-- Archivo original: README-ETAPA-E64.md -->

## README-ETAPA-E64.md

# E64 — Corrección del plegado de detalles en tarjetas de comidas

## Problema corregido

Al intentar ocultar los detalles de una comida, los ingredientes, notas y nutrientes podían seguir visibles aunque el elemento `<details>` ya estuviera cerrado. La causa era una regla anterior de presentación que asignaba `display: grid` directamente al cuerpo de detalles. Esa regla de autor prevalecía sobre el estilo nativo del navegador que oculta los hijos de un `<details>` cerrado.

## Solución

Se incorpora `css/141-nutrition-meal-details-collapse-e64.css`, cargado después de E63. La regla limita `display: none` al cuerpo de detalles cuando el contenedor no tiene el atributo `open`, y aplica `display: grid` únicamente cuando está abierto.

Se conserva el elemento `<details>/<summary>` nativo, los eventos, las etiquetas accesibles y el contenido. No se cambia JavaScript, los identificadores, los datos, los cálculos, la persistencia, las operaciones de guardado ni la sincronización.

## Archivos

| Archivo | Cambio |
|---|---|
| `index.html` | Agrega una sola referencia a la hoja CSS E64 después de E63. |
| `css/141-nutrition-meal-details-collapse-e64.css` | Nueva corrección visual acotada a `#nutritionPanel #mealList`. |
| `tests/nutrition-meal-details-collapse-e64.test.cjs` | Pruebas estáticas de orden de carga y alcance. |
| `tests/e64_meal_details_collapse_browser_audit.py` | Verifica apertura y cierre real en Chromium, con cuatro anchos y dos temas. |
| `tests/artifacts/e64/` | Informe de la auditoría de navegador. |
| `E64-VALIDACION.txt` | Resultados de las pruebas y límites de la validación. |
| `E64-PROTEGIDOS.sha256` | Huellas SHA-256 de los 86 archivos JavaScript y 45 SQL protegidos. |
| `E64-MANIFEST.sha256` | Huellas de los archivos incorporados o modificados en E64. |

## Instalación incremental sobre E63

1. Hacé una copia de seguridad del proyecto desplegado.
2. Copiá `css/141-nutrition-meal-details-collapse-e64.css` a la carpeta `css/`.
3. Agregá en `index.html`, después del enlace a CSS140, esta línea:

   ```html
   <link href="./css/141-nutrition-meal-details-collapse-e64.css?v=e64" rel="stylesheet"/>
   ```
4. Publicá `index.html` y el CSS nuevo.
5. Recargá la aplicación sin caché y comprobá los pasos de `tests/MANUAL-E64-MEAL-DETAILS-CHECKLIST.md`.

No hay cambios en `js/` ni `sql/`; no se requiere reemplazar scripts ni ejecutar migraciones de Supabase.

## Validación y límites

Ver `E64-VALIDACION.txt`. La auditoría Chromium confirma el comportamiento visual con DOM y datos controlados; no conecta con Supabase real. La verificación final en la cuenta real debe hacerse después de desplegar estos dos archivos.

---

<!-- Archivo original: README-ETAPA-E65.md -->

## README-ETAPA-E65.md

# Agenda FICH — Etapa E65: controles rápidos de cantidad en el editor de comidas

## Objetivo

Hacer más cómoda la edición de cantidades tanto al seleccionar un alimento como al ajustar un ingrediente que ya forma parte de la comida. La mejora se limita al editor de Alimentación y reutiliza los mismos campos y eventos que ya consumen el constructor E23 y las protecciones E24.

## Qué incorpora

- Botones rápidos para disminuir y aumentar la cantidad del alimento seleccionado en el catálogo.
- Los mismos controles en cada alimento estructurado dentro del constructor de comidas.
- Incrementos visibles en los botones: 10 g/ml, 0,1 kg o 1 unidad, según la unidad seleccionada o mostrada por el campo existente.
- Respeto de los límites `min`/`max` del campo y del tope de seguridad de 1.000.000.
- Etiquetas accesibles para cada control y para los campos de cantidad generados por el constructor.
- Los controles emiten eventos `input` y `change` normales: E24 sigue validando cantidades, marcando cambios pendientes y bloqueando cantidades inválidas; el constructor existente sigue actualizando los alimentos y los totales.
- Los alimentos que el constructor vuelve a dibujar reciben los controles automáticamente, sin duplicarlos.
- Estilos aislados en `#nutritionOverlay`, con foco visible, botones táctiles, tema claro/oscuro, movimiento reducido y colores forzados.

## Archivos

| Archivo | Cambio |
|---|---|
| `index.html` | Agrega una referencia a CSS142 y una referencia al nuevo módulo JS86 después de los recursos E64/E85. |
| `css/142-nutrition-meal-editor-controls-e65.css` | Nueva capa visual de los controles. |
| `js/86-nutrition-meal-editor-controls-e65.js` | Agrega los controles a los dos tipos de campo existentes y observa nuevas filas del constructor. |
| `tests/nutrition-meal-editor-e65.test.cjs` | Contratos estáticos, orden de carga y alcance aislado. |
| `tests/e65_meal_editor_quantity_browser_audit.py` | Pruebas reales de interacción con Chromium en cuatro anchos y dos temas. |
| `tests/artifacts/e65/meal-editor-quantity-audit.json` | Informe detallado de la auditoría de navegador. |
| `tests/MANUAL-E65-MEAL-EDITOR-CHECKLIST.md` | Comprobación manual en la aplicación conectada. |
| `E65-VALIDACION.txt` | Resultados de validación y límites. |
| `E65-PROTEGIDOS.sha256` | Huellas de los 86 JavaScript y 45 SQL existentes en E64. |
| `E65-MANIFEST.sha256` | Huellas de los archivos nuevos o modificados para E65. |

## Instalación incremental sobre E64

1. Hacé una copia de seguridad de la versión que tenés desplegada.
2. Copiá `css/142-nutrition-meal-editor-controls-e65.css` a `css/`.
3. Copiá `js/86-nutrition-meal-editor-controls-e65.js` a `js/`.
4. Agregá en `index.html`, después de CSS141 y de la referencia al módulo JS85, las referencias E65 que ya aparecen en el `index.html` de este paquete. No las dupliques.
5. Publicá `index.html`, CSS142 y JS86; recargá la aplicación sin caché.
6. Seguí `tests/MANUAL-E65-MEAL-EDITOR-CHECKLIST.md` en una cuenta de prueba.

No se modifica ninguna tabla, policy, RPC ni migración. No hay que ejecutar SQL ni reemplazar los módulos de guardado existentes.

## Alcance protegido

E65 no modifica los módulos existentes `js/03`, `js/04`, `js/47`, `js/49`, `js/50`, `js/52`, `js/67`, `js/75`, ningún archivo existente de Entrenamiento ni archivos SQL. Las cantidades siguen actualizándose mediante los manejadores actuales; el nuevo módulo no consulta ni escribe en Supabase y no usa almacenamiento local.

## Validación

Ver `E65-VALIDACION.txt`. La auditoría Chromium cubre 320, 390, 768 y 1366 píxeles en tema claro y oscuro. Las pruebas usan datos locales simulados; no prueban RLS ni la instancia real de Supabase.

---

<!-- Archivo original: README-ETAPA-E66.md -->

## README-ETAPA-E66.md

# Agenda FICH — Etapa E66: lectura del resumen nutricional y avance de consumo

## Objetivo

Hacer más clara la lectura del consumo real frente al total planificado y mostrar el progreso de cada comida, sin modificar los cálculos ni la persistencia ya existentes.

## Qué incorpora

- En cada indicador consumido (calorías, proteínas, carbohidratos y grasas) agrega el porcentaje respecto del total planificado.
- La barra visual se limita a 100% para conservar su escala, mientras que la etiqueta conserva el porcentaje real cuando el consumo supera el valor planificado.
- Si faltan datos nutricionales, muestra «Comparación incompleta» y no presenta un porcentaje engañoso.
- Si no existe un valor planificado para comparar, muestra «Sin cantidad planificada».
- En cada tarjeta de comida agrega una barra y un estado explícito: «Todavía sin consumir», «En progreso» o «Comida completada».
- Recalcula el avance al volver a dibujarse el panel de consumo E54 y actualiza las comparaciones al recibirse `agenda:nutrition-consumed-summary-updated`.
- Refuerza las etiquetas accesibles de los controles individuales de consumo y de las barras de progreso.
- Respeta los temas claro/oscuro, el movimiento reducido, alto contraste y cuatro tamaños de pantalla probados.

## Archivos

| Archivo | Cambio |
|---|---|
| `index.html` | Agrega la referencia a CSS143 después de CSS142 y a JS87 después de JS86. |
| `css/143-nutrition-consumption-summary-e66.css` | Nueva capa visual aislada dentro de `#nutritionPanel`. |
| `js/87-nutrition-consumption-presentation-e66.js` | Escucha los eventos existentes y decora el resumen y los paneles que E54 ya renderizó. |
| `tests/nutrition-consumption-presentation-e66.test.cjs` | Pruebas de contrato, orden de carga, aislamiento y preservación de módulos. |
| `tests/e66_consumption_presentation_browser_audit.py` | Auditoría Chromium con el módulo real de resumen E1 y datos locales simulados. |
| `tests/artifacts/e66/consumption-presentation-audit.json` | Resultado detallado de la auditoría de navegador. |
| `tests/artifacts/e66/screenshots/` | Capturas de referencia móvil y escritorio. |
| `tests/MANUAL-E66-CONSUMPTION-CHECKLIST.md` | Prueba manual recomendada con una cuenta de prueba conectada. |
| `E66-VALIDACION.txt` | Resumen de pruebas y límites. |
| `E66-PROTEGIDOS.sha256` | Huellas de 87 JavaScript, 142 CSS y 45 recursos SQL conservados desde E65. |
| `E66-MANIFEST.sha256` | Huellas de los archivos agregados o editados en E66. |

## Alcance técnico y protección

E66 es una capa de presentación. No reemplaza ni modifica `js/54-nutrition-consumption.js` ni `js/55-nutrition-live-summary.js`: consume sus eventos y estados renderizados. No hace consultas, no escribe en Supabase, no modifica localStorage y no cambia el modelo de datos.

No se modifican JavaScript ni CSS preexistentes, recursos SQL, migraciones, tablas, policies, RPC, ni módulos de Entrenamiento. El único archivo preexistente de ejecución de la aplicación modificado es `index.html`, exclusivamente para cargar CSS143 y JS87. También se actualizó `README.md` para identificar E66 como etapa actual. No requiere migraciones SQL.

## Instalación

### Reemplazo del proyecto

1. Hacé una copia de seguridad del proyecto que tenés desplegado.
2. Reemplazá los archivos del proyecto por el contenido de este paquete.
3. Publicá `index.html`, `css/143-nutrition-consumption-summary-e66.css` y `js/87-nutrition-consumption-presentation-e66.js` junto con los recursos existentes.
4. Recargá la aplicación sin caché.
5. Seguí `tests/MANUAL-E66-CONSUMPTION-CHECKLIST.md` con una cuenta de prueba.

### Instalación incremental sobre E65

1. Copiá `css/143-nutrition-consumption-summary-e66.css` a `css/`.
2. Copiá `js/87-nutrition-consumption-presentation-e66.js` a `js/`.
3. Agregá una sola referencia a CSS143 después de CSS142 y una sola referencia a JS87 después de JS86, siguiendo el bloque del `index.html` de este paquete.
4. Publicá y recargá sin caché.

No ejecutes SQL: E66 no agrega ni modifica migraciones.

## Validación

Ver `E66-VALIDACION.txt` para los resultados completos. La auditoría Chromium utiliza datos de prueba; no certifica RLS, persistencia remota, permisos ni sincronización entre dispositivos en la instancia real de Supabase.

---

<!-- Archivo original: README-ETAPA-E67.md -->

## README-ETAPA-E67.md

# E67 — Simplificación de búsqueda y asignación de alimentos

## Objetivo

Reducir la carga visual del menú «Agregar alimentos» y guiar a la persona por un recorrido corto y reconocible: **Buscar → Elegir → Cantidad y agregar**. La etapa reorganiza la interfaz existente; no reemplaza el catálogo, las fuentes de búsqueda, la persistencia ni los validadores.

## Qué cambia

- La búsqueda queda como acción principal, con una explicación breve de que las sugerencias automáticas aparecen a partir de dos letras.
- El botón de búsqueda completa pasa a llamarse **«Ver todos los resultados»**, para distinguirlo de las sugerencias en vivo.
- Recientes y favoritos pasan a un bloque plegable secundario.
- Crear y administrar alimentos personalizados pasan a otro bloque plegable, sin perder sus botones ni manejadores.
- La cantidad aparece en el paso de selección; las opciones menos frecuentes de preparación y equivalencias quedan dentro de «Opciones adicionales (opcional)».
- «Agregar a esta comida» conserva la jerarquía principal. Guardar y marcar como favorito quedan como acciones opcionales plegables.
- Se incorpora una guía de tres pasos que actualiza su estado al escribir, seleccionar y agregar.
- Al pulsar Enter con una sugerencia activa, se selecciona esa sugerencia y se evita que el mismo Enter dispare también la búsqueda completa.

## Implementación y compatibilidad

Archivos nuevos:

- `css/144-nutrition-food-entry-simplification-e67.css`
- `js/88-nutrition-food-entry-simplification-e67.js`
- `tests/nutrition-food-entry-simplification-e67.test.cjs`
- `tests/e67_food_entry_simplification_browser_audit.py`

`index.html` solo incorpora la referencia a la hoja CSS y al módulo E67, al final de las referencias E66. El módulo nuevo reorganiza los mismos nodos del catálogo existente y conserva sus IDs; mover nodos no elimina los manejadores de eventos ya asociados.

Se mantienen sin cambios los módulos que gestionan el catálogo y el autocompletado (`js/47-nutrition-food-catalog.js`, `js/50-nutrition-food-autocomplete.js`), los accesos rápidos (`js/56-nutrition-quick-access.js`) y las herramientas avanzadas (`js/58-nutrition-advanced.js`). La etapa también conserva los controles de cantidad E65 y las presentaciones E63/E64/E66.

Los estilos están limitados al panel/modal de Alimentación. Se contemplan tema claro y oscuro, pantallas de 320 px en adelante, navegación por teclado, estados accesibles, movimiento reducido y alto contraste. No se agregan tablas, columnas, políticas, RPC ni migraciones SQL.

## Validaciones ejecutadas

- Suite Node: **328/328** pruebas aprobadas.
- Sintaxis JavaScript: **89/89** archivos aprobados.
- Auditoría Chromium E67: **96/96** comprobaciones (4 anchos × 2 temas, más verificaciones del flujo y del teclado).
- Autocompletado accesible E20: **7/7**.
- Registro rápido E7: aprobado en 320, 390 y 768 px.
- Panel E63: **40/40**.
- Detalles de comidas E64: **24/24**.
- Editor/cantidades E65: **40/40**.
- Resumen/consumo E66: **80/80**.
- Auditoría de tarjetas E15: aprobada en 4 anchos.
- Tarjetas de comida E16: **8/8**.
- Editor seguro E24: **8/8**.
- Responsividad E44: **12/12**.
- Comprobación de referencias locales en `index.html`: 0 archivos CSS/JS ausentes y 0 IDs HTML duplicados.

## Integridad y alcance

`E67-PROTEGIDOS.sha256` contiene 276 archivos ya existentes en E66: 88 JavaScript, 143 CSS y 45 recursos dentro de `sql/`. Los 276 archivos se compararon byte por byte con `AgendaFICH_Alimentacion_E66_resumen_consumo.zip` y coinciden. E67 agrega un módulo JS y una hoja CSS; los otros cambios funcionales en `index.html` son las dos referencias de carga.

Las pruebas de navegador usan DOM y datos locales controlados; las pruebas Node no conectan a la instancia productiva. Por lo tanto, estas comprobaciones no certifican credenciales, RLS, persistencia remota, sincronización entre dispositivos ni el comportamiento de tu proyecto en tu instancia real de Supabase. La etapa no requiere migraciones SQL.

## Instalación

1. Guardá una copia de seguridad del proyecto actual.
2. Reemplazá el proyecto por el ZIP completo E67, manteniendo la configuración de entorno que corresponda a tu instalación.
3. No ejecutes migraciones SQL por esta etapa.
4. Abrí Alimentación y probá el checklist manual `tests/MANUAL-E67-FOOD-SEARCH-CHECKLIST.md`.

## Capturas de auditoría

- `tests/artifacts/e67/screenshots/390px-light-food-entry.png`
- `tests/artifacts/e67/screenshots/1366px-light-food-entry.png`

---

<!-- Archivo original: README-ETAPA-E68.md -->

## README-ETAPA-E68.md

# E68 — Calidad del catálogo, alimentos personalizados y detalle plegable de comidas

## Objetivo

Mejorar la confiabilidad de los datos nutricionales del catálogo y de los alimentos propios, permitir corregir datos incompletos sin inventar ceros y resolver que la vista previa/descripción de alimentos siguiera visible cuando se plegaban los detalles de una comida.

## Cambios principales

### Calidad del catálogo

- Se normalizan metadatos de calidad desde campos `camelCase` y `snake_case`, incluyendo listas de nutrientes ausentes.
- Los resultados y la ficha de selección distinguen datos verificados por la persona, datos presentes todavía no verificados, cargas manuales, registros anteriores sin procedencia confirmada y datos incompletos.
- Los nutrientes ausentes se muestran como `—` y se nombran; un cero numérico confirmado continúa mostrándose como cero.
- Se diferencia la fibra opcional no informada de los cuatro nutrientes principales (calorías, proteínas, carbohidratos y grasas).
- Un producto con los cuatro nutrientes principales disponibles puede agregarse y calcularse aunque la fibra no esté informada. Si falta alguno de los nutrientes principales, no se permite tratar el campo desconocido como cero.
- El orden del catálogo usa la cobertura de los cuatro nutrientes principales como desempate sin penalizar la fibra opcional. Un estado incompleto sin información suficiente no se considera completo.

### Alimentos personalizados

- Calorías, proteínas, carbohidratos y grasas empiezan vacíos y requieren ingreso explícito por cada 100 g. Un valor cero se acepta cuando se introduce como cero de manera deliberada.
- La fibra es opcional: puede dejarse en blanco cuando no se conoce. El valor técnico almacenado en cero se acompaña de `nutrition_missing_fields = ['fibra']`, de modo que la interfaz lo sigue mostrando como desconocido y no como cero confirmado.
- Al editar un alimento existente se conservan los campos que estaban sin informar. Si el dato se completa, se elimina su marca de faltante; si se mantiene vacío, la marca permanece.
- Se mantienen las validaciones de rangos, pesos, densidad y coherencia aproximada de macronutrientes. Las advertencias energéticas son orientativas y no sustituyen la etiqueta.
- Las tarjetas de «Mis alimentos» muestran estado de calidad, campos pendientes y procedencia.
- En móvil, el formulario propio usa una sola columna y etiquetas con contraste reforzado; en escritorio conserva la distribución de dos columnas.

### Plegado de las comidas

- Un módulo aislado observa las tarjetas de comidas actuales y futuras.
- Cuando se cierra el desplegable de detalles, también se oculta la vista previa de alimentos que permanecía en la cabecera; al abrirlo se vuelve a mostrar.
- El texto no se elimina ni se altera; solo se sincronizan `hidden` y `aria-hidden` con el estado del desplegable.

## Archivos modificados y agregados

Modificados:

- `index.html`: se incorporan dos referencias para cargar E68 al final de los módulos de Alimentación.
- `js/47-nutrition-food-catalog.js`: normalización/calidad del catálogo, presentación de faltantes y bloqueo solo por nutrientes principales.
- `js/48-openfoodfacts-adapter.js`: desempate de calidad del catálogo considerando los cuatro nutrientes principales y sin penalizar fibra opcional.
- `js/58-nutrition-advanced.js`: formulario propio con macronutrientes explícitos, fibra opcional, conservación de marcadores y tarjetas de calidad.
- `tests/e54_food_quality_browser_audit.py`: los fixtures antiguos ahora completan los macronutrientes obligatorios que el formulario exige.
- `tests/nutrition-stage-d6-search-barcode.test.cjs`: la expectativa histórica se actualiza para comprobar que el bloqueo es por nutrientes principales y no por cualquier dato opcional.

Agregados:

- `js/89-nutrition-catalog-quality-details-e68.js`
- `css/145-nutrition-catalog-quality-details-e68.css`
- `tests/nutrition-catalog-quality-details-e68.test.cjs`
- `tests/e68_catalog_quality_details_browser_audit.py`
- `README-ETAPA-E68.md`
- `E68-VALIDACION.txt`
- `E68-PROTEGIDOS.sha256`
- `tests/MANUAL-E68-CATALOG-CHECKLIST.md`

## Validación

Los recuentos y auditorías están enumerados en `E68-VALIDACION.txt`. La suite usa datos de prueba locales/controlados y Chromium; no certifica la instancia productiva de Supabase.

## Integridad y límites

Comparación byte por byte contra E67:

- 86 archivos JavaScript anteriores permanecen idénticos; se modificaron tres módulos nutricionales existentes y se agregó uno nuevo.
- Los 144 archivos CSS anteriores permanecen idénticos; se agregó un CSS nuevo.
- Los 45 recursos SQL permanecen idénticos; no se agregó ni requiere migración SQL.
- Los módulos de Entrenamiento no se modificaron.
- El resto de las referencias locales de CSS/JS en `index.html` siguen resolviendo; no hay IDs duplicados.

El manifiesto `E68-PROTEGIDOS.sha256` contiene los hashes de los archivos JS/CSS/SQL que quedaron idénticos frente a E67.

## Instalación

1. Guardá una copia de seguridad de tu proyecto actual.
2. Reemplazá el proyecto por el ZIP completo E68.
3. No ejecutes migraciones SQL por esta etapa.
4. Conservá tus credenciales/configuración de Supabase correspondientes a tu propia instalación.
5. Probá los casos del checklist manual, especialmente la creación/edición de alimentos con fibra desconocida y el plegado de las comidas.

## Capturas

- `tests/artifacts/e68/390px-light-custom-food-quality.png`
- `tests/artifacts/e68/1366px-light-custom-food-quality.png`

---

<!-- Archivo original: README-ETAPA-E69.md -->

## README-ETAPA-E69.md

# E69 — Auditoría integral de Alimentación y corrección del plegado manual

## Objetivo

Corregir el comportamiento reportado en el que el usuario pulsaba «Ocultar detalles» y la tarjeta volvía a desplegarse después de una actualización de la propia tarjeta. Aprovechar la etapa para ejecutar regresiones sobre búsqueda, editor, consumo, catálogo, recetas, despensa y sincronización de compras, sin cambiar los módulos de Entrenamiento.

## Causa raíz

La interacción se producía en la capa de preferencias de vista `js/73-nutrition-view-preferences-e18.js`.

El observador de tarjetas trataba cualquier nodo agregado dentro de una tarjeta existente como si fuera una tarjeta nueva. Por ejemplo, cuando se actualizaba un texto de consumo o un estado dentro de una comida, volvía a aplicar el modo general de detalles (Adaptable/Compacto/Completo). Esa reaplicación podía sobrescribir la decisión manual que la persona acababa de tomar.

Además, una aplicación explícita de preferencias no distinguía entre una actualización de contenido y un cambio real de preferencia elegido por la persona.

## Corrección

- Cada `<details class="e15-meal-details">` conserva `data-e15-user-toggled="1"` después de una acción manual.
- Las aplicaciones automáticas de preferencias respetan esa decisión manual.
- El observador ahora reacciona solo a tarjetas recién insertadas o a bloques `<details>` recién creados; no trata una mutación cualquiera dentro de la tarjeta como una nueva tarjeta.
- La opción general sí puede prevalecer cuando la persona cambia explícitamente la preferencia, cambia la cuenta activa o se recibe una actualización de esa preferencia desde el almacenamiento. En ese caso se aplica de forma forzada y se limpia el marcador manual anterior.
- Se actualizó la versión de caché del script E18 en `index.html` (`?v=e69`) para evitar que el navegador siga cargando la versión anterior.

No se cambia el contenido de la comida ni se escriben datos nuevos en Supabase al plegar/desplegar.

## Auditoría ampliada

También se ejecutaron pruebas sobre:

- Accesos rápidos y tarjetas de comidas (E15/E16).
- Preferencias de vista y aislamiento por cuenta (E18).
- Autocompletado accesible (E20).
- Editor seguro y cambios sin guardar (E24).
- Catálogo, procedencia y calidad nutricional (E54–E58, E68 como línea base archivada).
- Despensa y plan de cocina (E46/E48).
- Flujo transaccional de lista de compras (E61).
- Panel, plegado, cantidades, consumo y búsqueda (E63–E67).

Se corrigieron dos fixtures de auditoría que dependían de fechas de octubre de 2026: E48 ahora deja los lotes utilizables con vencimiento futuro y conserva un lote intencionalmente vencido; E61 selecciona la semana `2026-10-19` que corresponde a sus datos simulados. Son cambios en pruebas, no en la lógica de producción.

## Archivos modificados

- `js/73-nutrition-view-preferences-e18.js`: respeta la elección manual y detecta solo tarjetas/details realmente nuevos.
- `index.html`: actualiza la referencia de caché del script anterior a `?v=e69`.
- `tests/nutrition-view-preferences-e18.test.cjs`: añade regresiones de persistencia de elección manual, reconocimiento de nodos nuevos y versión de caché.
- `tests/e69_meal_details_toggle_browser_audit.py`: auditoría Chromium E69 nueva.
- `tests/e48_kitchen_planner_browser_audit.py`: datos de expiración independientes de la fecha de ejecución.
- `tests/e61_shopping_sync_transaction_browser_audit.py`: selecciona la semana que corresponde al fixture.

No se modificaron otros archivos de ejecución JavaScript, CSS o SQL. En particular, no se modificó ningún módulo de Entrenamiento.

## Validación

- Suite Node completa: 342/342.
- JavaScript: 90/90 archivos pasan `node --check`.
- Referencias locales CSS/JS en `index.html`: 233/233 válidas.
- IDs estáticos en `index.html`: 530/530 únicos.
- Auditoría E69: 32/32 en móvil (390 px), en el ancho de la captura del usuario (611 px), tablet (768 px) y escritorio (1366 px), en tema claro y oscuro.
- Regresiones: E15 (cuatro tamaños y acciones dinámicas, sin fallos), E16 8/8, E18 8/8, E20 7/7, E24 8/8, E44 12/12, E46 17/17, E48 18/18, E54 10/10, E55 12/12, E56 13/13, E57 15/15, E58 11/11, E61 17/17, E63 40/40, E64 24/24, E65 40/40, E66 80/80 y E67 96/96.
- E68 cuenta con su informe archivado de 112/112; no se declara una nueva ejecución E68 en esta etapa porque el reinicio de ese navegador de prueba excedió el tiempo disponible. Sus pruebas Node sí quedan incluidas en la suite actual.

## Integridad y límites

La comparación directa contra E68 confirma que:

- Los 89 archivos JavaScript distintos de `js/73-nutrition-view-preferences-e18.js` permanecen byte por byte iguales.
- Los 145 CSS permanecen byte por byte iguales.
- Los 45 SQL permanecen byte por byte iguales.
- El único cambio en `index.html` es la versión de caché del script de preferencias.

El manifiesto `E69-PROTEGIDOS.sha256` contiene hashes de los 279 archivos JS/CSS/SQL protegidos.

Las pruebas de navegador y Node usan DOM, proveedores y datos controlados. No certifican Supabase productivo, sus políticas RLS, credenciales, ni sincronización real entre dispositivos o cuentas. No se requiere migración SQL para E69. Antes de considerar cerrada la auditoría en producción, se debe probar la misma acción con una cuenta real y confirmar que la lista persiste tras recargar.

---

<!-- Archivo original: README-ETAPA-E70.md -->

## README-ETAPA-E70.md

# E70 — Auditoría de flujos y accesibilidad de la despensa

## Objetivo

Continuar la auditoría integral de Alimentación sobre la base E69, revisando los recorridos de despensa, recetas, plan de cocina, preparación con inventario y sincronización de compras. Añadir una mejora pequeña detectada durante la revisión: conservar el foco del teclado al cambiar de pestaña dentro de la despensa.

## Hallazgo y corrección

`js/66-nutrition-pantry.js` reconstruye los cuatro botones de pestaña cada vez que se cambia entre Inventario, Faltantes de compras, Uso de comidas y Movimientos. Al eliminar el botón que tenía el foco, el navegador podía dejar el foco en `body`, por lo que una persona que navega con teclado perdía la referencia de posición.

`showTab()` ahora detecta si la acción comenzó desde la navegación de pestañas y, después de recrearlas, devuelve el foco al botón activo con `focus({preventScroll:true})`. No modifica las consultas, cálculos, escrituras, RPC, inventario, preferencias, ni persistencia. La versión de caché de ese script se actualiza a `?v=e70` en `index.html`.

## Auditoría ejecutada

- Suite Node completa: 347/347.
- Sintaxis JavaScript: 90/90.
- Referencias locales CSS/JS en `index.html`: 233/233.
- IDs estáticos en `index.html`: 530, sin duplicados.
- E70 — navegación por teclado y foco de despensa: 7/7.
- E69 — plegado manual: 32/32.
- E20 — autocompletado accesible: 7/7.
- E24 — editor seguro: 8/8.
- E15 — panel/herramientas y tarjetas: cuatro anchos, sin fallos; 10/10 herramientas dinámicas.
- E46 — despensa y disponibilidad de recetas: 17/17.
- E48 — plan de cocina: 18/18.
- E51 — puente de plan de cocina a compras: 17/17.
- E52 — preparación de recetas y movimientos de inventario: 17/17.
- E53 — calidad de recetas y guardado: 7/7.
- E61 — sincronización transaccional de compras: 17/17.

Los tests E46/E48/E51/E52 validan además que las vistas previas no cambien stock antes de confirmar, que los productos manuales/comprados se preserven, que las respuestas ambiguas se puedan reintentar sin doble escritura y que los faltantes no produzcan inventario negativo. Las auditorías revisan tamaños de 320 a 1440 px donde corresponde.

## Archivos modificados

- `js/66-nutrition-pantry.js`: recuperación del foco después de reconstruir las pestañas.
- `index.html`: agrega la clave de caché `?v=e70` para el módulo de despensa.
- `tests/nutrition-pantry-keyboard-focus-e70.test.cjs`: pruebas contractuales del cambio.
- `tests/e70_pantry_keyboard_focus_browser_audit.py`: prueba real en Chromium con Supabase simulado.
- `tests/MANUAL-E70-FLOW-AUDIT-CHECKLIST.md`: comprobación manual recomendada.

No se agregaron CSS ni SQL. No se modificó ningún módulo de Entrenamiento.

## Integridad contra E69

- Un único archivo JavaScript existente cambiado: `js/66-nutrition-pantry.js`.
- Los otros 89 JavaScript permanecen idénticos.
- Los 145 CSS permanecen idénticos.
- Los 41 archivos `.sql` y los 4 documentos Markdown dentro de `sql/` permanecen idénticos (45 recursos en total).
- El cambio en `index.html` se limita a la versión de caché de `js/66`.
- `E70-PROTEGIDOS.sha256` contiene hashes de los 279 archivos JS/CSS/SQL sin cambios.

## Límites

Las pruebas automatizadas usan Chromium, DOM, mocks y datos controlados. No certifican la instancia real de Supabase, las políticas RLS, permisos, persistencia entre cuentas/dispositivos o la configuración de producción. No se requiere migración SQL para E70. Para cerrar la auditoría real, usar la checklist manual con una cuenta de prueba y verificar las operaciones de lectura/escritura desde Network/Supabase.

---

<!-- Archivo original: README-ETAPA-E71.md -->

## README-ETAPA-E71.md

# E71 — Acabado profesional de Alimentación: feedback y accesibilidad

## Objetivo

Cerrar la etapa de perfeccionamiento de Alimentación unificando los mensajes de estado que se muestran en Recetas, Despensa, vencimientos, Plan de cocina y Preparación de recetas. El cambio prioriza consistencia visual, contraste entre temas, adaptación responsive y anuncios accesibles, sin alterar las operaciones funcionales de esos módulos.

## Qué incorpora

La capa E71 normaliza seis contenedores existentes:

- `#e46RecipePantryStatus`
- `#e47RecipeExpiryStatus`
- `#e47RecipeExpiryInventoryStatus`
- `#e48KitchenStatus`
- `#e52PreviewStatus`
- `#e52RecipePrepStatus`

Los estados reconocidos son `neutral`, `loading`, `success`, `warning`, `error` y `empty`. Si el nodo ya expone `data-state` o `data-kind`, se respeta ese estado; en caso contrario, se clasifica su texto actual en español. Los cambios de texto y la inserción dinámica de los contenedores se observan sin sustituir los manejadores de los módulos originales.

Cada contenedor recibe una clase visual común, un estado `data-e71-state`, `role="status"`, `aria-live="polite"` y `aria-atomic="true"` si esos atributos no existían. En estado de carga se agrega `aria-busy="true"`; al finalizar se elimina. Los textos originales no se reescriben.

La hoja de estilos incluye colores con contraste específico para tema claro y oscuro, indicador de carga, `prefers-reduced-motion`, `forced-colors`, desbordamiento de texto seguro y espaciado móvil.

## Archivos

Nuevos:

- `js/90-nutrition-final-feedback-polish-e71.js`
- `css/146-nutrition-final-feedback-polish-e71.css`
- `tests/nutrition-final-feedback-polish-e71.test.cjs`
- `tests/e71_final_feedback_browser_audit.py`
- `tests/MANUAL-E71-FINAL-VALIDATION-CHECKLIST.md`
- `E71-VALIDACION.txt`
- `E71-PROTEGIDOS.sha256`
- `E71-INTEGRIDAD.sha256`

Integración:

- `index.html`: agrega las referencias a CSS146 y JS90 después de las etapas anteriores.
- `tests/e47_expiry_recipe_browser_audit.py`: la fixture usa fechas relativas a la fecha de ejecución (zona `America/Argentina/Cordoba`) en vez de fechas fijas ya vencidas. No modifica la lógica de producción de vencimientos.
- `README.md`: registra E71 como etapa actual.

No se modifican módulos de lógica de recetas, despensa, preparación o compras. No se agregan eventos de dominio, peticiones de red, escrituras, tablas, políticas ni migraciones SQL.

## Validación

- Suite Node completa: 353/353.
- Sintaxis JavaScript: 91/91.
- Referencias locales `href`/`src` de `index.html`: 236/236 resueltas.
- IDs estáticos de `index.html`: 530 únicos, sin duplicados.
- E71 — seis contenedores, seis estados, accesibilidad, transiciones dinámicas, contraste claro/oscuro y overflow en 320/390/768/1366 px: 80/80.
- E47 — vencimientos y filtro de recetas: 20/20.
- E46 — disponibilidad recetas/despensa: 17/17.
- E48 — plan de cocina: 18/18.
- E51 — puente plan de cocina/compras: 17/17.
- E52 — preparación transaccional e inventario: 17/17.
- E53 — calidad y guardado de recetas: 7/7.
- E61 — sincronización transaccional de compras: 17/17.
- E69 — plegado manual de detalles: 32/32.
- E70 — foco de teclado en despensa: 7/7.

Las diez auditorías de navegador anteriores suman 232 comprobaciones aprobadas. Los 90 archivos JavaScript, 145 CSS y 45 recursos SQL de E70 se compararon byte por byte con E71 y permanecen idénticos. E71 agrega un JavaScript y una hoja de estilos. No se modifica Entrenamiento.

## Límites y validación de producción pendiente

Las pruebas usan Chromium y proveedores/datos simulados. No prueban la instancia productiva de Supabase, las políticas RLS, permisos entre cuentas, ni la persistencia/sincronización entre dispositivos. No se ejecutó ninguna migración SQL. Para el cierre real, seguir `tests/MANUAL-E71-FINAL-VALIDATION-CHECKLIST.md` con una cuenta de prueba independiente.

---

<!-- Archivo original: README-CORRECCION-PERSISTENCIA-ENTRENAMIENTO.md -->

## README-CORRECCION-PERSISTENCIA-ENTRENAMIENTO.md

# Agenda FICH V98 — Corrección de persistencia de Entrenamiento

## Qué se corrigió

La restauración de la sesión se ejecutaba mientras la lista de ejercicios todavía podía estar vacía porque la consulta a Supabase seguía cargándose. La normalización de `actuals` interpretaba esa lista temporalmente vacía como una rutina sin ejercicios y truncaba los datos guardados. Por eso al abrir de nuevo la página los campos aparecían vacíos y solo se veían los valores de ejemplo como placeholders.

La corrección en `js/07-v31-training-persistence.js`:

- Conserva los `actuals` guardados si la lista de ejercicios aún no se cargó.
- Ya no recorta las entradas adicionales por una lista temporalmente incompleta.
- Normaliza los valores una vez que hay definiciones de ejercicios disponibles, sin borrar los datos guardados de los ejercicios que todavía no estén cargados.
- Recupera, cuando es posible, los campos del `fieldBackup` creado por la versión anterior, pero solo si los datos persistidos del ejercicio actual están vacíos. Los valores válidos existentes tienen prioridad.

## Qué se probó

Se probó el módulo real de persistencia en Chromium con una sesión preexistente en almacenamiento local y una lista de ejercicios inicialmente vacía, simulando la carga asíncrona del catálogo desde Supabase. Después de cargar el ejercicio, los campos de repeticiones, peso y RIR se restauraron exactamente. También se cambió el primer set, se cerró la vista y se volvió a abrir: los valores editados permanecieron. La prueba no produjo errores JavaScript.

Se verificó también la recuperación de respaldo anterior (`fieldBackup`) cuando `actuals` ya estaba vacío, así como la sintaxis de los 59 módulos JavaScript, las 80 hojas CSS, 518 IDs HTML únicos y 138 recursos locales sin faltantes.

## Instalación

Descomprimir el ZIP y subir todo su contenido al repositorio de GitHub Pages manteniendo la estructura de directorios. Esta corrección no requiere migraciones SQL nuevas. El cambio funcional está limitado a `js/07-v31-training-persistence.js`; Entrenamiento no requiere recreación de rutinas ni carga manual de datos para aplicar la corrección.

## Alcance de la verificación

Las pruebas se ejecutaron localmente con datos simulados y almacenamiento local; no fueron una prueba conectada a la cuenta real de Supabase. Se recomienda probar en el despliegue que ya se usa: escribir valores en varios sets, salir de la vista y recargar la página, y comprobar que los mismos valores vuelvan a aparecer.

---

<!-- Archivo original: README-live-summary.md -->

## README-live-summary.md

# Agenda FICH — Estado de la última mejora: E10

La versión conserva E1–E9 y agrega E10: acabado visual profesional acotado a Alimentación. `css/92-nutrition-professional-finish-e10.css` unifica contraste, sincronización, métricas, tarjetas, estados activos, foco de teclado y diálogos nutricionales, con variantes claro/oscuro y accesibilidad. Se actualiza `index.html` para cargar el nuevo CSS.

No requiere migración SQL ni cambia la lógica JavaScript. Se verificaron 83 pruebas automatizadas de Node, 68 archivos JavaScript sin errores de sintaxis, las auditorías de Chromium E6/E7 y 14 combinaciones visuales E10 de tema y viewport. El fixture es estático; la app todavía debe probarse en un teléfono físico y con sesión real de Supabase.

Para actualizar desde E9, reemplazá `index.html` y agregá `css/92-nutrition-professional-finish-e10.css`. Consultá `README-ETAPA-E10.md` y `tests/MANUAL-E10-VISUAL-POLISH-CHECKLIST.md`.

---

<!-- Archivo original: README-MENU-AGREGAR-ALIMENTOS.md -->

## README-MENU-AGREGAR-ALIMENTOS.md

# Agenda FICH V98 — Mejora del menú «Agregar alimentos»

Esta actualización se concentra en el modal de registro/edición de comidas. No agrega tablas ni requiere ejecutar migraciones SQL nuevas.

## Cambios

- Reorganiza el formulario en pasos: datos de la comida, selección de alimentos, revisión de la cantidad y nutrientes, y detalles finales.
- Mejora el aspecto del selector de alimentos, la búsqueda, el botón de alimento personalizado, recientes, favoritos y resultados del catálogo.
- La cantidad queda oculta hasta elegir un alimento; al seleccionarlo se muestra una ficha ordenada y el campo para ingresar gramos.
- Los detalles largos (ingredientes, categorías y etiquetas del producto) quedan plegados para que la cantidad y la acción «Agregar a esta comida» sean más fáciles de encontrar.
- La vista seleccionada se desplaza a la zona correcta y muestra inmediatamente cómo cambia el aporte nutricional con la cantidad.
- Mejora el uso en pantallas pequeñas y evita que los botones «Guardar comida» y «Cancelar» tapen resultados mientras el catálogo está abierto.
- Ajusta el contraste para modo oscuro y claro.

## Archivos modificados

- `index.html`: nuevo orden visual y carga de la hoja de estilos.
- `css/78-nutrition-food-entry.css`: estilos acotados al modal de Alimentación.
- `js/47-nutrition-food-catalog.js`: estado visual de selección, desplazamiento a la ficha del alimento y detalles adicionales plegables.

Los módulos específicos de Entrenamiento y las tablas de Supabase no se modificaron.

## Instalación

Descomprimí el ZIP y subí todo su contenido al repositorio de GitHub Pages, conservando las carpetas. No subas solamente `index.html`, porque carga hojas de estilo y módulos de `css/` y `js/`.

## Validación

La revisión estática valida la sintaxis JavaScript, los recursos locales y la unicidad de los identificadores HTML. La prueba de navegador usa una base Supabase simulada: confirma el recorrido visual, los cálculos por cantidad y el agregado al constructor, pero no reemplaza una comprobación contra la cuenta real ni una prueba en vivo de Open Food Facts.

---

<!-- Archivo original: README-NUTRITION-PRODUCTION-HARDENING.md -->

## README-NUTRITION-PRODUCTION-HARDENING.md

# Alimentación — Etapa A1: estabilización y diagnóstico

Esta entrega parte exclusivamente del ZIP original recibido para esta tarea. El alcance se limita a la lógica de Alimentación y a SQL/documentación de esa sección. No se editaron HTML, CSS, navegación, autenticación ni módulos específicos de Agenda o Entrenamiento.

## Cambios de esta etapa

- Serialización de guardados de alimentos detallados por cuenta y comida: dos guardados simultáneos ya no leen la misma versión y se pisan entre sí.
- Guardas de identidad por cuenta en lecturas/escrituras de alimentos, recetas, historial, búsqueda y operaciones nutricionales asíncronas. Una respuesta de una cuenta anterior no debe contaminar la interfaz de la sesión nueva.
- Cola de consumos pendiente aislada por usuario, sincronización de un solo proceso por cuenta y reintento si el estado de consumo se guardó pero falló el historial.
- El formulario de comida bloquea dobles envíos, informa fallos y deja la ventana abierta con la selección si los alimentos detallados no se sincronizan.
- La exportación pagina las tablas nutricionales y aborta si la sesión cambia. Si falla la lectura de alguna tabla necesaria, no genera un archivo parcial que pueda confundirse con una copia íntegra.
- La restauración de las operaciones nutricionales se detiene si cambia la cuenta durante una solicitud y usa el ID de la cuenta que inició esa restauración.
- La migración `08-nutrition-production-hardening.sql` valida tablas, columnas y policies permisivas requeridas antes de alterar RLS. Añade policies restrictivas con nombres nuevos, sin eliminar las policies permisivas que dan acceso, y un RPC transaccional para borrar una comida y sus detalles conjuntamente.
- `09-nutrition-audit-readonly.sql` inspecciona presencia de tablas, columnas, RLS, permisos, policies y restricciones sin leer filas personales ni cambiar la base.

## Orden de comprobación en Supabase

1. Ejecutar **solo** `09-nutrition-audit-readonly.sql` en SQL Editor y guardar sus resultados.
2. Confirmar que el esquema y las policies coincidan con las migraciones de Alimentación. Para esta versión deben existir las migraciones base `01`, `05`, `06` y `07`.
3. Solo si el diagnóstico confirma el esquema esperado, ejecutar `08-nutrition-production-hardening.sql`. El script aborta antes de cambiar nada si faltan tablas, columnas o policies permisivas base. No quitar estas validaciones para forzarlo.
4. Probar en cuentas de prueba distintas: comidas, alimentos propios, recetas, preferencias, consumos, historial, exportación y eliminación atómica de comida/detalles. También intentar consultas con el `user_id` de la otra cuenta; RLS debe impedir leer o alterar esos datos.
5. Probar reconexión con consumos pendientes y confirmar que el estado de sincronización no muestre éxito hasta que Supabase confirme también el historial.

## Pruebas locales ejecutadas

`tests/nutrition-stage-a.test.cjs` contiene seis pruebas con un cliente Supabase simulado: guardados simultáneos, cambio de cuenta durante una escritura, fallo de inserción, cambio de cuenta durante búsqueda externa, validaciones de la migración y cancelación de respaldos incompletos. También se verificó la sintaxis de JavaScript y CSS.

Las pruebas locales y los mocks **no sustituyen** la ejecución contra el proyecto real de Supabase, ni una prueba visual en celulares.

## Límites pendientes

- No se ejecutó ninguna migración contra tu Supabase real ni se probaron dos cuentas reales. No puedo certificar el aislamiento en producción hasta revisar el resultado del diagnóstico y probar permisos con cuentas de prueba.
- La eliminación de una comida y sus detalles queda atómica tras aplicar la migración 08. La restauración de una copia completa todavía usa varias solicitudes y no es una única transacción de base de datos; esa protección definitiva requiere una función transaccional del lado servidor diseñada y probada contra el esquema real. Hasta entonces, no uses “reemplazar” con la única copia de tus datos; primero ensayá en una cuenta de prueba.
- Las etapas B y C (unidades, crudo/cocido, edición más amplia, repetir días, CSV, estadísticas y pulido accesible) todavía no se implementaron; se posponen hasta cerrar la estabilidad de producción.

## Análisis del CSV real de Supabase y Etapa A2

El CSV exportado después de `09-nutrition-audit-readonly.sql` confirma:

- RLS está habilitado en las siete tablas revisadas. `FORCE ROW LEVEL SECURITY` está desactivado; la aplicación cliente usa los roles `anon`/`authenticated`, por lo que lo importante es que todas las operaciones cliente sigan protegidas por policies. A2 no activa FORCE RLS para no alterar innecesariamente el comportamiento de roles propietarios.
- `anon` tiene privilegios efectivos a nivel de tabla en las siete tablas consultadas. Aunque las policies actuales no muestran una policy permisiva de usuario anónimo, A2 revoca permisos innecesarios de `PUBLIC` y `anon` y da a `authenticated` solo lectura en `food_catalog` y CRUD en las seis tablas propias. `service_role` conserva permisos explícitos para uso de servidor; su clave nunca debe enviarse al navegador.
- Hay cuatro guards restrictivos duplicados con el mismo predicado: `nutrition_meals_account_scope_guard`, `nutrition_meal_items_account_scope_guard`, `user_foods_account_scope_guard` y `nutrition_preferences_account_scope_guard`. A2 solo los elimina si confirma que la policy canónica existe y es idéntica en tipo, alcance, comando y expresiones.
- `nutrition_meal_items.user_food_id` tiene FK a `user_foods(id)`, pero esa FK sola no asegura que ambos registros pertenezcan a la misma cuenta. A2 agrega guards restrictivos de INSERT/UPDATE para evitar nuevos vínculos entre cuentas; no cambia filas existentes.
- `nutrition_consumption_history` posee `UNIQUE (user_id, meal_item_id, consumed_date)`, y `user_foods` posee `UNIQUE (user_id, fingerprint)`, que ayudan a evitar duplicados por usuario.
- `nutrition_meal_items.meal_id` es `text` y no presenta una FK directa a `nutrition_meals.id` (UUID). No se convierte la columna ni se añade una FK a ciegas: primero se deben revisar los contadores de filas sin padre o con propietario discordante que devuelve `11-nutrition-integrity-audit-readonly.sql`.

### Procedimiento recomendado

1. Ejecutar `sql/11-nutrition-integrity-audit-readonly.sql` en SQL Editor y exportar la tabla de resultados. Solo entrega nombres de comprobaciones y contadores, no nombres de alimentos, IDs personales ni contenido de recetas.
2. Si los contadores `missing_parent`, `parent_owned_by_other_account` o `user_food_owned_by_other_account` son mayores que cero, detenerse y revisar esos casos antes de aplicar A2. No borrar datos automáticamente.
3. Si las anomalías de integridad son cero, revisar `anon_select` y permisos de `service_role`; luego ejecutar `sql/10-nutrition-supabase-findings-fix.sql` en Supabase. La migración hace comprobaciones previas y usa una transacción, pero la ejecución real solo queda confirmada cuando Supabase devuelve éxito.
4. Volver a ejecutar `sql/11-nutrition-integrity-audit-readonly.sql`; comprobar que los permisos de `anon` ya no estén y que la función de eliminación exista y solo sea ejecutable por los roles esperados.
5. Antes de usar con datos importantes, probar comidas, alimentos propios, recetas, preferencias, consumo/historial y borrar una comida en dos cuentas de prueba. El CSV de esquema no demuestra por sí mismo el aislamiento efectivo entre dos sesiones reales.

La Etapa A2 no modifica datos almacenados ni los módulos específicos de Agenda o Entrenamiento. Las migraciones y consultas SQL deben ejecutarse manualmente en el proyecto real; no se han aplicado desde aquí.

---

## AgendaFICH E83 — Alta de comidas simplificada

E83 facilita crear comidas desde cero: abre el catálogo al iniciar una comida nueva, permite incorporar varios ingredientes de forma consecutiva, limpia la vista de selección tras cada incorporación, mantiene el borrador y devuelve el foco/scroll al buscador. El botón “Agregar alimento” del constructor abre el catálogo si está cerrado y no lo vuelve a cerrar si está abierto. Se mantiene el requisito de equivalencias conocidas para ml, unidad y porción.

La capa se agregó en `js/96-nutrition-meal-entry-assistant-e83.js` y `css/157-nutrition-meal-entry-assistant-e83.css`. Los módulos históricos `js/47-nutrition-food-catalog.js` y `js/52-nutrition-meal-builder.js` permanecen idénticos a E82. No hay cambios SQL ni de Entrenamiento. Consultar `E83-VALIDACION.txt` y `tests/MANUAL-E83-ALIMENTACION-CHECKLIST.md`.

## E87 — Auditoría previa a producción de Alimentación

E87 congela los cambios funcionales y visuales para revisar el estado de seguridad e integridad antes de continuar agregando funciones. Se agregan SQL42 (metadatos de RLS, políticas, grants y RPC) y SQL43 (contadores agregados de referencias cruzadas e idempotencia, con tabla TEMP local a la sesión), junto con un protocolo de dos cuentas.

La suite Node completa dio **437/437** y los 13 controles estáticos E87 pasaron. Los 278 archivos protegidos de E72 siguen idénticos. No se modificaron `index.html`, JavaScript, CSS ni SQL históricos.

Hallazgos relevantes: E87-F01 (carrera potencial al cambiar de cuenta durante una actualización del controlador global, compartido con Entrenamiento), E87-F02 (creación de recetas sin clave idempotente propia), E87-F03 (error histórico de tipo en SQL39) y E87-F04 (cola offline parcial). E87-F01 queda sin corregir en esta etapa para no tocar el controlador compartido sin una regresión dedicada de Entrenamiento.

**Pendiente para cerrar producción:** ejecutar SQL42 y SQL43 en el Supabase real, revisar los CSV y completar las pruebas autenticadas de dos cuentas y sincronización. No se conectó ni escribió en Supabase desde este entorno.

## E87.3 — ACL predeterminadas de `postgres`

- Fuente: exportación SQL46 de 71 filas.
- Se confirma que `postgres` es el creador de las tablas de aplicación revisadas y que la sesión puede administrar sus propios defaults.
- Se detectan ACL predeterminadas amplias para `anon` y `authenticated` en tablas/secuencias creadas por `postgres`, y ACL administradas por `supabase_admin` que se dejan intactas.
- Se prepara SQL47 (transaccional, con preflight/postcheck) y SQL48 (solo lectura).
- La corrección no se ejecutó desde este entorno. E87 continúa abierta hasta ejecutar SQL47 en staging, obtener SQL48 sin `FAIL_*` y completar pruebas de dos cuentas/cambio de sesión.
