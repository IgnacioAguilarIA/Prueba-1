# Checklists manuales consolidadas

Documento consolidado generado al compactar E71. Cada sección conserva el nombre del archivo original para facilitar búsquedas.

---

<!-- Archivo original: tests/MANUAL-PANTRY-E3-CHECKLIST.md -->

## tests/MANUAL-PANTRY-E3-CHECKLIST.md

# Etapa E3 — checklist manual de despensa

## Antes de probar

1. En Supabase, confirmá que las etapas E2 estén instaladas: `nutrition_weekly_plan_items`, `nutrition_shopping_items` y las tablas de recetas utilizadas por la aplicación.
2. Exportá un respaldo de Alimentación y usá una cuenta de prueba para hacer los primeros ensayos.
3. Ejecutá `sql/23-nutrition-pantry.sql` en el SQL Editor de Supabase. Después ejecutá `sql/24-nutrition-pantry-postcheck.sql` y revisá que las tres tablas existan con RLS activo y las funciones estén concedidas solo a `authenticated`.
4. Publicá los archivos de runtime del paquete E3 y recargá la aplicación completamente.

## Pruebas funcionales

1. Abrí Alimentación → Despensa. Creá un lote de arroz de 500 g y verificá que aparezca en Inventario con la cantidad inicial.
2. Sumá 250 g y luego retirá 100 g. El stock esperado es 650 g. Abrí Movimientos y comprobá que se registraron los tres eventos con antes/después correctos.
3. Intentá retirar más cantidad de la disponible. Supabase debe rechazar la operación y el inventario no debe quedar negativo.
4. Creá un lote de leche de 0,5 L y planificá una receta que requiera 400 ml. En Faltantes debería calcular que no hace falta comprar leche. El inventario no debe descontarse por abrir esa vista.
5. Cambiá la necesidad a 700 ml: debe mostrar 200 ml como faltante. Generá la lista de compras y verificá que use el faltante, no la cantidad total.
6. Marcá el producto de la lista como comprado y aceptá agregarlo a la despensa. Debe aparecer como lote nuevo. Reintentá el mismo registro en un escenario de prueba: no debe duplicar la cantidad.
7. Cargá dos artículos con el mismo nombre pero estados crudo y cocido. El inventario de uno no debe cubrir la compra del otro. Repetí con gramos y mililitros.
8. Creá un lote vencido y otro que vence en los próximos siete días. La pantalla debe alertar y el lote vencido no debe reducir los faltantes.
9. En Uso de comidas, elegí una comida fechada con ingredientes y confirmá el uso. El sistema debe descontar lotes coincidentes (los que vencen antes primero), guardar los movimientos y mostrar cualquier ingrediente sin stock suficiente.
10. Volvé a confirmar la misma comida planificada. No debe descontar stock una segunda vez. Para corregir, registrá un movimiento explícito desde Ajustar stock.
11. Repetí la comprobación con una segunda cuenta autenticada. No deben verse ni modificarse artículos o movimientos de la primera cuenta.
12. Probá móvil: abrir/cerrar diálogo, teclado abierto, pestañas, formularios y botones táctiles.

## Reglas y límites intencionales

- Las existencias no se descuentan al planificar ni al generar la lista de compras.
- Solo al marcar una compra y aceptar se registra un lote de inventario. Si la cantidad o unidad de compra es desconocida, el sistema no inventa una cantidad.
- Solo se convierten g ↔ kg y ml ↔ L. Unidad/pieza, porción y paquete se mantienen separados; no hay conversión automática de volumen a masa.
- Las coincidencias de inventario requieren nombre, marca y preparación compatibles. No se adivina que un alimento con otro nombre o estado es equivalente.
- Los artículos vencidos y archivados no cubren necesidades. Los datos se conservan para consultar el historial.
- Cada comida fechada solo se puede descontar una vez automáticamente. La llamada de servidor es transaccional; si falla, no debería dejar una parte de los movimientos aplicados.
- Las pruebas locales no sustituyen la confirmación de RLS, RPC, transacciones y permisos reales en Supabase.

---

<!-- Archivo original: tests/MANUAL-RECIPES-E4A-CHECKLIST.md -->

## tests/MANUAL-RECIPES-E4A-CHECKLIST.md

# Checklist manual — Etapa E4A: recetas avanzadas

Realizar primero en una cuenta de prueba y con un respaldo recuperable.

## Supabase

- [ ] Ejecutar `sql/25-nutrition-recipes-advanced.sql` una sola vez, sin errores.
- [ ] Ejecutar `sql/26-nutrition-recipes-advanced-postcheck.sql`.
- [ ] Confirmar columnas `instructions`, `prep_time_minutes`, `cook_time_minutes` y `parent_recipe_id`.
- [ ] Confirmar que `nutrition_recipe_preparation_history` existe con RLS habilitado.
- [ ] Confirmar la policy de lectura del historial, limitada por `auth.uid() = user_id`.
- [ ] Confirmar `EXECUTE` para `authenticated` en `nutrition_record_recipe_preparation`.
- [ ] No deben aparecer permisos directos de `INSERT`, `UPDATE` o `DELETE` del historial para `authenticated`.

## Recetas e instrucciones

- [ ] Crear una receta con al menos tres ingredientes, pasos numerados, tiempo de preparación y tiempo de cocción.
- [ ] Guardar, cerrar, volver a abrir y comprobar que ingredientes, cantidades, pasos y tiempos persisten.
- [ ] Confirmar que una receta antigua sin instrucciones sigue apareciendo y puede editarse.
- [ ] Intentar guardar 41 pasos o un tiempo superior a 1440 minutos; la aplicación debe rechazar la entrada con un mensaje entendible.
- [ ] Comprobar en móvil que el editor sigue siendo legible con el teclado abierto.

## Variantes

- [ ] Crear una variante de una receta existente.
- [ ] Cambiar nombre, ingrediente o tiempo en la variante; confirmar que la original no cambió.
- [ ] Comprobar que la variante aparece identificada como derivada de la receta original.
- [ ] Con una segunda cuenta, intentar enlazar una receta propia a un `parent_recipe_id` de la primera cuenta; el servidor debe rechazarlo.
- [ ] Eliminar la receta original en la cuenta de prueba y comprobar que la variante sobrevive y su enlace padre queda vacío.

## Modo de cocina

- [ ] Abrir “Cocinar paso a paso”, avanzar y volver atrás; el contador y la barra de progreso deben coincidir con el paso actual.
- [ ] Terminar y volver a la lista de recetas.
- [ ] En navegador compatible con Wake Lock y contexto seguro, comprobar que se solicita mantener la pantalla activa.
- [ ] Salir del modo y confirmar que se libera la solicitud; en navegadores no compatibles, el modo debe seguir funcionando con un aviso.
- [ ] Verificar que la receta guardada no se modifica por navegar los pasos.

## Historial de preparaciones

- [ ] Registrar una preparación con fecha, porciones, peso final opcional y notas.
- [ ] Abrir el historial global y el historial de esa receta; confirmar que la entrada aparece con la fecha y los datos informados.
- [ ] Editar después la receta y verificar que la entrada histórica conserve los pasos, ingredientes y nutrientes de la versión preparada.
- [ ] Borrar la receta de prueba y verificar que la instantánea histórica continúe en el historial global.
- [ ] Simular un reintento con la misma `operation_key`: debe devolver el registro anterior sin crear otra fila.
- [ ] Confirmar que el historial no descuenta stock ni crea registros en el historial de consumo.
- [ ] Con la segunda cuenta, comprobar que no puede leer el historial ni registrar una preparación con el ID de receta de la primera cuenta.

## Regresión de Alimentación y otras secciones

- [ ] Crear, editar, eliminar y seleccionar alimentos para una comida.
- [ ] Abrir el planificador y la lista de compras de E2; comprobar que siguen cargando.
- [ ] Abrir la despensa E3; comprobar que stock y movimientos siguen cargando.
- [ ] Marcar un consumo real y verificar que el historial de consumo anterior sigue separado del historial de preparaciones.
- [ ] Probar inicio de sesión, navegación y las secciones Entrenamiento, Agenda y Calendario sin modificar sus datos.

---

<!-- Archivo original: tests/MANUAL-QUALITY-REPORT-E4B-CHECKLIST.md -->

## tests/MANUAL-QUALITY-REPORT-E4B-CHECKLIST.md

# Lista manual — E4B calidad nutricional e informes

Usá una cuenta de prueba y evitá modificar registros de producción para fabricar casos anómalos. Las alteraciones de valores para probar alertas deben hacerse en datos de prueba y luego descartarse.

## Instalación y regresión

- [ ] Subir los archivos `js/49-nutrition-persistence.js`, `js/65-nutrition-quality-report.js` y `css/88-nutrition-quality-report.css` conservando sus rutas.
- [ ] Confirmar que `index.html` continúa cargando `js/65-nutrition-quality-report.js` y `css/88-nutrition-quality-report.css`.
- [ ] Abrir Alimentación en computadora y teléfono; abrir el panel «Calidad y exportar» y cerrar con el botón, Escape y el control de cierre visual.
- [ ] Confirmar que no aparecen errores JavaScript y que el resto de las secciones sigue accesible sin cambios.

## Auditoría de datos

- [ ] Un alimento con valores completos y coherentes, procedencia identificada y fecha de verificación reciente no debe producir alertas innecesarias.
- [ ] Un alimento con un nutriente faltante debe mostrar qué dato falta y no convertirlo en cero.
- [ ] Un alimento de prueba con un valor negativo debe generar un hallazgo; el valor debe permanecer intacto.
- [ ] Un alimento con valores altos por 100 g debe recibir una advertencia, no bloquearse ni borrarse automáticamente.
- [ ] Un registro con estado `source_complete` y nutrientes faltantes debe marcarse como contradictorio.
- [ ] Un valor energético muy distinto de la estimación de macronutrientes debe mostrar una advertencia orientativa, explicando que no prueba por sí misma un error.
- [ ] Un alimento con procedencia no identificable debe producir un hallazgo.
- [ ] Revisar que la fecha de verificación se vea cuando está disponible y que la acción «Confirmé la etiqueta» explique que solo registra la confirmación del usuario.
- [ ] Exportar la auditoría CSV y comprobar que incluye hallazgos, detalles y filas explícitas para alimentos sin alertas.
- [ ] Exportar los alimentos CSV y comprobar que incluye el conteo y los títulos de las alertas.

## Filtros y comparación de períodos

- [ ] Seleccionar siete días y confirmar que el período de comparación cubre los siete días inmediatamente anteriores, sin solapamiento.
- [ ] Probar una semana con días sin registros: esos días deben verse como «Sin registros», nunca como consumo cero.
- [ ] Probar un día con calorías registradas en cero: el valor debe permanecer como cero.
- [ ] Probar un período donde una comida no tenga un nutriente. El total del período para ese nutriente no debe presentarse como completo; cualquier subtotal y promedio debe especificar cuántos días sí tenían datos.
- [ ] Confirmar que el porcentaje de cambio no se calcula si falta un total completo o si la base anterior es cero.
- [ ] Cambiar la categoría a Almuerzo y verificar que se filtren el resumen, la comparación y el CSV, incluyendo tanto datos históricos `lunch` como datos en español `almuerzo`.
- [ ] Probar Merienda, Cena, Colación, Pre/Post entrenamiento y Otra/sin categoría con registros de prueba.
- [ ] Cambiar fechas sin aplicar y comprobar que las exportaciones de historial y resumen queden desactivadas hasta recargar el período.
- [ ] Si falla la consulta del período anterior, confirmar que el informe actual sigue siendo útil y el error de comparación se informa explícitamente.

## Cuenta, fuente de datos y CSV

- [ ] Iniciar sesión con dos cuentas de prueba y verificar que cada informe muestra solo los datos de la cuenta activa.
- [ ] Cambiar de cuenta durante las pruebas y asegurarse de que no queden visibles los datos del usuario anterior.
- [ ] Exportar el historial filtrado y comprobar que la categoría y el período del nombre coinciden con lo mostrado.
- [ ] Abrir los CSV en un editor de texto y comprobar que los nombres que empiezan con `=`, `+`, `-` o `@` están neutralizados para evitar la interpretación como fórmula en una hoja de cálculo.
- [ ] Confirmar que los datos del catálogo y el historial no fueron modificados solo por visualizar o exportar el informe.

---

<!-- Archivo original: tests/MANUAL-E5-EXPORT-OFFLINE-CHECKLIST.md -->

## tests/MANUAL-E5-EXPORT-OFFLINE-CHECKLIST.md

# Lista manual de verificación — Etapa E5

Realizá estas pruebas con una cuenta de prueba y datos no sensibles.

## Instalación y alcance

- [ ] Reemplazar solamente `js/57-nutrition-account-sync.js`, `js/62-nutrition-week-planner-shopping.js`, `js/63-nutrition-week-plan-editor.js` y `js/66-nutrition-pantry.js`.
- [ ] Confirmar que no se ejecuta SQL para esta etapa.
- [ ] Abrir Alimentación, Entrenamiento, Agenda y Calendario; comprobar que siguen abriendo y cambiando de sección normalmente.

## Planificación fechada

- [ ] Abrir «Planificar semana», elegir una semana con comidas y pulsar «Exportar plan CSV».
- [ ] Abrir el CSV en una hoja de cálculo y verificar que hay una fila resumen por comida y filas separadas por ingrediente.
- [ ] Verificar que las notas, las categorías, las unidades, los estados crudo/cocido y los metadatos de receta aparecen en las columnas correctas.
- [ ] Probar una cantidad desconocida y confirmar que queda vacía y marcada como no definida, nunca convertida en cero.
- [ ] Cambiar a una semana sin datos o simular que la consulta falla. La exportación debe deshabilitarse; no debe descargar la semana anterior bajo la fecha nueva.
- [ ] Probar un título de comida que empiece con `=`, `+` o `@`; el CSV debe neutralizarlo como texto.

## Lista de compras y despensa

- [ ] Exportar una lista semanal y verificar categoría, producto, unidad y marca «comprado».
- [ ] En Despensa → Inventario, exportar con lotes activos y archivados y comprobar el estado de cada lote.
- [ ] En Despensa → Faltantes de compras, comprobar que se exportan las cantidades conocidas y que los valores desconocidos siguen marcados.
- [ ] En Despensa → Uso de comidas, comprobar que se exportan las instantáneas de los ingredientes de la semana activa.
- [ ] En Despensa → Movimientos, comprobar que el archivo se identifica como los últimos 100 movimientos.
- [ ] Introducir en notas o nombres de prueba texto que comience con `=`, `+`, `-` o `@`, y comprobar que el archivo neutraliza fórmulas al abrirlo en la hoja de cálculo.
- [ ] Confirmar que exportar no cambia cantidades, no marca artículos comprados y no registra consumo.

## Cuenta y conectividad

- [ ] Abrir la despensa con la cuenta de prueba A, cerrar sesión, entrar con la cuenta B y verificar que no se puede exportar la vista anterior antes de recargar la cuenta activa.
- [ ] Probar exportación en un teléfono, en orientación vertical y con el teclado cerrado; los botones deben poder alcanzarse y enfocarse.
- [ ] Desactivar la conexión y revisar que el estado distingue las operaciones locales de las que necesitan conexión para confirmar el guardado.
- [ ] Volver a conectar y comprobar el estado individual de cada operación; no asumir que todas las acciones se sincronizan automáticamente.

---

<!-- Archivo original: tests/MANUAL-WEEK-PLAN-D5-CHECKLIST.md -->

## tests/MANUAL-WEEK-PLAN-D5-CHECKLIST.md

# Lista de comprobación manual — Etapa D5

Usar primero una cuenta de prueba. No compartir claves ni datos personales.

1. Ejecutar `sql/19-nutrition-weekly-plan.sql` en Supabase SQL Editor. Debe terminar con `Success. No rows returned`.
2. Ejecutar `sql/20-nutrition-weekly-plan-postcheck.sql`. Confirmar: tabla del plan presente, RLS activado, `anon` y `PUBLIC` sin permisos, `authenticated` solo CRUD, política por cuenta presente y anomalías en cero.
3. Publicar los archivos del parche manteniendo las rutas. Recargar con conexión para que navegador/service worker reciban `js/63-nutrition-week-plan-editor.js` y `css/86-nutrition-week-plan-editor.css`.
4. En Alimentación, abrir `Planificar semana`, elegir una semana futura de prueba y pulsar `Copiar rutina habitual` si la semana está vacía. Confirmar que el mensaje de éxito aparece solo tras respuesta del servidor.
5. Editar horario/notas de una comida, recargar y confirmar persistencia. Luego cambiar de semana y volver: la planificación anterior debe seguir allí.
6. Añadir una comida manual sin plantilla; debe guardarse sin alterar la rutina habitual. Quitarla y verificar que no cambie el historial de consumos.
7. Abrir `Lista de compras` y elegir la misma semana; generar desde el plan fechado. Confirmar que solo se incluyan ingredientes detallados de esa semana. Una comida sin ingredientes debe seguir apareciendo en el plan, pero no generar ingredientes inventados.
8. Marcar producto como comprado, recargar y confirmar que sigue marcado. Volver a generar la lista y verificar que la marca se conserva y no se duplican claves. Añadir un producto manual y comprobar que también se conserva al regenerar.
9. Abrir la misma semana en otro dispositivo con la misma cuenta y comprobar que el plan y la lista coinciden.
10. Iniciar sesión con una segunda cuenta de prueba; no debe ver ni modificar el plan o la lista de la primera. Volver a la cuenta original y borrar solo los registros de prueba desde la interfaz.
11. Para comprobar el último estado de consumo, marcar/desmarcar un alimento, recargar y revisar historial sin duplicados. La prueba offline debe hacerse con una fila de prueba y confirmar que no se anuncia éxito antes de confirmación del servidor.

Si aparece un error, copiar el mensaje exacto y adjuntar el resultado CSV del SQL 20. Nunca compartir contraseñas, tokens, claves de sesión ni `service_role`.

---

<!-- Archivo original: tests/MANUAL-BARCODE-D6-CHECKLIST.md -->

## tests/MANUAL-BARCODE-D6-CHECKLIST.md

# Comprobación manual — Etapa D6

Esta etapa no necesita migración SQL nueva. Hacé estas pruebas en un entorno de prueba primero.

## Búsqueda por nombre
- Buscar un alimento con el nombre exacto: la coincidencia exacta debe aparecer antes de resultados aproximados.
- Probar un error pequeño de escritura (por ejemplo, omitir una letra): deben aparecer resultados similares si Open Food Facts devuelve datos.
- Cuando una misma ficha aparezca repetida con el mismo código, no debería mostrarse dos veces.
- Desconectar internet y comprobar que el buscador muestra el error apropiado sin bloquear los alimentos propios.

## Código de barras
- Abrir Alimentación → Buscar o elegir alimento → Escanear / ingresar código.
- Introducir un EAN/UPC conocido y confirmar que la ficha seleccionada coincide con el envase.
- Introducir un código inexistente: la aplicación debe informar que no lo encuentra sin añadir una comida automáticamente.
- Probar un código mal formado: debe explicar qué formato acepta.
- En navegador compatible y contexto HTTPS/localhost, permitir la cámara, escanear un envase y comprobar que la cámara se detenga tras detectar el código.
- Denegar el permiso de cámara (o usar un navegador sin `BarcodeDetector`): el ingreso manual debe continuar disponible.
- Cerrar el catálogo o enviar la página a segundo plano: la cámara debe detenerse.
- Probar un producto con nutrientes principales ausentes: debe mostrar cuáles faltan y no permitir sumarlo al registro ni guardarlo como si esos valores desconocidos fueran cero.
- Confirmar que seleccionar un producto no lo guarda ni lo añade automáticamente; las acciones requieren revisión y confirmación.

## Protección de otras funciones
- Registrar una comida de prueba con un producto completo y revisar sus totales.
- Abrir recetas, copiar día, planificar semana y lista de compras para comprobar que no hubo regresiones.
- Comprobar Agenda, Entrenamiento, autenticación y navegación, que no forman parte de los cambios D6.

La cámara requiere permisos y un contexto seguro. La información externa puede estar desactualizada o incompleta; cotejá siempre la etiqueta del envase antes de confirmar valores.

---

<!-- Archivo original: tests/MANUAL-E6-MOBILE-ACCESSIBILITY-CHECKLIST.md -->

## tests/MANUAL-E6-MOBILE-ACCESSIBILITY-CHECKLIST.md

# Agenda FICH — E6: checklist manual de móvil y accesibilidad

Esta etapa agrega ajustes responsive y táctiles de Alimentación. Las pruebas automatizadas y las vistas previas del navegador no reemplazan estas verificaciones en una instalación real.

## Dispositivos y tamaños sugeridos

- 320 × 740 px: teléfono estrecho.
- 360 × 800 px y 390 × 844 px: tamaños comunes de teléfono.
- 430 × 932 px: teléfono ancho.
- 768 × 1024 px: tableta en vertical.
- 844 × 390 px: teléfono en horizontal.
- 1366 × 768 px: computadora.

## Alimentación principal

- [ ] Los nombres de calorías, proteínas, carbohidratos y grasas no se superponen entre tarjetas en 320 px.
- [ ] Se pueden pulsar los siete días; ninguno queda fuera de pantalla.
- [ ] Las pestañas de comidas se ajustan a dos columnas y permiten leer sus textos.
- [ ] Los botones de objetivos, historial, agregar comida y acciones de cada comida se alcanzan sin toques demasiado precisos.
- [ ] Con Alimentación activa en móvil, el botón flotante global no cubre las tarjetas; «Agregar comida» sigue disponible.
- [ ] No aparece desplazamiento horizontal global. Los carruseles intencionales pueden desplazarse horizontalmente dentro de su propio contenedor.
- [ ] La navegación flotante inferior no oculta acciones importantes al final de la sección.

## Formularios y ventanas

- [ ] Abrir y cerrar Agregar comida y Objetivos.
- [ ] En un viewport bajo (por ejemplo, al aparecer el teclado), la acción «Guardar objetivos» se mantiene visible y los campos pueden recorrerse.
- [ ] En móvil, los formularios se colocan como hoja inferior y su contenido se puede recorrer hasta el último campo y botón.
- [ ] Con el teclado abierto, el campo activo y el botón Guardar siguen localizables. Probar también Safari en iOS si es un dispositivo de destino.
- [ ] La cabecera y el botón de cierre siguen visibles al desplazarse.
- [ ] Probar recetas avanzadas, despensa, plan semanal, lista de compras, escáner e informes.
- [ ] Rotar el teléfono con un modal abierto y comprobar que se puede seguir cerrando y guardando.

## Accesibilidad

- [ ] Recorrer controles con teclado físico: el foco es visible y el orden es lógico.
- [ ] Probar lectura por voz en títulos, campos, botones de cierre y estados de guardado.
- [ ] Aumentar zoom/tamaño de texto y comprobar que no se recorten acciones.
- [ ] Probar modo claro/oscuro, movimiento reducido y, cuando corresponda, alto contraste.
- [ ] Verificar que los errores se explican mediante texto y no únicamente con colores.

## Persistencia y regresión

- [ ] Guardar una comida, cerrar el diálogo, recargar y confirmar que sigue presente.
- [ ] Abrir una segunda sección y volver a Alimentación; no debe cambiar la sección por sí sola ni perder el día seleccionado.
- [ ] Ejecutar los flujos de recetas, planificador, compras, despensa y exportación con una cuenta de prueba.
- [ ] Confirmar manualmente que Entrenamiento, Agenda, Calendario y autenticación conservan su comportamiento previo.

## Auditoría automatizada E6

La medición estática en Chromium pasó 7 viewports (320, 360, 390, 430, 768, 844 apaisado y 1366 px de ancho) y un viewport de altura reducida 320×400. El resultado reproducible está en `tests/artifacts/e6/viewport-audit.json`. Esta evidencia no marca como completada la lista manual ni sustituye pruebas en un dispositivo físico.

## Registro de resultados

Anotar dispositivo/navegador, ancho × alto, resultado, pasos para reproducir el fallo y una captura si se detecta un problema.

---

<!-- Archivo original: tests/MANUAL-QUALITY-REPORT-D7-CHECKLIST.md -->

## tests/MANUAL-QUALITY-REPORT-D7-CHECKLIST.md

# Prueba manual D7 — procedencia y CSV

Realizar tras ejecutar `sql/21-nutrition-quality-provenance.sql` y publicar D7. Preferir una cuenta de prueba.

1. Abrir Alimentación → **Calidad y exportar**. Confirmar que el informe carga sin errores y muestra estados diferentes para registros anteriores, cargas manuales y productos de fuente externa.
2. Abrir un alimento guardado que se pueda revisar con su etiqueta. Comparar nombre, marca, porción y valores. Usar **Confirmé la etiqueta** solo si efectivamente se revisaron esos datos; comprobar que el estado y la fecha de verificación se guardaron después de actualizar el informe.
3. Exportar alimentos a CSV y abrirlo en una hoja de cálculo. Confirmar que los nombres con comas, comillas, tildes o caracteres de fórmula no se interpretan como fórmulas.
4. Exportar el historial a CSV. Verificar fecha, comida, cantidad/unidad, nutrientes, procedencia y el estado de calidad de la instantánea guardada.
5. Probar con historial mayor a 500 registros, si lo hay, y confirmar que el CSV incluye registros de más de una página sin duplicados.
6. Cerrar sesión o cambiar de usuario con una lista de prueba; el informe debe fallar de forma segura y no mostrar datos de la cuenta anterior.
7. Confirmar que los consumos históricos no cambian solo porque se marque como verificado el alimento propio actual.

Los valores `legacy_unverified` no deben reinterpretarse como verificados automáticamente. La acción de verificación registra una confirmación explícita del usuario, no una certificación independiente.

---

<!-- Archivo original: tests/MANUAL-QUICK-REGISTRATION-E7-CHECKLIST.md -->

## tests/MANUAL-QUICK-REGISTRATION-E7-CHECKLIST.md

# Checklist manual E7 — Registro rápido de Alimentación

Usar una cuenta de prueba y alimentos de prueba; no probar la primera restauración ni borrar datos reales durante esta verificación.

- [ ] Añadir un alimento con cantidad personalizada, por ejemplo 65 g, y guardar la comida.
- [ ] Abrir otra comida y usar `Agregar 65 g` en Recientes. Confirmar que se agregue una sola vez al borrador.
- [ ] Comprobar que calorías, proteínas, carbohidratos y grasas se recalculen según la instantánea del alimento.
- [ ] Confirmar que el mensaje aclare que se trata de un borrador y que aún hay que guardar la comida.
- [ ] Guardar y recargar; confirmar persistencia de la comida y de sus nutrientes.
- [ ] Repetir con un alimento que use ml, unidad o porción y que tenga una equivalencia fiable configurada.
- [ ] Probar un producto con nutrientes incompletos: el atajo no debe agregarlo ni convertir los datos ausentes en cero; debe permitir revisar los datos.
- [ ] Probar una unidad que ya no esté disponible o sin equivalencia: debe fallar de forma segura y solicitar revisión manual.
- [ ] Añadir/quitar favoritos y confirmar que se conserva la cantidad/unidad de la última operación cuando corresponda.
- [ ] Cambiar de cuenta e iniciar sesión con otra: confirmar que no aparezcan los accesos de la cuenta anterior.
- [ ] En móviles de 320–390 px, probar los tres botones de cada tarjeta con el dedo y confirmar que el texto no se corte ni provoque desplazamiento horizontal.
- [ ] Confirmar que Entrenamiento, Agenda, Calendario, navegación y autenticación no hayan cambiado.

---

<!-- Archivo original: tests/MANUAL-MEAL-SAVE-E8-CHECKLIST.md -->

## tests/MANUAL-MEAL-SAVE-E8-CHECKLIST.md

# E8 — checklist manual de guardado y recuperación

## Preparación segura

- Usar una cuenta de prueba y el mismo navegador/dispositivo.
- Confirmar que hay una copia de seguridad recuperable.
- Ejecutar `sql/27-nutrition-meal-save-idempotency.sql` una sola vez y revisar `sql/28-nutrition-meal-save-idempotency-postcheck.sql`.

## Pruebas

1. Crear una comida nueva con uno o más alimentos estructurados y guardarla. Verificar que aparece una sola fila en `nutrition_meals`, con un `save_request_id` UUID, y que los detalles aparecen en `nutrition_meal_items`.
2. Pulsar Guardar repetidamente mientras se guarda. Debe bloquearse el doble envío y quedar una sola comida.
3. Con una cuenta de prueba, activar/desactivar la conexión o usar DevTools para simular una respuesta interrumpida al guardar. No hacerlo con datos importantes. Reintentar manteniendo la ventana abierta: la misma clave no debe duplicar la comida.
4. Repetir en una comida de prueba y recargar/cerrar el navegador después de un intento cuyo resultado no quedó claro. Al abrir “Agregar comida” para el mismo día y la misma cuenta, debe ofrecer recuperar el borrador anterior. Aceptar y volver a guardar; la comida debe quedar una sola vez y debe conservar los alimentos estructurados.
5. Una vez confirmado el guardado completo, abrir otra comida nueva el mismo día. No debe ofrecer el borrador anterior; se debe permitir un nuevo UUID.
6. Cambiar de cuenta mientras el formulario está abierto. El envío desde el formulario anterior debe bloquearse y no asociar su borrador a la cuenta nueva.
7. Provocar un error al guardar los alimentos estructurados después de confirmar la comida principal. La interfaz debe conservar el borrador y permitir reintentar sin crear una segunda comida.
8. Revisar el postcheck: RLS activo, índice único válido, permisos de SELECT/INSERT/UPDATE de `authenticated`, cero claves duplicadas.
9. Abrir Entrenamiento, Agenda y Calendario y confirmar que el comportamiento y la navegación siguen igual.

## Criterio de aprobación

No basta con que el mensaje diga “guardado”: verificar filas reales en Supabase después de cada escenario, incluyendo el mismo `id` al reintentar una clave y exactamente una fila por operación. El desarrollo local no puede certificar esta prueba de producción.

---

<!-- Archivo original: tests/MANUAL-QUALITY-REPORT-D8-CHECKLIST.md -->

## tests/MANUAL-QUALITY-REPORT-D8-CHECKLIST.md

# D8 — lista de prueba funcional en navegador

Esta etapa no requiere migración SQL nueva. El CSV del SQL 22 no mostró problemas de procedencia en los contadores revisados; se recomienda probar con datos de prueba y no alterar registros reales innecesariamente.

## Informe por período

1. Abrí Alimentación → «Calidad y exportar». El rango inicial debe abarcar los últimos 30 días locales.
2. Confirmá que el informe muestra el número de alimentos propios y los consumos del rango seleccionado.
3. Elegí un rango de 7 días y pulsá «Aplicar período». Comprobá que el historial se actualice y que el nombre del CSV incluya esas fechas.
4. Cambiá las fechas sin pulsar «Aplicar período». Las exportaciones de historial/resumen diario deben quedar deshabilitadas y mostrarse un aviso de que hay que aplicar el período.
5. Intentá una fecha inicial posterior a la final y un rango mayor a 366 días. Debe mostrarse un error y no debe quedar visible un resumen anterior como si correspondiera al rango inválido.

## Interpretación de datos

6. En un rango con un día sin entradas, la columna de estado debe decir «Sin registros» y las cantidades numéricas deben quedar en blanco.
7. Si hay un registro cuyos nutrientes realmente son cero, debe aparecer «Con registros» y el valor `0`, no un campo vacío.
8. Si falta un dato nutricional en una instantánea histórica, ese nutriente debe quedar sin total numérico y aumentar el contador de registros incompletos.

## Exportaciones

9. Exportá el historial y comprobá fecha, comida, alimento, cantidad/unidad, procedencia, estado de calidad, preparación y nutrientes faltantes.
10. Exportá el resumen diario y comprobá que haya una fila por cada fecha del rango, incluidos los días sin registros.
11. Exportá alimentos y verificá procedencia/URL/estado de calidad. El CSV debe abrirse sin que valores de texto sean interpretados como fórmulas.

## Producción

12. Realizá una prueba de lectura con la cuenta de prueba, y si tenés dos cuentas autorizadas, verificá que cambiar de cuenta no mantenga los resultados anteriores.
13. Recargá la página; revisá que no se cambien los datos ni el historial. Esta etapa no escribe ni modifica filas nutricionales.

---

<!-- Archivo original: tests/MANUAL-INTEGRATED-E9-CHECKLIST.md -->

## tests/MANUAL-INTEGRATED-E9-CHECKLIST.md

# Etapa E9 — checklist manual de integración y recuperación

> Ejecutá estas pruebas con una cuenta de prueba y datos descartables. No las uses inicialmente con información importante. E9 no requiere una migración SQL nueva, pero sí requiere E8 (SQL 27) instalado y validado (SQL 28).

## A. Guardado principal y detalle de alimentos

- [ ] Crear una comida con dos alimentos detallados, guardarla y recargar. Deben recuperarse la comida y ambos alimentos, una sola vez.
- [ ] Editar la comida y cambiar cantidad/unidad de un alimento. Guardar y recargar; verificar que quede la nueva selección sin entradas repetidas.
- [ ] Abrir el formulario, agregar alimentos y cambiar de cuenta antes de guardar. El formulario debe rechazar el envío bajo la sesión nueva.
- [ ] Simular o probar desconexión entre la confirmación de la comida y el guardado de sus detalles. La interfaz debe informar que la comida principal existe pero el detalle no quedó confirmado; no debe mostrar éxito completo.

## B. Duplicar comida

- [ ] Duplicar una comida con ingredientes, cambiar día, tipo y horario; comprobar que la original no cambia.
- [ ] Confirmar que los alimentos de la copia se inician con `consumed=false` y `consumed_at=null`.
- [ ] Si se pierde la respuesta durante la copia, dejar que la ventana mantenga el error, volver a intentar con la misma operación y comprobar que no aparece una segunda comida.
- [ ] Recargar antes de reintentar y abrir de nuevo la duplicación de la misma comida de origen. El diálogo debe recuperar el destino guardado en el diario; los campos quedan bloqueados hasta completar el intento.
- [ ] Intentar iniciar una duplicación diferente mientras hay otra pendiente. La aplicación debe advertir el conflicto y no reemplazar el diario.

## C. Repetir un día

- [ ] Copiar un día con varias comidas y confirmar que el plan origen no se modifica.
- [ ] Si el destino ya tiene comidas, confirmar que se agregan copias sin eliminar ni sobrescribir las existentes.
- [ ] Simular pérdida de respuesta tras guardar una comida del lote. Reabrir «Repetir un día»: origen y destino deben recuperarse y el reintento no debe duplicar la fila ya guardada.
- [ ] Provocar un error al guardar detalles de una copia. Verificar que el lote permanezca pendiente y que la app no haga una limpieza automática incierta.
- [ ] Confirmar que las comidas copiadas no crean registros de consumo en el historial ni descuentan existencias de la despensa.

## D. Deshacer eliminación

- [ ] Eliminar una comida con varios alimentos y pulsar «Deshacer» dentro del plazo disponible.
- [ ] Verificar que se restauren la comida y los alimentos con los IDs originales.
- [ ] Si una respuesta de restauración se pierde después de que Supabase haya escrito, pulsar «Reintentar restauración». La segunda ejecución debe detectar las filas ya restauradas y no duplicarlas ni borrarlas para compensar.
- [ ] Si ya existe una fila con el mismo ID pero datos diferentes, comprobar que la aplicación se detenga y no sobrescriba ese registro.

## E. Cuentas y regresión

- [ ] Con dos cuentas de prueba, cambiar de cuenta durante la carga o guardado. Ninguna operación debe continuar bajo la cuenta nueva.
- [ ] Probar creación, edición, consumo, desmarcado, historial, recetas, lista de compras y despensa después de las operaciones anteriores.
- [ ] Confirmar que Entrenamiento, Agenda, Calendario, autenticación y navegación siguen funcionando.
- [ ] Revisar consola del navegador y resultados de SQL 28 después de crear una comida nueva; `save_request_id` debe asignarse a los nuevos registros.

## Qué registrar si falla

Anotá el paso, la cuenta de prueba (sin compartir contraseñas ni tokens), el mensaje exacto y el ID de la comida si aparece. No repitas una operación que quedó en estado incierto con una clave nueva. Primero reanudá la operación pendiente o verificá el registro en Supabase.

---

<!-- Archivo original: tests/MANUAL-E10-VISUAL-POLISH-CHECKLIST.md -->

## tests/MANUAL-E10-VISUAL-POLISH-CHECKLIST.md

# Checklist manual E10 — acabado visual de Alimentación

Probar con cuenta de prueba, sin datos importantes.

## Tema y jerarquía
- [ ] Abrir Alimentación en tema oscuro: el estado de sincronización debe integrarse con el panel, no parecer una pastilla blanca aislada.
- [ ] Cambiar al tema claro: texto secundario, bordes, métricas y tarjetas mantienen contraste legible.
- [ ] Seleccionar diferentes días y tipos de comida: el estado activo es claro y no depende solamente del color.
- [ ] Confirmar que los números largos, los títulos y los nombres extensos se envuelven sin salir de sus tarjetas.

## Operaciones
- [ ] Abrir y cerrar el editor de comida; revisar el foco del teclado.
- [ ] Abrir objetivos, historial, recetas, planificador semanal, informe y despensa; comprobar que el estilo es consistente y los botones siguen funcionando.
- [ ] Verificar visualmente los estados de guardado pendiente, confirmado y error. No simular un estado confirmado si la operación no se guardó realmente.

## Dispositivos
- [ ] Probar a 320, 360, 390 y 430 px de ancho.
- [ ] Probar tableta y orientación horizontal.
- [ ] Probar navegación con teclado y preferencia de movimiento reducido.
- [ ] Comprobar alto contraste si el sistema operativo lo admite.
- [ ] Probar en un teléfono físico: esta etapa solo incluye navegador simulado.

## No regresión
- [ ] Confirmar que Entrenamiento, Agenda y Calendario conservan su estilo y comportamiento.
- [ ] Confirmar que no se requiere migración SQL.

---

<!-- Archivo original: tests/MANUAL-E11-PREMIUM-DESIGN-CHECKLIST.md -->

## tests/MANUAL-E11-PREMIUM-DESIGN-CHECKLIST.md

# Checklist manual E11 — diseño premium de Alimentación

Probar primero con una cuenta de prueba.

## Apariencia
- [ ] Tema oscuro: encabezado, estado de sincronización, resumen, métricas, objetivos y tarjetas mantienen jerarquía y contraste.
- [ ] Tema claro: los fondos planificados y consumidos se distinguen sin perjudicar la lectura.
- [ ] La acción «Agregar comida» es más prominente que Objetivos e Historial.
- [ ] Seleccionar otros días y tipos de comida mantiene el estado activo visible.
- [ ] Las tarjetas largas, los valores extensos y los nombres de alimentos no se salen de sus contenedores.
- [ ] Las acciones de cada comida siguen siendo visibles y utilizables.

## Responsive y accesibilidad
- [ ] Teléfono a 320, 360, 390 y 430 px.
- [ ] Tableta a 768 px y orientación horizontal a 844 × 390.
- [ ] Escritorio a 1366 px o más.
- [ ] Navegación inferior no tapa botones de las tarjetas.
- [ ] Probar teclado, foco visible, zoom, movimiento reducido y alto contraste.

## Regresión
- [ ] Abrir y guardar una comida de prueba.
- [ ] Abrir Objetivos, Historial, Recetas, Planificador, Informes y Despensa.
- [ ] Confirmar que el estado de sincronización refleja lo que realmente sucede.
- [ ] Visitar Entrenamiento, Agenda y Calendario y confirmar que conservan su aspecto y funcionamiento.

---

<!-- Archivo original: tests/MANUAL-BROWSE-FILTERS-E12-CHECKLIST.md -->

## tests/MANUAL-BROWSE-FILTERS-E12-CHECKLIST.md

# Checklist manual — Etapa E12

Realizar con una cuenta de prueba y sin datos importantes.

## Mis recetas

- [ ] Abrir “Mis recetas” con al menos cinco recetas de prueba.
- [ ] Buscar un término con acentos (por ejemplo, `garbánzo`) y comprobar que encuentra ingredientes cuyo nombre se guarda como `garbanzo`.
- [ ] Buscar una palabra que aparezca en las instrucciones o notas, no solo en el título.
- [ ] Filtrar “Con instrucciones”, “Sin instrucciones”, “Variantes” y “Recetas originales”.
- [ ] Limpiar filtros y confirmar que se muestra el conjunto completo.
- [ ] Editar, agregar a una comida y eliminar una receta tras filtrar; confirmar que se actúa sobre la receta correcta y que no se modifica otra receta oculta.
- [ ] Probar en teléfono estrecho y comprobar que los campos y el botón Limpiar siguen visibles y se puede desplazar el diálogo.

## Mis alimentos

- [ ] Abrir Mis alimentos con alimentos de distintos estados.
- [ ] Buscar por nombre y marca, probando mayúsculas y acentos.
- [ ] Filtrar por crudo, cocido, preparado y sin especificar.
- [ ] Comprobar el mensaje cuando no hay coincidencias y usar Limpiar.
- [ ] Editar o eliminar un alimento con los filtros activos; confirmar que se aplica al artículo elegido.

## Historial de consumo

- [ ] Consultar 7, 30 y 90 días.
- [ ] Buscar por nombre del alimento, nombre de comida, marca y fecha.
- [ ] Filtrar por varias categorías; comprobar que los alias antiguos en español se clasifican correctamente.
- [ ] Confirmar que los totales por día corresponden solo a los registros visibles tras el filtro.
- [ ] Confirmar que “sin resultados” no se presenta como “no hay historial” cuando sí existen registros sin filtrar.
- [ ] Limpiar filtros y confirmar que reaparecen los registros del período.

## Regresión y privacidad

- [ ] Cambiar de usuario y abrir Mis recetas/Mis alimentos; no debe mostrarse contenido de la cuenta anterior mientras se carga la nueva.
- [ ] Confirmar que utilizar búsqueda y filtros no guarda, elimina ni cambia los datos.
- [ ] Confirmar que planificación, compras, despensa, registro de consumos e informes siguen funcionando.
- [ ] Confirmar que Entrenamiento, Agenda, Calendario, autenticación y navegación siguen funcionando como antes.

---

<!-- Archivo original: tests/MANUAL-GUIDED-LAYOUT-E13-CHECKLIST.md -->

## tests/MANUAL-GUIDED-LAYOUT-E13-CHECKLIST.md

# Pruebas manuales E13 — Alimentación guiada

Hacer estas comprobaciones primero con una cuenta de prueba y, de ser posible, en un teléfono real.

- [ ] En un teléfono, al entrar en Alimentación se ve claramente “Agregar comida” y “Más herramientas”, sin mostrar todos los botones secundarios de golpe.
- [ ] Al tocar “Más herramientas” aparecen Objetivos, Historial, plan semanal, compras, despensa e informes que estén instalados; sus botones siguen abriendo las funciones existentes.
- [ ] El resumen del día conserva la fecha/día, el número de comidas y las barras de progreso.
- [ ] “Ver detalle nutricional” abre/cierra los nutrientes planificados y consumidos; los valores no se modifican al plegarlo.
- [ ] “Objetivos del día” abre/cierra el progreso de objetivos; “Configurar objetivos” sigue abriendo el editor original.
- [ ] Los tipos de comida se pueden desplazar horizontalmente con el dedo, y cada pestaña sigue seleccionando la categoría correcta.
- [ ] Si no hay comidas y la cuenta no tiene comidas conocidas en caché, se muestra la guía y no un segundo mensaje vacío duplicado.
- [ ] El botón “Agregar comida a este día” abre el formulario original con el día y tipo de comida elegidos.
- [ ] En un día vacío de una cuenta con comidas guardadas en otros días, no vuelve a aparecer la guía de primera vez; se ve el estado vacío normal.
- [ ] Después de agregar una comida, la guía desaparece y se visualiza la tarjeta.
- [ ] En escritorio las métricas y los objetivos siguen expandidos y todas las herramientas permanecen visibles.
- [ ] Probar tema claro y oscuro; no debe aparecer desplazamiento horizontal accidental.
- [ ] Probar los tamaños 320, 390 y 430 px, además de tableta y escritorio; comprobar que la navegación flotante no impida utilizar botones.
- [ ] Repetir la apertura/cierre de los detalles y cambiar día/categoría varias veces; el guardado, historial y cálculo de macros deben conservar su comportamiento anterior.

---

<!-- Archivo original: tests/MANUAL-FEEDBACK-STATES-E14-CHECKLIST.md -->

## tests/MANUAL-FEEDBACK-STATES-E14-CHECKLIST.md

# Lista de prueba manual — E14

Realizá estas comprobaciones con una cuenta de prueba antes de dar E14 por validada en producción.

## Carga diaria

- [ ] Abrí Alimentación con conexión y cambiá entre dos días. La carga muestra un indicador breve y luego la lista correcta.
- [ ] Desconectá Internet y cambiá de día. Debe aparecer «No pudimos cargar tus comidas», sin mostrar el estado vacío ni la guía de primera comida como si no hubiera datos.
- [ ] Si había comidas guardadas localmente, el mensaje debe aclarar que pueden estar desactualizadas.
- [ ] Volvé a conectarte y tocá «Reintentar». Debe volver a cargar el mismo día y retirar el aviso únicamente cuando la consulta tenga éxito.
- [ ] Cambiá de cuenta con un aviso visible. El reintento no debe mezclar datos de la cuenta anterior.

## Estados en herramientas

- [ ] Abrí Mis recetas, Mis alimentos, Historial y Estadísticas con conexión. Los estados «Cargando…» se reemplazan por resultados o estados vacíos claros.
- [ ] Simulá temporalmente un error de conexión en una herramienta compatible. El estado debe verse como error y ofrecer «Reintentar» solo si existe una acción de recarga segura.
- [ ] Tocá el reintento una vez y comprobá que no duplica registros ni hace dos consultas simultáneas visibles.
- [ ] Limpiá una búsqueda sin resultados. El estado vacío debe distinguirse del error de conexión.

## Móvil y accesibilidad

- [ ] Probá con un ancho cercano a 320 px y otro cercano a 390 px. No debe aparecer scroll horizontal accidental.
- [ ] El botón de reintento debe medir al menos 44 px de alto en móvil.
- [ ] Navegá por teclado y verificá el foco visible.
- [ ] Con movimiento reducido activado, el indicador no debe seguir animándose.
- [ ] Cambiá a Entrenamiento, Agenda y Calendario: sus estados visuales deben permanecer como antes.

## Límites de validación

- [ ] No dar por aprobada la etapa solo con las capturas estáticas: confirmar al menos un guardado/carga real con Supabase.
- [ ] No ejecutar ninguna migración SQL para E14; esta etapa es de interfaz y manejo del estado de carga.

---

<!-- Archivo original: tests/MANUAL-TASK-HUB-E15-CHECKLIST.md -->

## tests/MANUAL-TASK-HUB-E15-CHECKLIST.md

# E15 — Pruebas manuales

Probar primero con una cuenta de prueba y después con el uso normal.

## Centro «Más herramientas»
- [ ] En un celular, solo «Agregar comida» y el acceso «Más herramientas» se ven en la cabecera inicial.
- [ ] Al abrir «Más herramientas» se muestran las categorías Planificar, Preparar, Organizar y Consultar.
- [ ] «Mis recetas» abre la lista de recetas existente.
- [ ] Objetivos, historial, estadísticas, calidad/informes, planificación semanal, copiar día, compras y despensa siguen abriendo sus pantallas existentes.
- [ ] El contador refleja la cantidad de botones disponibles.
- [ ] Si se inicializa una herramienta después de abrir Alimentación (por ejemplo tras cambiar sesión), aparece en el grupo correcto y conserva su acción.
- [ ] Al cerrar el apartado, no ocupa espacio con los grupos.

## Tarjetas de comidas
- [ ] En celular se ven nombre, resumen breve, calorías conocidas y botones de acción.
- [ ] «Ver ingredientes, notas y nutrientes» expande y contrae los detalles.
- [ ] En escritorio el detalle comienza visible.
- [ ] Editar abre la comida correcta.
- [ ] Eliminar sigue mostrando la confirmación habitual y elimina solo la comida elegida.
- [ ] Los botones de duplicar y el panel de consumo de ingredientes siguen funcionando.
- [ ] Las comidas antiguas sin ingredientes detallados siguen pudiéndose editar.
- [ ] Los alimentos con datos incompletos no se convierten en nutrientes cero por este cambio visual.

## Responsive y accesibilidad
- [ ] Probar 320, 390, 768 y 1366 px; no debe aparecer scroll horizontal.
- [ ] En teléfono/tableta táctil, las acciones principales son fáciles de tocar (objetivo mínimo de 44 px).
- [ ] Tab y Shift+Tab muestran el foco visible.
- [ ] Probar tema claro y oscuro.
- [ ] Con preferencia de movimiento reducido, los cambios no dependen de animaciones.

## Alcance
- [ ] Entrenamiento, Agenda y Calendario se comportan como antes.
- [ ] No se ejecuta SQL ni se modifican registros por abrir/cerrar herramientas o detalles.

---

<!-- Archivo original: tests/MANUAL-MEAL-CARDS-E16-CHECKLIST.md -->

## tests/MANUAL-MEAL-CARDS-E16-CHECKLIST.md

# E16 — Lista de comprobación manual

## Instalación
- [ ] Reemplazar `index.html` del paquete E16.
- [ ] Agregar `js/71-nutrition-meal-cards-e16.js`.
- [ ] Agregar `css/98-nutrition-meal-cards-e16.css`.
- [ ] Confirmar que se conservan las rutas `js/` y `css/`.
- [ ] Recargar la página sin caché y entrar en Alimentación.

## Tarjetas
- [ ] Abrir una comida que tenga calorías, proteínas y hora.
- [ ] Confirmar que el resumen muestra calorías, proteína y hora una sola vez en la fila rápida.
- [ ] Abrir «Ver detalles» y confirmar que se ven todos los ingredientes, las notas y los nutrientes originales.
- [ ] Cerrar los detalles y confirmar que el rótulo cambia a «Ver detalles» en móvil o «Ingredientes, notas y nutrientes» en escritorio.
- [ ] Comprobar una comida sin proteína o sin hora: no debe inventar valores ni mostrar chips vacíos.
- [ ] Comprobar una comida sin calorías: no debe aparecer una insignia de calorías inventada.
- [ ] Confirmar que Editar y Eliminar siguen abriendo las acciones originales.
- [ ] Marcar/desmarcar alimentos consumidos y confirmar que el panel de consumo conserva su lugar y funcionamiento.

## Responsive y accesibilidad
- [ ] Probar 320, 390 y 430 px, una tableta y escritorio.
- [ ] Confirmar que no existe desplazamiento horizontal involuntario.
- [ ] Usar la tecla Tab para llegar a Editar, Eliminar y el desplegable de detalles.
- [ ] Comprobar el anuncio accesible del desplegable cuando abre y cierra.
- [ ] Revisar tema claro y oscuro.
- [ ] Revisar preferencia «reducir movimiento» y modo de alto contraste si están disponibles.

## Alcance de las pruebas
La auditoría de Chromium utiliza comidas ficticias y valida la presentación y los manejadores simulados. No sustituye una prueba en teléfono físico ni las pruebas de guardado contra la cuenta de Supabase real.

---

<!-- Archivo original: tests/MANUAL-MICROINTERACTIONS-E17-CHECKLIST.md -->

## tests/MANUAL-MICROINTERACTIONS-E17-CHECKLIST.md

# Lista manual — E17

Probar primero con una cuenta de prueba y sin datos importantes.

- [ ] Guardar una comida nueva: la tarjeta guardada recibe una señal visual breve, sin toast redundante.
- [ ] Editar una comida y guardar sus ingredientes: el área de detalles recibe feedback visual una vez confirmado el evento.
- [ ] Agregar alimento al borrador: el campo de resumen se destaca brevemente y el texto no se altera por E17.
- [ ] Guardar objetivos: el acceso a objetivos recibe una confirmación visual discreta.
- [ ] Verificar estado de sincronización guardado: la señal aparece solo para la cuenta activa.
- [ ] Expandir y contraer los detalles de una comida con mouse, dedo y teclado.
- [ ] Usar Tab/Enter para eliminar una comida y confirmar: el foco se mueve a la siguiente acción útil o a «Agregar comida» si ya no quedan tarjetas.
- [ ] Cancelar una eliminación: el foco no debe saltar a otra acción ni mostrar una confirmación de eliminación.
- [ ] Cambiar de cuenta y emitir/recibir una actualización: la tarjeta de la cuenta anterior no debe resaltarse.
- [ ] Activar «Reducir movimiento» en el sistema: no deben ejecutarse animaciones de desplazamiento, pulso o escala.
- [ ] Verificar el tema claro y oscuro y una pantalla estrecha de teléfono.
- [ ] Comprobar que los botones Editar, Eliminar, Agregar comida y las herramientas siguen funcionando como antes.

No hace falta ejecutar SQL para E17.

---

<!-- Archivo original: tests/MANUAL-VIEW-PREFERENCES-E18-CHECKLIST.md -->

## tests/MANUAL-VIEW-PREFERENCES-E18-CHECKLIST.md

# Lista de pruebas manuales — E18

## Instalación
- [ ] Confirmar que E17 ya está instalada.
- [ ] Reemplazar `index.html` y agregar el nuevo JS/CSS respetando rutas.
- [ ] Confirmar que no se requiere migración SQL.

## Preferencias
- [ ] Abrir **Más herramientas → Personalizar vista**.
- [ ] Elegir **Adaptable**, guardar y comprobar que en celular el detalle inicia plegado y en escritorio abierto.
- [ ] Elegir **Compacta** y verificar que el resumen diario y los detalles de comidas comiencen cerrados.
- [ ] Elegir **Completa** y verificar que los detalles comiencen abiertos.
- [ ] Añadir una comida nueva y comprobar que el modo elegido se aplique a la nueva tarjeta sin cerrar manualmente otra tarjeta abierta/cerrada.
- [ ] Cancelar el diálogo y comprobar que las opciones no guardadas no se apliquen.
- [ ] Usar Restablecer y Guardar para volver al modo Adaptable.
- [ ] Cerrar con Escape y comprobar que el foco vuelva a «Personalizar vista».
- [ ] Navegar el diálogo con Tab y Shift+Tab; el foco no debe escapar del diálogo.
- [ ] Comprobar en 320 px que el botón Guardar quede visible y que el contenido de opciones pueda desplazarse si hace falta.

## Última herramienta usada
- [ ] Activar **Recordar la última herramienta usada** y guardar.
- [ ] Abrir una herramienta, volver y abrir «Más herramientas»; confirmar que aparece el atajo a esa herramienta.
- [ ] Tocar el atajo y comprobar que ejecuta el botón original, sin duplicar lógica ni hacer doble escritura.
- [ ] Desactivar la preferencia y comprobar que el atajo desaparezca.

## Separación de cuentas y diseño
- [ ] Con dos cuentas de prueba en el mismo navegador, guardar una preferencia distinta para cada una y cambiar de cuenta.
- [ ] Confirmar que el modo y el atajo no se mezclen entre cuentas.
- [ ] Revisar 320 px, 390 px, tableta y escritorio, en ambos temas.
- [ ] Verificar que calorías, ingredientes, notas, consumo y acciones Editar/Eliminar mantengan su comportamiento anterior.

---

<!-- Archivo original: tests/MANUAL-VISUAL-CONSISTENCY-E19-CHECKLIST.md -->

## tests/MANUAL-VISUAL-CONSISTENCY-E19-CHECKLIST.md

# Checklist manual — Etapa E19

## Antes de probar

- [ ] Confirmar que E18 funciona antes de sustituir archivos.
- [ ] Instalar el `index.html` de E19 y agregar `css/101-nutrition-visual-consistency-e19.css`.
- [ ] Recargar con caché actualizada para que el navegador use la nueva hoja CSS.

## Alimentación principal

- [ ] Verificar en tema claro y oscuro que el encabezado, resumen, controles del día y tarjetas mantengan contraste legible.
- [ ] Abrir y cerrar el resumen nutricional; comprobar el foco visible al usar Tab y Shift+Tab.
- [ ] Confirmar que botones Editar, Eliminar, Agregar comida, objetivos y herramientas mantienen su función original.
- [ ] Confirmar que el estilo de acciones peligrosas y estados pendientes/error conserva su significado.

## Diálogos

- [ ] Abrir Agregar comida y comprobar bordes, campos, encabezado, botón de cierre y botón principal.
- [ ] Abrir Objetivos y comprobar que sus campos y acciones sigan alineados.
- [ ] Abrir Mis alimentos/recetas y revisar el formulario, listas y acciones.
- [ ] Abrir Repetir día y Planificar semana; comprobar encabezado, selector de fecha, tarjetas de día y botones.
- [ ] Abrir Despensa y revisar pestañas, formulario, estados y botones.
- [ ] Abrir Informes/estadísticas y comprobar cabeceras, legibilidad y desplazamiento local de las tablas.
- [ ] Comprobar que cancelar/cerrar no guarde cambios por sí solo.

## Responsive y accesibilidad

- [ ] En 320–390 px, verificar que no haya desplazamiento horizontal de toda la página.
- [ ] En tabletas y escritorio, comprobar que los diálogos mantengan un tamaño cómodo sin ocupar innecesariamente toda la pantalla.
- [ ] Confirmar foco visible y orden lógico con teclado.
- [ ] Activar movimiento reducido: no debe haber animaciones indispensables.
- [ ] Si el sistema tiene alto contraste, comprobar que bordes y foco sigan visibles.

## Datos y regresión

- [ ] Agregar una comida de prueba, guardarla, recargar y confirmar que se conserve como antes.
- [ ] Verificar que E19 no haya cambiado cálculos, consumo, recetas, planificación, compras ni despensa.
- [ ] Confirmar que Entrenamiento, Agenda y Calendario mantienen exactamente su apariencia y comportamiento.
- [ ] Borrar los datos de prueba solo después de confirmar el resultado.

---

<!-- Archivo original: tests/MANUAL-AUTOCOMPLETE-ACCESSIBILITY-E20-CHECKLIST.md -->

## tests/MANUAL-AUTOCOMPLETE-ACCESSIBILITY-E20-CHECKLIST.md

# Lista manual — E20 Autocompletado accesible de Alimentación

## Preparación

- [ ] Abrir Alimentación y entrar en «Agregar comida».
- [ ] Probar tanto «Nombre de la comida» como «Buscar alimento».
- [ ] Repetir en móvil y escritorio; probar tema claro y oscuro si están disponibles.

## Teclado

- [ ] Escribir al menos dos letras y comprobar que aparezcan sugerencias.
- [ ] Pulsar `ArrowDown` y `ArrowUp`: el resultado activo debe cambiar visualmente y mantenerse visible.
- [ ] Pulsar `Enter`: debe seleccionarse el resultado activo, cerrarse el menú y quitarse la selección activa del campo.
- [ ] Abrir otra vez las sugerencias, elegir una opción con flechas y pulsar `Escape`: el menú debe cerrarse sin dejar una opción marcada.
- [ ] Pulsar `Tab` después de cerrar el menú: el foco debe continuar por el formulario en orden lógico.

## Lector de pantalla

- [ ] El campo debe anunciarse como cuadro combinado con sugerencias.
- [ ] Al recorrer resultados con flechas, el lector debe identificar la opción activa y su nombre.
- [ ] Durante la consulta debe anunciarse el estado de carga sin presentarlo como alimento.
- [ ] Si no hay coincidencias, debe anunciarse un mensaje informativo y no una opción seleccionable.

## Integridad funcional

- [ ] Confirmar que elegir una sugerencia conserva los datos del alimento y conduce al campo de cantidad tal como hacía antes.
- [ ] Confirmar que la búsqueda del título sigue pudiendo completarse escribiendo un nombre propio sin elegir sugerencia.
- [ ] Confirmar que el botón «Buscar alimento», los accesos rápidos y el escaneo/carga manual de código siguen disponibles.
- [ ] Guardar una comida de prueba y revisar su registro en la aplicación como de costumbre.
- [ ] Confirmar visualmente que Entrenamiento, Agenda y Calendario no recibieron cambios.

> La auditoría automatizada usa datos de prueba en Chromium. No reemplaza estas pruebas con lector de pantalla, dispositivo físico ni conexión real a Supabase/Open Food Facts.

---

<!-- Archivo original: tests/MANUAL-SHOPPING-RECOVERY-E28-CHECKLIST.md -->

## tests/MANUAL-SHOPPING-RECOVERY-E28-CHECKLIST.md

# Lista manual de validación — Alimentación E28

Realizá estos pasos primero en una rama de prueba.

## Recuperar productos archivados

- [ ] Abrir la lista de compras de una semana que tenga al menos un producto archivado.
- [ ] Confirmar que «Ver archivados» muestre el número correcto y no incluya los archivados en el progreso.
- [ ] Restaurar un producto; debe volver a la lista activa como pendiente, sin marcarse como comprado.
- [ ] Confirmar que el resumen y el contador de archivados se actualicen tras la respuesta del servidor.
- [ ] Probar la semana sin archivados: el acceso a archivados debe desaparecer.

## Editar productos manuales

- [ ] Agregar un producto manual y editar nombre, cantidad, unidad y categoría.
- [ ] Confirmar que se actualiza el mismo registro (mismo ID e `item_key`) y no se crea un duplicado.
- [ ] Abrir edición, cambiar un campo y cancelar. El servidor y el listado deben conservar los valores anteriores.
- [ ] Marcar un producto manual como comprado: la opción «Editar» debe desaparecer mientras esté comprado.
- [ ] Los productos generados desde el plan no deben ofrecer edición manual.
- [ ] Probar cantidad vacía, negativa y superior al máximo: no debe guardarse.

## Protección ante concurrencia y cuentas

- [ ] Abrir edición en un dispositivo y cambiar el mismo producto desde otro antes de guardar. E28 debe rechazar la edición obsoleta y volver a cargar lo guardado por el servidor.
- [ ] Cambiar de semana durante la navegación: nunca debe editar un registro de otra semana.
- [ ] Con dos cuentas de prueba, verificar que cada cuenta solo puede recuperar/editar sus propios productos, según las políticas RLS de Supabase.
- [ ] Confirmar en Supabase que los errores de escritura se muestran como error y nunca como guardado confirmado.

## Móvil y PWA

- [ ] En un teléfono, abrir el editor y desplazarse hasta ver Guardar y Cancelar, con el teclado abierto y cerrado.
- [ ] Verificar que no haya desbordamiento horizontal, que el foco sea visible y que los botones puedan tocarse con comodidad.
- [ ] Si la PWA muestra recursos viejos, volver a abrir con conexión y comprobar que `js/62-nutrition-week-planner-shopping.js?v=e28` y `css/109-nutrition-shopping-recovery-e28.css?v=e28` sean las referencias servidas.

No ejecutes migraciones SQL por esta etapa: E28 no cambia el esquema de datos.

---

<!-- Archivo original: tests/MANUAL-E29-WEEK-PLAN-QUICK-ACTIONS-CHECKLIST.md -->

## tests/MANUAL-E29-WEEK-PLAN-QUICK-ACTIONS-CHECKLIST.md

# Lista de comprobación manual — E29

Realizar primero en una rama de prueba y con una copia de seguridad.

- [ ] Abrir Alimentación → Planificar semana y verificar que cada comida muestra los nutrientes presentes y que no muestra como cero un nutriente marcado como desconocido.
- [ ] En una comida con ingredientes y receta, elegir **Mover / organizar**, seleccionar otro día y confirmar. Recargar la página y verificar día, ingredientes, marcas, preparación, instantánea nutricional y advertencias.
- [ ] Abrir **Duplicar**, cambiar el día u horario y guardar. Confirmar que se crea una copia nueva, que la original permanece intacta y que la copia puede editarse de forma independiente.
- [ ] Usar **Duplicar en este día** desde el selector de organización. Verificar que el nuevo registro tiene clave independiente, pero conserva los ingredientes y metadatos de procedencia.
- [ ] Guardar una comida manual sin seleccionar plantilla ni receta. Debe guardar normalmente porque ambas opciones son opcionales.
- [ ] Abrir la misma comida en dos sesiones. Guardar un cambio desde la segunda sesión; al intentar guardar desde la primera, E29 debe rechazar el dato obsoleto y preservar los campos que estaban editándose.
- [ ] Tras recibir el aviso de conflicto, revisar la versión actualizada antes de pulsar Guardar cambios otra vez.
- [ ] Generar la vista previa de compras tras mover o duplicar comidas. Cancelar no debe escribir; confirmar debe reflejar el plan actualizado sin crear cantidades inventadas.
- [ ] Probar con una cuenta de prueba distinta y verificar que no puede leer ni modificar el plan de la primera cuenta.
- [ ] Probar ancho móvil (390 px aprox.), escritorio, tema claro y oscuro. Comprobar teclado, foco visible, ausencia de desbordamiento horizontal y navegación con Escape.

Si un paso falla, no continúes publicando la versión en producción hasta revisar el error.

---

<!-- Archivo original: tests/MANUAL-E30-RECIPE-PORTION-ADJUSTMENT-CHECKLIST.md -->

## tests/MANUAL-E30-RECIPE-PORTION-ADJUSTMENT-CHECKLIST.md

# Lista de comprobación manual — E30

Realizar en una rama de prueba y con una comida/receta de prueba. No usar datos importantes hasta comprobar guardado y reapertura.

## Ajustar porciones de una receta planificada

- [ ] Crear o elegir una receta con cantidades conocidas y guardarla dentro de una comida del plan semanal.
- [ ] Cerrar y volver a abrir el plan; verificar que la comida muestra el nombre de la receta y las porciones previstas.
- [ ] Pulsar **Ajustar porciones**; confirmar que el campo se abre enfocado con el valor actual.
- [ ] Cambiar de 2 a 3 porciones; comprobar que se anuncia un factor de ×1,5 y pulsar Guardar cambios.
- [ ] Volver a abrir la comida; verificar que las cantidades conocidas y los nutrientes disponibles se multiplicaron por 1,5.
- [ ] Confirmar que ingredientes con cantidad desconocida siguen marcados como desconocidos y que los nutrientes ausentes no se convierten en cero.
- [ ] Confirmar que el registro de la receta guardada no cambió: nombre, rendimiento, ingredientes y datos originales deben permanecer intactos.
- [ ] Regenerar la vista previa de la lista de compras y revisar las variaciones antes de confirmarlas.

## Protección de instantáneas

- [ ] Editar solo el título, el horario o las notas de otra comida basada en una receta.
- [ ] Volver a abrirla y confirmar que se conservaron procedencia, calidad de los datos, unidades y preparación de cada ingrediente.
- [ ] Cambiar los ingredientes de la receta original después de planificar la comida; confirmar que la instantánea semanal no cambia por sí sola.
- [ ] Intentar cantidades vacías, cero, negativas y superiores a 1.000 porciones; el editor debe bloquearlas con un mensaje comprensible.

## Sincronización real

- [ ] Con la misma cuenta abierta en dos dispositivos, modificar la comida en el segundo mientras el primero tiene el editor abierto. El primer dispositivo no debe sobrescribir la modificación reciente silenciosamente.
- [ ] Repetir con dos cuentas de prueba diferentes y confirmar que cada una ve únicamente sus propias comidas y recetas.
- [ ] Guardar, cerrar la aplicación y volver a abrirla para confirmar que el estado persiste en Supabase.

## Móvil y accesibilidad

- [ ] Probar un ancho de 320–390 px, con teclado abierto y en orientación vertical.
- [ ] Navegar el formulario con Tab/Mayús+Tab; verificar foco visible, etiquetas y lectura del texto de ayuda.
- [ ] Comprobar tema claro/oscuro y la preferencia de movimiento reducido.

**Importante:** la suite automatizada se ejecuta con Supabase simulado. Esta lista sirve para validar lo que solo puede comprobarse contra el proyecto real.

---

<!-- Archivo original: tests/MANUAL-E31-COPY-DAY-CHECKLIST.md -->

## tests/MANUAL-E31-COPY-DAY-CHECKLIST.md

# E31 — Lista de comprobación manual

Realizar primero en una rama de prueba, con una copia de seguridad y sin datos críticos.

## Flujo normal

- [ ] Abrir Alimentación → Planificar semana.
- [ ] Elegir un día de origen que tenga varias comidas y otro día que ya tenga al menos una comida.
- [ ] Pulsar `Copiar día completo`; comprobar que el selector origen deshabilita días vacíos y que el destino no permite el mismo día.
- [ ] Generar la vista previa. Revisar títulos, horarios, cantidades desconocidas, advertencias nutricionales y conteo de comidas/ingredientes.
- [ ] Cerrar la vista previa sin confirmar y verificar en Supabase que no se haya escrito ningún registro.
- [ ] Volver a previsualizar y confirmar. Comprobar que cada comida se copie una sola vez y que las comidas anteriores del destino permanezcan intactas.
- [ ] Abrir las copias y confirmar que ingredientes, nutrientes, metadatos de procedencia y valores desconocidos se mantengan como en la fuente.
- [ ] Confirmar que las copias son editables de forma independiente y que eliminar una copia no elimina su fuente.
- [ ] Comprobar que el mensaje final recuerde regenerar/revisar la vista previa de compras si hace falta.

## Cambios concurrentes y reintentos

- [ ] Abrir la vista previa en un dispositivo.
- [ ] Cambiar una comida del origen o destino en otra sesión/dispositivo antes de confirmar.
- [ ] Confirmar la copia en la primera sesión y verificar que la operación se rechace sin escribir; la semana debe recargarse y solicitar una nueva vista previa.
- [ ] En una rama de prueba, simular un error de red después de que Supabase acepte la operación; al reintentar la misma vista previa, confirmar que el sistema reconoce las claves ya guardadas y no crea duplicados.

## Cuenta, seguridad y diseño

- [ ] Verificar con dos cuentas que los datos de una cuenta no aparezcan ni puedan copiarse dentro de la otra.
- [ ] Confirmar que RLS proteja `nutrition_weekly_plan_items` y que el cliente solo copie filas de la cuenta y semana actuales.
- [ ] Probar teclado: Tab/Shift+Tab, apertura/cierre del panel, foco de retorno al botón y lector de pantalla.
- [ ] Probar en un celular de aproximadamente 320–390 px, con modo oscuro y texto ampliado; comprobar que no haya desplazamiento horizontal.
- [ ] Repetir la operación en Supabase real y revisar que la lista de compras no cambie automáticamente antes de una nueva vista previa y confirmación.

## Criterio de aceptación

La lista de origen no se modifica; el destino nunca se reemplaza; cada fuente genera exactamente una copia por operación; los metadatos y los datos desconocidos permanecen intactos; si el origen/destino cambia tras la vista previa, no se realizan escrituras; los permisos se mantienen aislados por usuario.

---

<!-- Archivo original: tests/MANUAL-E32-WEEK-TEMPLATES-CHECKLIST.md -->

## tests/MANUAL-E32-WEEK-TEMPLATES-CHECKLIST.md

# Prueba manual E32 — Plantillas semanales

Realizá esto en una rama de prueba y con dos cuentas de test en Supabase. No uses datos sensibles reales.

## Migración y acceso

- [ ] Ejecutar `sql/29-nutrition-weekly-plan-templates.sql` una vez.
- [ ] Ejecutar `sql/30-nutrition-weekly-plan-templates-postcheck.sql` y confirmar columna, restricción, RLS y políticas de cuenta.
- [ ] Iniciar sesión como Usuario A y abrir Planificar semana.
- [ ] Guardar una semana no vacía como plantilla.
- [ ] Volver a abrir la sección y confirmar que la plantilla se conserva después de recargar.
- [ ] Intentar guardar el mismo nombre con diferencias solo de mayúsculas/tildes; debe bloquearlo de forma clara.
- [ ] Verificar el límite de 12 plantillas y el aviso cuando se alcanza.

## Vista previa y aplicación

- [ ] Seleccionar una semana destino vacía y abrir la vista previa.
- [ ] Confirmar que el plan de destino no cambia hasta pulsar «Aplicar en esta semana».
- [ ] Aplicar y revisar días, categorías, horarios, notas, ingredientes, cantidades, metadatos de calidad/procedencia y datos nutricionales.
- [ ] Aplicar la misma plantilla otra vez; no debe crear duplicados.
- [ ] Preparar otro destino con una comida manual en un día y aplicar una plantilla: el día ocupado debe omitirse completo, sin modificar ni eliminar su comida.
- [ ] Eliminar una plantilla y confirmar que las comidas aplicadas anteriormente permanecen.

## Conflictos y cuentas

- [ ] Con una vista previa abierta, cambiar el destino en una segunda sesión y luego confirmar en la primera. Debe rechazar la propuesta obsoleta y no escribir nuevas filas.
- [ ] Simular una respuesta de red perdida después de que Supabase haya guardado los registros, y reintentar la misma operación. Debe reconocer los `plan_key` ya existentes y no duplicar.
- [ ] Cerrar sesión de Usuario A e iniciar con Usuario B. Las plantillas de A no deben aparecer.
- [ ] Comprobar con la API/RLS de prueba que Usuario B no pueda leer, alterar ni borrar el campo de preferencias de A mediante una petición manipulada.
- [ ] Probar ancho móvil 390 px y teclado/foco; no debe haber desbordamiento horizontal.

## Criterio de aceptación

Todos los puntos deben pasar antes de considerar certificada la integración de producción. Las pruebas automatizadas del repositorio no reemplazan esta comprobación con Supabase real.

---

<!-- Archivo original: tests/MANUAL-E33-WEEK-TEMPLATE-MERGE-CHECKLIST.md -->

## tests/MANUAL-E33-WEEK-TEMPLATE-MERGE-CHECKLIST.md

# Lista manual E33 — Combinar plantilla en días ocupados

- [ ] Con una plantilla guardada y un día destino ocupado, dejá desactivada la casilla. La vista previa debe seguir omitiendo el día completo.
- [ ] Activá «Combinar también en días ocupados». La vista previa anterior debe desaparecer y no debe escribirse nada.
- [ ] Generá una vista previa nueva y revisá que diferencie los días omitidos de los días combinados y muestre cuántas comidas existentes se conservan.
- [ ] Confirmá una combinación. Verificá que la comida que ya existía permanezca idéntica y que solo se agreguen las comidas faltantes.
- [ ] Volvé a previsualizar y aplicar la misma plantilla. No deben crearse duplicados.
- [ ] Antes de confirmar, modificá la semana desde otra sesión. La operación debe rechazarse y pedir una nueva vista previa.
- [ ] Repetí en móvil (390 px o menos) y en escritorio; comprobá que no haya desbordamiento horizontal y que la casilla sea accesible por teclado.
- [ ] Regenerá la vista previa de compras por separado si querés reflejar las comidas añadidas.
- [ ] Probá con dos cuentas reales para confirmar el aislamiento de plantillas de Supabase antes de desplegar a producción.

Nota: los checks automatizados de E33 emplean un proveedor Supabase simulado; esta lista cubre el paso final en el entorno real.

---

<!-- Archivo original: tests/MANUAL-E34-TEMPLATE-MANAGEMENT-CHECKLIST.md -->

## tests/MANUAL-E34-TEMPLATE-MANAGEMENT-CHECKLIST.md

# Lista manual E34 — gestión de plantillas

- [ ] Abrir Plantillas semanales en celular y escritorio.
- [ ] Expandir Detalles: confirmar el número de días, comidas, ingredientes, cantidades por revisar y comidas con nutrición incompleta.
- [ ] Renombrar una plantilla y comprobar que mantiene el ID de plantilla, fecha de creación, IDs de sus comidas y snapshots.
- [ ] Intentar guardar un nombre vacío y uno de más de 80 caracteres; deben rechazarse sin escribir.
- [ ] Intentar renombrar con otro nombre existente usando diferencias solo de mayúsculas o tildes; debe rechazarse.
- [ ] Duplicar una plantilla. Confirmar que el nombre tenga `(copia)`, que el contenido sea equivalente y que el ID de plantilla y todos los IDs de elementos sean distintos.
- [ ] Duplicar otra vez y confirmar que el nombre sea único (por ejemplo, `(copia 2)`).
- [ ] Alcanzar el límite de 12 plantillas en una cuenta de prueba y comprobar que duplicar quede deshabilitado y que la validación también rechace la operación.
- [ ] Desde una segunda sesión, cambiar las preferencias entre la carga y el guardado. La primera sesión debe rechazar el cambio desactualizado.
- [ ] Confirmar que las comidas ya aplicadas no se alteren al renombrar, duplicar o eliminar una plantilla.
- [ ] Revisar modo claro/oscuro, foco visible, movimiento reducido y anchos de 320, 390 y 768 px.
- [ ] Verificar en Supabase real la separación entre dos cuentas distintas antes de publicar a todos los usuarios.

---

<!-- Archivo original: tests/MANUAL-E35-WEEK-TEMPLATE-COMPARISON-CHECKLIST.md -->

## tests/MANUAL-E35-WEEK-TEMPLATE-COMPARISON-CHECKLIST.md

# Lista manual de comprobación E35

- [ ] Abrir el gestor de plantillas; la acción «Comparar» tiene nombre accesible y estado `aria-pressed` correcto.
- [ ] Elegir una plantilla A: se indica que falta seleccionar B.
- [ ] Elegir una plantilla B: aparece el panel con las diferencias.
- [ ] Comparar dos copias del mismo contenido: los identificadores distintos no se muestran como diferencias de contenido.
- [ ] Comparar plantillas distintas: se identifican comidas exclusivas de A y B y los cambios de ingredientes/cantidades.
- [ ] Verificar que un nutriente cero se distingue de un nutriente desconocido o incompleto.
- [ ] Limpiar la comparación: se cierra el panel y el foco vuelve al control de comparación.
- [ ] Comprobar que abrir, usar, cambiar o limpiar la comparación no modifica el plan semanal ni las preferencias.
- [ ] Probar en un ancho de 390 px y confirmar que no hay desbordamiento horizontal.
- [ ] Repetir en tema claro y oscuro; comprobar títulos, textos, diferencias y detalles.
- [ ] Probar teclado (Tab/Enter/Escape según control) y foco visible.

Esta lista manual complementa las pruebas automatizadas. La instancia de Supabase real no está conectada a la auditoría local.

---

<!-- Archivo original: tests/MANUAL-E36-WEEK-TEMPLATE-SELECTIVE-APPLY-CHECKLIST.md -->

## tests/MANUAL-E36-WEEK-TEMPLATE-SELECTIVE-APPLY-CHECKLIST.md

# Lista de comprobación manual E36

- [ ] Abrir una plantilla con varias comidas y desplegar «Elegir comidas».
- [ ] Confirmar que la selección inicial incluya las comidas de la plantilla.
- [ ] Desmarcar una comida y confirmar que el contador se actualiza.
- [ ] Desmarcar todas: la vista previa debe quedar deshabilitada y no debe haber escrituras.
- [ ] Seleccionar una sola comida y generar la vista previa.
- [ ] Cambiar la selección: la vista previa anterior debe invalidarse.
- [ ] Generar otra vista previa y confirmar: solo se copia la comida seleccionada.
- [ ] Verificar que las comidas que ya estaban en el destino permanecen iguales.
- [ ] Verificar que la comida de la plantilla no seleccionada no se copia.
- [ ] Seleccionar otra comida y aplicarla; la primera copia debe permanecer.
- [ ] Repetir la misma selección: no deben crearse duplicados.
- [ ] Modificar el plan destino desde otra sesión entre preview y confirmar: la confirmación debe fallar de forma segura.
- [ ] Verificar ingredientes, cantidades desconocidas y metadatos nutricionales de la comida copiada.
- [ ] Probar en móvil, teclado, tema claro y tema oscuro.
- [ ] Con Supabase real, comprobar que dos cuentas no comparten datos.

---

<!-- Archivo original: tests/MANUAL-E37-WEEK-TEMPLATE-TARGET-DAY-CHECKLIST.md -->

## tests/MANUAL-E37-WEEK-TEMPLATE-TARGET-DAY-CHECKLIST.md

# Lista manual E37 — Cambiar el día de destino de comidas

Hacer la primera prueba en una rama de GitHub y con una semana de datos que pueda modificarse.

- [ ] Guardar una plantilla que tenga por lo menos dos comidas en días diferentes.
- [ ] Abrir Plantillas semanales → Elegir comidas y confirmar que cada selector empieza en el día original de la comida.
- [ ] Seleccionar solo una comida y cambiar su destino (por ejemplo, Lunes → Viernes). Confirmar que el resumen muestre el traslado y que aún no se haya escrito nada.
- [ ] Generar la vista previa. Confirmar que la comida aparece bajo el día nuevo y conserva horario, tipo, ingredientes, cantidades, nutrientes y metadatos disponibles.
- [ ] Cambiar el selector después de la vista previa. Confirmar que la vista previa anterior se invalida y no se puede aplicar hasta generar una nueva.
- [ ] Regenerar la vista previa y confirmar. Verificar que la comida se agregue en el día elegido y que las comidas existentes no se borren ni cambien.
- [ ] Reasignar una segunda comida al mismo destino. Confirmar que ambas se agreguen al final del orden existente sin reemplazar los registros previos.
- [ ] Intentar aplicar una comida de la misma plantilla a otro día en la misma semana después de que ya se aplicó. El sistema debe detectar el conflicto y no mover ni duplicar silenciosamente el registro.
- [ ] Comprobar alimentos con cantidades o nutrientes desconocidos: deben seguir como desconocidos, no convertirse en cero.
- [ ] Simular o provocar un cambio de destino desde otra sesión después de la vista previa. Confirmar que se rechace la operación obsoleta y se mantenga el cambio remoto.
- [ ] Probar en móvil (~390 px), escritorio, tema claro y oscuro; comprobar teclado, foco visible, etiquetas accesibles y ausencia de desplazamiento horizontal.
- [ ] Con Supabase real, verificar que la cuenta correcta puede leer/escribir el plan y que otra cuenta no puede acceder a sus datos.

---

<!-- Archivo original: tests/MANUAL-E38-BULK-TARGET-CHECKLIST.md -->

## tests/MANUAL-E38-BULK-TARGET-CHECKLIST.md

# Lista de comprobación manual E38

- [ ] Abrí Alimentación → Planificar semana → Plantillas semanales → Elegir comidas.
- [ ] Marcá dos o más comidas y asignales un mismo día con «Día común para las comidas seleccionadas» + «Asignar día a seleccionadas».
- [ ] Verificá que solo cambien los destinos de las comidas marcadas.
- [ ] Confirmá que los selectores individuales y el resumen de días se actualicen de inmediato.
- [ ] Usá «Restaurar días originales» y comprobá que cada comida vuelva a su propio día de origen, aunque sean distintos.
- [ ] Confirmá que asignar/restaurar destinos no escriba datos en el plan.
- [ ] Generá una vista previa y después ejecutá una acción en bloque. La vista previa anterior debe invalidarse.
- [ ] Generá una nueva vista previa y revisá que solo se agreguen las comidas seleccionadas.
- [ ] Confirmá que las comidas existentes en los días de destino permanezcan intactas.
- [ ] Repetí la prueba en celular y en tema claro/oscuro, sin desbordamiento horizontal.
- [ ] En un entorno de prueba, cambiá el plan desde una segunda sesión entre vista previa y confirmación; la operación debe rechazarse y pedir una nueva vista previa.

La automatización utiliza datos controlados. Esta lista no reemplaza la verificación de la instancia real de Supabase.

---

<!-- Archivo original: tests/MANUAL-E39-CHANGE-REVIEW-CHECKLIST.md -->

## tests/MANUAL-E39-CHANGE-REVIEW-CHECKLIST.md

# Lista de comprobación manual E39 — Revisión de cambios en bloque

- [ ] Abrí Alimentación → Planificar semana → Plantillas semanales → Elegir comidas.
- [ ] Marcá varias comidas, asigná al menos una a otro día y generá la vista previa.
- [ ] Confirmá que la vista previa no haya escrito todavía ninguna comida.
- [ ] Revisá el resumen de comidas por agregar, ya aplicadas, días ocupados, comidas existentes conservadas, cantidades desconocidas y comidas con nutrición incompleta.
- [ ] Abrí el detalle por comida y revisá día de origen, día de destino, tipo y hora.
- [ ] En un día ocupado, comprobá que se indique qué comidas existentes se conservarán sin cambios o que se omitirá el día en modo seguro.
- [ ] Comprueba los avisos de ingredientes sin cantidad y nutrientes incompletos; no deben mostrarse como cero.
- [ ] Cambiá una casilla o un día de destino después de previsualizar. La vista previa anterior debe invalidarse.
- [ ] Generá una vista previa nueva y confirma que solo se agreguen las comidas elegidas.
- [ ] Vuelve a previsualizar la misma selección y verifica que no se creen duplicados.
- [ ] Repetí en móvil (390 px o similar), tema claro y tema oscuro, sin desbordamiento horizontal.
- [ ] En entorno de prueba, modifica el destino desde una segunda sesión entre vista previa y confirmación; debe rechazarse el cambio obsoleto.
- [ ] Comprueba la persistencia en tu Supabase real y el aislamiento con dos cuentas de prueba antes de publicar a todos.

---

<!-- Archivo original: tests/MANUAL-E40-SHOPPING-IMPACT-CHECKLIST.md -->

## tests/MANUAL-E40-SHOPPING-IMPACT-CHECKLIST.md

# Lista de verificación manual E40 — Impacto de compras

## Preparación
- [ ] Aplicar E40 en una rama de pruebas derivada de E39.
- [ ] Abrir la app con conexión y confirmar que sesión y semana se cargan normalmente.
- [ ] Abrir el editor semanal de Alimentación y una plantilla con varias comidas e ingredientes.

## Vista previa
- [ ] Generar la vista previa de aplicación.
- [ ] Comprobar que la revisión consolidada muestra el impacto estimado de compras.
- [ ] Verificar productos nuevos, cantidades actualizadas, productos reactivados y productos pendientes que quedarían archivados.
- [ ] Verificar avisos de productos ya comprados cuya cantidad cambiaría.
- [ ] Verificar que cantidades desconocidas no se muestran como cero.
- [ ] Verificar que el aviso de despensa indique si se aplicó o no el descuento de existencias.
- [ ] Confirmar que abrir, cerrar o desplegar detalles de la vista previa no escriba en el plan ni en la lista de compras.

## Concurrencia
- [ ] Con la vista previa abierta, modificar el estado o la cantidad de un producto desde otra sesión.
- [ ] Intentar confirmar la plantilla original.
- [ ] Comprobar que la app invalida la vista previa, no escribe el plan y pide generar una nueva revisión.
- [ ] Volver a previsualizar y comprobar que la estimación refleja el estado de lista actualizado.

## Aplicación y lista de compras
- [ ] Aplicar una plantilla después de una vista previa válida.
- [ ] Confirmar que se agregaron las comidas previstas y se conservaron las existentes.
- [ ] Confirmar que aplicar la plantilla no cambió directamente los productos de la lista de compras.
- [ ] Abrir la función existente **Lista de compras**, generar su propia vista previa y confirmar los cambios por separado.

## Accesibilidad y cuentas
- [ ] Probar modo claro y oscuro.
- [ ] Probar vista móvil y verificar ausencia de desbordamiento horizontal.
- [ ] Probar navegación por teclado y foco visible.
- [ ] En un entorno de desarrollo, verificar dos cuentas separadas para comprobar aislamiento de plan, lista y preferencias.

---

<!-- Archivo original: tests/MANUAL-E41-PLAN-TO-SHOPPING-HANDOFF-CHECKLIST.md -->

## tests/MANUAL-E41-PLAN-TO-SHOPPING-HANDOFF-CHECKLIST.md

# Lista manual E41 — Después de aplicar una plantilla, revisar compras

## Flujo normal

- [ ] Abrir Plantillas semanales y aplicar una plantilla a una semana de pruebas.
- [ ] Confirmar que se muestre el panel posterior al guardado.
- [ ] Confirmar que el mensaje diferencia con claridad «plan guardado» de «lista de compras aún sin modificar».
- [ ] Pulsar «Revisar compras».
- [ ] Verificar que el editor del plan se cierre antes de abrir el modal de compras.
- [ ] Comprobar que el selector de semana de compras corresponde al lunes de la semana aplicada.
- [ ] Comprobar que no se haya escrito en `nutrition_shopping_items` solo por abrir el panel.
- [ ] Generar la vista previa propia de compras y cancelar: la lista debe permanecer sin cambios.
- [ ] Repetir y confirmar la vista previa: solo entonces debe escribirse la actualización de compras.

## Accesibilidad y móvil

- [ ] Usar teclado para llegar al botón y activarlo.
- [ ] Verificar que no haya dos diálogos abiertos al mismo tiempo.
- [ ] Cerrar compras y comprobar que el foco vuelve al control que abre la planificación semanal.
- [ ] Revisar 390 px de ancho y tema claro/oscuro; no debe aparecer desplazamiento horizontal.
- [ ] Verificar el texto alternativo/status si compras no estuviera disponible.

## Prueba con dos sesiones (producción)

- [ ] Abrir el plan y compras en dos dispositivos/cuentas de prueba controladas.
- [ ] Cambiar la lista de compras en la segunda sesión antes de iniciar una vista previa en la primera.
- [ ] Verificar que una revisión activa no se cambie silenciosamente de semana y que se pida cancelar/revisar de nuevo cuando sea necesario.
- [ ] Confirmar que una cuenta no pueda leer o modificar compras de la otra.

Las pruebas de navegador incluidas automatizan la navegación con Supabase simulado; los puntos de producción requieren validación en tu instancia real.

---

<!-- Archivo original: tests/MANUAL-E42-POST-APPLY-SHOPPING-IMPACT-CHECKLIST.md -->

## tests/MANUAL-E42-POST-APPLY-SHOPPING-IMPACT-CHECKLIST.md

# Prueba manual E42 — recibo de impacto en compras

- [ ] Aplicar una plantilla con una comida y confirmar que aparece «Plan guardado».
- [ ] Comprobar que el recibo de impacto está cerrado por defecto.
- [ ] Abrir el detalle y comprobar los contadores de productos nuevos, actualizados, reactivados, archivados, compras por revisar y cantidades desconocidas.
- [ ] Verificar que los nombres/cantidades estimados coinciden con la vista previa anterior.
- [ ] Verificar que valores desconocidos siguen mostrándose como desconocidos, no como cero.
- [ ] Confirmar que un conflicto de producto comprado muestra la advertencia correspondiente.
- [ ] Abrir/cerrar el detalle y comprobar que no se escribe ninguna compra ni se modifica la despensa.
- [ ] Pulsar «Revisar compras» y verificar que se abre la semana correcta.
- [ ] Confirmar que compras pide una vista previa y confirmación propia antes de guardar.
- [ ] Repetir en tema claro y oscuro y en un celular.
- [ ] Probar con tu Supabase real y dos cuentas de prueba antes de publicar en producción.

---

<!-- Archivo original: tests/MANUAL-E43-SHOPPING-REPORT-CHECKLIST.md -->

## tests/MANUAL-E43-SHOPPING-REPORT-CHECKLIST.md

# Lista de comprobación manual E43

- [ ] Aplicar una plantilla que incluya una alta, una actualización y un ingrediente de cantidad desconocida.
- [ ] Abrir el recibo «Ver desglose estimado de compras».
- [ ] Copiar el informe: confirmar que incluye semana, fecha de generación, cantidades anterior/proyectada y el aviso de solo lectura.
- [ ] Descargar el CSV: comprobar que Excel/LibreOffice abre las columnas de forma legible y que se conservan los acentos.
- [ ] Verificar que el reporte contiene todos los cambios, incluso si la interfaz limita las filas visibles por grupo.
- [ ] Verificar que los ceros explícitos se distinguen de los valores desconocidos.
- [ ] Confirmar que copiar y descargar no cambia la lista de compras ni el inventario de la despensa.
- [ ] Usar «Revisar compras» y comprobar que sigue siendo necesario generar y confirmar la vista previa oficial.
- [ ] Repetir en modo claro y oscuro y en el celular.
- [ ] Si se cambia de cuenta mientras el recibo está abierto, confirmar que no se exporta el informe de la sesión anterior.
- [ ] Probar con la instancia real de Supabase y con la cuenta correcta antes de publicar a usuarios.

---

<!-- Archivo original: tests/MANUAL-E44-ALIMENTACION-CHECKLIST.md -->

## tests/MANUAL-E44-ALIMENTACION-CHECKLIST.md

# E44 — Comprobación manual de Alimentación

## Antes de publicar

- [ ] Guardar una copia del repositorio actual.
- [ ] Confirmar que `css/121-nutrition-week-template-shopping-impact-e40.css` y `css/122-nutrition-week-template-shopping-handoff-e41.css` aparecen como dos etiquetas `<link>` independientes en el DOM.
- [ ] Comprobar en Herramientas de desarrollador que las dos hojas se cargan sin errores 404.

## Móvil: 320–390 px

- [ ] La cabecera no desborda; los tres botones de Objetivos, Historial y Agregar comida quedan usables.
- [ ] El resumen diario coloca el título, el contador y ambas barras en una columna legible.
- [ ] Las barras Planificado y Consumido llenan el ancho disponible, sin provocar desplazamiento horizontal.
- [ ] Cambiar el día o actualizar las comidas actualiza visualmente ambas barras.
- [ ] Los mensajes largos de sincronización se pueden leer completos y no se salen del panel.
- [ ] Los selectores de día y tipo de comida conservan un foco visible y una zona táctil adecuada.

## Escritorio y accesibilidad

- [ ] En 768 px el resumen se adapta al espacio disponible; en escritorio las barras conservan un ancho contenido.
- [ ] Repetir la comprobación en tema claro y oscuro.
- [ ] Con lector de pantalla, las barras anuncian «Progreso planificado de comidas» y «Progreso consumido de comidas» junto a su valor porcentual.
- [ ] Probar navegación por teclado, movimiento reducido y modo de contraste alto cuando estén disponibles.
- [ ] Abrir Entrenamiento y comprobar una navegación básica; E44 no debe cambiar su lógica ni sus controles.

## Datos

- [ ] Confirmar que cambiar de día y actualizar el resumen no genera escrituras extra en Supabase.
- [ ] E44 no cambia el contrato de guardado; validar guardados reales y aislamiento de cuentas con la lista de comprobación de producción existente.

---

<!-- Archivo original: tests/MANUAL-E45-MEAL-SHORTCUTS-CHECKLIST.md -->

## tests/MANUAL-E45-MEAL-SHORTCUTS-CHECKLIST.md

# Checklist manual E45 — Comidas habituales

## Antes de probar
- [ ] Crear una copia de seguridad de la aplicación.
- [ ] Ejecutar `sql/31-nutrition-meal-shortcuts-e45.sql`.
- [ ] Ejecutar el poscheck `sql/32-nutrition-meal-shortcuts-postcheck-e45.sql` y comprobar RLS/grants.

## Guardar y reutilizar
- [ ] Sin alimentos estructurados, la acción de guardar está desactivada.
- [ ] Con 1 alimento, guardar una combinación con nombre nuevo.
- [ ] Confirmar que el guardado aparece solo después de respuesta confirmada del servidor.
- [ ] Intentar repetir un nombre ignorando mayúsculas: debe mostrar un mensaje útil y no crear duplicados.
- [ ] Reabrir la biblioteca y reutilizar una combinación con multiplicador 1×.
- [ ] Reutilizar con multiplicadores 0,5× y 2×; cantidades y gramos deben escalar en proporción.
- [ ] Confirmar que la combinación se agrega al borrador y no guarda una comida automáticamente.
- [ ] Confirmar que los ingredientes reutilizados quedan `consumed=false` y sin marca temporal de consumo.
- [ ] Confirmar que los metadatos de calidad nutricional faltante se conservan.
- [ ] Confirmar que un ingrediente de comida habitual no depende de IDs de catálogo/alimentos propios que puedan quedar colgantes.

## Integridad y sesión
- [ ] Probar cuenta A y cuenta B: no debe haber acceso cruzado.
- [ ] Cambiar la cuenta con la biblioteca abierta: el diálogo debe cerrarse sin mantener datos de la sesión anterior.
- [ ] Simular error de red al cargar, guardar y eliminar; el estado debe indicar el error y no afirmar éxito.
- [ ] Confirmar la eliminación y revisar que solo desaparezca el acceso guardado, no comidas registradas previamente.
- [ ] Probar una combinación antigua/malformada: no debe agregarse si sus cantidades/unidades no pasan la validación.

## Interfaz y regresión
- [ ] Probar 320, 360, 390, 768 y 1440 px, en tema claro y oscuro.
- [ ] Probar Escape, cierre por botón, retorno de foco, navegación Tab/Shift+Tab y foco visible.
- [ ] Probar el tamaño táctil con un dispositivo físico.
- [ ] Verificar que Agenda, Calendario y Entrenamiento no se hayan alterado.
- [ ] La producción no queda aprobada hasta que la revisión RLS y la prueba del segundo dispositivo se hagan contra Supabase real.

---

<!-- Archivo original: tests/MANUAL-E46-RECIPE-PANTRY-CHECKLIST.md -->

## tests/MANUAL-E46-RECIPE-PANTRY-CHECKLIST.md

# Lista manual E46 — Recetas según la despensa

- [ ] Abrir Alimentación → Mis recetas y comprobar que aparece «Comprobar con mi despensa» junto al acceso al historial.
- [ ] Con recetas e inventario activos, abrir el asistente y verificar los contadores disponibles/faltantes/por revisar.
- [ ] Confirmar una receta con ingredientes exactos, unidades compatibles y suficiente stock.
- [ ] Confirmar una receta parcial y comprobar que se identifican los ingredientes/cantidades faltantes.
- [ ] Usar una receta con cantidad o unidad desconocida y comprobar que queda en «Por revisar».
- [ ] Confirmar que el stock vencido, archivado o con preparación incompatible no se cuenta como disponible.
- [ ] Filtrar por estado y después modificar la búsqueda normal: las etiquetas de disponibilidad deben conservarse.
- [ ] Usar «Actualizar disponibilidad» tras corregir el inventario.
- [ ] Confirmar que la auditoría no genera movimientos, no descuenta cantidades ni cambia compras o recetas.
- [ ] Probar cierre y reapertura de Mis recetas, cambio de cuenta y conexión interrumpida.
- [ ] Revisar anchos de 320, 360, 390, 768, 1024 y 1440 px.
- [ ] Hacer una regresión básica de Entrenamiento, Agenda y Calendario.

---

<!-- Archivo original: tests/MANUAL-E51-KITCHEN-TO-SHOPPING-CHECKLIST.md -->

## tests/MANUAL-E51-KITCHEN-TO-SHOPPING-CHECKLIST.md

# Checklist manual E51 — Plan de cocina → lista oficial de compras

## Preparación

- [ ] Probar primero en una copia o rama de prueba.
- [ ] Confirmar que `nutrition_shopping_items` existe y cuenta con `quantity_known` (`sql/17` y `sql/19` aplicados con anterioridad).
- [ ] Usar recetas y productos ficticios, no datos personales reales.

## Vista previa y confirmación

- [ ] Seleccionar dos recetas que compartan un ingrediente y calcular faltantes.
- [ ] Abrir «Revisar en lista oficial de compras» y comprobar que la lista se carga para la semana mostrada.
- [ ] Generar la vista previa: no debe haber escrituras todavía.
- [ ] Cancelar la revisión: no debe cambiar ningún producto.
- [ ] Generar otra vista previa y cambiar en una segunda pestaña la lista o los datos fuente; la confirmación debe bloquearse y solicitar una vista previa nueva.
- [ ] Cambiar la cuenta después de la vista previa; no debe aplicarse la propuesta.
- [ ] Confirmar una vista previa fresca: debe insertar solo los nuevos productos faltantes.

## Integridad de lista e inventario

- [ ] Verificar que productos manuales, comprados y archivados existentes permanezcan sin cambios.
- [ ] Confirmar que no se use `upsert`/`update` para reemplazar productos existentes en modo Plan de cocina.
- [ ] Confirmar conversión consistente entre g/kg y ml/l.
- [ ] Confirmar que cantidades desconocidas no se conviertan en cero confirmado.
- [ ] Confirmar que las recetas originales, las existencias de despensa y movimientos de inventario permanezcan intactos.
- [ ] Si hay cantidades/nombres/unidades incompatibles con la tabla, revisar el aviso y corregir la receta; el sistema no debe truncar datos silenciosamente.

## Seguridad real E50

- [ ] Ejecutar `sql/33-nutrition-production-security-audit-e50.sql` en Supabase.
- [ ] Exportar el resultado entero a CSV y revisarlo antes de afirmar que RLS está verificado.
- [ ] Con dos cuentas de prueba, confirmar que ninguna puede leer, editar o eliminar las filas de la otra.
- [ ] Repetir guardado y consulta desde un segundo dispositivo.

Las pruebas de navegador automatizadas usan un Supabase simulado y no reemplazan estas pruebas de producción.

---

<!-- Archivo original: tests/MANUAL-E52-SECURITY-AND-PREPARATION-CHECKLIST.md -->

## tests/MANUAL-E52-SECURITY-AND-PREPARATION-CHECKLIST.md

# Checklist manual E50/E52 — usar con una copia de prueba

## Seguridad / dos cuentas

- [ ] Preparar dos cuentas de prueba A y B con recetas y despensa claramente diferentes.
- [ ] Con A, abrir una receta de A; confirmar que el panel solo presenta recetas/lotes de A.
- [ ] Con B, repetir; ningún registro, ingrediente ni movimiento de A debe aparecer.
- [ ] Probar una llamada RPC con el ID de una receta perteneciente a B mientras la sesión es A; el servidor debe rechazarla y no modificar inventario.
- [ ] Confirmar que una sesión sin autenticar no puede ejecutar la RPC.
- [ ] Tras cambio de cuenta con el panel abierto, debe cerrarse o impedir confirmar; no debe enviar una operación a la cuenta anterior.

## Vista previa sin escritura

- [ ] Abrir una receta con cantidades fiables y lotes vigentes.
- [ ] Verificar conversiones kg/g y l/ml, nombre, marca y preparación coincidentes.
- [ ] Confirmar que lotes vencidos, archivados o incompatibles no se cuentan.
- [ ] Ajustar porciones: el cálculo cambia proporcionalmente y no escribe datos.
- [ ] Cerrar con Cancelar / Escape / botón X: sin filas nuevas de historial ni movimientos y las existencias no cambian.

## Confirmación y atomicidad

- [ ] Solo confirmar después de preparar físicamente la receta.
- [ ] Tras confirmar, existe un registro en `nutrition_recipe_preparation_history` y cada movimiento queda vinculado mediante `source_recipe_preparation_id`.
- [ ] Los lotes compatibles se descuentan como máximo hasta cero; no se crea cantidad negativa.
- [ ] Los requisitos sin cantidad/unidad fiables se reportan como revisión; no se adivinan.
- [ ] Simular una respuesta de red perdida después del commit y reintentar la misma petición/clave; debe existir un único historial y no duplicar movimientos.
- [ ] Provocar un fallo de datos en staging; el historial, los movimientos y los cambios de stock de esa RPC deben revertirse juntos.
- [ ] Abrir movimientos y verificar cantidad anterior/posterior, unidad, motivo y referencia al historial.

## Compras habituales / privilegios

- [ ] Ejecutar SQL34 y comprobar que `SELECT/INSERT/DELETE=true`, `UPDATE/TRUNCATE/REFERENCES/TRIGGER=false` para `authenticated`.
- [ ] Ejecutar SQL36 y comprobar que ambos resultados devuelvan `PASS`.
- [ ] Confirmar que el módulo E45 todavía carga, guarda y elimina comidas habituales correctamente.

No hacer estas pruebas de error en producción con datos reales. Usar staging y una copia recuperable antes de activar descuentos de inventario.

---

<!-- Archivo original: tests/MANUAL-E53-RECIPE-QUALITY-CHECKLIST.md -->

## tests/MANUAL-E53-RECIPE-QUALITY-CHECKLIST.md

# Checklist manual E53 — calidad de recetas

- [ ] Una receta completa calcula correctamente peso y nutrientes por porción.
- [ ] Cambiar el rendimiento actualiza los valores por porción sin alterar los ingredientes originales.
- [ ] Los nutrientes no informados se muestran como incompletos, no como cero confirmado.
- [ ] Una unidad sin conversión fiable impide guardar el cálculo y ofrece un mensaje útil.
- [ ] Receta sin ingredientes: el guardado se bloquea sin borrar el borrador.
- [ ] Receta sin instrucciones: aparece un aviso; cancelar conserva el borrador, confirmar permite seguir.
- [ ] Ingredientes repetidos se señalan como posible duplicación sin fusionar ni eliminar líneas.
- [ ] Preparación no especificada se señala de forma no bloqueante.
- [ ] Diferencia superior al 50 % entre el peso de ingredientes y el peso final produce una advertencia, no una conclusión automática de error.
- [ ] Pasos mayores a 1000 caracteres o más de 40 pasos se bloquean antes del guardado.
- [ ] El botón Cerrar/Escape y el aviso de cambios no guardados de E25 siguen funcionando.
- [ ] Sin desplazamiento horizontal en 320, 360, 390, 768, 1024 y 1440 px.
- [ ] E44–E52 continúan pasando sus pruebas de regresión relevantes.
- [ ] Entrenamiento permanece intacto.

---

<!-- Archivo original: tests/MANUAL-E60-E62.md -->

## tests/MANUAL-E60-E62.md

# Checklist manual E60–E62 (staging)

- [ ] Ejecutar SQL39 y exportar resultado; revisar `anon`, `PUBLIC`, RLS y funciones SECURITY DEFINER.
- [ ] Ejecutar SQL40 y SQL41; exigir nueve `PASS`.
- [ ] Cuenta A: generar vista previa del plan semanal; confirmar que no se escribe antes de confirmar.
- [ ] Cancelar la vista previa; comprobar que la lista persiste igual.
- [ ] Sincronizar un plan; comprobar altas/actualizaciones/archivados y que productos manuales se conserven.
- [ ] Verificar que un producto comprado conserve su cantidad salvo confirmación explícita para actualizarla.
- [ ] Simular cambio de lista entre vista previa y confirmación; debe rechazarse la propuesta obsoleta.
- [ ] Simular pérdida de respuesta después de confirmar y reintentar en la misma sesión; no debe duplicar operaciones.
- [ ] Cuenta B: verificar que no pueda leer/modificar la lista o el ledger de A.
- [ ] Probar móvil y escritorio; revisar consola/errores de red.
- [ ] Entrenamiento: abrir y ejecutar una comprobación básica de regresión sin modificar su código.

---

<!-- Archivo original: tests/MANUAL-E63-DASHBOARD-CHECKLIST.md -->

## tests/MANUAL-E63-DASHBOARD-CHECKLIST.md

# E63 — Checklist manual del panel principal

Usar una cuenta de prueba y datos no sensibles. Esta lista complementa, no reemplaza, las pruebas automatizadas.

## Apariencia y diseño

- [ ] Abrir Alimentación en tema claro y comprobar cabecera, resumen, selector de días, objetivos y pestañas.
- [ ] Repetir en tema oscuro y verificar contraste y estados activos.
- [ ] Verificar que planificado y consumido sigan identificados por separado y que sus valores no se mezclen.
- [ ] Abrir y cerrar el detalle nutricional y el desplegable de objetivos.
- [ ] Cambiar el día y la categoría de comida; comprobar que los botones sigan respondiendo.
- [ ] Comprobar que las herramientas secundarias sigan accesibles y que el botón Agregar comida mantenga su acción.

## Tamaños de pantalla

- [ ] Teléfono estrecho: 320–360 px.
- [ ] Teléfono habitual: 390 px.
- [ ] Tableta: 768 px.
- [ ] Escritorio: 1024–1440 px.
- [ ] Verificar que no haya desplazamiento horizontal involuntario y que los controles táctiles sean cómodos.

## No regresión funcional

- [ ] Abrir una comida existente, editarla y cancelar/guardar según corresponda.
- [ ] Eliminar únicamente una comida de prueba y confirmar el comportamiento esperado.
- [ ] Marcar/desmarcar consumo y comprobar que el resumen mantenga la separación planificado/consumido.
- [ ] Recargar la página y comprobar que la información existente siga guardada.
- [ ] Cambiar a Entrenamiento y verificar que sus pantallas y controles no hayan cambiado.

## Alcance de la etapa

E63 solo modifica presentación. No hace falta ejecutar SQL ni cambiar configuraciones de Supabase. Si aparece un error de guardado o sincronización, registrarlo como incidencia funcional y no intentar corregirlo agregando escrituras o alterando tablas dentro de esta etapa.

---

<!-- Archivo original: tests/MANUAL-E64-MEAL-DETAILS-CHECKLIST.md -->

## tests/MANUAL-E64-MEAL-DETAILS-CHECKLIST.md

# Checklist manual E64 — detalles de alimentos

Probar con una comida que tenga al menos un alimento registrado.

- [ ] Abrir la sección Alimentación y localizar una tarjeta de comida.
- [ ] Comprobar que el control muestra «Ver detalles» (en móvil) o «Ingredientes, notas y nutrientes» cuando está cerrada.
- [ ] Pulsar el control y comprobar que aparecen los ingredientes, las notas y los nutrientes disponibles.
- [ ] Comprobar que la etiqueta cambia a «Ocultar detalles».
- [ ] Pulsar nuevamente y comprobar que todo el contenido se oculta y la tarjeta recupera su altura compacta.
- [ ] Volver a abrir y cerrar varias veces: no debe duplicar contenido ni perder los datos.
- [ ] Repetir en una pantalla móvil y en una computadora, con tema claro y oscuro.
- [ ] Comprobar que Editar, Eliminar y Marcar como consumido siguen respondiendo normalmente.

E64 no requiere SQL ni cambios en Supabase. Esta lista debe realizarse en la aplicación conectada al entorno real después de publicar `index.html` y el CSS E64.

---

<!-- Archivo original: tests/MANUAL-E65-MEAL-EDITOR-CHECKLIST.md -->

## tests/MANUAL-E65-MEAL-EDITOR-CHECKLIST.md

# Checklist manual E65 — Editor de comidas

Realizá las comprobaciones con una cuenta de prueba, primero en escritorio y después en un teléfono. Esta lista no requiere ejecutar SQL.

## Selección de un alimento

- [ ] Abrir el editor de una comida nueva y desplegar «Buscar o elegir alimento».
- [ ] Buscar y seleccionar un alimento del catálogo.
- [ ] Comprobar que aparecen los botones `−10` y `+10` para gramos o mililitros, según la unidad elegida.
- [ ] Aumentar 100 g a 110 g y disminuir de nuevo a 100 g.
- [ ] Cambiar la unidad, cuando el alimento tenga una opción compatible, y comprobar que la etiqueta del incremento se actualiza.
- [ ] Verificar que el panel de alimento seleccionado y sus nutrientes se recalculan al cambiar la cantidad.
- [ ] Agregar el alimento a la comida y confirmar que aparece en el constructor.

## Ingredientes de la comida

- [ ] Comprobar que cada ingrediente tiene controles rápidos junto a su cantidad.
- [ ] Aumentar y disminuir la cantidad de un ingrediente.
- [ ] Confirmar que el total del ingrediente, los macros de la comida y los campos de resumen se actualizan.
- [ ] Agregar un segundo alimento y comprobar que la fila nueva también recibe los controles, una sola vez.
- [ ] Duplicar un ingrediente y comprobar que la copia también recibe controles.
- [ ] Quitar un ingrediente y probar «Deshacer»; el alimento debe volver a su posición y mantener una cantidad válida.

## Validación y protección del borrador

- [ ] Escribir manualmente una cantidad vacía, cero o negativa y verificar que E24 marca el error y bloquea el guardado.
- [ ] Usar `+` para corregir una cantidad inválida y comprobar que se vuelven a calcular los totales.
- [ ] Probar el mínimo y el máximo razonables del campo; el control de decremento/aumento debe deshabilitarse en el límite.
- [ ] Cambiar nombre, horario o cantidad y cerrar el editor: debe aparecer la confirmación de cambios sin guardar.
- [ ] Elegir «Seguir editando» y verificar que el borrador permanece.
- [ ] Repetir y descartar explícitamente; la comida previamente guardada no debe modificarse.
- [ ] Guardar una comida de prueba, cerrar y volver a abrirla; las cantidades guardadas deben conservarse.

## Presentación y accesibilidad

- [ ] Probar el tema claro y el oscuro.
- [ ] Probar anchos de teléfono pequeño, teléfono habitual, tablet y escritorio.
- [ ] Verificar que no aparezca desplazamiento horizontal.
- [ ] Navegar con Tab y activar los botones con Enter/Espacio.
- [ ] Confirmar que los nombres accesibles indican la unidad y el sentido del ajuste.

Si algo no coincide, anotá el paso, el tamaño de pantalla y si el editor era una comida nueva o una comida guardada antes de modificar datos de producción.

---

<!-- Archivo original: tests/MANUAL-E66-CONSUMPTION-CHECKLIST.md -->

## tests/MANUAL-E66-CONSUMPTION-CHECKLIST.md

# Checklist manual E66 — Resumen nutricional y consumo

Usá una cuenta de prueba y un día con varias comidas y alimentos. No hagas estas comprobaciones por primera vez sobre datos de producción.

## Resumen diario

- [ ] Confirmar que el bloque de consumo muestra calorías, proteínas, carbohidratos y grasas consumidas.
- [ ] Confirmar que cada indicador compara el consumo real con el total planificado del mismo nutriente.
- [ ] Marcar un alimento como consumido y comprobar que el porcentaje se actualice sin recargar la página.
- [ ] Desmarcarlo y comprobar que el porcentaje vuelva al valor anterior.
- [ ] Comprobar que el consumo superior al plan muestra el porcentaje real (por ejemplo, 110%) sin que la barra desborde su contenedor.
- [ ] Usar un alimento con algún nutriente faltante y comprobar que el indicador afectado muestre «Comparación incompleta», no un porcentaje basado en cero.
- [ ] Revisar un día sin cantidad planificada y comprobar que muestre «Sin cantidad planificada».

## Progreso por comida

- [ ] Comprobar una comida sin alimentos consumidos: «Todavía sin consumir» y 0/N.
- [ ] Marcar un alimento individual y comprobar que el estado cambie a «En progreso».
- [ ] Marcar todos los alimentos y comprobar que muestre «Comida completada» y N/N.
- [ ] Desmarcar un alimento y comprobar que vuelva a «En progreso».
- [ ] Usar «Marcar todos» y «Marcar ninguno» y verificar que el progreso acompañe cada operación.
- [ ] Confirmar que las etiquetas y los botones siguen siendo accesibles con teclado y lector de pantalla.

## Persistencia y regresión

- [ ] Recargar la página y confirmar que el estado de consumo se conserva según lo guardado.
- [ ] Repetir una modificación con la conexión temporalmente interrumpida y comprobar el estado de sincronización pendiente; al recuperar la conexión, confirmar la sincronización.
- [ ] Cambiar de día y regresar: comprobar que no se mezclen consumos de días distintos.
- [ ] Cambiar de usuario de prueba: comprobar que no se muestren consumos de otra cuenta.
- [ ] Abrir y cerrar los detalles de alimentos (E64).
- [ ] Usar los controles rápidos de cantidades en el editor (E65), guardar una comida y comprobar que los totales se actualicen.
- [ ] Revisar el panel en tema claro y oscuro, en móvil, tablet y escritorio.
- [ ] Confirmar que Entrenamiento conserva su funcionamiento habitual.

## Nota

Las pruebas automáticas de E66 usan datos locales simulados. Esta lista verifica el comportamiento integrado con la instancia real de Supabase y no debe sustituirse por una prueba de navegador aislada.

---

<!-- Archivo original: tests/MANUAL-E67-FOOD-SEARCH-CHECKLIST.md -->

## tests/MANUAL-E67-FOOD-SEARCH-CHECKLIST.md

# Checklist manual E67 — búsqueda y asignación de alimentos

## Recorrido principal

- [ ] Abrir Alimentación y luego el menú para agregar un alimento.
- [ ] Confirmar que el primer elemento visible sea la búsqueda y que aparezcan los pasos Buscar → Elegir → Cantidad y agregar.
- [ ] Escribir dos o más letras y comprobar que aparezcan sugerencias automáticas.
- [ ] Elegir una sugerencia con el mouse y confirmar que se muestre la cantidad.
- [ ] Elegir una sugerencia con teclado: escribir, usar Flecha abajo y pulsar Enter. Debe seleccionar la sugerencia activa sin lanzar simultáneamente la búsqueda completa.
- [ ] Escribir sin una sugerencia activa y pulsar Enter o «Ver todos los resultados». Debe ejecutarse la búsqueda completa.
- [ ] Seleccionar un resultado del catálogo y comprobar que la cantidad, la unidad y los controles rápidos E65 sigan disponibles.
- [ ] Abrir «Opciones adicionales (opcional)» y comprobar preparación/equivalencias; volver a cerrarlo.
- [ ] Pulsar «Agregar a esta comida» y verificar que el alimento pase al borrador de la comida y que se actualicen los totales.

## Opciones secundarias

- [ ] Abrir «Usar recientes o favoritos» y comprobar el acceso a ambas pestañas.
- [ ] Seleccionar un reciente o favorito; comprobar que la selección siga funcionando y que el panel secundario se cierre al avanzar.
- [ ] Abrir «Crear o administrar alimentos» y probar los botones existentes de alta/administración.
- [ ] Seleccionar un alimento y abrir «Guardar o marcar como favorito»; comprobar que ambas acciones existentes sigan respondiendo.
- [ ] Confirmar que «Agregar a esta comida» siga visible como acción principal sin abrir las opciones secundarias.

## Regresiones y accesibilidad

- [ ] Comprobar que la información nutricional incompleta se identifique como incompleta y no se presente como cero.
- [ ] Comprobar errores de búsqueda, lista vacía y resultados lentos.
- [ ] Probar navegación solo con teclado y verificar foco visible.
- [ ] Probar en tema claro y oscuro, y en anchuras de 320, 390, 768 y escritorio.
- [ ] Agregar un alimento y comprobar que los detalles de la tarjeta se puedan abrir y cerrar (E64).
- [ ] Comprobar que el editor siga avisando ante cambios sin guardar y que las cantidades inválidas sigan bloqueadas (E24/E65).
- [ ] Confirmar que el consumo/planificación del panel no haya cambiado (E63/E66).
- [ ] Hacer una comprobación con tu cuenta real: búsqueda, selección, guardado, recarga y sincronización. Esta parte no queda certificada por las pruebas locales de E67.

---

<!-- Archivo original: tests/MANUAL-E68-CATALOG-CHECKLIST.md -->

## tests/MANUAL-E68-CATALOG-CHECKLIST.md

# Checklist manual E68 — Catálogo y alimentos personalizados

## Catálogo de alimentos

- [ ] Buscar un producto con todos los nutrientes principales disponibles y verificar que se distingan fuente y estado de calidad.
- [ ] Buscar un producto al que le falte uno de los nutrientes principales; debe mostrar `—`/«No informado» y no debe permitir agregarlo a los totales como si el dato fuera cero.
- [ ] Buscar un producto cuyo valor nutricional sea realmente cero y verificar que el cero se mantenga visible cuando el campo está confirmado.
- [ ] Buscar un producto con los cuatro nutrientes principales completos y fibra ausente; debe mostrar «Fibra no informada», pero permitir usar calorías/proteínas/carbohidratos/grasas.
- [ ] Comprobar que la procedencia y la calidad no se presenten como verificación personal si solo provienen de una fuente externa.

## Crear alimentos propios

- [ ] Abrir «Crear alimento propio»: nombre y cuatro nutrientes principales deben comenzar vacíos.
- [ ] Intentar guardar sin completar los cuatro nutrientes principales; el formulario debe solicitar los datos.
- [ ] Completar los cuatro nutrientes con valores de ejemplo y dejar fibra vacía; el formulario debe aceptar que la fibra sea opcional.
- [ ] Introducir un cero en un nutriente principal solo cuando la etiqueta indique cero y verificar que se conserve como cero explícito.
- [ ] Ingresar una suma de proteínas, carbohidratos y grasas superior a 100 g por 100 g; debe mostrarse una advertencia y bloquearse el guardado por incoherencia.
- [ ] Ingresar calorías muy distintas de la estimación 4/4/9; debe aparecer una advertencia no bloqueante para revisar la etiqueta.

## Editar alimentos propios

- [ ] Editar un alimento con grasas sin informar: el campo debe abrir vacío y conservar su marcador.
- [ ] Completar las grasas y dejar fibra vacía; al guardar, debe desaparecer solo el marcador de grasas y permanecer el de fibra.
- [ ] Editar ese alimento, ingresar un valor de fibra y guardar; debe desaparecer el marcador de fibra.
- [ ] Confirmar que la tarjeta de «Mis alimentos» muestra `—` para la fibra pendiente y «Fibra no informada» como estado opcional.
- [ ] Confirmar que un cero confirmado sigue apareciendo como `0`, no como `—`.

## Descripciones y detalles en comidas

- [ ] Abrir una comida que tenga descripción/resumen de alimentos.
- [ ] Plegar sus detalles: debe ocultarse tanto el cuerpo de detalles como la vista previa de alimentos de la cabecera.
- [ ] Volver a abrir: debe reaparecer el mismo texto, sin duplicados ni pérdida.
- [ ] Crear/editar una comida y confirmar que las tarjetas agregadas dinámicamente también respetan el plegado.

## Diseño y accesibilidad

- [ ] Verificar el formulario en móvil: los campos deben quedar en una columna y las etiquetas tener buen contraste.
- [ ] Verificar escritorio: los campos deben conservar una distribución cómoda en dos columnas.
- [ ] Repetir en tema claro y oscuro.
- [ ] Comprobar navegación por teclado, foco visible y botones de cancelar/guardar.

## Persistencia real

- [ ] Con una cuenta de prueba de Supabase, crear un alimento propio y comprobar que `nutrition_missing_fields` conserva `fibra` cuando se deja vacía.
- [ ] Editar y completar la fibra; verificar que el marcador se elimine.
- [ ] Cambiar de cuenta y verificar que «Mis alimentos» solo muestre los datos de la cuenta activa.
- [ ] No ejecutar migraciones por E68: esta etapa no agrega ni modifica SQL.

---

<!-- Archivo original: tests/MANUAL-E69-COMPREHENSIVE-AUDIT-CHECKLIST.md -->

## tests/MANUAL-E69-COMPREHENSIVE-AUDIT-CHECKLIST.md

# Checklist manual E69 — Auditoría integral de Alimentación

Usar una copia de seguridad reciente. Probar primero con una cuenta de prueba y datos no sensibles.

## Tarjetas y detalles

- [ ] Abrir una comida que tenga varios alimentos.
- [ ] Pulsar «Ocultar detalles»: desaparece la vista previa, categorías y nutrientes extendidos.
- [ ] Actualizar el estado de consumo de uno de sus alimentos: los detalles siguen cerrados.
- [ ] Editar la comida y volver a la lista: la tarjeta no se abre inesperadamente.
- [ ] Volver a pulsar «Ver detalles»: se muestra la información completa.
- [ ] Crear otra comida durante la sesión: el comportamiento por defecto se aplica a la tarjeta nueva.
- [ ] Cambiar Adaptable/Compacto/Completo desde «Personalizar vista»: se respeta la preferencia recién elegida.

## Búsqueda y alimentos

- [ ] Buscar por nombre, marca y términos con tildes/sin tildes.
- [ ] Seleccionar sugerencias con mouse y teclado (flechas, Enter y Escape).
- [ ] Agregar un alimento del catálogo, uno favorito, uno reciente y uno personalizado.
- [ ] Comprobar que un cero explícito se diferencia de un nutriente no informado.
- [ ] Crear un alimento personalizado con los cuatro macros principales.
- [ ] Dejar fibra vacía y comprobar que queda como dato no informado, no como cero.
- [ ] Editar el alimento y completar fibra: desaparece únicamente el aviso de fibra faltante.
- [ ] Intentar guardar con un macro principal vacío: el formulario lo impide y explica qué campo falta.

## Editor, cantidades y guardado

- [ ] Crear una comida, ajustar cantidades con −/+ y comprobar los totales.
- [ ] Cambiar la cantidad manualmente y salir del campo para recalcular.
- [ ] Intentar cerrar o cambiar de comida con cambios pendientes: aparece la protección correspondiente.
- [ ] Guardar y comprobar que la comida aparece una sola vez.
- [ ] Recargar la página y comprobar que los datos guardados reaparecen.
- [ ] Editar una comida y cancelar: el original permanece intacto.
- [ ] Editar una comida y guardar: se actualiza la misma comida.
- [ ] Eliminar una comida de prueba y confirmar que desaparecen sus elementos asociados sin borrar otras comidas.

## Consumo y resumen

- [ ] Marcar un alimento como consumido y verificar el resumen.
- [ ] Desmarcarlo y verificar que el resumen vuelve al valor anterior.
- [ ] Marcar todos y comprobar el estado de la comida.
- [ ] Cambiar de día y volver: el estado de consumo corresponde al día correcto.
- [ ] Verificar que los datos desconocidos no se muestran como ceros.

## Despensa, recetas y compras

- [ ] Abrir una receta y consultar ingredientes.
- [ ] Comprobar faltantes contra la despensa sin descontar existencias antes de confirmar.
- [ ] Probar una lista de compras con datos de prueba y revisar la vista previa antes de aplicar.
- [ ] Verificar que los productos manuales, comprados o archivados no desaparecen inesperadamente.

## Responsive, accesibilidad y cuenta

- [ ] Repetir las acciones principales en móvil, tablet y escritorio.
- [ ] Repetir en tema claro y oscuro.
- [ ] Navegar con teclado y comprobar foco visible y etiquetas accesibles.
- [ ] Probar cambio de cuenta: no deben mezclarse alimentos o preferencias de usuarios distintos.
- [ ] Revisar consola del navegador por errores al abrir, editar, guardar y borrar.

## Supabase real

- [ ] Comprobar que las migraciones ya instaladas corresponden a la versión del proyecto; E69 no agrega SQL.
- [ ] Confirmar en Network que las lecturas/escrituras corresponden a la cuenta autenticada.
- [ ] Verificar persistencia tras cerrar sesión, iniciar sesión y volver a cargar.
- [ ] Probar con dos cuentas de prueba y confirmar aislamiento de datos.

**Nota:** las auditorías automatizadas de esta entrega usan datos simulados. Esta lista es necesaria para certificar la instancia real de Supabase y su configuración RLS.

---

<!-- Archivo original: tests/MANUAL-E70-FLOW-AUDIT-CHECKLIST.md -->

## tests/MANUAL-E70-FLOW-AUDIT-CHECKLIST.md

# Checklist manual E70 — Flujos de Alimentación y navegación de despensa

Usar una copia de seguridad y, de ser posible, una cuenta de prueba.

## Despensa: foco y teclado

- [ ] Abrir Despensa con teclado y confirmar que el foco entra en el diálogo.
- [ ] Activar Inventario, Faltantes de compras, Uso de comidas y Movimientos con Enter.
- [ ] Después de cada cambio, confirmar que el foco permanece en la pestaña activa.
- [ ] Recorrer las pestañas con Tab y Shift+Tab; comprobar que el foco no sale del diálogo.
- [ ] Cerrar con Escape y comprobar que el foco vuelve al botón Despensa.
- [ ] Cambiar de pestaña no debe cambiar stock ni crear movimientos.

## Inventario y movimientos

- [ ] Crear un lote nuevo con nombre, cantidad, unidad y preparación.
- [ ] Editar marca, ubicación, vencimiento y notas; comprobar que no cambia la cantidad ni se altera el historial.
- [ ] Ajustar stock con ingreso y retiro; revisar los movimientos generados.
- [ ] Intentar una cantidad vacía, negativa o cero cuando no corresponde: debe mostrar validación.
- [ ] Archivar y reactivar un lote; confirmar que sus movimientos históricos se conservan.
- [ ] Revisar lotes vencidos y próximos a vencer; los vencidos no deben cubrir compras.
- [ ] Exportar CSV de cada vista después de cargarla y comprobar encabezados y cantidades.

## Recetas y plan de cocina

- [ ] Revisar disponibilidad contra despensa; el cálculo no debe descontar existencias.
- [ ] Elegir una receta incompleta; debe marcar revisión en vez de asumir stock disponible.
- [ ] Calcular un plan para varias recetas y comprobar consolidación de ingredientes/unidades.
- [ ] Cambiar la selección después de calcular: debe pedir recalcular.
- [ ] Cancelar el plan o cerrar el asistente: no debe escribir ni modificar inventario.
- [ ] Confirmar la preparación de una receta solo después de prepararla realmente.
- [ ] Si se pierde la respuesta de red, reintentar y confirmar que no se descuenta stock dos veces.
- [ ] Cambiar de cuenta durante una vista previa: debe impedir la confirmación.

## Lista de compras

- [ ] Generar desde el plan y revisar primero la vista previa.
- [ ] Cancelar la vista previa: la lista del servidor debe quedar sin cambios.
- [ ] Confirmar: solo se agregan/actualizan artículos generados según la propuesta.
- [ ] Los artículos manuales, comprados y archivados deben conservar su estado.
- [ ] Probar respuesta ambigua y reintentar: la misma operación no debe ejecutarse dos veces.
- [ ] Revisar cantidades/unidades desconocidas: nunca deben convertirse silenciosamente en cero conocido.

## Sesión, errores y pantallas

- [ ] Probar lectura, edición y movimientos con una cuenta real de prueba.
- [ ] Cerrar sesión, iniciar con otra cuenta y comprobar que los datos no se mezclan.
- [ ] Recargar y comprobar que inventario, recetas, compras y movimientos persisten.
- [ ] Revisar errores de red, tablas/RPC no instaladas y permisos insuficientes: la UI no debe mostrar cambios como confirmados.
- [ ] Repetir en móvil, tablet y escritorio; tema claro y oscuro.
- [ ] Revisar consola y Network para errores inesperados.

**Nota:** E70 no requiere una migración nueva. Los tests automatizados usan datos simulados y no sustituyen la comprobación de Supabase real/RLS.

---

<!-- Archivo original: tests/MANUAL-E71-FINAL-VALIDATION-CHECKLIST.md -->

## tests/MANUAL-E71-FINAL-VALIDATION-CHECKLIST.md

# Checklist manual E71 — cierre de Alimentación

Usar una cuenta de prueba y una copia de seguridad. No probar eliminaciones destructivas con información real.

## Mensajes y accesibilidad

- [ ] Abrir Recetas y Despensa: comprobar mensajes de carga, resultado, advertencia, error y estado vacío cuando correspondan.
- [ ] Confirmar que los mensajes conservan exactamente su texto y que el cambio de estado no altera cálculos ni datos.
- [ ] Verificar contraste en tema claro y oscuro.
- [ ] Navegar con teclado y comprobar que el foco visible no se pierde.
- [ ] Con lector de pantalla, confirmar que los estados se anuncian una sola vez y que los mensajes de carga se anuncian como ocupados.
- [ ] Activar movimiento reducido y comprobar que el indicador de carga sigue siendo comprensible sin animación.
- [ ] Comprobar ancho móvil de 320–390 px y escritorio.

## Recetas y preparación

- [ ] Crear una receta de prueba, completar ingredientes, cantidades e instrucciones y guardarla.
- [ ] Intentar guardar una receta sin ingredientes: debe impedirlo y conservar el borrador.
- [ ] Editar una receta y cancelar: no debe perder el contenido anterior.
- [ ] Abrir la preparación, revisar ingredientes, rendimiento y cantidades antes de confirmar.
- [ ] Cancelar la vista previa: el inventario debe permanecer igual.
- [ ] Confirmar una preparación de prueba: verificar el movimiento y el stock resultante.
- [ ] Simular o revisar un reintento de operación confirmada: no debe descontar existencias dos veces.

## Despensa, vencimientos y plan de cocina

- [ ] Cambiar entre Inventario, Faltantes, Uso de comidas y Movimientos con teclado; el foco debe permanecer en la pestaña activa.
- [ ] Comprobar que lotes vencidos o con cantidad desconocida no se presenten como disponibles.
- [ ] Abrir el asistente de vencimientos: debe ser orientativo y de solo lectura.
- [ ] Calcular un plan de cocina con varias recetas y comprobar que agrupa ingredientes compatibles sin duplicar existencias.
- [ ] Confirmar que el plan no modifica por sí solo el inventario ni la lista oficial de compras.

## Lista de compras y sincronización

- [ ] Generar una vista previa desde el plan de cocina.
- [ ] Cancelarla y verificar que no se escribieron cambios.
- [ ] Confirmar con una cuenta de prueba y revisar que los productos manuales, comprados y archivados se preserven.
- [ ] Comprobar que una respuesta ambigua/reintento no duplica operaciones.
- [ ] Confirmar que una vista previa obsoleta se invalida si cambian la lista, el plan o la cuenta.

## Supabase real y aislamiento de cuentas

- [ ] Revisar errores/respuestas en Network y en los logs de Supabase.
- [ ] Verificar RLS con dos cuentas de prueba distintas: cada cuenta solo debe leer y modificar sus propios datos.
- [ ] Probar cambio de cuenta durante una consulta: los resultados de la cuenta anterior no deben aparecer en la nueva.
- [ ] Recargar la aplicación y comprobar persistencia de comidas, recetas, inventario y compras.
- [ ] No ejecutar migraciones por esta etapa: E71 no incorpora cambios SQL.

## Regresión

- [ ] Confirmar que Entrenamiento, calendario y navegación general siguen funcionando.
- [ ] Volver a probar «Ocultar detalles» en una comida; una actualización del consumo no debe reabrirla.
- [ ] Probar menú Agregar alimentos y controles rápidos de cantidades.

---

<!-- Archivo original: tests/MANUAL-SYNC-PRODUCTION-CHECKLIST.md -->

## tests/MANUAL-SYNC-PRODUCTION-CHECKLIST.md

# Lista de comprobación de sincronización real (cuenta de prueba)

Este procedimiento se ejecuta manualmente en la aplicación publicada porque los tests locales no tienen acceso a la sesión real de Supabase.

- [ ] Usar una cuenta de prueba sin datos importantes.
- [ ] Crear una comida temporal y añadir un alimento detallado con unidad/conversión válida.
- [ ] Marcar «Consumir», desmarcar y volver a marcar; recargar y comprobar que prevalezca la última acción.
- [ ] Revisar el historial: como máximo una entrada por usuario, alimento y fecha según la restricción existente.
- [ ] Activar modo Offline en DevTools, cambiar el estado y confirmar que la interfaz lo muestre pendiente, no como sincronizado.
- [ ] Volver Online y usar «Reintentar sincronización»; comprobar que la cola solo se limpia tras confirmación.
- [ ] En lo posible, cortar la respuesta de red después de enviar la petición; reintentar y comprobar que no duplica el historial.
- [ ] Iniciar sesión en una segunda cuenta de prueba y confirmar el aislamiento de comidas, alimentos propios, preferencias, recetas e historial.
- [ ] Verificar que los cambios de una cuenta no actualicen estados ni mensajes de sincronización de la otra.
- [ ] Eliminar los datos temporales de prueba y confirmar que los datos personales reales no cambiaron.

No compartir contraseñas, tokens de sesión, service_role, nombres de alimentos personales ni IDs privados al enviar resultados.

## Copia y restauración de Alimentación (Etapa E1)

Ejecutar solamente con una cuenta de prueba y con una copia JSON recuperable. No probar el modo reemplazo sobre la cuenta personal como primer ensayo.

- [ ] Exportar una copia completa y confirmar que incluye `backup_format: agenda-fich-full-backup`, `backup_version: 3`, las seis colecciones nutricionales y `nutrition_local`.
- [ ] Abrir el archivo JSON en un editor local y verificar que el total de comidas, detalles, alimentos propios, recetas e historial sea coherente con la cuenta de prueba. No compartir el contenido privado del archivo.
- [ ] Intentar importar un JSON que no sea una copia Agenda FICH con Alimentación seleccionada. Debe rechazarse antes de cualquier escritura.
- [ ] Con un duplicado de prueba, quitar una colección nutricional del JSON y elegir reemplazar. La app debe abortar y mantener intactos los datos anteriores.
- [ ] Importar una copia completa en modo reemplazo dentro de una cuenta de prueba y verificar que la vista previa muestre cantidades antes de confirmar.
- [ ] Tras la restauración, comparar cantidades y relaciones: comida ↔ detalle, detalle ↔ alimento personal, receta ↔ ingredientes e historial ↔ fecha/alimento.
- [ ] Crear intencionalmente un consumo pendiente en la cuenta de prueba, exportar e importar la copia, recuperar conexión y confirmar que los IDs pendientes se remapean y el reintento se resuelve sin duplicar el historial.
- [ ] Repetir la prueba con una segunda cuenta de prueba y confirmar que no se mezclen datos ni estados de sincronización.
- [ ] Recargar enseguida y abrir la misma cuenta en otro dispositivo/navegador. Verificar que los registros restaurados persistan en Supabase.
- [ ] No dar la restauración por transaccional: esta etapa reduce riesgos, pero sigue usando varias solicitudes. Interrumpirla intencionalmente solo en un entorno desechable hasta implementar y validar el RPC transaccional.

No enviar contraseñas, tokens, claves `service_role`, correos personales, alimentos privados ni el JSON completo del respaldo. Para informar resultados, alcanza con indicar qué prueba pasó/falló, el mensaje técnico sin datos personales y los conteos generales.
