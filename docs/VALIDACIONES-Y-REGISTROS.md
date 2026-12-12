# Validación de la distribución compacta E72

- **83/83** archivos de pruebas Node ejecutados correctamente.
- **58/58** auditorías Python pasan análisis sintáctico.
- **281/281** recursos de ejecución existentes en E71 (JavaScript, CSS, SQL, `index.html`, manifiesto PWA y service worker) son idénticos byte por byte.
- **235/235** referencias locales de JavaScript/CSS encontradas en `index.html` apuntan a archivos existentes.
- **530** IDs HTML; ninguno duplicado.
- Los manifiestos `E72-INTEGRIDAD.sha256` y `E72-PROTEGIDOS.sha256` verifican correctamente.
- La compactación reduce el proyecto de **1008 a 435 archivos** (−56,8%) y de **30,5 MB a 6,3 MB** sin comprimir (−79,3%).
- Los informes JSON anteriores se preservan en `docs/AUDITORIAS-HISTORICAS.json`; las guías y checklists se conservan en los documentos consolidados. Las capturas históricas de prueba se quitaron porque son salidas regenerables y no forman parte de la aplicación.

La compactación no modifica la funcionalidad del sitio: los recursos de ejecución se compararon con el ZIP E71 y quedaron idénticos. Las pruebas no conectan a la instancia real de Supabase ni verifican RLS de producción.

# Validaciones, manifiestos y registros históricos

Se consolidan informes y salidas de pruebas de las etapas anteriores. Los manifiestos antiguos se conservan como referencia textual; para verificar el código de esta distribución se mantienen los manifiestos SHA-256 E71 en la raíz.

---

## E23-MANIFEST.txt

```text
AgendaFICH Alimentación — E23
Base requerida: AgendaFICH E22
Tipo de actualización: código frontend + pruebas; sin migración SQL nueva

Archivos reemplazados:
index.html
js/03-inline-script-03.js
js/49-nutrition-persistence.js
js/52-nutrition-meal-builder.js
js/54-nutrition-consumption.js
js/55-nutrition-live-summary.js

Archivos nuevos:
js/74-nutrition-data-integrity-e23.js
css/104-nutrition-calculation-integrity-e23.css
tests/nutrition-calculation-integrity-e23.test.cjs
tests/e23_calculation_integrity_browser_audit.py
tests/artifacts/e23/calculation-integrity-browser-audit.json
README-ETAPA-E23.md

Validación:
- Suite Node.js: 162 passed, 0 failed
- E23 browser audit: 7/7
- E20 autocomplete accessibility: 7/7
- E16 meal cards: 8/8
- E17 microinteractions: 8/8
- E18 view preferences: 8/8
- E19 visual consistency: 8/8
- JavaScript syntax checks: passed
- Supabase production integration: not verified in this environment; user should perform connected smoke test
```

---

## E24-MANIFEST.txt

```text
AgendaFICH — Etapa E24
Base declarada: AgendaFICH_Alimentacion_E23_completo.zip
Alcance: protección del editor de Alimentación, validación de cantidad y deshacer ingredientes.
No se agregan migraciones ni se modifican archivos de Entrenamiento.

Archivos necesarios para ejecutar:
- index.html (referencias a recursos E24)
- css/105-nutrition-safe-editor-e24.css
- js/75-nutrition-safe-editor-e24.js

Hashes SHA-256 de runtime:
31ed37c9512427fe60ce45de4f49f1f90aefb085234611411f00f021f748dfad  index.html
f262d45b35d50af0bc14b72e68a3c21f0bb900518bd26d53054be14cce70e9fe  css/105-nutrition-safe-editor-e24.css
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js

Pruebas:
- node --test tests/*.test.cjs: 167 aprobadas, 0 fallidas.
- tests/e24_safe_editor_browser_audit.py: 8/8.
- node --check en todos los JS: aprobado.
- Auditoría de recursos del index.html: 181 referencias, 0 rutas locales ausentes.

Limitación: no se verificó Supabase de producción; las pruebas de navegador usan datos locales.
```

---

## E25-MANIFEST.txt

```text
AgendaFICH — Etapa E25
Base: E24 comprobada en este ciclo de trabajo.
Alcance: integridad nutricional de recetas, protección del editor y propagación de datos incompletos al plan semanal.
Entrenamiento: sin cambios.
SQL: sin cambios; no se requiere migración nueva.

Archivos de ejecución modificados/agregados:
- index.html
- js/49-nutrition-persistence.js
- js/58-nutrition-advanced.js
- js/63-nutrition-week-plan-editor.js
- css/106-nutrition-recipe-quality-e25.css (nuevo)

Pruebas automatizadas:
- node --test tests/*.test.cjs: 172 aprobadas, 0 fallidas.
- 76 archivos JavaScript pasan node --check.
- E25 browser audit: 5/5.
- E23 browser audit: 7/7.
- E24 browser audit: 8/8.
- E20 browser audit: 7/7.
- E19/E18/E17/E16 visual/interaction audits: 8/8 cada una.
- E12 browser audit: 28/28.
- E10 visual audit: 14/14.
- E6 viewport audit: 7 tamaños; sin desbordamiento horizontal.
- HTML: 181 referencias locales comprobadas, 0 ausentes.
- 29 archivos JS/CSS de Entrenamiento comparados contra E24; 0 cambiados.

SHA-256 de los archivos de ejecución:
5ceae7ab8d60a6f275ac64292ed7f43ac4df8db28ed30391e92338bae0f27de6  index.html
06efff5e3b6781eeaa4b5c7d0cbb23de6450522849b25f67ff07fd4e1f3565c0  js/49-nutrition-persistence.js
51494da9dcaa124f45c41952d3bc58a08d5119b21c9a1f5aa901cbde2792bdfd  js/58-nutrition-advanced.js
d5d39762263214e7fa7dd45f8270ce781b26f059da637fe8baaa2522668e5dfb  js/63-nutrition-week-plan-editor.js
f8e302d7b51bc131c866894e070030c3df01f7d4c3d53be8c00fdfb88eaa241a  css/106-nutrition-recipe-quality-e25.css
```

---

## E26-MANIFEST.txt

```text
AgendaFICH — Etapa E26
Base: E25
Alcance: UX y confiabilidad de la lista de compras en Alimentación
SQL/migraciones: sin cambios
Entrenamiento: sin archivos modificados

Archivos de ejecución modificados/agregados:
- index.html (cache-bust de módulo 62 y carga de CSS E26)
- js/62-nutrition-week-planner-shopping.js (resumen, filtros, búsqueda y exportación de vista)
- css/107-nutrition-shopping-workflow-e26.css (nuevo; resumen y filtros responsive/accesibles)

Pruebas:
- node --test tests/*.test.cjs: 173 passed, 0 failed
- E26 pure utility tests: 8/8
- E26 Chromium mobile browser audit: 9/9
- JavaScript syntax: 76/76
- HTML local resources: 182 references, 0 missing
- E25, E24, E23, E20, E19, E18, E17, E16, E15, E12, E10, E6 browser/regression audits passed
- Supabase real instance: not tested; provider mocked for browser audit

SHA-256 de archivos de ejecución:
dd65c7d70cd2f20e5b19340c8d41fc9facec4cec56677572050b4eb8a10d427c  index.html
d4eaa7f87306ca3ea7ce837cce66a00d87cccb4f50782ad0104a9737a333466e  js/62-nutrition-week-planner-shopping.js
ef5f4f582c96d0543bf15c16aa6b4c437999ef8c57470a357f4aed4dd0402bc5  css/107-nutrition-shopping-workflow-e26.css
```

---

## E27-MANIFEST.txt

```text
AgendaFICH E27 — MANIFIESTO SHA-256
Base de actualización: E26
Alcance: Alimentación / revisión segura antes de sincronizar compras
SQL: sin cambios
Entrenamiento: los archivos existentes de JS/CSS permanecen idénticos a E26

SHA-256  ARCHIVO
17600a177ae913b143c4999132bb3948bcb065bb8e86e8f213e3e10d549db7c3  index.html
2a757cc51627e87512d89c28030f5fce081f6327d801b1a8192f7b12ba9dee6a  js/62-nutrition-week-planner-shopping.js
0c846aa523fab5c96ce57da3fb088ecd0477d81f2e1d85d9bc41b54442727236  css/108-nutrition-shopping-review-e27.css
475b0f84e4eca8a1507461d330a925409212b5debf0e4f980f98ba57ca51ade8  tests/nutrition-shopping-review-e27.test.cjs
610ec1f5fafacbc19d932bce6726513ea1a5aaa3668ca355bf1b0f0dffca0d80  tests/e27_shopping_review_browser_audit.py
cbdc6709f41d052ee6be9dc282655c9c8acc5aa88fdb8e7d5431d253f539befc  tests/nutrition-shopping-workflow-e26.test.cjs
089a270328cb41ab484e9cb39e971efac32e8562481adacda268e646e49231dc  tests/nutrition-week-plan-recipes-e2.test.cjs
1e6e62a9c7eabf926493fdce4b45843d21047c80389da8a566dde04688c74b57  tests/artifacts/e27/shopping-review-browser-audit.json
ef69ad627faef5e0ad46711fa61ba61ebdbac954cb7eb4a5db9b99b86f3aa048  README-ETAPA-E27.md
```

---

## E28-MANIFEST.txt

```text
AgendaFICH — MANIFIESTO SHA-256 E28
Base: E27
Alcance: recuperación de productos archivados y edición segura de productos manuales en Alimentación.
SQL: sin cambios.
Entrenamiento: no se modificó ningún archivo JS/CSS existente de Entrenamiento.
Hashes calculados sobre los bytes finales del proyecto. Este manifiesto se omite a sí mismo.

SHA-256  ARCHIVO
a1709470b628b1ee31d73730e987bbca3f89edf8b29ac03df6e56c1aa3a5733b  index.html
5fbecb46e3257ce56b102031e1dd3c87718cc1f8f013501b1377a7c05e46c8ac  js/62-nutrition-week-planner-shopping.js
84523bf7d2422838df8b91170d1f0a10497a16da4d2d54648ce4328ee7d2793b  css/109-nutrition-shopping-recovery-e28.css
8342670610ed4c0aa41617cc8b8818c67ddf82ca925445fa4c41f05f75d03db5  README-ETAPA-E28.md
04c1963a5c68ded51bbb19755e73923e09121ca7425b0bb14151a4f7d07da4ef  tests/nutrition-shopping-recovery-e28.test.cjs
9db2384443d7ff24630a365c8cf08aa1479e5da3f66c6419f9b1aa9c347b7a52  tests/e28_shopping_recovery_browser_audit.py
a475ddbf3d59e4d03026668ce6c67c659c6d8b526ea760b183b6648004992e98  tests/nutrition-shopping-review-e27.test.cjs
ba679b4476619f2ec3b20bc8cbde4ffa878195195d7e687526e03423e2b0093f  tests/nutrition-shopping-workflow-e26.test.cjs
b1f9be192247587ae52f9fd4e3df720be4d23a398b20ffc036ee44f2e04950c8  tests/MANUAL-SHOPPING-RECOVERY-E28-CHECKLIST.md
f75255eb0127b1f162b56a95c1c25954238ea49f505734eda1d36feab3d8b1d0  tests/artifacts/e28/shopping-recovery-browser-audit.json
939447a8a042cb4e93493d40d3a7ccf65cd8c18faf637b49b868eec385ba85c0  tests/artifacts/e28/e28-shopping-archive-panel-mobile.png
b40d1dc4f219bbb28db63e499a0231bef88036e1ef1e2486348b957cf432918d  tests/artifacts/e28/e28-shopping-inline-edit-mobile.png
20d465e84fa6a1220675080376261a04dff108d67990a5fdf167c68d583445d9  tests/artifacts/e28/e28-shopping-recovery-mobile.png
f584b746ebe8a44976893d372e52761fda4dc53f58b8635abe985d6dcb8ffe69  tests/artifacts/e28/e28-shopping-recovery-desktop.png
```

---

## E29-MANIFEST.txt

```text
AGENDAFICH E29 — MANIFIESTO DE INTEGRIDAD
Base de trabajo: E28 completo; sin migraciones SQL nuevas.
Los hashes SHA-256 siguientes corresponden a rutas relativas al directorio de este manifiesto.

74be31b495dea32d92dfe7725a2edbdc6fc142f598dca74a117068830bd8fa17  index.html
cbfbf3564bb018b5842ff10682b200970de03d0269ac4df8debecd1bec9fe5d9  js/63-nutrition-week-plan-editor.js
65a4a89300f65c1d9805ac53f20d47eccb9fa88bf8bed37c5cb70dc5ed9209a0  css/110-nutrition-week-plan-quick-actions-e29.css
a6313aac1b8a74e5f572a75786241bb0c76ab8f102f7be143bb199006bb92b22  tests/nutrition-week-plan-quick-actions-e29.test.cjs
fca0b02375b5762d372dc7c5041e707acd0913eaf1e39d2fccf2cef848bd98be  tests/e29_week_plan_quick_actions_browser_audit.py
50a2c0b2bf2495cc2367229144cf602c9639d1edc38815e4fa0f141c80201087  tests/nutrition-recipe-quality-e25.test.cjs
6952cb586c4a2e0c4ef54053e3e71fb1ada17ee554ee7c28068b66c8ce423e11  tests/MANUAL-E29-WEEK-PLAN-QUICK-ACTIONS-CHECKLIST.md
dcd9e183ef3302219248018027dd1fe6c95a6e37581569bf81f04f57ace66971  tests/artifacts/e29/week-plan-quick-actions-browser-audit.json
3092a8bde2c0f14c334a693af7c8337caf2d55bd39e97eb17573e0165e912058  tests/artifacts/e29/e29-week-plan-quick-actions-mobile.png
6b81eba5ff94618c103835631c66ff895cbf123bdd41a81967498bce351a5d6f  tests/artifacts/e29/e29-week-plan-quick-actions-desktop.png
0d9bc49231fd47895c7111ceb71f2ed319ddb31a4bd93e30d21f669aebfb85ac  README-ETAPA-E29.md
```

---

## E30-MANIFEST.txt

```text
AgendaFICH E30 - manifest de entrega

Base de instalación: AgendaFICH E29.
Alcance: Alimentación, editor de planificación semanal.
Migraciones SQL nuevas: ninguna.
Archivos existentes de Entrenamiento modificados: ninguno.

SHA-256 de los archivos relevantes del parche (rutas relativas a la raíz del repositorio):
89721f5bb2519cf1651a2923f98b8ffb1c93199cad2ae6a26b3188534886262c  index.html
f08c8142807e90cbd98591c592dec0022ecc29bfeb3b7d80e1878fec1899198a  js/63-nutrition-week-plan-editor.js
187a281c28c16de72c0541e82341f513060e2bee07dda9aafe7af5ab45008239  css/111-nutrition-recipe-portion-adjustment-e30.css
900ecb098c41e8f6f703baacdbdc3a75547d1843a93cffea91951445d8a0454b  README-ETAPA-E30.md
f8c9db783d9d352ef5f3fd7f2ee4ed5f6b52c285c06525bb52aac076fe4c11bf  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
b706226dac0939106960d9cdbf97da4c7cfca85c6253afc481efa6972db13a71  tests/e30_recipe_portion_adjustment_browser_audit.py
a34c6493f77f866b0465fe52dbc40e30b22b91608d96919533f567b9a7969c85  tests/MANUAL-E30-RECIPE-PORTION-ADJUSTMENT-CHECKLIST.md
46bc63f854bfbf614064e1dc450c0fabe7ef135079dfd4236e53ed0c86adfff8  tests/nutrition-recipe-quality-e25.test.cjs
dd9d9d7ce849f0fe5a7c1b1aa54bcc50b8daeac06aa93357c9494e7e53a72e15  tests/nutrition-week-plan-quick-actions-e29.test.cjs
d9ba46510e3a21928e929c273e06d90451b2162ba9aa9548c5758b2b95fd17d6  tests/artifacts/e30/recipe-portion-adjustment-browser-audit.json
da9b9871dc6e46f0b4f63df28d16e5733ba36e7b3f664cc3d8ed283ce2b6509b  tests/artifacts/e30/e30-recipe-portion-adjustment-mobile.png
89ce6455fd6964d9fdaa1253d3623ed96fa9237ed423de9974529e2485874415  tests/artifacts/e30/e30-recipe-portion-adjustment-desktop.png
```

---

## E31-MANIFEST.txt

```text
AgendaFICH E31 — SHA-256 manifest
Format: SHA256  relative/path
The manifest file itself is intentionally excluded.

29bd78daef3c3a2728abcd4c57e254a83a79ddac96652cd8c5712f5869ba5496  README-ETAPA-E31.md
e1d301d2d5c14beca37cda2e8b51b1d64dbd90bccaac455b80703083c6630dfa  README-INSTALACION-E31.md
d2bc545d32b00e1ae0b61621e8a8f494692f2c4a141013ea02369ba22649c631  css/112-nutrition-week-plan-copy-day-e31.css
08edef4a426320f800ac69e2d62942454af3e7c5be9a1f997dafff31f2a107a0  index.html
360b2e8deef167ed357bdc19f039dc5a8615257cacbab015c5ded1d8def5bc83  js/63-nutrition-week-plan-editor.js
830f41304f36c2574ffecf43b46931f3106e83e7bd85d254dfea99a8edefb69e  tests/MANUAL-E31-COPY-DAY-CHECKLIST.md
6a6af8eac55f9ffb2ffbf4f0734cc4ff172e392d770a337daa150eeb784f157c  tests/artifacts/e31/copy-day-browser-audit.json
8311b6a39e48268528a1a3fede40dfd38fa2a4829c96999f8fedd7ff789a7bd7  tests/artifacts/e31/copy-day-mobile.png
5279f607825c5e0742e5edc33af9803756f3d51d82743a309d7f0ccaccc39f15  tests/artifacts/e31/copy-day-preview-mobile.png
31b0c98e2aec2d6f4bbcaa3cbacfb9d3d297d10dd5556527aa95316f192f3fde  tests/e31_copy_day_browser_audit.py
d31e830e3cce89437204c50850811499786998db73d0de3dbe7695b79a45c85a  tests/nutrition-recipe-quality-e25.test.cjs
691d470a6c4f47818048632d4c529a887c479c81b6da94fcaaf72de73af33c35  tests/nutrition-week-copy-day-e31.test.cjs
6709b8ea572bfcafe05a11f95067ffe2f8a0feecabe80a12a385237c5cf4d984  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
44c1990fa0476beced1f7d28eec41b36e15ce4375dc4dc7c01820312e0c139b3  tests/nutrition-week-plan-quick-actions-e29.test.cjs
```

---

## E32-MANIFEST.txt

```text
AgendaFICH E32 — SHA-256 manifest
Format: SHA-256  relative/path
The manifest file itself is intentionally excluded.
b4165bf9041bb22adbabe155c75f098f1d954c77047abe39b74529e41a30a0c3  E23-MANIFEST.txt
0a4dafe9c20760238b0f3740f8506374430011e3dc6fb445aeeb9b004d5185d8  E24-MANIFEST.txt
17fc55aa0f194e950b4c037393612a1cce495a22874ce8bed5aeb779f9a07df0  E25-MANIFEST.txt
db727d071a04e4526b6884f727194ef27f45d301965b520b9c598e9f3701c517  E26-MANIFEST.txt
e2ba1b7e5cce6f4274bfe5e51bdf03e16f2a8037e0451f70d366cf37da2b651f  E27-MANIFEST.txt
e247f12f533ad579b6ebe7db0b5b90fab888fe458cc95d3a23a6557657a1317b  E28-MANIFEST.txt
61f5942ab294ae4c655c5b4bfcc64c253008f0ea6f9f88bb32a60d1124bcdbc5  E29-MANIFEST.txt
564f936eea8fea4cb9a3c98128caee51b9889e503fb69e5602d9d82f8798d10f  E30-MANIFEST.txt
7cde6a2e28dd6e5b98982e4d07f158da29f1294fcee0ad59c959e60fed6e1102  E31-MANIFEST.txt
f280f557a16d6d849918d81fa81a50c7c7d9bc58b998ac51108abe309a2e1778  E32-VALIDACION.txt
23fee9130581530b6aa43935ff9e559560978e55f97471999bedc9599dc6e069  README-CORRECCION-PERSISTENCIA-ENTRENAMIENTO.md
6393553309af5c33027f5cbe982e7661dbf1e8f1afa7f4bcb52c3f7fb4220aa9  README-ETAPA-B1.md
3e35331fdfd47168533329f0e177efdd260c2f744846a0f2bfb370c2f3d51989  README-ETAPA-B2.md
cd9efec8db9649a1696799eb8b3c1b69b1b741b37568a141791190b6dc58432c  README-ETAPA-B3.md
d88d364277b113a6777e60ca4b2eb654d67aca797253fa1614c93aaada23c283  README-ETAPA-C1.md
55364eea7e3333be00959ad81dd1a4613d15bdf53fd435a44f1f6ddfdf591ed6  README-ETAPA-C2.md
51a6053aa84392bac0e5b3afa6c1320071b3bc89d7d37b3b971816f0f685417f  README-ETAPA-D1.md
a9317dd32e9cf6201714c3cd92a467a27f16bad57115458db6db6dfb3e633a40  README-ETAPA-D2.md
33c503edce3c23e055df2605959e9820d5489481d47118208916f8958a0c1d9e  README-ETAPA-D3.md
be609abb8fe7315775d314f3bf274626c933e07a4020847ea6e12aac6d247ed5  README-ETAPA-D4.md
1a42f96f196d15ce1ddd6c08ee8e02edef164882c4a327411f7ad43f06438c83  README-ETAPA-D5.md
05133337d63644014303ec15abc641a4e28a381a80bbcee40c83d0039a135471  README-ETAPA-D6.md
62bdcad78b7a3b03bb21a43375665dc1a32793e3e2db606e03bde36ac17f8286  README-ETAPA-D7.md
8078c6950993cba0d47d72984987e46aaeda4b2d1e59cee28697b3ae15738dae  README-ETAPA-D8.md
09c033076f9808cfb42c8120dff4f25d18eaf6efcc1ad6c12933af049d668e18  README-ETAPA-E1.md
7ffc85c01b83791d7f0f7132187ebb8056944e2c39ccd2a0e1db4e1391e10138  README-ETAPA-E10.md
acd13d605a9ef07e5ba91b97a5042a49d1588ac1039b721a3b3beed000e6258a  README-ETAPA-E11.md
9d821deb4d7ee93ddc33ab4878679c05524f080d46f001bbfcd8ec269f98bb09  README-ETAPA-E12.md
9671b14bbf70899f5b37c09a164abb4f55c3f3b42c23f3909d589e7652aaeb9c  README-ETAPA-E13.md
5a28c73f6bf680365fcdc05f222667708d695fc9b8f531c4c8dbface10ccfd5e  README-ETAPA-E14.md
431394ff240468af25819eee855669152672069e55c9aed8b8d25f1ac6135ec0  README-ETAPA-E15.md
c8ca9232daffaf65add516c7f2f1f3a90c5dd990a5d67ff0c0dde69934f1c8c8  README-ETAPA-E16.md
893ac97d568cc51cc633d000890bc069d5fe6bf2247fbfaf016fc243c84c3efd  README-ETAPA-E17.md
851aa6cd333de6c730d150be9071745260eb94b0e381b9f2a4f561f655c55a48  README-ETAPA-E18.md
f060cfc5057c95c7cd1a37aa3ff63d4b40f6dfbe096a83d611259355fe7fae0d  README-ETAPA-E19.md
e39317ac6e00e97dd4fa3bd98c77a2c8f2c5fbf9e3a9fe086ddc72a19b0dbe3b  README-ETAPA-E2.md
680d64f92a326b5a3de256b4438d8a3dfbf2da6a212441169c331d7d34b17e08  README-ETAPA-E20.md
62f0e7d57e497303ff19b725ae411e060e69a9c521915f5d62432fd646040e3d  README-ETAPA-E21.md
314b4acd56202ffda09a84ba3e0d9d7bb56815733a15bd44e3a7ebd73c522606  README-ETAPA-E22.md
526f26136e2cea2733a50c09f40eee8b5ec5d5f116bd810a11042a70f7494743  README-ETAPA-E23.md
a5ded6b15a1237ed0082a3a5505c931a12d28c14d1a7f51755cc2abacc60c443  README-ETAPA-E24.md
bb5e09db0b681d31125953141b6826b145afb245293c4d4f880efa00b26fbcae  README-ETAPA-E25.md
9e230fcc2bda274f206b811b3b0094ae48f9f92b7826e3d25663a274fc0f79da  README-ETAPA-E26.md
ef69ad627faef5e0ad46711fa61ba61ebdbac954cb7eb4a5db9b99b86f3aa048  README-ETAPA-E27.md
8342670610ed4c0aa41617cc8b8818c67ddf82ca925445fa4c41f05f75d03db5  README-ETAPA-E28.md
0d9bc49231fd47895c7111ceb71f2ed319ddb31a4bd93e30d21f669aebfb85ac  README-ETAPA-E29.md
b71ac63b1c3e9b321c004604cd05bc66534e9797900369031494abbd819f548f  README-ETAPA-E3.md
900ecb098c41e8f6f703baacdbdc3a75547d1843a93cffea91951445d8a0454b  README-ETAPA-E30.md
29bd78daef3c3a2728abcd4c57e254a83a79ddac96652cd8c5712f5869ba5496  README-ETAPA-E31.md
475aa8daa2398e9e21d81c6152d57f6b9847e4b95a0b680f16ef38f2e33bba6a  README-ETAPA-E32.md
f2b6c130177236e17f7db8ea9ae6c279b81d06e6918a28dcf308d43c6042a04a  README-ETAPA-E4A.md
9ca362b849af3994ded1fa20bfa7adb4078a55976ab2c5dda39884416300aedb  README-ETAPA-E4B.md
a7f42725bd8f8e9bbd8cf7045e1c160707dcd8f998d6a6f3d523f8f1b3a0b1e8  README-ETAPA-E5.md
fd44c2e7175b4493fd78e0f633efeb730b6cd4a728c885e0685a27ea3e94367c  README-ETAPA-E6.md
ff0e02f45efba44c21e3c42954c46f385bb989865eeafecfe580e14d2bac21ef  README-ETAPA-E7.md
60c9309036b3576a564e20971693ee9a286b6d3b628159ec03051aa0ea8ace41  README-ETAPA-E8.md
906a2737e3c102143a4c24f601d1ea6dafc6e06d1b6b2c67a4893f46cd70c37d  README-ETAPA-E9.md
2dff1e4496a201a4f38462e6dca6b5d36c2d643617f3d3688df229bef9decc31  README-ETAPA5.md
7f31ec6446743f9decc1bc15b053f9e68654dc42354b3983514bb49a4d933993  README-INSTALACION-E30-PATCH.md
e1d301d2d5c14beca37cda2e8b51b1d64dbd90bccaac455b80703083c6630dfa  README-INSTALACION-E31.md
be3ea5f27eb51cb48960b43457f72f36982eced5bf13f43b39dd3c1cc62af366  README-INSTALACION-E32.md
84fc3c889587a256424df03b4fdf5da915da91207f23ac297414d735d22d2268  README-MENU-AGREGAR-ALIMENTOS.md
ac5120caa82a816f6aafe8699425fcf39d63df18515ca1f9844c528ce2466882  README-NUTRITION-PRODUCTION-HARDENING.md
74dfbab32e3279edde36f097041fb823245194d4e9b538476ee120600054646e  README-live-summary.md
65dc23d52f54cf94d1c641c67a012e214d38d19c9f1d385e4aeafd3c03626368  README.md
646ec971ee621e1618c708b1f279631a58fd13c1109fb85d54e8bcdacb445385  css/00-inline-style-00.css
a0494b70a5ad444fd698e769506b79f37c3f65fa68c08cc987b87eccd86ec1d6  css/01-v22-top-search-style.css
57338e6e2207f42d215200829350b1207a8e75f7197815dea9b7cdf321330364  css/02-v16-settings-style.css
eec54c4d6588d0f0c8d1d7816ed4bede0920b48f7a8de04df1b812332a5320df  css/03-v15-final-fixes.css
9a002ed787b7d0098fe2ad86468aebf23cb5707a7fe37cedb6ce55980c2558c9  css/04-v22-search-fix.css
3aed04dc81e3bcba2d6cd4598894fa14b8bbada06c63559b2269990727bcfd52  css/05-v21-clean-import-style.css
79aaa773d534efbb229cab7b735346e9c1aabaf25d803d6b07ac428113b22894  css/06-v22-focus-remove.css
a4930599c24d5d3d2c97e151b727ac07f2c0ab112ffe61be4d443d6765837d84  css/07-v23-search-professional.css
96277e74b95931bbef03d187de6f0b89df9a12939302514b1e5d55753bcc826d  css/08-v24-upgrades.css
9b3e953a5a0460188ab95daad3d7daa027c7413098c70fe9f772b57ae6610ea4  css/09-v25-upgrades-style.css
0f337af17d159aaddaa652f402e392a3c5c5cd1d523d97ff0e63acf661885748  css/10-v26-final-mobile-fix.css
54db8e9183f436b3ad979f7a6184115949561432ab74681cff22ea801084ea9d  css/100-nutrition-view-preferences-e18.css
c3d2e6379893aacafd9240931d1fab4e8543c73cc949223a398cad6abb2f4026  css/101-nutrition-visual-consistency-e19.css
c81d7ce30540d2d0feb88b7798519ebfb4b3d51a7c4d1e0b4f68c9d7a8089483  css/102-nutrition-autocomplete-accessibility-e20.css
3b01503f1d67c2f689308f8b1830a7b8aa00d83d2d701508514dddf303381d0c  css/103-nutrition-workflow-polish-e22.css
a5210372e4253a70c3b59f912e76e13d059b6579f6c965468e4bf29f22387e6c  css/104-nutrition-calculation-integrity-e23.css
f262d45b35d50af0bc14b72e68a3c21f0bb900518bd26d53054be14cce70e9fe  css/105-nutrition-safe-editor-e24.css
f8e302d7b51bc131c866894e070030c3df01f7d4c3d53be8c00fdfb88eaa241a  css/106-nutrition-recipe-quality-e25.css
ef5f4f582c96d0543bf15c16aa6b4c437999ef8c57470a357f4aed4dd0402bc5  css/107-nutrition-shopping-workflow-e26.css
0c846aa523fab5c96ce57da3fb088ecd0477d81f2e1d85d9bc41b54442727236  css/108-nutrition-shopping-review-e27.css
84523bf7d2422838df8b91170d1f0a10497a16da4d2d54648ce4328ee7d2793b  css/109-nutrition-shopping-recovery-e28.css
88e5685a5cc643a52da8330f3945a97cb97a9b6d274e0979f6d3393554b840e8  css/11-v27-polish.css
65a4a89300f65c1d9805ac53f20d47eccb9fa88bf8bed37c5cb70dc5ed9209a0  css/110-nutrition-week-plan-quick-actions-e29.css
187a281c28c16de72c0541e82341f513060e2bee07dda9aafe7af5ab45008239  css/111-nutrition-recipe-portion-adjustment-e30.css
d2bc545d32b00e1ae0b61621e8a8f494692f2c4a141013ea02369ba22649c631  css/112-nutrition-week-plan-copy-day-e31.css
7852a417f32bef1d598514a9f56a75990bf90b0e6eeed010a06e369919b504ea  css/113-nutrition-week-templates-e32.css
512b5fb858141f8b9b23990f4ff270529236ce4b01c46445199337bb9f561397  css/12-v28-workout-mode-style.css
f8549e9ba8291092cbdc00431e090d065bdf3d399a1252672580e112e12a1ce7  css/13-v31-persistent-training-css.css
394f0b871bae88e03437574c8b6b0b215f8e1d5d452ecb811fad3caf168e2fd6  css/14-v32-final-layout.css
d9f36260967a2dbdb0e3d0ca195ed03ed642b172c414c8aa00f49b44bd4765e9  css/15-final-single-floating-nav.css
5784d4afdfad9b91af3b45c0d4cb94949d65d1dc9cbde2b4e0f57d20ae9c6e9f  css/16-v33-section-isolation.css
64247051abbc9e993dfd89efeb9776a7e062172f4ede3c1b06e349ec84158d60  css/17-v44-home-only-fix.css
cb6c6d93e2affbf58f75798ba9157943e34ce3d78e5d1926371a710bd98dc40d  css/18-v48-training-actuals-style.css
22f22a455a3b18b7779f50189a50741993d3f121b6b829b46fe4aa2167205c33  css/19-v49-training-cancel-comparison.css
d6eb7151b108cbbcd394289966ccbb344e62bc88e6054f833db11bf28cd55966  css/20-v54-template-style.css
74c1fb74e50c9a7dfa6bd341e73c52b08669ceec20835cef525ba80ea7dca8ed  css/21-v57-focus-task-style.css
ede15ea5e48f7e15a95f9b818b65c5a0e71240f72fbe0cac4778def0ffb8e4dc  css/22-v58-training-input-fix.css
d63fb79d7613abf2f663b94e58a6be2e4943d4f936234c76734d902fb3295806  css/23-v58-persistence-fix-style.css
c9d0c41934a21cb0470b989eb8b8e93f6f4b55017a9d637c32894ae338300a0b  css/24-v59-training-editor-style.css
df240e0eecd9a893d74bee085d4bea1145cf37bd7278427723270e0cfd6c2ef4  css/25-v60-training-fixes.css
5b58ebfed26a8b7a23a21cdfe2a1c857f640352e7aedc4096999b4eabb7e3564  css/26-v61-training-series-fix.css
b9f18f775228918c6a15cd2dd53b276199771a99056f993abd3fbf6830466785  css/27-v62-productivity-style.css
138efe7611296eb098e98874f860ea9df8aeb1837249905075f50b5c94def75e  css/28-v63-progress-metric-style.css
094b0423b984ba3d1612d0d33717ee1d1b49bb5deff9d044c882635b3e2e9be7  css/29-v78-training-finish-style.css
30c545d226f89a0b0523acaa99b8c496860d2656330d05eeb6c0baf45ec15421  css/30-agenda-structure-guard.css
918a1134931e5bac4a892dfc99d89177b932baa1bbf379cc78cfc59f75046133  css/31-v33-upgrades-style.css
e13942c3658e65f91621d58c00005cce2ad477fb123b2d05061ab234a843925b  css/32-v34-upgrades-style.css
b649775f9b78175b914aaa72d1f3e8d91d5e884fa8e2523f1c664688034e64a8  css/33-v35-upgrades-style.css
49540e75c3754814edb24739a12074750666dca438f99fd0b264b2c8e1fd9df4  css/34-v36-enhancements-style.css
e31931e6eecaf28d09ce1064d49bd3dec0c5436b59fc0bf7481f86e981b5e8fc  css/35-v37-advanced-style.css
0285456714e0c43d2e6d4e531c2d69962131b777805713ee31d892243030e971  css/36-v38-productivity-style.css
2a05f6e810aaefae0038b60fbb536d5657a7c3ae4525f7e58c486687507d6e8c  css/37-v39-sync-style.css
e5dc9ebef3fd52ad9e7374da035ac28fb50f0e50ae1056829b1b43d503ae7864  css/38-v40-smart-style.css
5e156f31c3cf8453fbcc78e42dc50381229fe38e4c23051aff85a35bafcc7f2b  css/39-v41-productivity-style.css
a42f3ad1254b142e7fb5e61fc353d2055c9c9aa3bd57773d0fadfae5d7f20305  css/40-v42-desktop-nav-enhancement.css
7e9387d79059502e952c9dcbfd6a3b9b5bf76ed7927fe305d5934595a487ef1d  css/41-v44-suite-style.css
04ecf3196ecac86680e9baa0ce46333a67a0a51d3cf7dd837c29e93d08109272  css/42-v45-productivity-style.css
ee846bb1a392921f35d85bbf0fafaa7ed4f2ab846994e366faed772c89351ca8  css/43-v46-timeblock-style.css
13474846dba8f0513c5920b5912c4f4440ab6113fddf3a8aca73db4038c4549f  css/44-v47-training-reps-style.css
7a21a01a5cca9122475f35076c5ebabd9dd7a9cefff42ad669bbcc08150efaae  css/45-v50-upgrades-style.css
a1183117a1bc1f22951ea3b35a99b52599f3b75e22832149f92e0117312dada1  css/46-v51-training-insights-style.css
a1f70063a670211df72009e18713f9bb97179a31994dd9fd917970e7a273314e  css/47-v52-training-progress-style.css
df42af5cf603816cd0bc29b78301c975608d626becc9e917a60e95d00d5a3177  css/48-v52-dashboard-style.css
65441079512904074e123a10dd1881b7e770ee32e02199ca2d8119b7dc7fbfd7  css/49-v43-planner-style.css
caf6f6920172fcdc332c537532265a00bbb831925b7776092e489ded1aabf24b  css/50-v52-workout-enhanced-style.css
8ede387b7212428cc6d0dbe15742262055a6fa79040e459df5aaeea811aa6818  css/51-v53-home-planning-style.css
dfc96f068ba6ab2da4e41d54c1cc54af824642c654271eb8ba0a4583d85f9e28  css/52-v55-upgrades-style.css
27abf30010e62fe2542864bdc729e21dca90cd51cfad5226c32aa0cf3169e8b1  css/53-v56-focus-insights-style.css
f5c14fe5a52dfd878d87abc8fb4ed0777081fe617eb714eedf2a5d1ef1d26fc1  css/54-v64-stability-hardening.css
8da83ef433256b4a8ec8c127a72dc4fe0415b7cb994bed195c2796b8bafca378  css/55-v87-personal-suite.css
4bd6c2510248f9c6706b40b186690723d139cf81202dca67a67ac894595f970d  css/56-v89-weather.css
bd1f8bddb3db3a6a68fbb5576184e05e0c58498ceaed6653fe6cb00c8427e952  css/57-v93-training-insights.css
2e2049496bf89d2ae695cb6343835b870bd969995c72ff9d6c3d7cdf42c750ee  css/58-v94-rest-tracking.css
9329e3d1a6a6dbad7d57341c35b04584b71e3b1c9930c6cf17ed55fa74899141  css/59-v96-training-final.css
f2125794a00982d205cf4a32a8b6b2333d2face3689c2b526da8762efd429b24  css/60-agenda-final-enhancements.css
3d2c1e0411214fa1aab59d0f97f649ff47fd8430b599d8a02efc5ecf1a0af346  css/61-v98-stability-improvements.css
9d1d2f7ba76f6107b5a6803568a70cf3a7043d96c585fbe6ebe1f2e455a8b790  css/62-training-collapsed.css
c42cb980c4a13ac7491eb8369e0b465f6ae54e114f6a9a3065d0d2151d0fc972  css/63-training-view-compact.css
4e47651cf05032fca55476f40e65a20a86ac41a731faab88500952882fb240ba  css/64-training-hide-home-summary.css
3f69d3c2bd1b96b70db8af80df01805ccf6f5782a992f6e5ea4a595a6397095c  css/65-training-stats-repair.css
82ca1b3c0ff2d57a3c0e1aa356df6fba797a9fff68771397d2fac7b4d509e57f  css/66-home-practical-summary.css
d7e09de0f73259bf83b5f933db0d7083be9c7beaf017d9b628f0e7b9625231b3  css/67-nutrition-daily-summary.css
57463025fcf441616d3f978edac6eaea97e0e73d05fb6aebbe1671e30d05a05b  css/68-nutrition-food-catalog.css
092e39d3453e215b8fcb5251ded25bfabae69686c3dccbecebcd9aea6a8017b3  css/69-nutrition-professional.css
18bcd4b40e97a723d00fc8a8492bc275ce047df995d4c8f315a8312d22326113  css/70-nutrition-autocomplete.css
90215e22d304644b029ee79af01261d800ae57fc2234cae94b547a5a3494ff92  css/71-nutrition-consumption.css
6cc55f733ef3f39f70a45f1e12444bfaa487138153d37e8f70d5de6ddd1df988  css/71-nutrition-meal-order.css
6e5f59abf862dcb9cf3da7ed7fec1d2dc79dc403e74d0ce73bbc5534b94cc7c1  css/72-nutrition-meal-builder.css
1efdc002757dc9a3f1e49ae00a87a766ceec4121befbeff58f51932d953bba84  css/73-nutrition-stage1-summary.css
d275d9a57b4ff93a622e7f9aff260e78d7e432f62b740f17410ee889c4c39da2  css/74-nutrition-quick-access.css
c9168a4754144c0b2400ed9c757fc738723c407ecb6be1f1cc97ea193b4c8ace  css/75-nutrition-data-protection.css
f8e82647970ad621780e71c26cfa000489d87b5e1e78395b7c905e76a910aa88  css/76-nutrition-advanced.css
5ec51023f6dcc74c8eb9a69fea6985fc0bbc7852c7f04f2868872667dd634a44  css/77-nutrition-stage5-polish.css
2d1c4e33abc16b29a5e7bae4ad4270ed9675f26603ed09a2d389950b77acaacc  css/78-nutrition-food-entry.css
873b70611d8e4aead3c4d4776fcded827ae905355955e351e65d5314305921ed  css/79-nutrition-units-preparation.css
8fc297c3cb4304a7206652d964d89fa6a5e3b5a44789784b2a680978242376ab  css/80-nutrition-routine-tools.css
4a6010b34d8d070c0e889dfe30fe4c13e18c04f93263266237abf178f16c0db5  css/81-nutrition-accessibility-final.css
3b387115a89df73078add67c7004471a9d5267171d1797145abdb40e815c6f10  css/82-nutrition-final-audit.css
9fa73613041406f048cc26590cd58f2a6d1c28c624da4f90755015d0d8cf92e7  css/83-nutrition-week-planner-shopping.css
0b8608e01977781809fbafd15fa7ee7f0a3533296e38b7a3e7c7958bfc0dc618  css/86-nutrition-week-plan-editor.css
100b18c45f4b6f2f692c3b2b4832e0848b2b6393cfb619dd936cebc06e981b33  css/87-nutrition-barcode-scanner.css
0c495226be9dcb62f8d5cf783675e92bada3cb699c099ba1eb84a44c60e2afd3  css/88-nutrition-quality-report.css
6fe0b2679e80a20949e1cbbdc63d0477fa343e375d545c56bba3c76158e3e1c0  css/89-nutrition-pantry.css
f0c8207e69b6914ecf06a54e0ef7da59289dcd2622a6d7af67aa59705819d5a2  css/90-nutrition-mobile-e6.css
51ddd80526f79d1298069d43bd0130eace29baca339c9352e2ca3b14020a51c5  css/91-nutrition-quick-registration-e7.css
8f40579ea939e2de236a6dbe51849e1f07e66567b8dd7eafe84041bc9a43ad27  css/92-nutrition-professional-finish-e10.css
bb29a28391699e11deb9a75bef01b254d0c9fdc573df521adfbe4790d3d9f043  css/93-nutrition-premium-dashboard-e11.css
5bb279a4e358438a15af273a9d457496357b353f6b73b2678ad0956d6d0ac927  css/94-nutrition-browse-filters-e12.css
8a0dc56938ef2509c13b22759d2e331a35cd047537e6991e03647e914c8a5735  css/95-nutrition-guided-layout-e13.css
2800315f2980ebb55ac372c24771b12167edb98ec0e2ab20d3cb21ad9fb554c5  css/96-nutrition-feedback-states-e14.css
f564abfd4ef0a397fefd0ebf93d3fec5264410549b2bdaa566a0775f3e25acd0  css/97-nutrition-task-hub-e15.css
0b2989b4934b570882d0244cafa156dd09efb2d63b72bfeb324cdd5f8f63e6fc  css/98-nutrition-meal-cards-e16.css
6452a242ce75e9379f13d49b12da096b58fa9f33c3213fb7674d5e2fc584f5b3  css/99-nutrition-microinteractions-e17.css
d10d0fb33ccf6dbad896d78026d3386a5b1c9db449ae8268883418d655bff8ac  data/food_catalog_expansion.csv
b718b9711a3dd0398cc030b07f4b09728f4093c2acb0ab24b5c6157c57ea4c00  data/food_catalog_large_expansion.csv
b01eb97acb65c9794ae52edda8c7f5138bae580d8a1ff69cd19da0eddbc51f59  index.html
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
3cac2fc49df0d07651a2a76df9cb15daad128c403b157aa27227bddd04fe0e13  js/47-nutrition-food-catalog.js
a84d3f44b5cd01e5557f3283fbccfc914286913415b53aa0780cbf429cac500d  js/48-openfoodfacts-adapter.js
06efff5e3b6781eeaa4b5c7d0cbb23de6450522849b25f67ff07fd4e1f3565c0  js/49-nutrition-persistence.js
7a75d64de466756a63c43d82092be539ede78235eb44dd62d0ca013ef30957bc  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
51494da9dcaa124f45c41952d3bc58a08d5119b21c9a1f5aa901cbde2792bdfd  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
5fbecb46e3257ce56b102031e1dd3c87718cc1f8f013501b1377a7c05e46c8ac  js/62-nutrition-week-planner-shopping.js
f5808dace71a718dfeeea9da07c4847a4eedb25a6f9cc20ebc2f5bba1abe31df  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
652f5b5a0715a80819bc1c988dd2b7a3473be3ee2eda4012a6fe7351dcb0e8c0  js/65-nutrition-quality-report.js
c6ae1ab9a3163893a1e8aa2cc66e338c7ff73ee6f2bca59282b205ade1f6c643  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
3b94081ba6b4391a20a7db8f6a4ffdbc029d15f112382f74a692ebcaee07938f  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
814b2bda2b5d874ce0686ad304fd94283a18ac5ff0dffece6473265fa1300318  manifest.webmanifest
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
91ecfb28a26c1b5de0085e6530d8e4aeeeac8c6cb21b8f5e2af6ca2ae521b72f  sql/README.md
7ee7a311e8da1aa82a703b19e58dc38d19d1ec91f186f09d8dc3a3fb5e91c510  sw.js
474fc44868ee8307bba66fa5462b579f6589f790bb1c5921b215b8913bd01f6a  tests/MANUAL-AUTOCOMPLETE-ACCESSIBILITY-E20-CHECKLIST.md
40b7eb14a79e413a21a3d3c5cd0ac6cb07f433d6a7a6c7a51bc89329883d72f8  tests/MANUAL-BARCODE-D6-CHECKLIST.md
2d000d51b6094c8dbda968c5d3a02afe65d9b6b4f2fb5d56417c77246b5615ec  tests/MANUAL-BROWSE-FILTERS-E12-CHECKLIST.md
1e45e7dbd162070d78e8c96213cfa543de5a6828c1cc0122ed0a7dca1c3cd5e6  tests/MANUAL-E10-VISUAL-POLISH-CHECKLIST.md
71843131fb5d612ab516c7d11ae27609d4250fb91fd0cdc8303a4d4cf8495901  tests/MANUAL-E11-PREMIUM-DESIGN-CHECKLIST.md
6952cb586c4a2e0c4ef54053e3e71fb1ada17ee554ee7c28068b66c8ce423e11  tests/MANUAL-E29-WEEK-PLAN-QUICK-ACTIONS-CHECKLIST.md
a34c6493f77f866b0465fe52dbc40e30b22b91608d96919533f567b9a7969c85  tests/MANUAL-E30-RECIPE-PORTION-ADJUSTMENT-CHECKLIST.md
830f41304f36c2574ffecf43b46931f3106e83e7bd85d254dfea99a8edefb69e  tests/MANUAL-E31-COPY-DAY-CHECKLIST.md
be71830169ecf0fda406b61a243be16d79fb7cf491a13f7216a65be143cc2085  tests/MANUAL-E32-WEEK-TEMPLATES-CHECKLIST.md
9a2d5897cf24315a5f5ee9132999de3147c6abdc75f63dfced391e4fb7288b30  tests/MANUAL-E5-EXPORT-OFFLINE-CHECKLIST.md
d424ac2aad26c50f009c76bfa1782eaf2bddbca7ce96de201bc8e28e61ba3b30  tests/MANUAL-E6-MOBILE-ACCESSIBILITY-CHECKLIST.md
5c1b1d474d6508f25bfad664c0ee033d093338af8c26e409bbd6da4d74636ec4  tests/MANUAL-FEEDBACK-STATES-E14-CHECKLIST.md
8c378f63e4071bca31cbdf02846823407a73aa017b327668e7bc205a8b68568c  tests/MANUAL-GUIDED-LAYOUT-E13-CHECKLIST.md
c51d86c63863d37ca91000bde8e0a8e53a5fd3feeb2b1ea3d692f85ab1a808d6  tests/MANUAL-INTEGRATED-E9-CHECKLIST.md
1e63710d74ee1514a06a8942d3eeb6f28925c741bd9ab4aae79fa1c243f67bec  tests/MANUAL-MEAL-CARDS-E16-CHECKLIST.md
aad66311422640db4eb6138bee5385632884f6a270cfaeb3c14cc79ee4b11292  tests/MANUAL-MEAL-SAVE-E8-CHECKLIST.md
b7119ea190d870d6fa168ad353f893d4d4ec23e316bb95b7c4923729c1077b24  tests/MANUAL-MICROINTERACTIONS-E17-CHECKLIST.md
35df3b0be65e3b7a5847dac00935fe94e80fcf6368260792aabf609cebfec737  tests/MANUAL-PANTRY-E3-CHECKLIST.md
86d707fc7528ccf6e5e327835968a14f07f8e159b97765d2b6c6dfe0ad845969  tests/MANUAL-QUALITY-REPORT-D7-CHECKLIST.md
20756bf90000002b390ee24e84b664a41714af76db875bc6289d83f82fb29dee  tests/MANUAL-QUALITY-REPORT-D8-CHECKLIST.md
39adcec3fd83358448b173a7a58e60a9230a314f9f6fabd614c5b1a7f69ed4f6  tests/MANUAL-QUALITY-REPORT-E4B-CHECKLIST.md
904675126913e7cb258437c29181887ccf0bba8209d61e69eb1b442d7fdbc4ef  tests/MANUAL-QUICK-REGISTRATION-E7-CHECKLIST.md
66b1772b841911755dc5311feec5dd21ed05f2ed8db9514aee6aaa7c0f517559  tests/MANUAL-RECIPES-E4A-CHECKLIST.md
b1f9be192247587ae52f9fd4e3df720be4d23a398b20ffc036ee44f2e04950c8  tests/MANUAL-SHOPPING-RECOVERY-E28-CHECKLIST.md
532fb54234f4317edfb31cc20040c831435b5432768f81d213f2ff29a3b6adb8  tests/MANUAL-SYNC-PRODUCTION-CHECKLIST.md
a30d381d7374d8724d238a36a51e134703890bd21ed2e038395ad0464b79ff63  tests/MANUAL-TASK-HUB-E15-CHECKLIST.md
7ea2fdeda543f391746f05b8817bab4a5ad003f31fec091a570047e16e4083ed  tests/MANUAL-VIEW-PREFERENCES-E18-CHECKLIST.md
52fce86395446992dff52a13f02c31c5f9968ea123f3b46d68690428052d264e  tests/MANUAL-VISUAL-CONSISTENCY-E19-CHECKLIST.md
c84d490645803bbd0c589a99b1ba34698511ea11b15bb62bc47bebaef10431fc  tests/MANUAL-WEEK-PLAN-D5-CHECKLIST.md
5804dab46d372a18fbb3e2b0e404d5243d3356c0ab641657acec376f2157dc25  tests/__pycache__/e6_mobile_viewport_audit.cpython-313.pyc
3f770c4b16e1a5f53966397fd35abf0e56f487236de897a5a028bc7e5977e89a  tests/artifacts/e10/e6-regression-viewport-audit.json
5f4635c283bd00f822fc48323374189dc9535b950bb3ad91e35c127ef11b1ff9  tests/artifacts/e10/professional-visual-audit.json
c3640946aab182eb8ed5d2c32172d6799425f32868eaec03c07e55ed8a51fef6  tests/artifacts/e10/screenshots/app-1366x768-desktop.png
87cd681eb544465a7cf1d35699ca919e7eb2f214ca88abeeba3f1090befa8d9d  tests/artifacts/e10/screenshots/app-320x740.png
ec9880294cd8a544e257f6f1593e7b93f8d31d4a4b2c9075db20c8a7376824b4  tests/artifacts/e10/screenshots/app-360x800.png
e28ef03b9b551d5fd588060cb357f1ca83e078ea217eeb6a76885e0a9d779c3f  tests/artifacts/e10/screenshots/app-390x844.png
ebc35f0cfd952cfd4fadd99ea50f533756c9ca7f46d7f1138fe7bd71f45ec685  tests/artifacts/e10/screenshots/app-430x932.png
b5b8cbf6a2cfb3ccab49a605a6ef8065d48abd6aafa581442eb4c9fba2582e22  tests/artifacts/e10/screenshots/app-768x1024-tablet-touch.png
aa290e8b787ed3d3ae892d029660b9a51ae21f4b3cc759553326bce2a3de7727  tests/artifacts/e10/screenshots/app-844x390-landscape-touch.png
4958477fdacbcebbeb35ccb916ab3dd0730252dceaf4f886bc79f1454ad53e8d  tests/artifacts/e10/screenshots/e10-dark-1366x768-desktop.png
58fd9fe0ccce22ee8dcab8258677f53ac938c31e8b0583b9aa7707bb12062965  tests/artifacts/e10/screenshots/e10-dark-1366x768.png
e28ef03b9b551d5fd588060cb357f1ca83e078ea217eeb6a76885e0a9d779c3f  tests/artifacts/e10/screenshots/e10-dark-390x844.png
bb901568cb2425fb1efc68229516c4cf0e3f30065f4cfe4b4fa9df8f1c9cb330  tests/artifacts/e10/screenshots/e10-light-1366x768-desktop.png
0c45b0e5b502e450dd3a2e2e9a5a83895d9f62b0c3a66f56d1542a3d9586f94a  tests/artifacts/e10/screenshots/e10-light-1366x768.png
607e194f73542a70d22097d259ef315741358e2d81cd5a4d9c2af286edd1c415  tests/artifacts/e10/screenshots/e10-light-390x844.png
332c8e9d8cb8e9c6c76568de88bb45269e78a99fd8a90c1673f15ddc07a4dade  tests/artifacts/e10/screenshots/e10-light-fixed-390x844.png
9ae0d0f89152f720af838aa0fc7405e2862837b4a08c8d617fc3c699a80207a9  tests/artifacts/e10/screenshots/modal-1366x768-desktop.png
264a49ba9a084dfdcc6f60801157a5ed10457829ed93c310d2c658bcccd95bd6  tests/artifacts/e10/screenshots/modal-320x400-reduced-viewport.png
75c2776dd68c43d1983dc503705f83f36c84f2b126aaafd3d8662d660132cdd2  tests/artifacts/e10/screenshots/modal-320x740.png
12685ce37149decb096d3635bca9c2435945edd9cf243710463a040fdbdc9e26  tests/artifacts/e10/screenshots/modal-360x800.png
14fa17535321f20a2a883a5c2b38767b7a28c06e5ad4475d5cd80af9850f287c  tests/artifacts/e10/screenshots/modal-390x844.png
f72ab833ea55951bb69623c4df9031465e46949390a8e34e2595da99d37adae1  tests/artifacts/e10/screenshots/modal-430x932.png
39d81939c0d4460bc3535f5cdac077714772db2f7dd3b24838101803743ab0d5  tests/artifacts/e10/screenshots/modal-768x1024-tablet-touch.png
d770e917e125f29a0eb91e0f8ccffebe1d7cca03e9021c23d950d61bffe05345  tests/artifacts/e10/screenshots/modal-844x390-landscape-touch.png
37bb0445811fc68d731f78a2a03892a5d8132fa762a11aadf8af11a2de1b68b8  tests/artifacts/e10/screenshots/modal-goals-320x400-reduced-viewport.png
5dd34a33e7e19f8f96e8d1c658fc72f75b7d3521732050639cdb7ebda23cfc95  tests/artifacts/e10/screenshots/modal-goals-320x740.png
3f770c4b16e1a5f53966397fd35abf0e56f487236de897a5a028bc7e5977e89a  tests/artifacts/e10/viewport-audit.json
1b648dc9d655f138c478c9ed25f26797ef5650f910c54b5f035cd83ca204f62b  tests/artifacts/e11/e11-delivery-audit.json
4d5499046038712daafa64829cacbc77684ca1117c1328f693fadcca40ed81cc  tests/artifacts/e11/mobile-regression-audit.json
65d585334ded008a1ef02f49c5d7473b9d82a03593b25a54df1d32f89e1224eb  tests/artifacts/e11/node-test-results.txt
dee206923d83995a254483c3ab9fc79238769f464bddf93edeab64e74630d33b  tests/artifacts/e11/premium-visual-audit.json
000893865c9dad9f904642ff1a5ad0ea05da278519a38b0869d2a3c1e8e5ebfa  tests/artifacts/e11/screenshots/app-1366x768-desktop.png
0dec851fc6d9cfc6c288bf131d65e064f7dac63761076353d4a826b515674d1d  tests/artifacts/e11/screenshots/app-320x740.png
f46f693cc48fc03bf70971cc9e4b1fc2124e0b3e98c34ed7557fd95c41d8004c  tests/artifacts/e11/screenshots/app-360x800.png
8d14533af1739f80f59112dc4d7bd59fba84b7a9410603b217daad3266aa4cb2  tests/artifacts/e11/screenshots/app-390x844.png
c2e7103706e3720fb7726393299ca0d7fb0d67393f112a516e27daa8e5627095  tests/artifacts/e11/screenshots/app-430x932.png
ad3514107c187b248ace64eb29adf0f77d0dc933ffb4aefedfccbc32d14667e0  tests/artifacts/e11/screenshots/app-768x1024-tablet-touch.png
cab5bc40aa4571936d1985ba336f8db929b6126b74f311095637a69125e32d29  tests/artifacts/e11/screenshots/app-844x390-landscape-touch.png
388d0b5762c0dd7841610624babe7c99c66f6ff42e6ae8e6ec9d5d4a0e489544  tests/artifacts/e11/screenshots/e10-dark-1366x768-desktop.png
8d14533af1739f80f59112dc4d7bd59fba84b7a9410603b217daad3266aa4cb2  tests/artifacts/e11/screenshots/e10-dark-390x844.png
8399dd259719350843d1ca233c232cae53186ddafa966de360d99acc37e1b028  tests/artifacts/e11/screenshots/e10-light-1366x768-desktop.png
05a74d8e428f85fc729041ddbc26340e052826bacb66861eb9225ab834e7e73c  tests/artifacts/e11/screenshots/e10-light-390x844.png
b556c42a6c084d5e126a8f2ff066b112642dbf6ec058972fdddc82848497280c  tests/artifacts/e11/screenshots/modal-1366x768-desktop.png
0d6d1c25c431929823ad53f660dfb60a3f5c29534b85e4339269e4f9fe468215  tests/artifacts/e11/screenshots/modal-320x400-reduced-viewport.png
2745743476a66db5b3d45ef6f9b1407ab7d5b961fb967ebde10420b0832c536d  tests/artifacts/e11/screenshots/modal-320x740.png
282a5110656dbabfb8d8f65b877c3e112545406f534265a1220607409fa1f642  tests/artifacts/e11/screenshots/modal-360x800.png
c8301309d39c8602795318afd77f4dd0bf00767dccee515cbbca23ef72c65132  tests/artifacts/e11/screenshots/modal-390x844.png
6a900dd7067a285826944ea3cba0164f90c6622ada1bfa249a3e093ea312fda4  tests/artifacts/e11/screenshots/modal-430x932.png
34e6cb66b4174316754e7416cc60033e7c1d305e46bc97de17c4fafd06f5ad4d  tests/artifacts/e11/screenshots/modal-768x1024-tablet-touch.png
a0284ae80f04d81168f9385ec50ad7f1005673e3fdba15ff16071c7a173cf33a  tests/artifacts/e11/screenshots/modal-844x390-landscape-touch.png
a0a50e4c1ae9f0ff97538920433e312aa1e0fc2c1dad3cbcb4db7daf6f1a48a7  tests/artifacts/e11/screenshots/modal-goals-320x400-reduced-viewport.png
d48e6dc8cf9ea35475cf137cae1dcb51d93bad562029d261e1a6b5fdbb4089de  tests/artifacts/e11/screenshots/modal-goals-320x740.png
4880ff9b7ede5cc9d1c6e17c5cb7901632e509eedba680d8d4c3afa546bfed8f  tests/artifacts/e12/browse-filters-browser-audit.json
dee206923d83995a254483c3ab9fc79238769f464bddf93edeab64e74630d33b  tests/artifacts/e12/e10-regression-professional-audit.json
4d5499046038712daafa64829cacbc77684ca1117c1328f693fadcca40ed81cc  tests/artifacts/e12/e6-regression-viewport-audit.json
eb799047bf8a906d158eb96b9f90eda71263869a6289757a5552cdf90adaa2f1  tests/artifacts/e12/screenshots/1366x768-desktop-foods.png
a82ea16c3ef9bbfe96e47a932a11277b62f87b329c6781a02b37d33689916bf9  tests/artifacts/e12/screenshots/1366x768-desktop-history.png
1a0da6ed24ba6d9da1fdd8e9317afcc3538d9007311f5c7d7b90eceb0d9b6d31  tests/artifacts/e12/screenshots/1366x768-desktop-recipes.png
6ac35931aecb9c6eeb68043ca4ec7809960066e940f2d6ee0f336f9651b3ab12  tests/artifacts/e12/screenshots/390x844-mobile-foods.png
9dda54c7aae6b6d7f52be3434dd177f949c57d9fe633b411bf4b15eb37bfcee6  tests/artifacts/e12/screenshots/390x844-mobile-history.png
561d35fbf35705a219b1e75a5d6bd569ab9cf54e6f25c58710d8f8e469fabaa8  tests/artifacts/e12/screenshots/390x844-mobile-recipes.png
5f4635c283bd00f822fc48323374189dc9535b950bb3ad91e35c127ef11b1ff9  tests/artifacts/e13/e10-regression.json
4880ff9b7ede5cc9d1c6e17c5cb7901632e509eedba680d8d4c3afa546bfed8f  tests/artifacts/e13/e12-regression.json
af27607b5b755821dec311ed85ce4acd7ac17a56d14c118bf6e58b649dc54f5b  tests/artifacts/e13/progressive-disclosure-browser-audit.json
bc554adb7e20e17869105bc585016f12f37f6d2a73289d03aaf7515564e39bd8  tests/artifacts/e13/screenshots/1366x768-desktop-nutrition-panel.png
084868b848d3be0d924f433d94ba645b07b92907da8d5b364ef15311414e2848  tests/artifacts/e13/screenshots/1366x768-desktop.png
d23f198e47f7a6c23a0abecf6f89c548d0b0bf08f0e323f4b061fbebd3bb928a  tests/artifacts/e13/screenshots/320x740-mobile-nutrition-panel.png
f05d1f1ca4227280a4b82214077d4b9d598c253a3c5494cea386b236fc98ff6e  tests/artifacts/e13/screenshots/320x740-mobile.png
b6ec8bbdddde20018c0b39b44c254ccc9ca5f8711cd1fd55473631c970ea58cb  tests/artifacts/e13/screenshots/390x844-mobile-nutrition-panel.png
998715ee1b0dee6597c7eb5d985f228f1dcf085ce1af17178303c8bf7d46f018  tests/artifacts/e13/screenshots/390x844-mobile.png
6d622d16cda2510ca4c1a629aa772fa8c00eade481bfeb78000bb1e870c59205  tests/artifacts/e13/screenshots/768x1024-tablet-nutrition-panel.png
798d2261019e031c08542785cb92aea3149a33b7bcb06e297b61f17c3a345b2c  tests/artifacts/e13/screenshots/768x1024-tablet.png
7311befc5dafb75569c082dbafdffa8fddbb66205bb4eb7537e67b8d92ab6cfc  tests/artifacts/e14/feedback-state-browser-audit.json
a9463486b82aec5d253db47b5482bf72f53eceaabc9ebed310518ab652a146be  tests/artifacts/e14/project-integrity-audit.json
1acb687eb6ab130f7d81ab7f72df616a5acaf99132b40ac34bcc1588220ac32a  tests/artifacts/e14/screenshots/1366x768-desktop-dark-meal-load-error.png
ff78f5feac45db399255982e1292d83811e32df754012a66411f8ec6b95cc9a8  tests/artifacts/e14/screenshots/1366x768-desktop-dark-modal-status.png
a520c023f5c0bb1bc02e88f927493fb851d52931014c970f4dbbc65caaa55656  tests/artifacts/e14/screenshots/1366x768-desktop-dark.png
365a01b4407f7318e62a7f255a3dd33e580f34ded903e09254dc440d4f2e1d27  tests/artifacts/e14/screenshots/320x740-mobile-light-meal-load-error.png
9e83e4d25199e757572e382bf69ad8d1ec0c8a8ecacc8989329de9c390d382f1  tests/artifacts/e14/screenshots/320x740-mobile-light-modal-status.png
9151404d43d5d1fbbe4ebe1f5402eff9f24a23a0886c7d6b9e522d251a2b621b  tests/artifacts/e14/screenshots/320x740-mobile-light.png
689f2f6b854bf3d35a4cc7896b98a859881e50c44839442512a5babd66c2fe2f  tests/artifacts/e14/screenshots/390x844-mobile-dark-meal-load-error.png
ba19a7bcdd1a95becb2a2879eeaf4f74c3bc4c6a89d0a87b3c734743ee6ce081  tests/artifacts/e14/screenshots/390x844-mobile-dark-modal-status.png
6186e586279bcfd8712c243de26d8f939f9bb87dd1ed2ead7456684b2de0ca72  tests/artifacts/e14/screenshots/390x844-mobile-dark.png
b3f1849801b456e246a62ee4fef59544e81d35ee19d6566277e38726282fd822  tests/artifacts/e14/screenshots/768x1024-tablet-light-meal-load-error.png
ae466acbb508fd45095ae42ec196fe933393da0bb113fb338bfd9d0297add51c  tests/artifacts/e14/screenshots/768x1024-tablet-light-modal-status.png
231bcfb0232d37b00bd4d8b1bcab85c1f9a8a047664082faf7dd572dec08b356  tests/artifacts/e14/screenshots/768x1024-tablet-light.png
a8a9d9377956a5b7b2edd21e7424b1bb2580d9dc2c163aa9cc3c6d2645f0a84c  tests/artifacts/e15/node-regression-summary.json
0a9ee5a84ce27ea9e5cf426c03e003d25fae0450e27cdc25afd61bc6e6ed42ac  tests/artifacts/e15/project-integrity-audit.json
4b7c89f2974ad9bdba20f4d94f5f98d13b0feb15f03f5c4b55942bce0130dea4  tests/artifacts/e15/screenshots/1366x768-desktop-expanded.png
4f3d271d1c32a890e3645e9293676b3985a2c17f960e82413d75287ced4d693c  tests/artifacts/e15/screenshots/1366x768-desktop-initial.png
c6931e273ac4f85eead77602ba206824bc796d748fee98bb0b4d6f815d910037  tests/artifacts/e15/screenshots/390x844-mobile-expanded.png
7e026cda5b7d56b1d7168c41f13130236c24c1e456b8b79b88b76d2efc452852  tests/artifacts/e15/screenshots/390x844-mobile-initial.png
3e56a7335ccef00e81ed4a2bbcd9d29faf0dfdadcd06c2ac944bda4e50547c91  tests/artifacts/e15/task-hub-browser-audit.json
8a6716d285acd77583f9feefdf26113de7299f3fc02e9dd30f0bece75a1c8e20  tests/artifacts/e16/meal-cards-browser-audit.json
4ab4f0ab82589f2f117d20e91692c0d0526049752b1c8a60178185e75f001c06  tests/artifacts/e16/node-regression-summary.json
1e0a2417b7fffca5d914a230622560b69ca79626098a2a4d3fd6918f2aca46a8  tests/artifacts/e16/package-integrity.json
c885dbb9a62e71f39289ec2f4fb944201c7c003440c3bb9d8e1605f4e6cb9f93  tests/artifacts/e16/screenshots/1366x768-desktop-dark-initial.png
fe5599c2357499d9c319a405ab50a4d251833534927250aee8f311e5d890997a  tests/artifacts/e16/screenshots/1366x768-desktop-dark.png
f76f33d7e91eb7815d3fdc1a43a3bc34031cbffcfdad002791a8506a3576e982  tests/artifacts/e16/screenshots/1366x768-desktop-light-initial.png
c9cc19b6df9e753a372371addc3a68417248bdc6969f81ad5ea0138b8a28302d  tests/artifacts/e16/screenshots/1366x768-desktop-light.png
16be7de3cc0d5682f3e9f1bc1316aed9c35eb6b0409bdbd8d8009c56b8c40134  tests/artifacts/e16/screenshots/390x844-mobile-dark-initial.png
a16f0b7d74d59113e4811033d5da0faaa4a314a7a410a38158c785d1fbf8ee4f  tests/artifacts/e16/screenshots/390x844-mobile-dark.png
e4aee5e84e4d07013aa95656b6d69996f41fe7a7b0b378f5cd2d88b187dfa447  tests/artifacts/e16/screenshots/390x844-mobile-light-expanded.png
1aa6ccbecfc6acffe78b3198d13c3d1e8a546f16d40901a5957f44ce2f9e4ae4  tests/artifacts/e16/screenshots/390x844-mobile-light-initial.png
f10be2edaeabaafb85e297549d631a91315e5c5a93e768e38f7cf32bdc8bbfec  tests/artifacts/e16/screenshots/390x844-mobile-light.png
e5744fa29139aa68370cdf034c09fdf6e0e086ca5710fe52a090ad82a5dd611c  tests/artifacts/e16/structure-audit.json
dc3f4650f144345daa41c9c528ac0e38fc8aa9b36fc87000382e534f1ac1d9fd  tests/artifacts/e17/microinteractions-browser-audit-1366-all.json
e3e4bd1cef9241af26bd397907d4507fe2b74870c30740b03bec4799967b70e5  tests/artifacts/e17/microinteractions-browser-audit-320-all.json
2a48a42b27c4481ab940859f8f1352231578bfa054be29b1086c41e780c57a21  tests/artifacts/e17/microinteractions-browser-audit-390-all.json
8ff7dcc3f97f4e939364fe5c2a9b88bad34e3a3de0207d051b31b0854be2ea78  tests/artifacts/e17/microinteractions-browser-audit-390-light.json
5534f6858814e0a1ff5b590d17599c55a08ce97f06a07c589d188ccf0598a4aa  tests/artifacts/e17/microinteractions-browser-audit-768-all.json
d11414358954e159354071551bdbd65f31c5236d1f0d98df870c19f1df47583f  tests/artifacts/e17/microinteractions-browser-audit.json
c857578196784a8b200a50134ea2a9e6d75927389460713df8961a6b6cd8a7f4  tests/artifacts/e17/node-regression-group-1.log
8cf6734d478c84e78c30b158fbefacfaba745fad44bf47038a46eb51c05f9fb3  tests/artifacts/e17/node-regression-group-2.log
21a52b00f49455657c95cf4e8fb33440e23fcf1877b2d8e8952e4c15dbb1c5e6  tests/artifacts/e17/node-regression-group-3.log
feea68cddfa85b958e55c01bd39b1c40c3e584ea5f4411d8e00b24cf005b711c  tests/artifacts/e17/node-regression-group-4.log
354c070d907742b894367b7cea28ad2815099cf869d39085648a754d327f9254  tests/artifacts/e17/node-regression-summary.json
4cd677c0e0dad362b01df0c34491443fc53df4781e96a0eef392cf7378b47574  tests/artifacts/e17/project-integrity-audit.json
67ae6d9840def0437ea7f4efce4ae9a36cebfe5e17d482260114f2306276488f  tests/artifacts/e17/regression-summary.json
d413f8b6194c4672fc3ae18a6739d4257a655bb557731abe62d730cd54a948a2  tests/artifacts/e17/screenshots/1366x768-desktop-dark-microinteractions.png
67952b93ff2f414c17755f91a17ae0bd429439e7e8e582badd7889b0c5e0301d  tests/artifacts/e17/screenshots/1366x768-desktop-light-microinteractions.png
469231aa01ceb4fc39a61158ef911322973b6037ff76271c487d0a385127df64  tests/artifacts/e17/screenshots/390x844-mobile-dark-microinteractions.png
b48fe1641147bf458f0ff5fcd51c55166b617e72df57b86ad50c68e1cd62bbb8  tests/artifacts/e17/screenshots/390x844-mobile-light-microinteractions.png
8abb5525c3c9678859063b3c44d53ea92394bdec11abd4f6cd6e1eb0d5a3aab5  tests/artifacts/e18/node-regression-summary.json
3492f507e773a71f4c417095c69198ccf4abcbbfbcac1061df3cf5581a153afd  tests/artifacts/e18/project-integrity-audit.json
88af90a8b3a263ee6a5e13a775a2097979007dc92f74679dffe784569f7b7009  tests/artifacts/e18/screenshots/1366x768-desktop-dark-last-tool-shortcut.png
e3ec0202b71a259056cbf8deced57b33f5cd548914096e5f8ea4077ea035034b  tests/artifacts/e18/screenshots/1366x768-desktop-dark-preferences-dialog.png
17fcb962fea0364f8aa5b05e57145db455c5666411d647bca343e38ed7facb29  tests/artifacts/e18/screenshots/1366x768-desktop-dark-preferences.png
f8903127a3526a87bf537749c2c498f16eb3192c488e8b7ed52e2ea6071dd302  tests/artifacts/e18/screenshots/1366x768-desktop-light-last-tool-shortcut.png
cc414eb1a4125e10ea672e7e26a6978df9fa9d053c8f3c7b85d26a0c1e8067a1  tests/artifacts/e18/screenshots/1366x768-desktop-light-preferences-dialog.png
5c6baf49ce1416bc9c8930dab0c04f824f0e8b1211b7677f635e1b0aa54a5fe7  tests/artifacts/e18/screenshots/1366x768-desktop-light-preferences.png
2a86480f865f2e912c42a1ed8b1ae6448c403f49f7055307375d51e7d4358df2  tests/artifacts/e18/screenshots/390x844-mobile-dark-last-tool-shortcut.png
aaeb29f6f4950e8c73ae74b816432f9beb305631854a4a62d1882b50209b5584  tests/artifacts/e18/screenshots/390x844-mobile-dark-preferences-dialog.png
a8565d38b9be85dcec428616cbf7f9bc41f276b329282bfb50e74edb83405098  tests/artifacts/e18/screenshots/390x844-mobile-dark-preferences.png
3a30747b4198b7ccf94dcbf8ad41c8adaba4eb1cac1921d2500cfd08d3be1398  tests/artifacts/e18/screenshots/390x844-mobile-light-last-tool-shortcut.png
d738f13d9ed4439e092c99f7a44df7b55cfe540d4889ffbc6704d171a1f0cf36  tests/artifacts/e18/screenshots/390x844-mobile-light-preferences-dialog.png
950a9dcb8b530d9d20ae94913e145022d746ef8ce8f0d62796e71758c81bba5c  tests/artifacts/e18/screenshots/390x844-mobile-light-preferences.png
26c6fd713e9c8fa10ccb32e5d7eeacd09632215f57e80afefadb6e7cec3a59ef  tests/artifacts/e18/view-preferences-browser-audit-390-light.json
f96cf17f7de57cc4c12503c2e85e64f1c4c76256347c99a47f5d0887db5521e5  tests/artifacts/e18/view-preferences-browser-audit.json
b7b14f116b1c08b2781d8191432c21ecaa5953c13ed4f5869063d4e7b282c8ac  tests/artifacts/e19/node-regression-group-1.log
66f483c532eed0a61585754a570c43ca2edf14b92bf289ef045550cac4dbaf0a  tests/artifacts/e19/node-regression-group-10.log
e4082079c6724ce558c3f10160e66ef38bebd73292700d02d41860120ad1cf36  tests/artifacts/e19/node-regression-group-2.log
76c2dd6eb2030d6b3d97e85805f1e0d931e1cde4d3f31ef50b42cc4eac2ca64c  tests/artifacts/e19/node-regression-group-3.log
f3bbe313e074f35de2e9422974e4266efdf9d5b495691b4d2c9ba4971392d64c  tests/artifacts/e19/node-regression-group-4.log
06838007c81d14e9a0f844e2fcb1ae57aabcd664d3d744bb02923ab3be784268  tests/artifacts/e19/node-regression-group-5.log
f739ded5e70332b85ea05a25b02f2d6d14ddb6b9bbbf2e6a6b893093ef5137d6  tests/artifacts/e19/node-regression-group-6.log
8b85cf65a0c97224f76eb6dc23d771f55ec83fa8af62bb07e6443984042126d2  tests/artifacts/e19/node-regression-group-7.log
9351fa3c01ef2f1e43721524511f0072d9e641b56912cbb26ed00cfbc84fb4a1  tests/artifacts/e19/node-regression-group-8.log
ac85b1a6c78ad4af5c6e3bf95699c46880db2fe42979cdd18b777a89743935e0  tests/artifacts/e19/node-regression-group-9.log
1503eb540e4e5431cc793f9e501213c15d4029a04e6b129354d5600bddd0f8a5  tests/artifacts/e19/node-regression-summary.json
772ed8d19c2bc8bbca61438f4067dcf488e542b8b85f1804e73573ec61cf39ef  tests/artifacts/e19/project-integrity-audit.json
45ff24d18b32daf3a507df0ba335b7888e59733c5b4daa90f8ee932b3857f32f  tests/artifacts/e19/screenshots/1366x768-desktop-dark-dialog.png
c39f06980895cbe8e95c187e1ad9560e61e2376e76385cab9d7847bb3f852db4  tests/artifacts/e19/screenshots/1366x768-desktop-dark-panel.png
9387d70b25e2af660d5aaea4a435e82c5525387b3901bf3c008f80c8465abd69  tests/artifacts/e19/screenshots/1366x768-desktop-light-dialog.png
a6c25301120667fab17e76d52f481d2bc5aba61c63520fc88f7e3f715abac2f2  tests/artifacts/e19/screenshots/1366x768-desktop-light-panel.png
053bde51e02226acbbcbf101e2e86071ec99281ed5dc304ce6e2867c75de8fcd  tests/artifacts/e19/screenshots/390x844-mobile-dark-dialog.png
c9a9ac061e8a306878d6fba13406a0f24f0df503b5aaa7de584f7f6cbbc90e56  tests/artifacts/e19/screenshots/390x844-mobile-dark-panel.png
1aa2f1e8ceaff84a1ec7631ac8f68309e13d420bf172368c6217a19e20159a54  tests/artifacts/e19/screenshots/390x844-mobile-light-dialog.png
0ee6a94018092da4cd90b2aa15e4d0422697d44e66b7e2ed0af5215b579715f8  tests/artifacts/e19/screenshots/390x844-mobile-light-panel.png
6ddfcd4d95cbfc2862f617d6547433bb203d18b0997d1843044d3328e9962f10  tests/artifacts/e19/visual-consistency-browser-audit-1366-dark.json
d15bf95a16f29a34be201b378883d596e41080004eec07d1a085cd24cce98b04  tests/artifacts/e19/visual-consistency-browser-audit-1366-light.json
4b204f44653188f0f3dea0c6e78a1c44af3a11cab734c88a2dda39b01faccf4b  tests/artifacts/e19/visual-consistency-browser-audit-320-dark.json
334fbe8c379d74a5f036866704de712c68cc1645daf9488e87973867ff7251e0  tests/artifacts/e19/visual-consistency-browser-audit-320-light.json
a5854de8d43a2d0005c6463488d5c0a4aba8d6b2cfa60b025822cd0bdb293bf7  tests/artifacts/e19/visual-consistency-browser-audit-390-dark.json
d286e651311f07595814754d0191f3f03ac6331025814c2c97cc31c5ae0514b0  tests/artifacts/e19/visual-consistency-browser-audit-390-light.json
1b844378f82a1b774fa743b13f4d796a8c517fb7ece1de35e73aa2aeab048b40  tests/artifacts/e19/visual-consistency-browser-audit-768-dark.json
e016aa7421daf4d24e39d4eb94464e83ce2554362ec8020b9249d5b3255314de  tests/artifacts/e19/visual-consistency-browser-audit-768-light.json
e801ddf9a03436835ab4eb89082f9c162b3e6fddfb3c7b6b8dc251b69914247e  tests/artifacts/e19/visual-consistency-browser-audit.json
866557b9175370d2ada7b4bcc1412f73dc07e54d2964fb1eb303f4348d6902f8  tests/artifacts/e20/autocomplete-accessibility-browser-audit.json
4a86ac627cd0e04232eb35a74e770f1bd31d5329d2ab3039692bbfc876d49e38  tests/artifacts/e20/e20-final-audit.json
ee35b3e63486eb3f2b7c758c6f9e1b891fee2861d85c56d456fe664b296002d7  tests/artifacts/e20/node-regression-summary.txt
4fd865dbc3f8f2222f4178a1703b269819b17f14309d59ad07284803a7a21995  tests/artifacts/e20/project-integrity-audit.json
c0d372fea7dd89c566e2aa970bc2c022f1b9a282227c64d2057257ba11c9653c  tests/artifacts/e23/calculation-integrity-browser-audit.json
63b7916527d6099edcef57b806a243155ba27dbcda954739a1a21875d7904992  tests/artifacts/e24/node-test-summary.json
483051bbed141c956783f6b5819ac3168df131170233c872f1af30f150cd98c2  tests/artifacts/e24/safe-editor-browser-audit.json
4d0aa4c2c72532cdb2f7cdb9032fe13c4f09732b0991ef5a51cdd7103afdbca3  tests/artifacts/e25/final-validation-summary.json
f6bb6416c9712dc5c8545b9cdb38c1add12fc4b3f61ebd4c722b79a0f5528507  tests/artifacts/e25/node-test-output.log
2b9b1d8ca58f3a4e36e2e093f18de9b27a79f016a2e25fced1e860f0086ae3c2  tests/artifacts/e25/recipe-editor-browser-audit.json
88715c45f253fefdab5784aeefee4f929cb7c2ba26e6b4583cb4a5b49c7f23f9  tests/artifacts/e25/summary.json
8e9ba18a827fb49f540e72b4f4b5cc2925ada42999daf1c55d40254e0f1ca383  tests/artifacts/e26/desktop-shopping-summary.png
74edfecabefd99e140774d027adfdfc766907ef6fa23197c1f31b32c4770d78e  tests/artifacts/e26/mobile-shopping-summary.png
d0a03d0a920c7a12e1b2f1a1fa2ffc28a39242ab3fdad2b8f7dbf4d9f12d2a2b  tests/artifacts/e26/shopping-workflow-browser-audit.json
d19a5d2b826be9b8107de5203e45abf2e779a91b5dd36052567d869ed376f73e  tests/artifacts/e26/validation-summary.json
2d88011c6618989aad1d1034b42d4f4ed2b507b63664c3f4a9b07baa16ae0832  tests/artifacts/e27/e27-shopping-preview-desktop.png
ccd3b60cc9d3fcda572edea416a44f3c832ec8ddc1e0a11fa2f3000b0fa650d6  tests/artifacts/e27/e27-shopping-preview-mobile.png
b233e96ad78804087469bb1ec74acd6e33a53909909b4a3502b64c891e9a4f53  tests/artifacts/e27/shopping-review-browser-audit.json
b790b3e359ab401a59c8bd69df45c623247e63aae26a15d376a20532f3e86a0a  tests/artifacts/e28/e28-shopping-archive-panel-mobile.png
b40d1dc4f219bbb28db63e499a0231bef88036e1ef1e2486348b957cf432918d  tests/artifacts/e28/e28-shopping-inline-edit-mobile.png
f584b746ebe8a44976893d372e52761fda4dc53f58b8635abe985d6dcb8ffe69  tests/artifacts/e28/e28-shopping-recovery-desktop.png
20d465e84fa6a1220675080376261a04dff108d67990a5fdf167c68d583445d9  tests/artifacts/e28/e28-shopping-recovery-mobile.png
7ffce859081419ee4e7449fedef16b82c466cb9318de0dfdbc4cba4720383dc7  tests/artifacts/e28/shopping-recovery-browser-audit.json
b6e5b79bcc3d3567d5389af27ea979869c80cd6a30b3389d0f1cd33d9d6b64e6  tests/artifacts/e29/e29-week-plan-quick-actions-desktop.png
0de1a119134da6b6e8abe877b3a2612b0b65a5de7dbfcd4f1066c445c435ca7c  tests/artifacts/e29/e29-week-plan-quick-actions-mobile.png
dcd9e183ef3302219248018027dd1fe6c95a6e37581569bf81f04f57ace66971  tests/artifacts/e29/week-plan-quick-actions-browser-audit.json
3afcd6b91da6a0207d412a56a7dfa066683916d308ad8a3a3b9a9adf7a4601ff  tests/artifacts/e30/e30-recipe-portion-adjustment-desktop.png
954ac8b8b2d420a72bcca0d7dd7d5c80d738fa207f64e0c325a4c5978315a381  tests/artifacts/e30/e30-recipe-portion-adjustment-mobile.png
d9ba46510e3a21928e929c273e06d90451b2162ba9aa9548c5758b2b95fd17d6  tests/artifacts/e30/recipe-portion-adjustment-browser-audit.json
6a6af8eac55f9ffb2ffbf4f0734cc4ff172e392d770a337daa150eeb784f157c  tests/artifacts/e31/copy-day-browser-audit.json
ff163b2912d93796b8e03167b86930c1bd10dd08c1d1ef5cc70d1964235088ea  tests/artifacts/e31/copy-day-mobile.png
993f8d7b3ddc372a8d0205c61e0e6da1edd802395b6e122c4f0ae08c1cbbc0f8  tests/artifacts/e31/copy-day-preview-mobile.png
2a209e31a3e45e36bb21302e6e1903c414aa4ae61584cfe69e2c01d3e2b82ef1  tests/artifacts/e32/weekly-template-apply-mobile.png
e5899eec9140c18d0dbce6efd9f6efd5d2aec14c924479bea3d2eb207530edf5  tests/artifacts/e32/weekly-template-browser-audit.json
ea7e8cdc202cbdefa29e98ee983114055c008d2bae04c465d3bb56722e2647ec  tests/artifacts/e6/screenshots/app-1366x768-desktop.png
ea5c8e08b334377a2279bfcf4ee3690eb3feccfd452d264d4c9f0b8083db473a  tests/artifacts/e6/screenshots/app-320x740.png
d28ab671fa5d9a6927a9f5e95f1b5318ef7d97d553f29abd9e0d4c8d0302c3d2  tests/artifacts/e6/screenshots/app-360x800.png
e94c55ca388056a5b4ddf756e88b6bbfb52ccffd32cd0ad5d94523f6b136eea9  tests/artifacts/e6/screenshots/app-390x844.png
f0c13c1b982d83292a356483d60d0f023a498b9f92043c5c7a7d1813a6c0c764  tests/artifacts/e6/screenshots/app-430x932.png
0375bb8c61db3812581325ca85a6993d1ddb730dd0eb2d8bccf2c28f815aff8c  tests/artifacts/e6/screenshots/app-768x1024-tablet-touch.png
c6836fc42625608685017497f06451cf302e5c6c85e2d6e500196ebb729ac2ee  tests/artifacts/e6/screenshots/app-844x390-landscape-touch.png
3c8388144cd92232b79d0170255404531e99d68c714a904dc72adda763606fc2  tests/artifacts/e6/screenshots/modal-1366x768-desktop.png
28df790e0b306919b934fd8054ec7cd251e96b5308a4bf0c366a0d6177e1910c  tests/artifacts/e6/screenshots/modal-320x400-reduced-viewport.png
af533630f8a7357d07d94efc58a253efe3a1f83e410491baf1daa9c2cc51b1de  tests/artifacts/e6/screenshots/modal-320x740.png
32020c883c71bd2f139f353c3e27d3faceeeba3259a80a21ab4df6369b9ab000  tests/artifacts/e6/screenshots/modal-360x800.png
6fe2d925e7fc946fcd2e13a007d9762b121568a349f12e047b01d6e07f7f17e7  tests/artifacts/e6/screenshots/modal-390x844.png
2a574f70f5339df81c425aa544a5fe8f6c2c50e4a804fd4dedf601104b910e74  tests/artifacts/e6/screenshots/modal-430x932.png
9933511af46c9a4418be33a20fd9b6dba98128d2f9822178d29fa944dd3102d2  tests/artifacts/e6/screenshots/modal-768x1024-tablet-touch.png
c8f9b9f7c6f09599160a09ed13ce0f8352574dd4474f11cb68db0455866017f6  tests/artifacts/e6/screenshots/modal-844x390-landscape-touch.png
3e813aab7f6ac9ac960556f9d65452fab75872e34e62508c7aeba42d32a4598d  tests/artifacts/e6/screenshots/modal-goals-320x400-reduced-viewport.png
6cfcc6bfbbce2621b159c7ec82e525918fb93361e238946fd93d43b1b45497d2  tests/artifacts/e6/screenshots/modal-goals-320x740.png
dd50588fb17d3dbc6fb72bf1e9f3ce19a0397815a32c96e9ad5ef5fea13c1624  tests/artifacts/e6/viewport-audit.json
bac016300c702ea90c8c51d81cc3401e1e2de02bd611f23f7c7eaefb8b616c4f  tests/artifacts/e7/quick-access-320px.png
7f9757348362f5c4a4945cc371e2cc7b9d7cdd610d18dc430ee2093912ee29d6  tests/artifacts/e7/quick-access-390px.png
e6dd7896ccac1f7cdaaaba60cd139b14766ee706574a802965db7b22f4301bef  tests/artifacts/e7/quick-registration-browser-audit.json
88337dbbb2dfe6ac1a6eb4ce31b1ade7c9b4aa1526b7f17d59698dfe1a9503ea  tests/e10_professional_visual_audit.py
d6a37a8042cd8353f901afeea9db44889bd5231111056a1e62edec042d851302  tests/e12_browse_filters_browser_audit.py
6d19e800bcf3f785254654b58860c71d98b3ccc7c5c1a2b24fef4e2602baa6ae  tests/e13_progressive_disclosure_browser_audit.py
826c57885ebc4d321966889098aa96237577a128e1fc19bd3281ad3657237423  tests/e14_feedback_states_browser_audit.py
c52841519a5b356bc838e26d527dd2e261aa6836f43899d2701d532a4a82863f  tests/e15_task_hub_browser_audit.py
dfc208e821d743e4bb5a0d4586eebe5625fbee0188379495857a68f04778815f  tests/e16_meal_cards_browser_audit.py
de9030b4a8cf77ac4d56b2b3aef9cc8071813653fc023fb276f5484f44da7ec7  tests/e17_microinteractions_browser_audit.py
2884be1035a4a0ef83c54a3c57ec17293cc435309d8d5e7836445ab74848c299  tests/e18_view_preferences_browser_audit.py
34580741421ae8ee05dc7840bc82be0ae902a18e84fa66f27f871bc33135ae4d  tests/e19_visual_consistency_browser_audit.py
560fd64aef1d508881d9d2a10eace5764093243a21cc9ee82db5d53827d36d7e  tests/e20_autocomplete_accessibility_browser_audit.py
a36b63b4edcc3d9a719a359b36499f5fc5bd8a41e7b6ae8f450be3fb49631ee6  tests/e23_calculation_integrity_browser_audit.py
83f6b8118cf5ea9d2b3e97adb09e5123be834506c726960387e2c35716588953  tests/e24_safe_editor_browser_audit.py
f80f2b426fc8c3363b7f9da6eb3541aa0119102eb8d306396d559df9b9e4ba4d  tests/e25_recipe_editor_browser_audit.py
c071d6b894471886ea9278e8ed04c668b3027dac7c2830752f8b1b83594a542f  tests/e26_shopping_workflow_browser_audit.py
610ec1f5fafacbc19d932bce6726513ea1a5aaa3668ca355bf1b0f0dffca0d80  tests/e27_shopping_review_browser_audit.py
9db2384443d7ff24630a365c8cf08aa1479e5da3f66c6419f9b1aa9c347b7a52  tests/e28_shopping_recovery_browser_audit.py
fca0b02375b5762d372dc7c5041e707acd0913eaf1e39d2fccf2cef848bd98be  tests/e29_week_plan_quick_actions_browser_audit.py
b706226dac0939106960d9cdbf97da4c7cfca85c6253afc481efa6972db13a71  tests/e30_recipe_portion_adjustment_browser_audit.py
31b0c98e2aec2d6f4bbcaa3cbacfb9d3d297d10dd5556527aa95316f192f3fde  tests/e31_copy_day_browser_audit.py
9cf9cee7e726f8109ceec7d6504bc43a7b8ecb2a8dd3bab65a0d29653ff7238b  tests/e32_weekly_templates_browser_audit.py
7f5c79898e8d0b68cbaa7a96f8c9fa79808b974f4eb7618c1588da02aeb2cc44  tests/e6_mobile_viewport_audit.py
9d8e018970883822558a418a0954885056b15db34984a656b74bcc4e25cfb684  tests/e7_quick_registration_browser_audit.py
2f21240f221cba0a2c51949cef950fec5941a55f887e7ea34e9d8d965a2b9968  tests/nutrition-autocomplete-accessibility-e20.test.cjs
8759ce270e8f0cc60eb5e91626a48283e3d6df2583d5fb0f0d176e1f681fa098  tests/nutrition-autocomplete-quality-e21.test.cjs
eb32f772816028c73bb733b94f9e0950920362ecec4c6c324f1c02272e021c60  tests/nutrition-browse-filters-e12.test.cjs
c32775e23cfb11f0376e7bab29772e0c1cf08f71067bae3b9f8b321e2f975a3b  tests/nutrition-calculation-integrity-e23.test.cjs
1abf6ccd4774382db9dbcb1d7e213b90c54e1dfbe55afb7a7d32f509873bda59  tests/nutrition-dashboard-workflow-e22.test.cjs
0e2e024af5156e535f5d3cb890d7454e18f95ab073c26ea7ab97f225ae01dbaa  tests/nutrition-feedback-states-e14.test.cjs
3fe341d015168c1be6444343726cab2c93f5cdf221f4b5a4509ad8dc70e67dca  tests/nutrition-guided-layout-e13.test.cjs
c03aca380703fa641fa675eceb3174f9797f7766a3e41aef92e99eb613c646ef  tests/nutrition-integrated-reliability-e9.test.cjs
195703e5065abaf7247ea8c895eae7b0d97427740b4d332f46071d0449306b6e  tests/nutrition-meal-cards-e16.test.cjs
47be60d98dc08da9ebdb224b5d17e4b1302ec0bb24a23e9eb80bc4452dae2ea2  tests/nutrition-meal-save-idempotency-e8.test.cjs
09e1e0b030dbb0247d65e9caa38ee5e7c772a75fbe0d31350eb03673188cc64b  tests/nutrition-microinteractions-e17.test.cjs
4a585ae5bfe099fa0f35b0744c10666051e953ef749d55edf4cfe147b64acc50  tests/nutrition-minimum-privileges-d2.test.cjs
325143302fc7b09ae4f93cfeffec32c736f7d99a3bd3e3b2f1563bddfcb67c93  tests/nutrition-mobile-accessibility-e6.test.cjs
2f5f54966105fa20c326b4bc82fcb64ddeab02617df4a94b8c48bde9afeab0fc  tests/nutrition-pantry-stage-e3.test.cjs
324162c9f9c4596a06a5d31aa3a890278d11408c8309f30643ad9a45a79dcf3c  tests/nutrition-premium-dashboard-e11.test.cjs
872691e12e2ce3116f37153e4a6e8f38d85b74f5a0324c2100cd9626dc414549  tests/nutrition-professional-finish-e10.test.cjs
dabf899b7ebb22f06e23a560f8decab4de13e6cefc9bfb5c52a22f5ab5c20334  tests/nutrition-quick-registration-e7.test.cjs
1d1ca55864a55c02652f96ea1be606afc7398f01707d5799530a0c3557570e73  tests/nutrition-recipe-quality-e25.test.cjs
12f09d25332d7ca87c3c23e857d3e858f052232757c32838eadd1468f4b5aa9a  tests/nutrition-recipes-advanced-e4.test.cjs
e8fdfe31db66b254419f2b598b7da7b01290b6deb3437e10fbe01b9ca61ac034  tests/nutrition-restore-flow-e1.test.cjs
a37236c5c647c2ba69e5b8a9b59a95255264e7deb8ce023baca53896cd8fdd12  tests/nutrition-restore-hardening-e1.test.cjs
4bfa215fc50ef7c668ffadff63a812694d34c1022a83edc97ad3415563a676d3  tests/nutrition-safe-editor-e24.test.cjs
04c1963a5c68ded51bbb19755e73923e09121ca7425b0bb14151a4f7d07da4ef  tests/nutrition-shopping-recovery-e28.test.cjs
a475ddbf3d59e4d03026668ce6c67c659c6d8b526ea760b183b6648004992e98  tests/nutrition-shopping-review-e27.test.cjs
ba679b4476619f2ec3b20bc8cbde4ffa878195195d7e687526e03423e2b0093f  tests/nutrition-shopping-workflow-e26.test.cjs
55bc32bd20f9d25340f76e7839afd3ad3053db10341282aba5066c4e644b75b3  tests/nutrition-stage-a.test.cjs
7d10902c7de1cef9e6c28bd0aa59c84e206004aa0c7a2a96188d654d6d75a397  tests/nutrition-stage-a2.test.cjs
69ee919da930486b7561103a4481fcaeeeb3b39e9ff63f5a990cf100ed7af936  tests/nutrition-stage-b2.test.cjs
5e0e5be4baddf1073b2dda00a558790ec79730b4d0afd5d3108428bb4545ec13  tests/nutrition-stage-b3.test.cjs
b9d2ec6692fa39c7d55f8c8f8487de5b35e4df0fa03fe59af6353bca63f3142c  tests/nutrition-stage-c1.test.cjs
b4432b8f5245b7b994157fc475dd2c506fb6d75ff8b6baeb5d152578b2f1da9e  tests/nutrition-stage-c2.test.cjs
1964f8099038400dda496c9fe8793402be8b2df5aea9dc5a69928c32c7d2b6b4  tests/nutrition-stage-d6-search-barcode.test.cjs
dc7c177ef6f6cca7cdfe96ffe503fae7bc6333884c510e1826e9c561d721f20c  tests/nutrition-stage-d7-quality-report.test.cjs
975d1ebafac3299bbb656ec5d8b993f17fc4d064fcbbbf2ecc2396b29c5cb40f  tests/nutrition-stage-d8-period-report.test.cjs
135cbfab3fa6e1b186cef59277f2738ef9a142f3df518621f337d2664a0c1700  tests/nutrition-stage-e4b-quality-comparison.test.cjs
bc19c44df3439d01e29d98717524444bf830c99cf8420bcc47366a6743e8a2e1  tests/nutrition-stage-e5-final-polish.test.cjs
f1e473fa77aca18e5d3e5ec74a95a8baad9e7e2940c789fcf28ec2e81c27fbd1  tests/nutrition-sync-hardening-d1.test.cjs
8dce7d8c86ee902893f73d1ae11889d3a837a5b25534fdd8c19642815413f591  tests/nutrition-task-hub-e15.test.cjs
5d2feec441bb5de4c9c0fcdf6438df2a83fcae3f77139c9534a7ed961e29a508  tests/nutrition-trigger-function-lockdown-d3.test.cjs
ec9e72c9051305dbb369bd09e6149a8680f5961d4592f302dad76da5b72e7bb1  tests/nutrition-view-preferences-e18.test.cjs
c3899f288bf38c8799fb695b55bcb23bc886a9d43e4e3cfe1ec0c39b643a803c  tests/nutrition-visual-consistency-e19.test.cjs
54e96853f3a6d33f28ab1266571186fe10411b3caeebf422daf61d633093da8c  tests/nutrition-week-copy-day-e31.test.cjs
5e46ca95027b50c43506923851fbbc7829f52ac008552a43dfd2a7f51a3870a8  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
1231dff328fac84c40db65d6fbf563a56cbcf7bdededc0488440aae4a72e38de  tests/nutrition-week-plan-quick-actions-e29.test.cjs
089a270328cb41ab484e9cb39e971efac32e8562481adacda268e646e49231dc  tests/nutrition-week-plan-recipes-e2.test.cjs
09fe64f815fe48d400a6017923034f2020291238c1162f41cc9d51508edff61b  tests/nutrition-week-planner-d4.test.cjs
377a8d540bca37f0b798a74dd42c2fe0ae8fbcf8582a3da3c832bd739629b398  tests/nutrition-week-planner-d5.test.cjs
2fe30d68338d109f362323ad0bea142b2f404abd3eb55024aebf90c3dcc6c1fe  tests/nutrition-week-templates-e32.test.cjs
```

---

## E32-VALIDACION.txt

```text
AgendaFICH E32 — Resumen de validación

Estado: todas las pruebas indicadas abajo se ejecutaron en el código de E32 y finalizaron sin fallos.

- Suite Node.js: `node --test tests/*.test.cjs` — 179/179 aprobadas.
- E32 lógica pura: 10/10.
- E32 auditoría de navegador (Chromium): 13/13.
- Regresiones de navegador: E31 18/18; E30 29/29; E29 20/20; E28 12/12; E27 15/15; E26 9/9; E25 5/5; E24 8/8; E23 7/7; E20 7/7; E19 8/8; E18 8/8; E17 8/8; E16 8/8.
- E15, E14 y E13 terminaron sin fallos; E12 28/28; E10 14/14; E7 aprobado en anchos 320, 390 y 768 px; E6 aprobó siete viewports y pruebas de diálogos.
- JavaScript: 76 archivos pasaron `node --check`.
- Recursos locales de `index.html`: 188 referencias, 0 ausentes.
- Archivos SQL existentes respecto de E31: sin modificaciones; se añadieron solo las migraciones E32 y se actualizó `sql/README.md`.
- Archivos existentes JavaScript/CSS respecto de E31: solo `js/63-nutrition-week-plan-editor.js` modificado; se agregó `css/113-nutrition-week-templates-e32.css`.
- Instalación del parche sobre copia limpia de E31: validada en las pruebas previas al empaquetado.

Alcance de las pruebas: las auditorías de navegador usan datos y proveedores simulados. No certifican la instancia real de Supabase, RLS real entre cuentas ni conectividad real. Antes de publicar, ejecutar `sql/29-nutrition-weekly-plan-templates.sql`, verificar con el postcheck `sql/30-nutrition-weekly-plan-templates-postcheck.sql` y completar `tests/MANUAL-E32-WEEK-TEMPLATES-CHECKLIST.md`.

Entrenamiento: no se modificó ningún archivo JavaScript o CSS existente de esa sección. E32 modifica el editor semanal de Alimentación y agrega un CSS separado.
```

---

## E33-MANIFEST.txt

```text
AgendaFICH E33 — manifiesto SHA-256

Hashes de archivos de ejecución, pruebas y documentación incluidos en la entrega:
a6963e36af8d71ed6e008dddb9e39c5bbe28d1700203c03908fde00aef5154de  index.html
ee8fc1e139cc571512e57f0f005f136907be6ac825544243e04fb3df3ad95b3f  js/63-nutrition-week-plan-editor.js
ad2fe5d5473b90542445fe02100a4c782e91e4d0943649bfc77b61112954e20b  css/114-nutrition-week-template-merge-e33.css
91d36058d491fc2eb58441ad3362e27efa8def08fa942c11570be677bc062221  README-ETAPA-E33.md
f067d38d1394213217f1c67954563640f084a46bdedf7ea11af3cdcebbc62028  README-INSTALACION-E33.md
c5d4a6fd6d6059c396e649f1f44d2c7bd7140c9a52efda8c6672af66512e483a  README.md
049c0cea94dc9725affa3f7bc5ea74316fa1df2af286cb6f8d9425701a5ad884  E33-VALIDACION.txt
019bfc800b0ecbc2d9969b21fbd8561682f45b8856e3f137dc8b26281d1012bd  tests/nutrition-week-template-merge-e33.test.cjs
25a4778e58a7dbf78c7fa15fcbd28227ad61aa1e6490e47e92215b8217d274ae  tests/e33_week_template_merge_browser_audit.py
adb70397516ed5caed52da470e49c03047f3aaffe667df18adc63506767eae74  tests/e32_weekly_templates_browser_audit.py
70c547a7acf7e095c6f983af41e3e48b6cfc3d98670f2727d7dd71d365b18f04  tests/nutrition-week-templates-e32.test.cjs
f0e3bd65ee25f9b8a097693dca7e64d1dacf35fe7bdceacb943e38fa051d07ca  tests/nutrition-week-plan-quick-actions-e29.test.cjs
a8680db6c1a5e7ae27afdbf29fbcfdc46c713e9bc1e07fa25959fe67936473c8  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
a91c3a8cd299b7d1d5ebd9c015b5c3d62204d2bf835e509c49e1819992a36993  tests/nutrition-week-copy-day-e31.test.cjs
46b18a69dd063041334869213fb24137a21143ceaa47556a1a029b416ae95af6  tests/nutrition-recipe-quality-e25.test.cjs
d1a5ded6d1b0b09f1c209c5b481f90c94d8aaabd5e14cf95396c0a45d1a8ae9a  tests/MANUAL-E33-WEEK-TEMPLATE-MERGE-CHECKLIST.md
0fa8ab97e0c4330923400c8ebea7952e20fe15512aa6a526b9da04e5367abd44  tests/artifacts/e33/weekly-template-merge-browser-audit.json
21d4d09ec5fbf4235343a079a1288054a1c4afefa6b87441cc9103cc9ec67b3d  tests/artifacts/e33/weekly-template-merge-mobile.png
```

---

## E33-VALIDACION.txt

```text
AgendaFICH E33 — informe de validación

Suite Node: 180/180 pruebas, fallos: 0; 180 archivos de prueba registrados por Node.
Pruebas puras específicas E33: 6/6.
Auditorías navegador: E33 19/19; E32 13/13; E31 18/18; E30 29/29; E29 20/20; E23 7/7; E20 7/7; E19 8/8; E18 8/8.
Sintaxis JavaScript: 76/76 archivos válidos.
Referencias locales de index.html: 189 comprobadas; 0 ausentes.
SQL respecto de E32: sin cambios.
Recursos JS/CSS existentes: solo cambió js/63-nutrition-week-plan-editor.js; se agregó css/114-nutrition-week-template-merge-e33.css.
Las pruebas de integración usan un proveedor Supabase simulado. La verificación con la instancia real de producción y con dos cuentas queda pendiente como prueba manual.
```

---

## E34-MANIFEST.txt

```text
AgendaFICH E34 — SHA-256 manifest
Generated from the finalized files. The manifest does not hash itself.

b4165bf9041bb22adbabe155c75f098f1d954c77047abe39b74529e41a30a0c3  E23-MANIFEST.txt
0a4dafe9c20760238b0f3740f8506374430011e3dc6fb445aeeb9b004d5185d8  E24-MANIFEST.txt
17fc55aa0f194e950b4c037393612a1cce495a22874ce8bed5aeb779f9a07df0  E25-MANIFEST.txt
db727d071a04e4526b6884f727194ef27f45d301965b520b9c598e9f3701c517  E26-MANIFEST.txt
e2ba1b7e5cce6f4274bfe5e51bdf03e16f2a8037e0451f70d366cf37da2b651f  E27-MANIFEST.txt
e247f12f533ad579b6ebe7db0b5b90fab888fe458cc95d3a23a6557657a1317b  E28-MANIFEST.txt
61f5942ab294ae4c655c5b4bfcc64c253008f0ea6f9f88bb32a60d1124bcdbc5  E29-MANIFEST.txt
564f936eea8fea4cb9a3c98128caee51b9889e503fb69e5602d9d82f8798d10f  E30-MANIFEST.txt
7cde6a2e28dd6e5b98982e4d07f158da29f1294fcee0ad59c959e60fed6e1102  E31-MANIFEST.txt
4f1819ee7221db810460308771ff70265828b9198f5ddd6d5af8f13b1f1db154  E32-MANIFEST.txt
f280f557a16d6d849918d81fa81a50c7c7d9bc58b998ac51108abe309a2e1778  E32-VALIDACION.txt
7e5cd31f232ccb8127ecc518bf15481710bb2039fbd532ed695a16195e7bf0d8  E33-MANIFEST.txt
049c0cea94dc9725affa3f7bc5ea74316fa1df2af286cb6f8d9425701a5ad884  E33-VALIDACION.txt
4e2f0e5e2f3bd7ecc7cecf707f92f95aa665bfe794d07e33e40d4dcddf2df419  E34-VALIDACION.txt
23fee9130581530b6aa43935ff9e559560978e55f97471999bedc9599dc6e069  README-CORRECCION-PERSISTENCIA-ENTRENAMIENTO.md
6393553309af5c33027f5cbe982e7661dbf1e8f1afa7f4bcb52c3f7fb4220aa9  README-ETAPA-B1.md
3e35331fdfd47168533329f0e177efdd260c2f744846a0f2bfb370c2f3d51989  README-ETAPA-B2.md
cd9efec8db9649a1696799eb8b3c1b69b1b741b37568a141791190b6dc58432c  README-ETAPA-B3.md
d88d364277b113a6777e60ca4b2eb654d67aca797253fa1614c93aaada23c283  README-ETAPA-C1.md
55364eea7e3333be00959ad81dd1a4613d15bdf53fd435a44f1f6ddfdf591ed6  README-ETAPA-C2.md
51a6053aa84392bac0e5b3afa6c1320071b3bc89d7d37b3b971816f0f685417f  README-ETAPA-D1.md
a9317dd32e9cf6201714c3cd92a467a27f16bad57115458db6db6dfb3e633a40  README-ETAPA-D2.md
33c503edce3c23e055df2605959e9820d5489481d47118208916f8958a0c1d9e  README-ETAPA-D3.md
be609abb8fe7315775d314f3bf274626c933e07a4020847ea6e12aac6d247ed5  README-ETAPA-D4.md
1a42f96f196d15ce1ddd6c08ee8e02edef164882c4a327411f7ad43f06438c83  README-ETAPA-D5.md
05133337d63644014303ec15abc641a4e28a381a80bbcee40c83d0039a135471  README-ETAPA-D6.md
62bdcad78b7a3b03bb21a43375665dc1a32793e3e2db606e03bde36ac17f8286  README-ETAPA-D7.md
8078c6950993cba0d47d72984987e46aaeda4b2d1e59cee28697b3ae15738dae  README-ETAPA-D8.md
09c033076f9808cfb42c8120dff4f25d18eaf6efcc1ad6c12933af049d668e18  README-ETAPA-E1.md
7ffc85c01b83791d7f0f7132187ebb8056944e2c39ccd2a0e1db4e1391e10138  README-ETAPA-E10.md
acd13d605a9ef07e5ba91b97a5042a49d1588ac1039b721a3b3beed000e6258a  README-ETAPA-E11.md
9d821deb4d7ee93ddc33ab4878679c05524f080d46f001bbfcd8ec269f98bb09  README-ETAPA-E12.md
9671b14bbf70899f5b37c09a164abb4f55c3f3b42c23f3909d589e7652aaeb9c  README-ETAPA-E13.md
5a28c73f6bf680365fcdc05f222667708d695fc9b8f531c4c8dbface10ccfd5e  README-ETAPA-E14.md
431394ff240468af25819eee855669152672069e55c9aed8b8d25f1ac6135ec0  README-ETAPA-E15.md
c8ca9232daffaf65add516c7f2f1f3a90c5dd990a5d67ff0c0dde69934f1c8c8  README-ETAPA-E16.md
893ac97d568cc51cc633d000890bc069d5fe6bf2247fbfaf016fc243c84c3efd  README-ETAPA-E17.md
851aa6cd333de6c730d150be9071745260eb94b0e381b9f2a4f561f655c55a48  README-ETAPA-E18.md
f060cfc5057c95c7cd1a37aa3ff63d4b40f6dfbe096a83d611259355fe7fae0d  README-ETAPA-E19.md
e39317ac6e00e97dd4fa3bd98c77a2c8f2c5fbf9e3a9fe086ddc72a19b0dbe3b  README-ETAPA-E2.md
680d64f92a326b5a3de256b4438d8a3dfbf2da6a212441169c331d7d34b17e08  README-ETAPA-E20.md
62f0e7d57e497303ff19b725ae411e060e69a9c521915f5d62432fd646040e3d  README-ETAPA-E21.md
314b4acd56202ffda09a84ba3e0d9d7bb56815733a15bd44e3a7ebd73c522606  README-ETAPA-E22.md
526f26136e2cea2733a50c09f40eee8b5ec5d5f116bd810a11042a70f7494743  README-ETAPA-E23.md
a5ded6b15a1237ed0082a3a5505c931a12d28c14d1a7f51755cc2abacc60c443  README-ETAPA-E24.md
bb5e09db0b681d31125953141b6826b145afb245293c4d4f880efa00b26fbcae  README-ETAPA-E25.md
9e230fcc2bda274f206b811b3b0094ae48f9f92b7826e3d25663a274fc0f79da  README-ETAPA-E26.md
ef69ad627faef5e0ad46711fa61ba61ebdbac954cb7eb4a5db9b99b86f3aa048  README-ETAPA-E27.md
8342670610ed4c0aa41617cc8b8818c67ddf82ca925445fa4c41f05f75d03db5  README-ETAPA-E28.md
0d9bc49231fd47895c7111ceb71f2ed319ddb31a4bd93e30d21f669aebfb85ac  README-ETAPA-E29.md
b71ac63b1c3e9b321c004604cd05bc66534e9797900369031494abbd819f548f  README-ETAPA-E3.md
900ecb098c41e8f6f703baacdbdc3a75547d1843a93cffea91951445d8a0454b  README-ETAPA-E30.md
29bd78daef3c3a2728abcd4c57e254a83a79ddac96652cd8c5712f5869ba5496  README-ETAPA-E31.md
475aa8daa2398e9e21d81c6152d57f6b9847e4b95a0b680f16ef38f2e33bba6a  README-ETAPA-E32.md
91d36058d491fc2eb58441ad3362e27efa8def08fa942c11570be677bc062221  README-ETAPA-E33.md
4301bf9acc431174a456e04b1b9d4f3a7845e0b29890474ffe84b32bf0b2bec6  README-ETAPA-E34.md
f2b6c130177236e17f7db8ea9ae6c279b81d06e6918a28dcf308d43c6042a04a  README-ETAPA-E4A.md
9ca362b849af3994ded1fa20bfa7adb4078a55976ab2c5dda39884416300aedb  README-ETAPA-E4B.md
a7f42725bd8f8e9bbd8cf7045e1c160707dcd8f998d6a6f3d523f8f1b3a0b1e8  README-ETAPA-E5.md
fd44c2e7175b4493fd78e0f633efeb730b6cd4a728c885e0685a27ea3e94367c  README-ETAPA-E6.md
ff0e02f45efba44c21e3c42954c46f385bb989865eeafecfe580e14d2bac21ef  README-ETAPA-E7.md
60c9309036b3576a564e20971693ee9a286b6d3b628159ec03051aa0ea8ace41  README-ETAPA-E8.md
906a2737e3c102143a4c24f601d1ea6dafc6e06d1b6b2c67a4893f46cd70c37d  README-ETAPA-E9.md
2dff1e4496a201a4f38462e6dca6b5d36c2d643617f3d3688df229bef9decc31  README-ETAPA5.md
7f31ec6446743f9decc1bc15b053f9e68654dc42354b3983514bb49a4d933993  README-INSTALACION-E30-PATCH.md
e1d301d2d5c14beca37cda2e8b51b1d64dbd90bccaac455b80703083c6630dfa  README-INSTALACION-E31.md
be3ea5f27eb51cb48960b43457f72f36982eced5bf13f43b39dd3c1cc62af366  README-INSTALACION-E32.md
f067d38d1394213217f1c67954563640f084a46bdedf7ea11af3cdcebbc62028  README-INSTALACION-E33.md
acab2339c445d6146c52136deca7b54dda672164893a5691c2eda84df8203ffc  README-INSTALACION-E34.md
84fc3c889587a256424df03b4fdf5da915da91207f23ac297414d735d22d2268  README-MENU-AGREGAR-ALIMENTOS.md
ac5120caa82a816f6aafe8699425fcf39d63df18515ca1f9844c528ce2466882  README-NUTRITION-PRODUCTION-HARDENING.md
74dfbab32e3279edde36f097041fb823245194d4e9b538476ee120600054646e  README-live-summary.md
0956d7ea91006b9817948e895c379efae7965f60577a29fc783f0600c72d6eae  README.md
646ec971ee621e1618c708b1f279631a58fd13c1109fb85d54e8bcdacb445385  css/00-inline-style-00.css
a0494b70a5ad444fd698e769506b79f37c3f65fa68c08cc987b87eccd86ec1d6  css/01-v22-top-search-style.css
57338e6e2207f42d215200829350b1207a8e75f7197815dea9b7cdf321330364  css/02-v16-settings-style.css
eec54c4d6588d0f0c8d1d7816ed4bede0920b48f7a8de04df1b812332a5320df  css/03-v15-final-fixes.css
9a002ed787b7d0098fe2ad86468aebf23cb5707a7fe37cedb6ce55980c2558c9  css/04-v22-search-fix.css
3aed04dc81e3bcba2d6cd4598894fa14b8bbada06c63559b2269990727bcfd52  css/05-v21-clean-import-style.css
79aaa773d534efbb229cab7b735346e9c1aabaf25d803d6b07ac428113b22894  css/06-v22-focus-remove.css
a4930599c24d5d3d2c97e151b727ac07f2c0ab112ffe61be4d443d6765837d84  css/07-v23-search-professional.css
96277e74b95931bbef03d187de6f0b89df9a12939302514b1e5d55753bcc826d  css/08-v24-upgrades.css
9b3e953a5a0460188ab95daad3d7daa027c7413098c70fe9f772b57ae6610ea4  css/09-v25-upgrades-style.css
0f337af17d159aaddaa652f402e392a3c5c5cd1d523d97ff0e63acf661885748  css/10-v26-final-mobile-fix.css
54db8e9183f436b3ad979f7a6184115949561432ab74681cff22ea801084ea9d  css/100-nutrition-view-preferences-e18.css
c3d2e6379893aacafd9240931d1fab4e8543c73cc949223a398cad6abb2f4026  css/101-nutrition-visual-consistency-e19.css
c81d7ce30540d2d0feb88b7798519ebfb4b3d51a7c4d1e0b4f68c9d7a8089483  css/102-nutrition-autocomplete-accessibility-e20.css
3b01503f1d67c2f689308f8b1830a7b8aa00d83d2d701508514dddf303381d0c  css/103-nutrition-workflow-polish-e22.css
a5210372e4253a70c3b59f912e76e13d059b6579f6c965468e4bf29f22387e6c  css/104-nutrition-calculation-integrity-e23.css
f262d45b35d50af0bc14b72e68a3c21f0bb900518bd26d53054be14cce70e9fe  css/105-nutrition-safe-editor-e24.css
f8e302d7b51bc131c866894e070030c3df01f7d4c3d53be8c00fdfb88eaa241a  css/106-nutrition-recipe-quality-e25.css
ef5f4f582c96d0543bf15c16aa6b4c437999ef8c57470a357f4aed4dd0402bc5  css/107-nutrition-shopping-workflow-e26.css
0c846aa523fab5c96ce57da3fb088ecd0477d81f2e1d85d9bc41b54442727236  css/108-nutrition-shopping-review-e27.css
84523bf7d2422838df8b91170d1f0a10497a16da4d2d54648ce4328ee7d2793b  css/109-nutrition-shopping-recovery-e28.css
88e5685a5cc643a52da8330f3945a97cb97a9b6d274e0979f6d3393554b840e8  css/11-v27-polish.css
65a4a89300f65c1d9805ac53f20d47eccb9fa88bf8bed37c5cb70dc5ed9209a0  css/110-nutrition-week-plan-quick-actions-e29.css
187a281c28c16de72c0541e82341f513060e2bee07dda9aafe7af5ab45008239  css/111-nutrition-recipe-portion-adjustment-e30.css
d2bc545d32b00e1ae0b61621e8a8f494692f2c4a141013ea02369ba22649c631  css/112-nutrition-week-plan-copy-day-e31.css
7852a417f32bef1d598514a9f56a75990bf90b0e6eeed010a06e369919b504ea  css/113-nutrition-week-templates-e32.css
ad2fe5d5473b90542445fe02100a4c782e91e4d0943649bfc77b61112954e20b  css/114-nutrition-week-template-merge-e33.css
b4715d39dfb2e33c873358b0d03c7a1d84fc7c9d6335323f65b535dc8645bb37  css/115-nutrition-week-template-management-e34.css
512b5fb858141f8b9b23990f4ff270529236ce4b01c46445199337bb9f561397  css/12-v28-workout-mode-style.css
f8549e9ba8291092cbdc00431e090d065bdf3d399a1252672580e112e12a1ce7  css/13-v31-persistent-training-css.css
394f0b871bae88e03437574c8b6b0b215f8e1d5d452ecb811fad3caf168e2fd6  css/14-v32-final-layout.css
d9f36260967a2dbdb0e3d0ca195ed03ed642b172c414c8aa00f49b44bd4765e9  css/15-final-single-floating-nav.css
5784d4afdfad9b91af3b45c0d4cb94949d65d1dc9cbde2b4e0f57d20ae9c6e9f  css/16-v33-section-isolation.css
64247051abbc9e993dfd89efeb9776a7e062172f4ede3c1b06e349ec84158d60  css/17-v44-home-only-fix.css
cb6c6d93e2affbf58f75798ba9157943e34ce3d78e5d1926371a710bd98dc40d  css/18-v48-training-actuals-style.css
22f22a455a3b18b7779f50189a50741993d3f121b6b829b46fe4aa2167205c33  css/19-v49-training-cancel-comparison.css
d6eb7151b108cbbcd394289966ccbb344e62bc88e6054f833db11bf28cd55966  css/20-v54-template-style.css
74c1fb74e50c9a7dfa6bd341e73c52b08669ceec20835cef525ba80ea7dca8ed  css/21-v57-focus-task-style.css
ede15ea5e48f7e15a95f9b818b65c5a0e71240f72fbe0cac4778def0ffb8e4dc  css/22-v58-training-input-fix.css
d63fb79d7613abf2f663b94e58a6be2e4943d4f936234c76734d902fb3295806  css/23-v58-persistence-fix-style.css
c9d0c41934a21cb0470b989eb8b8e93f6f4b55017a9d637c32894ae338300a0b  css/24-v59-training-editor-style.css
df240e0eecd9a893d74bee085d4bea1145cf37bd7278427723270e0cfd6c2ef4  css/25-v60-training-fixes.css
5b58ebfed26a8b7a23a21cdfe2a1c857f640352e7aedc4096999b4eabb7e3564  css/26-v61-training-series-fix.css
b9f18f775228918c6a15cd2dd53b276199771a99056f993abd3fbf6830466785  css/27-v62-productivity-style.css
138efe7611296eb098e98874f860ea9df8aeb1837249905075f50b5c94def75e  css/28-v63-progress-metric-style.css
094b0423b984ba3d1612d0d33717ee1d1b49bb5deff9d044c882635b3e2e9be7  css/29-v78-training-finish-style.css
30c545d226f89a0b0523acaa99b8c496860d2656330d05eeb6c0baf45ec15421  css/30-agenda-structure-guard.css
918a1134931e5bac4a892dfc99d89177b932baa1bbf379cc78cfc59f75046133  css/31-v33-upgrades-style.css
e13942c3658e65f91621d58c00005cce2ad477fb123b2d05061ab234a843925b  css/32-v34-upgrades-style.css
b649775f9b78175b914aaa72d1f3e8d91d5e884fa8e2523f1c664688034e64a8  css/33-v35-upgrades-style.css
49540e75c3754814edb24739a12074750666dca438f99fd0b264b2c8e1fd9df4  css/34-v36-enhancements-style.css
e31931e6eecaf28d09ce1064d49bd3dec0c5436b59fc0bf7481f86e981b5e8fc  css/35-v37-advanced-style.css
0285456714e0c43d2e6d4e531c2d69962131b777805713ee31d892243030e971  css/36-v38-productivity-style.css
2a05f6e810aaefae0038b60fbb536d5657a7c3ae4525f7e58c486687507d6e8c  css/37-v39-sync-style.css
e5dc9ebef3fd52ad9e7374da035ac28fb50f0e50ae1056829b1b43d503ae7864  css/38-v40-smart-style.css
5e156f31c3cf8453fbcc78e42dc50381229fe38e4c23051aff85a35bafcc7f2b  css/39-v41-productivity-style.css
a42f3ad1254b142e7fb5e61fc353d2055c9c9aa3bd57773d0fadfae5d7f20305  css/40-v42-desktop-nav-enhancement.css
7e9387d79059502e952c9dcbfd6a3b9b5bf76ed7927fe305d5934595a487ef1d  css/41-v44-suite-style.css
04ecf3196ecac86680e9baa0ce46333a67a0a51d3cf7dd837c29e93d08109272  css/42-v45-productivity-style.css
ee846bb1a392921f35d85bbf0fafaa7ed4f2ab846994e366faed772c89351ca8  css/43-v46-timeblock-style.css
13474846dba8f0513c5920b5912c4f4440ab6113fddf3a8aca73db4038c4549f  css/44-v47-training-reps-style.css
7a21a01a5cca9122475f35076c5ebabd9dd7a9cefff42ad669bbcc08150efaae  css/45-v50-upgrades-style.css
a1183117a1bc1f22951ea3b35a99b52599f3b75e22832149f92e0117312dada1  css/46-v51-training-insights-style.css
a1f70063a670211df72009e18713f9bb97179a31994dd9fd917970e7a273314e  css/47-v52-training-progress-style.css
df42af5cf603816cd0bc29b78301c975608d626becc9e917a60e95d00d5a3177  css/48-v52-dashboard-style.css
65441079512904074e123a10dd1881b7e770ee32e02199ca2d8119b7dc7fbfd7  css/49-v43-planner-style.css
caf6f6920172fcdc332c537532265a00bbb831925b7776092e489ded1aabf24b  css/50-v52-workout-enhanced-style.css
8ede387b7212428cc6d0dbe15742262055a6fa79040e459df5aaeea811aa6818  css/51-v53-home-planning-style.css
dfc96f068ba6ab2da4e41d54c1cc54af824642c654271eb8ba0a4583d85f9e28  css/52-v55-upgrades-style.css
27abf30010e62fe2542864bdc729e21dca90cd51cfad5226c32aa0cf3169e8b1  css/53-v56-focus-insights-style.css
f5c14fe5a52dfd878d87abc8fb4ed0777081fe617eb714eedf2a5d1ef1d26fc1  css/54-v64-stability-hardening.css
8da83ef433256b4a8ec8c127a72dc4fe0415b7cb994bed195c2796b8bafca378  css/55-v87-personal-suite.css
4bd6c2510248f9c6706b40b186690723d139cf81202dca67a67ac894595f970d  css/56-v89-weather.css
bd1f8bddb3db3a6a68fbb5576184e05e0c58498ceaed6653fe6cb00c8427e952  css/57-v93-training-insights.css
2e2049496bf89d2ae695cb6343835b870bd969995c72ff9d6c3d7cdf42c750ee  css/58-v94-rest-tracking.css
9329e3d1a6a6dbad7d57341c35b04584b71e3b1c9930c6cf17ed55fa74899141  css/59-v96-training-final.css
f2125794a00982d205cf4a32a8b6b2333d2face3689c2b526da8762efd429b24  css/60-agenda-final-enhancements.css
3d2c1e0411214fa1aab59d0f97f649ff47fd8430b599d8a02efc5ecf1a0af346  css/61-v98-stability-improvements.css
9d1d2f7ba76f6107b5a6803568a70cf3a7043d96c585fbe6ebe1f2e455a8b790  css/62-training-collapsed.css
c42cb980c4a13ac7491eb8369e0b465f6ae54e114f6a9a3065d0d2151d0fc972  css/63-training-view-compact.css
4e47651cf05032fca55476f40e65a20a86ac41a731faab88500952882fb240ba  css/64-training-hide-home-summary.css
3f69d3c2bd1b96b70db8af80df01805ccf6f5782a992f6e5ea4a595a6397095c  css/65-training-stats-repair.css
82ca1b3c0ff2d57a3c0e1aa356df6fba797a9fff68771397d2fac7b4d509e57f  css/66-home-practical-summary.css
d7e09de0f73259bf83b5f933db0d7083be9c7beaf017d9b628f0e7b9625231b3  css/67-nutrition-daily-summary.css
57463025fcf441616d3f978edac6eaea97e0e73d05fb6aebbe1671e30d05a05b  css/68-nutrition-food-catalog.css
092e39d3453e215b8fcb5251ded25bfabae69686c3dccbecebcd9aea6a8017b3  css/69-nutrition-professional.css
18bcd4b40e97a723d00fc8a8492bc275ce047df995d4c8f315a8312d22326113  css/70-nutrition-autocomplete.css
90215e22d304644b029ee79af01261d800ae57fc2234cae94b547a5a3494ff92  css/71-nutrition-consumption.css
6cc55f733ef3f39f70a45f1e12444bfaa487138153d37e8f70d5de6ddd1df988  css/71-nutrition-meal-order.css
6e5f59abf862dcb9cf3da7ed7fec1d2dc79dc403e74d0ce73bbc5534b94cc7c1  css/72-nutrition-meal-builder.css
1efdc002757dc9a3f1e49ae00a87a766ceec4121befbeff58f51932d953bba84  css/73-nutrition-stage1-summary.css
d275d9a57b4ff93a622e7f9aff260e78d7e432f62b740f17410ee889c4c39da2  css/74-nutrition-quick-access.css
c9168a4754144c0b2400ed9c757fc738723c407ecb6be1f1cc97ea193b4c8ace  css/75-nutrition-data-protection.css
f8e82647970ad621780e71c26cfa000489d87b5e1e78395b7c905e76a910aa88  css/76-nutrition-advanced.css
5ec51023f6dcc74c8eb9a69fea6985fc0bbc7852c7f04f2868872667dd634a44  css/77-nutrition-stage5-polish.css
2d1c4e33abc16b29a5e7bae4ad4270ed9675f26603ed09a2d389950b77acaacc  css/78-nutrition-food-entry.css
873b70611d8e4aead3c4d4776fcded827ae905355955e351e65d5314305921ed  css/79-nutrition-units-preparation.css
8fc297c3cb4304a7206652d964d89fa6a5e3b5a44789784b2a680978242376ab  css/80-nutrition-routine-tools.css
4a6010b34d8d070c0e889dfe30fe4c13e18c04f93263266237abf178f16c0db5  css/81-nutrition-accessibility-final.css
3b387115a89df73078add67c7004471a9d5267171d1797145abdb40e815c6f10  css/82-nutrition-final-audit.css
9fa73613041406f048cc26590cd58f2a6d1c28c624da4f90755015d0d8cf92e7  css/83-nutrition-week-planner-shopping.css
0b8608e01977781809fbafd15fa7ee7f0a3533296e38b7a3e7c7958bfc0dc618  css/86-nutrition-week-plan-editor.css
100b18c45f4b6f2f692c3b2b4832e0848b2b6393cfb619dd936cebc06e981b33  css/87-nutrition-barcode-scanner.css
0c495226be9dcb62f8d5cf783675e92bada3cb699c099ba1eb84a44c60e2afd3  css/88-nutrition-quality-report.css
6fe0b2679e80a20949e1cbbdc63d0477fa343e375d545c56bba3c76158e3e1c0  css/89-nutrition-pantry.css
f0c8207e69b6914ecf06a54e0ef7da59289dcd2622a6d7af67aa59705819d5a2  css/90-nutrition-mobile-e6.css
51ddd80526f79d1298069d43bd0130eace29baca339c9352e2ca3b14020a51c5  css/91-nutrition-quick-registration-e7.css
8f40579ea939e2de236a6dbe51849e1f07e66567b8dd7eafe84041bc9a43ad27  css/92-nutrition-professional-finish-e10.css
bb29a28391699e11deb9a75bef01b254d0c9fdc573df521adfbe4790d3d9f043  css/93-nutrition-premium-dashboard-e11.css
5bb279a4e358438a15af273a9d457496357b353f6b73b2678ad0956d6d0ac927  css/94-nutrition-browse-filters-e12.css
8a0dc56938ef2509c13b22759d2e331a35cd047537e6991e03647e914c8a5735  css/95-nutrition-guided-layout-e13.css
2800315f2980ebb55ac372c24771b12167edb98ec0e2ab20d3cb21ad9fb554c5  css/96-nutrition-feedback-states-e14.css
f564abfd4ef0a397fefd0ebf93d3fec5264410549b2bdaa566a0775f3e25acd0  css/97-nutrition-task-hub-e15.css
0b2989b4934b570882d0244cafa156dd09efb2d63b72bfeb324cdd5f8f63e6fc  css/98-nutrition-meal-cards-e16.css
6452a242ce75e9379f13d49b12da096b58fa9f33c3213fb7674d5e2fc584f5b3  css/99-nutrition-microinteractions-e17.css
d10d0fb33ccf6dbad896d78026d3386a5b1c9db449ae8268883418d655bff8ac  data/food_catalog_expansion.csv
b718b9711a3dd0398cc030b07f4b09728f4093c2acb0ab24b5c6157c57ea4c00  data/food_catalog_large_expansion.csv
af84733d1dd17da62728b7a2b58365bc20ac79410a17d1fa208efacd19f954ea  index.html
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
3cac2fc49df0d07651a2a76df9cb15daad128c403b157aa27227bddd04fe0e13  js/47-nutrition-food-catalog.js
a84d3f44b5cd01e5557f3283fbccfc914286913415b53aa0780cbf429cac500d  js/48-openfoodfacts-adapter.js
06efff5e3b6781eeaa4b5c7d0cbb23de6450522849b25f67ff07fd4e1f3565c0  js/49-nutrition-persistence.js
7a75d64de466756a63c43d82092be539ede78235eb44dd62d0ca013ef30957bc  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
51494da9dcaa124f45c41952d3bc58a08d5119b21c9a1f5aa901cbde2792bdfd  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
5fbecb46e3257ce56b102031e1dd3c87718cc1f8f013501b1377a7c05e46c8ac  js/62-nutrition-week-planner-shopping.js
1ff33dff49c60558df6c4ec63605778f8d92871653016eb4e245857612997faf  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
652f5b5a0715a80819bc1c988dd2b7a3473be3ee2eda4012a6fe7351dcb0e8c0  js/65-nutrition-quality-report.js
c6ae1ab9a3163893a1e8aa2cc66e338c7ff73ee6f2bca59282b205ade1f6c643  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
3b94081ba6b4391a20a7db8f6a4ffdbc029d15f112382f74a692ebcaee07938f  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
814b2bda2b5d874ce0686ad304fd94283a18ac5ff0dffece6473265fa1300318  manifest.webmanifest
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
91ecfb28a26c1b5de0085e6530d8e4aeeeac8c6cb21b8f5e2af6ca2ae521b72f  sql/README.md
7ee7a311e8da1aa82a703b19e58dc38d19d1ec91f186f09d8dc3a3fb5e91c510  sw.js
474fc44868ee8307bba66fa5462b579f6589f790bb1c5921b215b8913bd01f6a  tests/MANUAL-AUTOCOMPLETE-ACCESSIBILITY-E20-CHECKLIST.md
40b7eb14a79e413a21a3d3c5cd0ac6cb07f433d6a7a6c7a51bc89329883d72f8  tests/MANUAL-BARCODE-D6-CHECKLIST.md
2d000d51b6094c8dbda968c5d3a02afe65d9b6b4f2fb5d56417c77246b5615ec  tests/MANUAL-BROWSE-FILTERS-E12-CHECKLIST.md
1e45e7dbd162070d78e8c96213cfa543de5a6828c1cc0122ed0a7dca1c3cd5e6  tests/MANUAL-E10-VISUAL-POLISH-CHECKLIST.md
71843131fb5d612ab516c7d11ae27609d4250fb91fd0cdc8303a4d4cf8495901  tests/MANUAL-E11-PREMIUM-DESIGN-CHECKLIST.md
6952cb586c4a2e0c4ef54053e3e71fb1ada17ee554ee7c28068b66c8ce423e11  tests/MANUAL-E29-WEEK-PLAN-QUICK-ACTIONS-CHECKLIST.md
a34c6493f77f866b0465fe52dbc40e30b22b91608d96919533f567b9a7969c85  tests/MANUAL-E30-RECIPE-PORTION-ADJUSTMENT-CHECKLIST.md
830f41304f36c2574ffecf43b46931f3106e83e7bd85d254dfea99a8edefb69e  tests/MANUAL-E31-COPY-DAY-CHECKLIST.md
be71830169ecf0fda406b61a243be16d79fb7cf491a13f7216a65be143cc2085  tests/MANUAL-E32-WEEK-TEMPLATES-CHECKLIST.md
d1a5ded6d1b0b09f1c209c5b481f90c94d8aaabd5e14cf95396c0a45d1a8ae9a  tests/MANUAL-E33-WEEK-TEMPLATE-MERGE-CHECKLIST.md
3bcbf109bd3bc47b8970cc021bcf6b46c350270266d5ec83f70c4d0cc40defe2  tests/MANUAL-E34-TEMPLATE-MANAGEMENT-CHECKLIST.md
9a2d5897cf24315a5f5ee9132999de3147c6abdc75f63dfced391e4fb7288b30  tests/MANUAL-E5-EXPORT-OFFLINE-CHECKLIST.md
d424ac2aad26c50f009c76bfa1782eaf2bddbca7ce96de201bc8e28e61ba3b30  tests/MANUAL-E6-MOBILE-ACCESSIBILITY-CHECKLIST.md
5c1b1d474d6508f25bfad664c0ee033d093338af8c26e409bbd6da4d74636ec4  tests/MANUAL-FEEDBACK-STATES-E14-CHECKLIST.md
8c378f63e4071bca31cbdf02846823407a73aa017b327668e7bc205a8b68568c  tests/MANUAL-GUIDED-LAYOUT-E13-CHECKLIST.md
c51d86c63863d37ca91000bde8e0a8e53a5fd3feeb2b1ea3d692f85ab1a808d6  tests/MANUAL-INTEGRATED-E9-CHECKLIST.md
1e63710d74ee1514a06a8942d3eeb6f28925c741bd9ab4aae79fa1c243f67bec  tests/MANUAL-MEAL-CARDS-E16-CHECKLIST.md
aad66311422640db4eb6138bee5385632884f6a270cfaeb3c14cc79ee4b11292  tests/MANUAL-MEAL-SAVE-E8-CHECKLIST.md
b7119ea190d870d6fa168ad353f893d4d4ec23e316bb95b7c4923729c1077b24  tests/MANUAL-MICROINTERACTIONS-E17-CHECKLIST.md
35df3b0be65e3b7a5847dac00935fe94e80fcf6368260792aabf609cebfec737  tests/MANUAL-PANTRY-E3-CHECKLIST.md
86d707fc7528ccf6e5e327835968a14f07f8e159b97765d2b6c6dfe0ad845969  tests/MANUAL-QUALITY-REPORT-D7-CHECKLIST.md
20756bf90000002b390ee24e84b664a41714af76db875bc6289d83f82fb29dee  tests/MANUAL-QUALITY-REPORT-D8-CHECKLIST.md
39adcec3fd83358448b173a7a58e60a9230a314f9f6fabd614c5b1a7f69ed4f6  tests/MANUAL-QUALITY-REPORT-E4B-CHECKLIST.md
904675126913e7cb258437c29181887ccf0bba8209d61e69eb1b442d7fdbc4ef  tests/MANUAL-QUICK-REGISTRATION-E7-CHECKLIST.md
66b1772b841911755dc5311feec5dd21ed05f2ed8db9514aee6aaa7c0f517559  tests/MANUAL-RECIPES-E4A-CHECKLIST.md
b1f9be192247587ae52f9fd4e3df720be4d23a398b20ffc036ee44f2e04950c8  tests/MANUAL-SHOPPING-RECOVERY-E28-CHECKLIST.md
532fb54234f4317edfb31cc20040c831435b5432768f81d213f2ff29a3b6adb8  tests/MANUAL-SYNC-PRODUCTION-CHECKLIST.md
a30d381d7374d8724d238a36a51e134703890bd21ed2e038395ad0464b79ff63  tests/MANUAL-TASK-HUB-E15-CHECKLIST.md
7ea2fdeda543f391746f05b8817bab4a5ad003f31fec091a570047e16e4083ed  tests/MANUAL-VIEW-PREFERENCES-E18-CHECKLIST.md
52fce86395446992dff52a13f02c31c5f9968ea123f3b46d68690428052d264e  tests/MANUAL-VISUAL-CONSISTENCY-E19-CHECKLIST.md
c84d490645803bbd0c589a99b1ba34698511ea11b15bb62bc47bebaef10431fc  tests/MANUAL-WEEK-PLAN-D5-CHECKLIST.md
3f770c4b16e1a5f53966397fd35abf0e56f487236de897a5a028bc7e5977e89a  tests/artifacts/e10/e6-regression-viewport-audit.json
5f4635c283bd00f822fc48323374189dc9535b950bb3ad91e35c127ef11b1ff9  tests/artifacts/e10/professional-visual-audit.json
c3640946aab182eb8ed5d2c32172d6799425f32868eaec03c07e55ed8a51fef6  tests/artifacts/e10/screenshots/app-1366x768-desktop.png
87cd681eb544465a7cf1d35699ca919e7eb2f214ca88abeeba3f1090befa8d9d  tests/artifacts/e10/screenshots/app-320x740.png
ec9880294cd8a544e257f6f1593e7b93f8d31d4a4b2c9075db20c8a7376824b4  tests/artifacts/e10/screenshots/app-360x800.png
e28ef03b9b551d5fd588060cb357f1ca83e078ea217eeb6a76885e0a9d779c3f  tests/artifacts/e10/screenshots/app-390x844.png
ebc35f0cfd952cfd4fadd99ea50f533756c9ca7f46d7f1138fe7bd71f45ec685  tests/artifacts/e10/screenshots/app-430x932.png
b5b8cbf6a2cfb3ccab49a605a6ef8065d48abd6aafa581442eb4c9fba2582e22  tests/artifacts/e10/screenshots/app-768x1024-tablet-touch.png
aa290e8b787ed3d3ae892d029660b9a51ae21f4b3cc759553326bce2a3de7727  tests/artifacts/e10/screenshots/app-844x390-landscape-touch.png
4958477fdacbcebbeb35ccb916ab3dd0730252dceaf4f886bc79f1454ad53e8d  tests/artifacts/e10/screenshots/e10-dark-1366x768-desktop.png
58fd9fe0ccce22ee8dcab8258677f53ac938c31e8b0583b9aa7707bb12062965  tests/artifacts/e10/screenshots/e10-dark-1366x768.png
e28ef03b9b551d5fd588060cb357f1ca83e078ea217eeb6a76885e0a9d779c3f  tests/artifacts/e10/screenshots/e10-dark-390x844.png
bb901568cb2425fb1efc68229516c4cf0e3f30065f4cfe4b4fa9df8f1c9cb330  tests/artifacts/e10/screenshots/e10-light-1366x768-desktop.png
0c45b0e5b502e450dd3a2e2e9a5a83895d9f62b0c3a66f56d1542a3d9586f94a  tests/artifacts/e10/screenshots/e10-light-1366x768.png
607e194f73542a70d22097d259ef315741358e2d81cd5a4d9c2af286edd1c415  tests/artifacts/e10/screenshots/e10-light-390x844.png
332c8e9d8cb8e9c6c76568de88bb45269e78a99fd8a90c1673f15ddc07a4dade  tests/artifacts/e10/screenshots/e10-light-fixed-390x844.png
9ae0d0f89152f720af838aa0fc7405e2862837b4a08c8d617fc3c699a80207a9  tests/artifacts/e10/screenshots/modal-1366x768-desktop.png
264a49ba9a084dfdcc6f60801157a5ed10457829ed93c310d2c658bcccd95bd6  tests/artifacts/e10/screenshots/modal-320x400-reduced-viewport.png
75c2776dd68c43d1983dc503705f83f36c84f2b126aaafd3d8662d660132cdd2  tests/artifacts/e10/screenshots/modal-320x740.png
12685ce37149decb096d3635bca9c2435945edd9cf243710463a040fdbdc9e26  tests/artifacts/e10/screenshots/modal-360x800.png
14fa17535321f20a2a883a5c2b38767b7a28c06e5ad4475d5cd80af9850f287c  tests/artifacts/e10/screenshots/modal-390x844.png
f72ab833ea55951bb69623c4df9031465e46949390a8e34e2595da99d37adae1  tests/artifacts/e10/screenshots/modal-430x932.png
39d81939c0d4460bc3535f5cdac077714772db2f7dd3b24838101803743ab0d5  tests/artifacts/e10/screenshots/modal-768x1024-tablet-touch.png
d770e917e125f29a0eb91e0f8ccffebe1d7cca03e9021c23d950d61bffe05345  tests/artifacts/e10/screenshots/modal-844x390-landscape-touch.png
37bb0445811fc68d731f78a2a03892a5d8132fa762a11aadf8af11a2de1b68b8  tests/artifacts/e10/screenshots/modal-goals-320x400-reduced-viewport.png
5dd34a33e7e19f8f96e8d1c658fc72f75b7d3521732050639cdb7ebda23cfc95  tests/artifacts/e10/screenshots/modal-goals-320x740.png
3f770c4b16e1a5f53966397fd35abf0e56f487236de897a5a028bc7e5977e89a  tests/artifacts/e10/viewport-audit.json
1b648dc9d655f138c478c9ed25f26797ef5650f910c54b5f035cd83ca204f62b  tests/artifacts/e11/e11-delivery-audit.json
4d5499046038712daafa64829cacbc77684ca1117c1328f693fadcca40ed81cc  tests/artifacts/e11/mobile-regression-audit.json
65d585334ded008a1ef02f49c5d7473b9d82a03593b25a54df1d32f89e1224eb  tests/artifacts/e11/node-test-results.txt
dee206923d83995a254483c3ab9fc79238769f464bddf93edeab64e74630d33b  tests/artifacts/e11/premium-visual-audit.json
000893865c9dad9f904642ff1a5ad0ea05da278519a38b0869d2a3c1e8e5ebfa  tests/artifacts/e11/screenshots/app-1366x768-desktop.png
0dec851fc6d9cfc6c288bf131d65e064f7dac63761076353d4a826b515674d1d  tests/artifacts/e11/screenshots/app-320x740.png
f46f693cc48fc03bf70971cc9e4b1fc2124e0b3e98c34ed7557fd95c41d8004c  tests/artifacts/e11/screenshots/app-360x800.png
8d14533af1739f80f59112dc4d7bd59fba84b7a9410603b217daad3266aa4cb2  tests/artifacts/e11/screenshots/app-390x844.png
c2e7103706e3720fb7726393299ca0d7fb0d67393f112a516e27daa8e5627095  tests/artifacts/e11/screenshots/app-430x932.png
ad3514107c187b248ace64eb29adf0f77d0dc933ffb4aefedfccbc32d14667e0  tests/artifacts/e11/screenshots/app-768x1024-tablet-touch.png
cab5bc40aa4571936d1985ba336f8db929b6126b74f311095637a69125e32d29  tests/artifacts/e11/screenshots/app-844x390-landscape-touch.png
388d0b5762c0dd7841610624babe7c99c66f6ff42e6ae8e6ec9d5d4a0e489544  tests/artifacts/e11/screenshots/e10-dark-1366x768-desktop.png
8d14533af1739f80f59112dc4d7bd59fba84b7a9410603b217daad3266aa4cb2  tests/artifacts/e11/screenshots/e10-dark-390x844.png
8399dd259719350843d1ca233c232cae53186ddafa966de360d99acc37e1b028  tests/artifacts/e11/screenshots/e10-light-1366x768-desktop.png
05a74d8e428f85fc729041ddbc26340e052826bacb66861eb9225ab834e7e73c  tests/artifacts/e11/screenshots/e10-light-390x844.png
b556c42a6c084d5e126a8f2ff066b112642dbf6ec058972fdddc82848497280c  tests/artifacts/e11/screenshots/modal-1366x768-desktop.png
0d6d1c25c431929823ad53f660dfb60a3f5c29534b85e4339269e4f9fe468215  tests/artifacts/e11/screenshots/modal-320x400-reduced-viewport.png
2745743476a66db5b3d45ef6f9b1407ab7d5b961fb967ebde10420b0832c536d  tests/artifacts/e11/screenshots/modal-320x740.png
282a5110656dbabfb8d8f65b877c3e112545406f534265a1220607409fa1f642  tests/artifacts/e11/screenshots/modal-360x800.png
c8301309d39c8602795318afd77f4dd0bf00767dccee515cbbca23ef72c65132  tests/artifacts/e11/screenshots/modal-390x844.png
6a900dd7067a285826944ea3cba0164f90c6622ada1bfa249a3e093ea312fda4  tests/artifacts/e11/screenshots/modal-430x932.png
34e6cb66b4174316754e7416cc60033e7c1d305e46bc97de17c4fafd06f5ad4d  tests/artifacts/e11/screenshots/modal-768x1024-tablet-touch.png
a0284ae80f04d81168f9385ec50ad7f1005673e3fdba15ff16071c7a173cf33a  tests/artifacts/e11/screenshots/modal-844x390-landscape-touch.png
a0a50e4c1ae9f0ff97538920433e312aa1e0fc2c1dad3cbcb4db7daf6f1a48a7  tests/artifacts/e11/screenshots/modal-goals-320x400-reduced-viewport.png
d48e6dc8cf9ea35475cf137cae1dcb51d93bad562029d261e1a6b5fdbb4089de  tests/artifacts/e11/screenshots/modal-goals-320x740.png
4880ff9b7ede5cc9d1c6e17c5cb7901632e509eedba680d8d4c3afa546bfed8f  tests/artifacts/e12/browse-filters-browser-audit.json
dee206923d83995a254483c3ab9fc79238769f464bddf93edeab64e74630d33b  tests/artifacts/e12/e10-regression-professional-audit.json
4d5499046038712daafa64829cacbc77684ca1117c1328f693fadcca40ed81cc  tests/artifacts/e12/e6-regression-viewport-audit.json
eb799047bf8a906d158eb96b9f90eda71263869a6289757a5552cdf90adaa2f1  tests/artifacts/e12/screenshots/1366x768-desktop-foods.png
a82ea16c3ef9bbfe96e47a932a11277b62f87b329c6781a02b37d33689916bf9  tests/artifacts/e12/screenshots/1366x768-desktop-history.png
1a0da6ed24ba6d9da1fdd8e9317afcc3538d9007311f5c7d7b90eceb0d9b6d31  tests/artifacts/e12/screenshots/1366x768-desktop-recipes.png
6ac35931aecb9c6eeb68043ca4ec7809960066e940f2d6ee0f336f9651b3ab12  tests/artifacts/e12/screenshots/390x844-mobile-foods.png
9dda54c7aae6b6d7f52be3434dd177f949c57d9fe633b411bf4b15eb37bfcee6  tests/artifacts/e12/screenshots/390x844-mobile-history.png
561d35fbf35705a219b1e75a5d6bd569ab9cf54e6f25c58710d8f8e469fabaa8  tests/artifacts/e12/screenshots/390x844-mobile-recipes.png
5f4635c283bd00f822fc48323374189dc9535b950bb3ad91e35c127ef11b1ff9  tests/artifacts/e13/e10-regression.json
4880ff9b7ede5cc9d1c6e17c5cb7901632e509eedba680d8d4c3afa546bfed8f  tests/artifacts/e13/e12-regression.json
af27607b5b755821dec311ed85ce4acd7ac17a56d14c118bf6e58b649dc54f5b  tests/artifacts/e13/progressive-disclosure-browser-audit.json
bc554adb7e20e17869105bc585016f12f37f6d2a73289d03aaf7515564e39bd8  tests/artifacts/e13/screenshots/1366x768-desktop-nutrition-panel.png
084868b848d3be0d924f433d94ba645b07b92907da8d5b364ef15311414e2848  tests/artifacts/e13/screenshots/1366x768-desktop.png
d23f198e47f7a6c23a0abecf6f89c548d0b0bf08f0e323f4b061fbebd3bb928a  tests/artifacts/e13/screenshots/320x740-mobile-nutrition-panel.png
f05d1f1ca4227280a4b82214077d4b9d598c253a3c5494cea386b236fc98ff6e  tests/artifacts/e13/screenshots/320x740-mobile.png
b6ec8bbdddde20018c0b39b44c254ccc9ca5f8711cd1fd55473631c970ea58cb  tests/artifacts/e13/screenshots/390x844-mobile-nutrition-panel.png
998715ee1b0dee6597c7eb5d985f228f1dcf085ce1af17178303c8bf7d46f018  tests/artifacts/e13/screenshots/390x844-mobile.png
6d622d16cda2510ca4c1a629aa772fa8c00eade481bfeb78000bb1e870c59205  tests/artifacts/e13/screenshots/768x1024-tablet-nutrition-panel.png
798d2261019e031c08542785cb92aea3149a33b7bcb06e297b61f17c3a345b2c  tests/artifacts/e13/screenshots/768x1024-tablet.png
7311befc5dafb75569c082dbafdffa8fddbb66205bb4eb7537e67b8d92ab6cfc  tests/artifacts/e14/feedback-state-browser-audit.json
a9463486b82aec5d253db47b5482bf72f53eceaabc9ebed310518ab652a146be  tests/artifacts/e14/project-integrity-audit.json
1acb687eb6ab130f7d81ab7f72df616a5acaf99132b40ac34bcc1588220ac32a  tests/artifacts/e14/screenshots/1366x768-desktop-dark-meal-load-error.png
ff78f5feac45db399255982e1292d83811e32df754012a66411f8ec6b95cc9a8  tests/artifacts/e14/screenshots/1366x768-desktop-dark-modal-status.png
a520c023f5c0bb1bc02e88f927493fb851d52931014c970f4dbbc65caaa55656  tests/artifacts/e14/screenshots/1366x768-desktop-dark.png
365a01b4407f7318e62a7f255a3dd33e580f34ded903e09254dc440d4f2e1d27  tests/artifacts/e14/screenshots/320x740-mobile-light-meal-load-error.png
9e83e4d25199e757572e382bf69ad8d1ec0c8a8ecacc8989329de9c390d382f1  tests/artifacts/e14/screenshots/320x740-mobile-light-modal-status.png
9151404d43d5d1fbbe4ebe1f5402eff9f24a23a0886c7d6b9e522d251a2b621b  tests/artifacts/e14/screenshots/320x740-mobile-light.png
689f2f6b854bf3d35a4cc7896b98a859881e50c44839442512a5babd66c2fe2f  tests/artifacts/e14/screenshots/390x844-mobile-dark-meal-load-error.png
ba19a7bcdd1a95becb2a2879eeaf4f74c3bc4c6a89d0a87b3c734743ee6ce081  tests/artifacts/e14/screenshots/390x844-mobile-dark-modal-status.png
6186e586279bcfd8712c243de26d8f939f9bb87dd1ed2ead7456684b2de0ca72  tests/artifacts/e14/screenshots/390x844-mobile-dark.png
b3f1849801b456e246a62ee4fef59544e81d35ee19d6566277e38726282fd822  tests/artifacts/e14/screenshots/768x1024-tablet-light-meal-load-error.png
ae466acbb508fd45095ae42ec196fe933393da0bb113fb338bfd9d0297add51c  tests/artifacts/e14/screenshots/768x1024-tablet-light-modal-status.png
231bcfb0232d37b00bd4d8b1bcab85c1f9a8a047664082faf7dd572dec08b356  tests/artifacts/e14/screenshots/768x1024-tablet-light.png
a8a9d9377956a5b7b2edd21e7424b1bb2580d9dc2c163aa9cc3c6d2645f0a84c  tests/artifacts/e15/node-regression-summary.json
0a9ee5a84ce27ea9e5cf426c03e003d25fae0450e27cdc25afd61bc6e6ed42ac  tests/artifacts/e15/project-integrity-audit.json
0cd9d63a99324d4c82ff1b59f1b4b4daba2ba43e7070768b904e813ec4ae6567  tests/artifacts/e15/screenshots/1366x768-desktop-expanded.png
bdf8eedc87f1b0a1eaec69ce1c878a717cd371c89415cb318abc9c27a525b9a8  tests/artifacts/e15/screenshots/1366x768-desktop-initial.png
601c8a56193244473197fc159e5e844aace159c8c1a90c7326f1d05d5f104104  tests/artifacts/e15/screenshots/390x844-mobile-expanded.png
7e026cda5b7d56b1d7168c41f13130236c24c1e456b8b79b88b76d2efc452852  tests/artifacts/e15/screenshots/390x844-mobile-initial.png
3e56a7335ccef00e81ed4a2bbcd9d29faf0dfdadcd06c2ac944bda4e50547c91  tests/artifacts/e15/task-hub-browser-audit.json
8a6716d285acd77583f9feefdf26113de7299f3fc02e9dd30f0bece75a1c8e20  tests/artifacts/e16/meal-cards-browser-audit.json
4ab4f0ab82589f2f117d20e91692c0d0526049752b1c8a60178185e75f001c06  tests/artifacts/e16/node-regression-summary.json
1e0a2417b7fffca5d914a230622560b69ca79626098a2a4d3fd6918f2aca46a8  tests/artifacts/e16/package-integrity.json
45519175dcca747b143d849684b2117d29c02d03e4c919d357abba0e552f57a6  tests/artifacts/e16/screenshots/1366x768-desktop-dark-initial.png
fe5599c2357499d9c319a405ab50a4d251833534927250aee8f311e5d890997a  tests/artifacts/e16/screenshots/1366x768-desktop-dark.png
4749bb05ae7105002865eed7dd98d2921226cd9ad1465242f8e0a60fc3920ead  tests/artifacts/e16/screenshots/1366x768-desktop-light-initial.png
c9cc19b6df9e753a372371addc3a68417248bdc6969f81ad5ea0138b8a28302d  tests/artifacts/e16/screenshots/1366x768-desktop-light.png
16be7de3cc0d5682f3e9f1bc1316aed9c35eb6b0409bdbd8d8009c56b8c40134  tests/artifacts/e16/screenshots/390x844-mobile-dark-initial.png
a16f0b7d74d59113e4811033d5da0faaa4a314a7a410a38158c785d1fbf8ee4f  tests/artifacts/e16/screenshots/390x844-mobile-dark.png
e4aee5e84e4d07013aa95656b6d69996f41fe7a7b0b378f5cd2d88b187dfa447  tests/artifacts/e16/screenshots/390x844-mobile-light-expanded.png
1aa6ccbecfc6acffe78b3198d13c3d1e8a546f16d40901a5957f44ce2f9e4ae4  tests/artifacts/e16/screenshots/390x844-mobile-light-initial.png
f10be2edaeabaafb85e297549d631a91315e5c5a93e768e38f7cf32bdc8bbfec  tests/artifacts/e16/screenshots/390x844-mobile-light.png
e5744fa29139aa68370cdf034c09fdf6e0e086ca5710fe52a090ad82a5dd611c  tests/artifacts/e16/structure-audit.json
dc3f4650f144345daa41c9c528ac0e38fc8aa9b36fc87000382e534f1ac1d9fd  tests/artifacts/e17/microinteractions-browser-audit-1366-all.json
e3e4bd1cef9241af26bd397907d4507fe2b74870c30740b03bec4799967b70e5  tests/artifacts/e17/microinteractions-browser-audit-320-all.json
2a48a42b27c4481ab940859f8f1352231578bfa054be29b1086c41e780c57a21  tests/artifacts/e17/microinteractions-browser-audit-390-all.json
8ff7dcc3f97f4e939364fe5c2a9b88bad34e3a3de0207d051b31b0854be2ea78  tests/artifacts/e17/microinteractions-browser-audit-390-light.json
5534f6858814e0a1ff5b590d17599c55a08ce97f06a07c589d188ccf0598a4aa  tests/artifacts/e17/microinteractions-browser-audit-768-all.json
d11414358954e159354071551bdbd65f31c5236d1f0d98df870c19f1df47583f  tests/artifacts/e17/microinteractions-browser-audit.json
c857578196784a8b200a50134ea2a9e6d75927389460713df8961a6b6cd8a7f4  tests/artifacts/e17/node-regression-group-1.log
8cf6734d478c84e78c30b158fbefacfaba745fad44bf47038a46eb51c05f9fb3  tests/artifacts/e17/node-regression-group-2.log
21a52b00f49455657c95cf4e8fb33440e23fcf1877b2d8e8952e4c15dbb1c5e6  tests/artifacts/e17/node-regression-group-3.log
feea68cddfa85b958e55c01bd39b1c40c3e584ea5f4411d8e00b24cf005b711c  tests/artifacts/e17/node-regression-group-4.log
354c070d907742b894367b7cea28ad2815099cf869d39085648a754d327f9254  tests/artifacts/e17/node-regression-summary.json
4cd677c0e0dad362b01df0c34491443fc53df4781e96a0eef392cf7378b47574  tests/artifacts/e17/project-integrity-audit.json
67ae6d9840def0437ea7f4efce4ae9a36cebfe5e17d482260114f2306276488f  tests/artifacts/e17/regression-summary.json
6140f0adea793112d38032c436471aab11473f7bf2c794149e8e643c4b39fb3f  tests/artifacts/e17/screenshots/1366x768-desktop-dark-microinteractions.png
f966fa9d51353002e69c5a528cff34e63c1fae0d625f075fe8bf7e9afac22d34  tests/artifacts/e17/screenshots/1366x768-desktop-light-microinteractions.png
0e04a0d15cc0d3d530fdd42a0284317e6073f7bf5efed6afa39b5346f587feb8  tests/artifacts/e17/screenshots/390x844-mobile-dark-microinteractions.png
8104f09f22e081b1f5295f288a28aadc67a555c8966a9e79912fcda82d0b3bdf  tests/artifacts/e17/screenshots/390x844-mobile-light-microinteractions.png
8abb5525c3c9678859063b3c44d53ea92394bdec11abd4f6cd6e1eb0d5a3aab5  tests/artifacts/e18/node-regression-summary.json
3492f507e773a71f4c417095c69198ccf4abcbbfbcac1061df3cf5581a153afd  tests/artifacts/e18/project-integrity-audit.json
6aae3e89e65a85938353c1f92cab56540b91f0eb51e0dc4035df5992b58a24f4  tests/artifacts/e18/screenshots/1366x768-desktop-dark-last-tool-shortcut.png
e3ec0202b71a259056cbf8deced57b33f5cd548914096e5f8ea4077ea035034b  tests/artifacts/e18/screenshots/1366x768-desktop-dark-preferences-dialog.png
3b9fc228848931b1bce85d1a50f9b47f9502f4afb9e8d7e8ca1be8beace8549a  tests/artifacts/e18/screenshots/1366x768-desktop-dark-preferences.png
be1a12cf854c6096ccfdc084761b1b9cbbb5abfa91386f88e506b69f4997b48b  tests/artifacts/e18/screenshots/1366x768-desktop-light-last-tool-shortcut.png
cc414eb1a4125e10ea672e7e26a6978df9fa9d053c8f3c7b85d26a0c1e8067a1  tests/artifacts/e18/screenshots/1366x768-desktop-light-preferences-dialog.png
67bf3e3e4cb8078ce7b10f03e27fab90cf65f3c9bba84f80dd6b2c63a91f910d  tests/artifacts/e18/screenshots/1366x768-desktop-light-preferences.png
852f3513494c143194319311c1491dc5929658597694adb7ce9d4de3112d8fab  tests/artifacts/e18/screenshots/390x844-mobile-dark-last-tool-shortcut.png
aaeb29f6f4950e8c73ae74b816432f9beb305631854a4a62d1882b50209b5584  tests/artifacts/e18/screenshots/390x844-mobile-dark-preferences-dialog.png
a8565d38b9be85dcec428616cbf7f9bc41f276b329282bfb50e74edb83405098  tests/artifacts/e18/screenshots/390x844-mobile-dark-preferences.png
85d3c50d3ed6007f75d6d93a88f02e2a64914dee58d3dccc4913bdb54f9deabe  tests/artifacts/e18/screenshots/390x844-mobile-light-last-tool-shortcut.png
d738f13d9ed4439e092c99f7a44df7b55cfe540d4889ffbc6704d171a1f0cf36  tests/artifacts/e18/screenshots/390x844-mobile-light-preferences-dialog.png
6d227960dddfc9917f1f269c1872297d64dc0d508951b08ea01829d38cad5ede  tests/artifacts/e18/screenshots/390x844-mobile-light-preferences.png
26c6fd713e9c8fa10ccb32e5d7eeacd09632215f57e80afefadb6e7cec3a59ef  tests/artifacts/e18/view-preferences-browser-audit-390-light.json
f96cf17f7de57cc4c12503c2e85e64f1c4c76256347c99a47f5d0887db5521e5  tests/artifacts/e18/view-preferences-browser-audit.json
b7b14f116b1c08b2781d8191432c21ecaa5953c13ed4f5869063d4e7b282c8ac  tests/artifacts/e19/node-regression-group-1.log
66f483c532eed0a61585754a570c43ca2edf14b92bf289ef045550cac4dbaf0a  tests/artifacts/e19/node-regression-group-10.log
e4082079c6724ce558c3f10160e66ef38bebd73292700d02d41860120ad1cf36  tests/artifacts/e19/node-regression-group-2.log
76c2dd6eb2030d6b3d97e85805f1e0d931e1cde4d3f31ef50b42cc4eac2ca64c  tests/artifacts/e19/node-regression-group-3.log
f3bbe313e074f35de2e9422974e4266efdf9d5b495691b4d2c9ba4971392d64c  tests/artifacts/e19/node-regression-group-4.log
06838007c81d14e9a0f844e2fcb1ae57aabcd664d3d744bb02923ab3be784268  tests/artifacts/e19/node-regression-group-5.log
f739ded5e70332b85ea05a25b02f2d6d14ddb6b9bbbf2e6a6b893093ef5137d6  tests/artifacts/e19/node-regression-group-6.log
8b85cf65a0c97224f76eb6dc23d771f55ec83fa8af62bb07e6443984042126d2  tests/artifacts/e19/node-regression-group-7.log
9351fa3c01ef2f1e43721524511f0072d9e641b56912cbb26ed00cfbc84fb4a1  tests/artifacts/e19/node-regression-group-8.log
ac85b1a6c78ad4af5c6e3bf95699c46880db2fe42979cdd18b777a89743935e0  tests/artifacts/e19/node-regression-group-9.log
1503eb540e4e5431cc793f9e501213c15d4029a04e6b129354d5600bddd0f8a5  tests/artifacts/e19/node-regression-summary.json
772ed8d19c2bc8bbca61438f4067dcf488e542b8b85f1804e73573ec61cf39ef  tests/artifacts/e19/project-integrity-audit.json
1ca0f7e3e8a692b93492e67331a75cbdf760338bd78a82a8c80c7f659cbb06b6  tests/artifacts/e19/screenshots/1366x768-desktop-dark-dialog.png
c39f06980895cbe8e95c187e1ad9560e61e2376e76385cab9d7847bb3f852db4  tests/artifacts/e19/screenshots/1366x768-desktop-dark-panel.png
bc52d2ce21a30a8fa3dd2582f606db235f662897658cd956eb512fac6787edcc  tests/artifacts/e19/screenshots/1366x768-desktop-light-dialog.png
299398781a2575f91f4220b437cc494b4082454b6e54b95518752e8f9d80914b  tests/artifacts/e19/screenshots/1366x768-desktop-light-panel.png
053bde51e02226acbbcbf101e2e86071ec99281ed5dc304ce6e2867c75de8fcd  tests/artifacts/e19/screenshots/390x844-mobile-dark-dialog.png
c9a9ac061e8a306878d6fba13406a0f24f0df503b5aaa7de584f7f6cbbc90e56  tests/artifacts/e19/screenshots/390x844-mobile-dark-panel.png
1aa2f1e8ceaff84a1ec7631ac8f68309e13d420bf172368c6217a19e20159a54  tests/artifacts/e19/screenshots/390x844-mobile-light-dialog.png
0ee6a94018092da4cd90b2aa15e4d0422697d44e66b7e2ed0af5215b579715f8  tests/artifacts/e19/screenshots/390x844-mobile-light-panel.png
6ddfcd4d95cbfc2862f617d6547433bb203d18b0997d1843044d3328e9962f10  tests/artifacts/e19/visual-consistency-browser-audit-1366-dark.json
d15bf95a16f29a34be201b378883d596e41080004eec07d1a085cd24cce98b04  tests/artifacts/e19/visual-consistency-browser-audit-1366-light.json
4b204f44653188f0f3dea0c6e78a1c44af3a11cab734c88a2dda39b01faccf4b  tests/artifacts/e19/visual-consistency-browser-audit-320-dark.json
334fbe8c379d74a5f036866704de712c68cc1645daf9488e87973867ff7251e0  tests/artifacts/e19/visual-consistency-browser-audit-320-light.json
a5854de8d43a2d0005c6463488d5c0a4aba8d6b2cfa60b025822cd0bdb293bf7  tests/artifacts/e19/visual-consistency-browser-audit-390-dark.json
d286e651311f07595814754d0191f3f03ac6331025814c2c97cc31c5ae0514b0  tests/artifacts/e19/visual-consistency-browser-audit-390-light.json
1b844378f82a1b774fa743b13f4d796a8c517fb7ece1de35e73aa2aeab048b40  tests/artifacts/e19/visual-consistency-browser-audit-768-dark.json
e016aa7421daf4d24e39d4eb94464e83ce2554362ec8020b9249d5b3255314de  tests/artifacts/e19/visual-consistency-browser-audit-768-light.json
e801ddf9a03436835ab4eb89082f9c162b3e6fddfb3c7b6b8dc251b69914247e  tests/artifacts/e19/visual-consistency-browser-audit.json
866557b9175370d2ada7b4bcc1412f73dc07e54d2964fb1eb303f4348d6902f8  tests/artifacts/e20/autocomplete-accessibility-browser-audit.json
4a86ac627cd0e04232eb35a74e770f1bd31d5329d2ab3039692bbfc876d49e38  tests/artifacts/e20/e20-final-audit.json
ee35b3e63486eb3f2b7c758c6f9e1b891fee2861d85c56d456fe664b296002d7  tests/artifacts/e20/node-regression-summary.txt
4fd865dbc3f8f2222f4178a1703b269819b17f14309d59ad07284803a7a21995  tests/artifacts/e20/project-integrity-audit.json
c0d372fea7dd89c566e2aa970bc2c022f1b9a282227c64d2057257ba11c9653c  tests/artifacts/e23/calculation-integrity-browser-audit.json
63b7916527d6099edcef57b806a243155ba27dbcda954739a1a21875d7904992  tests/artifacts/e24/node-test-summary.json
483051bbed141c956783f6b5819ac3168df131170233c872f1af30f150cd98c2  tests/artifacts/e24/safe-editor-browser-audit.json
4d0aa4c2c72532cdb2f7cdb9032fe13c4f09732b0991ef5a51cdd7103afdbca3  tests/artifacts/e25/final-validation-summary.json
f6bb6416c9712dc5c8545b9cdb38c1add12fc4b3f61ebd4c722b79a0f5528507  tests/artifacts/e25/node-test-output.log
2b9b1d8ca58f3a4e36e2e093f18de9b27a79f016a2e25fced1e860f0086ae3c2  tests/artifacts/e25/recipe-editor-browser-audit.json
88715c45f253fefdab5784aeefee4f929cb7c2ba26e6b4583cb4a5b49c7f23f9  tests/artifacts/e25/summary.json
8e9ba18a827fb49f540e72b4f4b5cc2925ada42999daf1c55d40254e0f1ca383  tests/artifacts/e26/desktop-shopping-summary.png
ebf25ff6a07293aeb3dabc727f8520175b2a84c3fad3aa1779fd37aaae641cdd  tests/artifacts/e26/mobile-shopping-summary.png
d0a03d0a920c7a12e1b2f1a1fa2ffc28a39242ab3fdad2b8f7dbf4d9f12d2a2b  tests/artifacts/e26/shopping-workflow-browser-audit.json
d19a5d2b826be9b8107de5203e45abf2e779a91b5dd36052567d869ed376f73e  tests/artifacts/e26/validation-summary.json
2d88011c6618989aad1d1034b42d4f4ed2b507b63664c3f4a9b07baa16ae0832  tests/artifacts/e27/e27-shopping-preview-desktop.png
ccd3b60cc9d3fcda572edea416a44f3c832ec8ddc1e0a11fa2f3000b0fa650d6  tests/artifacts/e27/e27-shopping-preview-mobile.png
38c280fe15f3f3377365402f2cfb25c4ea7ed7e5ae91b44bc6b4c739911818c9  tests/artifacts/e27/shopping-review-browser-audit.json
939447a8a042cb4e93493d40d3a7ccf65cd8c18faf637b49b868eec385ba85c0  tests/artifacts/e28/e28-shopping-archive-panel-mobile.png
b40d1dc4f219bbb28db63e499a0231bef88036e1ef1e2486348b957cf432918d  tests/artifacts/e28/e28-shopping-inline-edit-mobile.png
f584b746ebe8a44976893d372e52761fda4dc53f58b8635abe985d6dcb8ffe69  tests/artifacts/e28/e28-shopping-recovery-desktop.png
20d465e84fa6a1220675080376261a04dff108d67990a5fdf167c68d583445d9  tests/artifacts/e28/e28-shopping-recovery-mobile.png
a7fc6abc956b2133586cd957a3676221329dbebde3acee34281c0a8e7236960c  tests/artifacts/e28/shopping-recovery-browser-audit.json
b6e5b79bcc3d3567d5389af27ea979869c80cd6a30b3389d0f1cd33d9d6b64e6  tests/artifacts/e29/e29-week-plan-quick-actions-desktop.png
0de1a119134da6b6e8abe877b3a2612b0b65a5de7dbfcd4f1066c445c435ca7c  tests/artifacts/e29/e29-week-plan-quick-actions-mobile.png
dcd9e183ef3302219248018027dd1fe6c95a6e37581569bf81f04f57ace66971  tests/artifacts/e29/week-plan-quick-actions-browser-audit.json
3afcd6b91da6a0207d412a56a7dfa066683916d308ad8a3a3b9a9adf7a4601ff  tests/artifacts/e30/e30-recipe-portion-adjustment-desktop.png
954ac8b8b2d420a72bcca0d7dd7d5c80d738fa207f64e0c325a4c5978315a381  tests/artifacts/e30/e30-recipe-portion-adjustment-mobile.png
d9ba46510e3a21928e929c273e06d90451b2162ba9aa9548c5758b2b95fd17d6  tests/artifacts/e30/recipe-portion-adjustment-browser-audit.json
6a6af8eac55f9ffb2ffbf4f0734cc4ff172e392d770a337daa150eeb784f157c  tests/artifacts/e31/copy-day-browser-audit.json
ff163b2912d93796b8e03167b86930c1bd10dd08c1d1ef5cc70d1964235088ea  tests/artifacts/e31/copy-day-mobile.png
993f8d7b3ddc372a8d0205c61e0e6da1edd802395b6e122c4f0ae08c1cbbc0f8  tests/artifacts/e31/copy-day-preview-mobile.png
0d1d760c09e6a030e2520c44780f138b92dd3851752f4c6603eb1a74fa1f56fd  tests/artifacts/e32/weekly-template-apply-mobile.png
4f240496820537e6df16ea39b5895ed5545008ddd0fe8d4b0260b63d4e92f02b  tests/artifacts/e32/weekly-template-browser-audit.json
40a93281e8a5fe402f385c98d3e00641ad6abc66b90ca02aba08c35eeded363c  tests/artifacts/e33/weekly-template-merge-browser-audit.json
0d1d760c09e6a030e2520c44780f138b92dd3851752f4c6603eb1a74fa1f56fd  tests/artifacts/e33/weekly-template-merge-mobile.png
1e00fc3bbe64e4bb229d59c04e3a18010c1be14835e7a3d5c31844d9656dcd1f  tests/artifacts/e34/weekly-template-management-browser-audit.json
45ba3d5c0541f64806529d630df6260d98fe9039a18be03b719abcdc0487f799  tests/artifacts/e34/weekly-template-management-mobile.png
ea7e8cdc202cbdefa29e98ee983114055c008d2bae04c465d3bb56722e2647ec  tests/artifacts/e6/screenshots/app-1366x768-desktop.png
ea5c8e08b334377a2279bfcf4ee3690eb3feccfd452d264d4c9f0b8083db473a  tests/artifacts/e6/screenshots/app-320x740.png
d28ab671fa5d9a6927a9f5e95f1b5318ef7d97d553f29abd9e0d4c8d0302c3d2  tests/artifacts/e6/screenshots/app-360x800.png
e94c55ca388056a5b4ddf756e88b6bbfb52ccffd32cd0ad5d94523f6b136eea9  tests/artifacts/e6/screenshots/app-390x844.png
f0c13c1b982d83292a356483d60d0f023a498b9f92043c5c7a7d1813a6c0c764  tests/artifacts/e6/screenshots/app-430x932.png
0375bb8c61db3812581325ca85a6993d1ddb730dd0eb2d8bccf2c28f815aff8c  tests/artifacts/e6/screenshots/app-768x1024-tablet-touch.png
c6836fc42625608685017497f06451cf302e5c6c85e2d6e500196ebb729ac2ee  tests/artifacts/e6/screenshots/app-844x390-landscape-touch.png
3c8388144cd92232b79d0170255404531e99d68c714a904dc72adda763606fc2  tests/artifacts/e6/screenshots/modal-1366x768-desktop.png
28df790e0b306919b934fd8054ec7cd251e96b5308a4bf0c366a0d6177e1910c  tests/artifacts/e6/screenshots/modal-320x400-reduced-viewport.png
af533630f8a7357d07d94efc58a253efe3a1f83e410491baf1daa9c2cc51b1de  tests/artifacts/e6/screenshots/modal-320x740.png
32020c883c71bd2f139f353c3e27d3faceeeba3259a80a21ab4df6369b9ab000  tests/artifacts/e6/screenshots/modal-360x800.png
6fe2d925e7fc946fcd2e13a007d9762b121568a349f12e047b01d6e07f7f17e7  tests/artifacts/e6/screenshots/modal-390x844.png
2a574f70f5339df81c425aa544a5fe8f6c2c50e4a804fd4dedf601104b910e74  tests/artifacts/e6/screenshots/modal-430x932.png
9933511af46c9a4418be33a20fd9b6dba98128d2f9822178d29fa944dd3102d2  tests/artifacts/e6/screenshots/modal-768x1024-tablet-touch.png
c8f9b9f7c6f09599160a09ed13ce0f8352574dd4474f11cb68db0455866017f6  tests/artifacts/e6/screenshots/modal-844x390-landscape-touch.png
3e813aab7f6ac9ac960556f9d65452fab75872e34e62508c7aeba42d32a4598d  tests/artifacts/e6/screenshots/modal-goals-320x400-reduced-viewport.png
6cfcc6bfbbce2621b159c7ec82e525918fb93361e238946fd93d43b1b45497d2  tests/artifacts/e6/screenshots/modal-goals-320x740.png
dd50588fb17d3dbc6fb72bf1e9f3ce19a0397815a32c96e9ad5ef5fea13c1624  tests/artifacts/e6/viewport-audit.json
bac016300c702ea90c8c51d81cc3401e1e2de02bd611f23f7c7eaefb8b616c4f  tests/artifacts/e7/quick-access-320px.png
7f9757348362f5c4a4945cc371e2cc7b9d7cdd610d18dc430ee2093912ee29d6  tests/artifacts/e7/quick-access-390px.png
e6dd7896ccac1f7cdaaaba60cd139b14766ee706574a802965db7b22f4301bef  tests/artifacts/e7/quick-registration-browser-audit.json
88337dbbb2dfe6ac1a6eb4ce31b1ade7c9b4aa1526b7f17d59698dfe1a9503ea  tests/e10_professional_visual_audit.py
d6a37a8042cd8353f901afeea9db44889bd5231111056a1e62edec042d851302  tests/e12_browse_filters_browser_audit.py
6d19e800bcf3f785254654b58860c71d98b3ccc7c5c1a2b24fef4e2602baa6ae  tests/e13_progressive_disclosure_browser_audit.py
826c57885ebc4d321966889098aa96237577a128e1fc19bd3281ad3657237423  tests/e14_feedback_states_browser_audit.py
c52841519a5b356bc838e26d527dd2e261aa6836f43899d2701d532a4a82863f  tests/e15_task_hub_browser_audit.py
dfc208e821d743e4bb5a0d4586eebe5625fbee0188379495857a68f04778815f  tests/e16_meal_cards_browser_audit.py
de9030b4a8cf77ac4d56b2b3aef9cc8071813653fc023fb276f5484f44da7ec7  tests/e17_microinteractions_browser_audit.py
2884be1035a4a0ef83c54a3c57ec17293cc435309d8d5e7836445ab74848c299  tests/e18_view_preferences_browser_audit.py
34580741421ae8ee05dc7840bc82be0ae902a18e84fa66f27f871bc33135ae4d  tests/e19_visual_consistency_browser_audit.py
560fd64aef1d508881d9d2a10eace5764093243a21cc9ee82db5d53827d36d7e  tests/e20_autocomplete_accessibility_browser_audit.py
a36b63b4edcc3d9a719a359b36499f5fc5bd8a41e7b6ae8f450be3fb49631ee6  tests/e23_calculation_integrity_browser_audit.py
83f6b8118cf5ea9d2b3e97adb09e5123be834506c726960387e2c35716588953  tests/e24_safe_editor_browser_audit.py
f80f2b426fc8c3363b7f9da6eb3541aa0119102eb8d306396d559df9b9e4ba4d  tests/e25_recipe_editor_browser_audit.py
c071d6b894471886ea9278e8ed04c668b3027dac7c2830752f8b1b83594a542f  tests/e26_shopping_workflow_browser_audit.py
610ec1f5fafacbc19d932bce6726513ea1a5aaa3668ca355bf1b0f0dffca0d80  tests/e27_shopping_review_browser_audit.py
9db2384443d7ff24630a365c8cf08aa1479e5da3f66c6419f9b1aa9c347b7a52  tests/e28_shopping_recovery_browser_audit.py
fca0b02375b5762d372dc7c5041e707acd0913eaf1e39d2fccf2cef848bd98be  tests/e29_week_plan_quick_actions_browser_audit.py
b706226dac0939106960d9cdbf97da4c7cfca85c6253afc481efa6972db13a71  tests/e30_recipe_portion_adjustment_browser_audit.py
31b0c98e2aec2d6f4bbcaa3cbacfb9d3d297d10dd5556527aa95316f192f3fde  tests/e31_copy_day_browser_audit.py
adb70397516ed5caed52da470e49c03047f3aaffe667df18adc63506767eae74  tests/e32_weekly_templates_browser_audit.py
25a4778e58a7dbf78c7fa15fcbd28227ad61aa1e6490e47e92215b8217d274ae  tests/e33_week_template_merge_browser_audit.py
5816f8897acd8c489189ea077423f507380791edeaf9b07f7a91e1f79fcb0fe4  tests/e34_week_template_management_browser_audit.py
7f5c79898e8d0b68cbaa7a96f8c9fa79808b974f4eb7618c1588da02aeb2cc44  tests/e6_mobile_viewport_audit.py
9d8e018970883822558a418a0954885056b15db34984a656b74bcc4e25cfb684  tests/e7_quick_registration_browser_audit.py
2f21240f221cba0a2c51949cef950fec5941a55f887e7ea34e9d8d965a2b9968  tests/nutrition-autocomplete-accessibility-e20.test.cjs
8759ce270e8f0cc60eb5e91626a48283e3d6df2583d5fb0f0d176e1f681fa098  tests/nutrition-autocomplete-quality-e21.test.cjs
eb32f772816028c73bb733b94f9e0950920362ecec4c6c324f1c02272e021c60  tests/nutrition-browse-filters-e12.test.cjs
c32775e23cfb11f0376e7bab29772e0c1cf08f71067bae3b9f8b321e2f975a3b  tests/nutrition-calculation-integrity-e23.test.cjs
1abf6ccd4774382db9dbcb1d7e213b90c54e1dfbe55afb7a7d32f509873bda59  tests/nutrition-dashboard-workflow-e22.test.cjs
0e2e024af5156e535f5d3cb890d7454e18f95ab073c26ea7ab97f225ae01dbaa  tests/nutrition-feedback-states-e14.test.cjs
3fe341d015168c1be6444343726cab2c93f5cdf221f4b5a4509ad8dc70e67dca  tests/nutrition-guided-layout-e13.test.cjs
c03aca380703fa641fa675eceb3174f9797f7766a3e41aef92e99eb613c646ef  tests/nutrition-integrated-reliability-e9.test.cjs
195703e5065abaf7247ea8c895eae7b0d97427740b4d332f46071d0449306b6e  tests/nutrition-meal-cards-e16.test.cjs
47be60d98dc08da9ebdb224b5d17e4b1302ec0bb24a23e9eb80bc4452dae2ea2  tests/nutrition-meal-save-idempotency-e8.test.cjs
09e1e0b030dbb0247d65e9caa38ee5e7c772a75fbe0d31350eb03673188cc64b  tests/nutrition-microinteractions-e17.test.cjs
4a585ae5bfe099fa0f35b0744c10666051e953ef749d55edf4cfe147b64acc50  tests/nutrition-minimum-privileges-d2.test.cjs
325143302fc7b09ae4f93cfeffec32c736f7d99a3bd3e3b2f1563bddfcb67c93  tests/nutrition-mobile-accessibility-e6.test.cjs
2f5f54966105fa20c326b4bc82fcb64ddeab02617df4a94b8c48bde9afeab0fc  tests/nutrition-pantry-stage-e3.test.cjs
324162c9f9c4596a06a5d31aa3a890278d11408c8309f30643ad9a45a79dcf3c  tests/nutrition-premium-dashboard-e11.test.cjs
872691e12e2ce3116f37153e4a6e8f38d85b74f5a0324c2100cd9626dc414549  tests/nutrition-professional-finish-e10.test.cjs
dabf899b7ebb22f06e23a560f8decab4de13e6cefc9bfb5c52a22f5ab5c20334  tests/nutrition-quick-registration-e7.test.cjs
f8166324758011b276b7c0ce203d2c74d6e5eba22b964b555ff1feb2188c84d6  tests/nutrition-recipe-quality-e25.test.cjs
12f09d25332d7ca87c3c23e857d3e858f052232757c32838eadd1468f4b5aa9a  tests/nutrition-recipes-advanced-e4.test.cjs
e8fdfe31db66b254419f2b598b7da7b01290b6deb3437e10fbe01b9ca61ac034  tests/nutrition-restore-flow-e1.test.cjs
a37236c5c647c2ba69e5b8a9b59a95255264e7deb8ce023baca53896cd8fdd12  tests/nutrition-restore-hardening-e1.test.cjs
4bfa215fc50ef7c668ffadff63a812694d34c1022a83edc97ad3415563a676d3  tests/nutrition-safe-editor-e24.test.cjs
04c1963a5c68ded51bbb19755e73923e09121ca7425b0bb14151a4f7d07da4ef  tests/nutrition-shopping-recovery-e28.test.cjs
a475ddbf3d59e4d03026668ce6c67c659c6d8b526ea760b183b6648004992e98  tests/nutrition-shopping-review-e27.test.cjs
ba679b4476619f2ec3b20bc8cbde4ffa878195195d7e687526e03423e2b0093f  tests/nutrition-shopping-workflow-e26.test.cjs
55bc32bd20f9d25340f76e7839afd3ad3053db10341282aba5066c4e644b75b3  tests/nutrition-stage-a.test.cjs
7d10902c7de1cef9e6c28bd0aa59c84e206004aa0c7a2a96188d654d6d75a397  tests/nutrition-stage-a2.test.cjs
69ee919da930486b7561103a4481fcaeeeb3b39e9ff63f5a990cf100ed7af936  tests/nutrition-stage-b2.test.cjs
5e0e5be4baddf1073b2dda00a558790ec79730b4d0afd5d3108428bb4545ec13  tests/nutrition-stage-b3.test.cjs
b9d2ec6692fa39c7d55f8c8f8487de5b35e4df0fa03fe59af6353bca63f3142c  tests/nutrition-stage-c1.test.cjs
b4432b8f5245b7b994157fc475dd2c506fb6d75ff8b6baeb5d152578b2f1da9e  tests/nutrition-stage-c2.test.cjs
1964f8099038400dda496c9fe8793402be8b2df5aea9dc5a69928c32c7d2b6b4  tests/nutrition-stage-d6-search-barcode.test.cjs
dc7c177ef6f6cca7cdfe96ffe503fae7bc6333884c510e1826e9c561d721f20c  tests/nutrition-stage-d7-quality-report.test.cjs
975d1ebafac3299bbb656ec5d8b993f17fc4d064fcbbbf2ecc2396b29c5cb40f  tests/nutrition-stage-d8-period-report.test.cjs
135cbfab3fa6e1b186cef59277f2738ef9a142f3df518621f337d2664a0c1700  tests/nutrition-stage-e4b-quality-comparison.test.cjs
bc19c44df3439d01e29d98717524444bf830c99cf8420bcc47366a6743e8a2e1  tests/nutrition-stage-e5-final-polish.test.cjs
f1e473fa77aca18e5d3e5ec74a95a8baad9e7e2940c789fcf28ec2e81c27fbd1  tests/nutrition-sync-hardening-d1.test.cjs
8dce7d8c86ee902893f73d1ae11889d3a837a5b25534fdd8c19642815413f591  tests/nutrition-task-hub-e15.test.cjs
5d2feec441bb5de4c9c0fcdf6438df2a83fcae3f77139c9534a7ed961e29a508  tests/nutrition-trigger-function-lockdown-d3.test.cjs
ec9e72c9051305dbb369bd09e6149a8680f5961d4592f302dad76da5b72e7bb1  tests/nutrition-view-preferences-e18.test.cjs
c3899f288bf38c8799fb695b55bcb23bc886a9d43e4e3cfe1ec0c39b643a803c  tests/nutrition-visual-consistency-e19.test.cjs
afeed2115218c499b40c2feaa1b577ad66b2d13f06cb012cea31b228d9a14294  tests/nutrition-week-copy-day-e31.test.cjs
abba9d681e240d2d0fded3d125f7514e037807ffef3472db3e86a175d811ba7a  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
77e1979e7f888afdcef224aebdba37c90ba6bc5d28a073614acfc4eb80b16aa0  tests/nutrition-week-plan-quick-actions-e29.test.cjs
089a270328cb41ab484e9cb39e971efac32e8562481adacda268e646e49231dc  tests/nutrition-week-plan-recipes-e2.test.cjs
09fe64f815fe48d400a6017923034f2020291238c1162f41cc9d51508edff61b  tests/nutrition-week-planner-d4.test.cjs
377a8d540bca37f0b798a74dd42c2fe0ae8fbcf8582a3da3c832bd739629b398  tests/nutrition-week-planner-d5.test.cjs
d8a843786b3ec0267a609685ee2201c634ccc0102d3bc6f4f00c6526716a93f7  tests/nutrition-week-template-management-e34.test.cjs
6c4fdccc78cf1c84ef6d076bffcd3e237ec82f4dff1ba8542ebce8f687bd9642  tests/nutrition-week-template-merge-e33.test.cjs
f54ce463b0e68cf050c7ebd871c48e999265cd1d075813ee86f7a74434236600  tests/nutrition-week-templates-e32.test.cjs
```

---

## E34-VALIDACION.txt

```text
AgendaFICH E34 — Informe de validación

Suite automatizada Node: 181/181 pruebas aprobadas; 0 fallidas.
Pruebas puras específicas E34: 7/7.
Auditoría de navegador E34: 25/25 comprobaciones aprobadas.
Regresiones de navegador:
- E33 combinación segura de plantillas: 19/19.
- E32 plantillas semanales: 13/13.
- E31 copiar día completo: 18/18.
- E30 ajuste de porciones: 29/29.
- E29 acciones rápidas del plan: 20/20.
- E28 recuperación de compras: 12/12.
- E27 revisión de compras: 15/15.
- E26 flujo de compras: 9/9.
- E25 editor de recetas: 5/5.
- E24 editor seguro: 8/8.
- E23 integridad de cálculos nutricionales: 7/7.
- E20 accesibilidad del autocompletado: 7/7.
- E19 consistencia visual: 8/8.
- E18 preferencias de vista: 8/8.
- E17 microinteracciones: 8/8.
- E16 tarjetas de comidas: 8/8 (ejecución aislada).
- E15 centro de tareas: completada, sin fallos.
- E14 estados de feedback: 7/7.
- E13 divulgación progresiva y primer uso: completada, sin fallos.
- E12 filtros de alimentos: 28/28.
- E10 auditoría visual: 14/14.
- E7 registro rápido: PASS en 320, 390 y 768 px.
- E6 vista móvil: 7 tamaños de pantalla, PASS.

Sintaxis de JavaScript: 76/76 archivos válidos con `node --check`.
Recursos locales de `index.html`: 190 referencias únicas, 0 ausentes.

Alcance del diff respecto de E33:
- Modificado: `js/63-nutrition-week-plan-editor.js`.
- Modificado: `index.html` para añadir CSS E34 y actualizar el cache-busting del editor.
- Agregado: `css/115-nutrition-week-template-management-e34.css`.
- Sin cambios: archivos SQL y archivos JavaScript/CSS existentes de Entrenamiento.

Se probó el flujo en Chromium con proveedor Supabase simulado, incluidos renombrar, duplicar con IDs nuevos, nombres únicos, resumen por días/calidad, errores de validación, conflictos de revisión, combinación de plantillas y ausencia de desbordamiento horizontal a 390 y 1365 px.

Limitación importante: las pruebas automatizadas no certifican la conexión de producción. Antes de publicar para todos los usuarios hay que comprobar la operación con la instancia real de Supabase y dos cuentas distintas.
```

---

## E35-MANIFEST.txt

```text
AgendaFICH E35 — manifiesto SHA-256
Las rutas son relativas a la raíz del repositorio. El manifiesto no se calcula a sí mismo.

e478b0040c7fc3b06072bf1e97b9db7542018c3cef562caf480471b75513738f  E35-VALIDACION.txt  (1598 bytes)
495c7be9f02f49ff3a3aa501091a09cb337f9d2b6eeb69ac95e2a4c7e6faa889  README-ETAPA-E35.md  (1858 bytes)
e1c9037738182e97d16a9fbece30bf794a374fc4c33cd57c1b9a5ad319195b76  README-INSTALACION-E35.md  (1485 bytes)
cb3644dc6dbb5d50526f8f4cdf2d827ef71b54a12d5df39629cad16470604955  README.md  (8206 bytes)
4bbbcf44835f7144f23abb08551f649d247c7ae37955c81c9cd24d45cb1db7d3  css/116-nutrition-week-template-comparison-e35.css  (5155 bytes)
2547a5d99bf7ca22bfb698d8523976cf86c8f1fd75d13dcc3e385db6fd51baea  index.html  (101807 bytes)
13b53d1bc15733fc5a61b29637d7784f5a665e94a10c8528b024dd6abbc6beb3  js/63-nutrition-week-plan-editor.js  (140488 bytes)
9eebe507f78bd5de7c582d38bce8c62fd7093548c42a25181ad758772434fbd7  tests/MANUAL-E35-WEEK-TEMPLATE-COMPARISON-CHECKLIST.md  (1213 bytes)
fffa067e7d9625a60e9eec47618416568f3e364333971e68293f09009d382033  tests/artifacts/e35/weekly-template-comparison-browser-audit.json  (9930 bytes)
85880aa65908591346a6f395f81b985132b9a17b3f054ade2316217102bff27c  tests/artifacts/e35/weekly-template-comparison-mobile-light.png  (60423 bytes)
14719430875e0d46b945e3b03699b78ca2eee38fe4514b14669dcb5995a07db4  tests/artifacts/e35/weekly-template-comparison-mobile.png  (59999 bytes)
b8b77eb9732b4dcdb57ccf5b06bfcd688a2dd772c0cc8df2c711b39f2a9fc057  tests/e35_week_template_comparison_browser_audit.py  (25062 bytes)
b31732ec47b1f5704a191bfca608aebe0c4095e128ec2f0b7b601581068d8a91  tests/nutrition-recipe-quality-e25.test.cjs  (5130 bytes)
8d4c504ab18cbc70b297b3eb8064f0d45e99b01e1d2eccf101dc43253fb441ad  tests/nutrition-week-copy-day-e31.test.cjs  (8211 bytes)
1b689d0b5f8854c23653f505ce6870a586b30e5c57ea4746797416028df9829d  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs  (7958 bytes)
41af9e9f98cabfa9d21713ff4518a64ddedcfb85ddf0d45473ecf7da49c5333c  tests/nutrition-week-plan-quick-actions-e29.test.cjs  (5573 bytes)
ae768bbaad61d771f73c32464c381658ac8edce54611df66ba92d270bddea665  tests/nutrition-week-template-comparison-e35.test.cjs  (6170 bytes)
06f5545d61b71f1e89d76f7ea871140c9c7e499b07da4b246ad31f021aded89e  tests/nutrition-week-template-management-e34.test.cjs  (6609 bytes)
47f9582a5ac8cc9018d434e1f75acb8c55f08c21575a8e14ac2c269ea7fb5cf5  tests/nutrition-week-template-merge-e33.test.cjs  (5602 bytes)
18345d50a0f667009824b7471b6b50671eb23ee580890967e2906e538b2a1601  tests/nutrition-week-templates-e32.test.cjs  (9883 bytes)
```

---

## E35-VALIDACION.txt

```text
AgendaFICH E35 — informe de validación
Fecha: 2026-10-21
Base de actualización: E34

Resultados ejecutados sobre una copia limpia de E34 con el parche E35 aplicado:
- Suite Node.js completa: 182/182 pruebas aprobadas.
- Auditoría Chromium específica E35: 33/33 comprobaciones aprobadas.
- Regresiones de navegador tras instalación: E34 25/25; E33 19/19; E32 13/13; E31 18/18; E30 29/29; E29 20/20; E28 12/12; E27 15/15; E26 9/9.
- Sintaxis JavaScript: 76/76 archivos pasan node --check.
- Referencias locales de index.html: 191 comprobadas, ninguna ausente.
- Archivos SQL: sin cambios frente a E34.
- Archivos JavaScript/CSS existentes de Entrenamiento: sin cambios frente a E34.
- ZIP incremental y proyecto completo: integridad comprobada.

Alcance de E35:
- index.html: agrega el CSS E35 y actualiza la versión de caché del editor semanal a v=e35.
- js/63-nutrition-week-plan-editor.js: comparación de dos plantillas semanales, diferencias de comidas/ingredientes/nutrientes y controles accesibles.
- css/116-nutrition-week-template-comparison-e35.css: hoja de estilos aislada para la comparación.

La comparación es de solo lectura: no modifica el plan ni las preferencias. Distingue los nutrientes desconocidos de los ceros explícitos y muestra comidas idénticas, cambiadas o exclusivas de cada plantilla.

Limitación: las auditorías de navegador usan datos y proveedores controlados. No certifican credenciales, políticas RLS ni sincronización de producción contra la instancia real de Supabase. Se recomienda completar la lista manual incluida con dos plantillas reales.
```

---

## E36-MANIFEST.txt

```text
AgendaFICH E36 FULL PROJECT — SHA-256 manifest
Hashes cover the E36-changed runtime, docs and test artifacts.
Paths are relative to the project root.

87634b3b468242f75971740eaf8371ce9fb929b3a1472b6c8bc43f043ed419f8  index.html
f3a75616e5791668aa9d8eb5093a8d36b5820ca2fcb3a4a5c959e21f7ad272f4  js/63-nutrition-week-plan-editor.js
21c4bd83b4df7478512d3281375c9da9c0b970966d338520b9cdd1caaea5af1b  css/117-nutrition-week-template-selection-e36.css
3f0de25ac139dd5e01d87df28e324e7cb8f815333a390dc259d91a492b89bdb9  README.md
56025b5b346f8e7c9b382f4cb1ea991a385a6050e806e0156c86b1191e5b0cec  README-ETAPA-E36.md
7063bfaf38bf8c728775fa96902390236fb1db59cd092cf7268ca2389947e867  README-INSTALACION-E36.md
7efed6217e55d3aeec60c6f64363045a10b20f739532dc69f7be99ae2621037c  E36-VALIDACION.txt
baf0481f5ab3864216379da5e1060a890dd0d69a295e2c0dd22b346a328f710d  tests/MANUAL-E36-WEEK-TEMPLATE-SELECTIVE-APPLY-CHECKLIST.md
927b1dd99ae6a3c6d6a7367f5ad2d492d6023b3d22d201262ea27cf4f83f000a  tests/nutrition-week-template-selective-apply-e36.test.cjs
5cf4fdda07bb0cba61b516f12855236d0828c99a6a39981d891472b8cdaf68a0  tests/e36_week_template_selective_apply_browser_audit.py
4ac2acbec880e4754c8eed6e1f2a645b699fb6184b3964a64efcef9bd02a37eb  tests/nutrition-recipe-quality-e25.test.cjs
5c773b15cff199233957fd6a8b16d0a889aafd18e7ac676d135afd4cd7b6b471  tests/nutrition-week-copy-day-e31.test.cjs
8319fa8ed4b6b7e197a2a04f81051d19e75350e648e20c1e0061f9ab7f50a9fb  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
9bed902ba470db41426df3bdcca76abf89b44ccebf9567afa8c4d2039e4b821b  tests/nutrition-week-plan-quick-actions-e29.test.cjs
332372fc53e5bbdf13beaee8b74fe7a6b508ea20503ac7ace3635603d29154f6  tests/nutrition-week-template-comparison-e35.test.cjs
c7bd0d5af0543a115aba90a143c7521f7c9cf1080be1e41cbf080f92ec6c6650  tests/nutrition-week-template-management-e34.test.cjs
b061706c0241635dd3bb8e4e849ac6305a0daa17583fa2ba191eaaa555ccc663  tests/nutrition-week-template-merge-e33.test.cjs
3cbd3068d7c83200d96326c4fff22bfbac9c6f6c7547fb4c51661d8fef1e8ddb  tests/nutrition-week-templates-e32.test.cjs
7bbab56a1ac73983eaf17ab2a0342f715351926bf8579910e64a91f18d9c097a  tests/e32_weekly_templates_browser_audit.py
e253443fddf34bea287c9d8521e75347b63ed36488dc296aef94ac0761f5dda6  tests/e33_week_template_merge_browser_audit.py
1c906b120aadcc13a6b50e645955083ba98ca705777e18efb9325f13c1a8a732  tests/e34_week_template_management_browser_audit.py
78c511a797a718ba205d9bfcfc9f21784b75309e66f1aabbde4cc4ac5b0f1249  tests/e35_week_template_comparison_browser_audit.py
9a8ec614880e2e12ff1ef78512ea20bbdc59c7392f174f462545f14f23a545ce  tests/artifacts/e36/weekly-template-selective-apply-browser-audit.json
0d5113104214356f67f445dd2a8e39cf495d5a5e8de6164aac0baa071b63eadd  tests/artifacts/e36/weekly-template-selective-apply-mobile.png
07ee7249d877f93e7a3d3a7c13a63e130b41e17db2471a457521b4c325c3a18e  tests/artifacts/e36/weekly-template-selective-apply-mobile-light.png
```

---

## E36-VALIDACION.txt

```text
AgendaFICH E36 — informe de validación

- Pruebas CJS: 52 archivos de prueba ejecutados; todos aprobaron. Resultado global de la suite: 182/182.
- Auditoría Chromium E36: 21/21 comprobaciones aprobadas.
- Auditorías de regresión E35: 33/33; E34: 25/25; E33: 19/19; E32: 13/13.
- Otras auditorías ejecutadas y aprobadas: E31 18/18, E30 29/29, E29 20/20, E28 12/12, E27 15/15, E26 9/9, E25 5/5, E24 8/8, E23 7/7, E20 7/7, E19 8/8, E17 8/8, E16 8/8, E7 y E6.
- E18: 8/8 checks passed when re-run individually; an earlier batch launch timed out before completing, but the isolated run passed.
- JavaScript: 76/76 archivos pasan `node --check`.
- HTML: 192 referencias de recursos locales comprobadas; no se encontraron rutas locales ausentes.
- SQL: sin diferencias frente a E35.
- Entrenamiento: no se modificaron archivos JavaScript o CSS existentes de Entrenamiento.
- ZIP: ambos paquetes se generaron y pasaron `unzip -t` sin errores.

Alcance: las pruebas de navegador utilizan datos controlados y un proveedor Supabase simulado. No certifican la conexión de producción, permisos reales entre cuentas o comportamiento de dispositivos externos. Verificar esos escenarios manualmente antes de publicar para todos los usuarios.
```

---

## E37-MANIFEST.txt

```text
AgendaFICH E37 — SHA-256 manifest
The manifest does not hash itself. Paths are relative to the E37 patch folder.

8fcc7e4af9dbcec3a71aeef9337023e1323818e33fe8011adfdabb3e315ac322  E37-VALIDACION.txt
f579d83e174cd8475763053e2620660b8064c4b2080fc7d9ceaf11b53dbf19fc  README-ETAPA-E37.md
29a05d1ee62fb6ec5b984180efaac52d2697e8613f4cf76d0b23cb933fd8d94f  README-INSTALACION-E37.md
50f6d1070507936f5c483b1a093386ddf1b632e704fb2ab4bb2c0e1a35f9f267  README.md
18405447ba7fb955015aa95ae13401ca478183a11f2e8bedf42f60e9b4a803cf  css/118-nutrition-week-template-target-day-e37.css
69384f9a2888f311659799ff312a985558f0e99b16454b46b6c27ef02787e95a  index.html
7c136d91180e54181c6e9bb132c492a737a66575a7c295bae65589d02ea21778  js/63-nutrition-week-plan-editor.js
e3c88af741ea4d640b1d1f96be66ea955c2d0deec5e06d00949fa601059a6ab6  tests/MANUAL-E37-WEEK-TEMPLATE-TARGET-DAY-CHECKLIST.md
995549877f96517af553f021d8e54a3ddef9c9a75c30d1e8d3c32bdfcceef7e7  tests/artifacts/e37/weekly-template-target-day-browser-audit.json
dbb34484b3baf1b253a470ca847ba8dfc6320ecdd397624781ffc4d8ab039540  tests/artifacts/e37/weekly-template-target-day-mobile-light.png
5081087848eb4f4ba65ab72e3f67575ef3162cd5bd802b5918befd011b3f2f02  tests/artifacts/e37/weekly-template-target-day-mobile.png
82e1fdef82021799c2c0efb95c6253db238ad1accbf63adbf2e54f094df0b268  tests/e37_week_template_target_day_browser_audit.py
6cabed474f99fbce69500c9694b8df600dc666ab9b1d9437660c9c15731981f3  tests/nutrition-recipe-quality-e25.test.cjs
58fffb3469218eb98a434fb2a8b09a844e05e279cc46d2cbf3cbc6ba618e177a  tests/nutrition-week-copy-day-e31.test.cjs
30f5a5dcdf40b0a356e94e8c9bdb5db0251bbc03e1ec5db29ea588d71cd858f5  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
3291716f98b36266a7b31699f61cb13610e5e9b33e79b78abf126dad06c09238  tests/nutrition-week-plan-quick-actions-e29.test.cjs
281d868817c1b2a6437275a8a18968a6b2054b53f326993816afe6cef551119a  tests/nutrition-week-template-comparison-e35.test.cjs
24db11142f850ca58393f97f75ed60f21aca2d5681ff49f4e46c50f28b72a440  tests/nutrition-week-template-management-e34.test.cjs
68c5c8c8c56c4ea8333a86b1d530f92618e9117e7dab3b56272689dd87e93c09  tests/nutrition-week-template-merge-e33.test.cjs
01e1ac16eed94ff845ae93aab413e0b9523331d456368aa6df0691bc8f7ec56c  tests/nutrition-week-template-selective-apply-e36.test.cjs
4339cbfb11c52af2db48547b5a72ce9070c8a1f55adaef480575aa561cc380a9  tests/nutrition-week-template-target-day-e37.test.cjs
aeb97b2c24a8b3a44e5e6a4757c6583dbd127fc093d85b85e407fa3f8c27a4d1  tests/nutrition-week-templates-e32.test.cjs
```

---

## E37-VALIDACION.txt

```text
AgendaFICH — Informe de validación E37
=====================================

Mejora
------
E37 permite definir un día de destino diferente para cada comida seleccionada desde una plantilla semanal, con previsualización no destructiva, invalidación de vistas previas obsoletas y protección para no mover/duplicar silenciosamente una comida ya aplicada en otro día.

Pruebas de la suite
-------------------
Comando: node --test tests/*.test.cjs
Resultado: 184/184 tests passed, 0 failed.

Sintaxis y recursos
-------------------
- node --check: 76/76 archivos JavaScript aprobados.
- Referencias locales en index.html: 193 comprobadas, 0 ausentes.
- SQL: sin archivos SQL modificados; E37 no requiere migración.
- Archivos existentes JS/CSS de Entrenamiento: sin cambios respecto de E36.

Auditorías de navegador completadas
-----------------------------------
- E37 selector de día de destino: 26/26.
- E36 aplicación selectiva de comidas: 21/21.
- E35 comparación de plantillas: 33/33.
- E34 gestión de plantillas: 25/25.
- E33 combinación de plantillas: 19/19.
- E32 guardar/aplicar plantillas: 13/13.
- E31 copiar día: 18/18.
- E30 ajuste de porciones: 29/29.
- E29 acciones rápidas del plan semanal: 20/20.
- E28 recuperación y edición de compras: 12/12.
- E27 vista previa segura de compras: 15/15.
- E26 flujo de compras: 9/9.
- E25 editor de recetas: 5/5.
- E24 editor seguro: 8/8.
- E23 integridad nutricional: 7/7.
- E20 accesibilidad de autocompletado: 7/7.
- E19 consistencia visual: 8/8.
- E18 preferencias de visualización: 8/8.
- E17 microinteracciones: 8/8.
- E16 tarjetas de comidas: 8/8.
- E12 filtros del catálogo: 28/28.
- También terminaron sin error las auditorías E15, E14, E13 y E7; esos informes no exponen un total numérico uniforme.

Pruebas visuales
----------------
- Capturas revisadas en móvil (390 × 844) en tema claro y oscuro.
- No se detectó desbordamiento horizontal en la auditoría E37.
- Verificados foco visible, etiquetas de selectores, tema claro/oscuro, forced-colors y prefers-reduced-motion.

Límites
-------
Las pruebas de navegador usan Chromium y un proveedor Supabase simulado/datos controlados. No certifican la conexión real de producción, RLS real ni el aislamiento entre dos cuentas de Supabase. Antes de publicar globalmente, ejecutar tests/MANUAL-E37-WEEK-TEMPLATE-TARGET-DAY-CHECKLIST.md contra una instancia de prueba real.

Instalación limpia del parche E37
---------------------------------
Se extrajo el ZIP completo E36 en un directorio de verificación y se aplicó el ZIP incremental E37, sin copiar la carpeta de desarrollo.
- node --test tests/*.test.cjs sobre la instalación resultante: 184/184, 0 fallos.
- Auditoría E37 sobre la instalación resultante: 26/26.
- Regresión E36 sobre la instalación resultante: 21/21.
- Sintaxis JS sobre la instalación resultante: 76/76.
- Recursos locales de HTML sobre la instalación resultante: 193 comprobados, 0 ausentes.
- Recursos JavaScript/CSS existentes relacionados con Entrenamiento comparados con E36: 34/34 idénticos.
- Manifiesto SHA-256 del parche: 22/22 archivos verificados.
```

---

## E38-MANIFEST.txt

```text
# E38 — manifiesto SHA-256
# Rutas relativas a la raíz del proyecto tras extraer el ZIP.
# El propio archivo de manifiesto no se incluye en su lista de hashes.

db435737bee53fcdc91993caf7196fd535517fc66e9daafdd28c984411336278  E38-VALIDACION.txt
919e75e49df929b704bc6ed79bd95cc96ffdd6458c18cc84f719b9c5833dc799  README-ETAPA-E38.md
6f364aa7d8837407e00eee6a4a3a82e50eeee8c04641156d8530d4d4c6710b90  README-INSTALACION-E38.md
439f215912af1c0e9f1bab1e0c6bd0bf1691832e51d4516235aeaf286e696ebf  css/119-nutrition-week-template-bulk-target-e38.css
18d221f160f0a4d35ae41717dccbb2f26359cf841e79472220683fc639c4bce5  index.html
70438321ca4e9c9e0c39bfab8226f14d851f12c420ea22b8cb22d33a8038cfd7  js/63-nutrition-week-plan-editor.js
b49593aba276c8a551ac400ecf215f13f2f9384f81d05e1879ca34119cfd0381  tests/MANUAL-E38-BULK-TARGET-CHECKLIST.md
043ff9e376ae2593acd4ce4d0ecc0db877219e3245e12c9149210145f0113d19  tests/artifacts/e38/weekly-template-bulk-actions-mobile-light.png
9e422ad33589509acdd108c04e36b672a88f003cab25fe35de63ec34a895d0f1  tests/artifacts/e38/weekly-template-bulk-actions-mobile.png
da1f5bec8e1e56a8711346b9c0935c4b67515c0202a5c24fa36306119d871fbc  tests/artifacts/e38/weekly-template-bulk-target-browser-audit.json
7ba73aed4ff0651e47d433f3b59f30e2a9e1e6c618271dc58e4ca98858ff1cb7  tests/e38_week_template_bulk_target_browser_audit.py
6d97fd5b84c0a29e5059f76006528242d8d44b83310df215552b40c6c6670445  tests/nutrition-recipe-quality-e25.test.cjs
95ecc9a0058d6dcde322b4c84a6ed9330b0f6e2f9d8de83c1d8567f0f04cf172  tests/nutrition-week-copy-day-e31.test.cjs
f90ab9cc6df7c93b54082d897b9c9f341fd04c1e4a79778edbb9be77df8a2eee  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
32a93ee36ed5bf198ace169bb7fb742e9dd8e6cf1d95a93f8084bb691ca47e40  tests/nutrition-week-plan-quick-actions-e29.test.cjs
ef2bc833a6eda81fe48b4b2dd1f615d99e3c67c9879cbdee87b5e07527ea40d8  tests/nutrition-week-template-bulk-target-e38.test.cjs
cd501dd27a8afc34079b8dfb09177e72174b4cae599cb8449a8149f289a50c53  tests/nutrition-week-template-comparison-e35.test.cjs
1b60f554b8315ee25cea65158e5e7a39f492b0d2ff4a70bfb3827f43db471261  tests/nutrition-week-template-management-e34.test.cjs
f8b486d8d32e0a2f4f5809783600cec01d239cc4284d47f422177ac4fdb7bef9  tests/nutrition-week-template-merge-e33.test.cjs
f0cbd37a19c7d7a36b80a58449a0884fe4ffb145b3d51f81514b5daae6494d13  tests/nutrition-week-template-selective-apply-e36.test.cjs
d575a82bb44770cbca0154749fda48198856dd56c7b74c75fa6ea71a1adb8835  tests/nutrition-week-template-target-day-e37.test.cjs
40fb1305ae01971175dadbc0b6cad941cc79ee15edcafe4c479844641765ebba  tests/nutrition-week-templates-e32.test.cjs
```

---

## E38-VALIDACION.txt

```text
AgendaFICH — Validación E38
Fecha de validación: 2026-10-22
Base de actualización: E37

Suite automatizada:
- `node --test tests/*.test.cjs`: 185/185 pruebas aprobadas.
- `node --check` sobre los 76 archivos JavaScript: 0 errores de sintaxis.
- Recursos locales referenciados por index.html: 194 comprobados, 0 ausentes.

Auditorías de navegador confirmadas:
- E38 acciones en bloque: 33/33.
- E37 destino individual: 26/26.
- E36 selección parcial de comidas: 21/21.
- E35 comparación de plantillas: 33/33.
- E34 gestión de plantillas: 25/25.
- E33 combinación en días ocupados: 19/19.
- E32 plantillas semanales: 13/13.
- E31 copia de día: 18/18.
- E30 ajuste de porciones: 29/29.
- E29 acciones rápidas del plan semanal: 20/20.
- E28 recuperación/edición de compras: 12/12.
- E27 revisión de compras: 15/15.
- E26 flujo de compras: 9/9.
- E25 editor de recetas: 5/5.
- E24 editor seguro: 8/8.
- E23 integridad de los cálculos: 7/7.
- E20 accesibilidad del autocompletado: 7/7.
- E19 consistencia visual: 8/8.
- E18 preferencias de visualización: 8/8.
- E17 microinteracciones: 8/8.
- E16 tarjetas de comidas: 8/8.
- E12 filtros: 28/28.
- E7 registro rápido: PASS (320, 390, 768 px).
- E13, E14 y E15: sin fallos reportados en sus auditorías; E14 se comprobó en cuatro viewports, y E13/E15 cubrieron sus grupos de interfaz y tamaños documentados.

Verificaciones de alcance:
- La única fuente JavaScript existente modificada respecto de E37 es `js/63-nutrition-week-plan-editor.js`.
- Se agregó `css/119-nutrition-week-template-bulk-target-e38.css`.
- Los 76 archivos JavaScript conservan sintaxis válida.
- No se modificaron migraciones ni políticas SQL.
- Los archivos JavaScript y CSS existentes relacionados con Entrenamiento se conservan byte por byte respecto de E37.
- El ZIP incremental se validará aplicándolo sobre una extracción limpia de E37.

Alcance de las pruebas:
Las auditorías usan datos controlados y un proveedor Supabase simulado. No certifican la sincronización en la instancia real de producción, ni sustituyen pruebas manuales de permisos entre cuentas o dispositivos.

Verificación final del paquete:
La actualización se aplicó correctamente sobre una extracción limpia de E37: la suite fue 185/185, la auditoría E38 fue 33/33 y la regresión E37 fue 26/26. Los 22 hashes del manifiesto se verificaron sin errores.
```

---

## E39-MANIFEST.txt

```text
AgendaFICH E39 — SHA-256 manifest
Scope: files included in AgendaFICH_Alimentacion_E39_patch.zip, excluding this manifest.

6d8454f99814f61a32acc97fc7be02b4c2a8a18d8cf215cea2ee030db3f0d723  E39-VALIDACION.txt
ee52227be1ff7480d160e7fda90f04c10f64a0ab78985e7dcbd615e1b12be418  README-ETAPA-E39.md
c91d536ccd4c48d0bd8c6284976fdd33414ed384e9b9242275c10fb0c1fef413  README-INSTALACION-E39.md
7aa1801c7450f745268ee4c07a3e7aa2195572ab0eac34e55c2dc0fe39979060  README.md
57646d631c92992fdc149c9a8a4356493075a4c672c74595a074fc6ff13817c8  css/120-nutrition-week-template-change-review-e39.css
b3ea2f4da45c07b98380a4672f10dd979e856e0f008ac9fcb9a08f8062b42938  index.html
6b9e570f335ce9e61381cf52c4a7d3a7b4b866eec894fde957e2a8575c31ceac  js/63-nutrition-week-plan-editor.js
6f1e1d20438ef472b31ab3b3ea8d46e7ee7d8b39e2757eabb966750bb05614b0  tests/MANUAL-E39-CHANGE-REVIEW-CHECKLIST.md
e6babdca72edb9560bad06c4839b0866ad2a7268300172b994f0a59133bb89dc  tests/artifacts/e39/weekly-template-change-review-browser-audit.json
933c9170328a122fa7c29782ec1c06bbb09ae87418500b83e65c38c5c74753be  tests/artifacts/e39/weekly-template-change-review-mobile-light.png
e0f9807676871e3c1a4fa2eba25ae61d7ebde6b9830948cd7dc9e4c1e7e479b6  tests/artifacts/e39/weekly-template-change-review-mobile.png
f64c15d4dbafbd0a031d53a6d0423ae33430e78ddc28d099dd62cb8a287d252e  tests/e39_week_template_change_review_browser_audit.py
f7738f284c5cddbfe356860245c0de1e80feea7bbd166196b06b76f5a2166bb0  tests/nutrition-recipe-quality-e25.test.cjs
cc25045a6bb33ca06c1c4b3e9c9a443544218bb0041db9f949689ed45d6ec89c  tests/nutrition-week-copy-day-e31.test.cjs
9678e34e4f294eaca4a2672454a65cfee4a466b336e91f2cdf696c7648c8e886  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
6edb0130767d542e246558bee1d86a671bc1d30a2040946b0d78dd39c18d85ac  tests/nutrition-week-plan-quick-actions-e29.test.cjs
d44cb97f5c931bf829134064e5777a6b77a80f15cdd0eff547dd8918773d8a1b  tests/nutrition-week-template-bulk-target-e38.test.cjs
dee6a858eaefc48c22634e2ff5695c0bcb258b94042797c7e5417f9af3bb39d8  tests/nutrition-week-template-change-review-e39.test.cjs
5d1b1b2739a00ae27ebb02bc5039b3d5bf7efb75de6ec3104c4d8eb32ee1eb52  tests/nutrition-week-template-comparison-e35.test.cjs
038e69faa1dd4c58821bb4e22305f1755a50e3315bd19b44240942f004ff3b80  tests/nutrition-week-template-management-e34.test.cjs
715787b0ed9a214ef8ae9e9eb5f594cdebcb789073193121283a288167eed05b  tests/nutrition-week-template-merge-e33.test.cjs
224851e31d15f64c2f680e7276d797c007a4f215449a9908ef55a52e26664c10  tests/nutrition-week-template-selective-apply-e36.test.cjs
2ef514b2a888db13d095799a35c17acdc01e0a4d69a0cd05c0aa50f64cbb494e  tests/nutrition-week-template-target-day-e37.test.cjs
2c6c0073f5ad442273424de7bcedc1f6bd71a1507c85ce12e7b9d6781a9e2f89  tests/nutrition-week-templates-e32.test.cjs
```

---

## E39-VALIDACION.txt

```text
AgendaFICH E39 — Informe de validación

Pruebas automatizadas Node:
  node --test tests/*.test.cjs
  Resultado: 186/186 aprobadas.

Auditoría de navegador E39 (Chromium, datos controlados):
  tests/e39_week_template_change_review_browser_audit.py
  Resultado: 42/42 comprobaciones aprobadas.

Regresiones de plantillas:
  E38 33/33; E37 26/26; E36 21/21; E35 33/33; E34 25/25;
  E33 19/19; E32 13/13; E31 18/18.
Regresiones de editor/compras/nutrición:
  E30 29/29; E29 20/20; E28 12/12; E27 15/15; E26 9/9;
  E25 5/5; E24 8/8; E23 7/7.
Regresiones de accesibilidad/visualización:
  E20 7/7; E19 8/8; E18 8/8; E17 8/8.

Comprobaciones estáticas:
  76/76 archivos JavaScript pasan node --check.
  195 referencias de recursos locales estáticos en index.html, ninguna ausente.
  No se agrega SQL ni se cambian las migraciones existentes.
  Se comprobó que los archivos de ejecución existentes de Entrenamiento no fueron modificados.

Nota honesta: la auditoría visual histórica E16 no terminó en esta ejecución porque Chromium quedó bloqueado al iniciar esa prueba. No se cuenta como aprobada en este informe. La suite Node y las regresiones de E39 y las plantillas sí terminaron con éxito.

Limitación: las auditorías usan proveedor Supabase simulado. No certifican la instancia real de producción, RLS efectivo ni sincronización entre cuentas/dispositivos. Esa comprobación debe realizarse manualmente en el entorno del usuario.
```

---

## E40-MANIFEST.txt

```text
AgendaFICH E40 — manifiesto SHA-256 del parche
Generado desde la carpeta E40 validada. El manifiesto no incluye su propio hash.

73d55ead7cd1f82c7c12c6d4a26167a5be25c7d8065d30cd8886b24f90b60a82  E40-VALIDACION.txt
6c5eecc7b15e13fb1e4e57c90a8c7387e3ecbb52e3377df50d3b859bc0f6d77a  README-ETAPA-E40.md
831662af7f3bd53e7211455e5495b3c085c44c8eac1f9f82db6d4acd89e55652  README-INSTALACION-E40.md
203b39dd514c6901a0b3b753fe707c2e7a63317e85a7b107378dd4268de80b25  README.md
86ef1cb89a542a8e97de5ba2a50b05629baa4eee5da92fea2058795ae0ee51eb  css/121-nutrition-week-template-shopping-impact-e40.css
360285be0a0c4b75480daa9405f16bab37a195660b7d6a2f94784a7ec399c8e3  index.html
a0ef182e188e67ec9ba5aa66845c9c231fd3e518788e524d339edf2786dc2ffb  js/62-nutrition-week-planner-shopping.js
6ef3c8d8cb2a60dde6ce056243f341673386334883b3a6c239b4da143f296aac  js/63-nutrition-week-plan-editor.js
6412f2d10b48e0251ac1f0e149a4bc662c13acdfeb9b21730cfbf0d78ec79cbf  tests/MANUAL-E40-SHOPPING-IMPACT-CHECKLIST.md
88a08d6612b73619a1e5babf1d564e280a335945a17ba82cfa59463e4a00970c  tests/artifacts/e40/weekly-template-change-review-mobile-light.png
e17d5c82360c87bc84d37d95196d8f961e4aae80e48c0139429970dcf3edf3a6  tests/artifacts/e40/weekly-template-change-review-mobile.png
40d6db70e5a95c3b4390ba17b5ee7ccf4ea2b93246d94f78a03251c04618a1e9  tests/artifacts/e40/weekly-template-shopping-impact-browser-audit.json
b9c1df38757110fab68408a424a29e1da87e69747e4c640a52bd638e9b581d8d  tests/e40_week_template_shopping_impact_browser_audit.py
1586c96e25c73df5f5cff650cac78d853a68c295764450da6790f20a9822e872  tests/nutrition-recipe-quality-e25.test.cjs
4557c814b920acaee8d570860b88fa3091598e7c91e360d305e5f487a07d8b65  tests/nutrition-shopping-recovery-e28.test.cjs
7c98ddcdf2c7aa5ca2bb7995fcef03de3d0747028b533ef2e604943a8279afb6  tests/nutrition-shopping-review-e27.test.cjs
a90eb4f23ac9bd1cb7bc3065a9307b1f7f37d3801e35a63fbba779d712b28677  tests/nutrition-shopping-workflow-e26.test.cjs
23861c91bc52bc9842c8d95d9dd9f248a5a9436b1f15c9c7f703fc60b2dc8322  tests/nutrition-week-copy-day-e31.test.cjs
9abde4f964029a8ccc05ecd80f9e93a809f9a274fa1bb7b29b76dcc509915315  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
d07f2b4e2797c1f42a323d545e27808671dd66d3ae5bbe0c9dbb771e201c3f98  tests/nutrition-week-plan-quick-actions-e29.test.cjs
352353e1ba9b3f87db0677a124f2ff290d4962e9d9f0e20800c6400199c2b744  tests/nutrition-week-template-bulk-target-e38.test.cjs
8adbddeb6005ee35bc9e04e52b0ce28f8257b914236e374acd0e835d5bc2600e  tests/nutrition-week-template-change-review-e39.test.cjs
66599a4dd08bee9320b5dd0ded071e0bbcab803a3aa033adc705fe2e3aa53cd3  tests/nutrition-week-template-comparison-e35.test.cjs
e5b530f5f54ca199e71a697750770da68e1422478064df3519690a46b57c97e4  tests/nutrition-week-template-management-e34.test.cjs
db8ec6d55394cfeacfddb3d4d75340f8a4c5f8cb87ece2ab6364847f51f38f58  tests/nutrition-week-template-merge-e33.test.cjs
a9c3c01eeb0d7aeb81e04ebbf2c36bcb5bd17045356ebbdf7ecda9c247dc83d9  tests/nutrition-week-template-selective-apply-e36.test.cjs
19716b5b2a140ad21ab54c0c04a469141a4f105329b3c1fb316cc3583684706c  tests/nutrition-week-template-shopping-impact-e40.test.cjs
76a479e0c49e7dea545699883b7cc7a8e6a220f41a24fe7d267ed855867e5e8f  tests/nutrition-week-template-target-day-e37.test.cjs
847d4ceca64cabbf84ddc28de159a1f60faa79ae4db7dee1836d770c271397e8  tests/nutrition-week-templates-e32.test.cjs
```

---

## E40-VALIDACION.txt

```text
AgendaFICH — Etapa E40
Resultado de validación automatizada (datos de prueba)
======================================================

Suite Node.js completa:
  187 tests, 187 aprobados, 0 fallidos.

Auditoría de navegador específica E40:
  48 comprobaciones, 48 aprobadas, 0 fallidas.

Regresiones de navegador aprobadas en esta ejecución:
  E39 revisión consolidada de cambios: 42/42
  E38 acciones masivas de destino: 33/33
  E37 día de destino por comida: 26/26
  E36 selección de comidas: 21/21
  E35 comparación de plantillas: 33/33
  E34 gestión de plantillas: 25/25
  E33 combinación de plantillas: 19/19
  E32 plantillas semanales: 13/13
  E31 copia de día: 18/18
  E30 ajuste de porciones: 29/29
  E29 acciones rápidas de planificación: 20/20
  E28 recuperación/edición de compras: 12/12
  E27 revisión de compras: 15/15
  E26 flujo de compras: 9/9
  E23 integridad de cálculos nutricionales: 7/7
  E20 accesibilidad del autocompletado: 7/7
  E19 consistencia visual: 8/8
  E18 preferencias de vista: 8/8 (pasó al ejecutarse de forma aislada)
  E17 microinteracciones: 8/8
  E16 tarjetas de comidas: 8/8

Código y recursos:
  76/76 archivos JavaScript pasan `node --check`.
  197 referencias locales del HTML revisadas; ninguna ausente.
  No se modificó ningún archivo SQL.
  Los cambios de ejecución respecto de E39 se limitan a index.html, js/62-nutrition-week-planner-shopping.js, js/63-nutrition-week-plan-editor.js y la nueva hoja css/121-nutrition-week-template-shopping-impact-e40.css.
  No se modificaron archivos JavaScript/CSS existentes de Entrenamiento.

Advertencia de cobertura:
  La auditoría histórica E15 no finalizó en esta ejecución por timeout de Playwright al interactuar con el navegador; no se cuenta como aprobada en este informe. No corresponde al flujo E40. La E40 y las auditorías de plantillas/compras indicadas arriba sí finalizaron correctamente.

Limitaciones:
  Las pruebas usan datos controlados y un proveedor Supabase simulado. No certifican la conexión ni las políticas efectivas de la instancia real de producción. Esa comprobación debe hacerse en el entorno real antes de considerar producción validada.

Archivos nuevos de prueba:
  tests/nutrition-week-template-shopping-impact-e40.test.cjs
  tests/e40_week_template_shopping_impact_browser_audit.py
  tests/artifacts/e40/weekly-template-shopping-impact-browser-audit.json

Instalación limpia del parche:
  Se extrajo el ZIP original E39 en un directorio limpio y se aplicó únicamente AgendaFICH_Alimentacion_E40_patch.zip.
  En esa instalación: 187/187 pruebas Node aprobadas; auditoría E40 48/48 aprobada; regresión E39 42/42 aprobada.
  Los ZIP finales se verificaron con ZipFile.testzip() sin errores.
```

---

## E41-MANIFEST.txt

```text
AgendaFICH E41 — manifiesto SHA-256

Hashes de todos los archivos incluidos en el parche; rutas relativas a la raíz del proyecto.
dc23f80e91d5273bf6552e91a6759df93e8e69ddd8f2e16daa55e38e1cc679c3  E41-VALIDACION.txt
c8b0a5d0088d7577b4ea26499f176b1a2e97d7e5cf616b449308e4a3f2af6a4d  README-ETAPA-E41.md
de7247346eeeb0bb8a3adb56953750ab6cc3ea64a7c2c9169c9951813fe8f719  README-INSTALACION-E41.md
5d0cd415403b573c272631da64771336606ecc91129a3d200c0770164d8832a6  README.md
b1257e9a70875eda6169ca25e53124fc781a253a51b3611a5357cdc5ec9ca472  css/122-nutrition-week-template-shopping-handoff-e41.css
5b6112ab123b140ec3f8884e90208692771578794bf6907a70863d948a095c14  index.html
a09222cce29e43f56a371e289f7433ea7bb6502be1c356714c581494f2d547d2  js/62-nutrition-week-planner-shopping.js
2ccb62ac3ff1c5d278bbe8fcfc37a2afa3daa35ae8cf82f39370c5a361f325a7  js/63-nutrition-week-plan-editor.js
8c1be97707b17e8afa83db868ebfdc6792a3f8ffc93610fe9a5882820512e9bc  tests/MANUAL-E41-PLAN-TO-SHOPPING-HANDOFF-CHECKLIST.md
ae83653596e0ad05cb08d3c159e916a380bbd5bd5d1fc9f8cad0e4a9c531e78e  tests/artifacts/e41/plan-to-shopping-handoff-browser-audit.json
88a08d6612b73619a1e5babf1d564e280a335945a17ba82cfa59463e4a00970c  tests/artifacts/e41/weekly-template-change-review-mobile-light.png
e17d5c82360c87bc84d37d95196d8f961e4aae80e48c0139429970dcf3edf3a6  tests/artifacts/e41/weekly-template-change-review-mobile.png
8c5e0f73da79ac6ebd9408a27d916d0b84cf81171ca812b7205b28f059d37fd7  tests/e41_plan_to_shopping_handoff_browser_audit.py
a9f46dc776db04f8c764e48728b9fe8ebc5c001f014d677e843a6948ba1859ba  tests/nutrition-recipe-quality-e25.test.cjs
16d571e964d7706e9684ea8979bf342e0de21df554a284dcb8b54d38aafdade0  tests/nutrition-shopping-recovery-e28.test.cjs
b98ae910d0b2f4fbf83158e9d7d120e42498025eabfc793847a65da606385076  tests/nutrition-shopping-review-e27.test.cjs
cf3aba717ef0b5ac12441a636cf39bbcfc6535a9c63790e87757898f42f94df3  tests/nutrition-shopping-workflow-e26.test.cjs
e570041d6093fd32708efd570ca282e3a8bd3688057513f8f7ea97add9782137  tests/nutrition-week-copy-day-e31.test.cjs
12a37289639715bb7c15d7a426c27221f29e4922a661c2f03496641dbd342704  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
56ae4b7a09ad3478ad51284f685b81d53d90ac26a03b637c1774cc2723e36107  tests/nutrition-week-plan-quick-actions-e29.test.cjs
82dc0d81afec2401724363ed7b8a6dcc9632fe3630bd8e4ff43561628eac8121  tests/nutrition-week-template-bulk-target-e38.test.cjs
0e172a85a44dacd33e1fd88d6ec05071fe60d7b7da11700189479f62b70756d9  tests/nutrition-week-template-change-review-e39.test.cjs
e3cc9671671232655ac49af498b47b42f2c1514fd6529eaad8435292eb69783b  tests/nutrition-week-template-comparison-e35.test.cjs
17bea3361fc67cc0abb5c0760285afa54600d68668fa6543ad979e8816de61d9  tests/nutrition-week-template-management-e34.test.cjs
5171a968e272ff6394704afb5cfcc358037324ba73f7b070c0820dad4e63bd9b  tests/nutrition-week-template-merge-e33.test.cjs
2247fd1bc5cd7e3b72cf9c56c862c21e7ba00519d99b9bb810a3a45b12b9bfc0  tests/nutrition-week-template-selective-apply-e36.test.cjs
65d27d3c7e26155a41106ee9ad9bd5b1c9b4387692a5d367072575ad85926999  tests/nutrition-week-template-shopping-handoff-e41.test.cjs
3936f26c9284dcd63161c2e9d3391a6282f1ab14f25deff466b4a3314663e374  tests/nutrition-week-template-shopping-impact-e40.test.cjs
7f1cfff1c5c49c59ca28e4e3cf8883ea01276dd60ba5b403f6694de45f4b5f56  tests/nutrition-week-template-target-day-e37.test.cjs
64685c9fe5d53fdc5f2a1799ec0be1e6245d0f7e6101be69622f4f4564d8d324  tests/nutrition-week-templates-e32.test.cjs
```

---

## E41-VALIDACION.txt

```text
AgendaFICH E41 — informe final de validación
==========================================

Pruebas y verificaciones ejecutadas:
- Tests Node: 57/57 archivos `tests/*.test.cjs` aprobados individualmente en el proyecto final y en una instalación limpia desde el parche.
- Auditoría Chromium E41: 52/52 comprobaciones aprobadas.
- Auditoría de impacto de compras E40: 48/48 comprobaciones aprobadas.
- Regresiones de navegador de las etapas cercanas, ejecutadas por separado: E39 42/42; E38 33/33; E37 26/26; E36 21/21; E35 33/33; E34 25/25; E33 19/19; E32 13/13; E31 18/18. E30 y E29 también finalizaron sin fallos en ejecuciones aisladas.
- Regresiones anteriores relacionadas con compras, recetas, accesibilidad y presentación móvil completadas sin fallos; las verificaciones con cifras disponibles están en `README-ETAPA-E41.md`.
- Sintaxis JavaScript: 76/76 archivos.
- Referencias locales de `index.html`: 197 comprobadas, 0 faltantes.
- Instalación limpia: se extrajo el ZIP completo E40 y se aplicó únicamente el ZIP incremental E41; luego pasaron otra vez los 57 archivos de pruebas, E41 (52/52), E40 (48/48), la sintaxis JS y la auditoría de recursos HTML.
- Integridad: los ZIP completos y el parche pasan `unzip -t`; los hashes SHA-256 del manifiesto se calcularon a partir de los archivos del parche.
- Alcance: no hay cambios en archivos SQL y ningún archivo JS/CSS existente de Entrenamiento se modificó.

Límites de validación:
- Las auditorías de sincronización utilizan Supabase simulado. No certifican la instancia real de producción, sus políticas RLS efectivas ni el aislamiento entre cuentas.
- Aplicar una plantilla guarda el plan pero no sincroniza compras automáticamente. Abrir compras tampoco escribe datos: la lista mantiene su vista previa y confirmación independiente.
```

---

## E42-MANIFEST.txt

```text
AgendaFICH E42 — SHA-256 manifest
Paths are relative to the patch root. E42-MANIFEST.txt is excluded from its own hash list.

0fcd24730538de2177c6e5e550ca0d810044829afa0fc1fb79a41394438b7d76  E42-VALIDACION.txt
35685baa597f9a0f662ab1d6dd322794aba315b5402e5896571246a19525c34e  README-ETAPA-E42.md
bcca5381a3ecf99911c004f31af616db4d5afde6550f8538787fc8e3f45bfd6b  README-INSTALACION-E42.md
7bcbf3eccea376be86b7b752c63cdb5c43ee65870417bf644d5b252f00321bbe  README.md
405d3750cad42bfc63ae69cc565640a99c5722ff29843c83954c3ebd70a9d50e  css/123-nutrition-week-template-post-apply-impact-e42.css
51442b88abb12a2109f6f08a3b46a71f6261c8156e791e25af8c73b269922d7c  index.html
a6f3da418caf846667197456850b3cfc371ac04c17f005e1ef86ff0aec9fd0ba  js/63-nutrition-week-plan-editor.js
8ac2f682beb58461e1b505b3c7c3b9d87cb4b4d1b9897273bfa449d788036e34  tests/MANUAL-E42-POST-APPLY-SHOPPING-IMPACT-CHECKLIST.md
384db5394f0f9514800b0c5f87137275368a43016ad6851b9d7c0634fbda8683  tests/artifacts/e42/post-apply-shopping-impact-browser-audit.json
3215afe40a0cb66086f78d1aa1e28af6442aca31730a3703ef4efd7bd2202f4b  tests/artifacts/e42/post-apply-shopping-impact-mobile-light.png
88a08d6612b73619a1e5babf1d564e280a335945a17ba82cfa59463e4a00970c  tests/artifacts/e42/weekly-template-change-review-mobile-light.png
e17d5c82360c87bc84d37d95196d8f961e4aae80e48c0139429970dcf3edf3a6  tests/artifacts/e42/weekly-template-change-review-mobile.png
902fdfb61b44d43066578443daba2608ca297542ff88206f57d3cbfab45c6ef9  tests/e42_post_apply_shopping_impact_browser_audit.py
bfe2b29fa2225745c3fb24acf43deac1de6fb95cffe94fbfa4f72ba1c5355931  tests/nutrition-recipe-quality-e25.test.cjs
069bcd70a1bff731631a8223083377430debc6e6271e51b73bee5265e95f8851  tests/nutrition-week-copy-day-e31.test.cjs
7bf8443ce94c9089062bdbd5959e0e4bd9432533e1d543803ae494e24d310e81  tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
d8836e1ffd06e565ab6e0f593e3088e500c5867b093e256f33d3ac0e723defc0  tests/nutrition-week-plan-quick-actions-e29.test.cjs
53f78ec7649acf12a13026250430fab1ce9514021a57b8c7c932a33d0d8796ab  tests/nutrition-week-template-bulk-target-e38.test.cjs
73db33e41cecd8017e9f1e41068d190f3cb193d22342c759deab5e4976f10b47  tests/nutrition-week-template-change-review-e39.test.cjs
7cbe3ec3bb3fd4617ec72bcd721f305dae24b6e25e1c3bf5789187363e7f2830  tests/nutrition-week-template-comparison-e35.test.cjs
e023d8d4bef52e981b9dba3728e519a8502e75794df418646d984b5f63f98cc8  tests/nutrition-week-template-management-e34.test.cjs
5f3985bc63daadf4fccc75e908f7424f7c05d99e8d3d8fa2791d93268637d071  tests/nutrition-week-template-merge-e33.test.cjs
dfe0ab5106a90ca77bb6dcf610249446fecde78534f53d158c794cdecd2247bd  tests/nutrition-week-template-post-apply-impact-e42.test.cjs
5975cd6f45bd2bbeb2c319e3321373125802544a7248453d5323abacf8df3a03  tests/nutrition-week-template-selective-apply-e36.test.cjs
e83a87b1ad3a5989403fceb4aced409db5b9eee622649a1d63b395501a0443ae  tests/nutrition-week-template-shopping-handoff-e41.test.cjs
cd8c0e4f1271f6238b3cfa23d1fc45312c5d315c657230659973915b16218eb7  tests/nutrition-week-template-shopping-impact-e40.test.cjs
08a01608ae3301bb5452b0cf98b2121fe680e7b9609a99eecab7079fd62b4c30  tests/nutrition-week-template-target-day-e37.test.cjs
f602801f063199f7c621310d935c07ef7db9e9a59672196e7f28f553402f0a37  tests/nutrition-week-templates-e32.test.cjs
```

---

## E42-VALIDACION.txt

```text
AgendaFICH E42 — Informe final de validación
===========================================
Base: E41 extraída desde `AgendaFICH_Alimentacion_E41_completo.zip`.

Cambio de ejecución:
- `index.html`: carga CSS E42 y aumenta el cache-busting del editor semanal a v=e42.
- `js/63-nutrition-week-plan-editor.js`: agrega el desglose detallado del impacto estimado en compras al panel posterior a aplicar una plantilla.
- `css/123-nutrition-week-template-post-apply-impact-e42.css`: nueva hoja de estilos aislada para el recibo de impacto.
- No hay cambios SQL. No se modifican archivos de ejecución de Entrenamiento.

Pruebas confirmadas sobre el proyecto E42:
- Node: 58/58 archivos `tests/*.test.cjs` aprobados individualmente.
- Contrato E42: 16/16 comprobaciones.
- Auditoría de navegador E42: 61/61.
- Auditoría E41 (handoff separado): 52/52.
- Auditoría E40 (impacto previo de compras): 48/48.
- Auditoría E39 (revisión consolidada): 42/42.
- Auditoría E38 (acciones en bloque): 33/33.
- Auditoría E37 (destino por comida): 26/26.
- Auditoría E36 (selección parcial): 21/21.
- Auditoría E35 (comparación de plantillas): 33/33.
- Auditoría E34 (gestión de plantillas): 25/25.
- Auditoría E33 (combinación segura): 19/19.
- Auditoría E32 (plantillas base): 13/13.
- Auditoría E31 (copiar día): 18/18.
- Auditoría E30 (porciones): 29/29.
- Auditoría E29 (acciones rápidas): 20/20.
- Auditoría E28 (compras/recuperación): 12/12.
- Auditoría E20 (accesibilidad del autocompletado): 7/7.
- Auditoría E19 (consistencia visual): 8/8.
- Auditoría E18 (preferencias visuales): 8/8.
- Sintaxis JavaScript: 76/76 archivos.
- Referencias locales del HTML: 197 comprobadas, 0 ausentes.

Instalación limpia del parche:
- Se extrajo E41 desde el ZIP completo, se aplicó únicamente el parche E42 y se volvieron a ejecutar los 58 tests Node (58/58), 76 chequeos de sintaxis JS y la auditoría E42 (61/61) y E41 (52/52).
- Referencias locales del HTML en la instalación limpia: 197, 0 ausentes.
- ZIP incremental y ZIP completo pasan la prueba de integridad ZIP.
- El manifiesto SHA-256 se generó desde los archivos incluidos en el parche; se excluye el propio manifiesto de su lista de hashes.

Alcance verificado:
- Comparación E41 vs E42: de los 75 archivos JS existentes no autorizados para cambio, 0 diferencias; de los 122 CSS existentes, 0 diferencias.
- 34 archivos SQL comparados, 0 diferencias.

Limitaciones:
- Las pruebas de navegador usan fixtures controlados y un proveedor Supabase simulado; no certifican el entorno real de producción.
- Antes de publicar en producción, comprobar persistencia, permisos e aislamiento entre cuentas con tu instancia real de Supabase.
```

---

## E43-VALIDACION.txt

```text
AgendaFICH E43 — Informe de validación
======================================
Base: E42
Alcance de ejecución: editor semanal de Alimentación y nuevo CSS del informe exportable.

Pruebas automatizadas
---------------------
Comando: node --test tests/*.test.cjs
Resultado: 190/190 pruebas aprobadas, 59 suites/archivos de prueba, 0 fallos.

Auditorías de navegador (Chromium)
----------------------------------
E43 — Copia y descarga del informe: 68/68 aprobadas.
E42 — Recibo de impacto posterior: 61/61 aprobadas.
E41 — Enlace guiado hacia compras: 52/52 aprobadas.
E40 — Estimación de impacto antes de aplicar plantilla: 48/48 aprobadas.
E39 — Revisión consolidada: 42/42 aprobadas.
E38 — Acciones masivas de destino: 33/33 aprobadas.
E37 — Destinos individuales: 26/26 aprobadas.

Comprobaciones estáticas
------------------------
Sintaxis JavaScript: 76/76 archivos válidos.
Referencias locales de index.html: 200 verificadas, ninguna ausente.
Archivos SQL: sin modificaciones respecto de E42.
Archivos existentes de Entrenamiento: sin modificaciones respecto de E42.

Instalación limpia
------------------
Se extrajo el proyecto completo E42, se aplicaron solo los archivos del parche E43 y se repitieron las pruebas automatizadas y las auditorías E43, E42, E41 y E40. Las verificaciones volvieron a aprobar.

Alcance y limitaciones
---------------------
Las pruebas usan datos controlados y un proveedor Supabase simulado. No certifican la sincronización contra la instancia real de producción, las políticas efectivas ni el aislamiento entre cuentas reales. Se recomienda ejecutar la lista MANUAL-E43-SHOPPING-REPORT-CHECKLIST.md en una rama de prueba.

El CSV/texto exportado es un informe de impacto estimado capturado antes de guardar el plan. No es la lista oficial sincronizada y exportarlo/copiarlo no escribe en Supabase.
```

---

## E44-MANIFEST.sha256

```text
5a2c0a3514e4f71d79debdf5bcb8d6e7997fad87721a5a330cc09f193dc1d08d  index.html
13098ca16bb0ba6e0ab16abd9185e5149470a6b942ed9731df6b46357a3c48ce  css/125-nutrition-responsive-accessibility-e44.css
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
119cceba59b180a83305415616bfcda2f9fec80fc8408f19f63e1589ae810e4c  README.md
85ef4d7ecfa1d186b6bae1ef5861f9668d3a3e8b2492d20c444b559f9f5fccdf  README-ETAPA-E44.md
b020be9f4cbf1de235a3208784ef7662f2465750ebe11840792890af7839c431  README-INSTALACION-E44.md
ab065d8b12f7b4cea8e279cff8a32f186244778a42e9f887cd957257cd594999  E44-VALIDACION.txt
93581e8df6cf5a3eb2953ad02ba07ea743592e2f664472c831232e66744dcaa6  tests/nutrition-final-finish-e44.test.cjs
d502c1204728fd39f30cc78bdb9c8b5196c0fd37a4d3d8decb396aedfc62388e  tests/e44_nutrition_final_browser_audit.py
eb2751f80d4dc7e6ecb8825708f11b4c794364167b3570262be5eb004cccfb23  tests/MANUAL-E44-ALIMENTACION-CHECKLIST.md
```

---

## E44-VALIDACION.txt

```text
AgendaFICH E44 — Resultado de validación
Fecha: 2026-10-22

Cambios principales:
- Corregida la etiqueta HTML de la hoja CSS E40, separando de forma válida los enlaces E40 y E41.
- Añadida una capa responsiva limitada a Alimentación para evitar que el ancho fijo de la barra de progreso interfiera con móvil y tablet.
- Añadido un módulo accesible que asigna role=progressbar, nombre accesible y valor actual a Planificado/Consumido; observa cambios de estilo sin escribir datos.

Pruebas:
- `node --test tests/*.test.cjs`: 195/195 aprobadas.
- `python tests/e44_nutrition_final_browser_audit.py`: 12/12 aprobadas en anchos de 320, 360, 390, 768, 1024 y 1440 píxeles.
- `python tests/e43_post_apply_shopping_export_browser_audit.py`: 68/68 aprobadas.
- `python tests/e20_autocomplete_accessibility_browser_audit.py`: 7/7 aprobadas.
- `python tests/e16_meal_cards_browser_audit.py`: 8/8 aprobadas.
- Sintaxis JavaScript: 77/77 archivos correctos.
- Referencias locales CSS/JS en `index.html`: 200 de 200 recursos encontrados.

Alcance:
- No se modificaron archivos de ejecución existentes de Entrenamiento, Agenda ni Calendario.
- No se añadieron migraciones SQL ni escrituras de datos nuevas.
- Las pruebas de navegador utilizan fixtures/datos controlados. No certifican el estado de Supabase real, las políticas RLS efectivas ni la persistencia entre dispositivos. Esas comprobaciones siguen siendo necesarias en el proyecto conectado del usuario.
```

---

## E45-MANIFEST.sha256

```text
c136860d897c5183842991072bc85638c6daff9a547e0e862cae6d243683fa78  README.md
f58447aec6c702ab6b2c7e98fdf80a37fd51d9bf8c0d1539c3f501777ad67633  index.html
8c4c6e37da0f2d029a9d83f894a7254332526864475f3dfea7aaf38af0c08537  css/126-nutrition-meal-shortcuts-e45.css
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
98754f9a3ce1b8ae35395287d5508d6b701c573d4356a18b196d0e4b4486a5de  README-ETAPA-E45.md
aa77341a44da7e1870928b3c677273c1aa322b47824350f8494ce67aa28deb20  README-INSTALACION-E45.md
338c7c44c8ee649d9e9e82f63bf73e3b547bdf8c56bb0a6853ced6a8e3818b62  E45-VALIDACION.txt
6d507bb2ad395c6f75761f3099e1e13fcc036e1f351a68eb0b3a31930ff7a2be  tests/nutrition-meal-shortcuts-e45.test.cjs
4ab72262383c3cf437ea8c269b33d86c1c124afb768ae4a39aaecad91d957bde  tests/e45_meal_shortcuts_browser_audit.py
599a508ffdb5b46f7d34c561c696cc206f0511a3b9710fef78cccc58ef2bcc65  tests/MANUAL-E45-MEAL-SHORTCUTS-CHECKLIST.md
```

---

## E45-POSTCHECK-CSV-ANALISIS.txt

```text
Análisis del resultado CSV de sql/32-nutrition-meal-shortcuts-postcheck-e45.sql

Archivo recibido: Supabase Snippet Untitled query.csv
Columnas incluidas: indexname, indexdef

El archivo contiene estas tres filas:
1. nutrition_meal_shortcuts_owner_name_uniq — índice UNIQUE por (user_id, lower(name)).
2. nutrition_meal_shortcuts_owner_updated_idx — índice por (user_id, updated_at DESC).
3. nutrition_meal_shortcuts_pkey — clave primaria por id.

Conclusión respaldada por el CSV:
- La tabla nutrition_meal_shortcuts existe y PostgreSQL informa los tres índices esperados.
- El índice UNIQUE evita que una misma cuenta guarde dos nombres iguales ignorando mayúsculas/minúsculas.
- El índice por usuario y fecha apoya la lectura ordenada de los accesos recientes.

Lo que este CSV NO demuestra:
- No incluye el resultado de rls_enabled.
- No incluye las políticas SELECT, INSERT y DELETE.
- No incluye los privilegios efectivos de anon, authenticated o PUBLIC.
- No muestra las columnas porque es únicamente la salida del SELECT sobre pg_indexes.

Por eso no se debe considerar completada la verificación de seguridad de producción solo con este archivo. Para terminar el poscheck, ejecutá por separado los SELECT de table_name/RLS, policies y grants de sql/32-nutrition-meal-shortcuts-postcheck-e45.sql y exportá sus resultados. Es una consulta de solo lectura; no es necesario volver a ejecutar la migración SQL31 para obtener esas salidas.
```

---

## E45-VALIDACION.txt

```text
AgendaFICH — Informe de validación E45
Fecha: 2026-10-22
Base: AgendaFICH E44, suministrada por el usuario.
Alcance: sección Alimentación. No se editaron archivos de ejecución de Entrenamiento.

IMPLEMENTACIÓN
- Acceso “Comidas habituales” desde el constructor de comidas.
- Guardado de snapshots privados por cuenta en la nueva tabla Supabase nutrition_meal_shortcuts.
- Reutilización de combinaciones con multiplicador de cantidades entre 0,1× y 10×.
- Las combinaciones se agregan al borrador actual; no se guarda una comida automáticamente y los alimentos reutilizados quedan sin marcar como consumidos.
- Validación de nombre, cantidades, unidades, número de ingredientes y tamaño del snapshot.
- Confirmación previa al borrado y verificación de respuesta del servidor.
- Validación de sesión y de cambio de cuenta; no usa localStorage para guardar la biblioteca.
- Los nutrientes desconocidos se mantienen como desconocidos, incluyendo casos en los que una instantánea anterior trae ceros internos junto con una lista de nutrientes faltantes.
- Diálogo accesible y adaptativo; estados de error y carga visibles, navegación por teclado, Escape y retorno de foco.

PRUEBAS EJECUTADAS
- Suite Node completa: 202/202 pruebas aprobadas.
- Auditoría de navegador E45: 20/20 comprobaciones aprobadas.
- Auditoría de navegador E44: 12/12 comprobaciones aprobadas.
- Auditoría de navegador E43: 68/68 comprobaciones aprobadas.
- Auditoría de accesibilidad del autocompletado E20: 7/7 comprobaciones aprobadas.
- Auditoría de tarjetas de comidas E16: 8/8 comprobaciones aprobadas.
- Sintaxis JavaScript: 78/78 archivos aprobados por `node --check`.
- Sintaxis Python de la nueva auditoría: aprobada.
- Se verificó que todas las referencias CSS/JS locales declaradas en index.html existan.
- Las pruebas de navegador cubren anchuras 320, 360, 390, 768, 1024 y 1440 px, aislamiento de dos cuentas simuladas, multiplicadores, cantidades, eliminación confirmada y datos nutricionales faltantes.

ARCHIVOS DE E45
- index.html (carga CSS y JS nuevos después de E44).
- css/126-nutrition-meal-shortcuts-e45.css
- js/77-nutrition-meal-shortcuts-e45.js
- sql/31-nutrition-meal-shortcuts-e45.sql
- sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
- README-ETAPA-E45.md
- README-INSTALACION-E45.md
- tests/nutrition-meal-shortcuts-e45.test.cjs
- tests/e45_meal_shortcuts_browser_audit.py
- tests/MANUAL-E45-MEAL-SHORTCUTS-CHECKLIST.md

PENDIENTE DE VALIDACIÓN REAL
Las pruebas automatizadas emplean un proveedor Supabase simulado. No se conectó ni se ejecutó la migración contra el proyecto de producción del usuario. Antes de publicar E45:
1. Ejecutar sql/31-nutrition-meal-shortcuts-e45.sql en el SQL Editor del proyecto Supabase real.
2. Ejecutar sql/32-nutrition-meal-shortcuts-postcheck-e45.sql y verificar RLS habilitado, políticas SELECT/INSERT/DELETE limitadas a auth.uid() = user_id y ausencia de privilegios anon/PUBLIC.
3. Probar guardado, reutilización y borrado con dos cuentas de prueba y probar la persistencia desde un segundo dispositivo de la misma cuenta.
4. Revisar Alimentación en móvil y hacer una comprobación básica de regresión en Entrenamiento, Agenda y Calendario.

El paso de pruebas automatizadas no sustituye estas verificaciones en producción. No se debe afirmar que la persistencia entre dispositivos o las políticas RLS reales quedaron certificadas hasta concluirlas.
```

---

## E46-MANIFEST.sha256

```text
f44678e56133d24577f8754834d72722139a045b6a833177f4ea1c29eaec7a8d  README.md
a3f01d02a1b9b65b4aa972f646714a07a8aaeca26006d977d0445ae0b68c7e52  index.html
650d90b7a30260e57788f0fcd4ca43da45feb7d9cf193cad2a93a706ba829494  E46-VALIDACION.txt
52efd9d22913d20c8b8dd0d638facfae2f673106ca48ac1fad0311aab8e50b3d  E45-POSTCHECK-CSV-ANALISIS.txt
1c23ab5d0f8646556d66ebcc21a98a0ea33b6b562730e3ab75c3e9e490953f24  README-ETAPA-E46.md
8140fba90fcab6ab95ebf3430c7d1a85cd8e7f88357f366943d3d67d8bc78f78  README-INSTALACION-E46.md
8e53490f42f150ee1a93f585af9743e00b741ed82d4282e6ca56721f496979a9  css/127-nutrition-pantry-recipe-assistant-e46.css
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
e463f3cbc13f460f52c6c2e6b4dbfc856b363e89afcca4a0c0f91022d67bcba8  tests/nutrition-pantry-recipe-assistant-e46.test.cjs
ab9c7d2d0855f6c7a2f4ae424b58fa31129b20bffbfcd92da961decc8e9ceb7d  tests/e46_pantry_recipe_browser_audit.py
8d3c844104b6d5788a5cf9f87ee9e949d7c7ac6cc53167a95b1298e0976d1a95  tests/MANUAL-E46-RECIPE-PANTRY-CHECKLIST.md
199d0a7b755ee82e8a4de45e9a25090b1b4ccdd82a40b1f459a40313d304c5ec  tests/artifacts/e46-recipe-pantry-mobile.png
```

---

## E46-VALIDACION.txt

```text
AgendaFICH — Informe de validación E46
Fecha: 2026-10-22
Base de trabajo: proyecto E45 suministrado en esta conversación.
Alcance: sección Alimentación. Se agregó un asistente de disponibilidad de recetas usando la despensa existente.

CAMBIO FUNCIONAL
- Agrega «Comprobar con mi despensa» al modal Mis recetas.
- Presenta estados separados: disponible con existencias compatibles, faltantes y datos por revisar.
- Expone un filtro de disponibilidad y mantiene los filtros habituales de recetas.
- Compara nombres normalizados de forma conservadora, unidades compatibles, marca (cuando se especifica), preparación y vigencia del lote.
- Convierte cantidades compatibles entre g/kg y ml/l; agrega ingredientes repetidos antes de comparar.
- Evita contar el mismo stock dos veces entre requisitos con marca y sin marca.
- No declara disponibilidad si hay cantidades/unidades desconocidas, ni considera existencias archivadas o vencidas.
- Verifica que la cuenta no haya cambiado entre las consultas; si cambia, elimina etiquetas y contadores obsoletos.
- Solo lee a través de los módulos existentes. No genera movimientos, no descuenta stock, no toca compras ni cambia recetas/comidas.
- Sin migración SQL nueva.

ARCHIVOS NUEVOS/MODIFICADOS DE E46
- index.html (referencias a CSS y JS nuevos)
- css/127-nutrition-pantry-recipe-assistant-e46.css
- js/78-nutrition-pantry-recipe-assistant-e46.js
- README-ETAPA-E46.md
- README-INSTALACION-E46.md
- E45-POSTCHECK-CSV-ANALISIS.txt
- tests/nutrition-pantry-recipe-assistant-e46.test.cjs
- tests/e46_pantry_recipe_browser_audit.py
- tests/MANUAL-E46-RECIPE-PANTRY-CHECKLIST.md
- tests/artifacts/e46-recipe-pantry-mobile.png

VALIDACIONES EJECUTADAS
- Suite completa de pruebas Node: 208/208 aprobadas.
- Sintaxis JavaScript: 79/79 archivos aprobados por node --check.
- Auditoría de navegador E46: 17/17 aprobadas en anchos 320, 360, 390, 768, 1024 y 1440 px.
- Auditoría E45 (biblioteca de comidas habituales): 20/20 aprobadas.
- Auditoría E44 (responsividad/accesibilidad): 12/12 aprobadas.
- Auditoría E43 (impacto/exportación de compras tras plantillas): 68/68 aprobadas.
- Auditoría E42 (impacto de compras después de aplicar plantillas): 61/61 aprobadas.
- Auditoría E41 (paso del plan semanal a compras): 52/52 aprobadas.
- Auditoría E25 (editor de recetas y conservación del borrador): 5/5 aprobadas.
- Auditoría E20 (autocompletado y accesibilidad): 7/7 aprobadas.
- Auditoría E16 (tarjetas de comidas): 8/8 aprobadas.
- La auditoría específica de E46 comprueba cálculo de faltantes, conversión de unidades, datos desconocidos, filtros, cambio de cuenta, ausencia de escrituras y desbordamiento horizontal.
- Los ZIP generados se revisan tras su creación para verificar integridad y contenido.

ALCANCE Y LIMITACIONES
- La nueva función necesita que las migraciones de recetas y despensa ya estén instaladas, incluida la base de despensa `sql/23-nutrition-pantry.sql`.
- No se conectó a la instancia real de Supabase; los proveedores de las pruebas son simulados. No se afirma que las políticas RLS o la sincronización real estén certificadas.
- El CSV de SQL32 que envió el usuario contiene únicamente la salida del SELECT de `pg_indexes`: confirma la clave primaria, el índice único (usuario/nombre) y el índice por usuario/fecha. No contiene las salidas de RLS, policies ni grants; se documenta en `E45-POSTCHECK-CSV-ANALISIS.txt`.
- Una ejecución masiva de auditorías visuales antiguas excedió el límite de tiempo en E13; por eso se ejecutaron por separado las auditorías de regresión relevantes enumeradas arriba. No se declara que todas las auditorías de navegador históricas hayan terminado en una única pasada.
- No se modificaron archivos de ejecución específicos de Entrenamiento, Agenda ni Calendario.
```

---

## E47-MANIFEST.sha256

```text
19aedbedc50b38c643c52e68e8405cb5b980ef04074df445338e23b36a3bbaff  README.md
4159a1ab3ddf936b3463a14cb5d551108ae4a3bf8d3c9855a63bae6175b3ed70  README-ETAPA-E47.md
1177755c2a9edb206b658800370c596a8246b1fbc997450a096c85c5f3a928ae  README-INSTALACION-E47.md
70c89667f35ca7ee14ce08946729013cb1bbd769acd82aaa9f3d78678e1196ca  E47-VALIDACION.txt
0f9a445023dc4cf322af4fa4edc0a86d1b32199dce12db8f570e751dc4b5b204  index.html
4398e4bde2fc754701cd268892e65df6d4c9136e90da37d6fa90fe6427ea8b75  css/128-nutrition-expiry-recipe-helper-e47.css
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
0ec9717efb3a7254e48e5a4c3ca1c70a8109e58b1ba94ca0cebf97fae35ae34b  tests/nutrition-expiry-recipe-helper-e47.test.cjs
5c9c0fc98de65cca099e6f3f661b1625754c4e5e0be056577e13e9f07e3ae121  tests/e47_expiry_recipe_browser_audit.py
6e8998a44295ebea43f2155f27ca4d6d187d596ad5160a3cbdb45604cefbedc2  tests/artifacts/e47-expiry-recipes-mobile.png
```

---

## E47-VALIDACION.txt

```text
AgendaFICH — Informe de validación E47
Fecha: 2026-10-22
Base de trabajo: E46 del proyecto suministrado en esta conversación.
Alcance: Alimentación; se agrega una ayuda de solo lectura para priorizar recetas que utilizan ingredientes con vencimiento próximo.

CAMBIO
- Panel «Aprovechar ingredientes por vencer» dentro del asistente de despensa E46.
- Horizonte configurable: hoy y próximos 3, 7 o 14 días.
- Incluye una lista consolidada plegable de lotes próximos a vencer, ordenada por fecha, con marca/preparación cuando están disponibles y cantidades dudosas señaladas para revisión.
- Muestra ingredientes compatibles, cantidad del lote que podría aprovecharse y fecha de vencimiento registrada.
- Filtro por recetas con coincidencias, compatible con el filtro de disponibilidad de E46.
- Excluye lotes archivados, vencidos o con fechas ISO inválidas; cantidades/unidades no utilizables y preparaciones incompatibles no se consideran coincidencias de receta. Si su vencimiento está dentro del plazo, la lista consolidada los muestra para revisión.
- No presenta cantidades desconocidas como coincidencias y asigna cada cantidad de lote una sola vez dentro de una receta.
- Protección contra resultados obsoletos al cambiar la cuenta; al fallar la consulta se limpian resultados, resumen y filtro.
- El plazo y el filtro se bloquean temporalmente durante la consulta para impedir resultados de horizontes mezclados.
- No escribe en Supabase, no modifica recetas/comidas, inventario, movimientos ni lista de compras. No requiere SQL nuevo.
- No se modificaron módulos de ejecución específicos de Entrenamiento, Agenda ni Calendario.

VALIDACIONES EJECUTADAS
- Suite Node completa: 216/216 pruebas aprobadas.
- Pruebas nuevas de E47: 8/8 aprobadas.
- Auditoría de navegador E47: 20/20 comprobaciones aprobadas.
- Sintaxis JavaScript: 80/80 archivos aprobados con node --check.
- Auditoría de E46 (recetas/despensa): 17/17 aprobadas.
- Auditoría de E45 (comidas habituales): 20/20 aprobadas.
- Auditoría de E44 (responsividad y accesibilidad): 12/12 aprobadas.
- Auditoría E43 (informe/exportación de impacto de compras): 68/68 aprobadas.
- Auditoría E42 (impacto posterior a aplicar plantilla): 61/61 aprobadas.
- Auditoría E41 (paso del plan semanal a compras): 52/52 aprobadas.
- Auditoría E16 (tarjetas de comidas): 8/8 aprobadas.
- Se comprobó E47 en anchos de 320, 360, 390, 768, 1024 y 1440 px sin desbordamiento horizontal en el navegador de prueba.
- Las auditorías de navegador se ejecutaron individualmente; la auditoría independiente de E20 no terminó en esta pasada por un timeout del entorno, por lo que no se cuenta como resultado E47. Las pruebas Node del conjunto sí están incluidas en el total.

LIMITACIONES
- El navegador y las pruebas utilizan proveedores de datos simulados. No se conectó a la instancia real de Supabase; no se certifican RLS, sincronización real entre dispositivos ni permisos efectivos de producción.
- Las fechas registradas pueden estar incorrectas y no certifican seguridad alimentaria. La función es orientativa; no reemplaza la inspección ni las indicaciones de conservación.
- E47 depende de las funciones de recetas y despensa ya disponibles en E46; no requiere una migración SQL nueva.
```

---

## E48-MANIFEST.sha256

```text
1894c9539be604997da22bd7664b38228523258c5cf9922925c8b00072b9c49f  index.html
1ff7022c45b3753d9ed8406d2d084b389acf5d9e6b39242543624961e5215211  README.md
737177f5669fc1ae8974142c0ed15906df4fdf8a81c945e6d5bd79d88984807e  css/129-nutrition-kitchen-planner-e48.css
8e686f9c426820359abbe2dbefba9ee617e4866e04deb5f5128cd9f4db5cbcf4  js/80-nutrition-kitchen-planner-e48.js
ee07c49f94f3e5766a5d643b2696fe31d4010b4fab5918e91c8ac1857c077ef2  README-ETAPA-E48.md
a279ee8000e540c54ef12b5159efec064c258657b2ab515f65444fec54c6ba09  README-INSTALACION-E48.md
1357edf0c7e8e6167daa79b2b469cc6573df6206a761902d353e24d701de6e78  E48-VALIDACION.txt
51bd47146b485504f4f8329c2ddf5e21fdeb81c0cf3548286578467f28127d8e  tests/nutrition-kitchen-planner-e48.test.cjs
0f8e274a9647973642f6c7edff868af442102106020e4ea174693711280b8858  tests/e48_kitchen_planner_browser_audit.py
af60430b18b505db15162b03306f356b3ed89c5ce51327b60e1c5957f31c2392  tests/artifacts/e48-kitchen-planner-mobile.png
```

---

## E48-VALIDACION.txt

```text
AgendaFICH — Informe de validación E48
Fecha: 2026-10-22
Base de trabajo: E47 del proyecto proporcionado en esta conversación.
Alcance: Alimentación; planificador de varias recetas con faltantes de despensa consolidados.

CAMBIO
- Añade el panel plegable «Plan de cocina · faltantes consolidados» bajo el asistente de disponibilidad de recetas.
- Permite buscar y seleccionar múltiples recetas y muestra un contador de selección.
- Calcula contra recetas y existencias consultadas de nuevo para reducir el riesgo de resultados obsoletos.
- Consolida faltantes por nombre normalizado, marca, preparación y dimensión/unidad compatible.
- Distribuye el stock una sola vez entre las recetas incluidas; las necesidades con marca explícita se procesan antes que las genéricas.
- Reutiliza conversión de unidades y requisitos de ingredientes de E46 (kg/g, l/ml y dimensiones compatibles).
- Excluye existencias archivadas, vencidas, con fechas inválidas, cantidad no positiva o unidades no convertibles.
- Separa datos nutricionales incompletos o ingredientes que no pueden compararse de los faltantes calculados.
- Permite copiar texto y descargar CSV, incluyendo la receta o recetas que necesitan cada ingrediente.
- La selección y el resultado son transitorios en memoria; el inventario no se reserva ni modifica.
- Incluye una protección para descartar resultados si cambia la cuenta durante la consulta.
- No requiere migración SQL y no se modificaron los módulos de ejecución específicos de Entrenamiento, Agenda ni Calendario.

VALIDACIONES EJECUTADAS
- Suite Node completa: 224/224 pruebas aprobadas.
- Nuevas pruebas unitarias E48: 8/8 aprobadas.
- Auditoría de navegador E48: 18/18 comprobaciones aprobadas.
- Sintaxis de JavaScript: 81/81 archivos aprobados con node --check.
- Regresión de navegador E47: 20/20 aprobadas.
- Regresión de navegador E46: 17/17 aprobadas.
- Regresión de navegador E45: 20/20 aprobadas.
- Regresión de navegador E44: 12/12 aprobadas.
- E48 comprobado en 320, 360, 390, 768, 1024 y 1440 px sin desbordamiento horizontal en el navegador simulado.
- Se verificó la descarga de CSV, la selección de recetas, la asignación de stock compartido y el descarte de resultados tras cambio de cuenta.

LIMITACIONES
- Las pruebas usan proveedores de recetas/despensa simulados; no se conectó a la instancia real de Supabase y no se certifican sus políticas RLS ni el aislamiento de producción.
- El faltante calculado es una estimación con los datos disponibles. Hay que revisar cantidades/unidades y compra real; E48 no modifica la lista oficial de compras.
- No se hizo una auditoría exhaustiva de todas las interfaces físicas ni una verificación de producción de cada función del proyecto.
```

---

## E49-MANIFEST.sha256

```text
084a44218f5be8e6507945d28d190d0305e091b389c21a76cc51a5da7e7687d2  README.md
66c43197a7e45dce74c87a94998213a4e43189300727e03349c7192d1b4e1cea  README-ETAPA-E49.md
1a08176a09c9a31f1fd4c7bb1397f35ebd73d58267ce671a8ae5003d3a39c156  README-INSTALACION-E49.md
33b5af508aba69c5562176911f465589b9518c995f0c9f98eaa9ea416f7d9f16  E49-VALIDACION.txt
701379eec686dd70e3bb5531831c3dc24a5e160e57024336192b0cc325828b95  index.html
5b8e5ba6076f8c2b6d55b1f665be4b6b45b013b9f84fdf131c29706bf4ff7c26  js/80-nutrition-kitchen-planner-e48.js
929fe9fe7751467586efe85c56c630f6522c5eed874317bb28a4730baa4c1c16  css/130-nutrition-kitchen-portions-e49.css
58c692a38559adbd382a3fdcf41de39812a3f44ef7c63406dca5774161e4a78d  tests/nutrition-kitchen-planner-e48.test.cjs
7b6a3002f1eff2025ab197a1689915432e0568d9937fc1dc40c3fc4c2284d61d  tests/nutrition-kitchen-portions-e49.test.cjs
e49fb829d6c5b65137e319471157bae5011fc1aa8f8deb99aa0925a2c6c9c15b  tests/e49_kitchen_portions_browser_audit.py
e4a7252c6bfcc53f9bd9e2064ce0d8fb19103422524ee064031348e254a82c94  tests/artifacts/e49-kitchen-portions-mobile.png
```

---

## E49-VALIDACION.txt

```text
AgendaFICH — Informe de validación E49
Fecha: 2026-10-22
Base: E48
Alcance: ajuste de porciones por receta dentro del Plan de cocina de Alimentación.

CAMBIOS
- Se añade un campo para indicar porciones objetivo en cada receta seleccionada.
- Usa `servings` como rendimiento original cuando es válido (0,1–1000).
- Escala ingredientes proporcionalmente en memoria; no cambia la receta guardada.
- Expone objetivo, rendimiento base y factor de escala en la pantalla y exportaciones.
- Si el rendimiento no está disponible, asume una base de 1 porción y lo señala expresamente.
- Rechaza cantidades objetivo inválidas y factores de escala extremos (>100× o <0,01×).
- Los ingredientes marcados como desconocidos siguen separados para revisión.
- Al cambiar porciones se invalida el plan anterior y se requiere recalcular.
- La selección de tarjetas es accesible mediante casilla/contenido; el campo numérico no conmuta la selección.
- El cálculo sigue siendo de solo lectura: no modifica inventario, recetas, comidas ni lista oficial de compras.
- Sin migración SQL nueva.
- Los módulos CSS/JS específicos de Entrenamiento, Agenda y Calendario no se modificaron.

PRUEBAS
- Suite Node completa: 231/231 aprobadas.
- Pruebas E48 del Plan de cocina: 8/8 aprobadas.
- Pruebas unitarias E49: 7/7 aprobadas.
- Sintaxis JavaScript: 81/81 archivos aprobados.
- Auditoría de navegador E44: 12/12 aprobadas.
- Auditoría de navegador E45: 20/20 aprobadas.
- Auditoría de navegador E46: 17/17 aprobadas.
- Auditoría de navegador E47: 20/20 aprobadas.
- Auditoría de navegador E48: 18/18 aprobadas.
- Auditoría de navegador E49: 22/22 aprobadas.
- E49 probado a 320, 360, 390, 768, 1024 y 1440 píxeles, sin desbordamiento horizontal en el navegador de prueba.
- Se verificó escala de cantidades, exportación CSV con porciones, validación de escalas extremas y descarte de resultados ante cambio de cuenta.

LIMITACIONES
- Las pruebas usan proveedores simulados; no se conectó a Supabase real, por lo que no certifican RLS, aislamiento de producción ni sincronización entre dispositivos.
- El cálculo de ingredientes escala linealmente y no modela ajustes culinarios no lineales; revisar cantidades y resultados antes de cocinar.
```

---

## E50-CSV-ANALISIS.txt

```text
AgendaFICH — análisis del CSV de la auditoría SQL33 enviada por el usuario

Archivo evaluado: Supabase Snippet Untitled query(1).csv

RESUMEN
- 200 filas: 14 TABLE_AUDIT, 44 POLICY_DETAIL y 142 ROLE_GRANT.
- Las 14 tablas esperadas aparecen en el CSV.
- RLS está habilitado en las 14.
- Las 13 tablas privadas tienen la columna user_id. food_catalog no la espera, porque es catálogo compartido.
- En `effective_privileges`, los permisos de `anon` para SELECT/INSERT/UPDATE/DELETE aparecen false en las tablas auditadas.
- No hay filas directas con grantee PUBLIC o anon en la sección ROLE_GRANT del CSV.
- Todas las filas TABLE_AUDIT tienen estado REVIEW_POLICY_DETAILS. Esta es una advertencia deliberadamente conservadora del escáner: significa revisar los detalles de políticas; no es un diagnóstico automático de vulnerabilidad.
- En POLICY_DETAIL hay 35 estados REVIEW_OWNER_FILTER y 9 REVIEW_POLICY_SCOPE. Entre estos últimos aparece la política de lectura de `food_catalog` limitada a `active = true` y varias políticas RESTRICTIVE con `auth.uid() = user_id`, además de guardas de ingredientes que comprueban también que la comida padre sea del usuario. El estado del escáner no reemplaza comprobar cómo se combinan políticas PERMISSIVE/RESTRICTIVE ni una prueba real entre cuentas.

HALLAZGO ACCIONABLE CONFIRMADO
La tabla `public.nutrition_meal_shortcuts` concede al rol `authenticated` los privilegios directos `REFERENCES`, `TRIGGER` y `TRUNCATE`. El módulo E45 utiliza únicamente SELECT, INSERT y DELETE. Estos tres grants extra rompen el principio de privilegio mínimo y no son necesarios para la funcionalidad observada.

SQL34 revoca todos los privilegios directos para authenticated y después concede SELECT, INSERT y DELETE; también revoca privilegios directos de PUBLIC y anon para esa tabla. El postcheck de SQL34 y SQL36 valida que el resultado efectivo sea el esperado. Si UPDATE/TRUNCATE/REFERENCES/TRIGGER siguen apareciendo como true después, revisar membresías y grants heredados antes de seguir.

LIMITACIONES
- El CSV es un snapshot de metadatos, no un test de autorización con JWT reales.
- No demuestra aislamiento práctico entre dos cuentas.
- El CSV no certifica copias de seguridad/restauración, concurrencia ni comportamiento de red.
- No se modificó la base de datos desde este entorno. SQL34 y SQL35 solo se entregan para ejecutarse tras respaldo y revisión del usuario.
```

---

## E50-E51-VALIDACION.txt

```text
AgendaFICH E50/E51 — Informe de validación
Fecha de preparación: 2026-10-22
Base de trabajo: AgendaFICH E49

CAMBIOS
- E50 añade sql/33-nutrition-production-security-audit-e50.sql. Es una consulta de metadatos estrictamente de solo lectura: no cambia registros, tablas, políticas ni privilegios.
- E51 conecta el Plan de cocina con la lista oficial mediante vista previa y confirmación explícita.
- La propuesta vuelve a consultar recetas, despensa y lista antes de confirmar, verifica sesión/cuenta y firmas de datos, y bloquea la confirmación si el origen cambió.
- El modo de transferencia E51 solo inserta productos nuevos. No usa upsert ni actualiza, reactiva, archiva o elimina artículos existentes. Los artículos manuales, comprados y archivados se preservan.
- Los cálculos consolidan masa/volumen en g/ml antes de sumar, y los valores no conocidos permanecen desconocidos. Los datos que exceden límites o no caben en la tabla no se truncan silenciosamente.
- No hace falta migración nueva para E51; depende de las tablas creadas por SQL17 y SQL19 previas.

PRUEBAS
- Suite Node: 241/241 aprobadas (node --test tests/*.test.cjs).
- Sintaxis JavaScript: 81/81 archivos pasaron node --check.
- Auditoría navegador E41: 52 aprobadas, 0 fallidas.
- Auditoría navegador E44: 12 aprobadas.
- Auditoría navegador E45: 20 comprobaciones aprobadas.
- Auditoría navegador E46: 17 comprobaciones aprobadas.
- Auditoría navegador E47: 20 comprobaciones aprobadas.
- Auditoría navegador E48: 18/18 aprobadas.
- Auditoría navegador E49: 22/22 aprobadas.
- Auditoría navegador E51: 17/17 aprobadas.
- Anchos cubiertos para los paneles relevantes: 320, 360, 390, 768, 1024 y 1440 px; sin desbordamiento horizontal en las pruebas ejecutadas.

AISLAMIENTO DE CAMBIOS
- Comparando E49 con E51, los únicos archivos JavaScript de ejecución existentes que cambiaron son js/62-nutrition-week-planner-shopping.js y js/80-nutrition-kitchen-planner-e48.js.
- Las hojas CSS existentes permanecen idénticas; se añadió css/131-nutrition-kitchen-shopping-handoff-e51.css.
- No se modificó ningún módulo de ejecución específico de Entrenamiento, Agenda o Calendario.

PENDIENTE EN SUPABASE REAL
No se ejecutó SQL33 contra la instancia real desde este entorno. Las pruebas utilizan un proveedor de Supabase simulado; no certifican permisos efectivos, RLS en producción, aislamiento entre cuentas ni persistencia entre dispositivos. El CSV anterior solo contenía índices de nutrition_meal_shortcuts. Para completar E50, ejecutar sql/33-nutrition-production-security-audit-e50.sql en Supabase SQL Editor, exportar la consulta completa a CSV y revisar políticas, RLS y grants. Después realizar pruebas prácticas en staging con dos cuentas de prueba.

SEGURIDAD / REVERSIÓN
- No compartir tokens, claves service_role ni filas privadas.
- No ejecutar migraciones antiguas nuevamente únicamente por instalar E51.
- Para revertir, restaurar de E49 index.html, js/62-nutrition-week-planner-shopping.js y js/80-nutrition-kitchen-planner-e48.js, y eliminar css/131-nutrition-kitchen-shopping-handoff-e51.css. SQL33 es de solo lectura y no requiere reversión.
```

---

## E52-CODIGO-MANIFEST.sha256

```text
1bb1ab4e0e870bd113d805506cc2b22f2e2d358192bcf1ceb758a2ca0a0e7958  index.html
9c435daea5c6f8d07285a0a91cdde9c481adec1841722fa987903a3ac215bbb5  css/132-nutrition-recipe-preparation-pantry-e52.css
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
e947e0a54d6aa2e60b58ab61442722fd32c54722dc8a4a0ffb8a0df7ce317c45  README-INSTALACION-E52.md
72aabbfd63039d3d4167c373364b650261f4fd2df31e47068913713784f0b279  README-ETAPA-E52.md
9a8dda333d8d26590c03017167304e94e8433603ea5c5997f248721c381f0a7a  E50-CSV-ANALISIS.txt
22a701d75b5dfa3efff0487c04c80dc29a9cd776f5febf7dd4a33751b39996d6  E52-VALIDACION.txt
702da1010623e208caf4dfefa6fc7a54b60d19401c6cf3a35635c8659cb53e6c  tests/MANUAL-E52-SECURITY-AND-PREPARATION-CHECKLIST.md
504e119a44042f7bd8afda3d69eec28e60b008ed5d562b88ce977a27c97a0ec2  tests/e52_recipe_preparation_pantry_browser_audit.py
0678ce9750711339a415114bc133724a947926d612fbdbddaf3516a86cb1261d  tests/nutrition-recipe-preparation-pantry-e52.test.cjs
9af0bcefc6d03364a86bba36dc6a914ea818d47dd1bf18f4588cb6de657b053a  tests/artifacts/e52-recipe-preparation-mobile.png
```

---

## E52-VALIDACION.txt

```text
AgendaFICH E52 — informe de validación

BASE Y ALCANCE
- Partida: AgendaFICH E51 proporcionada en el ZIP completo.
- Alcance: Alimentación, auditoría SQL de metadatos, privilegio mínimo para comidas habituales y flujo transaccional de preparación/consumo de despensa.
- No se modificaron módulos de ejecución específicos de Entrenamiento.

HALLAZGO CONFIRMADO EN EL CSV SQL33
- Las 14 tablas esperadas existen, las 14 tenían RLS habilitado y las 13 privadas contenían user_id.
- Los privilegios efectivos CRUD de anon aparecían falsos en todas las tablas revisadas; no había grants directos de PUBLIC/anon en ROLE_GRANT.
- nutrition_meal_shortcuts tenía grants directos autenticados de REFERENCES, TRIGGER y TRUNCATE, sin necesidad observada por el módulo E45.
- SQL34 propone revocar privilegios directos de PUBLIC, anon y authenticated en esa tabla y conceder SELECT/INSERT/DELETE a authenticated. Debe ejecutarse y verificarse en el Supabase real; no se ejecutó desde este entorno.

CAMBIOS
1. SQL33 corregido para no usar el alias c fuera de alcance, y con protección para tabla ausente. Solo lectura.
2. SQL34: grants mínimos sobre nutrition_meal_shortcuts.
3. SQL35: añade source_recipe_preparation_id nullable, FK e índice de enlace; define RPC SECURITY DEFINER con search_path fijado, validaciones, bloqueo determinista de lotes, historial/movimientos/stock en una transacción y clave idempotente.
4. SQL36: postcheck de grants, RPC, search_path, columna/FK/índice y alias de unidad. Solo lectura.
5. Frontend: botón aislado “Preparar y descontar despensa”; vista previa de solo lectura; confirmación manual; llamada a RPC transaccional; bloqueo de campos mientras la respuesta es ambigua; clave temporal por cuenta/receta en sessionStorage; reconciliación mediante historial y reintento con la misma clave después de recargar la pestaña.
6. SQL35 alinea alias de unidades de servidor e interfaz (`units`, `portions`, `paquetes`, etc.) para evitar una diferencia entre vista previa y descuento real.

PRUEBAS EJECUTADAS
- Suite Node: 250/250 aprobadas.
- Sintaxis JavaScript: 82/82 archivos aprobados.
- Auditoría E52 en Chromium: 17/17 aprobadas.
- Auditoría E51 en Chromium: 17/17 aprobadas.
- Auditoría E49 en Chromium: 22/22 aprobadas.
- Auditorías E44, E45, E46, E47 y E48 ejecutadas de forma independiente: las comprobaciones del navegador pasaron.
- E52 cubre recarga tras respuesta perdida después del commit, reintento con la misma clave, recarga tras fallo antes del commit, ausencia de descuento doble, cambio de cuenta y seis anchuras (320, 360, 390, 768, 1024, 1440 px).
- ZIP se debe validar con unzip -t al empaquetar.

LÍMITES / PASOS DE PRODUCCIÓN
- SQL34, SQL35 y SQL36 no se ejecutaron en Supabase real desde este entorno.
- Las pruebas de navegador simulan Supabase y no certifican la ejecución del SQL/PLpgSQL en producción.
- Antes de uso real: copia recuperable, SQL34, SQL35, SQL36; comprobar MEAL_SHORTCUT_GRANTS=PASS y E52_PREPARATION_RPC=PASS; probar dos cuentas con datos ficticios.
- sessionStorage dura dentro de la sesión de la pestaña; ante respuesta ambigua, reabrir la receta en la misma pestaña y comprobar historial antes de iniciar otra operación.
```

---

## E53-MANIFEST.sha256

```text
4c66d3896e7599f8f63eafcdd74c0c1ba6de1fe385238d92ef5e02895760faeb  index.html
8521d25a072304217e68148e7e7701b1c944beaef318f1d9de658fe4545a0e69  js/58-nutrition-advanced.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
cbaead9d486d04e641c86606c53526eb78f85c134d99ea5c0b50bba15edd3d08  css/133-nutrition-recipe-quality-e53.css
764a68400a914a631b5e7212e9c9dce4438953989b786d8b00943e2520cdc5ea  tests/nutrition-recipe-quality-e53.test.cjs
9f85a626aa0543896e67f5b15c439296bd85f13d4e0e9575ac558d76d294b7e9  tests/e53_recipe_quality_browser_audit.py
3ca3812c10bba9066f27e9bdcce99c91a90ec10f36661b173a400b9e95d1a12e  tests/artifacts/e53-recipe-quality-mobile.png
98c721f6a4ab623743c4a262c1205be32135023fa902f5f45c660e8a774e6994  README-INSTALACION-E53.md
c6a8b42765b89243260eb6e7fc6c6608d56b0aa259e6ec7fc0a6d7cd5abb000e  README-ETAPA-E53.md
74871c563562920835ffde43c28dec78543e57af3bce58066e85d422b8a9c861  E53-VALIDACION.txt
3ca3812c10bba9066f27e9bdcce99c91a90ec10f36661b173a400b9e95d1a12e  E53-vista-movil.png
```

---

## E53-VALIDACION.txt

```text
AgendaFICH E53 — Informe de validación

BASE Y ALCANCE
- Base: proyecto completo AgendaFICH E52.
- Nuevo control de calidad en el editor de recetas de Alimentación.
- Sin migraciones SQL nuevas y sin cambios en las tablas o permisos.
- No se modificaron módulos específicos de Entrenamiento.

CAMBIOS
1. Panel de revisión en vivo con peso y nutrientes estimados por porción.
2. Los nutrientes marcados como desconocidos se mantienen como «Datos incompletos».
3. Bloqueos para nombre, rendimiento, tiempos, cantidades, pasos, peso final y conversiones incompatibles.
4. Avisos confirmables para instrucciones ausentes, estado de preparación sin especificar, posibles ingredientes repetidos y grandes diferencias entre el peso sumado y el peso final.
5. El borrador se conserva si la persona cancela la confirmación.
6. Puente de solo lectura entre el editor existente y el módulo E53, disponible solo durante el editor abierto.

VALIDACIÓN
- Suite Node completa: 260/260 pruebas aprobadas.
- Sintaxis JavaScript: 83/83 archivos aprobados.
- Auditoría navegador E53: 7/7 aprobadas (cálculo por porción, bloqueo de borrador inválido, confirmación de advertencias, guardado normal, seis anchos de pantalla).
- Auditoría E25 editor: 5/5 aprobadas.
- Auditoría E51 puente a compras: 17/17 aprobadas.
- Auditoría E52 preparación transaccional: 17/17 aprobadas.
- Auditoría E49 porciones de cocina: 22/22 aprobadas.
- E44, E45, E46, E47 y E48 se ejecutaron de forma independiente; los comandos finalizaron sin error.
- Los ZIP se comprobarán con unzip -t al generarse.

RESULTADOS DE PRODUCCIÓN RECIBIDOS DEL USUARIO
- SQL34: auth_select=true, auth_insert=true, auth_delete=true, auth_update=false, auth_truncate=false, auth_references=false, auth_trigger=false.
- SQL36: ambos componentes devuelven PASS.
Estos resultados fueron informados por el usuario y son coherentes con lo esperado para E50/E52. E53 no modifica esos permisos ni requiere volver a ejecutar esas migraciones.

LIMITACIONES
- Las pruebas automáticas y el navegador usan datos/proveedores controlados.
- La auditoría no verifica el contenido nutricional real de cada producto ni sustituye la revisión de etiquetas.
- E53 no altera la persistencia ni requiere SQL. Las comprobaciones RLS siguen dependiendo de la auditoría real de E50/E52.
```

---

## E54-VALIDACION.txt

```text
AgendaFICH E54 — Informe de validación
Fecha de preparación: 2026-10-22

CAMBIO
- Prevención de duplicados y etiquetas de calidad de alimentos dentro de Alimentación.
- No SQL/migraciones nuevas.
- No se alteraron módulos específicos de Entrenamiento.

PRUEBAS
- Suite Node completa: 270/270 aprobadas.
- Tests unitarios E54: 10 tests dentro de la suite completa.
- Auditoría de navegador E54: 10/10 comprobaciones aprobadas.
- Sintaxis JavaScript: 84/84 archivos pasan `node --check`.
- Auditoría de autocompletado E20: 7/7.
- Auditoría de editor de recetas E25: 5/5.
- Auditorías de navegador seleccionadas previamente ejecutadas: E44 12/12, E45 20/20, E46 17/17, E47 20/20, E48 18/18, E49 22/22, E51 17/17, E52 17/17, E53 7/7.
- El intento de ejecutar varios barridos de navegador en una sola tanda agotó el tiempo al llegar a E47; E47 en adelante se considera validado por sus ejecuciones aisladas previas, no por ese barrido global.
- Las pantallas E54 se probaron a 320, 360, 390, 768, 1024 y 1440 px, sin desbordamiento horizontal en los casos cubiertos.
- Los ZIP se deben revisar con `unzip -t` tras crearlos.

COMPORTAMIENTO COMPROBADO EN E54
- Un duplicado plausible detiene el guardado y muestra contexto de marca, preparación, unidad, nutrientes y procedencia.
- No se fusionan registros automáticamente.
- Diferencias de marca/preparación/unidad se muestran como variantes para revisar.
- Una falta de verificación no se presenta como éxito ni guarda silenciosamente.
- Cambiar la cuenta mientras la consulta está pendiente no autoriza el guardado.
- Una creación explícita pese a coincidencia usa una identidad separada.
- El autocompletado separa “Verificado por vos”, “Fuente con datos · sin revisar” y “Datos incompletos”.

LÍMITES IMPORTANTES
- Las suites usan datos controlados y proveedores simulados. No certifican lecturas/guardados en Supabase real ni el aislamiento completo en producción.
- El análisis de similitud es una ayuda de revisión, no una garantía de identidad de productos.
- Los resultados de SQL34/SQL36 mencionados por el usuario fueron coherentes con las comprobaciones previstas para esos objetos; E54 no cambia esos permisos y no se necesita volver a ejecutar esas migraciones para instalarla.
```

---

## E55-VALIDACION.txt

```text
AgendaFICH E55 — Informe de validación
Fecha: 2026-10-22

CAMBIO
- Mesa de revisión accionable del catálogo nutricional dentro del informe de calidad existente.
- Búsqueda por nombre, marca, procedencia y hallazgos; filtros por estado; orden por prioridad, nombre o fecha.
- Edición directa con lectura fresca por ID y user_id desde Supabase, revalidación de cuenta y comprobación del ID retornado.
- Sin cambios en los módulos específicos de Entrenamiento.
- Sin migraciones SQL nuevas.

PRUEBAS EJECUTADAS EN ESTA ENTREGA
- Suite Node completa: 281/281 aprobadas.
- Sintaxis JavaScript: 84/84 archivos pasan node --check.
- E55 auditoría de navegador: 12/12.
- E54 prevención de duplicados: 10/10.
- E20 autocompletado accesible: 7/7.
- E25 editor de recetas: 5/5.
- E51 puente Plan de cocina → compras: 17/17.
- E52 preparación transaccional: 17/17.
- E53 calidad del editor de recetas: 7/7.
- La interfaz E55 fue comprobada en 320, 360, 390, 768, 1024 y 1440 px sin desbordamiento horizontal en los casos cubiertos.
- Los ZIP finales se verifican con `unzip -t`.

LÍMITES
- Las pruebas de navegador usan datos y proveedores controlados. No son una certificación de producción ni sustituyen la verificación RLS real de Supabase.
- E55 no crea ni modifica datos; el acceso directo al editor sí consulta el registro seleccionado de `user_foods` dentro del ámbito de la cuenta activa.
```

---

## E56-VALIDACION.txt

```text
AgendaFICH E56 — Informe de validación
Fecha: 2026-10-22

MEJORA
- Flujo explícito de revisión de calidad al marcar un alimento como verificado por la persona.
- Panel con nombre, marca, fuente, URL, nutrientes por 100 g y advertencias previas a la confirmación.
- Bloquea la revisión si la ficha no tiene ID, updated_at, datos nutricionales numéricos completos, nutrientes declarados como faltantes o valores negativos/no numéricos.
- La confirmación exige una casilla explícita.
- La escritura usa una instantánea esperada; el proveedor vuelve a leer por id+user_id y actualiza con id+user_id+updated_at, para cancelar revisiones obsoletas.
- Sin migración SQL nueva. No altera nutrientes ni historial.
- Los módulos específicos de Entrenamiento permanecen sin cambios.

PRUEBAS
- Suite Node completa: 289/289 aprobadas.
- Sintaxis JavaScript: 84/84 archivos pasan `node --check`.
- E56 auditoría navegador: 13/13.
- Regresión navegador: E20 7/7; E25 5/5; E44 12/12; E45 20/20; E46 17/17; E47 20/20; E48 18/18; E49 22/22; E51 17/17; E52 17/17; E53 7/7; E54 10/10; E55 12/12.
- Suite completa y pruebas de navegador usan datos controlados/mocks; no son certificación de producción de Supabase.
- Los ZIP se comprobaron con `unzip -t` antes de la entrega.
```

---

## E57-VALIDACION.txt

```text
AgendaFICH E57 — Informe de validación
Fecha: 2026-10-22

MEJORA
- Se añade "Transcribir etiqueta" en la lista de alimentos propios del informe de calidad.
- Permite comparar los nutrientes actuales y los transcritos desde una fuente, con valores de origen por 100 g o por porción pesada en gramos.
- Normaliza porciones a 100 g y valida valores, bases, peso de la porción y URL http(s).
- Muestra diferencias antes de guardar y advierte de discrepancias orientativas entre energía y macronutrientes o de macros que superan 100 g/100 g.
- Los nutrientes que la fuente no informa no se convierten en cero. Se mantienen como desconocidos para esa fuente; si falta cualquiera, el registro queda `incomplete` y no recibe fecha de verificación.
- Si todos los nutrientes están informados y la persona confirma expresamente, se actualizan los valores, la procedencia y el estado `user_verified`.
- La escritura está limitada a id + user_id + updated_at, con comparación contra una instantánea completa de lo que se revisó. Se rechaza si cambió la ficha o la cuenta.
- Presenta la procedencia actual antes de reemplazarla para que el usuario no pierda el contexto sin verlo.
- No agrega tablas ni requiere migración SQL; no modifica comidas, recetas, compras, despensa ni instantáneas históricas.
- No se modificaron módulos específicos de Entrenamiento.

PRUEBAS
- Suite Node completa: 296/296 aprobadas.
- Sintaxis JavaScript: 85/85 archivos pasan `node --check`.
- Auditoría navegador E57: 15/15.
- Regresión navegador: E20 7/7; E25 5/5; E44 12/12; E45 20/20; E46 17/17; E47 20/20; E48 18/18; E49 22/22; E51 17/17; E52 17/17; E53 7/7; E54 10/10; E55 12/12; E56 13/13.
- Se revisó que el cambio E57 se limite a index.html, los módulos compartidos de persistencia/informe de Alimentación y los recursos CSS/JS nuevos; CSS y JS específicos de Entrenamiento se mantienen idénticos a E56.
- Los tests automatizados y las auditorías de navegador usan datos y proveedores controlados/mocks; no equivalen a una certificación en producción de Supabase.
- No se ejecutó ninguna migración SQL porque E57 no cambia el esquema.
```

---

## E58-MANIFEST.sha256

```text
06ed8e1af08ff909098712b8332642e31e7bd14c294a4eb99db2bc1b05323752  index.html
387f2e78383e1ab005cb1dda3d883bd2d725a339f12c64735243f1a63c864062  js/49-nutrition-persistence.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
d2ad3764cc6e2b0695ea213bb940397a7e7511450d1c3194c34813c1cfe437d2  js/85-nutrition-food-quality-history-e58.js
4d4f3925b84963b569c97a53dd83d401f74a7469b72579881cb3f7581a273c1a  css/138-nutrition-food-quality-history-e58.css
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
7d22c7fe295f9af8caebb7ca62ea134bfc118cae5783199618da4553227e3478  tests/nutrition-food-quality-history-e58.test.cjs
d194aa75287af861d79e5d8820053074816d9c7a74972ce7c6404abe8e19325a  tests/e58_nutrition_food_quality_history_browser_audit.py
58a873f8a981fe5a142e6fd477396ac0df3e992b2886e244036e8d96eec02af7  tests/artifacts/e58/food-quality-history-audit.json
cc1ff7f5304dfcd42ff2c13bc5e778dc7574df308bd84c4438c18a72f18da5f2  tests/artifacts/e58/food-quality-history-mobile.png
f88452d204dac80481710458abff99cbf16101bf735522b22444a11fa8d55ae4  README-ETAPA-E58.md
90f7b8f95e8e1ee8b3605b2079b05c67c1986c0cf5e97ffcdccc7540108b0674  README-INSTALACION-E58.md
de01a98039326418109a0fe8321c91b9de1524d7a909db3eae7297c2096991ff  E58-VALIDACION.txt
58a873f8a981fe5a142e6fd477396ac0df3e992b2886e244036e8d96eec02af7  E58-auditoria-navegador.json
cc1ff7f5304dfcd42ff2c13bc5e778dc7574df308bd84c4438c18a72f18da5f2  E58-vista-movil.png
```

---

## E58-VALIDACION.txt

```text
AgendaFICH E58 — Informe de validación
Fecha: 2026-10-22

MEJORA
- Historial duradero de cambios de alimentos personalizados, accesible desde cada alimento y desde el informe general de calidad.
- Captura por trigger de eventos de creación, modificación relevante y eliminación en public.user_foods, con snapshots antes/después, campos modificados, fecha y actor autenticado cuando está disponible.
- nutrition_food_quality_history tiene RLS y política SELECT por auth.uid() = user_id.
- Los clientes no tienen privilegios directos para insertar, actualizar, borrar, truncar, crear referencias o triggers sobre la tabla de auditoría. El trigger inserta mediante SECURITY DEFINER y search_path fijo.
- La interfaz limita consultas a 100 eventos, muestra antes/después, permite filtrar por tipo/texto y escapa los valores mostrados.
- Si falta la migración, muestra instrucciones para SQL37 y SQL38. Si cambia la cuenta durante la consulta, descarta resultados.
- El historial comienza al instalar SQL37; no reconstruye cambios previos. No incluye una acción de restauración automática.
- Las eliminaciones en cascada de una cuenta no intentan registrar eventos que se borrarían con la cuenta, evitando bloquear el proceso de eliminación.
- No se modificaron módulos específicos de Entrenamiento.

PRUEBAS
- Suite Node completa: 303/303 aprobadas.
- Sintaxis JavaScript: 86/86 archivos pasan node --check.
- Auditoría de navegador E58: 11/11.
- Regresión navegador E57: 15/15; E56: 13/13; E55: 12/12; E54: 10/10; E53: 7/7; E52: 17/17; E51: 17/17; E49: 22/22; E48: 18/18; E47: 20/20; E46: 17/17; E45: 20/20; E25: 5/5; E20: 7/7.
- La auditoría visual E44 agotó el tiempo de ejecución en un barrido adicional y no se cuenta como aprobada en esta entrega. Conviene repetirla antes de cerrar la validación integral de todas las auditorías de navegador.
- Pruebas Node/browser con proveedores controlados y mocks; los SQL37/SQL38 no se ejecutaron en la instancia real desde este entorno.

PENDIENTE EN PRODUCCIÓN
- Ejecutar sql/37-nutrition-food-quality-history-e58.sql en staging/Supabase.
- Ejecutar sql/38-nutrition-food-quality-history-postcheck-e58.sql y confirmar que los siete componentes devuelvan PASS.
- Probar con dos cuentas de prueba independientes que cada una vea solo su propio historial.
- Comprobar con un alimento de prueba que la creación, modificación y eliminación generan eventos.
- Confirmar que `authenticated` solo tiene SELECT directo y no puede insertar o modificar entradas de auditoría.
```

---

## E59-MANIFEST.sha256

```text
a0bd230e3267ee36b605d8e88e397cbce557a01ff234fffc5b9a844d08bb6c0b  index.html
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
bdf3eaad8041f08a75f3b700dc305746533ed3d9dc5ee2a03693562889d0cdfc  css/139-nutrition-food-quality-history-pagination-e59.css
69caa2fbfcf2945b645ed4c6bece568bb3d799bde62d8559e639d5df5d03005b  tests/nutrition-food-quality-history-e58.test.cjs
98a0f7d7338ac490664e23d6992709a0768315dae5edf3d22c5f3baf15f07eb2  tests/nutrition-food-quality-history-e59.test.cjs
245fa4f1bd84883e4c73ebe9cae9acc67525021dbcf23749149ca6159f1622d7  tests/e58_nutrition_food_quality_history_browser_audit.py
c0d8fe5b87bb245a02de3d3f3fa3f5a2c5085a2293419bc31b9ca4db5e6a883c  tests/e59_nutrition_food_quality_history_browser_audit.py
6861f4936e9c1c7b4e303e2eb516307a1d5fd1ddd6583c5ee81ea2317be8ce8a  tests/artifacts/e59/food-quality-history-e59-audit.json
0ad820cd4231c23db3a7f4ee81fbfe215efc1d994af05462a68166840407da9c  tests/artifacts/e59/food-quality-history-pagination-mobile.png
1427844304eb04540302a5fed4c6508ffc3db7bde3b9f9628fd1cbabcc26f84c  README-ETAPA-E59.md
acbd27b94a05b062214e452d0c7c580cad1ee1452ca1b05c8aa58d8bca69d907  README-INSTALACION-E59.md
0d6738b59419b70248a3a09bb6a3667399e72990e96123358a7cea32a8fa57dd  E59-VALIDACION.txt
1e76280ec5fe63869b108b61036c5b543df0d19db13b309f0c0d11344ea877e2  E59-node-tests.log
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  E59-js-syntax.log
0ad820cd4231c23db3a7f4ee81fbfe215efc1d994af05462a68166840407da9c  E59-vista-movil.png
6861f4936e9c1c7b4e303e2eb516307a1d5fd1ddd6583c5ee81ea2317be8ce8a  E59-auditoria-navegador.json
```

---

## E59-VALIDACION.txt

```text
AgendaFICH E59 — Informe de validación
Fecha: 22/10/2026
Base: AgendaFICH E58 proporcionada dentro del paquete previo.

CAMBIO PRINCIPAL
- Historial de cambios de alimentos paginado mediante cursor estable (changed_at + id).
- Filtros de fecha inclusivos según calendario local del navegador.
- Exportación CSV de los eventos ya cargados y que pasan los filtros visibles.
- CSV con comillas, BOM UTF-8 y neutralización de prefijos de fórmulas de hoja de cálculo.
- Sesión y cuenta verificadas antes/después de cada consulta.
- Sin migración SQL nueva; reutiliza nutrition_food_quality_history y sus políticas E58.

PRUEBAS AUTOMATIZADAS
- Node test suite: 307/307 aprobadas.
- Sintaxis JavaScript: 86/86 archivos aprobados.
- Browser E59: 11/11 aprobadas.
- Browser E58 historial anterior: 11/11 aprobadas.
- Browser E57 transcripción: 15/15 aprobadas.
- Browser E56 verificación: 13/13 aprobadas.
- Browser E55 mesa de revisión: 12/12 aprobadas.
- Browser E54 duplicados: 10/10 aprobadas.
- Browser E53 calidad de recetas: 7/7 aprobadas.
- Browser E52 preparación transaccional: 17/17 aprobadas.
- Browser E51 conexión con compras: 17/17 aprobadas.
- Browser E49 porciones del planificador: 22/22 aprobadas.
- Browser E48 planificador de cocina: 18/18 aprobadas.
- Browser E47 vencimientos: 20/20 aprobadas.
- Browser E46 despensa/recetas: 17/17 aprobadas.
- Browser E45 comidas habituales: 20/20 aprobadas.
- Browser E44 revisión móvil: 12/12 aprobadas.
- Browser E25 editor de recetas: 5/5 aprobadas.
- Browser E20 autocompletado accesible: 7/7 aprobadas.

COMPROBACIONES CLAVE E59
- 205 eventos simulados paginados como 100 + 100 + 5 sin duplicados.
- Orden y cursor aplican fecha + ID como desempate.
- Filtro de fecha se envía al proveedor y días extremo son inclusivos.
- Rango invertido rechaza la consulta sin solicitar datos.
- CSV exporta solo filas cargadas y filtradas; no afirma exportar eventos aún no cargados.
- Fórmula con prefijo '=' se exporta protegida para hojas de cálculo.
- Cambio de cuenta durante la paginación limpia eventos anteriores.
- Sin desbordamiento horizontal a 320, 360, 390, 768, 1024 y 1440 px.

LÍMITES
- Auditorías de navegador y pruebas de integración usan Supabase simulado.
- La consulta SQL y el formato del cursor requieren confirmación final sobre el proyecto real; no se ejecutó una nueva operación contra Supabase durante esta entrega.
- La exportación CSV incluye los eventos cargados localmente que pasan los filtros actuales. Para cubrir más historial, usar “Cargar 100 cambios más antiguos” antes de exportar.
```

---

## E59-js-syntax.log

```text

```

---

## E59-node-tests.log

```text
TAP version 13
# Subtest: E20 loads after the E19 visual layer and reuses the existing autocomplete runtime
ok 1 - E20 loads after the E19 visual layer and reuses the existing autocomplete runtime
  ---
  duration_ms: 2.362143
  type: 'test'
  ...
# Subtest: Both nutrition autocomplete inputs expose the combobox contract and point to the real listbox
ok 2 - Both nutrition autocomplete inputs expose the combobox contract and point to the real listbox
  ---
  duration_ms: 0.74009
  type: 'test'
  ...
# Subtest: Suggestions expose option semantics and selection state, not only a visual class
ok 3 - Suggestions expose option semantics and selection state, not only a visual class
  ---
  duration_ms: 4.229655
  type: 'test'
  ...
# Subtest: Arrow navigation updates the accessible active option in the food catalog
ok 4 - Arrow navigation updates the accessible active option in the food catalog
  ---
  duration_ms: 0.824299
  type: 'test'
  ...
# Subtest: Arrow navigation updates the accessible active option for the meal-title search
ok 5 - Arrow navigation updates the accessible active option for the meal-title search
  ---
  duration_ms: 0.848114
  type: 'test'
  ...
# Subtest: Loading and empty states are polite live regions separate from selectable options
ok 6 - Loading and empty states are polite live regions separate from selectable options
  ---
  duration_ms: 0.640074
  type: 'test'
  ...
# Subtest: Escape and successful selection collapse the popup and clear the active descendant
ok 7 - Escape and successful selection collapse the popup and clear the active descendant
  ---
  duration_ms: 2.172714
  type: 'test'
  ...
# Subtest: E20 styling is limited to nutrition autocomplete and supports high contrast/reduced motion
ok 8 - E20 styling is limited to nutrition autocomplete and supports high contrast/reduced motion
  ---
  duration_ms: 0.382498
  type: 'test'
  ...
# Subtest: E20 retains existing search providers and does not introduce new storage/network writes
ok 9 - E20 retains existing search providers and does not introduce new storage/network writes
  ---
  duration_ms: 0.803448
  type: 'test'
  ...
# Subtest: E21 autocomplete reads nutrition quality and provenance fields for both food sources
ok 10 - E21 autocomplete reads nutrition quality and provenance fields for both food sources
  ---
  duration_ms: 1.752293
  type: 'test'
  ...
# Subtest: A genuinely absent required nutrient is distinguished from a real numeric zero
ok 11 - A genuinely absent required nutrient is distinguished from a real numeric zero
  ---
  duration_ms: 2.213251
  type: 'test'
  ...
# Subtest: The local-search adapter preserves explicit zero and derives a missing-field warning from NULL
ok 12 - The local-search adapter preserves explicit zero and derives a missing-field warning from NULL
  ---
  duration_ms: 5.880766
  type: 'test'
  ...
# Subtest: Incomplete results show a warning instead of presenting missing values as zero macros
ok 13 - Incomplete results show a warning instead of presenting missing values as zero macros
  ---
  duration_ms: 1.296633
  type: 'test'
  ...
# Subtest: Choosing a meal-title suggestion cannot select or add a catalog ingredient
ok 14 - Choosing a meal-title suggestion cannot select or add a catalog ingredient
  ---
  duration_ms: 0.813476
  type: 'test'
  ...
# Subtest: Asynchronous local/online refresh preserves an active suggestion by variant identity
ok 15 - Asynchronous local/online refresh preserves an active suggestion by variant identity
  ---
  duration_ms: 1.81349
  type: 'test'
  ...
# Subtest: Deduplication keys distinguish preparation states and measurement variants
ok 16 - Deduplication keys distinguish preparation states and measurement variants
  ---
  duration_ms: 0.943539
  type: 'test'
  ...
# Subtest: E21 visual cues are scoped to the autocomplete and preserve accessibility fallbacks
ok 17 - E21 visual cues are scoped to the autocomplete and preserve accessibility fallbacks
  ---
  duration_ms: 1.46665
  type: 'test'
  ...
# Subtest: E12 search is accent-insensitive, case-insensitive and trims whitespace
ok 18 - E12 search is accent-insensitive, case-insensitive and trims whitespace
  ---
  duration_ms: 4.326571
  type: 'test'
  ...
# Subtest: E12 history filter normalizes Spanish and English meal categories
ok 19 - E12 history filter normalizes Spanish and English meal categories
  ---
  duration_ms: 0.971585
  type: 'test'
  ...
# Subtest: E12 history search finds brand, meal title, date, and snapshot fields
ok 20 - E12 history search finds brand, meal title, date, and snapshot fields
  ---
  duration_ms: 0.273326
  type: 'test'
  ...
# Subtest: E12 recipe search includes notes, ingredients and procedure and supports structure filters
ok 21 - E12 recipe search includes notes, ingredients and procedure and supports structure filters
  ---
  duration_ms: 0.651852
  type: 'test'
  ...
# Subtest: E12 personal food search filters by name, brand, ingredients and preparation
ok 22 - E12 personal food search filters by name, brand, ingredients and preparation
  ---
  duration_ms: 1.640793
  type: 'test'
  ...
# Subtest: E12 controls are added once and styled after E11 without touching global section styles
ok 23 - E12 controls are added once and styled after E11 without touching global section styles
  ---
  duration_ms: 1.732174
  type: 'test'
  ...
# Subtest: E12 filter helpers handle a large cached list without mutating source records
ok 24 - E12 filter helpers handle a large cached list without mutating source records
  ---
  duration_ms: 15.457257
  type: 'test'
  ...
# Subtest: E23 shares one missing-nutrient interpretation across the nutrition modules
ok 25 - E23 shares one missing-nutrient interpretation across the nutrition modules
  ---
  duration_ms: 7.806851
  type: 'test'
  ...
# Subtest: E23 builder does not show a missing nutrient as zero and marks only affected totals unknown
ok 26 - E23 builder does not show a missing nutrient as zero and marks only affected totals unknown
  ---
  duration_ms: 5.827992
  type: 'test'
  ...
# Subtest: E23 builder marks all totals unknown when a food quantity cannot be converted
ok 27 - E23 builder marks all totals unknown when a food quantity cannot be converted
  ---
  duration_ms: 2.934181
  type: 'test'
  ...
# Subtest: E23 daily summary keeps planned and consumed incompleteness separate
ok 28 - E23 daily summary keeps planned and consumed incompleteness separate
  ---
  duration_ms: 5.219427
  type: 'test'
  ...
# Subtest: E23 daily goals and summaries expose incomplete-data state without claiming zero progress
ok 29 - E23 daily goals and summaries expose incomplete-data state without claiming zero progress
  ---
  duration_ms: 1.238772
  type: 'test'
  ...
# Subtest: E23 save payload preserves a confirmed numerical zero and keeps empty fields null
ok 30 - E23 save payload preserves a confirmed numerical zero and keeps empty fields null
  ---
  duration_ms: 1.428317
  type: 'test'
  ...
# Subtest: E23 presentation is scoped to Alimentación and preserves accessibility modes
ok 31 - E23 presentation is scoped to Alimentación and preserves accessibility modes
  ---
  duration_ms: 2.044679
  type: 'test'
  ...
# Subtest: E55 integra los filtros del catálogo en el informe existente sin crear otro panel
ok 32 - E55 integra los filtros del catálogo en el informe existente sin crear otro panel
  ---
  duration_ms: 2.564327
  type: 'test'
  ...
# Subtest: Búsqueda por nombre, marca, procedencia y hallazgo filtra sin alterar los registros
ok 33 - Búsqueda por nombre, marca, procedencia y hallazgo filtra sin alterar los registros
  ---
  duration_ms: 5.668633
  type: 'test'
  ...
# Subtest: Filtro requiere atención incluye registros no verificados y verificados con alertas
ok 34 - Filtro requiere atención incluye registros no verificados y verificados con alertas
  ---
  duration_ms: 0.525877
  type: 'test'
  ...
# Subtest: Filtro de incompletos no confunde cero confirmado con nutriente desconocido
ok 35 - Filtro de incompletos no confunde cero confirmado con nutriente desconocido
  ---
  duration_ms: 0.467545
  type: 'test'
  ...
# Subtest: Filtro de registros verificados sigue mostrando un problema grave para revisión
ok 36 - Filtro de registros verificados sigue mostrando un problema grave para revisión
  ---
  duration_ms: 10.988837
  type: 'test'
  ...
# Subtest: El filtro sin verificar no etiqueta como no verificado un registro revisado, aunque tenga una alerta
ok 37 - El filtro sin verificar no etiqueta como no verificado un registro revisado, aunque tenga una alerta
  ---
  duration_ms: 0.644688
  type: 'test'
  ...
# Subtest: Filtro de alertas y orden de prioridad ponen errores antes que advertencias
ok 38 - Filtro de alertas y orden de prioridad ponen errores antes que advertencias
  ---
  duration_ms: 0.280839
  type: 'test'
  ...
# Subtest: Orden por nombre y más recientes son deterministas
ok 39 - Orden por nombre y más recientes son deterministas
  ---
  duration_ms: 0.771416
  type: 'test'
  ...
# Subtest: El acceso directo de edición recarga el alimento propio y vuelve a comprobar la cuenta antes de abrir
ok 40 - El acceso directo de edición recarga el alimento propio y vuelve a comprobar la cuenta antes de abrir
  ---
  duration_ms: 0.452966
  type: 'test'
  ...
# Subtest: Los filtros solo afectan la lista visual; exportaciones y auditoría siguen usando todos los alimentos
ok 41 - Los filtros solo afectan la lista visual; exportaciones y auditoría siguen usando todos los alimentos
  ---
  duration_ms: 0.619573
  type: 'test'
  ...
# Subtest: La lectura directa de un alimento propio se limita al ID y al usuario activo, y comprueba la sesión antes y después
ok 42 - La lectura directa de un alimento propio se limita al ID y al usuario activo, y comprueba la sesión antes y después
  ---
  duration_ms: 1.06811
  type: 'test'
  ...
# Subtest: E22 dashboard polish loads once after E21 without adding runtime dependencies
ok 43 - E22 dashboard polish loads once after E21 without adding runtime dependencies
  ---
  duration_ms: 2.652319
  type: 'test'
  ...
# Subtest: E22 makes routine sync metadata compact but keeps errors and warnings prominent
ok 44 - E22 makes routine sync metadata compact but keeps errors and warnings prominent
  ---
  duration_ms: 0.747388
  type: 'test'
  ...
# Subtest: E22 has responsive day selection and mobile summary rules
ok 45 - E22 has responsive day selection and mobile summary rules
  ---
  duration_ms: 1.039897
  type: 'test'
  ...
# Subtest: E22 improves first-use guidance, meal cards and editor step hierarchy without changing core IDs
ok 46 - E22 improves first-use guidance, meal cards and editor step hierarchy without changing core IDs
  ---
  duration_ms: 1.705917
  type: 'test'
  ...
# Subtest: E22 stays scoped and includes reduced-motion and forced-color fallbacks
ok 47 - E22 stays scoped and includes reduced-motion and forced-color fallbacks
  ---
  duration_ms: 0.66493
  type: 'test'
  ...
# Subtest: E47 carga después de E46 y no toca módulos de otras secciones ni almacenamiento local
ok 48 - E47 carga después de E46 y no toca módulos de otras secciones ni almacenamiento local
  ---
  duration_ms: 4.32889
  type: 'test'
  ...
# Subtest: E47 valida fechas ISO reales y calcula horizonte sin errores de zona horaria
ok 49 - E47 valida fechas ISO reales y calcula horizonte sin errores de zona horaria
  ---
  duration_ms: 1.839395
  type: 'test'
  ...
# Subtest: E47 lista lotes próximos a vencer por fecha y marca cantidades dudosas para revisar
ok 50 - E47 lista lotes próximos a vencer por fecha y marca cantidades dudosas para revisar
  ---
  duration_ms: 15.669362
  type: 'test'
  ...
# Subtest: E47 detecta cantidades utilizables dentro del horizonte y muestra fecha próxima
ok 51 - E47 detecta cantidades utilizables dentro del horizonte y muestra fecha próxima
  ---
  duration_ms: 3.04976
  type: 'test'
  ...
# Subtest: E47 ignora vencidos, fechas inválidas, lotes archivados y preparación incompatible
ok 52 - E47 ignora vencidos, fechas inválidas, lotes archivados y preparación incompatible
  ---
  duration_ms: 0.818042
  type: 'test'
  ...
# Subtest: E47 no afirma coincidencias para cantidades desconocidas y valida horizontes permitidos
ok 53 - E47 no afirma coincidencias para cantidades desconocidas y valida horizontes permitidos
  ---
  duration_ms: 0.308583
  type: 'test'
  ...
# Subtest: E47 no cuenta dos veces un lote compartido entre requisitos de marca y sin marca
ok 54 - E47 no cuenta dos veces un lote compartido entre requisitos de marca y sin marca
  ---
  duration_ms: 0.750758
  type: 'test'
  ...
# Subtest: E47 respeta los días elegidos, incluidos hoy y el último día del plazo
ok 55 - E47 respeta los días elegidos, incluidos hoy y el último día del plazo
  ---
  duration_ms: 0.712747
  type: 'test'
  ...
# Subtest: E14 loads after the current nutrition interface and E13
ok 56 - E14 loads after the current nutrition interface and E13
  ---
  duration_ms: 1.919268
  type: 'test'
  ...
# Subtest: E14 classifies loading, success, empty, warning and failures without treating failures as empty data
ok 57 - E14 classifies loading, success, empty, warning and failures without treating failures as empty data
  ---
  duration_ms: 0.398966
  type: 'test'
  ...
# Subtest: main meal loader publishes explicit error state, cache fallback and success state
ok 58 - main meal loader publishes explicit error state, cache fallback and success state
  ---
  duration_ms: 1.564465
  type: 'test'
  ...
# Subtest: E14 error notice explains when cached data is stale and avoids a false empty state
ok 59 - E14 error notice explains when cached data is stale and avoids a false empty state
  ---
  duration_ms: 1.60606
  type: 'test'
  ...
# Subtest: E14 only offers safe retries for operations with an existing refresh path
ok 60 - E14 only offers safe retries for operations with an existing refresh path
  ---
  duration_ms: 0.417305
  type: 'test'
  ...
# Subtest: E14 keeps its status observer scoped to nutrition panels and nutrition dialogs
ok 61 - E14 keeps its status observer scoped to nutrition panels and nutrition dialogs
  ---
  duration_ms: 0.220326
  type: 'test'
  ...
# Subtest: E14 CSS supports touch-sized retry controls and accessible reduced-motion/forced-colors modes
ok 62 - E14 CSS supports touch-sized retry controls and accessible reduced-motion/forced-colors modes
  ---
  duration_ms: 0.34144
  type: 'test'
  ...
# Subtest: E14 CSS states and feedback are scoped to nutrition components, not global workout/calendar panels
ok 63 - E14 CSS states and feedback are scoped to nutrition components, not global workout/calendar panels
  ---
  duration_ms: 0.59302
  type: 'test'
  ...
# Subtest: E40 y E41 se declaran como hojas independientes y bien formadas
ok 64 - E40 y E41 se declaran como hojas independientes y bien formadas
  ---
  duration_ms: 1.420593
  type: 'test'
  ...
# Subtest: E44 CSS and runtime load after the existing Alimentación layers
ok 65 - E44 CSS and runtime load after the existing Alimentación layers
  ---
  duration_ms: 1.098038
  type: 'test'
  ...
# Subtest: Todos los recursos CSS/JS locales declarados en index.html existen
ok 66 - Todos los recursos CSS/JS locales declarados en index.html existen
  ---
  duration_ms: 4.94061
  type: 'test'
  ...
# Subtest: E44 expone barras accesibles sin escribir datos ni tocar otras secciones
ok 67 - E44 expone barras accesibles sin escribir datos ni tocar otras secciones
  ---
  duration_ms: 0.29139
  type: 'test'
  ...
# Subtest: E44 adapta las barras a móvil/tablet y conserva movimiento reducido y colores forzados
ok 68 - E44 adapta las barras a móvil/tablet y conserva movimiento reducido y colores forzados
  ---
  duration_ms: 0.575069
  type: 'test'
  ...
# Subtest: E54 está integrado una sola vez y limitado a Alimentación
ok 69 - E54 está integrado una sola vez y limitado a Alimentación
  ---
  duration_ms: 3.887196
  type: 'test'
  ...
# Subtest: normalizes accents, punctuation and repeated whitespace in Spanish names
ok 70 - normalizes accents, punctuation and repeated whitespace in Spanish names
  ---
  duration_ms: 1.996499
  type: 'test'
  ...
# Subtest: finds exact name and compatible brand/preparation as a high-confidence duplicate
ok 71 - finds exact name and compatible brand/preparation as a high-confidence duplicate
  ---
  duration_ms: 1.008036
  type: 'test'
  ...
# Subtest: does not mislabel different brand, cooking state or unit as identical
ok 72 - does not mislabel different brand, cooking state or unit as identical
  ---
  duration_ms: 0.345407
  type: 'test'
  ...
# Subtest: uses conservative fuzzy matching and ignores unrelated/ambiguous short names
ok 73 - uses conservative fuzzy matching and ignores unrelated/ambiguous short names
  ---
  duration_ms: 0.948225
  type: 'test'
  ...
# Subtest: excludes the record currently being edited and deduplicates source rows
ok 74 - excludes the record currently being edited and deduplicates source rows
  ---
  duration_ms: 0.357185
  type: 'test'
  ...
# Subtest: compares nutritional values without merging or rewriting either entry
ok 75 - compares nutritional values without merging or rewriting either entry
  ---
  duration_ms: 0.292916
  type: 'test'
  ...
# Subtest: shows honest provenance/status badges and distinguishes unverified from user-verified
ok 76 - shows honest provenance/status badges and distinguishes unverified from user-verified
  ---
  duration_ms: 0.204054
  type: 'test'
  ...
# Subtest: confirmation signature changes when brand, preparation or nutrients change
ok 77 - confirmation signature changes when brand, preparation or nutrients change
  ---
  duration_ms: 0.529244
  type: 'test'
  ...
# Subtest: E54 performs no direct writes or destructive storage operations
ok 78 - E54 performs no direct writes or destructive storage operations
  ---
  duration_ms: 0.942761
  type: 'test'
  ...
# Subtest: E58 normaliza operaciones y campos auditados sin confiar en etiquetas arbitrarias
ok 79 - E58 normaliza operaciones y campos auditados sin confiar en etiquetas arbitrarias
  ---
  duration_ms: 2.01978
  type: 'test'
  ...
# Subtest: E58 produces readable before/after diffs and labels quality states in Spanish
ok 80 - E58 produces readable before/after diffs and labels quality states in Spanish
  ---
  duration_ms: 18.976748
  type: 'test'
  ...
# Subtest: E58 displays null and empty values as unknown rather than zero
ok 81 - E58 displays null and empty values as unknown rather than zero
  ---
  duration_ms: 0.352606
  type: 'test'
  ...
# Subtest: E58 reads only allowlisted audit fields through user-scoped persistence and bounded history
ok 82 - E58 reads only allowlisted audit fields through user-scoped persistence and bounded history
  ---
  duration_ms: 2.273157
  type: 'test'
  ...
# Subtest: E58 SQL uses owner-scoped RLS and denies direct client writes to the audit ledger
ok 83 - E58 SQL uses owner-scoped RLS and denies direct client writes to the audit ledger
  ---
  duration_ms: 0.662913
  type: 'test'
  ...
# Subtest: E58 postcheck covers RLS, read-only client privileges, anonymous denial and trigger state
ok 84 - E58 postcheck covers RLS, read-only client privileges, anonymous denial and trigger state
  ---
  duration_ms: 0.638433
  type: 'test'
  ...
# Subtest: E58 report and index expose per-food and global history controls
ok 85 - E58 report and index expose per-food and global history controls
  ---
  duration_ms: 1.920977
  type: 'test'
  ...
# Subtest: E59 history persistence is owner-scoped, bounded, stable-sorted and supports cursor/date filters
ok 86 - E59 history persistence is owner-scoped, bounded, stable-sorted and supports cursor/date filters
  ---
  duration_ms: 2.436438
  type: 'test'
  ...
# Subtest: E59 history UI exposes date filters, pagination and CSV export, with explicit loaded-record scope
ok 87 - E59 history UI exposes date filters, pagination and CSV export, with explicit loaded-record scope
  ---
  duration_ms: 1.124642
  type: 'test'
  ...
# Subtest: E59 CSV export quotes fields and mitigates spreadsheet formula injection
ok 88 - E59 CSV export quotes fields and mitigates spreadsheet formula injection
  ---
  duration_ms: 0.605038
  type: 'test'
  ...
# Subtest: E59 applied date ranges use local calendar boundaries and validate reversed dates
ok 89 - E59 applied date ranges use local calendar boundaries and validate reversed dates
  ---
  duration_ms: 2.256428
  type: 'test'
  ...
# Subtest: E13 groups nutritional detail and objectives without changing existing dynamic IDs
ok 90 - E13 groups nutritional detail and objectives without changing existing dynamic IDs
  ---
  duration_ms: 2.874957
  type: 'test'
  ...
# Subtest: E13 loads only after prior nutrition modules and E12 visual layer
ok 91 - E13 loads only after prior nutrition modules and E12 visual layer
  ---
  duration_ms: 0.907876
  type: 'test'
  ...
# Subtest: E13 CSS stays scoped to Alimentación and honors desktop/mobile breakpoints and accessibility
ok 92 - E13 CSS stays scoped to Alimentación and honors desktop/mobile breakpoints and accessibility
  ---
  duration_ms: 0.8265
  type: 'test'
  ...
# Subtest: E13 progressive script dynamically groups action buttons so modules may still append tools
ok 93 - E13 progressive script dynamically groups action buttons so modules may still append tools
  ---
  duration_ms: 0.494295
  type: 'test'
  ...
# E9 integrated reliability checks completed.
# Subtest: el diario E9 guarda y recupera un lote por cuenta y tipo de operación
ok 94 - el diario E9 guarda y recupera un lote por cuenta y tipo de operación
  ---
  duration_ms: 4.096197
  type: 'test'
  ...
# Subtest: el diario rechaza reanudar un lote con ámbito diferente
ok 95 - el diario rechaza reanudar un lote con ámbito diferente
  ---
  duration_ms: 1.564869
  type: 'test'
  ...
# Subtest: el diario no permite sobrescribir una operación pendiente con otra clave
ok 96 - el diario no permite sobrescribir una operación pendiente con otra clave
  ---
  duration_ms: 1.286241
  type: 'test'
  ...
# Subtest: solo se elimina del diario la operación identificada por la misma clave
ok 97 - solo se elimina del diario la operación identificada por la misma clave
  ---
  duration_ms: 1.440951
  type: 'test'
  ...
# Subtest: una instantánea multi-paso ilegible no se sobrescribe
ok 98 - una instantánea multi-paso ilegible no se sobrescribe
  ---
  duration_ms: 0.929623
  type: 'test'
  ...
# Subtest: la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
ok 99 - la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
  ---
  duration_ms: 0.332625
  type: 'test'
  ...
# Subtest: el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
ok 100 - el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
  ---
  duration_ms: 0.187534
  type: 'test'
  ...
# Subtest: la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
ok 101 - la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
  ---
  duration_ms: 3.351105
  type: 'test'
  ...
# Subtest: la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
ok 102 - la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
  ---
  duration_ms: 0.533518
  type: 'test'
  ...
# Subtest: si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
ok 103 - si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
  ---
  duration_ms: 2.113958
  type: 'test'
  ...
# Subtest: repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
ok 104 - repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
  ---
  duration_ms: 0.347363
  type: 'test'
  ...
# Subtest: al reabrir repetir día se recupera el origen y destino del diario local
ok 105 - al reabrir repetir día se recupera el origen y destino del diario local
  ---
  duration_ms: 0.246127
  type: 'test'
  ...
# Subtest: deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
ok 106 - deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
  ---
  duration_ms: 0.166727
  type: 'test'
  ...
# Subtest: los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
ok 107 - los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
  ---
  duration_ms: 0.998725
  type: 'test'
  ...
# Subtest: E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
ok 108 - E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
  ---
  duration_ms: 0.424511
  type: 'test'
  ...
# Subtest: E48 se carga después de E47 y queda aislada en recursos nuevos de Alimentación
ok 109 - E48 se carga después de E47 y queda aislada en recursos nuevos de Alimentación
  ---
  duration_ms: 3.78781
  type: 'test'
  ...
# Subtest: Consolida faltantes de varias recetas y no cuenta dos veces el stock compartido
ok 110 - Consolida faltantes de varias recetas y no cuenta dos veces el stock compartido
  ---
  duration_ms: 16.920557
  type: 'test'
  ...
# Subtest: El mismo lote compartido solo cubre una vez recetas distintas
ok 111 - El mismo lote compartido solo cubre una vez recetas distintas
  ---
  duration_ms: 1.462419
  type: 'test'
  ...
# Subtest: Prioriza requisitos de marca explícita antes de asignar stock a requisitos genéricos
ok 112 - Prioriza requisitos de marca explícita antes de asignar stock a requisitos genéricos
  ---
  duration_ms: 1.773878
  type: 'test'
  ...
# Subtest: No cuenta stock vencido, archivado ni incompatible por preparación como disponible
ok 113 - No cuenta stock vencido, archivado ni incompatible por preparación como disponible
  ---
  duration_ms: 1.865665
  type: 'test'
  ...
# Subtest: Mantiene ingredientes con cantidad desconocida separados para revisión
ok 114 - Mantiene ingredientes con cantidad desconocida separados para revisión
  ---
  duration_ms: 0.569466
  type: 'test'
  ...
# Subtest: Rechaza fechas inválidas y selecciones que ya no existen
ok 115 - Rechaza fechas inválidas y selecciones que ya no existen
  ---
  duration_ms: 1.448709
  type: 'test'
  ...
# Subtest: Exporta CSV escapando separadores y genera un resumen de solo lectura
ok 116 - Exporta CSV escapando separadores y genera un resumen de solo lectura
  ---
  duration_ms: 1.813505
  type: 'test'
  ...
# Subtest: E49 carga una sola vez el planificador actualizado y sus estilos nuevos
ok 117 - E49 carga una sola vez el planificador actualizado y sus estilos nuevos
  ---
  duration_ms: 3.322072
  type: 'test'
  ...
# Subtest: Reduce cantidades según las porciones objetivo y registra rendimiento original
ok 118 - Reduce cantidades según las porciones objetivo y registra rendimiento original
  ---
  duration_ms: 2.905686
  type: 'test'
  ...
# Subtest: Aumenta cantidades proporcionalmente al preparar más porciones
ok 119 - Aumenta cantidades proporcionalmente al preparar más porciones
  ---
  duration_ms: 0.6748
  type: 'test'
  ...
# Subtest: Marca de forma explícita cuando falta el rendimiento guardado
ok 120 - Marca de forma explícita cuando falta el rendimiento guardado
  ---
  duration_ms: 0.830433
  type: 'test'
  ...
# Subtest: Rechaza porciones vacías, fuera de rango y escalas extremas
ok 121 - Rechaza porciones vacías, fuera de rango y escalas extremas
  ---
  duration_ms: 1.44282
  type: 'test'
  ...
# Subtest: Mantiene nutrientes/cantidades desconocidos como desconocidos al escalar
ok 122 - Mantiene nutrientes/cantidades desconocidos como desconocidos al escalar
  ---
  duration_ms: 12.539493
  type: 'test'
  ...
# Subtest: La exportación incluye el objetivo y la base de porciones sin alterar los faltantes consolidados
ok 123 - La exportación incluye el objetivo y la base de porciones sin alterar los faltantes consolidados
  ---
  duration_ms: 0.736775
  type: 'test'
  ...
# Subtest: E50/E51 carga recursos con la versión correcta y añade el puente solo a Alimentación
ok 124 - E50/E51 carga recursos con la versión correcta y añade el puente solo a Alimentación
  ---
  duration_ms: 3.512616
  type: 'test'
  ...
# Subtest: Convierte faltantes de varias recetas en filas y consolida ingredientes equivalentes
ok 125 - Convierte faltantes de varias recetas en filas y consolida ingredientes equivalentes
  ---
  duration_ms: 13.364184
  type: 'test'
  ...
# Subtest: Un ingrediente desconocido de una receta hace que el total consolidado requiera revisión
ok 126 - Un ingrediente desconocido de una receta hace que el total consolidado requiera revisión
  ---
  duration_ms: 0.731991
  type: 'test'
  ...
# Subtest: Descarta valores incompatibles con los límites de la tabla sin truncar nombres ni marcas
ok 127 - Descarta valores incompatibles con los límites de la tabla sin truncar nombres ni marcas
  ---
  duration_ms: 0.252935
  type: 'test'
  ...
# Subtest: No mezcla productos de otra marca, preparación o unidad no convertible
ok 128 - No mezcla productos de otra marca, preparación o unidad no convertible
  ---
  duration_ms: 0.870795
  type: 'test'
  ...
# Subtest: Vista previa preserva productos existentes y archivados: solo propone nuevas filas
ok 129 - Vista previa preserva productos existentes y archivados: solo propone nuevas filas
  ---
  duration_ms: 0.867415
  type: 'test'
  ...
# Subtest: Sin faltantes nuevos, la vista previa no propone escritura ni revive productos archivados
ok 130 - Sin faltantes nuevos, la vista previa no propone escritura ni revive productos archivados
  ---
  duration_ms: 0.388288
  type: 'test'
  ...
# Subtest: El código de confirmación usa inserción protegida, nunca upsert/update de productos existentes
ok 131 - El código de confirmación usa inserción protegida, nunca upsert/update de productos existentes
  ---
  duration_ms: 0.378205
  type: 'test'
  ...
# Subtest: Auditoría E50 es de solo lectura y consulta políticas, RLS y privilegios
ok 132 - Auditoría E50 es de solo lectura y consulta políticas, RLS y privilegios
  ---
  duration_ms: 0.473481
  type: 'test'
  ...
# Subtest: E50 deja claro que el CSV anterior solo verificó índices, no seguridad RLS
ok 133 - E50 deja claro que el CSV anterior solo verificó índices, no seguridad RLS
  ---
  duration_ms: 1.028213
  type: 'test'
  ...
# Subtest: E57 convierte valores por porción a valores por 100 g sin alterar el resultado de base
ok 134 - E57 convierte valores por porción a valores por 100 g sin alterar el resultado de base
  ---
  duration_ms: 2.994814
  type: 'test'
  ...
# Subtest: E57 keeps an undisclosed nutrient as unknown for this source and does not turn it into zero
ok 135 - E57 keeps an undisclosed nutrient as unknown for this source and does not turn it into zero
  ---
  duration_ms: 0.290392
  type: 'test'
  ...
# Subtest: E57 blocks blank, negative, non-numeric and implausibly high normalized values
ok 136 - E57 blocks blank, negative, non-numeric and implausibly high normalized values
  ---
  duration_ms: 0.656587
  type: 'test'
  ...
# Subtest: E57 normalizes decimal comma, preserves explicit zero and rejects unsafe source URLs
ok 137 - E57 normalizes decimal comma, preserves explicit zero and rejects unsafe source URLs
  ---
  duration_ms: 0.902851
  type: 'test'
  ...
# Subtest: E57 surfaces energy/macronutrient disagreement before allowing correction
ok 138 - E57 surfaces energy/macronutrient disagreement before allowing correction
  ---
  duration_ms: 0.416971
  type: 'test'
  ...
# Subtest: E57 persistence method uses owner scope, exact reviewed snapshot and conditional updated_at write
ok 139 - E57 persistence method uses owner scope, exact reviewed snapshot and conditional updated_at write
  ---
  duration_ms: 1.982163
  type: 'test'
  ...
# Subtest: E57 is wired into the review workbench without introducing a SQL migration
ok 140 - E57 is wired into the review workbench without introducing a SQL migration
  ---
  duration_ms: 1.900844
  type: 'test'
  ...
# Subtest: E16 loads strictly after E15 and introduces only its scoped runtime and stylesheet
ok 141 - E16 loads strictly after E15 and introduces only its scoped runtime and stylesheet
  ---
  duration_ms: 2.773594
  type: 'test'
  ...
# Subtest: E16 derives visible summary pills from existing nutritional metadata without persistence calls
ok 142 - E16 derives visible summary pills from existing nutritional metadata without persistence calls
  ---
  duration_ms: 1.13769
  type: 'test'
  ...
# Subtest: E16 keeps the E15 detail disclosure, compact labels and accessible action names
ok 143 - E16 keeps the E15 detail disclosure, compact labels and accessible action names
  ---
  duration_ms: 0.281794
  type: 'test'
  ...
# Subtest: E16 CSS is scoped to Alimentación and supports keyboard, reduced motion, forced colors and touch
ok 144 - E16 CSS is scoped to Alimentación and supports keyboard, reduced motion, forced colors and touch
  ---
  duration_ms: 1.409328
  type: 'test'
  ...
# Subtest: genera una clave UUID estable para identificar el intento de guardado
ok 145 - genera una clave UUID estable para identificar el intento de guardado
  ---
  duration_ms: 4.058813
  type: 'test'
  ...
# Subtest: guarda y recupera el borrador por cuenta y día
ok 146 - guarda y recupera el borrador por cuenta y día
  ---
  duration_ms: 3.531261
  type: 'test'
  ...
# Subtest: no permite sobrescribir un intento pendiente con otra clave
ok 147 - no permite sobrescribir un intento pendiente con otra clave
  ---
  duration_ms: 4.263298
  type: 'test'
  ...
# Subtest: rechaza borrar un intento con una clave diferente
ok 148 - rechaza borrar un intento con una clave diferente
  ---
  duration_ms: 1.051244
  type: 'test'
  ...
# Subtest: borra solo el intento confirmado con la misma clave
ok 149 - borra solo el intento confirmado con la misma clave
  ---
  duration_ms: 1.339623
  type: 'test'
  ...
# Subtest: rechaza un borrador que pertenezca a otra cuenta o día
ok 150 - rechaza un borrador que pertenezca a otra cuenta o día
  ---
  duration_ms: 0.773404
  type: 'test'
  ...
# Subtest: no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
ok 151 - no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
  ---
  duration_ms: 1.07296
  type: 'test'
  ...
# Subtest: el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
ok 152 - el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
  ---
  duration_ms: 0.317177
  type: 'test'
  ...
# Subtest: el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
ok 153 - el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
  ---
  duration_ms: 0.517477
  type: 'test'
  ...
# Subtest: un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
ok 154 - un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
  ---
  duration_ms: 1.777728
  type: 'test'
  ...
# Subtest: no se puede cerrar el diálogo mientras el guardado está en curso
ok 155 - no se puede cerrar el diálogo mientras el guardado está en curso
  ---
  duration_ms: 0.31642
  type: 'test'
  ...
# Subtest: si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
ok 156 - si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
  ---
  duration_ms: 0.44015
  type: 'test'
  ...
# Subtest: el HTML incluye el helper E8 una única vez
ok 157 - el HTML incluye el helper E8 una única vez
  ---
  duration_ms: 0.201437
  type: 'test'
  ...
# Subtest: la migración es aditiva, exige RLS y crea el índice único
ok 158 - la migración es aditiva, exige RLS y crea el índice único
  ---
  duration_ms: 0.677779
  type: 'test'
  ...
# Subtest: el postcheck es de solo lectura y revisa la unicidad y los permisos
ok 159 - el postcheck es de solo lectura y revisa la unicidad y los permisos
  ---
  duration_ms: 0.964306
  type: 'test'
  ...
# Subtest: E45 carga después de E44 y no requiere cambiar el builder de Entrenamiento
ok 160 - E45 carga después de E44 y no requiere cambiar el builder de Entrenamiento
  ---
  duration_ms: 2.640546
  type: 'test'
  ...
# Subtest: E45 tiene contratos de validación, límite y datos seguros antes de guardar/reusar
ok 161 - E45 tiene contratos de validación, límite y datos seguros antes de guardar/reusar
  ---
  duration_ms: 0.275151
  type: 'test'
  ...
# Subtest: E45 conserva los nutrientes desconocidos como null y no inventa ceros
ok 162 - E45 conserva los nutrientes desconocidos como null y no inventa ceros
  ---
  duration_ms: 0.367061
  type: 'test'
  ...
# Subtest: E45 ofrece alta y borrado, comprueba confirmación del servidor y controla cambios de cuenta
ok 163 - E45 ofrece alta y borrado, comprueba confirmación del servidor y controla cambios de cuenta
  ---
  duration_ms: 1.601685
  type: 'test'
  ...
# Subtest: E45 muestra estados vacíos y errores de migración sin bloquear otras funciones
ok 164 - E45 muestra estados vacíos y errores de migración sin bloquear otras funciones
  ---
  duration_ms: 0.707733
  type: 'test'
  ...
# Subtest: E45 migration provides account isolation, bounded JSON snapshots and least privilege
ok 165 - E45 migration provides account isolation, bounded JSON snapshots and least privilege
  ---
  duration_ms: 0.48453
  type: 'test'
  ...
# Subtest: Todos los recursos locales declarados en index.html existen
ok 166 - Todos los recursos locales declarados en index.html existen
  ---
  duration_ms: 6.08977
  type: 'test'
  ...
# Subtest: E17 loads after E16 and adds exactly one scoped runtime and stylesheet
ok 167 - E17 loads after E16 and adds exactly one scoped runtime and stylesheet
  ---
  duration_ms: 2.382695
  type: 'test'
  ...
# Subtest: E17 gives visual feedback only for confirmed saved meals and respects account ownership
ok 168 - E17 gives visual feedback only for confirmed saved meals and respects account ownership
  ---
  duration_ms: 0.535269
  type: 'test'
  ...
# Subtest: E17 adds tactile and state feedback without replacing existing button handlers
ok 169 - E17 adds tactile and state feedback without replacing existing button handlers
  ---
  duration_ms: 0.61437
  type: 'test'
  ...
# Subtest: E17 restores keyboard focus after a confirmed meal deletion when possible
ok 170 - E17 restores keyboard focus after a confirmed meal deletion when possible
  ---
  duration_ms: 0.340219
  type: 'test'
  ...
# Subtest: E17 CSS keeps motion and focus treatment scoped to Nutrition
ok 171 - E17 CSS keeps motion and focus treatment scoped to Nutrition
  ---
  duration_ms: 0.506588
  type: 'test'
  ...
# OK - la migración es transaccional y falla antes de cambiar permisos si falta el esquema/policy
# OK - revoca privilegios existentes, también los heredados por PUBLIC y anon
# OK - el catálogo solo concede lectura a authenticated
# OK - las tablas personales conceden solo CRUD
# OK - no revoca ni modifica los privilegios directos de service_role
# OK - verifica los privilegios efectivos y fuerza rollback si persiste un privilegio excesivo
# OK - no cambia filas ni elimina policies, funciones, tablas o índices
# Privilegios mínimos D2: 7 pruebas estáticas aprobadas.
# Subtest: tests/nutrition-minimum-privileges-d2.test.cjs
ok 23 - tests/nutrition-minimum-privileges-d2.test.cjs
  ---
  duration_ms: 51.517495
  type: 'test'
  ...
# ✓ E6 carga la hoja responsive después de los estilos de Alimentación
# ✓ La nueva hoja se limita a Alimentación y sus diálogos nutricionales
# ✓ Los rótulos nutricionales pueden envolver texto en pantallas estrechas
# ✓ La grilla de días no depende de desplazamiento horizontal en móvil
# ✓ Las pestañas de comida pueden ajustarse sin desbordar texto
# ✓ Los controles interactivos importantes alcanzan al menos 44 px en móvil
# ✓ Los campos de formulario usan 16 px para evitar zoom automático en Safari iOS
# ✓ Los formularios principales usan áreas seguras y altura del viewport dinámico
# ✓ La cabecera del editor permanece disponible al recorrer formularios largos
# ✓ Los diálogos secundarios contemplan pantalla apaisada
# ✓ E6 conserva movimiento reducido y modo de colores forzados
# ✓ El HTML conserva la estructura principal de Alimentación y no añade scripts nuevos
# ✓ Los diálogos de comida y objetivos tienen nombre accesible y modalidad declarada
# ✓ Los campos de objetivos quedan asociados a sus etiquetas
# ✓ La acción de guardar permanece legible sobre un fondo opaco en el formulario móvil
# ✓ Las áreas de toque siguen siendo amplias en dispositivos táctiles tipo tableta
# ✓ El botón Guardar objetivos queda dentro de una barra accesible en móvil
# ✓ El botón flotante global no tapa las tarjetas de Alimentación en móvil
# ✓ Los formularios siguen ofreciendo guardar y cerrar en móviles apaisados
# ✓ La hoja móvil no cambia el layout global ni define reglas fuera de Alimentación
# E6: 20 pruebas aprobadas.
# Subtest: tests/nutrition-mobile-accessibility-e6.test.cjs
ok 24 - tests/nutrition-mobile-accessibility-e6.test.cjs
  ---
  duration_ms: 53.616236
  type: 'test'
  ...
# Subtest: E46 se carga después de E45 y limita los archivos nuevos a Alimentación
ok 174 - E46 se carga después de E45 y limita los archivos nuevos a Alimentación
  ---
  duration_ms: 3.19411
  type: 'test'
  ...
# Subtest: E46 usa coincidencias exactas y convierte kg a g sin confundir preparación
ok 175 - E46 usa coincidencias exactas y convierte kg a g sin confundir preparación
  ---
  duration_ms: 1.458549
  type: 'test'
  ...
# Subtest: E46 agrega ingredientes repetidos y no cuenta dos veces la misma existencia
ok 176 - E46 agrega ingredientes repetidos y no cuenta dos veces la misma existencia
  ---
  duration_ms: 1.533203
  type: 'test'
  ...
# Subtest: E46 informa recetas disponibles cuando las existencias compatibles alcanzan
ok 177 - E46 informa recetas disponibles cuando las existencias compatibles alcanzan
  ---
  duration_ms: 0.478928
  type: 'test'
  ...
# Subtest: E46 nunca presenta como disponible una receta con cantidad o unidad desconocida
ok 178 - E46 nunca presenta como disponible una receta con cantidad o unidad desconocida
  ---
  duration_ms: 1.299905
  type: 'test'
  ...
# Subtest: E46 asigna stock con marca primero y evita reutilizar la misma cantidad para dos requisitos
ok 179 - E46 asigna stock con marca primero y evita reutilizar la misma cantidad para dos requisitos
  ---
  duration_ms: 0.409753
  type: 'test'
  ...
# ✓ Convierte kg a g sin mezclar magnitudes y calcula el faltante parcial
# ✓ El inventario que cubre todo el requerimiento elimina el producto de compras
# ✓ No deduce stock vencido ni artículos archivados
# ✓ Mantiene separados crudo, cocido, marca y dimensiones de unidad
# ✓ No inventa faltantes numéricos cuando la cantidad o la unidad son desconocidas
# ✓ Normaliza nombres y unidades habituales del español sin forzar unidades incompatibles
# ✓ La lista de compras consulta stock antes de guardar y ofrece registrar compras en la despensa
# ✓ El descuento confirmado usa RPC transaccional y la comida planificada queda protegida contra doble uso
# ✓ La migración limita acceso a filas propias y cambios de existencias mediante funciones protegidas
# ✓ El postcheck es estrictamente de solo lectura
# ✓ El HTML carga la despensa dentro de Alimentación y antes de uso interactivo, con CSS aislado y móvil
# Etapa E3: 11 pruebas aprobadas.
# Subtest: tests/nutrition-pantry-stage-e3.test.cjs
ok 26 - tests/nutrition-pantry-stage-e3.test.cjs
  ---
  duration_ms: 61.671234
  type: 'test'
  ...
# E11 premium dashboard checks completed.
# Subtest: E11 loads after the established nutrition styles without duplicate references
ok 181 - E11 loads after the established nutrition styles without duplicate references
  ---
  duration_ms: 1.162322
  type: 'test'
  ...
# Subtest: E11 defines dedicated light and dark design tokens scoped to Nutrition
ok 182 - E11 defines dedicated light and dark design tokens scoped to Nutrition
  ---
  duration_ms: 0.411138
  type: 'test'
  ...
# Subtest: primary action, save status and plan-versus-consumed hierarchy are explicit
ok 183 - primary action, save status and plan-versus-consumed hierarchy are explicit
  ---
  duration_ms: 0.224845
  type: 'test'
  ...
# Subtest: responsive rules keep day, meal, summary and action controls usable
ok 184 - responsive rules keep day, meal, summary and action controls usable
  ---
  duration_ms: 0.228982
  type: 'test'
  ...
# Subtest: shared navigation receives scoped styles only while Nutrition is active
ok 185 - shared navigation receives scoped styles only while Nutrition is active
  ---
  duration_ms: 0.571316
  type: 'test'
  ...
# Subtest: accessibility preferences are preserved
ok 186 - accessibility preferences are preserved
  ---
  duration_ms: 2.046597
  type: 'test'
  ...
# E10 professional finish checks completed.
# Subtest: E10 se carga después de los ajustes E6 y E7
ok 187 - E10 se carga después de los ajustes E6 y E7
  ---
  duration_ms: 4.033995
  type: 'test'
  ...
# Subtest: el sistema visual incluye tema oscuro y tema claro
ok 188 - el sistema visual incluye tema oscuro y tema claro
  ---
  duration_ms: 2.243768
  type: 'test'
  ...
# Subtest: los estados de sincronización diferencian guardado, pendiente, advertencia y error
ok 189 - los estados de sincronización diferencian guardado, pendiente, advertencia y error
  ---
  duration_ms: 0.700889
  type: 'test'
  ...
# Subtest: controles y tarjetas tienen foco visible y estados activos explícitos
ok 190 - controles y tarjetas tienen foco visible y estados activos explícitos
  ---
  duration_ms: 0.291863
  type: 'test'
  ...
# Subtest: la capa visual respeta movimiento reducido y alto contraste
ok 191 - la capa visual respeta movimiento reducido y alto contraste
  ---
  duration_ms: 0.664457
  type: 'test'
  ...
# Subtest: la hoja no redefine estilos globales de secciones ajenas
ok 192 - la hoja no redefine estilos globales de secciones ajenas
  ---
  duration_ms: 1.373989
  type: 'test'
  ...
# ✓ Una cantidad guardada en gramos se reutiliza con el mismo valor
# ✓ Se conserva una unidad ml solo si existe densidad válida
# ✓ Unidad y porción requieren equivalencia positiva a gramos
# ✓ Los nutrientes incompletos impiden el atajo de agregar
# ✓ Un estado de calidad incompleto bloquea el atajo incluso si falta la lista detallada
# ✓ Las cantidades inválidas o desmesuradas se rechazan
# ✓ Los registros antiguos con unidad de última operación ausente no se reinterpretan
# ✓ El HTML declara un estado accesible para confirmar el registro rápido
# ✓ La tarjeta ofrece elegir cantidad y agregar rápidamente con unidad explícita
# ✓ Los accesos conservan procedencia y marcadores de nutrientes faltantes
# ✓ El módulo vuelve a leer el almacén de la cuenta activa al mostrar la app
# ✓ Los botones del atajo cumplen mínimo táctil de 44 px y estados de foco
# E7: 12 pruebas aprobadas.
# Subtest: tests/nutrition-quick-registration-e7.test.cjs
ok 29 - tests/nutrition-quick-registration-e7.test.cjs
  ---
  duration_ms: 94.273204
  type: 'test'
  ...
# Subtest: E52 queda cargada una sola vez junto con el CSS y la migración en el proyecto
ok 194 - E52 queda cargada una sola vez junto con el CSS y la migración en el proyecto
  ---
  duration_ms: 2.862008
  type: 'test'
  ...
# Subtest: Escala cantidades según porciones con rendimiento base guardado
ok 195 - Escala cantidades según porciones con rendimiento base guardado
  ---
  duration_ms: 12.240998
  type: 'test'
  ...
# Subtest: Convierte kg a g y l a ml al estimar existencias sin cambiar la despensa original
ok 196 - Convierte kg a g y l a ml al estimar existencias sin cambiar la despensa original
  ---
  duration_ms: 0.760715
  type: 'test'
  ...
# Subtest: No cuenta lotes vencidos, archivados ni con preparación incompatible
ok 197 - No cuenta lotes vencidos, archivados ni con preparación incompatible
  ---
  duration_ms: 0.384301
  type: 'test'
  ...
# Subtest: Ingredientes repetidos comparten el stock: no cuentan el mismo lote dos veces
ok 198 - Ingredientes repetidos comparten el stock: no cuentan el mismo lote dos veces
  ---
  duration_ms: 0.999848
  type: 'test'
  ...
# Subtest: Mantiene cantidades desconocidas para revisión y bloquea si todos los ingredientes son inválidos
ok 199 - Mantiene cantidades desconocidas para revisión y bloquea si todos los ingredientes son inválidos
  ---
  duration_ms: 0.326985
  type: 'test'
  ...
# Subtest: Rechaza fechas inválidas, porciones fuera de rango y factores extremos
ok 200 - Rechaza fechas inválidas, porciones fuera de rango y factores extremos
  ---
  duration_ms: 0.778524
  type: 'test'
  ...
# Subtest: El normalizador coincide con las unidades comunes de Supabase
ok 201 - El normalizador coincide con las unidades comunes de Supabase
  ---
  duration_ms: 0.165619
  type: 'test'
  ...
# Subtest: La migración mantiene la operación transaccional e idempotente y enlaza movimientos
ok 202 - La migración mantiene la operación transaccional e idempotente y enlaza movimientos
  ---
  duration_ms: 2.137802
  type: 'test'
  ...
# Subtest: E25 recipe calculation labels an explicitly missing macro instead of treating it as zero
ok 203 - E25 recipe calculation labels an explicitly missing macro instead of treating it as zero
  ---
  duration_ms: 11.07759
  type: 'test'
  ...
# Subtest: E25 keeps an explicitly verified zero valid and tracks fiber completeness separately
ok 204 - E25 keeps an explicitly verified zero valid and tracks fiber completeness separately
  ---
  duration_ms: 4.26514
  type: 'test'
  ...
# Subtest: E25 preserves quantity conversion errors instead of fabricating recipe macros
ok 205 - E25 preserves quantity conversion errors instead of fabricating recipe macros
  ---
  duration_ms: 2.342006
  type: 'test'
  ...
# Subtest: E25 weekly plan snapshots scale known nutrient totals and preserve missing-metric flags
ok 206 - E25 weekly plan snapshots scale known nutrient totals and preserve missing-metric flags
  ---
  duration_ms: 11.111697
  type: 'test'
  ...
# Subtest: E25 recipe editor has explicit incomplete-data labels and reversible ingredient removal
ok 207 - E25 recipe editor has explicit incomplete-data labels and reversible ingredient removal
  ---
  duration_ms: 3.837067
  type: 'test'
  ...
# Subtest: E53 está integrado solo al editor de recetas y su CSS queda delimitado al modal
ok 208 - E53 está integrado solo al editor de recetas y su CSS queda delimitado al modal
  ---
  duration_ms: 1.9488
  type: 'test'
  ...
# Subtest: calculates per-serving nutrients and weight without changing recipe totals
ok 209 - calculates per-serving nutrients and weight without changing recipe totals
  ---
  duration_ms: 1.868256
  type: 'test'
  ...
# Subtest: keeps unknown nutrient fields unknown instead of displaying technical zero as true data
ok 210 - keeps unknown nutrient fields unknown instead of displaying technical zero as true data
  ---
  duration_ms: 1.614407
  type: 'test'
  ...
# Subtest: blocks invalid recipe names, servings, time and finish weight
ok 211 - blocks invalid recipe names, servings, time and finish weight
  ---
  duration_ms: 22.115964
  type: 'test'
  ...
# Subtest: blocks recipe with no ingredients or unknown mass conversion
ok 212 - blocks recipe with no ingredients or unknown mass conversion
  ---
  duration_ms: 0.627112
  type: 'test'
  ...
# Subtest: warns, but does not block, if preparation instructions are absent
ok 213 - warns, but does not block, if preparation instructions are absent
  ---
  duration_ms: 0.259388
  type: 'test'
  ...
# Subtest: warns on unspecified preparation and possible duplicate ingredients without merging them
ok 214 - warns on unspecified preparation and possible duplicate ingredients without merging them
  ---
  duration_ms: 0.253676
  type: 'test'
  ...
# Subtest: large measured-weight discrepancy is advisory only and identifies the possible cause
ok 215 - large measured-weight discrepancy is advisory only and identifies the possible cause
  ---
  duration_ms: 0.4226
  type: 'test'
  ...
# Subtest: limits step count, step length and quantity bounds to server-compatible values
ok 216 - limits step count, step length and quantity bounds to server-compatible values
  ---
  duration_ms: 0.481216
  type: 'test'
  ...
# Subtest: uses readable status severity and localized labels in the recipe review
ok 217 - uses readable status severity and localized labels in the recipe review
  ---
  duration_ms: 1.580105
  type: 'test'
  ...
# ✓ La migración agrega instrucciones, tiempos y vínculo de variante sin eliminar datos previos
# ✓ La base limita minutos, tipo de lista, cantidad de pasos y longitud de cada paso en servidor
# ✓ Una variante no puede apuntar a sí misma ni a una receta de otra cuenta
# ✓ El historial guarda una instantánea de ingredientes, pasos, tiempos y nutrición
# ✓ La tabla de historial tiene RLS y el cliente autenticado recibe solo SELECT directo
# ✓ El registro de preparación es RPC SECURITY DEFINER con comprobación explícita de usuario y receta propia
# ✓ La clave idempotente evita duplicar preparaciones al reintentar una respuesta incierta
# ✓ El postcheck no modifica la base de datos
# ✓ El módulo de persistencia valida los pasos y tiempos antes de guardar la receta
# ✓ El registro de preparación envía una solicitud autenticada al RPC y valida fecha, peso y porciones
# ✓ La interfaz incluye pasos, tiempos, variante separada y registro de tandas
# ✓ El modo de cocina avanza, retrocede y solicita Wake Lock cuando el navegador lo admite
# ✓ El historial presenta los valores de la instantánea y conserva preparaciones tras editar o borrar la receta
# ✓ El modo de cocina y sus controles tienen estilos adaptables, foco visible y movimiento reducido
# ✓ La acción para guardar una receta se enlaza una sola vez
# ✓ El módulo de persistencia se inicializa en un contexto aislado
# ✓ Prueba dinámica: guardar receta conserva pasos, tiempos y vínculo de variante
# ✓ Prueba dinámica: una receta con más de 40 pasos es rechazada antes de escribir
# ✓ Prueba dinámica: se rechaza una fecha inexistente sin llamar a Supabase
# ✓ Prueba dinámica: registrar preparación envía al RPC los datos validados y la clave idempotente
# ✓ Prueba dinámica: el historial filtra por usuario y receta
# Etapa E4A: 21 pruebas aprobadas.
# Subtest: tests/nutrition-recipes-advanced-e4.test.cjs
ok 33 - tests/nutrition-recipes-advanced-e4.test.cjs
  ---
  duration_ms: 62.412698
  type: 'test'
  ...
# Subtest: rechaza un formato ajeno antes de hacer consultas o escrituras
ok 219 - rechaza un formato ajeno antes de hacer consultas o escrituras
  ---
  duration_ms: 6.833212
  type: 'test'
  ...
# Subtest: bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
ok 220 - bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
  ---
  duration_ms: 2.76536
  type: 'test'
  ...
# Subtest: restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
ok 221 - restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
  ---
  duration_ms: 5.52259
  type: 'test'
  ...
# Subtest: valida formato y versión del respaldo cuando Alimentación está seleccionada
ok 222 - valida formato y versión del respaldo cuando Alimentación está seleccionada
  ---
  duration_ms: 1.276335
  type: 'test'
  ...
# Subtest: la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
ok 223 - la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
  ---
  duration_ms: 0.999798
  type: 'test'
  ...
# Subtest: carga el historial importado antes de limpiar las filas históricas originales
ok 224 - carga el historial importado antes de limpiar las filas históricas originales
  ---
  duration_ms: 0.276911
  type: 'test'
  ...
# Subtest: la exportación siempre serializa la cola pendiente como objeto
ok 225 - la exportación siempre serializa la cola pendiente como objeto
  ---
  duration_ms: 0.245653
  type: 'test'
  ...
# Subtest: la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
ok 226 - la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
  ---
  duration_ms: 0.453981
  type: 'test'
  ...
# Subtest: la paginación de IDs que protege el reemplazo usa un orden estable
ok 227 - la paginación de IDs que protege el reemplazo usa un orden estable
  ---
  duration_ms: 1.263636
  type: 'test'
  ...
# Subtest: la edición conserva la sintaxis JavaScript
ok 228 - la edición conserva la sintaxis JavaScript
  ---
  duration_ms: 51.652163
  type: 'test'
  ...
# Subtest: E24 loads exactly once after E23 and stays an incremental Alimentación layer
ok 229 - E24 loads exactly once after E23 and stays an incremental Alimentación layer
  ---
  duration_ms: 2.457205
  type: 'test'
  ...
# Subtest: E24 protects close, cancel, backdrop, Escape and navigation when changes are unsaved
ok 230 - E24 protects close, cancel, backdrop, Escape and navigation when changes are unsaved
  ---
  duration_ms: 0.621729
  type: 'test'
  ...
# Subtest: E24 validates quantities and blocks saving invalid values instead of silently clamping them
ok 231 - E24 validates quantities and blocks saving invalid values instead of silently clamping them
  ---
  duration_ms: 0.738435
  type: 'test'
  ...
# Subtest: E24 supports undo for ingredient removals and confirms clearing the entire draft
ok 232 - E24 supports undo for ingredient removals and confirms clearing the entire draft
  ---
  duration_ms: 1.971428
  type: 'test'
  ...
# Subtest: E24 is presentation and interaction only: no database mutations, SQL changes or shared workout edits
ok 233 - E24 is presentation and interaction only: no database mutations, SQL changes or shared workout edits
  ---
  duration_ms: 0.945397
  type: 'test'
  ...
# ✓ recognizes an archived generated row with identity and scope
# ✓ does not classify active generated rows as archived
# ✓ does not offer recovery for manual/incomplete rows
# ✓ allows editing an active, unpurchased manual product
# ✓ prevents editing generated products
# ✓ prevents editing purchased or archived products
# ✓ requires a record id and account/week scope for editing
# ✓ index loads E28 module cache version and recovery stylesheet
# ✓ editor and archived list expose accessible labels
# ✓ uses optimistic updated_at filters for both mutation workflows
# ✓ archive and edit interactions are locked during review/sync
# ✓ CSS supports keyboard focus, mobile layout and forced colors
# E28 shopping recovery: 12 tests passed.
# Subtest: tests/nutrition-shopping-recovery-e28.test.cjs
ok 37 - tests/nutrition-shopping-recovery-e28.test.cjs
  ---
  duration_ms: 54.10204
  type: 'test'
  ...
# E27 shopping review/reconciliation: 13 tests passed.
# Subtest: tests/nutrition-shopping-review-e27.test.cjs
ok 38 - tests/nutrition-shopping-review-e27.test.cjs
  ---
  duration_ms: 64.047958
  type: 'test'
  ...
# ✓ resume cantidades reales, avance y pendientes sin contar registros archivados
# ✓ devuelve 0% cuando la lista está vacía
# ✓ busca sin distinguir mayúsculas ni tildes y respeta marca/categoría
# ✓ filtra solo pendientes y comprados sin cambiar los datos originales
# ✓ combina búsqueda, estado y categoría como filtros AND
# ✓ no considera conocida una cantidad ausente, negativa o no numérica
# ✓ limpia bien filtros desconocidos sin ocultar productos activos
# ✓ index carga la versión E26 del módulo y la hoja de estilos dedicada
# E26 shopping workflow: 8 pruebas aprobadas.
# Subtest: tests/nutrition-shopping-workflow-e26.test.cjs
ok 39 - tests/nutrition-shopping-workflow-e26.test.cjs
  ---
  duration_ms: 65.838651
  type: 'test'
  ...
# Subtest: serializa dos guardados de detalle para la misma comida y no duplica filas
ok 237 - serializa dos guardados de detalle para la misma comida y no duplica filas
  ---
  duration_ms: 38.662285
  type: 'test'
  ...
# Subtest: aborta después de un cambio de cuenta y no escribe en la cuenta nueva
ok 238 - aborta después de un cambio de cuenta y no escribe en la cuenta nueva
  ---
  duration_ms: 33.145008
  type: 'test'
  ...
# Subtest: un fallo de inserción no deja una fila nueva parcialmente persistida
ok 239 - un fallo de inserción no deja una fila nueva parcialmente persistida
  ---
  duration_ms: 1.192659
  type: 'test'
  ...
# Subtest: el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
ok 240 - el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
  ---
  duration_ms: 5.707695
  type: 'test'
  ...
# Subtest: la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
ok 241 - la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
  ---
  duration_ms: 1.526185
  type: 'test'
  ...
# Subtest: la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
ok 242 - la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
  ---
  duration_ms: 0.592818
  type: 'test'
  ...
# Subtest: Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
ok 243 - Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
  ---
  duration_ms: 1.096213
  type: 'test'
  ...
# Subtest: editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
ok 244 - editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
  ---
  duration_ms: 2.095891
  type: 'test'
  ...
# Subtest: el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
ok 245 - el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
  ---
  duration_ms: 4.734242
  type: 'test'
  ...
# Subtest: el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
ok 246 - el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
  ---
  duration_ms: 2.585214
  type: 'test'
  ...
# Subtest: editar una receta actualiza su fila y recalcula los valores por 100 g
ok 247 - editar una receta actualiza su fila y recalcula los valores por 100 g
  ---
  duration_ms: 5.245489
  type: 'test'
  ...
# Subtest: la migración prevalidada no modifica filas de usuario
ok 248 - la migración prevalidada no modifica filas de usuario
  ---
  duration_ms: 2.384833
  type: 'test'
  ...
# Subtest: reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
ok 249 - reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
  ---
  duration_ms: 0.398234
  type: 'test'
  ...
# Subtest: solo elimina guards redundantes si son idénticos a su policy canónica
ok 250 - solo elimina guards redundantes si son idénticos a su policy canónica
  ---
  duration_ms: 0.319271
  type: 'test'
  ...
# Subtest: la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
ok 251 - la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
  ---
  duration_ms: 0.307758
  type: 'test'
  ...
# Subtest: el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
ok 252 - el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
  ---
  duration_ms: 0.35911
  type: 'test'
  ...
# Subtest: el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
ok 253 - el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
  ---
  duration_ms: 0.239888
  type: 'test'
  ...
# Subtest: el preflight trata food_catalog como catálogo de solo lectura
ok 254 - el preflight trata food_catalog como catálogo de solo lectura
  ---
  duration_ms: 2.360012
  type: 'test'
  ...
# Etapa B2: 20 pruebas aprobadas.
# OK - 100 g equivale a 100 g
# OK - 100 ml usa densidad explícita y no asume 1 g/ml
# OK - una unidad usa gramos por unidad explícitos
# OK - una porción usa su propio peso por porción explícito
# OK - un peso de unidad no se reutiliza como peso de porción
# OK - un peso de porción no se reutiliza como peso de unidad
# OK - sin densidad no convierte ml
# OK - sin peso por unidad no convierte unidad
# OK - snapshot conserva gramos, densidad y estado
# OK - nombre explicito arroz cocido detecta estado cocido
# OK - receta convierte ingredientes antes de calcular macros
# OK - peso final preparado cambia denominador, no energía total
# OK - receta no inventa conversión ml desconocida
# OK - migración es aditiva e incluye equivalencias separadas y snapshots
# OK - HTML expone unidades y estado sin modificar navegación
# OK - instantánea de gramos prevalece sobre una densidad futura modificada
# OK - la validación del consumo carga primero la fila de la cuenta propietaria
# OK - la etiqueta de porción respeta la unidad de la fuente
# OK - la migración no propaga conversiones actuales a registros históricos
# OK - Open Food Facts no usa energía sin unidad por 100 g como kcal/100 g
# Subtest: tests/nutrition-stage-b2.test.cjs
ok 42 - tests/nutrition-stage-b2.test.cjs
  ---
  duration_ms: 55.656294
  type: 'test'
  ...
# Etapa B3: 13 pruebas aprobadas.
# OK - día copiado recibe nuevo día/dueño y no reutiliza IDs ni claves idempotentes de la comida original
# OK - alimentos copiados generan nuevas filas y quedan desmarcados
# OK - promedios semanales calculan solo días con registros
# OK - un día con registros cuyos nutrientes suman cero se diferencia de uno sin registros
# OK - ignora registros fuera del período y fechas inválidas
# OK - consulta el historial autenticado con paginación por fecha
# OK - copiar día carga primero todos los detalles y luego guarda mediante la clave idempotente del lote
# OK - si falla copiar día conserva el lote y no borra filas a ciegas
# OK - deshacer captura comidas y detalles antes de delegar la eliminación
# OK - deshacer restaura usando los mismos IDs y un insert reconciliable sin borrar para compensar
# OK - la copia individual no permite continuar si no pudo cargar alimentos
# OK - HTML carga solo el nuevo módulo de herramientas de Alimentación
# OK - los controles nuevos son responsivos y tienen foco de diálogo accesible
# Subtest: tests/nutrition-stage-b3.test.cjs
ok 43 - tests/nutrition-stage-b3.test.cjs
  ---
  duration_ms: 50.357604
  type: 'test'
  ...
# Etapa C1: 19 pruebas aprobadas.
# OK - el módulo de accesibilidad se carga después del módulo de rutinas de Alimentación
# OK - selector de días expone un nombre de grupo accesible
# OK - selector de días informa qué botón está seleccionado
# OK - cada día tiene una etiqueta accesible descriptiva
# OK - categorías de comida se etiquetan como grupo y marcan su selección
# OK - asocia etiquetas visibles sin for a su único campo
# OK - diálogo principal está descrito y etiquetado con aria-describedby
# OK - diálogos estáticos de comida y objetivos añaden Escape y trampa de foco
# OK - al cerrar un diálogo se devuelve el foco al elemento que lo abrió
# OK - bloquea desplazamiento de fondo solo mientras el diálogo está abierto
# OK - diálogo avanzado incluye descripción accesible y foco inicial
# OK - diálogos de herramientas incorporan texto descriptivo y trampa de foco
# OK - estados seleccionados se anuncian además del color
# OK - todos los ámbitos interactivos nutricionales tienen foco visible
# OK - controles táctiles de uso frecuente tienen un mínimo de 44px
# OK - tema claro define colores legibles sin depender solo de opacidad
# OK - respeta movimiento reducido y colores forzados
# OK - reinicio del manejador de deshacer agrupa mutaciones en requestAnimationFrame
# OK - el módulo de accesibilidad solo enlaza contenedores de Alimentación
# Subtest: tests/nutrition-stage-c1.test.cjs
ok 44 - tests/nutrition-stage-c1.test.cjs
  ---
  duration_ms: 41.203744
  type: 'test'
  ...
# Etapa C2: 20 pruebas aprobadas.
# OK - C2 carga después de sincronización y accesibilidad de Alimentación
# OK - detecta mensajes claros de error como error
# OK - detecta estados pendientes y búsquedas en curso
# OK - detecta confirmaciones positivas sin confundirlas con error
# OK - texto vacío, validación o ausencia de resultados no se convierten en pendiente
# OK - los mensajes de sincronización no anuncian éxito desde el botón de reintento
# OK - el reintento intenta sincronizar preferencias y consumo pendiente
# OK - el reintento controla el usuario activo antes de proceder y al volver
# OK - un cambio de cuenta invalida estados visuales de la cuenta anterior
# OK - no se muestra la acción de reintento sin conexión o con estado guardado
# OK - los módulos de sincronización ya validan el propietario al informar el estado
# OK - la búsqueda del catálogo descarta respuestas antiguas
# OK - el autocompletado administra identificadores de solicitud
# OK - los estados dinámicos usan roles y atributos de anuncio accesibles
# OK - evita crear un segundo live region dentro del estado de sincronización existente
# OK - la interfaz limita los estados nuevos a mensajes de Alimentación
# OK - el botón de reintento tiene etiqueta accesible y estado de operación
# OK - el estilo del botón ofrece foco visible y adaptación móvil
# OK - estados visuales distinguen error, pendiente y éxito con bordes
# OK - no se añadió una migración SQL nueva en C2
# Subtest: tests/nutrition-stage-c2.test.cjs
ok 45 - tests/nutrition-stage-c2.test.cjs
  ---
  duration_ms: 43.06133
  type: 'test'
  ...
# ✓ La búsqueda inteligente prioriza la coincidencia exacta sobre la aproximada
# ✓ El buscador tolera un error pequeño de escritura sin perder el resultado
# ✓ La deduplicación conserva la copia con datos nutricionales más completos
# ✓ La normalización detecta nutrientes desconocidos sin confundirlos con cero
# ✓ No considera conocido un dato energético por porción sin unidad por 100 g
# ✓ Normaliza un EAN copiado con espacios y guiones
# ✓ Admite las longitudes estándar EAN-8, UPC-A, EAN-13 y GTIN-14
# ✓ Valida dígitos de control habituales
# ✓ Rechaza entradas con longitud inválida o letras incrustadas
# ✓ La lista de nutrientes incompletos es conservadora
# ✓ El catálogo conserva la lista de nutrientes desconocidos del producto externo
# ✓ No permite guardar ni agregar al registro productos externos con nutrientes principales desconocidos
# ✓ El HTML carga el lector después del catálogo y su adaptador
# ✓ El lector mantiene un ingreso manual aunque el navegador no soporte cámara
# D6: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d6-search-barcode.test.cjs
ok 46 - tests/nutrition-stage-d6-search-barcode.test.cjs
  ---
  duration_ms: 50.612911
  type: 'test'
  ...
# ✓ CSV neutraliza celdas que podrían ejecutar fórmulas en hojas de cálculo
# ✓ Estado desconocido se informa como registro previo no verificado
# ✓ El informe cuenta cada estado sin reinterpretar el valor nutricional cero
# ✓ La exportación de historial lleva procedencia y datos faltantes desde la instantánea
# ✓ La exportación de alimentos contiene procedencia, estado de calidad y nutrientes
# ✓ Los informes paginan datos y filtran cada consulta por el usuario activo
# ✓ La verificación de etiqueta exige ausencia de campos marcados como faltantes
# ✓ La instantánea del alimento guarda procedencia, URL, calidad, faltantes y fecha de verificación
# ✓ La lectura de catálogos carga las nuevas columnas de trazabilidad
# ✓ La verificación no actualiza alimentos de otra cuenta
# ✓ Open Food Facts conserva fuente, URL y estado de completitud sin marcarlo como verificado por usuario
# ✓ La migración D7 es aditiva y registra procedencia sin borrar datos
# ✓ La migración valida URLs y estados de calidad conocidos
# ✓ El HTML enlaza el informe después del catálogo y del escáner existente
# D7: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d7-quality-report.test.cjs
ok 47 - tests/nutrition-stage-d7-quality-report.test.cjs
  ---
  duration_ms: 52.193771
  type: 'test'
  ...
# ✓ El período por defecto usa el día local del navegador y cubre 30 días
# ✓ Valida fechas reales, orden y límite de período
# ✓ El resumen diferencia día sin registros de día con nutrientes registrados en cero
# ✓ Un nutriente sin dato permanece vacío y no se suma como cero
# ✓ Múltiples comidas se agregan por día sin mezclar fechas
# ✓ La descripción del período contabiliza por separado los días vacíos
# ✓ La exportación incluye todos los días solicitados y el estado de cada uno
# ✓ La consulta de historial se filtra por usuario y por rango en el servidor
# ✓ Un período inválido bloquea las exportaciones para no descargar resultados antiguos con fechas nuevas
# ✓ Cambiar el rango sin aplicarlo desactiva la exportación del historial anterior
# ✓ Al actualizar o fallar un filtro no deja visible el resumen anterior como si fuera actual
# ✓ La interfaz tiene filtros de fecha y tres exportaciones separadas
# ✓ Las celdas CSV siguen neutralizando fórmulas
# D8: 13 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d8-period-report.test.cjs
ok 48 - tests/nutrition-stage-d8-period-report.test.cjs
  ---
  duration_ms: 51.110873
  type: 'test'
  ...
# ✓ Calcula el período anterior de igual duración, contiguo y sin solapamiento
# ✓ La comparación calcula diferencias solo cuando ambos períodos tienen totales completos
# ✓ La falta de un nutriente en un día impide mostrar una suma completa, pero preserva el subtotal conocido y su denominador
# ✓ Un período sin registros no se confunde con un total registrado de cero
# ✓ El filtro de categoría reconoce claves antiguas y nombres en español
# ✓ Auditoría marca valores negativos, origen ausente y posible discrepancia energética sin corregir el alimento
# ✓ Auditoría diferencia campos no declarados, estados contradictorios y datos incompletos
# ✓ Un alimento completo y coherente no genera alertas con las reglas orientativas
# ✓ Un alimento con macros superiores a 100 g/100 g recibe una advertencia, no se elimina
# ✓ La exportación de auditoría contiene una fila por hallazgo y un resumen cuando no hay alertas
# ✓ El informe puede cargar el período comparativo sin volver a descargar el catálogo de alimentos
# ✓ La interfaz limita filtros y exportaciones al informe cargado, y añade auditoría CSV
# E4B: 12 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e4b-quality-comparison.test.cjs
ok 49 - tests/nutrition-stage-e4b-quality-comparison.test.cjs
  ---
  duration_ms: 65.760658
  type: 'test'
  ...
# ✓ La exportación del plan fechado crea una fila resumen y filas estructuradas por ingrediente
# ✓ La exportación CSV conserva acentos y separadores y neutraliza fórmulas
# ✓ La exportación de planificación verifica la cuenta activa y se bloquea mientras se carga
# ✓ La despensa ofrece exportación del inventario, faltantes, uso planificado y movimientos
# ✓ La exportación del plan dentro de la despensa mantiene las 22 columnas alineadas
# ✓ El CSV de despensa incluye BOM, separa columnas y neutraliza fórmulas
# ✓ El estado sin conexión aclara qué datos no se ponen automáticamente en cola
# ✓ Las herramientas de exportación siguen cargadas en Alimentación sin añadir scripts globales
# ✓ Las descargas CSV esperan antes de revocar la URL temporal
# E5: 9 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e5-final-polish.test.cjs
ok 50 - tests/nutrition-stage-e5-final-polish.test.cjs
  ---
  duration_ms: 55.017668
  type: 'test'
  ...
# OK - no borra una entrada más reciente que se escribió mientras el request estaba en vuelo
# OK - elimina de la cola solo la entrada exacta confirmada por Supabase
# OK - si cambia la cuenta durante una solicitud conserva la cola de la cuenta original
# OK - si Supabase confirma el consumo pero no el historial mantiene el reintento
# OK - dos flush simultáneos del mismo usuario no envían la misma entrada dos veces
# OK - si se agrega otra entrada durante el flush se programa una pasada adicional
# OK - las operaciones directas y el flush comparten el bloqueo por alimento
# OK - el módulo no escribe una instantánea obsoleta de toda la cola tras un await
# OK - la auditoría de producción es de solo lectura y cubre RLS, grants y restricciones
# Sincronización D1: 9 pruebas aprobadas.
# Subtest: tests/nutrition-sync-hardening-d1.test.cjs
ok 51 - tests/nutrition-sync-hardening-d1.test.cjs
  ---
  duration_ms: 56.837589
  type: 'test'
  ...
# Subtest: E15 loads its scoped visual layer after E14 and keeps the original nutrition handlers
ok 265 - E15 loads its scoped visual layer after E14 and keeps the original nutrition handlers
  ---
  duration_ms: 2.588649
  type: 'test'
  ...
# Subtest: E15 groups existing actions without replacing their IDs or creating fake database actions
ok 266 - E15 groups existing actions without replacing their IDs or creating fake database actions
  ---
  duration_ms: 0.614961
  type: 'test'
  ...
# Subtest: E15 meal-card presentation preserves the existing consumption host insertion point
ok 267 - E15 meal-card presentation preserves the existing consumption host insertion point
  ---
  duration_ms: 1.939684
  type: 'test'
  ...
# Subtest: E15 styles are scoped to Alimentación and retain touch, keyboard and reduced-motion support
ok 268 - E15 styles are scoped to Alimentación and retain touch, keyboard and reduced-motion support
  ---
  duration_ms: 3.091571
  type: 'test'
  ...
# D3 trigger-function lockdown: 11 checks passed
# Subtest: tests/nutrition-trigger-function-lockdown-d3.test.cjs
ok 53 - tests/nutrition-trigger-function-lockdown-d3.test.cjs
  ---
  duration_ms: 37.027445
  type: 'test'
  ...
# Subtest: E56 expone un resumen de verificación completo y la instantánea incluye fecha, origen y nutrientes
ok 270 - E56 expone un resumen de verificación completo y la instantánea incluye fecha, origen y nutrientes
  ---
  duration_ms: 4.594377
  type: 'test'
  ...
# Subtest: E56 bloquea la verificación si faltan campos marcados como desconocidos
ok 271 - E56 bloquea la verificación si faltan campos marcados como desconocidos
  ---
  duration_ms: 1.166472
  type: 'test'
  ...
# Subtest: E56 bloquea valores negativos o no numéricos antes de permitir verificar
ok 272 - E56 bloquea valores negativos o no numéricos antes de permitir verificar
  ---
  duration_ms: 1.035457
  type: 'test'
  ...
# Subtest: E56 exige valores numéricos para los cinco campos de la ficha y fecha de actualización
ok 273 - E56 exige valores numéricos para los cinco campos de la ficha y fecha de actualización
  ---
  duration_ms: 0.70734
  type: 'test'
  ...
# Subtest: E56 permite abrir la revisión con advertencias visibles cuando no hay errores bloqueantes
ok 274 - E56 permite abrir la revisión con advertencias visibles cuando no hay errores bloqueantes
  ---
  duration_ms: 0.305069
  type: 'test'
  ...
# Subtest: E56 integra diálogo, consentimiento explícito y control de concurrencia en el informe
ok 275 - E56 integra diálogo, consentimiento explícito y control de concurrencia en el informe
  ---
  duration_ms: 1.648942
  type: 'test'
  ...
# Subtest: E56 usa actualización condicionada a id, usuario y updated_at para impedir confirmar una instantánea antigua
ok 276 - E56 usa actualización condicionada a id, usuario y updated_at para impedir confirmar una instantánea antigua
  ---
  duration_ms: 2.217672
  type: 'test'
  ...
# Subtest: E56 invalida la caché de informe y agrega CSS aislado sin migración SQL nueva
ok 277 - E56 invalida la caché de informe y agrega CSS aislado sin migración SQL nueva
  ---
  duration_ms: 1.454635
  type: 'test'
  ...
# Subtest: E18 loads after E17 and adds its own presentation assets exactly once
ok 278 - E18 loads after E17 and adds its own presentation assets exactly once
  ---
  duration_ms: 5.03545
  type: 'test'
  ...
# Subtest: E18 stores only view preferences under a per-account local key and validates values
ok 279 - E18 stores only view preferences under a per-account local key and validates values
  ---
  duration_ms: 0.633333
  type: 'test'
  ...
# Subtest: E18 applies detail display mode to day summary and meal details without changing nutrient data
ok 280 - E18 applies detail display mode to day summary and meal details without changing nutrient data
  ---
  duration_ms: 0.817105
  type: 'test'
  ...
# Subtest: E18 dialog supports Escape, a focus trap, save/cancel/reset and accessible labels
ok 281 - E18 dialog supports Escape, a focus trap, save/cancel/reset and accessible labels
  ---
  duration_ms: 3.807607
  type: 'test'
  ...
# Subtest: E18 last-tool shortcut is opt-in, excludes its own settings button, and is account scoped
ok 282 - E18 last-tool shortcut is opt-in, excludes its own settings button, and is account scoped
  ---
  duration_ms: 0.443041
  type: 'test'
  ...
# Subtest: E18 style remains scoped to Alimentación and supports keyboard, touch, light/dark, reduced motion and forced colors
ok 283 - E18 style remains scoped to Alimentación and supports keyboard, touch, light/dark, reduced motion and forced colors
  ---
  duration_ms: 0.811008
  type: 'test'
  ...
# Subtest: E19 stylesheet loads once after E18 and does not add a runtime dependency
ok 284 - E19 stylesheet loads once after E18 and does not add a runtime dependency
  ---
  duration_ms: 2.947557
  type: 'test'
  ...
# Subtest: E19 tokens are defined for panel and standalone nutrition dialogs in both themes
ok 285 - E19 tokens are defined for panel and standalone nutrition dialogs in both themes
  ---
  duration_ms: 0.769912
  type: 'test'
  ...
# Subtest: E19 unifies form fields and visible focus without styling unrelated sections
ok 286 - E19 unifies form fields and visible focus without styling unrelated sections
  ---
  duration_ms: 0.734819
  type: 'test'
  ...
# Subtest: E19 has consistent disabled states, reduced-motion and forced-colors fallbacks
ok 287 - E19 has consistent disabled states, reduced-motion and forced-colors fallbacks
  ---
  duration_ms: 1.696863
  type: 'test'
  ...
# Subtest: E19 table styles are limited to nutrition reports and routine statistics
ok 288 - E19 table styles are limited to nutrition reports and routine statistics
  ---
  duration_ms: 0.671804
  type: 'test'
  ...
# Subtest: E19 is a presentation-only layer and retains all E18/runtime entry points
ok 289 - E19 is a presentation-only layer and retains all E18/runtime entry points
  ---
  duration_ms: 1.831217
  type: 'test'
  ...
# ✓ Copiar día completo genera una copia nueva por cada comida y nunca incluye filas del destino
# ✓ La copia de día preserva instantáneas, nutrientes desconocidos y procedencia sin compartir referencias
# ✓ La ordenación es determinista: primero la hora y después sort_order e id
# ✓ La firma del día cambia si cambia una comida, se añade o se quita una fila
# ✓ Resumen de vista previa cuenta ingredientes desconocidos y datos nutricionales incompletos
# ✓ Rechaza copiar un día sobre sí mismo o un día sin comidas
# ✓ Rechaza fuentes mezcladas de cuenta, semana o día
# ✓ Rechaza claves de operación inseguras y permite reconstruir claves idempotentes para reintentos
# ✓ Rechaza destino de otra cuenta o semana
# ✓ HTML carga los recursos E31 con nueva versión de caché
# ✓ CSS E31 es adaptable y contempla accesibilidad
# ✓ La interfaz requiere vista previa y presenta explícitamente que no reemplaza destino
# E31: 12 pruebas aprobadas.
# Subtest: tests/nutrition-week-copy-day-e31.test.cjs
ok 57 - tests/nutrition-week-copy-day-e31.test.cjs
  ---
  duration_ms: 64.424424
  type: 'test'
  ...
# ✓ Ajusta ingredientes conocidos en proporción al cambio de porciones
# ✓ Escala nutrientes numéricos conocidos y conserva un cero explícito
# ✓ No convierte una cantidad desconocida en cero ni intenta escalarla
# ✓ Conserva nutrientes desconocidos y sus indicadores de calidad
# ✓ Preserva procedencia y otros metadatos del ingrediente durante el escalado
# ✓ El escalado no muta la comida original
# ✓ Ajustar porciones hacia abajo escala desde la instantánea actual
# ✓ Rechaza una comida que no tiene una receta de origen guardada
# ✓ Rechaza porciones vacías, cero, negativas y fuera de rango
# ✓ Rechaza rendimiento original no válido
# ✓ Rechaza cantidades que excederían el límite permitido
# ✓ Editar sin cambiar porciones conserva exactamente snapshots y metadatos
# ✓ Los snapshots nuevos retienen procedencia, calidad, campos faltantes y factores de conversión permitidos
# ✓ Crear un plan desde una receta también conserva metadatos nutricionales del ingrediente
# ✓ HTML carga la hoja E30 y actualiza la versión de caché del editor
# ✓ CSS del ajuste de porciones es responsive y accesible
# ✓ El editor muestra una acción rápida solo para comidas con receta de origen
# E30: 17 pruebas aprobadas.
# Subtest: tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
ok 58 - tests/nutrition-week-plan-portion-adjustment-e30.test.cjs
  ---
  duration_ms: 62.502364
  type: 'test'
  ...
# ✓ Duplicar crea una nueva clave y separa la copia de la plantilla original
# ✓ Duplicar conserva snapshots de ingredientes, procedencia y nutrientes sin compartir referencias
# ✓ Duplicar normaliza el título de copia para no repetir el sufijo
# ✓ Rechaza duplicación entre cuentas
# ✓ Rechaza duplicación hacia otra semana
# ✓ Rechaza un día de destino inválido
# ✓ Mover cambia ubicación y desacopla clave de rutina sin tocar snapshots
# ✓ Mover rechaza conservar el mismo día o cambiar cuenta/semana
# ✓ Resumen nutricional distingue nutrientes desconocidos de ceros reales
# ✓ Resumen vacío no inventa cifras cuando todos los nutrientes son desconocidos
# ✓ Los selectores opcionales de rutina y receta no bloquean el guardado manual
# ✓ HTML referencia el CSS E29 y una versión nueva del editor
# ✓ CSS E29 mantiene el diseño responsive y accesible
# E29: 13 pruebas aprobadas.
# Subtest: tests/nutrition-week-plan-quick-actions-e29.test.cjs
ok 59 - tests/nutrition-week-plan-quick-actions-e29.test.cjs
  ---
  duration_ms: 68.522451
  type: 'test'
  ...
# ✓ Escala ingredientes y nutrientes al planificar menos porciones que el rendimiento guardado
# ✓ Conserva marca, preparación, categoría y metadatos en una instantánea independiente
# ✓ No mezcla unidades diferentes ni normaliza crudo y cocido como si fueran iguales
# ✓ Rechaza cantidades de porciones nulas, negativas, no numéricas o superiores al límite
# ✓ Rechaza recetas sin rendimiento o sin ingredientes detallados
# ✓ Rechaza ingredientes sin cantidad positiva o sin unidad en lugar de inventar una cantidad
# ✓ La interfaz usa las recetas autenticadas y guarda origen más instantánea para la compra
# ✓ El origen de compras lee solo la semana y la cuenta activas y conserva la instantánea de cada comida
# ✓ La fuente de compras rechaza semanas que no comienzan en lunes y un cambio de cuenta durante la lectura
# ✓ La generación agrupa solo ingredientes compatibles y no suma unidades ni preparaciones distintas
# ✓ Detecta cambios de cantidades en productos ya comprados sin marcar como conflicto los productos manuales
# ✓ El editor usa estilos locales, la tabla mantiene snapshots con RLS y el HTML carga módulos en orden
# E2: 12 pruebas aprobadas.
# Subtest: tests/nutrition-week-plan-recipes-e2.test.cjs
ok 60 - tests/nutrition-week-plan-recipes-e2.test.cjs
  ---
  duration_ms: 250.708841
  type: 'test'
  ...
# ✓ Agrupa alimentos iguales y suma cantidad con precisión de tres decimales
# ✓ Normaliza alias de unidades inequívocos antes de sumar cantidades
# ✓ No mezcla unidades diferentes ni estados de preparación diferentes
# ✓ No combina cantidad desconocida con una cantidad conocida del mismo ingrediente
# ✓ Distingue un cero real de una cantidad desconocida
# ✓ No incluye una fila auxiliar de unidad plan como ingrediente comprable
# ✓ Conserva un ingrediente de cantidad cero como cantidad no inventada
# ✓ La clave generada normaliza tildes y separa marca/unidad/preparación
# ✓ Normaliza semana a lunes y resuelve cambio de semana sin zona horaria local
# ✓ Escapa celdas CSV y neutraliza posibles fórmulas de hoja de cálculo
# ✓ La migración utiliza RLS, un ámbito por cuenta y privilegios CRUD mínimos
# ✓ El postcheck no intenta consultar el pseudo-rol PUBLIC como si fuera un rol nombrado
# D4: 10 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d4.test.cjs
ok 61 - tests/nutrition-week-planner-d4.test.cjs
  ---
  duration_ms: 76.029927
  type: 'test'
  ...
# ✓ Rechaza fecha ISO imposible
# ✓ Normaliza domingo a lunes de la misma semana
# ✓ Mantiene lunes si ya empieza semana
# ✓ Suma días sin depender de zona horaria
# ✓ Filtra ingredientes sin nombre y normaliza snapshots
# ✓ Construye snapshot de receta plantilla sin compartir referencias mutables
# ✓ Las claves de plantilla son estables para que un reintento no duplique una comida
# ✓ Las claves separan el día/categoría para no sobrescribir otra franja planificada
# ✓ Los ingredientes se guardan como instantánea y no se mutan al editar después
# ✓ La policy no permite vincular una plantilla de otra cuenta
# ✓ La migración crea tabla aislada, RLS y privilegios mínimos
# ✓ El postcheck es de solo lectura
# ✓ El HTML carga el editor y su CSS después de las herramientas anteriores
# ✓ El guardado de una comida planificada usa una clave idempotente y solo informa confirmación del servidor
# ✓ Generación de compras está vinculada a la semana planificada fechada
# D5: 15 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d5.test.cjs
ok 62 - tests/nutrition-week-planner-d5.test.cjs
  ---
  duration_ms: 77.587698
  type: 'test'
  ...
# ✓ E38 loads a fresh editor cache key and a dedicated stylesheet after the per-item destination layer
# ✓ Bulk destination selector provides every weekday with an accessible Spanish label
# ✓ Bulk assign updates only checked items and synchronizes each individual day selector
# ✓ Bulk reset restores each selected meal to its own original source day, not a shared default
# ✓ No-selection and no-op bulk actions are disabled or return without writing
# ✓ Bulk operations preserve the existing preview safety contract
# ✓ E38 styling remains responsive and supports visible focus, reduced motion, and forced colors
# E38 bulk target tests: 7/7 passed
# Subtest: tests/nutrition-week-template-bulk-target-e38.test.cjs
ok 63 - tests/nutrition-week-template-bulk-target-e38.test.cjs
  ---
  duration_ms: 58.51238
  type: 'test'
  ...
# ✓ La vista consolidada muestra una fila por cada comida seleccionada y refleja los destinos personalizados
# ✓ La revisión consolida cantidades desconocidas y nutrientes incompletos sin convertirlos en cero
# ✓ La revisión identifica comidas ya aplicadas y evita contarlas como altas nuevas
# ✓ La revisión marca un día ocupado como omitido en modo seguro y detalla qué queda intacto
# ✓ La revisión no muta ni la plantilla ni el plan usado para la vista previa
# ✓ El HTML carga CSS E39 y actualiza la versión de caché del editor
# E39 change review tests: 6/6 passed
# Subtest: tests/nutrition-week-template-change-review-e39.test.cjs
ok 64 - tests/nutrition-week-template-change-review-e39.test.cjs
  ---
  duration_ms: 155.684853
  type: 'test'
  ...
# ✓ Comparison rejects identical template IDs
# ✓ Comparison identifies changed, A-only and B-only meals without mutating templates
# ✓ Comparison highlights quantity, notes, provenance and confirmed nutrient differences
# ✓ Comparison keeps known zero different from an unknown nutrient value
# ✓ Identical duplicate templates show no differences even when item IDs differ
# ✓ E35 loads the comparison stylesheet, bumps editor cache, and includes responsive accessibility styles
# E35 pure tests: 6/6 passed
# Subtest: tests/nutrition-week-template-comparison-e35.test.cjs
ok 65 - tests/nutrition-week-template-comparison-e35.test.cjs
  ---
  duration_ms: 104.648523
  type: 'test'
  ...
# ✓ Renaming updates only the name and preserves ID, creation date and snapshots
# ✓ Renaming rejects blank, overlong and accent/case-insensitive duplicate names
# ✓ Duplicate receives a new template ID and completely independent item IDs while preserving content
# ✓ Duplicate names are generated uniquely and normalized without accent/case collisions
# ✓ Duplicate refuses missing templates, duplicate IDs, repeated names and maximum capacity
# ✓ Template summary groups days and surfaces missing quantities and incomplete nutrition
# ✓ E34 HTML loads the new scoped stylesheet and busts the editor cache
# E34 pure tests: 7/7 passed
# Subtest: tests/nutrition-week-template-management-e34.test.cjs
ok 66 - tests/nutrition-week-template-management-e34.test.cjs
  ---
  duration_ms: 66.27283
  type: 'test'
  ...
# ✓ E33 keeps the original safe default: skip any day that already has meals
# ✓ Merge mode adds missing template meals to occupied days without replacing existing rows
# ✓ Merge payloads append after existing sort order and only contain missing items
# ✓ Merge retry recognizes an already-added template meal and avoids duplicates
# ✓ Preview mode is carried into payload validation; a stale default preview is not silently converted to merge
# ✓ E33 HTML references the new stylesheet and cache-busted editor, and CSS supports mobile/accessibility
# E33 pure tests: 6/6 passed
# Subtest: tests/nutrition-week-template-merge-e33.test.cjs
ok 67 - tests/nutrition-week-template-merge-e33.test.cjs
  ---
  duration_ms: 257.300131
  type: 'test'
  ...
# E43 post-apply shopping report tests: 23/23 passed
# Subtest: tests/nutrition-week-template-post-apply-export-e43.test.cjs
ok 68 - tests/nutrition-week-template-post-apply-export-e43.test.cjs
  ---
  duration_ms: 368.098696
  type: 'test'
  ...
# E42 post-apply shopping impact contract tests: 16/16 passed
# Subtest: tests/nutrition-week-template-post-apply-impact-e42.test.cjs
ok 69 - tests/nutrition-week-template-post-apply-impact-e42.test.cjs
  ---
  duration_ms: 62.97484
  type: 'test'
  ...
# ✓ La vista previa selectiva solo incluye los IDs elegidos y permite combinar en días ocupados
# ✓ Los payloads solo contienen las comidas seleccionadas y conservan metadatos
# ✓ No duplica una comida seleccionada que ya existe, aunque otras comidas de la plantilla falten
# ✓ Rechaza una selección vacía, IDs desconocidos y claves de selección repetidas
# ✓ El guardado detecta cambios remotos del destino tras la vista previa selectiva
# ✓ El HTML carga el nuevo CSS y actualiza la versión de caché del editor
# E36 selective template apply tests: 6/6 passed
# Subtest: tests/nutrition-week-template-selective-apply-e36.test.cjs
ok 70 - tests/nutrition-week-template-selective-apply-e36.test.cjs
  ---
  duration_ms: 92.794035
  type: 'test'
  ...
# E41 shopping handoff contract tests: 16/16 passed
# Subtest: tests/nutrition-week-template-shopping-handoff-e41.test.cjs
ok 71 - tests/nutrition-week-template-shopping-handoff-e41.test.cjs
  ---
  duration_ms: 65.590078
  type: 'test'
  ...
# E40 shopping-impact tests: 13/13 passed
# Subtest: tests/nutrition-week-template-shopping-impact-e40.test.cjs
ok 72 - tests/nutrition-week-template-shopping-impact-e40.test.cjs
  ---
  duration_ms: 97.070183
  type: 'test'
  ...
# ✓ La vista previa permite reubicar comidas seleccionadas a otros días
# ✓ Los payloads guardan el día de destino personalizado y conservan los snapshots
# ✓ Si se reubica una comida a un día ocupado, se combina sin borrar la comida existente
# ✓ Rechaza días fuera del rango y overrides para comidas no seleccionadas
# ✓ Una comida ya copiada a otro día no se mueve silenciosamente al cambiar su destino
# ✓ El HTML carga la versión E37 y el CSS mantiene controles accesibles y adaptables
# E37 custom target day tests: 6/6 passed
# Subtest: tests/nutrition-week-template-target-day-e37.test.cjs
ok 73 - tests/nutrition-week-template-target-day-e37.test.cjs
  ---
  duration_ms: 66.208382
  type: 'test'
  ...
# ✓ Guarda una instantánea semanal con IDs nuevos y sin vincular filas de la semana origen
# ✓ Conserva nutrientes desconocidos, procedencia y calidad de los ingredientes
# ✓ Rechaza semanas vacías, usuarios o fechas mezclados y nombres vacíos
# ✓ Valida IDs y fechas al cargar plantillas guardadas
# ✓ Rechaza nombres repetidos de plantilla comparados sin tildes o mayúsculas (regla auxiliar del flujo)
# ✓ Preview agrega solo a días vacíos y omite sin alterar los que ya contienen comidas
# ✓ Aplicación crea payloads con claves estables, sin source IDs y con snapshots clonadas
# ✓ La firma del destino detecta cambios manuales, pero permite recuperar una operación parcialmente guardada
# ✓ Una clave de plantilla encontrada en un día distinto bloquea la aplicación
# ✓ La migración limita tipo, cantidad y tamaño, y respeta RLS de preferencias
# E32 pure tests: 10/10 passed
# Subtest: tests/nutrition-week-templates-e32.test.cjs
ok 74 - tests/nutrition-week-templates-e32.test.cjs
  ---
  duration_ms: 83.327125
  type: 'test'
  ...
1..307
# tests 307
# suites 0
# pass 307
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 6773.163043
```

---

## E60-E62-VALIDACION.txt

```text
AgendaFICH E60–E62 — Informe de validación
==========================================
Base: E59
Alcance: Alimentación, auditoría de producción, sincronización transaccional del plan semanal con la lista oficial de compras y recuperación ante resultados ambiguos.
Entrenamiento: sus módulos específicos de CSS/JavaScript no se modificaron.

Pruebas automatizadas
---------------------
Suite Node completa: 308/308 aprobadas; 0 fallidas.
Sintaxis JavaScript: 86/86 archivos aprobados.
Sintaxis Python de las auditorías E27/E61: aprobada.

Auditorías de navegador ejecutadas por separado
------------------------------------------------
E20 autocompletado accesible: 7/7 PASS.
E25 editor de recetas: 5/5 PASS.
E27 revisión de compras / puente E61: 17/17 PASS.
E28 restauración y edición manual de compras: 12/12 PASS.
E41 impacto/traspaso de plan a compras: 52/52 PASS.
E44 regresión visual de Alimentación: 12/12 PASS.
E51 vínculo Plan de cocina → compras: 17/17 PASS.
E52 preparación de receta e inventario: 17/17 PASS.
E58 historial de calidad nutricional: 11/11 PASS.
E59 paginación y exportación del historial: 11/11 PASS.
E61 sincronización transaccional de compras: 17/17 PASS.

Qué comprueban los tests E61
----------------------------
- La vista previa y la cancelación no llaman a la RPC transaccional.
- Una propuesta obsoleta se rechaza antes de escribir.
- Una respuesta perdida después del commit se resuelve con la misma clave idempotente.
- El reintento no genera una segunda mutación.
- Si el servidor confirma la transacción pero falla la recarga local, el mensaje no afirma erróneamente que la operación quedó sin confirmar.
- Se preservan productos manuales y cantidades de productos ya comprados salvo opción explícita; los archivados fuera de la propuesta no se reactivan.
- Cantidades desconocidas no se convierten en cantidades conocidas.
- Se comprobó ausencia de desbordamiento horizontal en anchuras de 320, 390, 768 y 1440 px durante E61; E51 y E52 también cubren seis anchuras.

Archivos y cambios
------------------
Solo se modifican como recursos runtime existentes `index.html` y `js/62-nutrition-week-planner-shopping.js`.
Se añaden SQL39 (auditoría de solo lectura), SQL40 (RPC transaccional y ledger idempotente) y SQL41 (postcheck de solo lectura), junto con pruebas y documentación.
No se modifican datos existentes como parte de la instalación SQL40; crea la tabla de recibos idempotentes y la función transaccional. La RPC cambia las filas de compras solo cuando el usuario confirma en la interfaz.

Límites de validación
---------------------
Las pruebas de navegador utilizan un proveedor Supabase simulado: validan el flujo del cliente y sus casos de error, pero no demuestran por sí solas el comportamiento de la instancia real.
SQL39–SQL41 no se ejecutaron contra la instancia de producción desde este entorno. Antes de publicar el frontend, ejecutar SQL39 (exportar CSV y revisar), luego SQL40 en staging, y SQL41: los nueve componentes deben devolver PASS. Después hacer pruebas prácticas con dos cuentas y listas vacías/no vacías.
La auditoría SQL39 puede mostrar estados REVIEW_* que requieren interpretación; no todos equivalen a vulnerabilidades.
```

---

## E63-MANIFEST.sha256

```text
31f0f1ba462961ed4dae30fd4991a916ab17d7ff4c7d2de53aa7c25bd3e0ed74  README.md
05d682f220dc16ad159d1a5c3c53051b601beef2e6aef8a2ae81d492bd6083db  README-ETAPA-E63.md
4406a71e76ab33e4e6881627f4c76f9eb2d9e6a65c41abcda27190906f64fa3e  index.html
fc450f74a61a82764e66692872daf7408f1fbf7ae03c6399c53cafa50363c623  css/140-nutrition-dashboard-e63.css
cdc3b38869ed4f4926b4c420b24cad203f7a963a7cca94325bdd9bf74d408beb  E63-VALIDACION.txt
7fe7e4d5b19212f1ba2a6fadc8ccaa6b1387b3954e2be37e9083bb5e68aae948  E63-PROTEGIDOS.sha256
262c9d75be86b6a3796c53c7c3549baa884636814816a2abc65115c4b5b79f94  tests/MANUAL-E63-DASHBOARD-CHECKLIST.md
ba06bed6c52ed79e2b7daf9c7bcd5a227575150d4379f104044dc15008b27ddd  tests/e63_dashboard_browser_audit.py
b56a1d9526b71341475badb1913ddaee93f9e3a94f3f9d90ddc62f5726509c06  tests/nutrition-dashboard-e63.test.cjs
5d8219232952d00fcf1b366984b7120ff7f3a346493bbd59a92f5af7ef1a2dd9  tests/artifacts/e63/dashboard-browser-audit.json
a89f627bad4ff879de6f4fc81b2b8eb2c7ad03e12a9fad744cfa0d7b1abdd65c  tests/artifacts/e63/screenshots/390px-light-dashboard.png
8a2c04642fd71ac46b87b4414b1d6e53f653d2f1a9cff4fddb0dcd5c6a00eae9  tests/artifacts/e63/screenshots/1366px-light-dashboard.png
```

---

## E63-PROTEGIDOS.sha256

```text
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
3cac2fc49df0d07651a2a76df9cb15daad128c403b157aa27227bddd04fe0e13  js/47-nutrition-food-catalog.js
a84d3f44b5cd01e5557f3283fbccfc914286913415b53aa0780cbf429cac500d  js/48-openfoodfacts-adapter.js
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
a01a3596eb982549aa54f3af9b38c8be5e506b82b723b7d1db4e82222db50cf4  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
a92be2576bb9d81468cbf2ed7c835f21eb4ee8e27bd790bd24a36934767d49f6  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
8fa3529a3544027f4e5c132fa8274b0096e30e0992d049b7b1533a9a6c6d94af  js/62-nutrition-week-planner-shopping.js
acff5544b79a72ac6ef277640fe03a9b5b62aacbb9a9030a475d737dd8d4fe56  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
c6ae1ab9a3163893a1e8aa2cc66e338c7ff73ee6f2bca59282b205ade1f6c643  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
3b94081ba6b4391a20a7db8f6a4ffdbc029d15f112382f74a692ebcaee07938f  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
30640cca4a773ad1c6fb19f30e28e3c607d5c55d0d9e3aaf2002613440311208  js/80-nutrition-kitchen-planner-e48.js
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
8cf3cac4efb9cd41d591808d0d2e1f6d9cdae8520a800fcfb91172424e68b15e  js/83-nutrition-food-quality-e54.js
6979e3b567f4079197dbd6a204d042a8672d539a4208d6602cef2e2a88ccef1e  js/84-nutrition-label-transcription-e57.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
942f4743a7174c24fc43c03e65bff890cab054f2158c8d9250b25483a4f4ebc0  sql/39-nutrition-production-audit-e60.sql
f808f0e02ae9017dac9206676e8657df52b3adeaaab3603b1616bf796c62d125  sql/40-nutrition-shopping-sync-transaction-e61.sql
0d5bde9f98666b48a928e9bbc98d94044def028b2b7bdee2288a34615a3e34e5  sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql
```

---

## E63-VALIDACION.txt

```text
AgendaFICH — Etapa E63
Validación del panel principal de Alimentación
Fecha de ejecución: 07/12/2026

ALCANCE
E63 incorpora una capa CSS visual e independiente para #nutritionPanel. No modifica JavaScript, SQL, consultas, eventos, cálculos, persistencia ni módulos de Entrenamiento.

RESULTADOS

1) Suite automatizada Node
   Comando: node --test tests/*.test.cjs
   Resultado: 311/311 pruebas aprobadas; 0 fallidas.
   Incluye las tres comprobaciones estáticas nuevas de E63.

2) Sintaxis JavaScript
   Se ejecutó node --check sobre los 86 archivos .js del proyecto.
   Resultado: 86/86 correctos.

3) Auditoría de navegador E63
   Comando: python tests/e63_dashboard_browser_audit.py
   Resultado: 40/40 comprobaciones aprobadas.
   Cobertura: 320, 360, 390, 768, 1024 y 1366 px; tema claro y oscuro; siete días; herramientas existentes; resumen, comidas y organización de paneles según ancho.
   Usa datos de prueba y no llama a Supabase.

4) Auditoría de navegador E44
   Comando: python tests/e44_nutrition_final_browser_audit.py
   Resultado: 12/12 comprobaciones aprobadas.
   Incluye tamaños de 320, 360, 390, 768, 1024 y 1440 px y una comprobación de que los controles de Entrenamiento no cambian.

5) Auditoría de navegador E15
   Comando: python tests/e15_task_hub_browser_audit.py
   Resultado: 4 tamaños de pantalla sin fallos; 0 fallos registrados. La prueba dinámica de herramienta también pasó. Ver tests/artifacts/e15/task-hub-browser-audit.json.
   Comprueba el hub de herramientas y las tarjetas de comidas, incluidas las acciones Editar y Eliminar.

INTEGRIDAD DEL PROYECTO

- Se comparó el árbol de trabajo con el ZIP original E62.
- Los 86 archivos de js/ permanecen idénticos al original.
- Los 45 archivos de sql/ permanecen idénticos al original.
- No se modificó ningún módulo de Entrenamiento.
- index.html tiene una única diferencia: la referencia a css/140-nutrition-dashboard-e63.css?v=e63.
- Se preservan los IDs existentes del panel y no se incorporan handlers ni operaciones de almacenamiento.

LIMITACIONES

Las pruebas de navegador utilizan DOM, acciones y datos simulados. No certifican la instancia real de Supabase, sus políticas RLS, la sincronización entre dispositivos ni los permisos de producción. E63 no requiere SQL ni cambios en Supabase.

CONCLUSIÓN

La etapa E63 supera sus pruebas específicas y las regresiones E15/E44 y la suite Node. La modificación existente del proyecto queda acotada a una nueva hoja CSS y a su enlace desde index.html; las carpetas js/ y sql/ permanecen sin cambios.
```

---

## E64-MANIFEST.sha256

```text
14bd8f6ba1c3f265efc2276cf758968f6f19af312eba86e0dae8fa02d5cc1184  README.md
b02f808560b27be1e8a3320f4e377310ebc0e0ee70f1b80d742d86de55bd2530  README-ETAPA-E64.md
c13ce9223faf3bb569b359b10e76520d5d1e8963a2e0ee76f04471f15805b6b9  index.html
1c8b16c9dd3b711f3c7be58d7fbb8cf7a1c0c9e637851a35d77bbde80e369a9c  css/141-nutrition-meal-details-collapse-e64.css
8b5f19ff8f638cbd4e298c119a4029abe2f003da9c672f3f03708d7639d09390  tests/nutrition-meal-details-collapse-e64.test.cjs
ed6ade712acffcca900af32776df79ba37a6e26df339ca1e83a3d643bae2723d  tests/e64_meal_details_collapse_browser_audit.py
33aa2840c1810f44fbe1ea25b468e8bcaee40730b799ef727859e7a96a46cb94  tests/MANUAL-E64-MEAL-DETAILS-CHECKLIST.md
1d217e2d49e4e2ebe122729d2edec72c1c705bf2b7aa9b81c55fc9c3e18986d1  tests/artifacts/e64/meal-details-collapse-browser-audit.json
b3f59da2b2877b277de6a8f8378d6f9e6971b05f6a0a317a56e6e9dbfad35ad6  E64-VALIDACION.txt
d3ab25c0c9c28a49722ae88850ded38c48681e8acc0b9ca758dca73a2c94260b  E64-PROTEGIDOS.sha256
```

---

## E64-PROTEGIDOS.sha256

```text
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
3cac2fc49df0d07651a2a76df9cb15daad128c403b157aa27227bddd04fe0e13  js/47-nutrition-food-catalog.js
a84d3f44b5cd01e5557f3283fbccfc914286913415b53aa0780cbf429cac500d  js/48-openfoodfacts-adapter.js
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
a01a3596eb982549aa54f3af9b38c8be5e506b82b723b7d1db4e82222db50cf4  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
a92be2576bb9d81468cbf2ed7c835f21eb4ee8e27bd790bd24a36934767d49f6  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
8fa3529a3544027f4e5c132fa8274b0096e30e0992d049b7b1533a9a6c6d94af  js/62-nutrition-week-planner-shopping.js
acff5544b79a72ac6ef277640fe03a9b5b62aacbb9a9030a475d737dd8d4fe56  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
c6ae1ab9a3163893a1e8aa2cc66e338c7ff73ee6f2bca59282b205ade1f6c643  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
3b94081ba6b4391a20a7db8f6a4ffdbc029d15f112382f74a692ebcaee07938f  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
30640cca4a773ad1c6fb19f30e28e3c607d5c55d0d9e3aaf2002613440311208  js/80-nutrition-kitchen-planner-e48.js
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
8cf3cac4efb9cd41d591808d0d2e1f6d9cdae8520a800fcfb91172424e68b15e  js/83-nutrition-food-quality-e54.js
6979e3b567f4079197dbd6a204d042a8672d539a4208d6602cef2e2a88ccef1e  js/84-nutrition-label-transcription-e57.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
942f4743a7174c24fc43c03e65bff890cab054f2158c8d9250b25483a4f4ebc0  sql/39-nutrition-production-audit-e60.sql
f808f0e02ae9017dac9206676e8657df52b3adeaaab3603b1616bf796c62d125  sql/40-nutrition-shopping-sync-transaction-e61.sql
0d5bde9f98666b48a928e9bbc98d94044def028b2b7bdee2288a34615a3e34e5  sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
9fd261d0a7ecb13820592f6895ea6d3c29fda0dc72695544bd7ffbe24ed38978  sql/README.md
```

---

## E64-VALIDACION.txt

```text
Agenda FICH — Etapa E64
Corrección del plegado de detalles en tarjetas de comidas
Fecha de ejecución: 07/12/2026

PROBLEMA
El contenido de las tarjetas podía seguir visible al cerrar los detalles. La regla `display: grid` heredada de la capa E15 anulaba el ocultamiento nativo del contenido secundario de un elemento HTML <details> sin atributo `open`.

SOLUCIÓN
Se agrega css/141-nutrition-meal-details-collapse-e64.css, limitado al panel de Alimentación. El cuerpo usa display:none cuando el <details> está cerrado y display:grid únicamente cuando está abierto. El HTML semántico, los eventos y los datos permanecen intactos.

RESULTADOS
1) Suite Node
   Comando: node --test tests/*.test.cjs
   Resultado: 313/313 pruebas aprobadas; 0 fallidas.

2) Sintaxis JavaScript
   Comando: node --check sobre los 86 archivos js/*.js
   Resultado: 86/86 correctos.

3) Auditoría específica E64
   Comando: python tests/e64_meal_details_collapse_browser_audit.py
   Resultado: 24/24 comprobaciones aprobadas en 8 combinaciones de viewport/tema.
   Cobertura: 320, 390, 768 y 1366 px; temas claro y oscuro; apertura inicial, primer cambio de estado y segundo cambio de estado. Comprueba el display efectivo y que el cuerpo cerrado no ocupa espacio.

4) Regresiones de tarjetas E15/E16
   E15: auditoría Chromium aprobada, sin fallos.
   E16: 8/8 combinaciones de viewport/tema aprobadas.
   Se conservan las acciones de editar y eliminar comprobadas por E16.

5) Regresiones del panel E63 y accesibilidad E44
   E63: 40/40 comprobaciones aprobadas.
   E44: 12/12 comprobaciones aprobadas, incluyendo tamaños pequeños y controles de Entrenamiento.

INTEGRIDAD
- Los archivos JavaScript y SQL permanecen idénticos a la versión E63 de entrada.
- No se modifica ningún archivo de Entrenamiento.
- En archivos existentes, el único cambio funcional es una referencia CSS adicional en index.html.
- No se agregan consultas, eventos, cálculos, escrituras, ni migraciones SQL.

LIMITACIÓN
Las pruebas automatizadas usan navegador y datos controlados. No certifican Supabase real, RLS ni sincronización entre dispositivos. Se incluye una checklist manual para confirmar el comportamiento en la cuenta desplegada.
```

---

## E65-MANIFEST.sha256

```text
73e9fbceb288fc760e58f67b88d83709a80e90eb3803a39657ce15568c9c6e32  index.html
151ef813228f1a76df588bceaa41f9b07e35143ecdaac0236df0e951a7113b6b  README.md
51f1f8da1d30c93a82c0cec8d5ffd6e3091e655a854972905de17f49c4700517  E65-VALIDACION.txt
d3ab25c0c9c28a49722ae88850ded38c48681e8acc0b9ca758dca73a2c94260b  E65-PROTEGIDOS.sha256
d8a046b0f51a03b32d32249416d5b572deab7953bb00adb7341a98e96c868500  README-ETAPA-E65.md
00bb0cf9d203bdf8ae1142d65e925722d3214c6425913330411b992048dad4d4  css/142-nutrition-meal-editor-controls-e65.css
087428eca06ee67e97faf8ac344381c8dae92b4d48877c2022903d8957dd7264  js/86-nutrition-meal-editor-controls-e65.js
2e3d6b05a605f84382f8de6621966d73c4d3eae59c79d4e23113916a0a288242  tests/MANUAL-E65-MEAL-EDITOR-CHECKLIST.md
6e37a718cdfbd717d588d9d1bf24b575957099ab4d4f0e2e3055c76a5a874c24  tests/artifacts/e65/meal-editor-quantity-audit.json
179a5601626b0cc23cae247c862aba853446713fd9aca1a2c13fc0ba84af304e  tests/e65_meal_editor_quantity_browser_audit.py
650e04dbbf71b38d7a8a59402d8f130faa340f4d1088616ad9565964536b0ab7  tests/nutrition-meal-editor-e65.test.cjs
```

---

## E65-PROTEGIDOS.sha256

```text
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
3cac2fc49df0d07651a2a76df9cb15daad128c403b157aa27227bddd04fe0e13  js/47-nutrition-food-catalog.js
a84d3f44b5cd01e5557f3283fbccfc914286913415b53aa0780cbf429cac500d  js/48-openfoodfacts-adapter.js
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
a01a3596eb982549aa54f3af9b38c8be5e506b82b723b7d1db4e82222db50cf4  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
a92be2576bb9d81468cbf2ed7c835f21eb4ee8e27bd790bd24a36934767d49f6  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
8fa3529a3544027f4e5c132fa8274b0096e30e0992d049b7b1533a9a6c6d94af  js/62-nutrition-week-planner-shopping.js
acff5544b79a72ac6ef277640fe03a9b5b62aacbb9a9030a475d737dd8d4fe56  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
c6ae1ab9a3163893a1e8aa2cc66e338c7ff73ee6f2bca59282b205ade1f6c643  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
3b94081ba6b4391a20a7db8f6a4ffdbc029d15f112382f74a692ebcaee07938f  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
30640cca4a773ad1c6fb19f30e28e3c607d5c55d0d9e3aaf2002613440311208  js/80-nutrition-kitchen-planner-e48.js
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
8cf3cac4efb9cd41d591808d0d2e1f6d9cdae8520a800fcfb91172424e68b15e  js/83-nutrition-food-quality-e54.js
6979e3b567f4079197dbd6a204d042a8672d539a4208d6602cef2e2a88ccef1e  js/84-nutrition-label-transcription-e57.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
942f4743a7174c24fc43c03e65bff890cab054f2158c8d9250b25483a4f4ebc0  sql/39-nutrition-production-audit-e60.sql
f808f0e02ae9017dac9206676e8657df52b3adeaaab3603b1616bf796c62d125  sql/40-nutrition-shopping-sync-transaction-e61.sql
0d5bde9f98666b48a928e9bbc98d94044def028b2b7bdee2288a34615a3e34e5  sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
9fd261d0a7ecb13820592f6895ea6d3c29fda0dc72695544bd7ffbe24ed38978  sql/README.md
```

---

## E65-VALIDACION.txt

```text
Agenda FICH — Etapa E65
Controles rápidos de cantidad en el editor de comidas
Fecha: 07/12/2026

ALCANCE
Se agregan controles rápidos para disminuir/aumentar cantidades tanto en el campo del alimento seleccionado como en los ingredientes del constructor de comidas. Los controles emiten eventos input/change; el constructor, los cálculos, la validación E24 y el guardado siguen bajo responsabilidad de los módulos existentes.

RESULTADOS
1) Suite Node completa
   Comando: node --test tests/*.test.cjs
   Resultado: 317/317 aprobadas; 0 fallidas.

2) Sintaxis JavaScript
   Comando: node --check para cada archivo js/*.js
   Resultado: 87/87 archivos correctos.

3) Auditoría específica E65 en Chromium
   Comando: python tests/e65_meal_editor_quantity_browser_audit.py
   Resultado: 40/40 comprobaciones aprobadas.
   Cobertura: 320, 390, 768 y 1366 px; temas claro y oscuro; controles únicos, accesibilidad, incrementos por unidad, eventos input/change, incorporación dinámica de filas, límites mínimo/máximo y ausencia de desbordamiento horizontal.

4) Regresión de navegador sobre E65
   E15 Task Hub y tarjetas: aprobada.
   E16 tarjetas de comidas: 8/8.
   E24 editor seguro: 8/8.
   E44 responsividad y controles compartidos: 12/12.
   E63 panel principal: 40/40.
   E64 ocultar/mostrar detalles de alimentos: 24/24.

5) Integridad de módulos protegidos
   E65-PROTEGIDOS.sha256: 131/131 archivos verificados (86 JavaScript existentes en E64 y 45 SQL).
   Los módulos JavaScript existentes y todos los SQL permanecen idénticos a E64. E65 agrega un único JavaScript nuevo (js/86) y una única hoja CSS nueva (css/142).
   No se modifica Entrenamiento ni la lógica existente del catálogo, constructor, seguridad, persistencia o sincronización.

6) Base de datos y recursos
   No se agregan ni modifican migraciones SQL, tablas, policies o RPC.
   Se comprobaron las referencias locales CSS/JS agregadas al index.html.

LIMITACIONES
Las pruebas de navegador usan Chromium y datos locales simulados; no conectan a Supabase. No certifican RLS, permisos, persistencia remota ni sincronización entre dispositivos. Antes de desplegar, completar tests/MANUAL-E65-MEAL-EDITOR-CHECKLIST.md con una cuenta de prueba.
```

---

## E66-MANIFEST.sha256

```text
ef9ae10a2d0671e27b5dbd1d48d784cc7370a890f754ca169c00f426b8e18d64  index.html
c1c93bf482624d69b5df908f6f6db5965385446b90d49dbdb8351c4c0dcde5c3  README.md
98723cc1ac1e008b8456b64c6acd0cd793bc61c1c83f1bea0f63d1453534e738  README-ETAPA-E66.md
06924b78a7406cc315b25a68341dfd0d8453304c1a306395c77c0de442f3c802  E66-VALIDACION.txt
40925f2dc10584704e4e3ca5da13a43b86cbd171cd39064debf96344b7cdd161  E66-PROTEGIDOS.sha256
4364ed50d08bb9c4f337f54872ea0aff927023be251902173825853405e9962c  css/143-nutrition-consumption-summary-e66.css
a59f2c87e5ae321ca5a5386febe1e47cefc8f9d2a32add610c52b96b5d5e294b  js/87-nutrition-consumption-presentation-e66.js
aa33664934e4a3fb2afebd1c4dc6a2745d737eb6b4b81beb082ce39e37174cac  tests/nutrition-consumption-presentation-e66.test.cjs
c9c7e9454fa5b9230324395230929091dfd5b606dcb75236eec3b2fe8681bbbf  tests/e66_consumption_presentation_browser_audit.py
b7ffe002c23e7f700ec2838a0adf5c5378d3a0da5829ce0afbc294878154e00f  tests/MANUAL-E66-CONSUMPTION-CHECKLIST.md
45b08a36c6da0b9778be1637ae1f0ea94e4a0c6c1e8a4f7bbc9166e819c0a521  tests/artifacts/e66/consumption-presentation-audit.json
31fe3bc4fcaec048bd35c1ef824febdda5a437c34b0c39bc15f25fa214124095  tests/artifacts/e66/screenshots/390px-light-consumption-summary.png
80c552cd72470f73c0ca8069d3c7f21ae7e3163931746d7d0c5c4fbf60ab9799  tests/artifacts/e66/screenshots/1366px-light-consumption-summary.png
```

---

## E66-PROTEGIDOS.sha256

```text
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
3cac2fc49df0d07651a2a76df9cb15daad128c403b157aa27227bddd04fe0e13  js/47-nutrition-food-catalog.js
a84d3f44b5cd01e5557f3283fbccfc914286913415b53aa0780cbf429cac500d  js/48-openfoodfacts-adapter.js
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
a01a3596eb982549aa54f3af9b38c8be5e506b82b723b7d1db4e82222db50cf4  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
a92be2576bb9d81468cbf2ed7c835f21eb4ee8e27bd790bd24a36934767d49f6  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
8fa3529a3544027f4e5c132fa8274b0096e30e0992d049b7b1533a9a6c6d94af  js/62-nutrition-week-planner-shopping.js
acff5544b79a72ac6ef277640fe03a9b5b62aacbb9a9030a475d737dd8d4fe56  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
c6ae1ab9a3163893a1e8aa2cc66e338c7ff73ee6f2bca59282b205ade1f6c643  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
3b94081ba6b4391a20a7db8f6a4ffdbc029d15f112382f74a692ebcaee07938f  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
30640cca4a773ad1c6fb19f30e28e3c607d5c55d0d9e3aaf2002613440311208  js/80-nutrition-kitchen-planner-e48.js
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
8cf3cac4efb9cd41d591808d0d2e1f6d9cdae8520a800fcfb91172424e68b15e  js/83-nutrition-food-quality-e54.js
6979e3b567f4079197dbd6a204d042a8672d539a4208d6602cef2e2a88ccef1e  js/84-nutrition-label-transcription-e57.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
087428eca06ee67e97faf8ac344381c8dae92b4d48877c2022903d8957dd7264  js/86-nutrition-meal-editor-controls-e65.js
646ec971ee621e1618c708b1f279631a58fd13c1109fb85d54e8bcdacb445385  css/00-inline-style-00.css
a0494b70a5ad444fd698e769506b79f37c3f65fa68c08cc987b87eccd86ec1d6  css/01-v22-top-search-style.css
57338e6e2207f42d215200829350b1207a8e75f7197815dea9b7cdf321330364  css/02-v16-settings-style.css
eec54c4d6588d0f0c8d1d7816ed4bede0920b48f7a8de04df1b812332a5320df  css/03-v15-final-fixes.css
9a002ed787b7d0098fe2ad86468aebf23cb5707a7fe37cedb6ce55980c2558c9  css/04-v22-search-fix.css
3aed04dc81e3bcba2d6cd4598894fa14b8bbada06c63559b2269990727bcfd52  css/05-v21-clean-import-style.css
79aaa773d534efbb229cab7b735346e9c1aabaf25d803d6b07ac428113b22894  css/06-v22-focus-remove.css
a4930599c24d5d3d2c97e151b727ac07f2c0ab112ffe61be4d443d6765837d84  css/07-v23-search-professional.css
96277e74b95931bbef03d187de6f0b89df9a12939302514b1e5d55753bcc826d  css/08-v24-upgrades.css
9b3e953a5a0460188ab95daad3d7daa027c7413098c70fe9f772b57ae6610ea4  css/09-v25-upgrades-style.css
0f337af17d159aaddaa652f402e392a3c5c5cd1d523d97ff0e63acf661885748  css/10-v26-final-mobile-fix.css
54db8e9183f436b3ad979f7a6184115949561432ab74681cff22ea801084ea9d  css/100-nutrition-view-preferences-e18.css
c3d2e6379893aacafd9240931d1fab4e8543c73cc949223a398cad6abb2f4026  css/101-nutrition-visual-consistency-e19.css
c81d7ce30540d2d0feb88b7798519ebfb4b3d51a7c4d1e0b4f68c9d7a8089483  css/102-nutrition-autocomplete-accessibility-e20.css
3b01503f1d67c2f689308f8b1830a7b8aa00d83d2d701508514dddf303381d0c  css/103-nutrition-workflow-polish-e22.css
a5210372e4253a70c3b59f912e76e13d059b6579f6c965468e4bf29f22387e6c  css/104-nutrition-calculation-integrity-e23.css
f262d45b35d50af0bc14b72e68a3c21f0bb900518bd26d53054be14cce70e9fe  css/105-nutrition-safe-editor-e24.css
f8e302d7b51bc131c866894e070030c3df01f7d4c3d53be8c00fdfb88eaa241a  css/106-nutrition-recipe-quality-e25.css
ef5f4f582c96d0543bf15c16aa6b4c437999ef8c57470a357f4aed4dd0402bc5  css/107-nutrition-shopping-workflow-e26.css
0c846aa523fab5c96ce57da3fb088ecd0477d81f2e1d85d9bc41b54442727236  css/108-nutrition-shopping-review-e27.css
84523bf7d2422838df8b91170d1f0a10497a16da4d2d54648ce4328ee7d2793b  css/109-nutrition-shopping-recovery-e28.css
88e5685a5cc643a52da8330f3945a97cb97a9b6d274e0979f6d3393554b840e8  css/11-v27-polish.css
65a4a89300f65c1d9805ac53f20d47eccb9fa88bf8bed37c5cb70dc5ed9209a0  css/110-nutrition-week-plan-quick-actions-e29.css
187a281c28c16de72c0541e82341f513060e2bee07dda9aafe7af5ab45008239  css/111-nutrition-recipe-portion-adjustment-e30.css
d2bc545d32b00e1ae0b61621e8a8f494692f2c4a141013ea02369ba22649c631  css/112-nutrition-week-plan-copy-day-e31.css
7852a417f32bef1d598514a9f56a75990bf90b0e6eeed010a06e369919b504ea  css/113-nutrition-week-templates-e32.css
ad2fe5d5473b90542445fe02100a4c782e91e4d0943649bfc77b61112954e20b  css/114-nutrition-week-template-merge-e33.css
b4715d39dfb2e33c873358b0d03c7a1d84fc7c9d6335323f65b535dc8645bb37  css/115-nutrition-week-template-management-e34.css
4bbbcf44835f7144f23abb08551f649d247c7ae37955c81c9cd24d45cb1db7d3  css/116-nutrition-week-template-comparison-e35.css
21c4bd83b4df7478512d3281375c9da9c0b970966d338520b9cdd1caaea5af1b  css/117-nutrition-week-template-selection-e36.css
18405447ba7fb955015aa95ae13401ca478183a11f2e8bedf42f60e9b4a803cf  css/118-nutrition-week-template-target-day-e37.css
439f215912af1c0e9f1bab1e0c6bd0bf1691832e51d4516235aeaf286e696ebf  css/119-nutrition-week-template-bulk-target-e38.css
512b5fb858141f8b9b23990f4ff270529236ce4b01c46445199337bb9f561397  css/12-v28-workout-mode-style.css
57646d631c92992fdc149c9a8a4356493075a4c672c74595a074fc6ff13817c8  css/120-nutrition-week-template-change-review-e39.css
86ef1cb89a542a8e97de5ba2a50b05629baa4eee5da92fea2058795ae0ee51eb  css/121-nutrition-week-template-shopping-impact-e40.css
b1257e9a70875eda6169ca25e53124fc781a253a51b3611a5357cdc5ec9ca472  css/122-nutrition-week-template-shopping-handoff-e41.css
405d3750cad42bfc63ae69cc565640a99c5722ff29843c83954c3ebd70a9d50e  css/123-nutrition-week-template-post-apply-impact-e42.css
35af0af7122c29023aac7480860e0bb65e0778c0a0d443ff5ad189fc69961f75  css/124-nutrition-week-template-post-apply-export-e43.css
13098ca16bb0ba6e0ab16abd9185e5149470a6b942ed9731df6b46357a3c48ce  css/125-nutrition-responsive-accessibility-e44.css
8c4c6e37da0f2d029a9d83f894a7254332526864475f3dfea7aaf38af0c08537  css/126-nutrition-meal-shortcuts-e45.css
8e53490f42f150ee1a93f585af9743e00b741ed82d4282e6ca56721f496979a9  css/127-nutrition-pantry-recipe-assistant-e46.css
4398e4bde2fc754701cd268892e65df6d4c9136e90da37d6fa90fe6427ea8b75  css/128-nutrition-expiry-recipe-helper-e47.css
737177f5669fc1ae8974142c0ed15906df4fdf8a81c945e6d5bd79d88984807e  css/129-nutrition-kitchen-planner-e48.css
f8549e9ba8291092cbdc00431e090d065bdf3d399a1252672580e112e12a1ce7  css/13-v31-persistent-training-css.css
929fe9fe7751467586efe85c56c630f6522c5eed874317bb28a4730baa4c1c16  css/130-nutrition-kitchen-portions-e49.css
5c3453f57f919fd52b46bfaec19213d0941b5dabee19d4bee4ac96ab4ff748a8  css/131-nutrition-kitchen-shopping-handoff-e51.css
9c435daea5c6f8d07285a0a91cdde9c481adec1841722fa987903a3ac215bbb5  css/132-nutrition-recipe-preparation-pantry-e52.css
cbaead9d486d04e641c86606c53526eb78f85c134d99ea5c0b50bba15edd3d08  css/133-nutrition-recipe-quality-e53.css
99cd1c5a1709d47e18df8c6007fae013d60615bcd8f6a5614253d23acc787a9e  css/134-nutrition-food-quality-e54.css
fb4eaa1c5eb311138ac8abf0a3c69b35325bf4891fac1af5b0435d4cce199655  css/135-nutrition-quality-workbench-e55.css
2c4bacbe580fc6673ece955098cdfb1eadfffdbf84fc524d41c425906c58267a  css/136-nutrition-verification-review-e56.css
0ac4f0063c9cdd46482553b5569a5a245f1a07aa5e275e494a07209b1d98116d  css/137-nutrition-label-transcription-e57.css
4d4f3925b84963b569c97a53dd83d401f74a7469b72579881cb3f7581a273c1a  css/138-nutrition-food-quality-history-e58.css
bdf3eaad8041f08a75f3b700dc305746533ed3d9dc5ee2a03693562889d0cdfc  css/139-nutrition-food-quality-history-pagination-e59.css
394f0b871bae88e03437574c8b6b0b215f8e1d5d452ecb811fad3caf168e2fd6  css/14-v32-final-layout.css
fc450f74a61a82764e66692872daf7408f1fbf7ae03c6399c53cafa50363c623  css/140-nutrition-dashboard-e63.css
1c8b16c9dd3b711f3c7be58d7fbb8cf7a1c0c9e637851a35d77bbde80e369a9c  css/141-nutrition-meal-details-collapse-e64.css
00bb0cf9d203bdf8ae1142d65e925722d3214c6425913330411b992048dad4d4  css/142-nutrition-meal-editor-controls-e65.css
d9f36260967a2dbdb0e3d0ca195ed03ed642b172c414c8aa00f49b44bd4765e9  css/15-final-single-floating-nav.css
5784d4afdfad9b91af3b45c0d4cb94949d65d1dc9cbde2b4e0f57d20ae9c6e9f  css/16-v33-section-isolation.css
64247051abbc9e993dfd89efeb9776a7e062172f4ede3c1b06e349ec84158d60  css/17-v44-home-only-fix.css
cb6c6d93e2affbf58f75798ba9157943e34ce3d78e5d1926371a710bd98dc40d  css/18-v48-training-actuals-style.css
22f22a455a3b18b7779f50189a50741993d3f121b6b829b46fe4aa2167205c33  css/19-v49-training-cancel-comparison.css
d6eb7151b108cbbcd394289966ccbb344e62bc88e6054f833db11bf28cd55966  css/20-v54-template-style.css
74c1fb74e50c9a7dfa6bd341e73c52b08669ceec20835cef525ba80ea7dca8ed  css/21-v57-focus-task-style.css
ede15ea5e48f7e15a95f9b818b65c5a0e71240f72fbe0cac4778def0ffb8e4dc  css/22-v58-training-input-fix.css
d63fb79d7613abf2f663b94e58a6be2e4943d4f936234c76734d902fb3295806  css/23-v58-persistence-fix-style.css
c9d0c41934a21cb0470b989eb8b8e93f6f4b55017a9d637c32894ae338300a0b  css/24-v59-training-editor-style.css
df240e0eecd9a893d74bee085d4bea1145cf37bd7278427723270e0cfd6c2ef4  css/25-v60-training-fixes.css
5b58ebfed26a8b7a23a21cdfe2a1c857f640352e7aedc4096999b4eabb7e3564  css/26-v61-training-series-fix.css
b9f18f775228918c6a15cd2dd53b276199771a99056f993abd3fbf6830466785  css/27-v62-productivity-style.css
138efe7611296eb098e98874f860ea9df8aeb1837249905075f50b5c94def75e  css/28-v63-progress-metric-style.css
094b0423b984ba3d1612d0d33717ee1d1b49bb5deff9d044c882635b3e2e9be7  css/29-v78-training-finish-style.css
30c545d226f89a0b0523acaa99b8c496860d2656330d05eeb6c0baf45ec15421  css/30-agenda-structure-guard.css
918a1134931e5bac4a892dfc99d89177b932baa1bbf379cc78cfc59f75046133  css/31-v33-upgrades-style.css
e13942c3658e65f91621d58c00005cce2ad477fb123b2d05061ab234a843925b  css/32-v34-upgrades-style.css
b649775f9b78175b914aaa72d1f3e8d91d5e884fa8e2523f1c664688034e64a8  css/33-v35-upgrades-style.css
49540e75c3754814edb24739a12074750666dca438f99fd0b264b2c8e1fd9df4  css/34-v36-enhancements-style.css
e31931e6eecaf28d09ce1064d49bd3dec0c5436b59fc0bf7481f86e981b5e8fc  css/35-v37-advanced-style.css
0285456714e0c43d2e6d4e531c2d69962131b777805713ee31d892243030e971  css/36-v38-productivity-style.css
2a05f6e810aaefae0038b60fbb536d5657a7c3ae4525f7e58c486687507d6e8c  css/37-v39-sync-style.css
e5dc9ebef3fd52ad9e7374da035ac28fb50f0e50ae1056829b1b43d503ae7864  css/38-v40-smart-style.css
5e156f31c3cf8453fbcc78e42dc50381229fe38e4c23051aff85a35bafcc7f2b  css/39-v41-productivity-style.css
a42f3ad1254b142e7fb5e61fc353d2055c9c9aa3bd57773d0fadfae5d7f20305  css/40-v42-desktop-nav-enhancement.css
7e9387d79059502e952c9dcbfd6a3b9b5bf76ed7927fe305d5934595a487ef1d  css/41-v44-suite-style.css
04ecf3196ecac86680e9baa0ce46333a67a0a51d3cf7dd837c29e93d08109272  css/42-v45-productivity-style.css
ee846bb1a392921f35d85bbf0fafaa7ed4f2ab846994e366faed772c89351ca8  css/43-v46-timeblock-style.css
13474846dba8f0513c5920b5912c4f4440ab6113fddf3a8aca73db4038c4549f  css/44-v47-training-reps-style.css
7a21a01a5cca9122475f35076c5ebabd9dd7a9cefff42ad669bbcc08150efaae  css/45-v50-upgrades-style.css
a1183117a1bc1f22951ea3b35a99b52599f3b75e22832149f92e0117312dada1  css/46-v51-training-insights-style.css
a1f70063a670211df72009e18713f9bb97179a31994dd9fd917970e7a273314e  css/47-v52-training-progress-style.css
df42af5cf603816cd0bc29b78301c975608d626becc9e917a60e95d00d5a3177  css/48-v52-dashboard-style.css
65441079512904074e123a10dd1881b7e770ee32e02199ca2d8119b7dc7fbfd7  css/49-v43-planner-style.css
caf6f6920172fcdc332c537532265a00bbb831925b7776092e489ded1aabf24b  css/50-v52-workout-enhanced-style.css
8ede387b7212428cc6d0dbe15742262055a6fa79040e459df5aaeea811aa6818  css/51-v53-home-planning-style.css
dfc96f068ba6ab2da4e41d54c1cc54af824642c654271eb8ba0a4583d85f9e28  css/52-v55-upgrades-style.css
27abf30010e62fe2542864bdc729e21dca90cd51cfad5226c32aa0cf3169e8b1  css/53-v56-focus-insights-style.css
f5c14fe5a52dfd878d87abc8fb4ed0777081fe617eb714eedf2a5d1ef1d26fc1  css/54-v64-stability-hardening.css
8da83ef433256b4a8ec8c127a72dc4fe0415b7cb994bed195c2796b8bafca378  css/55-v87-personal-suite.css
4bd6c2510248f9c6706b40b186690723d139cf81202dca67a67ac894595f970d  css/56-v89-weather.css
bd1f8bddb3db3a6a68fbb5576184e05e0c58498ceaed6653fe6cb00c8427e952  css/57-v93-training-insights.css
2e2049496bf89d2ae695cb6343835b870bd969995c72ff9d6c3d7cdf42c750ee  css/58-v94-rest-tracking.css
9329e3d1a6a6dbad7d57341c35b04584b71e3b1c9930c6cf17ed55fa74899141  css/59-v96-training-final.css
f2125794a00982d205cf4a32a8b6b2333d2face3689c2b526da8762efd429b24  css/60-agenda-final-enhancements.css
3d2c1e0411214fa1aab59d0f97f649ff47fd8430b599d8a02efc5ecf1a0af346  css/61-v98-stability-improvements.css
9d1d2f7ba76f6107b5a6803568a70cf3a7043d96c585fbe6ebe1f2e455a8b790  css/62-training-collapsed.css
c42cb980c4a13ac7491eb8369e0b465f6ae54e114f6a9a3065d0d2151d0fc972  css/63-training-view-compact.css
4e47651cf05032fca55476f40e65a20a86ac41a731faab88500952882fb240ba  css/64-training-hide-home-summary.css
3f69d3c2bd1b96b70db8af80df01805ccf6f5782a992f6e5ea4a595a6397095c  css/65-training-stats-repair.css
82ca1b3c0ff2d57a3c0e1aa356df6fba797a9fff68771397d2fac7b4d509e57f  css/66-home-practical-summary.css
d7e09de0f73259bf83b5f933db0d7083be9c7beaf017d9b628f0e7b9625231b3  css/67-nutrition-daily-summary.css
57463025fcf441616d3f978edac6eaea97e0e73d05fb6aebbe1671e30d05a05b  css/68-nutrition-food-catalog.css
092e39d3453e215b8fcb5251ded25bfabae69686c3dccbecebcd9aea6a8017b3  css/69-nutrition-professional.css
18bcd4b40e97a723d00fc8a8492bc275ce047df995d4c8f315a8312d22326113  css/70-nutrition-autocomplete.css
90215e22d304644b029ee79af01261d800ae57fc2234cae94b547a5a3494ff92  css/71-nutrition-consumption.css
6cc55f733ef3f39f70a45f1e12444bfaa487138153d37e8f70d5de6ddd1df988  css/71-nutrition-meal-order.css
6e5f59abf862dcb9cf3da7ed7fec1d2dc79dc403e74d0ce73bbc5534b94cc7c1  css/72-nutrition-meal-builder.css
1efdc002757dc9a3f1e49ae00a87a766ceec4121befbeff58f51932d953bba84  css/73-nutrition-stage1-summary.css
d275d9a57b4ff93a622e7f9aff260e78d7e432f62b740f17410ee889c4c39da2  css/74-nutrition-quick-access.css
c9168a4754144c0b2400ed9c757fc738723c407ecb6be1f1cc97ea193b4c8ace  css/75-nutrition-data-protection.css
f8e82647970ad621780e71c26cfa000489d87b5e1e78395b7c905e76a910aa88  css/76-nutrition-advanced.css
5ec51023f6dcc74c8eb9a69fea6985fc0bbc7852c7f04f2868872667dd634a44  css/77-nutrition-stage5-polish.css
2d1c4e33abc16b29a5e7bae4ad4270ed9675f26603ed09a2d389950b77acaacc  css/78-nutrition-food-entry.css
873b70611d8e4aead3c4d4776fcded827ae905355955e351e65d5314305921ed  css/79-nutrition-units-preparation.css
8fc297c3cb4304a7206652d964d89fa6a5e3b5a44789784b2a680978242376ab  css/80-nutrition-routine-tools.css
4a6010b34d8d070c0e889dfe30fe4c13e18c04f93263266237abf178f16c0db5  css/81-nutrition-accessibility-final.css
3b387115a89df73078add67c7004471a9d5267171d1797145abdb40e815c6f10  css/82-nutrition-final-audit.css
9fa73613041406f048cc26590cd58f2a6d1c28c624da4f90755015d0d8cf92e7  css/83-nutrition-week-planner-shopping.css
0b8608e01977781809fbafd15fa7ee7f0a3533296e38b7a3e7c7958bfc0dc618  css/86-nutrition-week-plan-editor.css
100b18c45f4b6f2f692c3b2b4832e0848b2b6393cfb619dd936cebc06e981b33  css/87-nutrition-barcode-scanner.css
0c495226be9dcb62f8d5cf783675e92bada3cb699c099ba1eb84a44c60e2afd3  css/88-nutrition-quality-report.css
6fe0b2679e80a20949e1cbbdc63d0477fa343e375d545c56bba3c76158e3e1c0  css/89-nutrition-pantry.css
f0c8207e69b6914ecf06a54e0ef7da59289dcd2622a6d7af67aa59705819d5a2  css/90-nutrition-mobile-e6.css
51ddd80526f79d1298069d43bd0130eace29baca339c9352e2ca3b14020a51c5  css/91-nutrition-quick-registration-e7.css
8f40579ea939e2de236a6dbe51849e1f07e66567b8dd7eafe84041bc9a43ad27  css/92-nutrition-professional-finish-e10.css
bb29a28391699e11deb9a75bef01b254d0c9fdc573df521adfbe4790d3d9f043  css/93-nutrition-premium-dashboard-e11.css
5bb279a4e358438a15af273a9d457496357b353f6b73b2678ad0956d6d0ac927  css/94-nutrition-browse-filters-e12.css
8a0dc56938ef2509c13b22759d2e331a35cd047537e6991e03647e914c8a5735  css/95-nutrition-guided-layout-e13.css
2800315f2980ebb55ac372c24771b12167edb98ec0e2ab20d3cb21ad9fb554c5  css/96-nutrition-feedback-states-e14.css
f564abfd4ef0a397fefd0ebf93d3fec5264410549b2bdaa566a0775f3e25acd0  css/97-nutrition-task-hub-e15.css
0b2989b4934b570882d0244cafa156dd09efb2d63b72bfeb324cdd5f8f63e6fc  css/98-nutrition-meal-cards-e16.css
6452a242ce75e9379f13d49b12da096b58fa9f33c3213fb7674d5e2fc584f5b3  css/99-nutrition-microinteractions-e17.css
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
942f4743a7174c24fc43c03e65bff890cab054f2158c8d9250b25483a4f4ebc0  sql/39-nutrition-production-audit-e60.sql
f808f0e02ae9017dac9206676e8657df52b3adeaaab3603b1616bf796c62d125  sql/40-nutrition-shopping-sync-transaction-e61.sql
0d5bde9f98666b48a928e9bbc98d94044def028b2b7bdee2288a34615a3e34e5  sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
9fd261d0a7ecb13820592f6895ea6d3c29fda0dc72695544bd7ffbe24ed38978  sql/README.md
```

---

## E66-VALIDACION.txt

```text
Agenda FICH — Etapa E66
Lectura del resumen nutricional y avance de consumo
Fecha de trabajo: 08/12/2026

ALCANCE
Se agrega una capa de presentación al resumen diario y a los paneles individuales de consumo. La comparación de cada macronutriente usa los totales planificados y consumidos que ya emite js/55. El avance por comida cuenta las filas que ya dibuja js/54. No se modifica la lógica original de cálculo, guardado, sincronización ni el esquema de Supabase.

RESULTADOS
1) Suite Node completa
   Comando: node --test tests/*.test.cjs
   Resultado: 321/321 aprobadas; 0 fallidas.

2) Sintaxis JavaScript
   Comando: node --check para cada archivo js/*.js
   Resultado: 88/88 archivos correctos.

3) Auditoría E66 en Chromium
   Comando: python tests/e66_consumption_presentation_browser_audit.py
   Resultado: 80/80 comprobaciones aprobadas.
   Cobertura: 320, 390, 768 y 1366 px; temas claro y oscuro; conexión con el módulo real js/55; actualización por evento de consumo; progreso parcial, completo y pendiente por comida; datos incompletos; día sin cantidad planificada; valores superiores al plan; accesibilidad y ausencia de overflow.

4) Regresiones previas
   E63 panel principal: 40/40.
   E64 ocultar/mostrar detalles: 24/24.
   E65 editor de cantidades: 40/40.
   E15 herramientas y tarjetas: 4/4 viewports (320, 390, 768 y 1366 px), sin fallos.
   E16 tarjetas de comidas: 8/8.
   E24 editor seguro: 8/8.
   E44 responsividad y controles compartidos: 12/12.

5) Integridad de módulos protegidos
   E66-PROTEGIDOS.sha256: 274/274 archivos verificados (87 JavaScript, 142 CSS y 45 recursos SQL preexistentes en E65).
   No se modificaron los módulos JavaScript preexistentes ni archivos SQL. Se preservan los módulos centrales de Entrenamiento y Alimentación.
   E66 agrega CSS143 y JS87; el único archivo preexistente de ejecución de la aplicación modificado es index.html, solo para cargar estos dos recursos. README.md se actualizó para identificar E66 como etapa actual.

6) Base de datos
   No se agregan ni modifican tablas, columnas, policies, RPC ni migraciones. No se requiere ejecutar SQL.

LIMITACIONES
Las pruebas Chromium y Node usan datos locales simulados, aunque la auditoría E66 carga el módulo real js/55 para comprobar el contrato de eventos. No conectan a la instancia real de Supabase y no certifican RLS, persistencia remota, permisos ni sincronización multidispositivo. Completar tests/MANUAL-E66-CONSUMPTION-CHECKLIST.md con una cuenta de prueba antes de desplegar.
```

---

## E67-MANIFEST.sha256

```text
d1d39efdf7fc81d2c56210a2e5a22df4baba71c86618dc0f5d90a58cf037ef0b  index.html
828954cd5413532e6dea226d357709924a0c4e66666efcbd4a58ffb57aee3a59  README.md
857d429d11e81ebcef93d3a923136b35f5b2aa7553abd24e6f76749d20375430  README-ETAPA-E67.md
5a3a9650f3f6aca2c7b6628200b4c56a86cd204ddfd502c85a3c603a2e1ef79b  E67-VALIDACION.txt
2a7187c1d1dbe191507eec52ea0430a327b8fe4e0a8a5dc51cbb8cc31ceba8f3  E67-PROTEGIDOS.sha256
be9308a01c85b98e201248393296b1503d1b92b3754dce678da9301512cbf970  css/144-nutrition-food-entry-simplification-e67.css
1dab949e1ed848f188fb10329cfcc9392d43efc6fbbae18104277cb3cb6caaa8  js/88-nutrition-food-entry-simplification-e67.js
54c6b1bff40f232274a74fd37ca0b70325c71c4a47bf816c79d0ffe14810854d  tests/nutrition-food-entry-simplification-e67.test.cjs
2bef80d5ff573ded8b343dadbc29ebd00b75cdc24bf3d4b5e76dd140c1aaf031  tests/e67_food_entry_simplification_browser_audit.py
64892d01891299c2e5a1def87cc630a3f5b16e0266d19e8ce8d74c9352ca9d1a  tests/MANUAL-E67-FOOD-SEARCH-CHECKLIST.md
8ccc897296f5a79fd8bf3f28ce46df51b72daa96adad4bc22c01256e2d25b7d8  tests/artifacts/e67/food-entry-simplification-audit.json
2b1b0ad656fb3342b50414dd095b2fb3d1eeae205c236020e181e6d7b68f993d  tests/artifacts/e67/screenshots/390px-light-food-entry.png
754d81e34af15abc19250feecc7fa27b85cda8b97f6174d06c01c5223bebffcf  tests/artifacts/e67/screenshots/1366px-light-food-entry.png
```

---

## E67-PROTEGIDOS.sha256

```text
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
3cac2fc49df0d07651a2a76df9cb15daad128c403b157aa27227bddd04fe0e13  js/47-nutrition-food-catalog.js
a84d3f44b5cd01e5557f3283fbccfc914286913415b53aa0780cbf429cac500d  js/48-openfoodfacts-adapter.js
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
a01a3596eb982549aa54f3af9b38c8be5e506b82b723b7d1db4e82222db50cf4  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
a92be2576bb9d81468cbf2ed7c835f21eb4ee8e27bd790bd24a36934767d49f6  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
8fa3529a3544027f4e5c132fa8274b0096e30e0992d049b7b1533a9a6c6d94af  js/62-nutrition-week-planner-shopping.js
acff5544b79a72ac6ef277640fe03a9b5b62aacbb9a9030a475d737dd8d4fe56  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
c6ae1ab9a3163893a1e8aa2cc66e338c7ff73ee6f2bca59282b205ade1f6c643  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
3b94081ba6b4391a20a7db8f6a4ffdbc029d15f112382f74a692ebcaee07938f  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
30640cca4a773ad1c6fb19f30e28e3c607d5c55d0d9e3aaf2002613440311208  js/80-nutrition-kitchen-planner-e48.js
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
8cf3cac4efb9cd41d591808d0d2e1f6d9cdae8520a800fcfb91172424e68b15e  js/83-nutrition-food-quality-e54.js
6979e3b567f4079197dbd6a204d042a8672d539a4208d6602cef2e2a88ccef1e  js/84-nutrition-label-transcription-e57.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
087428eca06ee67e97faf8ac344381c8dae92b4d48877c2022903d8957dd7264  js/86-nutrition-meal-editor-controls-e65.js
a59f2c87e5ae321ca5a5386febe1e47cefc8f9d2a32add610c52b96b5d5e294b  js/87-nutrition-consumption-presentation-e66.js
646ec971ee621e1618c708b1f279631a58fd13c1109fb85d54e8bcdacb445385  css/00-inline-style-00.css
a0494b70a5ad444fd698e769506b79f37c3f65fa68c08cc987b87eccd86ec1d6  css/01-v22-top-search-style.css
57338e6e2207f42d215200829350b1207a8e75f7197815dea9b7cdf321330364  css/02-v16-settings-style.css
eec54c4d6588d0f0c8d1d7816ed4bede0920b48f7a8de04df1b812332a5320df  css/03-v15-final-fixes.css
9a002ed787b7d0098fe2ad86468aebf23cb5707a7fe37cedb6ce55980c2558c9  css/04-v22-search-fix.css
3aed04dc81e3bcba2d6cd4598894fa14b8bbada06c63559b2269990727bcfd52  css/05-v21-clean-import-style.css
79aaa773d534efbb229cab7b735346e9c1aabaf25d803d6b07ac428113b22894  css/06-v22-focus-remove.css
a4930599c24d5d3d2c97e151b727ac07f2c0ab112ffe61be4d443d6765837d84  css/07-v23-search-professional.css
96277e74b95931bbef03d187de6f0b89df9a12939302514b1e5d55753bcc826d  css/08-v24-upgrades.css
9b3e953a5a0460188ab95daad3d7daa027c7413098c70fe9f772b57ae6610ea4  css/09-v25-upgrades-style.css
0f337af17d159aaddaa652f402e392a3c5c5cd1d523d97ff0e63acf661885748  css/10-v26-final-mobile-fix.css
54db8e9183f436b3ad979f7a6184115949561432ab74681cff22ea801084ea9d  css/100-nutrition-view-preferences-e18.css
c3d2e6379893aacafd9240931d1fab4e8543c73cc949223a398cad6abb2f4026  css/101-nutrition-visual-consistency-e19.css
c81d7ce30540d2d0feb88b7798519ebfb4b3d51a7c4d1e0b4f68c9d7a8089483  css/102-nutrition-autocomplete-accessibility-e20.css
3b01503f1d67c2f689308f8b1830a7b8aa00d83d2d701508514dddf303381d0c  css/103-nutrition-workflow-polish-e22.css
a5210372e4253a70c3b59f912e76e13d059b6579f6c965468e4bf29f22387e6c  css/104-nutrition-calculation-integrity-e23.css
f262d45b35d50af0bc14b72e68a3c21f0bb900518bd26d53054be14cce70e9fe  css/105-nutrition-safe-editor-e24.css
f8e302d7b51bc131c866894e070030c3df01f7d4c3d53be8c00fdfb88eaa241a  css/106-nutrition-recipe-quality-e25.css
ef5f4f582c96d0543bf15c16aa6b4c437999ef8c57470a357f4aed4dd0402bc5  css/107-nutrition-shopping-workflow-e26.css
0c846aa523fab5c96ce57da3fb088ecd0477d81f2e1d85d9bc41b54442727236  css/108-nutrition-shopping-review-e27.css
84523bf7d2422838df8b91170d1f0a10497a16da4d2d54648ce4328ee7d2793b  css/109-nutrition-shopping-recovery-e28.css
88e5685a5cc643a52da8330f3945a97cb97a9b6d274e0979f6d3393554b840e8  css/11-v27-polish.css
65a4a89300f65c1d9805ac53f20d47eccb9fa88bf8bed37c5cb70dc5ed9209a0  css/110-nutrition-week-plan-quick-actions-e29.css
187a281c28c16de72c0541e82341f513060e2bee07dda9aafe7af5ab45008239  css/111-nutrition-recipe-portion-adjustment-e30.css
d2bc545d32b00e1ae0b61621e8a8f494692f2c4a141013ea02369ba22649c631  css/112-nutrition-week-plan-copy-day-e31.css
7852a417f32bef1d598514a9f56a75990bf90b0e6eeed010a06e369919b504ea  css/113-nutrition-week-templates-e32.css
ad2fe5d5473b90542445fe02100a4c782e91e4d0943649bfc77b61112954e20b  css/114-nutrition-week-template-merge-e33.css
b4715d39dfb2e33c873358b0d03c7a1d84fc7c9d6335323f65b535dc8645bb37  css/115-nutrition-week-template-management-e34.css
4bbbcf44835f7144f23abb08551f649d247c7ae37955c81c9cd24d45cb1db7d3  css/116-nutrition-week-template-comparison-e35.css
21c4bd83b4df7478512d3281375c9da9c0b970966d338520b9cdd1caaea5af1b  css/117-nutrition-week-template-selection-e36.css
18405447ba7fb955015aa95ae13401ca478183a11f2e8bedf42f60e9b4a803cf  css/118-nutrition-week-template-target-day-e37.css
439f215912af1c0e9f1bab1e0c6bd0bf1691832e51d4516235aeaf286e696ebf  css/119-nutrition-week-template-bulk-target-e38.css
512b5fb858141f8b9b23990f4ff270529236ce4b01c46445199337bb9f561397  css/12-v28-workout-mode-style.css
57646d631c92992fdc149c9a8a4356493075a4c672c74595a074fc6ff13817c8  css/120-nutrition-week-template-change-review-e39.css
86ef1cb89a542a8e97de5ba2a50b05629baa4eee5da92fea2058795ae0ee51eb  css/121-nutrition-week-template-shopping-impact-e40.css
b1257e9a70875eda6169ca25e53124fc781a253a51b3611a5357cdc5ec9ca472  css/122-nutrition-week-template-shopping-handoff-e41.css
405d3750cad42bfc63ae69cc565640a99c5722ff29843c83954c3ebd70a9d50e  css/123-nutrition-week-template-post-apply-impact-e42.css
35af0af7122c29023aac7480860e0bb65e0778c0a0d443ff5ad189fc69961f75  css/124-nutrition-week-template-post-apply-export-e43.css
13098ca16bb0ba6e0ab16abd9185e5149470a6b942ed9731df6b46357a3c48ce  css/125-nutrition-responsive-accessibility-e44.css
8c4c6e37da0f2d029a9d83f894a7254332526864475f3dfea7aaf38af0c08537  css/126-nutrition-meal-shortcuts-e45.css
8e53490f42f150ee1a93f585af9743e00b741ed82d4282e6ca56721f496979a9  css/127-nutrition-pantry-recipe-assistant-e46.css
4398e4bde2fc754701cd268892e65df6d4c9136e90da37d6fa90fe6427ea8b75  css/128-nutrition-expiry-recipe-helper-e47.css
737177f5669fc1ae8974142c0ed15906df4fdf8a81c945e6d5bd79d88984807e  css/129-nutrition-kitchen-planner-e48.css
f8549e9ba8291092cbdc00431e090d065bdf3d399a1252672580e112e12a1ce7  css/13-v31-persistent-training-css.css
929fe9fe7751467586efe85c56c630f6522c5eed874317bb28a4730baa4c1c16  css/130-nutrition-kitchen-portions-e49.css
5c3453f57f919fd52b46bfaec19213d0941b5dabee19d4bee4ac96ab4ff748a8  css/131-nutrition-kitchen-shopping-handoff-e51.css
9c435daea5c6f8d07285a0a91cdde9c481adec1841722fa987903a3ac215bbb5  css/132-nutrition-recipe-preparation-pantry-e52.css
cbaead9d486d04e641c86606c53526eb78f85c134d99ea5c0b50bba15edd3d08  css/133-nutrition-recipe-quality-e53.css
99cd1c5a1709d47e18df8c6007fae013d60615bcd8f6a5614253d23acc787a9e  css/134-nutrition-food-quality-e54.css
fb4eaa1c5eb311138ac8abf0a3c69b35325bf4891fac1af5b0435d4cce199655  css/135-nutrition-quality-workbench-e55.css
2c4bacbe580fc6673ece955098cdfb1eadfffdbf84fc524d41c425906c58267a  css/136-nutrition-verification-review-e56.css
0ac4f0063c9cdd46482553b5569a5a245f1a07aa5e275e494a07209b1d98116d  css/137-nutrition-label-transcription-e57.css
4d4f3925b84963b569c97a53dd83d401f74a7469b72579881cb3f7581a273c1a  css/138-nutrition-food-quality-history-e58.css
bdf3eaad8041f08a75f3b700dc305746533ed3d9dc5ee2a03693562889d0cdfc  css/139-nutrition-food-quality-history-pagination-e59.css
394f0b871bae88e03437574c8b6b0b215f8e1d5d452ecb811fad3caf168e2fd6  css/14-v32-final-layout.css
fc450f74a61a82764e66692872daf7408f1fbf7ae03c6399c53cafa50363c623  css/140-nutrition-dashboard-e63.css
1c8b16c9dd3b711f3c7be58d7fbb8cf7a1c0c9e637851a35d77bbde80e369a9c  css/141-nutrition-meal-details-collapse-e64.css
00bb0cf9d203bdf8ae1142d65e925722d3214c6425913330411b992048dad4d4  css/142-nutrition-meal-editor-controls-e65.css
4364ed50d08bb9c4f337f54872ea0aff927023be251902173825853405e9962c  css/143-nutrition-consumption-summary-e66.css
d9f36260967a2dbdb0e3d0ca195ed03ed642b172c414c8aa00f49b44bd4765e9  css/15-final-single-floating-nav.css
5784d4afdfad9b91af3b45c0d4cb94949d65d1dc9cbde2b4e0f57d20ae9c6e9f  css/16-v33-section-isolation.css
64247051abbc9e993dfd89efeb9776a7e062172f4ede3c1b06e349ec84158d60  css/17-v44-home-only-fix.css
cb6c6d93e2affbf58f75798ba9157943e34ce3d78e5d1926371a710bd98dc40d  css/18-v48-training-actuals-style.css
22f22a455a3b18b7779f50189a50741993d3f121b6b829b46fe4aa2167205c33  css/19-v49-training-cancel-comparison.css
d6eb7151b108cbbcd394289966ccbb344e62bc88e6054f833db11bf28cd55966  css/20-v54-template-style.css
74c1fb74e50c9a7dfa6bd341e73c52b08669ceec20835cef525ba80ea7dca8ed  css/21-v57-focus-task-style.css
ede15ea5e48f7e15a95f9b818b65c5a0e71240f72fbe0cac4778def0ffb8e4dc  css/22-v58-training-input-fix.css
d63fb79d7613abf2f663b94e58a6be2e4943d4f936234c76734d902fb3295806  css/23-v58-persistence-fix-style.css
c9d0c41934a21cb0470b989eb8b8e93f6f4b55017a9d637c32894ae338300a0b  css/24-v59-training-editor-style.css
df240e0eecd9a893d74bee085d4bea1145cf37bd7278427723270e0cfd6c2ef4  css/25-v60-training-fixes.css
5b58ebfed26a8b7a23a21cdfe2a1c857f640352e7aedc4096999b4eabb7e3564  css/26-v61-training-series-fix.css
b9f18f775228918c6a15cd2dd53b276199771a99056f993abd3fbf6830466785  css/27-v62-productivity-style.css
138efe7611296eb098e98874f860ea9df8aeb1837249905075f50b5c94def75e  css/28-v63-progress-metric-style.css
094b0423b984ba3d1612d0d33717ee1d1b49bb5deff9d044c882635b3e2e9be7  css/29-v78-training-finish-style.css
30c545d226f89a0b0523acaa99b8c496860d2656330d05eeb6c0baf45ec15421  css/30-agenda-structure-guard.css
918a1134931e5bac4a892dfc99d89177b932baa1bbf379cc78cfc59f75046133  css/31-v33-upgrades-style.css
e13942c3658e65f91621d58c00005cce2ad477fb123b2d05061ab234a843925b  css/32-v34-upgrades-style.css
b649775f9b78175b914aaa72d1f3e8d91d5e884fa8e2523f1c664688034e64a8  css/33-v35-upgrades-style.css
49540e75c3754814edb24739a12074750666dca438f99fd0b264b2c8e1fd9df4  css/34-v36-enhancements-style.css
e31931e6eecaf28d09ce1064d49bd3dec0c5436b59fc0bf7481f86e981b5e8fc  css/35-v37-advanced-style.css
0285456714e0c43d2e6d4e531c2d69962131b777805713ee31d892243030e971  css/36-v38-productivity-style.css
2a05f6e810aaefae0038b60fbb536d5657a7c3ae4525f7e58c486687507d6e8c  css/37-v39-sync-style.css
e5dc9ebef3fd52ad9e7374da035ac28fb50f0e50ae1056829b1b43d503ae7864  css/38-v40-smart-style.css
5e156f31c3cf8453fbcc78e42dc50381229fe38e4c23051aff85a35bafcc7f2b  css/39-v41-productivity-style.css
a42f3ad1254b142e7fb5e61fc353d2055c9c9aa3bd57773d0fadfae5d7f20305  css/40-v42-desktop-nav-enhancement.css
7e9387d79059502e952c9dcbfd6a3b9b5bf76ed7927fe305d5934595a487ef1d  css/41-v44-suite-style.css
04ecf3196ecac86680e9baa0ce46333a67a0a51d3cf7dd837c29e93d08109272  css/42-v45-productivity-style.css
ee846bb1a392921f35d85bbf0fafaa7ed4f2ab846994e366faed772c89351ca8  css/43-v46-timeblock-style.css
13474846dba8f0513c5920b5912c4f4440ab6113fddf3a8aca73db4038c4549f  css/44-v47-training-reps-style.css
7a21a01a5cca9122475f35076c5ebabd9dd7a9cefff42ad669bbcc08150efaae  css/45-v50-upgrades-style.css
a1183117a1bc1f22951ea3b35a99b52599f3b75e22832149f92e0117312dada1  css/46-v51-training-insights-style.css
a1f70063a670211df72009e18713f9bb97179a31994dd9fd917970e7a273314e  css/47-v52-training-progress-style.css
df42af5cf603816cd0bc29b78301c975608d626becc9e917a60e95d00d5a3177  css/48-v52-dashboard-style.css
65441079512904074e123a10dd1881b7e770ee32e02199ca2d8119b7dc7fbfd7  css/49-v43-planner-style.css
caf6f6920172fcdc332c537532265a00bbb831925b7776092e489ded1aabf24b  css/50-v52-workout-enhanced-style.css
8ede387b7212428cc6d0dbe15742262055a6fa79040e459df5aaeea811aa6818  css/51-v53-home-planning-style.css
dfc96f068ba6ab2da4e41d54c1cc54af824642c654271eb8ba0a4583d85f9e28  css/52-v55-upgrades-style.css
27abf30010e62fe2542864bdc729e21dca90cd51cfad5226c32aa0cf3169e8b1  css/53-v56-focus-insights-style.css
f5c14fe5a52dfd878d87abc8fb4ed0777081fe617eb714eedf2a5d1ef1d26fc1  css/54-v64-stability-hardening.css
8da83ef433256b4a8ec8c127a72dc4fe0415b7cb994bed195c2796b8bafca378  css/55-v87-personal-suite.css
4bd6c2510248f9c6706b40b186690723d139cf81202dca67a67ac894595f970d  css/56-v89-weather.css
bd1f8bddb3db3a6a68fbb5576184e05e0c58498ceaed6653fe6cb00c8427e952  css/57-v93-training-insights.css
2e2049496bf89d2ae695cb6343835b870bd969995c72ff9d6c3d7cdf42c750ee  css/58-v94-rest-tracking.css
9329e3d1a6a6dbad7d57341c35b04584b71e3b1c9930c6cf17ed55fa74899141  css/59-v96-training-final.css
f2125794a00982d205cf4a32a8b6b2333d2face3689c2b526da8762efd429b24  css/60-agenda-final-enhancements.css
3d2c1e0411214fa1aab59d0f97f649ff47fd8430b599d8a02efc5ecf1a0af346  css/61-v98-stability-improvements.css
9d1d2f7ba76f6107b5a6803568a70cf3a7043d96c585fbe6ebe1f2e455a8b790  css/62-training-collapsed.css
c42cb980c4a13ac7491eb8369e0b465f6ae54e114f6a9a3065d0d2151d0fc972  css/63-training-view-compact.css
4e47651cf05032fca55476f40e65a20a86ac41a731faab88500952882fb240ba  css/64-training-hide-home-summary.css
3f69d3c2bd1b96b70db8af80df01805ccf6f5782a992f6e5ea4a595a6397095c  css/65-training-stats-repair.css
82ca1b3c0ff2d57a3c0e1aa356df6fba797a9fff68771397d2fac7b4d509e57f  css/66-home-practical-summary.css
d7e09de0f73259bf83b5f933db0d7083be9c7beaf017d9b628f0e7b9625231b3  css/67-nutrition-daily-summary.css
57463025fcf441616d3f978edac6eaea97e0e73d05fb6aebbe1671e30d05a05b  css/68-nutrition-food-catalog.css
092e39d3453e215b8fcb5251ded25bfabae69686c3dccbecebcd9aea6a8017b3  css/69-nutrition-professional.css
18bcd4b40e97a723d00fc8a8492bc275ce047df995d4c8f315a8312d22326113  css/70-nutrition-autocomplete.css
90215e22d304644b029ee79af01261d800ae57fc2234cae94b547a5a3494ff92  css/71-nutrition-consumption.css
6cc55f733ef3f39f70a45f1e12444bfaa487138153d37e8f70d5de6ddd1df988  css/71-nutrition-meal-order.css
6e5f59abf862dcb9cf3da7ed7fec1d2dc79dc403e74d0ce73bbc5534b94cc7c1  css/72-nutrition-meal-builder.css
1efdc002757dc9a3f1e49ae00a87a766ceec4121befbeff58f51932d953bba84  css/73-nutrition-stage1-summary.css
d275d9a57b4ff93a622e7f9aff260e78d7e432f62b740f17410ee889c4c39da2  css/74-nutrition-quick-access.css
c9168a4754144c0b2400ed9c757fc738723c407ecb6be1f1cc97ea193b4c8ace  css/75-nutrition-data-protection.css
f8e82647970ad621780e71c26cfa000489d87b5e1e78395b7c905e76a910aa88  css/76-nutrition-advanced.css
5ec51023f6dcc74c8eb9a69fea6985fc0bbc7852c7f04f2868872667dd634a44  css/77-nutrition-stage5-polish.css
2d1c4e33abc16b29a5e7bae4ad4270ed9675f26603ed09a2d389950b77acaacc  css/78-nutrition-food-entry.css
873b70611d8e4aead3c4d4776fcded827ae905355955e351e65d5314305921ed  css/79-nutrition-units-preparation.css
8fc297c3cb4304a7206652d964d89fa6a5e3b5a44789784b2a680978242376ab  css/80-nutrition-routine-tools.css
4a6010b34d8d070c0e889dfe30fe4c13e18c04f93263266237abf178f16c0db5  css/81-nutrition-accessibility-final.css
3b387115a89df73078add67c7004471a9d5267171d1797145abdb40e815c6f10  css/82-nutrition-final-audit.css
9fa73613041406f048cc26590cd58f2a6d1c28c624da4f90755015d0d8cf92e7  css/83-nutrition-week-planner-shopping.css
0b8608e01977781809fbafd15fa7ee7f0a3533296e38b7a3e7c7958bfc0dc618  css/86-nutrition-week-plan-editor.css
100b18c45f4b6f2f692c3b2b4832e0848b2b6393cfb619dd936cebc06e981b33  css/87-nutrition-barcode-scanner.css
0c495226be9dcb62f8d5cf783675e92bada3cb699c099ba1eb84a44c60e2afd3  css/88-nutrition-quality-report.css
6fe0b2679e80a20949e1cbbdc63d0477fa343e375d545c56bba3c76158e3e1c0  css/89-nutrition-pantry.css
f0c8207e69b6914ecf06a54e0ef7da59289dcd2622a6d7af67aa59705819d5a2  css/90-nutrition-mobile-e6.css
51ddd80526f79d1298069d43bd0130eace29baca339c9352e2ca3b14020a51c5  css/91-nutrition-quick-registration-e7.css
8f40579ea939e2de236a6dbe51849e1f07e66567b8dd7eafe84041bc9a43ad27  css/92-nutrition-professional-finish-e10.css
bb29a28391699e11deb9a75bef01b254d0c9fdc573df521adfbe4790d3d9f043  css/93-nutrition-premium-dashboard-e11.css
5bb279a4e358438a15af273a9d457496357b353f6b73b2678ad0956d6d0ac927  css/94-nutrition-browse-filters-e12.css
8a0dc56938ef2509c13b22759d2e331a35cd047537e6991e03647e914c8a5735  css/95-nutrition-guided-layout-e13.css
2800315f2980ebb55ac372c24771b12167edb98ec0e2ab20d3cb21ad9fb554c5  css/96-nutrition-feedback-states-e14.css
f564abfd4ef0a397fefd0ebf93d3fec5264410549b2bdaa566a0775f3e25acd0  css/97-nutrition-task-hub-e15.css
0b2989b4934b570882d0244cafa156dd09efb2d63b72bfeb324cdd5f8f63e6fc  css/98-nutrition-meal-cards-e16.css
6452a242ce75e9379f13d49b12da096b58fa9f33c3213fb7674d5e2fc584f5b3  css/99-nutrition-microinteractions-e17.css
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
942f4743a7174c24fc43c03e65bff890cab054f2158c8d9250b25483a4f4ebc0  sql/39-nutrition-production-audit-e60.sql
f808f0e02ae9017dac9206676e8657df52b3adeaaab3603b1616bf796c62d125  sql/40-nutrition-shopping-sync-transaction-e61.sql
0d5bde9f98666b48a928e9bbc98d94044def028b2b7bdee2288a34615a3e34e5  sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
9fd261d0a7ecb13820592f6895ea6d3c29fda0dc72695544bd7ffbe24ed38978  sql/README.md
```

---

## E67-VALIDACION.txt

```text
AGENDAFICH — E67: SIMPLIFICACIÓN DE BÚSQUEDA Y ASIGNACIÓN DE ALIMENTOS
=====================================================================

Suite Node
- 328/328 pruebas aprobadas.
- 0 fallos.

Sintaxis
- 89/89 archivos JavaScript aprobados con node --check.

Auditoría visual/funcional nueva
- E67 Chromium: 96/96 comprobaciones aprobadas.
- Tamaños: 320, 390, 768 y 1366 px.
- Temas: claro y oscuro.
- Comprueba organización progresiva, conservación de nodos e IDs, plegado de opciones secundarias, acceso a cantidad, acción principal, Enter con sugerencia activa y ausencia de desbordamiento horizontal.

Regresiones
- E20 autocompletado accesible: 7/7.
- E7 registro rápido: aprobado en 320, 390 y 768 px.
- E15 herramientas/tarjetas: aprobado en 4 anchos.
- E16 tarjetas de comidas: 8/8.
- E24 editor seguro: 8/8.
- E44 responsividad general: 12/12.
- E63 panel principal: 40/40.
- E64 plegado de detalles: 24/24.
- E65 controles rápidos de cantidad: 40/40.
- E66 resumen y consumo: 80/80.

Integridad
- 276/276 archivos preexistentes protegidos comparados byte por byte con el ZIP E66.
- 88 JavaScript, 143 CSS y 45 recursos SQL protegidos sin cambios.
- Se agregan únicamente js/88-nutrition-food-entry-simplification-e67.js y css/144-nutrition-food-entry-simplification-e67.css; index.html suma sus dos referencias.
- 231 referencias locales CSS/JS comprobadas; 0 archivos ausentes en index.html.
- 530 IDs estáticos comprobados; 0 duplicados en index.html.
- No se modifican los módulos JavaScript/CSS de Entrenamiento ni los recursos SQL.

Límites
Las pruebas corren en local con DOM/datos controlados. No certifican conexión a Supabase productivo, políticas RLS, persistencia remota o sincronización multi-dispositivo. E67 no requiere migraciones SQL.
```

---

## E68-PROTEGIDOS.sha256

```text
# SHA-256 de recursos preexistentes idénticos a E67 (E68)
# Formato: <sha256>  <ruta relativa>
# Incluye exclusivamente archivos de js/, css/ y sql/ cuyo contenido no cambió.
# Archivos idénticos: 275 (JS 86, CSS 144, SQL 45)
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
a01a3596eb982549aa54f3af9b38c8be5e506b82b723b7d1db4e82222db50cf4  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
8fa3529a3544027f4e5c132fa8274b0096e30e0992d049b7b1533a9a6c6d94af  js/62-nutrition-week-planner-shopping.js
acff5544b79a72ac6ef277640fe03a9b5b62aacbb9a9030a475d737dd8d4fe56  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
c6ae1ab9a3163893a1e8aa2cc66e338c7ff73ee6f2bca59282b205ade1f6c643  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
3b94081ba6b4391a20a7db8f6a4ffdbc029d15f112382f74a692ebcaee07938f  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
30640cca4a773ad1c6fb19f30e28e3c607d5c55d0d9e3aaf2002613440311208  js/80-nutrition-kitchen-planner-e48.js
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
8cf3cac4efb9cd41d591808d0d2e1f6d9cdae8520a800fcfb91172424e68b15e  js/83-nutrition-food-quality-e54.js
6979e3b567f4079197dbd6a204d042a8672d539a4208d6602cef2e2a88ccef1e  js/84-nutrition-label-transcription-e57.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
087428eca06ee67e97faf8ac344381c8dae92b4d48877c2022903d8957dd7264  js/86-nutrition-meal-editor-controls-e65.js
a59f2c87e5ae321ca5a5386febe1e47cefc8f9d2a32add610c52b96b5d5e294b  js/87-nutrition-consumption-presentation-e66.js
1dab949e1ed848f188fb10329cfcc9392d43efc6fbbae18104277cb3cb6caaa8  js/88-nutrition-food-entry-simplification-e67.js
646ec971ee621e1618c708b1f279631a58fd13c1109fb85d54e8bcdacb445385  css/00-inline-style-00.css
a0494b70a5ad444fd698e769506b79f37c3f65fa68c08cc987b87eccd86ec1d6  css/01-v22-top-search-style.css
57338e6e2207f42d215200829350b1207a8e75f7197815dea9b7cdf321330364  css/02-v16-settings-style.css
eec54c4d6588d0f0c8d1d7816ed4bede0920b48f7a8de04df1b812332a5320df  css/03-v15-final-fixes.css
9a002ed787b7d0098fe2ad86468aebf23cb5707a7fe37cedb6ce55980c2558c9  css/04-v22-search-fix.css
3aed04dc81e3bcba2d6cd4598894fa14b8bbada06c63559b2269990727bcfd52  css/05-v21-clean-import-style.css
79aaa773d534efbb229cab7b735346e9c1aabaf25d803d6b07ac428113b22894  css/06-v22-focus-remove.css
a4930599c24d5d3d2c97e151b727ac07f2c0ab112ffe61be4d443d6765837d84  css/07-v23-search-professional.css
96277e74b95931bbef03d187de6f0b89df9a12939302514b1e5d55753bcc826d  css/08-v24-upgrades.css
9b3e953a5a0460188ab95daad3d7daa027c7413098c70fe9f772b57ae6610ea4  css/09-v25-upgrades-style.css
0f337af17d159aaddaa652f402e392a3c5c5cd1d523d97ff0e63acf661885748  css/10-v26-final-mobile-fix.css
54db8e9183f436b3ad979f7a6184115949561432ab74681cff22ea801084ea9d  css/100-nutrition-view-preferences-e18.css
c3d2e6379893aacafd9240931d1fab4e8543c73cc949223a398cad6abb2f4026  css/101-nutrition-visual-consistency-e19.css
c81d7ce30540d2d0feb88b7798519ebfb4b3d51a7c4d1e0b4f68c9d7a8089483  css/102-nutrition-autocomplete-accessibility-e20.css
3b01503f1d67c2f689308f8b1830a7b8aa00d83d2d701508514dddf303381d0c  css/103-nutrition-workflow-polish-e22.css
a5210372e4253a70c3b59f912e76e13d059b6579f6c965468e4bf29f22387e6c  css/104-nutrition-calculation-integrity-e23.css
f262d45b35d50af0bc14b72e68a3c21f0bb900518bd26d53054be14cce70e9fe  css/105-nutrition-safe-editor-e24.css
f8e302d7b51bc131c866894e070030c3df01f7d4c3d53be8c00fdfb88eaa241a  css/106-nutrition-recipe-quality-e25.css
ef5f4f582c96d0543bf15c16aa6b4c437999ef8c57470a357f4aed4dd0402bc5  css/107-nutrition-shopping-workflow-e26.css
0c846aa523fab5c96ce57da3fb088ecd0477d81f2e1d85d9bc41b54442727236  css/108-nutrition-shopping-review-e27.css
84523bf7d2422838df8b91170d1f0a10497a16da4d2d54648ce4328ee7d2793b  css/109-nutrition-shopping-recovery-e28.css
88e5685a5cc643a52da8330f3945a97cb97a9b6d274e0979f6d3393554b840e8  css/11-v27-polish.css
65a4a89300f65c1d9805ac53f20d47eccb9fa88bf8bed37c5cb70dc5ed9209a0  css/110-nutrition-week-plan-quick-actions-e29.css
187a281c28c16de72c0541e82341f513060e2bee07dda9aafe7af5ab45008239  css/111-nutrition-recipe-portion-adjustment-e30.css
d2bc545d32b00e1ae0b61621e8a8f494692f2c4a141013ea02369ba22649c631  css/112-nutrition-week-plan-copy-day-e31.css
7852a417f32bef1d598514a9f56a75990bf90b0e6eeed010a06e369919b504ea  css/113-nutrition-week-templates-e32.css
ad2fe5d5473b90542445fe02100a4c782e91e4d0943649bfc77b61112954e20b  css/114-nutrition-week-template-merge-e33.css
b4715d39dfb2e33c873358b0d03c7a1d84fc7c9d6335323f65b535dc8645bb37  css/115-nutrition-week-template-management-e34.css
4bbbcf44835f7144f23abb08551f649d247c7ae37955c81c9cd24d45cb1db7d3  css/116-nutrition-week-template-comparison-e35.css
21c4bd83b4df7478512d3281375c9da9c0b970966d338520b9cdd1caaea5af1b  css/117-nutrition-week-template-selection-e36.css
18405447ba7fb955015aa95ae13401ca478183a11f2e8bedf42f60e9b4a803cf  css/118-nutrition-week-template-target-day-e37.css
439f215912af1c0e9f1bab1e0c6bd0bf1691832e51d4516235aeaf286e696ebf  css/119-nutrition-week-template-bulk-target-e38.css
512b5fb858141f8b9b23990f4ff270529236ce4b01c46445199337bb9f561397  css/12-v28-workout-mode-style.css
57646d631c92992fdc149c9a8a4356493075a4c672c74595a074fc6ff13817c8  css/120-nutrition-week-template-change-review-e39.css
86ef1cb89a542a8e97de5ba2a50b05629baa4eee5da92fea2058795ae0ee51eb  css/121-nutrition-week-template-shopping-impact-e40.css
b1257e9a70875eda6169ca25e53124fc781a253a51b3611a5357cdc5ec9ca472  css/122-nutrition-week-template-shopping-handoff-e41.css
405d3750cad42bfc63ae69cc565640a99c5722ff29843c83954c3ebd70a9d50e  css/123-nutrition-week-template-post-apply-impact-e42.css
35af0af7122c29023aac7480860e0bb65e0778c0a0d443ff5ad189fc69961f75  css/124-nutrition-week-template-post-apply-export-e43.css
13098ca16bb0ba6e0ab16abd9185e5149470a6b942ed9731df6b46357a3c48ce  css/125-nutrition-responsive-accessibility-e44.css
8c4c6e37da0f2d029a9d83f894a7254332526864475f3dfea7aaf38af0c08537  css/126-nutrition-meal-shortcuts-e45.css
8e53490f42f150ee1a93f585af9743e00b741ed82d4282e6ca56721f496979a9  css/127-nutrition-pantry-recipe-assistant-e46.css
4398e4bde2fc754701cd268892e65df6d4c9136e90da37d6fa90fe6427ea8b75  css/128-nutrition-expiry-recipe-helper-e47.css
737177f5669fc1ae8974142c0ed15906df4fdf8a81c945e6d5bd79d88984807e  css/129-nutrition-kitchen-planner-e48.css
f8549e9ba8291092cbdc00431e090d065bdf3d399a1252672580e112e12a1ce7  css/13-v31-persistent-training-css.css
929fe9fe7751467586efe85c56c630f6522c5eed874317bb28a4730baa4c1c16  css/130-nutrition-kitchen-portions-e49.css
5c3453f57f919fd52b46bfaec19213d0941b5dabee19d4bee4ac96ab4ff748a8  css/131-nutrition-kitchen-shopping-handoff-e51.css
9c435daea5c6f8d07285a0a91cdde9c481adec1841722fa987903a3ac215bbb5  css/132-nutrition-recipe-preparation-pantry-e52.css
cbaead9d486d04e641c86606c53526eb78f85c134d99ea5c0b50bba15edd3d08  css/133-nutrition-recipe-quality-e53.css
99cd1c5a1709d47e18df8c6007fae013d60615bcd8f6a5614253d23acc787a9e  css/134-nutrition-food-quality-e54.css
fb4eaa1c5eb311138ac8abf0a3c69b35325bf4891fac1af5b0435d4cce199655  css/135-nutrition-quality-workbench-e55.css
2c4bacbe580fc6673ece955098cdfb1eadfffdbf84fc524d41c425906c58267a  css/136-nutrition-verification-review-e56.css
0ac4f0063c9cdd46482553b5569a5a245f1a07aa5e275e494a07209b1d98116d  css/137-nutrition-label-transcription-e57.css
4d4f3925b84963b569c97a53dd83d401f74a7469b72579881cb3f7581a273c1a  css/138-nutrition-food-quality-history-e58.css
bdf3eaad8041f08a75f3b700dc305746533ed3d9dc5ee2a03693562889d0cdfc  css/139-nutrition-food-quality-history-pagination-e59.css
394f0b871bae88e03437574c8b6b0b215f8e1d5d452ecb811fad3caf168e2fd6  css/14-v32-final-layout.css
fc450f74a61a82764e66692872daf7408f1fbf7ae03c6399c53cafa50363c623  css/140-nutrition-dashboard-e63.css
1c8b16c9dd3b711f3c7be58d7fbb8cf7a1c0c9e637851a35d77bbde80e369a9c  css/141-nutrition-meal-details-collapse-e64.css
00bb0cf9d203bdf8ae1142d65e925722d3214c6425913330411b992048dad4d4  css/142-nutrition-meal-editor-controls-e65.css
4364ed50d08bb9c4f337f54872ea0aff927023be251902173825853405e9962c  css/143-nutrition-consumption-summary-e66.css
be9308a01c85b98e201248393296b1503d1b92b3754dce678da9301512cbf970  css/144-nutrition-food-entry-simplification-e67.css
d9f36260967a2dbdb0e3d0ca195ed03ed642b172c414c8aa00f49b44bd4765e9  css/15-final-single-floating-nav.css
5784d4afdfad9b91af3b45c0d4cb94949d65d1dc9cbde2b4e0f57d20ae9c6e9f  css/16-v33-section-isolation.css
64247051abbc9e993dfd89efeb9776a7e062172f4ede3c1b06e349ec84158d60  css/17-v44-home-only-fix.css
cb6c6d93e2affbf58f75798ba9157943e34ce3d78e5d1926371a710bd98dc40d  css/18-v48-training-actuals-style.css
22f22a455a3b18b7779f50189a50741993d3f121b6b829b46fe4aa2167205c33  css/19-v49-training-cancel-comparison.css
d6eb7151b108cbbcd394289966ccbb344e62bc88e6054f833db11bf28cd55966  css/20-v54-template-style.css
74c1fb74e50c9a7dfa6bd341e73c52b08669ceec20835cef525ba80ea7dca8ed  css/21-v57-focus-task-style.css
ede15ea5e48f7e15a95f9b818b65c5a0e71240f72fbe0cac4778def0ffb8e4dc  css/22-v58-training-input-fix.css
d63fb79d7613abf2f663b94e58a6be2e4943d4f936234c76734d902fb3295806  css/23-v58-persistence-fix-style.css
c9d0c41934a21cb0470b989eb8b8e93f6f4b55017a9d637c32894ae338300a0b  css/24-v59-training-editor-style.css
df240e0eecd9a893d74bee085d4bea1145cf37bd7278427723270e0cfd6c2ef4  css/25-v60-training-fixes.css
5b58ebfed26a8b7a23a21cdfe2a1c857f640352e7aedc4096999b4eabb7e3564  css/26-v61-training-series-fix.css
b9f18f775228918c6a15cd2dd53b276199771a99056f993abd3fbf6830466785  css/27-v62-productivity-style.css
138efe7611296eb098e98874f860ea9df8aeb1837249905075f50b5c94def75e  css/28-v63-progress-metric-style.css
094b0423b984ba3d1612d0d33717ee1d1b49bb5deff9d044c882635b3e2e9be7  css/29-v78-training-finish-style.css
30c545d226f89a0b0523acaa99b8c496860d2656330d05eeb6c0baf45ec15421  css/30-agenda-structure-guard.css
918a1134931e5bac4a892dfc99d89177b932baa1bbf379cc78cfc59f75046133  css/31-v33-upgrades-style.css
e13942c3658e65f91621d58c00005cce2ad477fb123b2d05061ab234a843925b  css/32-v34-upgrades-style.css
b649775f9b78175b914aaa72d1f3e8d91d5e884fa8e2523f1c664688034e64a8  css/33-v35-upgrades-style.css
49540e75c3754814edb24739a12074750666dca438f99fd0b264b2c8e1fd9df4  css/34-v36-enhancements-style.css
e31931e6eecaf28d09ce1064d49bd3dec0c5436b59fc0bf7481f86e981b5e8fc  css/35-v37-advanced-style.css
0285456714e0c43d2e6d4e531c2d69962131b777805713ee31d892243030e971  css/36-v38-productivity-style.css
2a05f6e810aaefae0038b60fbb536d5657a7c3ae4525f7e58c486687507d6e8c  css/37-v39-sync-style.css
e5dc9ebef3fd52ad9e7374da035ac28fb50f0e50ae1056829b1b43d503ae7864  css/38-v40-smart-style.css
5e156f31c3cf8453fbcc78e42dc50381229fe38e4c23051aff85a35bafcc7f2b  css/39-v41-productivity-style.css
a42f3ad1254b142e7fb5e61fc353d2055c9c9aa3bd57773d0fadfae5d7f20305  css/40-v42-desktop-nav-enhancement.css
7e9387d79059502e952c9dcbfd6a3b9b5bf76ed7927fe305d5934595a487ef1d  css/41-v44-suite-style.css
04ecf3196ecac86680e9baa0ce46333a67a0a51d3cf7dd837c29e93d08109272  css/42-v45-productivity-style.css
ee846bb1a392921f35d85bbf0fafaa7ed4f2ab846994e366faed772c89351ca8  css/43-v46-timeblock-style.css
13474846dba8f0513c5920b5912c4f4440ab6113fddf3a8aca73db4038c4549f  css/44-v47-training-reps-style.css
7a21a01a5cca9122475f35076c5ebabd9dd7a9cefff42ad669bbcc08150efaae  css/45-v50-upgrades-style.css
a1183117a1bc1f22951ea3b35a99b52599f3b75e22832149f92e0117312dada1  css/46-v51-training-insights-style.css
a1f70063a670211df72009e18713f9bb97179a31994dd9fd917970e7a273314e  css/47-v52-training-progress-style.css
df42af5cf603816cd0bc29b78301c975608d626becc9e917a60e95d00d5a3177  css/48-v52-dashboard-style.css
65441079512904074e123a10dd1881b7e770ee32e02199ca2d8119b7dc7fbfd7  css/49-v43-planner-style.css
caf6f6920172fcdc332c537532265a00bbb831925b7776092e489ded1aabf24b  css/50-v52-workout-enhanced-style.css
8ede387b7212428cc6d0dbe15742262055a6fa79040e459df5aaeea811aa6818  css/51-v53-home-planning-style.css
dfc96f068ba6ab2da4e41d54c1cc54af824642c654271eb8ba0a4583d85f9e28  css/52-v55-upgrades-style.css
27abf30010e62fe2542864bdc729e21dca90cd51cfad5226c32aa0cf3169e8b1  css/53-v56-focus-insights-style.css
f5c14fe5a52dfd878d87abc8fb4ed0777081fe617eb714eedf2a5d1ef1d26fc1  css/54-v64-stability-hardening.css
8da83ef433256b4a8ec8c127a72dc4fe0415b7cb994bed195c2796b8bafca378  css/55-v87-personal-suite.css
4bd6c2510248f9c6706b40b186690723d139cf81202dca67a67ac894595f970d  css/56-v89-weather.css
bd1f8bddb3db3a6a68fbb5576184e05e0c58498ceaed6653fe6cb00c8427e952  css/57-v93-training-insights.css
2e2049496bf89d2ae695cb6343835b870bd969995c72ff9d6c3d7cdf42c750ee  css/58-v94-rest-tracking.css
9329e3d1a6a6dbad7d57341c35b04584b71e3b1c9930c6cf17ed55fa74899141  css/59-v96-training-final.css
f2125794a00982d205cf4a32a8b6b2333d2face3689c2b526da8762efd429b24  css/60-agenda-final-enhancements.css
3d2c1e0411214fa1aab59d0f97f649ff47fd8430b599d8a02efc5ecf1a0af346  css/61-v98-stability-improvements.css
9d1d2f7ba76f6107b5a6803568a70cf3a7043d96c585fbe6ebe1f2e455a8b790  css/62-training-collapsed.css
c42cb980c4a13ac7491eb8369e0b465f6ae54e114f6a9a3065d0d2151d0fc972  css/63-training-view-compact.css
4e47651cf05032fca55476f40e65a20a86ac41a731faab88500952882fb240ba  css/64-training-hide-home-summary.css
3f69d3c2bd1b96b70db8af80df01805ccf6f5782a992f6e5ea4a595a6397095c  css/65-training-stats-repair.css
82ca1b3c0ff2d57a3c0e1aa356df6fba797a9fff68771397d2fac7b4d509e57f  css/66-home-practical-summary.css
d7e09de0f73259bf83b5f933db0d7083be9c7beaf017d9b628f0e7b9625231b3  css/67-nutrition-daily-summary.css
57463025fcf441616d3f978edac6eaea97e0e73d05fb6aebbe1671e30d05a05b  css/68-nutrition-food-catalog.css
092e39d3453e215b8fcb5251ded25bfabae69686c3dccbecebcd9aea6a8017b3  css/69-nutrition-professional.css
18bcd4b40e97a723d00fc8a8492bc275ce047df995d4c8f315a8312d22326113  css/70-nutrition-autocomplete.css
90215e22d304644b029ee79af01261d800ae57fc2234cae94b547a5a3494ff92  css/71-nutrition-consumption.css
6cc55f733ef3f39f70a45f1e12444bfaa487138153d37e8f70d5de6ddd1df988  css/71-nutrition-meal-order.css
6e5f59abf862dcb9cf3da7ed7fec1d2dc79dc403e74d0ce73bbc5534b94cc7c1  css/72-nutrition-meal-builder.css
1efdc002757dc9a3f1e49ae00a87a766ceec4121befbeff58f51932d953bba84  css/73-nutrition-stage1-summary.css
d275d9a57b4ff93a622e7f9aff260e78d7e432f62b740f17410ee889c4c39da2  css/74-nutrition-quick-access.css
c9168a4754144c0b2400ed9c757fc738723c407ecb6be1f1cc97ea193b4c8ace  css/75-nutrition-data-protection.css
f8e82647970ad621780e71c26cfa000489d87b5e1e78395b7c905e76a910aa88  css/76-nutrition-advanced.css
5ec51023f6dcc74c8eb9a69fea6985fc0bbc7852c7f04f2868872667dd634a44  css/77-nutrition-stage5-polish.css
2d1c4e33abc16b29a5e7bae4ad4270ed9675f26603ed09a2d389950b77acaacc  css/78-nutrition-food-entry.css
873b70611d8e4aead3c4d4776fcded827ae905355955e351e65d5314305921ed  css/79-nutrition-units-preparation.css
8fc297c3cb4304a7206652d964d89fa6a5e3b5a44789784b2a680978242376ab  css/80-nutrition-routine-tools.css
4a6010b34d8d070c0e889dfe30fe4c13e18c04f93263266237abf178f16c0db5  css/81-nutrition-accessibility-final.css
3b387115a89df73078add67c7004471a9d5267171d1797145abdb40e815c6f10  css/82-nutrition-final-audit.css
9fa73613041406f048cc26590cd58f2a6d1c28c624da4f90755015d0d8cf92e7  css/83-nutrition-week-planner-shopping.css
0b8608e01977781809fbafd15fa7ee7f0a3533296e38b7a3e7c7958bfc0dc618  css/86-nutrition-week-plan-editor.css
100b18c45f4b6f2f692c3b2b4832e0848b2b6393cfb619dd936cebc06e981b33  css/87-nutrition-barcode-scanner.css
0c495226be9dcb62f8d5cf783675e92bada3cb699c099ba1eb84a44c60e2afd3  css/88-nutrition-quality-report.css
6fe0b2679e80a20949e1cbbdc63d0477fa343e375d545c56bba3c76158e3e1c0  css/89-nutrition-pantry.css
f0c8207e69b6914ecf06a54e0ef7da59289dcd2622a6d7af67aa59705819d5a2  css/90-nutrition-mobile-e6.css
51ddd80526f79d1298069d43bd0130eace29baca339c9352e2ca3b14020a51c5  css/91-nutrition-quick-registration-e7.css
8f40579ea939e2de236a6dbe51849e1f07e66567b8dd7eafe84041bc9a43ad27  css/92-nutrition-professional-finish-e10.css
bb29a28391699e11deb9a75bef01b254d0c9fdc573df521adfbe4790d3d9f043  css/93-nutrition-premium-dashboard-e11.css
5bb279a4e358438a15af273a9d457496357b353f6b73b2678ad0956d6d0ac927  css/94-nutrition-browse-filters-e12.css
8a0dc56938ef2509c13b22759d2e331a35cd047537e6991e03647e914c8a5735  css/95-nutrition-guided-layout-e13.css
2800315f2980ebb55ac372c24771b12167edb98ec0e2ab20d3cb21ad9fb554c5  css/96-nutrition-feedback-states-e14.css
f564abfd4ef0a397fefd0ebf93d3fec5264410549b2bdaa566a0775f3e25acd0  css/97-nutrition-task-hub-e15.css
0b2989b4934b570882d0244cafa156dd09efb2d63b72bfeb324cdd5f8f63e6fc  css/98-nutrition-meal-cards-e16.css
6452a242ce75e9379f13d49b12da096b58fa9f33c3213fb7674d5e2fc584f5b3  css/99-nutrition-microinteractions-e17.css
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
942f4743a7174c24fc43c03e65bff890cab054f2158c8d9250b25483a4f4ebc0  sql/39-nutrition-production-audit-e60.sql
f808f0e02ae9017dac9206676e8657df52b3adeaaab3603b1616bf796c62d125  sql/40-nutrition-shopping-sync-transaction-e61.sql
0d5bde9f98666b48a928e9bbc98d94044def028b2b7bdee2288a34615a3e34e5  sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
9fd261d0a7ecb13820592f6895ea6d3c29fda0dc72695544bd7ffbe24ed38978  sql/README.md
```

---

## E68-VALIDACION.txt

```text
AGENDAFICH — VALIDACIÓN E68
===========================

Suite Node
- 339/339 pruebas aprobadas (node --test tests/*.test.cjs).
- El resultado incluye pruebas nuevas E68 y todas las suites Node preexistentes.

Sintaxis y referencias
- 90/90 archivos JavaScript pasan node --check.
- 234/234 referencias locales CSS/JS del index.html existen.
- 530 IDs HTML, todos únicos (0 duplicados).

Auditoría nueva E68
- 112/112 comprobaciones Chromium aprobadas.
- 8 combinaciones de vista/tema: 320, 390, 768 y 1366 px; claro y oscuro.
- Incluye plegado/reapertura de comidas, tarjetas generadas dinámicamente, formulario real de alimentos propios, validación de cuatro nutrientes obligatorios, fibra opcional, persistencia simulada de campos desconocidos y edición que conserva/elimina marcadores correctamente.

Regresiones de catálogo y alimentos propios
- E54 calidad de alimentos: 10/10.
- E55 catálogo: 12/12.
- E56 verificación nutricional: 13/13.
- E57 transcripción de etiquetas: 15/15.
- E58 historial de calidad: 11/11.

Regresiones de Alimentación
- E15 panel de herramientas y tarjetas: aprobado en 4 tamaños (320, 390, 768 y 1366 px).
- E16 tarjetas de comidas: 8/8.
- E20 autocompletado y accesibilidad: 7/7.
- E24 editor seguro: 8/8.
- E63 panel principal: 40/40.
- E64 plegado de detalles: 24/24.
- E65 controles de cantidades: 40/40.
- E66 resumen y consumo: 80/80.
- E67 búsqueda y asignación: 96/96.

Integridad contra E67
- 86 archivos JavaScript preexistentes permanecen idénticos; 3 módulos de catálogo/avanzado se actualizaron intencionalmente y se agregó 1 módulo nuevo.
- 144 archivos CSS preexistentes permanecen idénticos; se agregó 1 hoja nueva.
- 45 recursos SQL permanecen idénticos; no se requiere migración.
- Los módulos de Entrenamiento permanecen idénticos.
- `index.html` solo incorpora las referencias CSS/JS de E68 al final de Alimentación.
- `E68-PROTEGIDOS.sha256` registra los hashes de los 275 recursos JS/CSS/SQL cuyo contenido no cambió.

Alcance de validación
Las pruebas automáticas y las auditorías Chromium usan fixtures/datos locales controlados; no ejecutan una validación integral contra la instancia productiva de Supabase. Por lo tanto, no certifican credenciales, RLS, políticas, sincronización entre dispositivos ni comportamiento remoto real. E68 no agrega ni modifica SQL.
```

---

## E69-PROTEGIDOS.sha256

```text
646ec971ee621e1618c708b1f279631a58fd13c1109fb85d54e8bcdacb445385  css/00-inline-style-00.css
a0494b70a5ad444fd698e769506b79f37c3f65fa68c08cc987b87eccd86ec1d6  css/01-v22-top-search-style.css
57338e6e2207f42d215200829350b1207a8e75f7197815dea9b7cdf321330364  css/02-v16-settings-style.css
eec54c4d6588d0f0c8d1d7816ed4bede0920b48f7a8de04df1b812332a5320df  css/03-v15-final-fixes.css
9a002ed787b7d0098fe2ad86468aebf23cb5707a7fe37cedb6ce55980c2558c9  css/04-v22-search-fix.css
3aed04dc81e3bcba2d6cd4598894fa14b8bbada06c63559b2269990727bcfd52  css/05-v21-clean-import-style.css
79aaa773d534efbb229cab7b735346e9c1aabaf25d803d6b07ac428113b22894  css/06-v22-focus-remove.css
a4930599c24d5d3d2c97e151b727ac07f2c0ab112ffe61be4d443d6765837d84  css/07-v23-search-professional.css
96277e74b95931bbef03d187de6f0b89df9a12939302514b1e5d55753bcc826d  css/08-v24-upgrades.css
9b3e953a5a0460188ab95daad3d7daa027c7413098c70fe9f772b57ae6610ea4  css/09-v25-upgrades-style.css
0f337af17d159aaddaa652f402e392a3c5c5cd1d523d97ff0e63acf661885748  css/10-v26-final-mobile-fix.css
54db8e9183f436b3ad979f7a6184115949561432ab74681cff22ea801084ea9d  css/100-nutrition-view-preferences-e18.css
c3d2e6379893aacafd9240931d1fab4e8543c73cc949223a398cad6abb2f4026  css/101-nutrition-visual-consistency-e19.css
c81d7ce30540d2d0feb88b7798519ebfb4b3d51a7c4d1e0b4f68c9d7a8089483  css/102-nutrition-autocomplete-accessibility-e20.css
3b01503f1d67c2f689308f8b1830a7b8aa00d83d2d701508514dddf303381d0c  css/103-nutrition-workflow-polish-e22.css
a5210372e4253a70c3b59f912e76e13d059b6579f6c965468e4bf29f22387e6c  css/104-nutrition-calculation-integrity-e23.css
f262d45b35d50af0bc14b72e68a3c21f0bb900518bd26d53054be14cce70e9fe  css/105-nutrition-safe-editor-e24.css
f8e302d7b51bc131c866894e070030c3df01f7d4c3d53be8c00fdfb88eaa241a  css/106-nutrition-recipe-quality-e25.css
ef5f4f582c96d0543bf15c16aa6b4c437999ef8c57470a357f4aed4dd0402bc5  css/107-nutrition-shopping-workflow-e26.css
0c846aa523fab5c96ce57da3fb088ecd0477d81f2e1d85d9bc41b54442727236  css/108-nutrition-shopping-review-e27.css
84523bf7d2422838df8b91170d1f0a10497a16da4d2d54648ce4328ee7d2793b  css/109-nutrition-shopping-recovery-e28.css
88e5685a5cc643a52da8330f3945a97cb97a9b6d274e0979f6d3393554b840e8  css/11-v27-polish.css
65a4a89300f65c1d9805ac53f20d47eccb9fa88bf8bed37c5cb70dc5ed9209a0  css/110-nutrition-week-plan-quick-actions-e29.css
187a281c28c16de72c0541e82341f513060e2bee07dda9aafe7af5ab45008239  css/111-nutrition-recipe-portion-adjustment-e30.css
d2bc545d32b00e1ae0b61621e8a8f494692f2c4a141013ea02369ba22649c631  css/112-nutrition-week-plan-copy-day-e31.css
7852a417f32bef1d598514a9f56a75990bf90b0e6eeed010a06e369919b504ea  css/113-nutrition-week-templates-e32.css
ad2fe5d5473b90542445fe02100a4c782e91e4d0943649bfc77b61112954e20b  css/114-nutrition-week-template-merge-e33.css
b4715d39dfb2e33c873358b0d03c7a1d84fc7c9d6335323f65b535dc8645bb37  css/115-nutrition-week-template-management-e34.css
4bbbcf44835f7144f23abb08551f649d247c7ae37955c81c9cd24d45cb1db7d3  css/116-nutrition-week-template-comparison-e35.css
21c4bd83b4df7478512d3281375c9da9c0b970966d338520b9cdd1caaea5af1b  css/117-nutrition-week-template-selection-e36.css
18405447ba7fb955015aa95ae13401ca478183a11f2e8bedf42f60e9b4a803cf  css/118-nutrition-week-template-target-day-e37.css
439f215912af1c0e9f1bab1e0c6bd0bf1691832e51d4516235aeaf286e696ebf  css/119-nutrition-week-template-bulk-target-e38.css
512b5fb858141f8b9b23990f4ff270529236ce4b01c46445199337bb9f561397  css/12-v28-workout-mode-style.css
57646d631c92992fdc149c9a8a4356493075a4c672c74595a074fc6ff13817c8  css/120-nutrition-week-template-change-review-e39.css
86ef1cb89a542a8e97de5ba2a50b05629baa4eee5da92fea2058795ae0ee51eb  css/121-nutrition-week-template-shopping-impact-e40.css
b1257e9a70875eda6169ca25e53124fc781a253a51b3611a5357cdc5ec9ca472  css/122-nutrition-week-template-shopping-handoff-e41.css
405d3750cad42bfc63ae69cc565640a99c5722ff29843c83954c3ebd70a9d50e  css/123-nutrition-week-template-post-apply-impact-e42.css
35af0af7122c29023aac7480860e0bb65e0778c0a0d443ff5ad189fc69961f75  css/124-nutrition-week-template-post-apply-export-e43.css
13098ca16bb0ba6e0ab16abd9185e5149470a6b942ed9731df6b46357a3c48ce  css/125-nutrition-responsive-accessibility-e44.css
8c4c6e37da0f2d029a9d83f894a7254332526864475f3dfea7aaf38af0c08537  css/126-nutrition-meal-shortcuts-e45.css
8e53490f42f150ee1a93f585af9743e00b741ed82d4282e6ca56721f496979a9  css/127-nutrition-pantry-recipe-assistant-e46.css
4398e4bde2fc754701cd268892e65df6d4c9136e90da37d6fa90fe6427ea8b75  css/128-nutrition-expiry-recipe-helper-e47.css
737177f5669fc1ae8974142c0ed15906df4fdf8a81c945e6d5bd79d88984807e  css/129-nutrition-kitchen-planner-e48.css
f8549e9ba8291092cbdc00431e090d065bdf3d399a1252672580e112e12a1ce7  css/13-v31-persistent-training-css.css
929fe9fe7751467586efe85c56c630f6522c5eed874317bb28a4730baa4c1c16  css/130-nutrition-kitchen-portions-e49.css
5c3453f57f919fd52b46bfaec19213d0941b5dabee19d4bee4ac96ab4ff748a8  css/131-nutrition-kitchen-shopping-handoff-e51.css
9c435daea5c6f8d07285a0a91cdde9c481adec1841722fa987903a3ac215bbb5  css/132-nutrition-recipe-preparation-pantry-e52.css
cbaead9d486d04e641c86606c53526eb78f85c134d99ea5c0b50bba15edd3d08  css/133-nutrition-recipe-quality-e53.css
99cd1c5a1709d47e18df8c6007fae013d60615bcd8f6a5614253d23acc787a9e  css/134-nutrition-food-quality-e54.css
fb4eaa1c5eb311138ac8abf0a3c69b35325bf4891fac1af5b0435d4cce199655  css/135-nutrition-quality-workbench-e55.css
2c4bacbe580fc6673ece955098cdfb1eadfffdbf84fc524d41c425906c58267a  css/136-nutrition-verification-review-e56.css
0ac4f0063c9cdd46482553b5569a5a245f1a07aa5e275e494a07209b1d98116d  css/137-nutrition-label-transcription-e57.css
4d4f3925b84963b569c97a53dd83d401f74a7469b72579881cb3f7581a273c1a  css/138-nutrition-food-quality-history-e58.css
bdf3eaad8041f08a75f3b700dc305746533ed3d9dc5ee2a03693562889d0cdfc  css/139-nutrition-food-quality-history-pagination-e59.css
394f0b871bae88e03437574c8b6b0b215f8e1d5d452ecb811fad3caf168e2fd6  css/14-v32-final-layout.css
fc450f74a61a82764e66692872daf7408f1fbf7ae03c6399c53cafa50363c623  css/140-nutrition-dashboard-e63.css
1c8b16c9dd3b711f3c7be58d7fbb8cf7a1c0c9e637851a35d77bbde80e369a9c  css/141-nutrition-meal-details-collapse-e64.css
00bb0cf9d203bdf8ae1142d65e925722d3214c6425913330411b992048dad4d4  css/142-nutrition-meal-editor-controls-e65.css
4364ed50d08bb9c4f337f54872ea0aff927023be251902173825853405e9962c  css/143-nutrition-consumption-summary-e66.css
be9308a01c85b98e201248393296b1503d1b92b3754dce678da9301512cbf970  css/144-nutrition-food-entry-simplification-e67.css
9d626d39537e4216d841d765ceb52c2bdb9e3c24203f758e37bf4be62f403aa9  css/145-nutrition-catalog-quality-details-e68.css
d9f36260967a2dbdb0e3d0ca195ed03ed642b172c414c8aa00f49b44bd4765e9  css/15-final-single-floating-nav.css
5784d4afdfad9b91af3b45c0d4cb94949d65d1dc9cbde2b4e0f57d20ae9c6e9f  css/16-v33-section-isolation.css
64247051abbc9e993dfd89efeb9776a7e062172f4ede3c1b06e349ec84158d60  css/17-v44-home-only-fix.css
cb6c6d93e2affbf58f75798ba9157943e34ce3d78e5d1926371a710bd98dc40d  css/18-v48-training-actuals-style.css
22f22a455a3b18b7779f50189a50741993d3f121b6b829b46fe4aa2167205c33  css/19-v49-training-cancel-comparison.css
d6eb7151b108cbbcd394289966ccbb344e62bc88e6054f833db11bf28cd55966  css/20-v54-template-style.css
74c1fb74e50c9a7dfa6bd341e73c52b08669ceec20835cef525ba80ea7dca8ed  css/21-v57-focus-task-style.css
ede15ea5e48f7e15a95f9b818b65c5a0e71240f72fbe0cac4778def0ffb8e4dc  css/22-v58-training-input-fix.css
d63fb79d7613abf2f663b94e58a6be2e4943d4f936234c76734d902fb3295806  css/23-v58-persistence-fix-style.css
c9d0c41934a21cb0470b989eb8b8e93f6f4b55017a9d637c32894ae338300a0b  css/24-v59-training-editor-style.css
df240e0eecd9a893d74bee085d4bea1145cf37bd7278427723270e0cfd6c2ef4  css/25-v60-training-fixes.css
5b58ebfed26a8b7a23a21cdfe2a1c857f640352e7aedc4096999b4eabb7e3564  css/26-v61-training-series-fix.css
b9f18f775228918c6a15cd2dd53b276199771a99056f993abd3fbf6830466785  css/27-v62-productivity-style.css
138efe7611296eb098e98874f860ea9df8aeb1837249905075f50b5c94def75e  css/28-v63-progress-metric-style.css
094b0423b984ba3d1612d0d33717ee1d1b49bb5deff9d044c882635b3e2e9be7  css/29-v78-training-finish-style.css
30c545d226f89a0b0523acaa99b8c496860d2656330d05eeb6c0baf45ec15421  css/30-agenda-structure-guard.css
918a1134931e5bac4a892dfc99d89177b932baa1bbf379cc78cfc59f75046133  css/31-v33-upgrades-style.css
e13942c3658e65f91621d58c00005cce2ad477fb123b2d05061ab234a843925b  css/32-v34-upgrades-style.css
b649775f9b78175b914aaa72d1f3e8d91d5e884fa8e2523f1c664688034e64a8  css/33-v35-upgrades-style.css
49540e75c3754814edb24739a12074750666dca438f99fd0b264b2c8e1fd9df4  css/34-v36-enhancements-style.css
e31931e6eecaf28d09ce1064d49bd3dec0c5436b59fc0bf7481f86e981b5e8fc  css/35-v37-advanced-style.css
0285456714e0c43d2e6d4e531c2d69962131b777805713ee31d892243030e971  css/36-v38-productivity-style.css
2a05f6e810aaefae0038b60fbb536d5657a7c3ae4525f7e58c486687507d6e8c  css/37-v39-sync-style.css
e5dc9ebef3fd52ad9e7374da035ac28fb50f0e50ae1056829b1b43d503ae7864  css/38-v40-smart-style.css
5e156f31c3cf8453fbcc78e42dc50381229fe38e4c23051aff85a35bafcc7f2b  css/39-v41-productivity-style.css
a42f3ad1254b142e7fb5e61fc353d2055c9c9aa3bd57773d0fadfae5d7f20305  css/40-v42-desktop-nav-enhancement.css
7e9387d79059502e952c9dcbfd6a3b9b5bf76ed7927fe305d5934595a487ef1d  css/41-v44-suite-style.css
04ecf3196ecac86680e9baa0ce46333a67a0a51d3cf7dd837c29e93d08109272  css/42-v45-productivity-style.css
ee846bb1a392921f35d85bbf0fafaa7ed4f2ab846994e366faed772c89351ca8  css/43-v46-timeblock-style.css
13474846dba8f0513c5920b5912c4f4440ab6113fddf3a8aca73db4038c4549f  css/44-v47-training-reps-style.css
7a21a01a5cca9122475f35076c5ebabd9dd7a9cefff42ad669bbcc08150efaae  css/45-v50-upgrades-style.css
a1183117a1bc1f22951ea3b35a99b52599f3b75e22832149f92e0117312dada1  css/46-v51-training-insights-style.css
a1f70063a670211df72009e18713f9bb97179a31994dd9fd917970e7a273314e  css/47-v52-training-progress-style.css
df42af5cf603816cd0bc29b78301c975608d626becc9e917a60e95d00d5a3177  css/48-v52-dashboard-style.css
65441079512904074e123a10dd1881b7e770ee32e02199ca2d8119b7dc7fbfd7  css/49-v43-planner-style.css
caf6f6920172fcdc332c537532265a00bbb831925b7776092e489ded1aabf24b  css/50-v52-workout-enhanced-style.css
8ede387b7212428cc6d0dbe15742262055a6fa79040e459df5aaeea811aa6818  css/51-v53-home-planning-style.css
dfc96f068ba6ab2da4e41d54c1cc54af824642c654271eb8ba0a4583d85f9e28  css/52-v55-upgrades-style.css
27abf30010e62fe2542864bdc729e21dca90cd51cfad5226c32aa0cf3169e8b1  css/53-v56-focus-insights-style.css
f5c14fe5a52dfd878d87abc8fb4ed0777081fe617eb714eedf2a5d1ef1d26fc1  css/54-v64-stability-hardening.css
8da83ef433256b4a8ec8c127a72dc4fe0415b7cb994bed195c2796b8bafca378  css/55-v87-personal-suite.css
4bd6c2510248f9c6706b40b186690723d139cf81202dca67a67ac894595f970d  css/56-v89-weather.css
bd1f8bddb3db3a6a68fbb5576184e05e0c58498ceaed6653fe6cb00c8427e952  css/57-v93-training-insights.css
2e2049496bf89d2ae695cb6343835b870bd969995c72ff9d6c3d7cdf42c750ee  css/58-v94-rest-tracking.css
9329e3d1a6a6dbad7d57341c35b04584b71e3b1c9930c6cf17ed55fa74899141  css/59-v96-training-final.css
f2125794a00982d205cf4a32a8b6b2333d2face3689c2b526da8762efd429b24  css/60-agenda-final-enhancements.css
3d2c1e0411214fa1aab59d0f97f649ff47fd8430b599d8a02efc5ecf1a0af346  css/61-v98-stability-improvements.css
9d1d2f7ba76f6107b5a6803568a70cf3a7043d96c585fbe6ebe1f2e455a8b790  css/62-training-collapsed.css
c42cb980c4a13ac7491eb8369e0b465f6ae54e114f6a9a3065d0d2151d0fc972  css/63-training-view-compact.css
4e47651cf05032fca55476f40e65a20a86ac41a731faab88500952882fb240ba  css/64-training-hide-home-summary.css
3f69d3c2bd1b96b70db8af80df01805ccf6f5782a992f6e5ea4a595a6397095c  css/65-training-stats-repair.css
82ca1b3c0ff2d57a3c0e1aa356df6fba797a9fff68771397d2fac7b4d509e57f  css/66-home-practical-summary.css
d7e09de0f73259bf83b5f933db0d7083be9c7beaf017d9b628f0e7b9625231b3  css/67-nutrition-daily-summary.css
57463025fcf441616d3f978edac6eaea97e0e73d05fb6aebbe1671e30d05a05b  css/68-nutrition-food-catalog.css
092e39d3453e215b8fcb5251ded25bfabae69686c3dccbecebcd9aea6a8017b3  css/69-nutrition-professional.css
18bcd4b40e97a723d00fc8a8492bc275ce047df995d4c8f315a8312d22326113  css/70-nutrition-autocomplete.css
90215e22d304644b029ee79af01261d800ae57fc2234cae94b547a5a3494ff92  css/71-nutrition-consumption.css
6cc55f733ef3f39f70a45f1e12444bfaa487138153d37e8f70d5de6ddd1df988  css/71-nutrition-meal-order.css
6e5f59abf862dcb9cf3da7ed7fec1d2dc79dc403e74d0ce73bbc5534b94cc7c1  css/72-nutrition-meal-builder.css
1efdc002757dc9a3f1e49ae00a87a766ceec4121befbeff58f51932d953bba84  css/73-nutrition-stage1-summary.css
d275d9a57b4ff93a622e7f9aff260e78d7e432f62b740f17410ee889c4c39da2  css/74-nutrition-quick-access.css
c9168a4754144c0b2400ed9c757fc738723c407ecb6be1f1cc97ea193b4c8ace  css/75-nutrition-data-protection.css
f8e82647970ad621780e71c26cfa000489d87b5e1e78395b7c905e76a910aa88  css/76-nutrition-advanced.css
5ec51023f6dcc74c8eb9a69fea6985fc0bbc7852c7f04f2868872667dd634a44  css/77-nutrition-stage5-polish.css
2d1c4e33abc16b29a5e7bae4ad4270ed9675f26603ed09a2d389950b77acaacc  css/78-nutrition-food-entry.css
873b70611d8e4aead3c4d4776fcded827ae905355955e351e65d5314305921ed  css/79-nutrition-units-preparation.css
8fc297c3cb4304a7206652d964d89fa6a5e3b5a44789784b2a680978242376ab  css/80-nutrition-routine-tools.css
4a6010b34d8d070c0e889dfe30fe4c13e18c04f93263266237abf178f16c0db5  css/81-nutrition-accessibility-final.css
3b387115a89df73078add67c7004471a9d5267171d1797145abdb40e815c6f10  css/82-nutrition-final-audit.css
9fa73613041406f048cc26590cd58f2a6d1c28c624da4f90755015d0d8cf92e7  css/83-nutrition-week-planner-shopping.css
0b8608e01977781809fbafd15fa7ee7f0a3533296e38b7a3e7c7958bfc0dc618  css/86-nutrition-week-plan-editor.css
100b18c45f4b6f2f692c3b2b4832e0848b2b6393cfb619dd936cebc06e981b33  css/87-nutrition-barcode-scanner.css
0c495226be9dcb62f8d5cf783675e92bada3cb699c099ba1eb84a44c60e2afd3  css/88-nutrition-quality-report.css
6fe0b2679e80a20949e1cbbdc63d0477fa343e375d545c56bba3c76158e3e1c0  css/89-nutrition-pantry.css
f0c8207e69b6914ecf06a54e0ef7da59289dcd2622a6d7af67aa59705819d5a2  css/90-nutrition-mobile-e6.css
51ddd80526f79d1298069d43bd0130eace29baca339c9352e2ca3b14020a51c5  css/91-nutrition-quick-registration-e7.css
8f40579ea939e2de236a6dbe51849e1f07e66567b8dd7eafe84041bc9a43ad27  css/92-nutrition-professional-finish-e10.css
bb29a28391699e11deb9a75bef01b254d0c9fdc573df521adfbe4790d3d9f043  css/93-nutrition-premium-dashboard-e11.css
5bb279a4e358438a15af273a9d457496357b353f6b73b2678ad0956d6d0ac927  css/94-nutrition-browse-filters-e12.css
8a0dc56938ef2509c13b22759d2e331a35cd047537e6991e03647e914c8a5735  css/95-nutrition-guided-layout-e13.css
2800315f2980ebb55ac372c24771b12167edb98ec0e2ab20d3cb21ad9fb554c5  css/96-nutrition-feedback-states-e14.css
f564abfd4ef0a397fefd0ebf93d3fec5264410549b2bdaa566a0775f3e25acd0  css/97-nutrition-task-hub-e15.css
0b2989b4934b570882d0244cafa156dd09efb2d63b72bfeb324cdd5f8f63e6fc  css/98-nutrition-meal-cards-e16.css
6452a242ce75e9379f13d49b12da096b58fa9f33c3213fb7674d5e2fc584f5b3  css/99-nutrition-microinteractions-e17.css
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
9d85585dded3b8a7c2136b3e997b6a05d1400c76776e0a0012f4637192e69de4  js/47-nutrition-food-catalog.js
f92bf7409474c904020eeaa6c0c1ee60b5091f643419d5a7312c3dce179317a3  js/48-openfoodfacts-adapter.js
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
a01a3596eb982549aa54f3af9b38c8be5e506b82b723b7d1db4e82222db50cf4  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
20e1f15d28bcd6751e8e33c22a92e2f59b0f9ebc835a608736a903d04dbafc56  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
8fa3529a3544027f4e5c132fa8274b0096e30e0992d049b7b1533a9a6c6d94af  js/62-nutrition-week-planner-shopping.js
acff5544b79a72ac6ef277640fe03a9b5b62aacbb9a9030a475d737dd8d4fe56  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
c6ae1ab9a3163893a1e8aa2cc66e338c7ff73ee6f2bca59282b205ade1f6c643  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
30640cca4a773ad1c6fb19f30e28e3c607d5c55d0d9e3aaf2002613440311208  js/80-nutrition-kitchen-planner-e48.js
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
8cf3cac4efb9cd41d591808d0d2e1f6d9cdae8520a800fcfb91172424e68b15e  js/83-nutrition-food-quality-e54.js
6979e3b567f4079197dbd6a204d042a8672d539a4208d6602cef2e2a88ccef1e  js/84-nutrition-label-transcription-e57.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
087428eca06ee67e97faf8ac344381c8dae92b4d48877c2022903d8957dd7264  js/86-nutrition-meal-editor-controls-e65.js
a59f2c87e5ae321ca5a5386febe1e47cefc8f9d2a32add610c52b96b5d5e294b  js/87-nutrition-consumption-presentation-e66.js
1dab949e1ed848f188fb10329cfcc9392d43efc6fbbae18104277cb3cb6caaa8  js/88-nutrition-food-entry-simplification-e67.js
8a4c3c12fc8f5fe9d2cb883a17ce87f3cfa9e4f9154ac3b3602f1f19dd675a92  js/89-nutrition-catalog-quality-details-e68.js
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
942f4743a7174c24fc43c03e65bff890cab054f2158c8d9250b25483a4f4ebc0  sql/39-nutrition-production-audit-e60.sql
f808f0e02ae9017dac9206676e8657df52b3adeaaab3603b1616bf796c62d125  sql/40-nutrition-shopping-sync-transaction-e61.sql
0d5bde9f98666b48a928e9bbc98d94044def028b2b7bdee2288a34615a3e34e5  sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
9fd261d0a7ecb13820592f6895ea6d3c29fda0dc72695544bd7ffbe24ed38978  sql/README.md
```

---

## E69-VALIDACION.txt

```text
AGENDAFICH — VALIDACIÓN E69
Fecha de ejecución: 2026-12-09
Base: AgendaFICH E68 — catálogo y alimentos personalizados

RESULTADO GENERAL
- Suite Node: 342/342 aprobadas; 0 fallidas.
- Sintaxis JavaScript: 90/90 archivos válidos (node --check).
- Referencias locales CSS/JS desde index.html: 233/233 existentes.
- IDs estáticos en index.html: 530; duplicados: 0.
- Auditoría E69 del plegado manual: 32/32.

E69 — CASOS DEL ERROR REPORTADO
Se probaron cuatro anchos: 390, 611 (ancho de la captura), 768 y 1366 px y dos temas (claro/oscuro):
- Una elección manual de cerrar se conserva después de actualizar el contenido de la tarjeta.
- Una segunda interacción permite volver a abrir/cerrar correctamente.
- Una preferencia global elegida expresamente puede prevalecer sobre la elección manual anterior.
- Una tarjeta insertada dinámicamente recibe la preferencia inicial y luego respeta las acciones manuales.
Total E69: 32/32, sin fallos.

REGRESIONES DE INTERFAZ Y FLUJOS
- E15: 4 tamaños, herramientas agrupadas, tarjetas, previsualización y acciones Editar/Eliminar presentes; 0 fallos; accesos dinámicos 10/10.
- E16: 8/8.
- E18: 8/8.
- E20: 7/7.
- E24: 8/8.
- E44: 12/12.
- E46: 17/17.
- E48: 18/18.
- E54: 10/10.
- E55: 12/12.
- E56: 13/13.
- E57: 15/15.
- E58: 11/11.
- E61: 17/17.
- E63: 40/40.
- E64: 24/24.
- E65: 40/40.
- E66: 80/80.
- E67: 96/96.
- E68: informe archivado de 112/112; no se declara una nueva ejecución de navegador E68 durante E69 debido a timeout en el arranque de ese harness. Las regresiones Node E68 sí están incluidas en 342/342.

AUDITORÍAS E48 Y E61 — FIXTURES
Las pruebas históricas asumían una fecha fija de octubre de 2026, anterior a la fecha de esta ejecución. Se actualizaron solo sus datos de prueba:
- E48: los lotes utilizables vencen en 2099; se conserva un lote vencido intencionalmente. Resultado 18/18.
- E61: el test selecciona la semana 2026-10-19 que corresponde a las filas simuladas. Resultado 17/17.
No se modificó la lógica de producción de cocina o compras.

INTEGRIDAD CONTRA E68
- JavaScript baseline: 90 archivos; solo js/73-nutrition-view-preferences-e18.js cambia intencionalmente.
- Los otros 89 JavaScript: idénticos byte por byte.
- CSS: 145/145 idénticos.
- SQL: 45/45 idénticos.
- index.html: solo cambia la versión de caché de js/73 a ?v=e69.
- No se modifica Entrenamiento ni se requiere SQL nuevo.
- E69-PROTEGIDOS.sha256: manifiesto de los 279 JS/CSS/SQL sin cambios.

LIMITACIONES
Las pruebas automáticas usan DOM, proveedores y datos simulados. No certifican Supabase productivo, RLS, sesión real ni sincronización entre dispositivos. Se incluye tests/MANUAL-E69-COMPREHENSIVE-AUDIT-CHECKLIST.md para validación en el entorno real.
```

---

## E70-PROTEGIDOS.sha256

```text
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
9d85585dded3b8a7c2136b3e997b6a05d1400c76776e0a0012f4637192e69de4  js/47-nutrition-food-catalog.js
f92bf7409474c904020eeaa6c0c1ee60b5091f643419d5a7312c3dce179317a3  js/48-openfoodfacts-adapter.js
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
a01a3596eb982549aa54f3af9b38c8be5e506b82b723b7d1db4e82222db50cf4  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
20e1f15d28bcd6751e8e33c22a92e2f59b0f9ebc835a608736a903d04dbafc56  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
8fa3529a3544027f4e5c132fa8274b0096e30e0992d049b7b1533a9a6c6d94af  js/62-nutrition-week-planner-shopping.js
acff5544b79a72ac6ef277640fe03a9b5b62aacbb9a9030a475d737dd8d4fe56  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
4eb2ffa0cde49aac409984e2eebdc062f33f6e8c32222af62da1a442340d6ccb  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
30640cca4a773ad1c6fb19f30e28e3c607d5c55d0d9e3aaf2002613440311208  js/80-nutrition-kitchen-planner-e48.js
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
8cf3cac4efb9cd41d591808d0d2e1f6d9cdae8520a800fcfb91172424e68b15e  js/83-nutrition-food-quality-e54.js
6979e3b567f4079197dbd6a204d042a8672d539a4208d6602cef2e2a88ccef1e  js/84-nutrition-label-transcription-e57.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
087428eca06ee67e97faf8ac344381c8dae92b4d48877c2022903d8957dd7264  js/86-nutrition-meal-editor-controls-e65.js
a59f2c87e5ae321ca5a5386febe1e47cefc8f9d2a32add610c52b96b5d5e294b  js/87-nutrition-consumption-presentation-e66.js
1dab949e1ed848f188fb10329cfcc9392d43efc6fbbae18104277cb3cb6caaa8  js/88-nutrition-food-entry-simplification-e67.js
8a4c3c12fc8f5fe9d2cb883a17ce87f3cfa9e4f9154ac3b3602f1f19dd675a92  js/89-nutrition-catalog-quality-details-e68.js
646ec971ee621e1618c708b1f279631a58fd13c1109fb85d54e8bcdacb445385  css/00-inline-style-00.css
a0494b70a5ad444fd698e769506b79f37c3f65fa68c08cc987b87eccd86ec1d6  css/01-v22-top-search-style.css
57338e6e2207f42d215200829350b1207a8e75f7197815dea9b7cdf321330364  css/02-v16-settings-style.css
eec54c4d6588d0f0c8d1d7816ed4bede0920b48f7a8de04df1b812332a5320df  css/03-v15-final-fixes.css
9a002ed787b7d0098fe2ad86468aebf23cb5707a7fe37cedb6ce55980c2558c9  css/04-v22-search-fix.css
3aed04dc81e3bcba2d6cd4598894fa14b8bbada06c63559b2269990727bcfd52  css/05-v21-clean-import-style.css
79aaa773d534efbb229cab7b735346e9c1aabaf25d803d6b07ac428113b22894  css/06-v22-focus-remove.css
a4930599c24d5d3d2c97e151b727ac07f2c0ab112ffe61be4d443d6765837d84  css/07-v23-search-professional.css
96277e74b95931bbef03d187de6f0b89df9a12939302514b1e5d55753bcc826d  css/08-v24-upgrades.css
9b3e953a5a0460188ab95daad3d7daa027c7413098c70fe9f772b57ae6610ea4  css/09-v25-upgrades-style.css
0f337af17d159aaddaa652f402e392a3c5c5cd1d523d97ff0e63acf661885748  css/10-v26-final-mobile-fix.css
54db8e9183f436b3ad979f7a6184115949561432ab74681cff22ea801084ea9d  css/100-nutrition-view-preferences-e18.css
c3d2e6379893aacafd9240931d1fab4e8543c73cc949223a398cad6abb2f4026  css/101-nutrition-visual-consistency-e19.css
c81d7ce30540d2d0feb88b7798519ebfb4b3d51a7c4d1e0b4f68c9d7a8089483  css/102-nutrition-autocomplete-accessibility-e20.css
3b01503f1d67c2f689308f8b1830a7b8aa00d83d2d701508514dddf303381d0c  css/103-nutrition-workflow-polish-e22.css
a5210372e4253a70c3b59f912e76e13d059b6579f6c965468e4bf29f22387e6c  css/104-nutrition-calculation-integrity-e23.css
f262d45b35d50af0bc14b72e68a3c21f0bb900518bd26d53054be14cce70e9fe  css/105-nutrition-safe-editor-e24.css
f8e302d7b51bc131c866894e070030c3df01f7d4c3d53be8c00fdfb88eaa241a  css/106-nutrition-recipe-quality-e25.css
ef5f4f582c96d0543bf15c16aa6b4c437999ef8c57470a357f4aed4dd0402bc5  css/107-nutrition-shopping-workflow-e26.css
0c846aa523fab5c96ce57da3fb088ecd0477d81f2e1d85d9bc41b54442727236  css/108-nutrition-shopping-review-e27.css
84523bf7d2422838df8b91170d1f0a10497a16da4d2d54648ce4328ee7d2793b  css/109-nutrition-shopping-recovery-e28.css
88e5685a5cc643a52da8330f3945a97cb97a9b6d274e0979f6d3393554b840e8  css/11-v27-polish.css
65a4a89300f65c1d9805ac53f20d47eccb9fa88bf8bed37c5cb70dc5ed9209a0  css/110-nutrition-week-plan-quick-actions-e29.css
187a281c28c16de72c0541e82341f513060e2bee07dda9aafe7af5ab45008239  css/111-nutrition-recipe-portion-adjustment-e30.css
d2bc545d32b00e1ae0b61621e8a8f494692f2c4a141013ea02369ba22649c631  css/112-nutrition-week-plan-copy-day-e31.css
7852a417f32bef1d598514a9f56a75990bf90b0e6eeed010a06e369919b504ea  css/113-nutrition-week-templates-e32.css
ad2fe5d5473b90542445fe02100a4c782e91e4d0943649bfc77b61112954e20b  css/114-nutrition-week-template-merge-e33.css
b4715d39dfb2e33c873358b0d03c7a1d84fc7c9d6335323f65b535dc8645bb37  css/115-nutrition-week-template-management-e34.css
4bbbcf44835f7144f23abb08551f649d247c7ae37955c81c9cd24d45cb1db7d3  css/116-nutrition-week-template-comparison-e35.css
21c4bd83b4df7478512d3281375c9da9c0b970966d338520b9cdd1caaea5af1b  css/117-nutrition-week-template-selection-e36.css
18405447ba7fb955015aa95ae13401ca478183a11f2e8bedf42f60e9b4a803cf  css/118-nutrition-week-template-target-day-e37.css
439f215912af1c0e9f1bab1e0c6bd0bf1691832e51d4516235aeaf286e696ebf  css/119-nutrition-week-template-bulk-target-e38.css
512b5fb858141f8b9b23990f4ff270529236ce4b01c46445199337bb9f561397  css/12-v28-workout-mode-style.css
57646d631c92992fdc149c9a8a4356493075a4c672c74595a074fc6ff13817c8  css/120-nutrition-week-template-change-review-e39.css
86ef1cb89a542a8e97de5ba2a50b05629baa4eee5da92fea2058795ae0ee51eb  css/121-nutrition-week-template-shopping-impact-e40.css
b1257e9a70875eda6169ca25e53124fc781a253a51b3611a5357cdc5ec9ca472  css/122-nutrition-week-template-shopping-handoff-e41.css
405d3750cad42bfc63ae69cc565640a99c5722ff29843c83954c3ebd70a9d50e  css/123-nutrition-week-template-post-apply-impact-e42.css
35af0af7122c29023aac7480860e0bb65e0778c0a0d443ff5ad189fc69961f75  css/124-nutrition-week-template-post-apply-export-e43.css
13098ca16bb0ba6e0ab16abd9185e5149470a6b942ed9731df6b46357a3c48ce  css/125-nutrition-responsive-accessibility-e44.css
8c4c6e37da0f2d029a9d83f894a7254332526864475f3dfea7aaf38af0c08537  css/126-nutrition-meal-shortcuts-e45.css
8e53490f42f150ee1a93f585af9743e00b741ed82d4282e6ca56721f496979a9  css/127-nutrition-pantry-recipe-assistant-e46.css
4398e4bde2fc754701cd268892e65df6d4c9136e90da37d6fa90fe6427ea8b75  css/128-nutrition-expiry-recipe-helper-e47.css
737177f5669fc1ae8974142c0ed15906df4fdf8a81c945e6d5bd79d88984807e  css/129-nutrition-kitchen-planner-e48.css
f8549e9ba8291092cbdc00431e090d065bdf3d399a1252672580e112e12a1ce7  css/13-v31-persistent-training-css.css
929fe9fe7751467586efe85c56c630f6522c5eed874317bb28a4730baa4c1c16  css/130-nutrition-kitchen-portions-e49.css
5c3453f57f919fd52b46bfaec19213d0941b5dabee19d4bee4ac96ab4ff748a8  css/131-nutrition-kitchen-shopping-handoff-e51.css
9c435daea5c6f8d07285a0a91cdde9c481adec1841722fa987903a3ac215bbb5  css/132-nutrition-recipe-preparation-pantry-e52.css
cbaead9d486d04e641c86606c53526eb78f85c134d99ea5c0b50bba15edd3d08  css/133-nutrition-recipe-quality-e53.css
99cd1c5a1709d47e18df8c6007fae013d60615bcd8f6a5614253d23acc787a9e  css/134-nutrition-food-quality-e54.css
fb4eaa1c5eb311138ac8abf0a3c69b35325bf4891fac1af5b0435d4cce199655  css/135-nutrition-quality-workbench-e55.css
2c4bacbe580fc6673ece955098cdfb1eadfffdbf84fc524d41c425906c58267a  css/136-nutrition-verification-review-e56.css
0ac4f0063c9cdd46482553b5569a5a245f1a07aa5e275e494a07209b1d98116d  css/137-nutrition-label-transcription-e57.css
4d4f3925b84963b569c97a53dd83d401f74a7469b72579881cb3f7581a273c1a  css/138-nutrition-food-quality-history-e58.css
bdf3eaad8041f08a75f3b700dc305746533ed3d9dc5ee2a03693562889d0cdfc  css/139-nutrition-food-quality-history-pagination-e59.css
394f0b871bae88e03437574c8b6b0b215f8e1d5d452ecb811fad3caf168e2fd6  css/14-v32-final-layout.css
fc450f74a61a82764e66692872daf7408f1fbf7ae03c6399c53cafa50363c623  css/140-nutrition-dashboard-e63.css
1c8b16c9dd3b711f3c7be58d7fbb8cf7a1c0c9e637851a35d77bbde80e369a9c  css/141-nutrition-meal-details-collapse-e64.css
00bb0cf9d203bdf8ae1142d65e925722d3214c6425913330411b992048dad4d4  css/142-nutrition-meal-editor-controls-e65.css
4364ed50d08bb9c4f337f54872ea0aff927023be251902173825853405e9962c  css/143-nutrition-consumption-summary-e66.css
be9308a01c85b98e201248393296b1503d1b92b3754dce678da9301512cbf970  css/144-nutrition-food-entry-simplification-e67.css
9d626d39537e4216d841d765ceb52c2bdb9e3c24203f758e37bf4be62f403aa9  css/145-nutrition-catalog-quality-details-e68.css
d9f36260967a2dbdb0e3d0ca195ed03ed642b172c414c8aa00f49b44bd4765e9  css/15-final-single-floating-nav.css
5784d4afdfad9b91af3b45c0d4cb94949d65d1dc9cbde2b4e0f57d20ae9c6e9f  css/16-v33-section-isolation.css
64247051abbc9e993dfd89efeb9776a7e062172f4ede3c1b06e349ec84158d60  css/17-v44-home-only-fix.css
cb6c6d93e2affbf58f75798ba9157943e34ce3d78e5d1926371a710bd98dc40d  css/18-v48-training-actuals-style.css
22f22a455a3b18b7779f50189a50741993d3f121b6b829b46fe4aa2167205c33  css/19-v49-training-cancel-comparison.css
d6eb7151b108cbbcd394289966ccbb344e62bc88e6054f833db11bf28cd55966  css/20-v54-template-style.css
74c1fb74e50c9a7dfa6bd341e73c52b08669ceec20835cef525ba80ea7dca8ed  css/21-v57-focus-task-style.css
ede15ea5e48f7e15a95f9b818b65c5a0e71240f72fbe0cac4778def0ffb8e4dc  css/22-v58-training-input-fix.css
d63fb79d7613abf2f663b94e58a6be2e4943d4f936234c76734d902fb3295806  css/23-v58-persistence-fix-style.css
c9d0c41934a21cb0470b989eb8b8e93f6f4b55017a9d637c32894ae338300a0b  css/24-v59-training-editor-style.css
df240e0eecd9a893d74bee085d4bea1145cf37bd7278427723270e0cfd6c2ef4  css/25-v60-training-fixes.css
5b58ebfed26a8b7a23a21cdfe2a1c857f640352e7aedc4096999b4eabb7e3564  css/26-v61-training-series-fix.css
b9f18f775228918c6a15cd2dd53b276199771a99056f993abd3fbf6830466785  css/27-v62-productivity-style.css
138efe7611296eb098e98874f860ea9df8aeb1837249905075f50b5c94def75e  css/28-v63-progress-metric-style.css
094b0423b984ba3d1612d0d33717ee1d1b49bb5deff9d044c882635b3e2e9be7  css/29-v78-training-finish-style.css
30c545d226f89a0b0523acaa99b8c496860d2656330d05eeb6c0baf45ec15421  css/30-agenda-structure-guard.css
918a1134931e5bac4a892dfc99d89177b932baa1bbf379cc78cfc59f75046133  css/31-v33-upgrades-style.css
e13942c3658e65f91621d58c00005cce2ad477fb123b2d05061ab234a843925b  css/32-v34-upgrades-style.css
b649775f9b78175b914aaa72d1f3e8d91d5e884fa8e2523f1c664688034e64a8  css/33-v35-upgrades-style.css
49540e75c3754814edb24739a12074750666dca438f99fd0b264b2c8e1fd9df4  css/34-v36-enhancements-style.css
e31931e6eecaf28d09ce1064d49bd3dec0c5436b59fc0bf7481f86e981b5e8fc  css/35-v37-advanced-style.css
0285456714e0c43d2e6d4e531c2d69962131b777805713ee31d892243030e971  css/36-v38-productivity-style.css
2a05f6e810aaefae0038b60fbb536d5657a7c3ae4525f7e58c486687507d6e8c  css/37-v39-sync-style.css
e5dc9ebef3fd52ad9e7374da035ac28fb50f0e50ae1056829b1b43d503ae7864  css/38-v40-smart-style.css
5e156f31c3cf8453fbcc78e42dc50381229fe38e4c23051aff85a35bafcc7f2b  css/39-v41-productivity-style.css
a42f3ad1254b142e7fb5e61fc353d2055c9c9aa3bd57773d0fadfae5d7f20305  css/40-v42-desktop-nav-enhancement.css
7e9387d79059502e952c9dcbfd6a3b9b5bf76ed7927fe305d5934595a487ef1d  css/41-v44-suite-style.css
04ecf3196ecac86680e9baa0ce46333a67a0a51d3cf7dd837c29e93d08109272  css/42-v45-productivity-style.css
ee846bb1a392921f35d85bbf0fafaa7ed4f2ab846994e366faed772c89351ca8  css/43-v46-timeblock-style.css
13474846dba8f0513c5920b5912c4f4440ab6113fddf3a8aca73db4038c4549f  css/44-v47-training-reps-style.css
7a21a01a5cca9122475f35076c5ebabd9dd7a9cefff42ad669bbcc08150efaae  css/45-v50-upgrades-style.css
a1183117a1bc1f22951ea3b35a99b52599f3b75e22832149f92e0117312dada1  css/46-v51-training-insights-style.css
a1f70063a670211df72009e18713f9bb97179a31994dd9fd917970e7a273314e  css/47-v52-training-progress-style.css
df42af5cf603816cd0bc29b78301c975608d626becc9e917a60e95d00d5a3177  css/48-v52-dashboard-style.css
65441079512904074e123a10dd1881b7e770ee32e02199ca2d8119b7dc7fbfd7  css/49-v43-planner-style.css
caf6f6920172fcdc332c537532265a00bbb831925b7776092e489ded1aabf24b  css/50-v52-workout-enhanced-style.css
8ede387b7212428cc6d0dbe15742262055a6fa79040e459df5aaeea811aa6818  css/51-v53-home-planning-style.css
dfc96f068ba6ab2da4e41d54c1cc54af824642c654271eb8ba0a4583d85f9e28  css/52-v55-upgrades-style.css
27abf30010e62fe2542864bdc729e21dca90cd51cfad5226c32aa0cf3169e8b1  css/53-v56-focus-insights-style.css
f5c14fe5a52dfd878d87abc8fb4ed0777081fe617eb714eedf2a5d1ef1d26fc1  css/54-v64-stability-hardening.css
8da83ef433256b4a8ec8c127a72dc4fe0415b7cb994bed195c2796b8bafca378  css/55-v87-personal-suite.css
4bd6c2510248f9c6706b40b186690723d139cf81202dca67a67ac894595f970d  css/56-v89-weather.css
bd1f8bddb3db3a6a68fbb5576184e05e0c58498ceaed6653fe6cb00c8427e952  css/57-v93-training-insights.css
2e2049496bf89d2ae695cb6343835b870bd969995c72ff9d6c3d7cdf42c750ee  css/58-v94-rest-tracking.css
9329e3d1a6a6dbad7d57341c35b04584b71e3b1c9930c6cf17ed55fa74899141  css/59-v96-training-final.css
f2125794a00982d205cf4a32a8b6b2333d2face3689c2b526da8762efd429b24  css/60-agenda-final-enhancements.css
3d2c1e0411214fa1aab59d0f97f649ff47fd8430b599d8a02efc5ecf1a0af346  css/61-v98-stability-improvements.css
9d1d2f7ba76f6107b5a6803568a70cf3a7043d96c585fbe6ebe1f2e455a8b790  css/62-training-collapsed.css
c42cb980c4a13ac7491eb8369e0b465f6ae54e114f6a9a3065d0d2151d0fc972  css/63-training-view-compact.css
4e47651cf05032fca55476f40e65a20a86ac41a731faab88500952882fb240ba  css/64-training-hide-home-summary.css
3f69d3c2bd1b96b70db8af80df01805ccf6f5782a992f6e5ea4a595a6397095c  css/65-training-stats-repair.css
82ca1b3c0ff2d57a3c0e1aa356df6fba797a9fff68771397d2fac7b4d509e57f  css/66-home-practical-summary.css
d7e09de0f73259bf83b5f933db0d7083be9c7beaf017d9b628f0e7b9625231b3  css/67-nutrition-daily-summary.css
57463025fcf441616d3f978edac6eaea97e0e73d05fb6aebbe1671e30d05a05b  css/68-nutrition-food-catalog.css
092e39d3453e215b8fcb5251ded25bfabae69686c3dccbecebcd9aea6a8017b3  css/69-nutrition-professional.css
18bcd4b40e97a723d00fc8a8492bc275ce047df995d4c8f315a8312d22326113  css/70-nutrition-autocomplete.css
90215e22d304644b029ee79af01261d800ae57fc2234cae94b547a5a3494ff92  css/71-nutrition-consumption.css
6cc55f733ef3f39f70a45f1e12444bfaa487138153d37e8f70d5de6ddd1df988  css/71-nutrition-meal-order.css
6e5f59abf862dcb9cf3da7ed7fec1d2dc79dc403e74d0ce73bbc5534b94cc7c1  css/72-nutrition-meal-builder.css
1efdc002757dc9a3f1e49ae00a87a766ceec4121befbeff58f51932d953bba84  css/73-nutrition-stage1-summary.css
d275d9a57b4ff93a622e7f9aff260e78d7e432f62b740f17410ee889c4c39da2  css/74-nutrition-quick-access.css
c9168a4754144c0b2400ed9c757fc738723c407ecb6be1f1cc97ea193b4c8ace  css/75-nutrition-data-protection.css
f8e82647970ad621780e71c26cfa000489d87b5e1e78395b7c905e76a910aa88  css/76-nutrition-advanced.css
5ec51023f6dcc74c8eb9a69fea6985fc0bbc7852c7f04f2868872667dd634a44  css/77-nutrition-stage5-polish.css
2d1c4e33abc16b29a5e7bae4ad4270ed9675f26603ed09a2d389950b77acaacc  css/78-nutrition-food-entry.css
873b70611d8e4aead3c4d4776fcded827ae905355955e351e65d5314305921ed  css/79-nutrition-units-preparation.css
8fc297c3cb4304a7206652d964d89fa6a5e3b5a44789784b2a680978242376ab  css/80-nutrition-routine-tools.css
4a6010b34d8d070c0e889dfe30fe4c13e18c04f93263266237abf178f16c0db5  css/81-nutrition-accessibility-final.css
3b387115a89df73078add67c7004471a9d5267171d1797145abdb40e815c6f10  css/82-nutrition-final-audit.css
9fa73613041406f048cc26590cd58f2a6d1c28c624da4f90755015d0d8cf92e7  css/83-nutrition-week-planner-shopping.css
0b8608e01977781809fbafd15fa7ee7f0a3533296e38b7a3e7c7958bfc0dc618  css/86-nutrition-week-plan-editor.css
100b18c45f4b6f2f692c3b2b4832e0848b2b6393cfb619dd936cebc06e981b33  css/87-nutrition-barcode-scanner.css
0c495226be9dcb62f8d5cf783675e92bada3cb699c099ba1eb84a44c60e2afd3  css/88-nutrition-quality-report.css
6fe0b2679e80a20949e1cbbdc63d0477fa343e375d545c56bba3c76158e3e1c0  css/89-nutrition-pantry.css
f0c8207e69b6914ecf06a54e0ef7da59289dcd2622a6d7af67aa59705819d5a2  css/90-nutrition-mobile-e6.css
51ddd80526f79d1298069d43bd0130eace29baca339c9352e2ca3b14020a51c5  css/91-nutrition-quick-registration-e7.css
8f40579ea939e2de236a6dbe51849e1f07e66567b8dd7eafe84041bc9a43ad27  css/92-nutrition-professional-finish-e10.css
bb29a28391699e11deb9a75bef01b254d0c9fdc573df521adfbe4790d3d9f043  css/93-nutrition-premium-dashboard-e11.css
5bb279a4e358438a15af273a9d457496357b353f6b73b2678ad0956d6d0ac927  css/94-nutrition-browse-filters-e12.css
8a0dc56938ef2509c13b22759d2e331a35cd047537e6991e03647e914c8a5735  css/95-nutrition-guided-layout-e13.css
2800315f2980ebb55ac372c24771b12167edb98ec0e2ab20d3cb21ad9fb554c5  css/96-nutrition-feedback-states-e14.css
f564abfd4ef0a397fefd0ebf93d3fec5264410549b2bdaa566a0775f3e25acd0  css/97-nutrition-task-hub-e15.css
0b2989b4934b570882d0244cafa156dd09efb2d63b72bfeb324cdd5f8f63e6fc  css/98-nutrition-meal-cards-e16.css
6452a242ce75e9379f13d49b12da096b58fa9f33c3213fb7674d5e2fc584f5b3  css/99-nutrition-microinteractions-e17.css
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
942f4743a7174c24fc43c03e65bff890cab054f2158c8d9250b25483a4f4ebc0  sql/39-nutrition-production-audit-e60.sql
f808f0e02ae9017dac9206676e8657df52b3adeaaab3603b1616bf796c62d125  sql/40-nutrition-shopping-sync-transaction-e61.sql
0d5bde9f98666b48a928e9bbc98d94044def028b2b7bdee2288a34615a3e34e5  sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
9fd261d0a7ecb13820592f6895ea6d3c29fda0dc72695544bd7ffbe24ed38978  sql/README.md
```

---

## E70-VALIDACION.txt

```text
AGENDAFICH — VALIDACIÓN E70
Fecha de ejecución: 2026-12-09
Base: AgendaFICH E69 — Auditoría integral

RESULTADO GENERAL
- Suite Node: 347/347 aprobadas; 0 fallidas.
- Sintaxis JavaScript: 90/90 archivos válidos (node --check).
- Referencias locales CSS/JS desde index.html: 233/233 existentes.
- IDs estáticos en index.html: 530; duplicados: 0.
- Auditoría E70 de foco de pestañas de despensa: 7/7.

CORRECCIÓN E70
- El módulo de despensa reconstruía su navegación al cambiar de pestaña, retirando el elemento enfocado.
- showTab detecta si el cambio se originó en la navegación y devuelve el foco al botón activo después de recrearlo, sin provocar scroll.
- Se probaron Inventario, Faltantes de compras, Uso de comidas y Movimientos; también Enter y retorno del foco al botón que abre la despensa.
- No se agregan lecturas/escrituras adicionales ni persistencia.

AUDITORÍAS DE NAVEGADOR EJECUTADAS EN E70
- E15: cuatro anchos (320, 390, 768, 1366); herramientas y tarjetas sin fallos; acciones dinámicas 10/10.
- E20: 7/7.
- E24: 8/8.
- E46: 17/17.
- E48: 18/18.
- E51: 17/17.
- E52: 17/17.
- E53: 7/7.
- E61: 17/17.
- E69: 32/32.
- E70: 7/7.

INTEGRIDAD CONTRA E69
- js/66-nutrition-pantry.js es el único JavaScript de producción modificado.
- Los otros 89 JS permanecen byte por byte iguales.
- Los 145 CSS permanecen byte por byte iguales.
- Los 41 archivos `.sql` y los 4 documentos Markdown dentro de `sql/` permanecen byte por byte iguales (45 recursos en total).
- index.html solo cambia la clave de caché de js/66 a ?v=e70.
- E70-PROTEGIDOS.sha256 incluye 279 archivos JS/CSS/SQL sin cambios.
- No se modificó Entrenamiento ni se requieren migraciones SQL.

LIMITACIONES
- Las pruebas utilizan DOM, Chromium y Supabase simulado.
- No certifican Supabase productivo, RLS, credenciales, persistencia entre cuentas ni sincronización entre dispositivos.
- La repetición de las auditorías de navegador E64/E68 expiró en el arranque en esta sesión; E64 conserva el resultado previo archivado de 24/24 y E68 el de 112/112. La suite Node completa incluye ambas familias de pruebas.
- Se incluye tests/MANUAL-E70-FLOW-AUDIT-CHECKLIST.md para validar la instancia real.
```

---

## E71-VALIDACION.txt

```text
AGENDAFICH — E71 — VALIDACIÓN FINAL
Fecha de ejecución: 2026-12-09
Base: AgendaFICH_Alimentacion_E70_auditoria_flujos.zip

RESUMEN
- Suite Node: 353/353 aprobadas, 0 fallidas.
- Sintaxis JavaScript: 91/91 archivos comprobados con node --check.
- Referencias locales href/src en index.html: 236/236 resueltas.
- Identificadores estáticos de index.html: 530; 530 únicos; 0 duplicados.
- Archivos SQL/documentación en sql/: 45.
- E71 navegador: 80/80.

AUDITORÍAS DE NAVEGADOR REEJECUTADAS
- E47 vencimientos: 20/20.
- E46 disponibilidad de recetas/despensa: 17/17.
- E48 plan de cocina: 18/18.
- E51 plan de cocina -> lista de compras: 17/17.
- E52 preparación e inventario: 17/17.
- E53 calidad de recetas: 7/7.
- E61 sincronización transaccional de compras: 17/17.
- E69 plegado manual de detalles: 32/32.
- E70 foco de teclado de despensa: 7/7.
- E71 feedback unificado: 80/80.
Total de comprobaciones en esas diez auditorías: 232/232.

INTEGRIDAD
- Los 90 archivos JS de E70: idénticos en E71.
- Los 145 archivos CSS de E70: idénticos en E71.
- Los 45 recursos de sql/ de E70: idénticos en E71.
- Se agregan 1 JS y 1 CSS nuevos (E71).
- index.html recibe dos referencias para cargar los módulos E71.
- Se actualiza README.md.
- Se vuelve date-independent el fixture E47; no se modifica su módulo de producción.
- No se modifica Entrenamiento.
- No se requiere ni se ejecuta migración SQL.

LIMITACIONES
La suite y las auditorías usan Chromium y datos/proveedores simulados. No certifican la instancia real de Supabase, RLS, aislamiento real de cuentas, permisos, persistencia remota ni sincronización entre dispositivos. Para eso se incluye tests/MANUAL-E71-FINAL-VALIDATION-CHECKLIST.md.
```

---

## tests/artifacts/e11/node-test-results.txt

```text
TAP version 13
# E9 integrated reliability checks completed.
# Subtest: el diario E9 guarda y recupera un lote por cuenta y tipo de operación
ok 1 - el diario E9 guarda y recupera un lote por cuenta y tipo de operación
  ---
  duration_ms: 3.737437
  type: 'test'
  ...
# Subtest: el diario rechaza reanudar un lote con ámbito diferente
ok 2 - el diario rechaza reanudar un lote con ámbito diferente
  ---
  duration_ms: 1.832139
  type: 'test'
  ...
# Subtest: el diario no permite sobrescribir una operación pendiente con otra clave
ok 3 - el diario no permite sobrescribir una operación pendiente con otra clave
  ---
  duration_ms: 0.665197
  type: 'test'
  ...
# Subtest: solo se elimina del diario la operación identificada por la misma clave
ok 4 - solo se elimina del diario la operación identificada por la misma clave
  ---
  duration_ms: 1.115356
  type: 'test'
  ...
# Subtest: una instantánea multi-paso ilegible no se sobrescribe
ok 5 - una instantánea multi-paso ilegible no se sobrescribe
  ---
  duration_ms: 2.166595
  type: 'test'
  ...
# Subtest: la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
ok 6 - la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
  ---
  duration_ms: 0.231193
  type: 'test'
  ...
# Subtest: el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
ok 7 - el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
  ---
  duration_ms: 0.092878
  type: 'test'
  ...
# Subtest: la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
ok 8 - la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
  ---
  duration_ms: 2.751844
  type: 'test'
  ...
# Subtest: la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
ok 9 - la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
  ---
  duration_ms: 0.402347
  type: 'test'
  ...
# Subtest: si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
ok 10 - si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
  ---
  duration_ms: 0.454535
  type: 'test'
  ...
# Subtest: repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
ok 11 - repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
  ---
  duration_ms: 0.178885
  type: 'test'
  ...
# Subtest: al reabrir repetir día se recupera el origen y destino del diario local
ok 12 - al reabrir repetir día se recupera el origen y destino del diario local
  ---
  duration_ms: 0.084586
  type: 'test'
  ...
# Subtest: deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
ok 13 - deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
  ---
  duration_ms: 0.285163
  type: 'test'
  ...
# Subtest: los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
ok 14 - los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
  ---
  duration_ms: 0.15483
  type: 'test'
  ...
# Subtest: E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
ok 15 - E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
  ---
  duration_ms: 0.437789
  type: 'test'
  ...
# Subtest: genera una clave UUID estable para identificar el intento de guardado
ok 16 - genera una clave UUID estable para identificar el intento de guardado
  ---
  duration_ms: 2.498118
  type: 'test'
  ...
# Subtest: guarda y recupera el borrador por cuenta y día
ok 17 - guarda y recupera el borrador por cuenta y día
  ---
  duration_ms: 3.077698
  type: 'test'
  ...
# Subtest: no permite sobrescribir un intento pendiente con otra clave
ok 18 - no permite sobrescribir un intento pendiente con otra clave
  ---
  duration_ms: 0.912064
  type: 'test'
  ...
# Subtest: rechaza borrar un intento con una clave diferente
ok 19 - rechaza borrar un intento con una clave diferente
  ---
  duration_ms: 0.933515
  type: 'test'
  ...
# Subtest: borra solo el intento confirmado con la misma clave
ok 20 - borra solo el intento confirmado con la misma clave
  ---
  duration_ms: 0.602754
  type: 'test'
  ...
# Subtest: rechaza un borrador que pertenezca a otra cuenta o día
ok 21 - rechaza un borrador que pertenezca a otra cuenta o día
  ---
  duration_ms: 0.824984
  type: 'test'
  ...
# Subtest: no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
ok 22 - no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
  ---
  duration_ms: 0.741671
  type: 'test'
  ...
# Subtest: el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
ok 23 - el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
  ---
  duration_ms: 0.318573
  type: 'test'
  ...
# Subtest: el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
ok 24 - el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
  ---
  duration_ms: 0.432862
  type: 'test'
  ...
# Subtest: un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
ok 25 - un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
  ---
  duration_ms: 1.701726
  type: 'test'
  ...
# Subtest: no se puede cerrar el diálogo mientras el guardado está en curso
ok 26 - no se puede cerrar el diálogo mientras el guardado está en curso
  ---
  duration_ms: 0.229841
  type: 'test'
  ...
# Subtest: si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
ok 27 - si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
  ---
  duration_ms: 0.287227
  type: 'test'
  ...
# Subtest: el HTML incluye el helper E8 una única vez
ok 28 - el HTML incluye el helper E8 una única vez
  ---
  duration_ms: 0.196601
  type: 'test'
  ...
# Subtest: la migración es aditiva, exige RLS y crea el índice único
ok 29 - la migración es aditiva, exige RLS y crea el índice único
  ---
  duration_ms: 0.234338
  type: 'test'
  ...
# Subtest: el postcheck es de solo lectura y revisa la unicidad y los permisos
ok 30 - el postcheck es de solo lectura y revisa la unicidad y los permisos
  ---
  duration_ms: 1.122796
  type: 'test'
  ...
# OK - la migración es transaccional y falla antes de cambiar permisos si falta el esquema/policy
# OK - revoca privilegios existentes, también los heredados por PUBLIC y anon
# OK - el catálogo solo concede lectura a authenticated
# OK - las tablas personales conceden solo CRUD
# OK - no revoca ni modifica los privilegios directos de service_role
# OK - verifica los privilegios efectivos y fuerza rollback si persiste un privilegio excesivo
# OK - no cambia filas ni elimina policies, funciones, tablas o índices
# Privilegios mínimos D2: 7 pruebas estáticas aprobadas.
# Subtest: tests/nutrition-minimum-privileges-d2.test.cjs
ok 3 - tests/nutrition-minimum-privileges-d2.test.cjs
  ---
  duration_ms: 28.55811
  type: 'test'
  ...
# ✓ E6 carga la hoja responsive después de los estilos de Alimentación
# ✓ La nueva hoja se limita a Alimentación y sus diálogos nutricionales
# ✓ Los rótulos nutricionales pueden envolver texto en pantallas estrechas
# ✓ La grilla de días no depende de desplazamiento horizontal en móvil
# ✓ Las pestañas de comida pueden ajustarse sin desbordar texto
# ✓ Los controles interactivos importantes alcanzan al menos 44 px en móvil
# ✓ Los campos de formulario usan 16 px para evitar zoom automático en Safari iOS
# ✓ Los formularios principales usan áreas seguras y altura del viewport dinámico
# ✓ La cabecera del editor permanece disponible al recorrer formularios largos
# ✓ Los diálogos secundarios contemplan pantalla apaisada
# ✓ E6 conserva movimiento reducido y modo de colores forzados
# ✓ El HTML conserva la estructura principal de Alimentación y no añade scripts nuevos
# ✓ Los diálogos de comida y objetivos tienen nombre accesible y modalidad declarada
# ✓ Los campos de objetivos quedan asociados a sus etiquetas
# ✓ La acción de guardar permanece legible sobre un fondo opaco en el formulario móvil
# ✓ Las áreas de toque siguen siendo amplias en dispositivos táctiles tipo tableta
# ✓ El botón Guardar objetivos queda dentro de una barra accesible en móvil
# ✓ El botón flotante global no tapa las tarjetas de Alimentación en móvil
# ✓ Los formularios siguen ofreciendo guardar y cerrar en móviles apaisados
# ✓ La hoja móvil no cambia el layout global ni define reglas fuera de Alimentación
# E6: 20 pruebas aprobadas.
# Subtest: tests/nutrition-mobile-accessibility-e6.test.cjs
ok 4 - tests/nutrition-mobile-accessibility-e6.test.cjs
  ---
  duration_ms: 29.614858
  type: 'test'
  ...
# ✓ Convierte kg a g sin mezclar magnitudes y calcula el faltante parcial
# ✓ El inventario que cubre todo el requerimiento elimina el producto de compras
# ✓ No deduce stock vencido ni artículos archivados
# ✓ Mantiene separados crudo, cocido, marca y dimensiones de unidad
# ✓ No inventa faltantes numéricos cuando la cantidad o la unidad son desconocidas
# ✓ Normaliza nombres y unidades habituales del español sin forzar unidades incompatibles
# ✓ La lista de compras consulta stock antes de guardar y ofrece registrar compras en la despensa
# ✓ El descuento confirmado usa RPC transaccional y la comida planificada queda protegida contra doble uso
# ✓ La migración limita acceso a filas propias y cambios de existencias mediante funciones protegidas
# ✓ El postcheck es estrictamente de solo lectura
# ✓ El HTML carga la despensa dentro de Alimentación y antes de uso interactivo, con CSS aislado y móvil
# Etapa E3: 11 pruebas aprobadas.
# Subtest: tests/nutrition-pantry-stage-e3.test.cjs
ok 5 - tests/nutrition-pantry-stage-e3.test.cjs
  ---
  duration_ms: 33.08987
  type: 'test'
  ...
# E11 premium dashboard checks completed.
# Subtest: E11 loads after the established nutrition styles without duplicate references
ok 34 - E11 loads after the established nutrition styles without duplicate references
  ---
  duration_ms: 0.820497
  type: 'test'
  ...
# Subtest: E11 defines dedicated light and dark design tokens scoped to Nutrition
ok 35 - E11 defines dedicated light and dark design tokens scoped to Nutrition
  ---
  duration_ms: 0.379083
  type: 'test'
  ...
# Subtest: primary action, save status and plan-versus-consumed hierarchy are explicit
ok 36 - primary action, save status and plan-versus-consumed hierarchy are explicit
  ---
  duration_ms: 0.193637
  type: 'test'
  ...
# Subtest: responsive rules keep day, meal, summary and action controls usable
ok 37 - responsive rules keep day, meal, summary and action controls usable
  ---
  duration_ms: 0.207358
  type: 'test'
  ...
# Subtest: shared navigation receives scoped styles only while Nutrition is active
ok 38 - shared navigation receives scoped styles only while Nutrition is active
  ---
  duration_ms: 0.447384
  type: 'test'
  ...
# Subtest: accessibility preferences are preserved
ok 39 - accessibility preferences are preserved
  ---
  duration_ms: 0.988877
  type: 'test'
  ...
# E10 professional finish checks completed.
# Subtest: E10 se carga después de los ajustes E6 y E7
ok 40 - E10 se carga después de los ajustes E6 y E7
  ---
  duration_ms: 0.7818
  type: 'test'
  ...
# Subtest: el sistema visual incluye tema oscuro y tema claro
ok 41 - el sistema visual incluye tema oscuro y tema claro
  ---
  duration_ms: 0.497148
  type: 'test'
  ...
# Subtest: los estados de sincronización diferencian guardado, pendiente, advertencia y error
ok 42 - los estados de sincronización diferencian guardado, pendiente, advertencia y error
  ---
  duration_ms: 0.184864
  type: 'test'
  ...
# Subtest: controles y tarjetas tienen foco visible y estados activos explícitos
ok 43 - controles y tarjetas tienen foco visible y estados activos explícitos
  ---
  duration_ms: 0.173127
  type: 'test'
  ...
# Subtest: la capa visual respeta movimiento reducido y alto contraste
ok 44 - la capa visual respeta movimiento reducido y alto contraste
  ---
  duration_ms: 0.204113
  type: 'test'
  ...
# Subtest: la hoja no redefine estilos globales de secciones ajenas
ok 45 - la hoja no redefine estilos globales de secciones ajenas
  ---
  duration_ms: 0.33016
  type: 'test'
  ...
# ✓ Una cantidad guardada en gramos se reutiliza con el mismo valor
# ✓ Se conserva una unidad ml solo si existe densidad válida
# ✓ Unidad y porción requieren equivalencia positiva a gramos
# ✓ Los nutrientes incompletos impiden el atajo de agregar
# ✓ Un estado de calidad incompleto bloquea el atajo incluso si falta la lista detallada
# ✓ Las cantidades inválidas o desmesuradas se rechazan
# ✓ Los registros antiguos con unidad de última operación ausente no se reinterpretan
# ✓ El HTML declara un estado accesible para confirmar el registro rápido
# ✓ La tarjeta ofrece elegir cantidad y agregar rápidamente con unidad explícita
# ✓ Los accesos conservan procedencia y marcadores de nutrientes faltantes
# ✓ El módulo vuelve a leer el almacén de la cuenta activa al mostrar la app
# ✓ Los botones del atajo cumplen mínimo táctil de 44 px y estados de foco
# E7: 12 pruebas aprobadas.
# Subtest: tests/nutrition-quick-registration-e7.test.cjs
ok 8 - tests/nutrition-quick-registration-e7.test.cjs
  ---
  duration_ms: 35.526496
  type: 'test'
  ...
# ✓ La migración agrega instrucciones, tiempos y vínculo de variante sin eliminar datos previos
# ✓ La base limita minutos, tipo de lista, cantidad de pasos y longitud de cada paso en servidor
# ✓ Una variante no puede apuntar a sí misma ni a una receta de otra cuenta
# ✓ El historial guarda una instantánea de ingredientes, pasos, tiempos y nutrición
# ✓ La tabla de historial tiene RLS y el cliente autenticado recibe solo SELECT directo
# ✓ El registro de preparación es RPC SECURITY DEFINER con comprobación explícita de usuario y receta propia
# ✓ La clave idempotente evita duplicar preparaciones al reintentar una respuesta incierta
# ✓ El postcheck no modifica la base de datos
# ✓ El módulo de persistencia valida los pasos y tiempos antes de guardar la receta
# ✓ El registro de preparación envía una solicitud autenticada al RPC y valida fecha, peso y porciones
# ✓ La interfaz incluye pasos, tiempos, variante separada y registro de tandas
# ✓ El modo de cocina avanza, retrocede y solicita Wake Lock cuando el navegador lo admite
# ✓ El historial presenta los valores de la instantánea y conserva preparaciones tras editar o borrar la receta
# ✓ El modo de cocina y sus controles tienen estilos adaptables, foco visible y movimiento reducido
# ✓ La acción para guardar una receta se enlaza una sola vez
# ✓ El módulo de persistencia se inicializa en un contexto aislado
# ✓ Prueba dinámica: guardar receta conserva pasos, tiempos y vínculo de variante
# ✓ Prueba dinámica: una receta con más de 40 pasos es rechazada antes de escribir
# ✓ Prueba dinámica: se rechaza una fecha inexistente sin llamar a Supabase
# ✓ Prueba dinámica: registrar preparación envía al RPC los datos validados y la clave idempotente
# ✓ Prueba dinámica: el historial filtra por usuario y receta
# Etapa E4A: 21 pruebas aprobadas.
# Subtest: tests/nutrition-recipes-advanced-e4.test.cjs
ok 9 - tests/nutrition-recipes-advanced-e4.test.cjs
  ---
  duration_ms: 37.496245
  type: 'test'
  ...
# Subtest: rechaza un formato ajeno antes de hacer consultas o escrituras
ok 48 - rechaza un formato ajeno antes de hacer consultas o escrituras
  ---
  duration_ms: 4.690501
  type: 'test'
  ...
# Subtest: bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
ok 49 - bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
  ---
  duration_ms: 1.56971
  type: 'test'
  ...
# Subtest: restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
ok 50 - restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
  ---
  duration_ms: 3.805368
  type: 'test'
  ...
# Subtest: valida formato y versión del respaldo cuando Alimentación está seleccionada
ok 51 - valida formato y versión del respaldo cuando Alimentación está seleccionada
  ---
  duration_ms: 1.017581
  type: 'test'
  ...
# Subtest: la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
ok 52 - la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
  ---
  duration_ms: 0.562465
  type: 'test'
  ...
# Subtest: carga el historial importado antes de limpiar las filas históricas originales
ok 53 - carga el historial importado antes de limpiar las filas históricas originales
  ---
  duration_ms: 0.201629
  type: 'test'
  ...
# Subtest: la exportación siempre serializa la cola pendiente como objeto
ok 54 - la exportación siempre serializa la cola pendiente como objeto
  ---
  duration_ms: 0.202661
  type: 'test'
  ...
# Subtest: la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
ok 55 - la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
  ---
  duration_ms: 0.258474
  type: 'test'
  ...
# Subtest: la paginación de IDs que protege el reemplazo usa un orden estable
ok 56 - la paginación de IDs que protege el reemplazo usa un orden estable
  ---
  duration_ms: 0.950931
  type: 'test'
  ...
# Subtest: la edición conserva la sintaxis JavaScript
ok 57 - la edición conserva la sintaxis JavaScript
  ---
  duration_ms: 24.244297
  type: 'test'
  ...
# Subtest: serializa dos guardados de detalle para la misma comida y no duplica filas
ok 58 - serializa dos guardados de detalle para la misma comida y no duplica filas
  ---
  duration_ms: 39.219838
  type: 'test'
  ...
# Subtest: aborta después de un cambio de cuenta y no escribe en la cuenta nueva
ok 59 - aborta después de un cambio de cuenta y no escribe en la cuenta nueva
  ---
  duration_ms: 31.301095
  type: 'test'
  ...
# Subtest: un fallo de inserción no deja una fila nueva parcialmente persistida
ok 60 - un fallo de inserción no deja una fila nueva parcialmente persistida
  ---
  duration_ms: 1.225579
  type: 'test'
  ...
# Subtest: el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
ok 61 - el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
  ---
  duration_ms: 3.468277
  type: 'test'
  ...
# Subtest: la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
ok 62 - la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
  ---
  duration_ms: 1.029077
  type: 'test'
  ...
# Subtest: la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
ok 63 - la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
  ---
  duration_ms: 0.185425
  type: 'test'
  ...
# Subtest: Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
ok 64 - Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
  ---
  duration_ms: 0.861318
  type: 'test'
  ...
# Subtest: editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
ok 65 - editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
  ---
  duration_ms: 1.083678
  type: 'test'
  ...
# Subtest: el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
ok 66 - el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
  ---
  duration_ms: 1.391285
  type: 'test'
  ...
# Subtest: el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
ok 67 - el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
  ---
  duration_ms: 1.521609
  type: 'test'
  ...
# Subtest: editar una receta actualiza su fila y recalcula los valores por 100 g
ok 68 - editar una receta actualiza su fila y recalcula los valores por 100 g
  ---
  duration_ms: 1.229835
  type: 'test'
  ...
# Subtest: la migración prevalidada no modifica filas de usuario
ok 69 - la migración prevalidada no modifica filas de usuario
  ---
  duration_ms: 1.078561
  type: 'test'
  ...
# Subtest: reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
ok 70 - reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
  ---
  duration_ms: 0.287537
  type: 'test'
  ...
# Subtest: solo elimina guards redundantes si son idénticos a su policy canónica
ok 71 - solo elimina guards redundantes si son idénticos a su policy canónica
  ---
  duration_ms: 0.252184
  type: 'test'
  ...
# Subtest: la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
ok 72 - la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
  ---
  duration_ms: 0.251473
  type: 'test'
  ...
# Subtest: el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
ok 73 - el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
  ---
  duration_ms: 0.271824
  type: 'test'
  ...
# Subtest: el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
ok 74 - el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
  ---
  duration_ms: 0.180738
  type: 'test'
  ...
# Subtest: el preflight trata food_catalog como catálogo de solo lectura
ok 75 - el preflight trata food_catalog como catálogo de solo lectura
  ---
  duration_ms: 1.50948
  type: 'test'
  ...
# Etapa B2: 20 pruebas aprobadas.
# OK - 100 g equivale a 100 g
# OK - 100 ml usa densidad explícita y no asume 1 g/ml
# OK - una unidad usa gramos por unidad explícitos
# OK - una porción usa su propio peso por porción explícito
# OK - un peso de unidad no se reutiliza como peso de porción
# OK - un peso de porción no se reutiliza como peso de unidad
# OK - sin densidad no convierte ml
# OK - sin peso por unidad no convierte unidad
# OK - snapshot conserva gramos, densidad y estado
# OK - nombre explicito arroz cocido detecta estado cocido
# OK - receta convierte ingredientes antes de calcular macros
# OK - peso final preparado cambia denominador, no energía total
# OK - receta no inventa conversión ml desconocida
# OK - migración es aditiva e incluye equivalencias separadas y snapshots
# OK - HTML expone unidades y estado sin modificar navegación
# OK - instantánea de gramos prevalece sobre una densidad futura modificada
# OK - la validación del consumo carga primero la fila de la cuenta propietaria
# OK - la etiqueta de porción respeta la unidad de la fuente
# OK - la migración no propaga conversiones actuales a registros históricos
# OK - Open Food Facts no usa energía sin unidad por 100 g como kcal/100 g
# Subtest: tests/nutrition-stage-b2.test.cjs
ok 14 - tests/nutrition-stage-b2.test.cjs
  ---
  duration_ms: 33.29851
  type: 'test'
  ...
# Etapa B3: 13 pruebas aprobadas.
# OK - día copiado recibe nuevo día/dueño y no reutiliza IDs ni claves idempotentes de la comida original
# OK - alimentos copiados generan nuevas filas y quedan desmarcados
# OK - promedios semanales calculan solo días con registros
# OK - un día con registros cuyos nutrientes suman cero se diferencia de uno sin registros
# OK - ignora registros fuera del período y fechas inválidas
# OK - consulta el historial autenticado con paginación por fecha
# OK - copiar día carga primero todos los detalles y luego guarda mediante la clave idempotente del lote
# OK - si falla copiar día conserva el lote y no borra filas a ciegas
# OK - deshacer captura comidas y detalles antes de delegar la eliminación
# OK - deshacer restaura usando los mismos IDs y un insert reconciliable sin borrar para compensar
# OK - la copia individual no permite continuar si no pudo cargar alimentos
# OK - HTML carga solo el nuevo módulo de herramientas de Alimentación
# OK - los controles nuevos son responsivos y tienen foco de diálogo accesible
# Subtest: tests/nutrition-stage-b3.test.cjs
ok 15 - tests/nutrition-stage-b3.test.cjs
  ---
  duration_ms: 30.001597
  type: 'test'
  ...
# Etapa C1: 19 pruebas aprobadas.
# OK - el módulo de accesibilidad se carga después del módulo de rutinas de Alimentación
# OK - selector de días expone un nombre de grupo accesible
# OK - selector de días informa qué botón está seleccionado
# OK - cada día tiene una etiqueta accesible descriptiva
# OK - categorías de comida se etiquetan como grupo y marcan su selección
# OK - asocia etiquetas visibles sin for a su único campo
# OK - diálogo principal está descrito y etiquetado con aria-describedby
# OK - diálogos estáticos de comida y objetivos añaden Escape y trampa de foco
# OK - al cerrar un diálogo se devuelve el foco al elemento que lo abrió
# OK - bloquea desplazamiento de fondo solo mientras el diálogo está abierto
# OK - diálogo avanzado incluye descripción accesible y foco inicial
# OK - diálogos de herramientas incorporan texto descriptivo y trampa de foco
# OK - estados seleccionados se anuncian además del color
# OK - todos los ámbitos interactivos nutricionales tienen foco visible
# OK - controles táctiles de uso frecuente tienen un mínimo de 44px
# OK - tema claro define colores legibles sin depender solo de opacidad
# OK - respeta movimiento reducido y colores forzados
# OK - reinicio del manejador de deshacer agrupa mutaciones en requestAnimationFrame
# OK - el módulo de accesibilidad solo enlaza contenedores de Alimentación
# Subtest: tests/nutrition-stage-c1.test.cjs
ok 16 - tests/nutrition-stage-c1.test.cjs
  ---
  duration_ms: 29.495951
  type: 'test'
  ...
# Etapa C2: 20 pruebas aprobadas.
# OK - C2 carga después de sincronización y accesibilidad de Alimentación
# OK - detecta mensajes claros de error como error
# OK - detecta estados pendientes y búsquedas en curso
# OK - detecta confirmaciones positivas sin confundirlas con error
# OK - texto vacío, validación o ausencia de resultados no se convierten en pendiente
# OK - los mensajes de sincronización no anuncian éxito desde el botón de reintento
# OK - el reintento intenta sincronizar preferencias y consumo pendiente
# OK - el reintento controla el usuario activo antes de proceder y al volver
# OK - un cambio de cuenta invalida estados visuales de la cuenta anterior
# OK - no se muestra la acción de reintento sin conexión o con estado guardado
# OK - los módulos de sincronización ya validan el propietario al informar el estado
# OK - la búsqueda del catálogo descarta respuestas antiguas
# OK - el autocompletado administra identificadores de solicitud
# OK - los estados dinámicos usan roles y atributos de anuncio accesibles
# OK - evita crear un segundo live region dentro del estado de sincronización existente
# OK - la interfaz limita los estados nuevos a mensajes de Alimentación
# OK - el botón de reintento tiene etiqueta accesible y estado de operación
# OK - el estilo del botón ofrece foco visible y adaptación móvil
# OK - estados visuales distinguen error, pendiente y éxito con bordes
# OK - no se añadió una migración SQL nueva en C2
# Subtest: tests/nutrition-stage-c2.test.cjs
ok 17 - tests/nutrition-stage-c2.test.cjs
  ---
  duration_ms: 30.443508
  type: 'test'
  ...
# ✓ La búsqueda inteligente prioriza la coincidencia exacta sobre la aproximada
# ✓ El buscador tolera un error pequeño de escritura sin perder el resultado
# ✓ La deduplicación conserva la copia con datos nutricionales más completos
# ✓ La normalización detecta nutrientes desconocidos sin confundirlos con cero
# ✓ No considera conocido un dato energético por porción sin unidad por 100 g
# ✓ Normaliza un EAN copiado con espacios y guiones
# ✓ Admite las longitudes estándar EAN-8, UPC-A, EAN-13 y GTIN-14
# ✓ Valida dígitos de control habituales
# ✓ Rechaza entradas con longitud inválida o letras incrustadas
# ✓ La lista de nutrientes incompletos es conservadora
# ✓ El catálogo conserva la lista de nutrientes desconocidos del producto externo
# ✓ No permite guardar ni agregar al registro productos externos con nutrientes principales desconocidos
# ✓ El HTML carga el lector después del catálogo y su adaptador
# ✓ El lector mantiene un ingreso manual aunque el navegador no soporte cámara
# D6: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d6-search-barcode.test.cjs
ok 18 - tests/nutrition-stage-d6-search-barcode.test.cjs
  ---
  duration_ms: 32.518436
  type: 'test'
  ...
# ✓ CSV neutraliza celdas que podrían ejecutar fórmulas en hojas de cálculo
# ✓ Estado desconocido se informa como registro previo no verificado
# ✓ El informe cuenta cada estado sin reinterpretar el valor nutricional cero
# ✓ La exportación de historial lleva procedencia y datos faltantes desde la instantánea
# ✓ La exportación de alimentos contiene procedencia, estado de calidad y nutrientes
# ✓ Los informes paginan datos y filtran cada consulta por el usuario activo
# ✓ La verificación de etiqueta exige ausencia de campos marcados como faltantes
# ✓ La instantánea del alimento guarda procedencia, URL, calidad, faltantes y fecha de verificación
# ✓ La lectura de catálogos carga las nuevas columnas de trazabilidad
# ✓ La verificación no actualiza alimentos de otra cuenta
# ✓ Open Food Facts conserva fuente, URL y estado de completitud sin marcarlo como verificado por usuario
# ✓ La migración D7 es aditiva y registra procedencia sin borrar datos
# ✓ La migración valida URLs y estados de calidad conocidos
# ✓ El HTML enlaza el informe después del catálogo y del escáner existente
# D7: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d7-quality-report.test.cjs
ok 19 - tests/nutrition-stage-d7-quality-report.test.cjs
  ---
  duration_ms: 31.281466
  type: 'test'
  ...
# ✓ El período por defecto usa el día local del navegador y cubre 30 días
# ✓ Valida fechas reales, orden y límite de período
# ✓ El resumen diferencia día sin registros de día con nutrientes registrados en cero
# ✓ Un nutriente sin dato permanece vacío y no se suma como cero
# ✓ Múltiples comidas se agregan por día sin mezclar fechas
# ✓ La descripción del período contabiliza por separado los días vacíos
# ✓ La exportación incluye todos los días solicitados y el estado de cada uno
# ✓ La consulta de historial se filtra por usuario y por rango en el servidor
# ✓ Un período inválido bloquea las exportaciones para no descargar resultados antiguos con fechas nuevas
# ✓ Cambiar el rango sin aplicarlo desactiva la exportación del historial anterior
# ✓ Al actualizar o fallar un filtro no deja visible el resumen anterior como si fuera actual
# ✓ La interfaz tiene filtros de fecha y tres exportaciones separadas
# ✓ Las celdas CSV siguen neutralizando fórmulas
# D8: 13 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d8-period-report.test.cjs
ok 20 - tests/nutrition-stage-d8-period-report.test.cjs
  ---
  duration_ms: 37.261762
  type: 'test'
  ...
# ✓ Calcula el período anterior de igual duración, contiguo y sin solapamiento
# ✓ La comparación calcula diferencias solo cuando ambos períodos tienen totales completos
# ✓ La falta de un nutriente en un día impide mostrar una suma completa, pero preserva el subtotal conocido y su denominador
# ✓ Un período sin registros no se confunde con un total registrado de cero
# ✓ El filtro de categoría reconoce claves antiguas y nombres en español
# ✓ Auditoría marca valores negativos, origen ausente y posible discrepancia energética sin corregir el alimento
# ✓ Auditoría diferencia campos no declarados, estados contradictorios y datos incompletos
# ✓ Un alimento completo y coherente no genera alertas con las reglas orientativas
# ✓ Un alimento con macros superiores a 100 g/100 g recibe una advertencia, no se elimina
# ✓ La exportación de auditoría contiene una fila por hallazgo y un resumen cuando no hay alertas
# ✓ El informe puede cargar el período comparativo sin volver a descargar el catálogo de alimentos
# ✓ La interfaz limita filtros y exportaciones al informe cargado, y añade auditoría CSV
# E4B: 12 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e4b-quality-comparison.test.cjs
ok 21 - tests/nutrition-stage-e4b-quality-comparison.test.cjs
  ---
  duration_ms: 40.41439
  type: 'test'
  ...
# ✓ La exportación del plan fechado crea una fila resumen y filas estructuradas por ingrediente
# ✓ La exportación CSV conserva acentos y separadores y neutraliza fórmulas
# ✓ La exportación de planificación verifica la cuenta activa y se bloquea mientras se carga
# ✓ La despensa ofrece exportación del inventario, faltantes, uso planificado y movimientos
# ✓ La exportación del plan dentro de la despensa mantiene las 22 columnas alineadas
# ✓ El CSV de despensa incluye BOM, separa columnas y neutraliza fórmulas
# ✓ El estado sin conexión aclara qué datos no se ponen automáticamente en cola
# ✓ Las herramientas de exportación siguen cargadas en Alimentación sin añadir scripts globales
# ✓ Las descargas CSV esperan antes de revocar la URL temporal
# E5: 9 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e5-final-polish.test.cjs
ok 22 - tests/nutrition-stage-e5-final-polish.test.cjs
  ---
  duration_ms: 32.919638
  type: 'test'
  ...
# OK - no borra una entrada más reciente que se escribió mientras el request estaba en vuelo
# OK - elimina de la cola solo la entrada exacta confirmada por Supabase
# OK - si cambia la cuenta durante una solicitud conserva la cola de la cuenta original
# OK - si Supabase confirma el consumo pero no el historial mantiene el reintento
# OK - dos flush simultáneos del mismo usuario no envían la misma entrada dos veces
# OK - si se agrega otra entrada durante el flush se programa una pasada adicional
# OK - las operaciones directas y el flush comparten el bloqueo por alimento
# OK - el módulo no escribe una instantánea obsoleta de toda la cola tras un await
# OK - la auditoría de producción es de solo lectura y cubre RLS, grants y restricciones
# Sincronización D1: 9 pruebas aprobadas.
# Subtest: tests/nutrition-sync-hardening-d1.test.cjs
ok 23 - tests/nutrition-sync-hardening-d1.test.cjs
  ---
  duration_ms: 34.57257
  type: 'test'
  ...
# D3 trigger-function lockdown: 11 checks passed
# Subtest: tests/nutrition-trigger-function-lockdown-d3.test.cjs
ok 24 - tests/nutrition-trigger-function-lockdown-d3.test.cjs
  ---
  duration_ms: 25.711779
  type: 'test'
  ...
# ✓ Escala ingredientes y nutrientes al planificar menos porciones que el rendimiento guardado
# ✓ Conserva marca, preparación, categoría y metadatos en una instantánea independiente
# ✓ No mezcla unidades diferentes ni normaliza crudo y cocido como si fueran iguales
# ✓ Rechaza cantidades de porciones nulas, negativas, no numéricas o superiores al límite
# ✓ Rechaza recetas sin rendimiento o sin ingredientes detallados
# ✓ Rechaza ingredientes sin cantidad positiva o sin unidad en lugar de inventar una cantidad
# ✓ La interfaz usa las recetas autenticadas y guarda origen más instantánea para la compra
# ✓ El origen de compras lee solo la semana y la cuenta activas y conserva la instantánea de cada comida
# ✓ La fuente de compras rechaza semanas que no comienzan en lunes y un cambio de cuenta durante la lectura
# ✓ La generación agrupa solo ingredientes compatibles y no suma unidades ni preparaciones distintas
# ✓ Detecta cambios de cantidades en productos ya comprados sin marcar como conflicto los productos manuales
# ✓ El editor usa estilos locales, la tabla mantiene snapshots con RLS y el HTML carga módulos en orden
# E2: 12 pruebas aprobadas.
# Subtest: tests/nutrition-week-plan-recipes-e2.test.cjs
ok 25 - tests/nutrition-week-plan-recipes-e2.test.cjs
  ---
  duration_ms: 46.220588
  type: 'test'
  ...
# ✓ Agrupa alimentos iguales y suma cantidad con precisión de tres decimales
# ✓ Normaliza alias de unidades inequívocos antes de sumar cantidades
# ✓ No mezcla unidades diferentes ni estados de preparación diferentes
# ✓ No combina cantidad desconocida con una cantidad conocida del mismo ingrediente
# ✓ Distingue un cero real de una cantidad desconocida
# ✓ No incluye una fila auxiliar de unidad plan como ingrediente comprable
# ✓ Conserva un ingrediente de cantidad cero como cantidad no inventada
# ✓ La clave generada normaliza tildes y separa marca/unidad/preparación
# ✓ Normaliza semana a lunes y resuelve cambio de semana sin zona horaria local
# ✓ Escapa celdas CSV y neutraliza posibles fórmulas de hoja de cálculo
# ✓ La migración utiliza RLS, un ámbito por cuenta y privilegios CRUD mínimos
# ✓ El postcheck no intenta consultar el pseudo-rol PUBLIC como si fuera un rol nombrado
# D4: 10 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d4.test.cjs
ok 26 - tests/nutrition-week-planner-d4.test.cjs
  ---
  duration_ms: 37.805604
  type: 'test'
  ...
# ✓ Rechaza fecha ISO imposible
# ✓ Normaliza domingo a lunes de la misma semana
# ✓ Mantiene lunes si ya empieza semana
# ✓ Suma días sin depender de zona horaria
# ✓ Filtra ingredientes sin nombre y normaliza snapshots
# ✓ Construye snapshot de receta plantilla sin compartir referencias mutables
# ✓ Las claves de plantilla son estables para que un reintento no duplique una comida
# ✓ Las claves separan el día/categoría para no sobrescribir otra franja planificada
# ✓ Los ingredientes se guardan como instantánea y no se mutan al editar después
# ✓ La policy no permite vincular una plantilla de otra cuenta
# ✓ La migración crea tabla aislada, RLS y privilegios mínimos
# ✓ El postcheck es de solo lectura
# ✓ El HTML carga el editor y su CSS después de las herramientas anteriores
# ✓ El guardado de una comida planificada usa una clave idempotente y solo informa confirmación del servidor
# ✓ Generación de compras está vinculada a la semana planificada fechada
# D5: 15 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d5.test.cjs
ok 27 - tests/nutrition-week-planner-d5.test.cjs
  ---
  duration_ms: 33.811942
  type: 'test'
  ...
1..89
# tests 89
# suites 0
# pass 89
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1201.830711
```

---

## tests/artifacts/e17/node-regression-group-1.log

```text
TAP version 13
# OK - la migración es transaccional y falla antes de cambiar permisos si falta el esquema/policy
# OK - revoca privilegios existentes, también los heredados por PUBLIC y anon
# OK - el catálogo solo concede lectura a authenticated
# OK - las tablas personales conceden solo CRUD
# OK - no revoca ni modifica los privilegios directos de service_role
# OK - verifica los privilegios efectivos y fuerza rollback si persiste un privilegio excesivo
# OK - no cambia filas ni elimina policies, funciones, tablas o índices
# Privilegios mínimos D2: 7 pruebas estáticas aprobadas.
# Subtest: tests/nutrition-minimum-privileges-d2.test.cjs
ok 1 - tests/nutrition-minimum-privileges-d2.test.cjs
  ---
  duration_ms: 159.046098
  type: 'test'
  ...
# Subtest: serializa dos guardados de detalle para la misma comida y no duplica filas
ok 2 - serializa dos guardados de detalle para la misma comida y no duplica filas
  ---
  duration_ms: 86.938427
  type: 'test'
  ...
# Subtest: aborta después de un cambio de cuenta y no escribe en la cuenta nueva
ok 3 - aborta después de un cambio de cuenta y no escribe en la cuenta nueva
  ---
  duration_ms: 34.946823
  type: 'test'
  ...
# Subtest: un fallo de inserción no deja una fila nueva parcialmente persistida
ok 4 - un fallo de inserción no deja una fila nueva parcialmente persistida
  ---
  duration_ms: 5.589891
  type: 'test'
  ...
# Subtest: el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
ok 5 - el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
  ---
  duration_ms: 9.738638
  type: 'test'
  ...
# Subtest: la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
ok 6 - la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
  ---
  duration_ms: 19.410155
  type: 'test'
  ...
# Subtest: la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
ok 7 - la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
  ---
  duration_ms: 1.850204
  type: 'test'
  ...
# Subtest: Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
ok 8 - Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
  ---
  duration_ms: 3.366695
  type: 'test'
  ...
# Subtest: editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
ok 9 - editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
  ---
  duration_ms: 4.348752
  type: 'test'
  ...
# Subtest: el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
ok 10 - el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
  ---
  duration_ms: 7.199307
  type: 'test'
  ...
# Subtest: el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
ok 11 - el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
  ---
  duration_ms: 15.772355
  type: 'test'
  ...
# Subtest: editar una receta actualiza su fila y recalcula los valores por 100 g
ok 12 - editar una receta actualiza su fila y recalcula los valores por 100 g
  ---
  duration_ms: 9.857745
  type: 'test'
  ...
# Subtest: la migración prevalidada no modifica filas de usuario
ok 13 - la migración prevalidada no modifica filas de usuario
  ---
  duration_ms: 3.953216
  type: 'test'
  ...
# Subtest: reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
ok 14 - reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
  ---
  duration_ms: 0.869732
  type: 'test'
  ...
# Subtest: solo elimina guards redundantes si son idénticos a su policy canónica
ok 15 - solo elimina guards redundantes si son idénticos a su policy canónica
  ---
  duration_ms: 0.693121
  type: 'test'
  ...
# Subtest: la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
ok 16 - la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
  ---
  duration_ms: 1.430962
  type: 'test'
  ...
# Subtest: el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
ok 17 - el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
  ---
  duration_ms: 0.924486
  type: 'test'
  ...
# Subtest: el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
ok 18 - el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
  ---
  duration_ms: 0.570157
  type: 'test'
  ...
# Subtest: el preflight trata food_catalog como catálogo de solo lectura
ok 19 - el preflight trata food_catalog como catálogo de solo lectura
  ---
  duration_ms: 4.942622
  type: 'test'
  ...
# Etapa B2: 20 pruebas aprobadas.
# OK - 100 g equivale a 100 g
# OK - 100 ml usa densidad explícita y no asume 1 g/ml
# OK - una unidad usa gramos por unidad explícitos
# OK - una porción usa su propio peso por porción explícito
# OK - un peso de unidad no se reutiliza como peso de porción
# OK - un peso de porción no se reutiliza como peso de unidad
# OK - sin densidad no convierte ml
# OK - sin peso por unidad no convierte unidad
# OK - snapshot conserva gramos, densidad y estado
# OK - nombre explicito arroz cocido detecta estado cocido
# OK - receta convierte ingredientes antes de calcular macros
# OK - peso final preparado cambia denominador, no energía total
# OK - receta no inventa conversión ml desconocida
# OK - migración es aditiva e incluye equivalencias separadas y snapshots
# OK - HTML expone unidades y estado sin modificar navegación
# OK - instantánea de gramos prevalece sobre una densidad futura modificada
# OK - la validación del consumo carga primero la fila de la cuenta propietaria
# OK - la etiqueta de porción respeta la unidad de la fuente
# OK - la migración no propaga conversiones actuales a registros históricos
# OK - Open Food Facts no usa energía sin unidad por 100 g como kcal/100 g
# Subtest: tests/nutrition-stage-b2.test.cjs
ok 4 - tests/nutrition-stage-b2.test.cjs
  ---
  duration_ms: 95.942927
  type: 'test'
  ...
# Etapa B3: 13 pruebas aprobadas.
# OK - día copiado recibe nuevo día/dueño y no reutiliza IDs ni claves idempotentes de la comida original
# OK - alimentos copiados generan nuevas filas y quedan desmarcados
# OK - promedios semanales calculan solo días con registros
# OK - un día con registros cuyos nutrientes suman cero se diferencia de uno sin registros
# OK - ignora registros fuera del período y fechas inválidas
# OK - consulta el historial autenticado con paginación por fecha
# OK - copiar día carga primero todos los detalles y luego guarda mediante la clave idempotente del lote
# OK - si falla copiar día conserva el lote y no borra filas a ciegas
# OK - deshacer captura comidas y detalles antes de delegar la eliminación
# OK - deshacer restaura usando los mismos IDs y un insert reconciliable sin borrar para compensar
# OK - la copia individual no permite continuar si no pudo cargar alimentos
# OK - HTML carga solo el nuevo módulo de herramientas de Alimentación
# OK - los controles nuevos son responsivos y tienen foco de diálogo accesible
# Subtest: tests/nutrition-stage-b3.test.cjs
ok 5 - tests/nutrition-stage-b3.test.cjs
  ---
  duration_ms: 95.664519
  type: 'test'
  ...
# Etapa C1: 19 pruebas aprobadas.
# OK - el módulo de accesibilidad se carga después del módulo de rutinas de Alimentación
# OK - selector de días expone un nombre de grupo accesible
# OK - selector de días informa qué botón está seleccionado
# OK - cada día tiene una etiqueta accesible descriptiva
# OK - categorías de comida se etiquetan como grupo y marcan su selección
# OK - asocia etiquetas visibles sin for a su único campo
# OK - diálogo principal está descrito y etiquetado con aria-describedby
# OK - diálogos estáticos de comida y objetivos añaden Escape y trampa de foco
# OK - al cerrar un diálogo se devuelve el foco al elemento que lo abrió
# OK - bloquea desplazamiento de fondo solo mientras el diálogo está abierto
# OK - diálogo avanzado incluye descripción accesible y foco inicial
# OK - diálogos de herramientas incorporan texto descriptivo y trampa de foco
# OK - estados seleccionados se anuncian además del color
# OK - todos los ámbitos interactivos nutricionales tienen foco visible
# OK - controles táctiles de uso frecuente tienen un mínimo de 44px
# OK - tema claro define colores legibles sin depender solo de opacidad
# OK - respeta movimiento reducido y colores forzados
# OK - reinicio del manejador de deshacer agrupa mutaciones en requestAnimationFrame
# OK - el módulo de accesibilidad solo enlaza contenedores de Alimentación
# Subtest: tests/nutrition-stage-c1.test.cjs
ok 6 - tests/nutrition-stage-c1.test.cjs
  ---
  duration_ms: 104.104061
  type: 'test'
  ...
# Etapa C2: 20 pruebas aprobadas.
# OK - C2 carga después de sincronización y accesibilidad de Alimentación
# OK - detecta mensajes claros de error como error
# OK - detecta estados pendientes y búsquedas en curso
# OK - detecta confirmaciones positivas sin confundirlas con error
# OK - texto vacío, validación o ausencia de resultados no se convierten en pendiente
# OK - los mensajes de sincronización no anuncian éxito desde el botón de reintento
# OK - el reintento intenta sincronizar preferencias y consumo pendiente
# OK - el reintento controla el usuario activo antes de proceder y al volver
# OK - un cambio de cuenta invalida estados visuales de la cuenta anterior
# OK - no se muestra la acción de reintento sin conexión o con estado guardado
# OK - los módulos de sincronización ya validan el propietario al informar el estado
# OK - la búsqueda del catálogo descarta respuestas antiguas
# OK - el autocompletado administra identificadores de solicitud
# OK - los estados dinámicos usan roles y atributos de anuncio accesibles
# OK - evita crear un segundo live region dentro del estado de sincronización existente
# OK - la interfaz limita los estados nuevos a mensajes de Alimentación
# OK - el botón de reintento tiene etiqueta accesible y estado de operación
# OK - el estilo del botón ofrece foco visible y adaptación móvil
# OK - estados visuales distinguen error, pendiente y éxito con bordes
# OK - no se añadió una migración SQL nueva en C2
# Subtest: tests/nutrition-stage-c2.test.cjs
ok 7 - tests/nutrition-stage-c2.test.cjs
  ---
  duration_ms: 85.442634
  type: 'test'
  ...
# D3 trigger-function lockdown: 11 checks passed
# Subtest: tests/nutrition-trigger-function-lockdown-d3.test.cjs
ok 8 - tests/nutrition-trigger-function-lockdown-d3.test.cjs
  ---
  duration_ms: 98.321142
  type: 'test'
  ...
1..24
# tests 24
# suites 0
# pass 24
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1309.505613
```

---

## tests/artifacts/e17/node-regression-group-2.log

```text
TAP version 13
# ✓ Convierte kg a g sin mezclar magnitudes y calcula el faltante parcial
# ✓ El inventario que cubre todo el requerimiento elimina el producto de compras
# ✓ No deduce stock vencido ni artículos archivados
# ✓ Mantiene separados crudo, cocido, marca y dimensiones de unidad
# ✓ No inventa faltantes numéricos cuando la cantidad o la unidad son desconocidas
# ✓ Normaliza nombres y unidades habituales del español sin forzar unidades incompatibles
# ✓ La lista de compras consulta stock antes de guardar y ofrece registrar compras en la despensa
# ✓ El descuento confirmado usa RPC transaccional y la comida planificada queda protegida contra doble uso
# ✓ La migración limita acceso a filas propias y cambios de existencias mediante funciones protegidas
# ✓ El postcheck es estrictamente de solo lectura
# ✓ El HTML carga la despensa dentro de Alimentación y antes de uso interactivo, con CSS aislado y móvil
# Etapa E3: 11 pruebas aprobadas.
# Subtest: tests/nutrition-pantry-stage-e3.test.cjs
ok 1 - tests/nutrition-pantry-stage-e3.test.cjs
  ---
  duration_ms: 105.250108
  type: 'test'
  ...
# ✓ La migración agrega instrucciones, tiempos y vínculo de variante sin eliminar datos previos
# ✓ La base limita minutos, tipo de lista, cantidad de pasos y longitud de cada paso en servidor
# ✓ Una variante no puede apuntar a sí misma ni a una receta de otra cuenta
# ✓ El historial guarda una instantánea de ingredientes, pasos, tiempos y nutrición
# ✓ La tabla de historial tiene RLS y el cliente autenticado recibe solo SELECT directo
# ✓ El registro de preparación es RPC SECURITY DEFINER con comprobación explícita de usuario y receta propia
# ✓ La clave idempotente evita duplicar preparaciones al reintentar una respuesta incierta
# ✓ El postcheck no modifica la base de datos
# ✓ El módulo de persistencia valida los pasos y tiempos antes de guardar la receta
# ✓ El registro de preparación envía una solicitud autenticada al RPC y valida fecha, peso y porciones
# ✓ La interfaz incluye pasos, tiempos, variante separada y registro de tandas
# ✓ El modo de cocina avanza, retrocede y solicita Wake Lock cuando el navegador lo admite
# ✓ El historial presenta los valores de la instantánea y conserva preparaciones tras editar o borrar la receta
# ✓ El modo de cocina y sus controles tienen estilos adaptables, foco visible y movimiento reducido
# ✓ La acción para guardar una receta se enlaza una sola vez
# ✓ El módulo de persistencia se inicializa en un contexto aislado
# ✓ Prueba dinámica: guardar receta conserva pasos, tiempos y vínculo de variante
# ✓ Prueba dinámica: una receta con más de 40 pasos es rechazada antes de escribir
# ✓ Prueba dinámica: se rechaza una fecha inexistente sin llamar a Supabase
# ✓ Prueba dinámica: registrar preparación envía al RPC los datos validados y la clave idempotente
# ✓ Prueba dinámica: el historial filtra por usuario y receta
# Etapa E4A: 21 pruebas aprobadas.
# Subtest: tests/nutrition-recipes-advanced-e4.test.cjs
ok 2 - tests/nutrition-recipes-advanced-e4.test.cjs
  ---
  duration_ms: 104.389947
  type: 'test'
  ...
# ✓ La búsqueda inteligente prioriza la coincidencia exacta sobre la aproximada
# ✓ El buscador tolera un error pequeño de escritura sin perder el resultado
# ✓ La deduplicación conserva la copia con datos nutricionales más completos
# ✓ La normalización detecta nutrientes desconocidos sin confundirlos con cero
# ✓ No considera conocido un dato energético por porción sin unidad por 100 g
# ✓ Normaliza un EAN copiado con espacios y guiones
# ✓ Admite las longitudes estándar EAN-8, UPC-A, EAN-13 y GTIN-14
# ✓ Valida dígitos de control habituales
# ✓ Rechaza entradas con longitud inválida o letras incrustadas
# ✓ La lista de nutrientes incompletos es conservadora
# ✓ El catálogo conserva la lista de nutrientes desconocidos del producto externo
# ✓ No permite guardar ni agregar al registro productos externos con nutrientes principales desconocidos
# ✓ El HTML carga el lector después del catálogo y su adaptador
# ✓ El lector mantiene un ingreso manual aunque el navegador no soporte cámara
# D6: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d6-search-barcode.test.cjs
ok 3 - tests/nutrition-stage-d6-search-barcode.test.cjs
  ---
  duration_ms: 87.895722
  type: 'test'
  ...
# ✓ CSV neutraliza celdas que podrían ejecutar fórmulas en hojas de cálculo
# ✓ Estado desconocido se informa como registro previo no verificado
# ✓ El informe cuenta cada estado sin reinterpretar el valor nutricional cero
# ✓ La exportación de historial lleva procedencia y datos faltantes desde la instantánea
# ✓ La exportación de alimentos contiene procedencia, estado de calidad y nutrientes
# ✓ Los informes paginan datos y filtran cada consulta por el usuario activo
# ✓ La verificación de etiqueta exige ausencia de campos marcados como faltantes
# ✓ La instantánea del alimento guarda procedencia, URL, calidad, faltantes y fecha de verificación
# ✓ La lectura de catálogos carga las nuevas columnas de trazabilidad
# ✓ La verificación no actualiza alimentos de otra cuenta
# ✓ Open Food Facts conserva fuente, URL y estado de completitud sin marcarlo como verificado por usuario
# ✓ La migración D7 es aditiva y registra procedencia sin borrar datos
# ✓ La migración valida URLs y estados de calidad conocidos
# ✓ El HTML enlaza el informe después del catálogo y del escáner existente
# D7: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d7-quality-report.test.cjs
ok 4 - tests/nutrition-stage-d7-quality-report.test.cjs
  ---
  duration_ms: 101.432329
  type: 'test'
  ...
# ✓ El período por defecto usa el día local del navegador y cubre 30 días
# ✓ Valida fechas reales, orden y límite de período
# ✓ El resumen diferencia día sin registros de día con nutrientes registrados en cero
# ✓ Un nutriente sin dato permanece vacío y no se suma como cero
# ✓ Múltiples comidas se agregan por día sin mezclar fechas
# ✓ La descripción del período contabiliza por separado los días vacíos
# ✓ La exportación incluye todos los días solicitados y el estado de cada uno
# ✓ La consulta de historial se filtra por usuario y por rango en el servidor
# ✓ Un período inválido bloquea las exportaciones para no descargar resultados antiguos con fechas nuevas
# ✓ Cambiar el rango sin aplicarlo desactiva la exportación del historial anterior
# ✓ Al actualizar o fallar un filtro no deja visible el resumen anterior como si fuera actual
# ✓ La interfaz tiene filtros de fecha y tres exportaciones separadas
# ✓ Las celdas CSV siguen neutralizando fórmulas
# D8: 13 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d8-period-report.test.cjs
ok 5 - tests/nutrition-stage-d8-period-report.test.cjs
  ---
  duration_ms: 101.317168
  type: 'test'
  ...
# ✓ Calcula el período anterior de igual duración, contiguo y sin solapamiento
# ✓ La comparación calcula diferencias solo cuando ambos períodos tienen totales completos
# ✓ La falta de un nutriente en un día impide mostrar una suma completa, pero preserva el subtotal conocido y su denominador
# ✓ Un período sin registros no se confunde con un total registrado de cero
# ✓ El filtro de categoría reconoce claves antiguas y nombres en español
# ✓ Auditoría marca valores negativos, origen ausente y posible discrepancia energética sin corregir el alimento
# ✓ Auditoría diferencia campos no declarados, estados contradictorios y datos incompletos
# ✓ Un alimento completo y coherente no genera alertas con las reglas orientativas
# ✓ Un alimento con macros superiores a 100 g/100 g recibe una advertencia, no se elimina
# ✓ La exportación de auditoría contiene una fila por hallazgo y un resumen cuando no hay alertas
# ✓ El informe puede cargar el período comparativo sin volver a descargar el catálogo de alimentos
# ✓ La interfaz limita filtros y exportaciones al informe cargado, y añade auditoría CSV
# E4B: 12 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e4b-quality-comparison.test.cjs
ok 6 - tests/nutrition-stage-e4b-quality-comparison.test.cjs
  ---
  duration_ms: 96.739568
  type: 'test'
  ...
# ✓ La exportación del plan fechado crea una fila resumen y filas estructuradas por ingrediente
# ✓ La exportación CSV conserva acentos y separadores y neutraliza fórmulas
# ✓ La exportación de planificación verifica la cuenta activa y se bloquea mientras se carga
# ✓ La despensa ofrece exportación del inventario, faltantes, uso planificado y movimientos
# ✓ La exportación del plan dentro de la despensa mantiene las 22 columnas alineadas
# ✓ El CSV de despensa incluye BOM, separa columnas y neutraliza fórmulas
# ✓ El estado sin conexión aclara qué datos no se ponen automáticamente en cola
# ✓ Las herramientas de exportación siguen cargadas en Alimentación sin añadir scripts globales
# ✓ Las descargas CSV esperan antes de revocar la URL temporal
# E5: 9 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e5-final-polish.test.cjs
ok 7 - tests/nutrition-stage-e5-final-polish.test.cjs
  ---
  duration_ms: 93.405696
  type: 'test'
  ...
# OK - no borra una entrada más reciente que se escribió mientras el request estaba en vuelo
# OK - elimina de la cola solo la entrada exacta confirmada por Supabase
# OK - si cambia la cuenta durante una solicitud conserva la cola de la cuenta original
# OK - si Supabase confirma el consumo pero no el historial mantiene el reintento
# OK - dos flush simultáneos del mismo usuario no envían la misma entrada dos veces
# OK - si se agrega otra entrada durante el flush se programa una pasada adicional
# OK - las operaciones directas y el flush comparten el bloqueo por alimento
# OK - el módulo no escribe una instantánea obsoleta de toda la cola tras un await
# OK - la auditoría de producción es de solo lectura y cubre RLS, grants y restricciones
# Sincronización D1: 9 pruebas aprobadas.
# Subtest: tests/nutrition-sync-hardening-d1.test.cjs
ok 8 - tests/nutrition-sync-hardening-d1.test.cjs
  ---
  duration_ms: 81.986162
  type: 'test'
  ...
# ✓ Escala ingredientes y nutrientes al planificar menos porciones que el rendimiento guardado
# ✓ Conserva marca, preparación, categoría y metadatos en una instantánea independiente
# ✓ No mezcla unidades diferentes ni normaliza crudo y cocido como si fueran iguales
# ✓ Rechaza cantidades de porciones nulas, negativas, no numéricas o superiores al límite
# ✓ Rechaza recetas sin rendimiento o sin ingredientes detallados
# ✓ Rechaza ingredientes sin cantidad positiva o sin unidad en lugar de inventar una cantidad
# ✓ La interfaz usa las recetas autenticadas y guarda origen más instantánea para la compra
# ✓ El origen de compras lee solo la semana y la cuenta activas y conserva la instantánea de cada comida
# ✓ La fuente de compras rechaza semanas que no comienzan en lunes y un cambio de cuenta durante la lectura
# ✓ La generación agrupa solo ingredientes compatibles y no suma unidades ni preparaciones distintas
# ✓ Detecta cambios de cantidades en productos ya comprados sin marcar como conflicto los productos manuales
# ✓ El editor usa estilos locales, la tabla mantiene snapshots con RLS y el HTML carga módulos en orden
# E2: 12 pruebas aprobadas.
# Subtest: tests/nutrition-week-plan-recipes-e2.test.cjs
ok 9 - tests/nutrition-week-plan-recipes-e2.test.cjs
  ---
  duration_ms: 154.795603
  type: 'test'
  ...
# ✓ Agrupa alimentos iguales y suma cantidad con precisión de tres decimales
# ✓ Normaliza alias de unidades inequívocos antes de sumar cantidades
# ✓ No mezcla unidades diferentes ni estados de preparación diferentes
# ✓ No combina cantidad desconocida con una cantidad conocida del mismo ingrediente
# ✓ Distingue un cero real de una cantidad desconocida
# ✓ No incluye una fila auxiliar de unidad plan como ingrediente comprable
# ✓ Conserva un ingrediente de cantidad cero como cantidad no inventada
# ✓ La clave generada normaliza tildes y separa marca/unidad/preparación
# ✓ Normaliza semana a lunes y resuelve cambio de semana sin zona horaria local
# ✓ Escapa celdas CSV y neutraliza posibles fórmulas de hoja de cálculo
# ✓ La migración utiliza RLS, un ámbito por cuenta y privilegios CRUD mínimos
# ✓ El postcheck no intenta consultar el pseudo-rol PUBLIC como si fuera un rol nombrado
# D4: 10 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d4.test.cjs
ok 10 - tests/nutrition-week-planner-d4.test.cjs
  ---
  duration_ms: 114.540324
  type: 'test'
  ...
# ✓ Rechaza fecha ISO imposible
# ✓ Normaliza domingo a lunes de la misma semana
# ✓ Mantiene lunes si ya empieza semana
# ✓ Suma días sin depender de zona horaria
# ✓ Filtra ingredientes sin nombre y normaliza snapshots
# ✓ Construye snapshot de receta plantilla sin compartir referencias mutables
# ✓ Las claves de plantilla son estables para que un reintento no duplique una comida
# ✓ Las claves separan el día/categoría para no sobrescribir otra franja planificada
# ✓ Los ingredientes se guardan como instantánea y no se mutan al editar después
# ✓ La policy no permite vincular una plantilla de otra cuenta
# ✓ La migración crea tabla aislada, RLS y privilegios mínimos
# ✓ El postcheck es de solo lectura
# ✓ El HTML carga el editor y su CSS después de las herramientas anteriores
# ✓ El guardado de una comida planificada usa una clave idempotente y solo informa confirmación del servidor
# ✓ Generación de compras está vinculada a la semana planificada fechada
# D5: 15 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d5.test.cjs
ok 11 - tests/nutrition-week-planner-d5.test.cjs
  ---
  duration_ms: 74.275293
  type: 'test'
  ...
1..11
# tests 11
# suites 0
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1146.57447
```

---

## tests/artifacts/e17/node-regression-group-3.log

```text
TAP version 13
# Subtest: E12 search is accent-insensitive, case-insensitive and trims whitespace
ok 1 - E12 search is accent-insensitive, case-insensitive and trims whitespace
  ---
  duration_ms: 5.406673
  type: 'test'
  ...
# Subtest: E12 history filter normalizes Spanish and English meal categories
ok 2 - E12 history filter normalizes Spanish and English meal categories
  ---
  duration_ms: 0.957414
  type: 'test'
  ...
# Subtest: E12 history search finds brand, meal title, date, and snapshot fields
ok 3 - E12 history search finds brand, meal title, date, and snapshot fields
  ---
  duration_ms: 1.020219
  type: 'test'
  ...
# Subtest: E12 recipe search includes notes, ingredients and procedure and supports structure filters
ok 4 - E12 recipe search includes notes, ingredients and procedure and supports structure filters
  ---
  duration_ms: 0.752012
  type: 'test'
  ...
# Subtest: E12 personal food search filters by name, brand, ingredients and preparation
ok 5 - E12 personal food search filters by name, brand, ingredients and preparation
  ---
  duration_ms: 2.886229
  type: 'test'
  ...
# Subtest: E12 controls are added once and styled after E11 without touching global section styles
ok 6 - E12 controls are added once and styled after E11 without touching global section styles
  ---
  duration_ms: 2.69414
  type: 'test'
  ...
# Subtest: E12 filter helpers handle a large cached list without mutating source records
ok 7 - E12 filter helpers handle a large cached list without mutating source records
  ---
  duration_ms: 14.137181
  type: 'test'
  ...
# E9 integrated reliability checks completed.
# Subtest: el diario E9 guarda y recupera un lote por cuenta y tipo de operación
ok 8 - el diario E9 guarda y recupera un lote por cuenta y tipo de operación
  ---
  duration_ms: 7.924801
  type: 'test'
  ...
# Subtest: el diario rechaza reanudar un lote con ámbito diferente
ok 9 - el diario rechaza reanudar un lote con ámbito diferente
  ---
  duration_ms: 2.296482
  type: 'test'
  ...
# Subtest: el diario no permite sobrescribir una operación pendiente con otra clave
ok 10 - el diario no permite sobrescribir una operación pendiente con otra clave
  ---
  duration_ms: 1.479479
  type: 'test'
  ...
# Subtest: solo se elimina del diario la operación identificada por la misma clave
ok 11 - solo se elimina del diario la operación identificada por la misma clave
  ---
  duration_ms: 1.382582
  type: 'test'
  ...
# Subtest: una instantánea multi-paso ilegible no se sobrescribe
ok 12 - una instantánea multi-paso ilegible no se sobrescribe
  ---
  duration_ms: 6.086422
  type: 'test'
  ...
# Subtest: la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
ok 13 - la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
  ---
  duration_ms: 0.39279
  type: 'test'
  ...
# Subtest: el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
ok 14 - el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
  ---
  duration_ms: 0.190192
  type: 'test'
  ...
# Subtest: la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
ok 15 - la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
  ---
  duration_ms: 3.893352
  type: 'test'
  ...
# Subtest: la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
ok 16 - la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
  ---
  duration_ms: 0.826032
  type: 'test'
  ...
# Subtest: si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
ok 17 - si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
  ---
  duration_ms: 0.872276
  type: 'test'
  ...
# Subtest: repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
ok 18 - repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
  ---
  duration_ms: 0.740133
  type: 'test'
  ...
# Subtest: al reabrir repetir día se recupera el origen y destino del diario local
ok 19 - al reabrir repetir día se recupera el origen y destino del diario local
  ---
  duration_ms: 0.21424
  type: 'test'
  ...
# Subtest: deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
ok 20 - deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
  ---
  duration_ms: 0.99732
  type: 'test'
  ...
# Subtest: los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
ok 21 - los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
  ---
  duration_ms: 0.183223
  type: 'test'
  ...
# Subtest: E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
ok 22 - E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
  ---
  duration_ms: 1.292538
  type: 'test'
  ...
# Subtest: genera una clave UUID estable para identificar el intento de guardado
ok 23 - genera una clave UUID estable para identificar el intento de guardado
  ---
  duration_ms: 11.278254
  type: 'test'
  ...
# Subtest: guarda y recupera el borrador por cuenta y día
ok 24 - guarda y recupera el borrador por cuenta y día
  ---
  duration_ms: 22.600987
  type: 'test'
  ...
# Subtest: no permite sobrescribir un intento pendiente con otra clave
ok 25 - no permite sobrescribir un intento pendiente con otra clave
  ---
  duration_ms: 2.92537
  type: 'test'
  ...
# Subtest: rechaza borrar un intento con una clave diferente
ok 26 - rechaza borrar un intento con una clave diferente
  ---
  duration_ms: 1.65329
  type: 'test'
  ...
# Subtest: borra solo el intento confirmado con la misma clave
ok 27 - borra solo el intento confirmado con la misma clave
  ---
  duration_ms: 2.345684
  type: 'test'
  ...
# Subtest: rechaza un borrador que pertenezca a otra cuenta o día
ok 28 - rechaza un borrador que pertenezca a otra cuenta o día
  ---
  duration_ms: 1.267206
  type: 'test'
  ...
# Subtest: no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
ok 29 - no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
  ---
  duration_ms: 2.083456
  type: 'test'
  ...
# Subtest: el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
ok 30 - el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
  ---
  duration_ms: 0.609726
  type: 'test'
  ...
# Subtest: el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
ok 31 - el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
  ---
  duration_ms: 0.431234
  type: 'test'
  ...
# Subtest: un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
ok 32 - un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
  ---
  duration_ms: 4.918154
  type: 'test'
  ...
# Subtest: no se puede cerrar el diálogo mientras el guardado está en curso
ok 33 - no se puede cerrar el diálogo mientras el guardado está en curso
  ---
  duration_ms: 1.014595
  type: 'test'
  ...
# Subtest: si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
ok 34 - si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
  ---
  duration_ms: 0.382509
  type: 'test'
  ...
# Subtest: el HTML incluye el helper E8 una única vez
ok 35 - el HTML incluye el helper E8 una única vez
  ---
  duration_ms: 0.928052
  type: 'test'
  ...
# Subtest: la migración es aditiva, exige RLS y crea el índice único
ok 36 - la migración es aditiva, exige RLS y crea el índice único
  ---
  duration_ms: 3.404976
  type: 'test'
  ...
# Subtest: el postcheck es de solo lectura y revisa la unicidad y los permisos
ok 37 - el postcheck es de solo lectura y revisa la unicidad y los permisos
  ---
  duration_ms: 1.521801
  type: 'test'
  ...
# ✓ E6 carga la hoja responsive después de los estilos de Alimentación
# ✓ La nueva hoja se limita a Alimentación y sus diálogos nutricionales
# ✓ Los rótulos nutricionales pueden envolver texto en pantallas estrechas
# ✓ La grilla de días no depende de desplazamiento horizontal en móvil
# ✓ Las pestañas de comida pueden ajustarse sin desbordar texto
# ✓ Los controles interactivos importantes alcanzan al menos 44 px en móvil
# ✓ Los campos de formulario usan 16 px para evitar zoom automático en Safari iOS
# ✓ Los formularios principales usan áreas seguras y altura del viewport dinámico
# ✓ La cabecera del editor permanece disponible al recorrer formularios largos
# ✓ Los diálogos secundarios contemplan pantalla apaisada
# ✓ E6 conserva movimiento reducido y modo de colores forzados
# ✓ El HTML conserva la estructura principal de Alimentación y no añade scripts nuevos
# ✓ Los diálogos de comida y objetivos tienen nombre accesible y modalidad declarada
# ✓ Los campos de objetivos quedan asociados a sus etiquetas
# ✓ La acción de guardar permanece legible sobre un fondo opaco en el formulario móvil
# ✓ Las áreas de toque siguen siendo amplias en dispositivos táctiles tipo tableta
# ✓ El botón Guardar objetivos queda dentro de una barra accesible en móvil
# ✓ El botón flotante global no tapa las tarjetas de Alimentación en móvil
# ✓ Los formularios siguen ofreciendo guardar y cerrar en móviles apaisados
# ✓ La hoja móvil no cambia el layout global ni define reglas fuera de Alimentación
# E6: 20 pruebas aprobadas.
# Subtest: tests/nutrition-mobile-accessibility-e6.test.cjs
ok 4 - tests/nutrition-mobile-accessibility-e6.test.cjs
  ---
  duration_ms: 67.465024
  type: 'test'
  ...
# E11 premium dashboard checks completed.
# Subtest: E11 loads after the established nutrition styles without duplicate references
ok 39 - E11 loads after the established nutrition styles without duplicate references
  ---
  duration_ms: 1.790262
  type: 'test'
  ...
# Subtest: E11 defines dedicated light and dark design tokens scoped to Nutrition
ok 40 - E11 defines dedicated light and dark design tokens scoped to Nutrition
  ---
  duration_ms: 0.467734
  type: 'test'
  ...
# Subtest: primary action, save status and plan-versus-consumed hierarchy are explicit
ok 41 - primary action, save status and plan-versus-consumed hierarchy are explicit
  ---
  duration_ms: 0.266501
  type: 'test'
  ...
# Subtest: responsive rules keep day, meal, summary and action controls usable
ok 42 - responsive rules keep day, meal, summary and action controls usable
  ---
  duration_ms: 1.84205
  type: 'test'
  ...
# Subtest: shared navigation receives scoped styles only while Nutrition is active
ok 43 - shared navigation receives scoped styles only while Nutrition is active
  ---
  duration_ms: 0.663857
  type: 'test'
  ...
# Subtest: accessibility preferences are preserved
ok 44 - accessibility preferences are preserved
  ---
  duration_ms: 1.603412
  type: 'test'
  ...
# E10 professional finish checks completed.
# Subtest: E10 se carga después de los ajustes E6 y E7
ok 45 - E10 se carga después de los ajustes E6 y E7
  ---
  duration_ms: 1.796267
  type: 'test'
  ...
# Subtest: el sistema visual incluye tema oscuro y tema claro
ok 46 - el sistema visual incluye tema oscuro y tema claro
  ---
  duration_ms: 1.381949
  type: 'test'
  ...
# Subtest: los estados de sincronización diferencian guardado, pendiente, advertencia y error
ok 47 - los estados de sincronización diferencian guardado, pendiente, advertencia y error
  ---
  duration_ms: 1.083298
  type: 'test'
  ...
# Subtest: controles y tarjetas tienen foco visible y estados activos explícitos
ok 48 - controles y tarjetas tienen foco visible y estados activos explícitos
  ---
  duration_ms: 2.343326
  type: 'test'
  ...
# Subtest: la capa visual respeta movimiento reducido y alto contraste
ok 49 - la capa visual respeta movimiento reducido y alto contraste
  ---
  duration_ms: 1.932715
  type: 'test'
  ...
# Subtest: la hoja no redefine estilos globales de secciones ajenas
ok 50 - la hoja no redefine estilos globales de secciones ajenas
  ---
  duration_ms: 1.653038
  type: 'test'
  ...
# ✓ Una cantidad guardada en gramos se reutiliza con el mismo valor
# ✓ Se conserva una unidad ml solo si existe densidad válida
# ✓ Unidad y porción requieren equivalencia positiva a gramos
# ✓ Los nutrientes incompletos impiden el atajo de agregar
# ✓ Un estado de calidad incompleto bloquea el atajo incluso si falta la lista detallada
# ✓ Las cantidades inválidas o desmesuradas se rechazan
# ✓ Los registros antiguos con unidad de última operación ausente no se reinterpretan
# ✓ El HTML declara un estado accesible para confirmar el registro rápido
# ✓ La tarjeta ofrece elegir cantidad y agregar rápidamente con unidad explícita
# ✓ Los accesos conservan procedencia y marcadores de nutrientes faltantes
# ✓ El módulo vuelve a leer el almacén de la cuenta activa al mostrar la app
# ✓ Los botones del atajo cumplen mínimo táctil de 44 px y estados de foco
# E7: 12 pruebas aprobadas.
# Subtest: tests/nutrition-quick-registration-e7.test.cjs
ok 7 - tests/nutrition-quick-registration-e7.test.cjs
  ---
  duration_ms: 112.991971
  type: 'test'
  ...
# Subtest: rechaza un formato ajeno antes de hacer consultas o escrituras
ok 52 - rechaza un formato ajeno antes de hacer consultas o escrituras
  ---
  duration_ms: 12.878503
  type: 'test'
  ...
# Subtest: bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
ok 53 - bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
  ---
  duration_ms: 6.556024
  type: 'test'
  ...
# Subtest: restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
ok 54 - restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
  ---
  duration_ms: 8.227998
  type: 'test'
  ...
# Subtest: valida formato y versión del respaldo cuando Alimentación está seleccionada
ok 55 - valida formato y versión del respaldo cuando Alimentación está seleccionada
  ---
  duration_ms: 1.862837
  type: 'test'
  ...
# Subtest: la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
ok 56 - la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
  ---
  duration_ms: 1.523947
  type: 'test'
  ...
# Subtest: carga el historial importado antes de limpiar las filas históricas originales
ok 57 - carga el historial importado antes de limpiar las filas históricas originales
  ---
  duration_ms: 0.296893
  type: 'test'
  ...
# Subtest: la exportación siempre serializa la cola pendiente como objeto
ok 58 - la exportación siempre serializa la cola pendiente como objeto
  ---
  duration_ms: 0.290051
  type: 'test'
  ...
# Subtest: la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
ok 59 - la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
  ---
  duration_ms: 0.510821
  type: 'test'
  ...
# Subtest: la paginación de IDs que protege el reemplazo usa un orden estable
ok 60 - la paginación de IDs que protege el reemplazo usa un orden estable
  ---
  duration_ms: 1.940404
  type: 'test'
  ...
# Subtest: la edición conserva la sintaxis JavaScript
ok 61 - la edición conserva la sintaxis JavaScript
  ---
  duration_ms: 105.181765
  type: 'test'
  ...
1..61
# tests 61
# suites 0
# pass 61
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1309.767625
```

---

## tests/artifacts/e17/node-regression-group-4.log

```text
TAP version 13
# Subtest: E14 loads after the current nutrition interface and E13
ok 1 - E14 loads after the current nutrition interface and E13
  ---
  duration_ms: 3.766934
  type: 'test'
  ...
# Subtest: E14 classifies loading, success, empty, warning and failures without treating failures as empty data
ok 2 - E14 classifies loading, success, empty, warning and failures without treating failures as empty data
  ---
  duration_ms: 1.445742
  type: 'test'
  ...
# Subtest: main meal loader publishes explicit error state, cache fallback and success state
ok 3 - main meal loader publishes explicit error state, cache fallback and success state
  ---
  duration_ms: 1.613828
  type: 'test'
  ...
# Subtest: E14 error notice explains when cached data is stale and avoids a false empty state
ok 4 - E14 error notice explains when cached data is stale and avoids a false empty state
  ---
  duration_ms: 4.56707
  type: 'test'
  ...
# Subtest: E14 only offers safe retries for operations with an existing refresh path
ok 5 - E14 only offers safe retries for operations with an existing refresh path
  ---
  duration_ms: 0.894599
  type: 'test'
  ...
# Subtest: E14 keeps its status observer scoped to nutrition panels and nutrition dialogs
ok 6 - E14 keeps its status observer scoped to nutrition panels and nutrition dialogs
  ---
  duration_ms: 0.575669
  type: 'test'
  ...
# Subtest: E14 CSS supports touch-sized retry controls and accessible reduced-motion/forced-colors modes
ok 7 - E14 CSS supports touch-sized retry controls and accessible reduced-motion/forced-colors modes
  ---
  duration_ms: 2.350183
  type: 'test'
  ...
# Subtest: E14 CSS states and feedback are scoped to nutrition components, not global workout/calendar panels
ok 8 - E14 CSS states and feedback are scoped to nutrition components, not global workout/calendar panels
  ---
  duration_ms: 2.409304
  type: 'test'
  ...
# Subtest: E13 groups nutritional detail and objectives without changing existing dynamic IDs
ok 9 - E13 groups nutritional detail and objectives without changing existing dynamic IDs
  ---
  duration_ms: 4.848811
  type: 'test'
  ...
# Subtest: E13 loads only after prior nutrition modules and E12 visual layer
ok 10 - E13 loads only after prior nutrition modules and E12 visual layer
  ---
  duration_ms: 2.923234
  type: 'test'
  ...
# Subtest: E13 CSS stays scoped to Alimentación and honors desktop/mobile breakpoints and accessibility
ok 11 - E13 CSS stays scoped to Alimentación and honors desktop/mobile breakpoints and accessibility
  ---
  duration_ms: 2.361709
  type: 'test'
  ...
# Subtest: E13 progressive script dynamically groups action buttons so modules may still append tools
ok 12 - E13 progressive script dynamically groups action buttons so modules may still append tools
  ---
  duration_ms: 1.153935
  type: 'test'
  ...
# Subtest: E16 loads strictly after E15 and introduces only its scoped runtime and stylesheet
ok 13 - E16 loads strictly after E15 and introduces only its scoped runtime and stylesheet
  ---
  duration_ms: 5.494033
  type: 'test'
  ...
# Subtest: E16 derives visible summary pills from existing nutritional metadata without persistence calls
ok 14 - E16 derives visible summary pills from existing nutritional metadata without persistence calls
  ---
  duration_ms: 2.977739
  type: 'test'
  ...
# Subtest: E16 keeps the E15 detail disclosure, compact labels and accessible action names
ok 15 - E16 keeps the E15 detail disclosure, compact labels and accessible action names
  ---
  duration_ms: 0.747422
  type: 'test'
  ...
# Subtest: E16 CSS is scoped to Alimentación and supports keyboard, reduced motion, forced colors and touch
ok 16 - E16 CSS is scoped to Alimentación and supports keyboard, reduced motion, forced colors and touch
  ---
  duration_ms: 0.363304
  type: 'test'
  ...
# Subtest: E17 loads after E16 and adds exactly one scoped runtime and stylesheet
ok 17 - E17 loads after E16 and adds exactly one scoped runtime and stylesheet
  ---
  duration_ms: 3.601193
  type: 'test'
  ...
# Subtest: E17 gives visual feedback only for confirmed saved meals and respects account ownership
ok 18 - E17 gives visual feedback only for confirmed saved meals and respects account ownership
  ---
  duration_ms: 2.118468
  type: 'test'
  ...
# Subtest: E17 adds tactile and state feedback without replacing existing button handlers
ok 19 - E17 adds tactile and state feedback without replacing existing button handlers
  ---
  duration_ms: 0.61413
  type: 'test'
  ...
# Subtest: E17 restores keyboard focus after a confirmed meal deletion when possible
ok 20 - E17 restores keyboard focus after a confirmed meal deletion when possible
  ---
  duration_ms: 0.401231
  type: 'test'
  ...
# Subtest: E17 CSS keeps motion and focus treatment scoped to Nutrition
ok 21 - E17 CSS keeps motion and focus treatment scoped to Nutrition
  ---
  duration_ms: 1.031582
  type: 'test'
  ...
# Subtest: E15 loads its scoped visual layer after E14 and keeps the original nutrition handlers
ok 22 - E15 loads its scoped visual layer after E14 and keeps the original nutrition handlers
  ---
  duration_ms: 7.005532
  type: 'test'
  ...
# Subtest: E15 groups existing actions without replacing their IDs or creating fake database actions
ok 23 - E15 groups existing actions without replacing their IDs or creating fake database actions
  ---
  duration_ms: 4.843318
  type: 'test'
  ...
# Subtest: E15 meal-card presentation preserves the existing consumption host insertion point
ok 24 - E15 meal-card presentation preserves the existing consumption host insertion point
  ---
  duration_ms: 1.309218
  type: 'test'
  ...
# Subtest: E15 styles are scoped to Alimentación and retain touch, keyboard and reduced-motion support
ok 25 - E15 styles are scoped to Alimentación and retain touch, keyboard and reduced-motion support
  ---
  duration_ms: 3.601552
  type: 'test'
  ...
1..25
# tests 25
# suites 0
# pass 25
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 858.430812
```

---

## tests/artifacts/e19/node-regression-group-1.log

```text
TAP version 13
# Subtest: E12 search is accent-insensitive, case-insensitive and trims whitespace
ok 1 - E12 search is accent-insensitive, case-insensitive and trims whitespace
  ---
  duration_ms: 3.398937
  type: 'test'
  ...
# Subtest: E12 history filter normalizes Spanish and English meal categories
ok 2 - E12 history filter normalizes Spanish and English meal categories
  ---
  duration_ms: 0.401695
  type: 'test'
  ...
# Subtest: E12 history search finds brand, meal title, date, and snapshot fields
ok 3 - E12 history search finds brand, meal title, date, and snapshot fields
  ---
  duration_ms: 0.208824
  type: 'test'
  ...
# Subtest: E12 recipe search includes notes, ingredients and procedure and supports structure filters
ok 4 - E12 recipe search includes notes, ingredients and procedure and supports structure filters
  ---
  duration_ms: 0.517149
  type: 'test'
  ...
# Subtest: E12 personal food search filters by name, brand, ingredients and preparation
ok 5 - E12 personal food search filters by name, brand, ingredients and preparation
  ---
  duration_ms: 1.524525
  type: 'test'
  ...
# Subtest: E12 controls are added once and styled after E11 without touching global section styles
ok 6 - E12 controls are added once and styled after E11 without touching global section styles
  ---
  duration_ms: 1.265515
  type: 'test'
  ...
# Subtest: E12 filter helpers handle a large cached list without mutating source records
ok 7 - E12 filter helpers handle a large cached list without mutating source records
  ---
  duration_ms: 14.676393
  type: 'test'
  ...
# Subtest: E14 loads after the current nutrition interface and E13
ok 8 - E14 loads after the current nutrition interface and E13
  ---
  duration_ms: 1.399597
  type: 'test'
  ...
# Subtest: E14 classifies loading, success, empty, warning and failures without treating failures as empty data
ok 9 - E14 classifies loading, success, empty, warning and failures without treating failures as empty data
  ---
  duration_ms: 0.652032
  type: 'test'
  ...
# Subtest: main meal loader publishes explicit error state, cache fallback and success state
ok 10 - main meal loader publishes explicit error state, cache fallback and success state
  ---
  duration_ms: 0.875678
  type: 'test'
  ...
# Subtest: E14 error notice explains when cached data is stale and avoids a false empty state
ok 11 - E14 error notice explains when cached data is stale and avoids a false empty state
  ---
  duration_ms: 1.510413
  type: 'test'
  ...
# Subtest: E14 only offers safe retries for operations with an existing refresh path
ok 12 - E14 only offers safe retries for operations with an existing refresh path
  ---
  duration_ms: 0.49802
  type: 'test'
  ...
# Subtest: E14 keeps its status observer scoped to nutrition panels and nutrition dialogs
ok 13 - E14 keeps its status observer scoped to nutrition panels and nutrition dialogs
  ---
  duration_ms: 0.167943
  type: 'test'
  ...
# Subtest: E14 CSS supports touch-sized retry controls and accessible reduced-motion/forced-colors modes
ok 14 - E14 CSS supports touch-sized retry controls and accessible reduced-motion/forced-colors modes
  ---
  duration_ms: 0.263937
  type: 'test'
  ...
# Subtest: E14 CSS states and feedback are scoped to nutrition components, not global workout/calendar panels
ok 15 - E14 CSS states and feedback are scoped to nutrition components, not global workout/calendar panels
  ---
  duration_ms: 0.577279
  type: 'test'
  ...
# Subtest: E13 groups nutritional detail and objectives without changing existing dynamic IDs
ok 16 - E13 groups nutritional detail and objectives without changing existing dynamic IDs
  ---
  duration_ms: 3.271254
  type: 'test'
  ...
# Subtest: E13 loads only after prior nutrition modules and E12 visual layer
ok 17 - E13 loads only after prior nutrition modules and E12 visual layer
  ---
  duration_ms: 0.792102
  type: 'test'
  ...
# Subtest: E13 CSS stays scoped to Alimentación and honors desktop/mobile breakpoints and accessibility
ok 18 - E13 CSS stays scoped to Alimentación and honors desktop/mobile breakpoints and accessibility
  ---
  duration_ms: 0.836039
  type: 'test'
  ...
# Subtest: E13 progressive script dynamically groups action buttons so modules may still append tools
ok 19 - E13 progressive script dynamically groups action buttons so modules may still append tools
  ---
  duration_ms: 0.341194
  type: 'test'
  ...
# E9 integrated reliability checks completed.
# Subtest: el diario E9 guarda y recupera un lote por cuenta y tipo de operación
ok 20 - el diario E9 guarda y recupera un lote por cuenta y tipo de operación
  ---
  duration_ms: 4.194824
  type: 'test'
  ...
# Subtest: el diario rechaza reanudar un lote con ámbito diferente
ok 21 - el diario rechaza reanudar un lote con ámbito diferente
  ---
  duration_ms: 0.820956
  type: 'test'
  ...
# Subtest: el diario no permite sobrescribir una operación pendiente con otra clave
ok 22 - el diario no permite sobrescribir una operación pendiente con otra clave
  ---
  duration_ms: 1.252685
  type: 'test'
  ...
# Subtest: solo se elimina del diario la operación identificada por la misma clave
ok 23 - solo se elimina del diario la operación identificada por la misma clave
  ---
  duration_ms: 1.939219
  type: 'test'
  ...
# Subtest: una instantánea multi-paso ilegible no se sobrescribe
ok 24 - una instantánea multi-paso ilegible no se sobrescribe
  ---
  duration_ms: 0.902759
  type: 'test'
  ...
# Subtest: la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
ok 25 - la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
  ---
  duration_ms: 0.384669
  type: 'test'
  ...
# Subtest: el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
ok 26 - el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
  ---
  duration_ms: 0.097336
  type: 'test'
  ...
# Subtest: la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
ok 27 - la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
  ---
  duration_ms: 2.011388
  type: 'test'
  ...
# Subtest: la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
ok 28 - la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
  ---
  duration_ms: 0.512962
  type: 'test'
  ...
# Subtest: si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
ok 29 - si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
  ---
  duration_ms: 0.694615
  type: 'test'
  ...
# Subtest: repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
ok 30 - repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
  ---
  duration_ms: 0.32579
  type: 'test'
  ...
# Subtest: al reabrir repetir día se recupera el origen y destino del diario local
ok 31 - al reabrir repetir día se recupera el origen y destino del diario local
  ---
  duration_ms: 0.093661
  type: 'test'
  ...
# Subtest: deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
ok 32 - deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
  ---
  duration_ms: 0.380292
  type: 'test'
  ...
# Subtest: los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
ok 33 - los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
  ---
  duration_ms: 0.218709
  type: 'test'
  ...
# Subtest: E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
ok 34 - E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
  ---
  duration_ms: 0.711972
  type: 'test'
  ...
1..34
# tests 34
# suites 0
# pass 34
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 370.879643
```

---

## tests/artifacts/e19/node-regression-group-10.log

```text
TAP version 13
# Subtest: E19 stylesheet loads once after E18 and does not add a runtime dependency
ok 1 - E19 stylesheet loads once after E18 and does not add a runtime dependency
  ---
  duration_ms: 2.03261
  type: 'test'
  ...
# Subtest: E19 tokens are defined for panel and standalone nutrition dialogs in both themes
ok 2 - E19 tokens are defined for panel and standalone nutrition dialogs in both themes
  ---
  duration_ms: 0.313923
  type: 'test'
  ...
# Subtest: E19 unifies form fields and visible focus without styling unrelated sections
ok 3 - E19 unifies form fields and visible focus without styling unrelated sections
  ---
  duration_ms: 1.066015
  type: 'test'
  ...
# Subtest: E19 has consistent disabled states, reduced-motion and forced-colors fallbacks
ok 4 - E19 has consistent disabled states, reduced-motion and forced-colors fallbacks
  ---
  duration_ms: 1.249601
  type: 'test'
  ...
# Subtest: E19 table styles are limited to nutrition reports and routine statistics
ok 5 - E19 table styles are limited to nutrition reports and routine statistics
  ---
  duration_ms: 0.314714
  type: 'test'
  ...
# Subtest: E19 is a presentation-only layer and retains all E18/runtime entry points
ok 6 - E19 is a presentation-only layer and retains all E18/runtime entry points
  ---
  duration_ms: 0.712583
  type: 'test'
  ...
1..6
# tests 6
# suites 0
# pass 6
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 77.685853
```

---

## tests/artifacts/e19/node-regression-group-2.log

```text
TAP version 13
# Subtest: E16 loads strictly after E15 and introduces only its scoped runtime and stylesheet
ok 1 - E16 loads strictly after E15 and introduces only its scoped runtime and stylesheet
  ---
  duration_ms: 2.988418
  type: 'test'
  ...
# Subtest: E16 derives visible summary pills from existing nutritional metadata without persistence calls
ok 2 - E16 derives visible summary pills from existing nutritional metadata without persistence calls
  ---
  duration_ms: 0.483457
  type: 'test'
  ...
# Subtest: E16 keeps the E15 detail disclosure, compact labels and accessible action names
ok 3 - E16 keeps the E15 detail disclosure, compact labels and accessible action names
  ---
  duration_ms: 1.457324
  type: 'test'
  ...
# Subtest: E16 CSS is scoped to Alimentación and supports keyboard, reduced motion, forced colors and touch
ok 4 - E16 CSS is scoped to Alimentación and supports keyboard, reduced motion, forced colors and touch
  ---
  duration_ms: 0.770249
  type: 'test'
  ...
# Subtest: genera una clave UUID estable para identificar el intento de guardado
ok 5 - genera una clave UUID estable para identificar el intento de guardado
  ---
  duration_ms: 5.784407
  type: 'test'
  ...
# Subtest: guarda y recupera el borrador por cuenta y día
ok 6 - guarda y recupera el borrador por cuenta y día
  ---
  duration_ms: 8.936913
  type: 'test'
  ...
# Subtest: no permite sobrescribir un intento pendiente con otra clave
ok 7 - no permite sobrescribir un intento pendiente con otra clave
  ---
  duration_ms: 1.681651
  type: 'test'
  ...
# Subtest: rechaza borrar un intento con una clave diferente
ok 8 - rechaza borrar un intento con una clave diferente
  ---
  duration_ms: 1.709704
  type: 'test'
  ...
# Subtest: borra solo el intento confirmado con la misma clave
ok 9 - borra solo el intento confirmado con la misma clave
  ---
  duration_ms: 1.353387
  type: 'test'
  ...
# Subtest: rechaza un borrador que pertenezca a otra cuenta o día
ok 10 - rechaza un borrador que pertenezca a otra cuenta o día
  ---
  duration_ms: 1.963626
  type: 'test'
  ...
# Subtest: no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
ok 11 - no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
  ---
  duration_ms: 2.930562
  type: 'test'
  ...
# Subtest: el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
ok 12 - el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
  ---
  duration_ms: 0.23312
  type: 'test'
  ...
# Subtest: el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
ok 13 - el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
  ---
  duration_ms: 0.37903
  type: 'test'
  ...
# Subtest: un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
ok 14 - un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
  ---
  duration_ms: 2.710991
  type: 'test'
  ...
# Subtest: no se puede cerrar el diálogo mientras el guardado está en curso
ok 15 - no se puede cerrar el diálogo mientras el guardado está en curso
  ---
  duration_ms: 0.248985
  type: 'test'
  ...
# Subtest: si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
ok 16 - si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
  ---
  duration_ms: 0.290407
  type: 'test'
  ...
# Subtest: el HTML incluye el helper E8 una única vez
ok 17 - el HTML incluye el helper E8 una única vez
  ---
  duration_ms: 0.602156
  type: 'test'
  ...
# Subtest: la migración es aditiva, exige RLS y crea el índice único
ok 18 - la migración es aditiva, exige RLS y crea el índice único
  ---
  duration_ms: 1.904567
  type: 'test'
  ...
# Subtest: el postcheck es de solo lectura y revisa la unicidad y los permisos
ok 19 - el postcheck es de solo lectura y revisa la unicidad y los permisos
  ---
  duration_ms: 0.483277
  type: 'test'
  ...
# Subtest: E17 loads after E16 and adds exactly one scoped runtime and stylesheet
ok 20 - E17 loads after E16 and adds exactly one scoped runtime and stylesheet
  ---
  duration_ms: 1.85359
  type: 'test'
  ...
# Subtest: E17 gives visual feedback only for confirmed saved meals and respects account ownership
ok 21 - E17 gives visual feedback only for confirmed saved meals and respects account ownership
  ---
  duration_ms: 0.363917
  type: 'test'
  ...
# Subtest: E17 adds tactile and state feedback without replacing existing button handlers
ok 22 - E17 adds tactile and state feedback without replacing existing button handlers
  ---
  duration_ms: 0.296015
  type: 'test'
  ...
# Subtest: E17 restores keyboard focus after a confirmed meal deletion when possible
ok 23 - E17 restores keyboard focus after a confirmed meal deletion when possible
  ---
  duration_ms: 0.18611
  type: 'test'
  ...
# Subtest: E17 CSS keeps motion and focus treatment scoped to Nutrition
ok 24 - E17 CSS keeps motion and focus treatment scoped to Nutrition
  ---
  duration_ms: 0.413002
  type: 'test'
  ...
# OK - la migración es transaccional y falla antes de cambiar permisos si falta el esquema/policy
# OK - revoca privilegios existentes, también los heredados por PUBLIC y anon
# OK - el catálogo solo concede lectura a authenticated
# OK - las tablas personales conceden solo CRUD
# OK - no revoca ni modifica los privilegios directos de service_role
# OK - verifica los privilegios efectivos y fuerza rollback si persiste un privilegio excesivo
# OK - no cambia filas ni elimina policies, funciones, tablas o índices
# Privilegios mínimos D2: 7 pruebas estáticas aprobadas.
# Subtest: tests/nutrition-minimum-privileges-d2.test.cjs
ok 4 - tests/nutrition-minimum-privileges-d2.test.cjs
  ---
  duration_ms: 52.007093
  type: 'test'
  ...
1..25
# tests 25
# suites 0
# pass 25
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 362.349398
```

---

## tests/artifacts/e19/node-regression-group-3.log

```text
TAP version 13
# ✓ E6 carga la hoja responsive después de los estilos de Alimentación
# ✓ La nueva hoja se limita a Alimentación y sus diálogos nutricionales
# ✓ Los rótulos nutricionales pueden envolver texto en pantallas estrechas
# ✓ La grilla de días no depende de desplazamiento horizontal en móvil
# ✓ Las pestañas de comida pueden ajustarse sin desbordar texto
# ✓ Los controles interactivos importantes alcanzan al menos 44 px en móvil
# ✓ Los campos de formulario usan 16 px para evitar zoom automático en Safari iOS
# ✓ Los formularios principales usan áreas seguras y altura del viewport dinámico
# ✓ La cabecera del editor permanece disponible al recorrer formularios largos
# ✓ Los diálogos secundarios contemplan pantalla apaisada
# ✓ E6 conserva movimiento reducido y modo de colores forzados
# ✓ El HTML conserva la estructura principal de Alimentación y no añade scripts nuevos
# ✓ Los diálogos de comida y objetivos tienen nombre accesible y modalidad declarada
# ✓ Los campos de objetivos quedan asociados a sus etiquetas
# ✓ La acción de guardar permanece legible sobre un fondo opaco en el formulario móvil
# ✓ Las áreas de toque siguen siendo amplias en dispositivos táctiles tipo tableta
# ✓ El botón Guardar objetivos queda dentro de una barra accesible en móvil
# ✓ El botón flotante global no tapa las tarjetas de Alimentación en móvil
# ✓ Los formularios siguen ofreciendo guardar y cerrar en móviles apaisados
# ✓ La hoja móvil no cambia el layout global ni define reglas fuera de Alimentación
# E6: 20 pruebas aprobadas.
# Subtest: tests/nutrition-mobile-accessibility-e6.test.cjs
ok 1 - tests/nutrition-mobile-accessibility-e6.test.cjs
  ---
  duration_ms: 44.60164
  type: 'test'
  ...
# ✓ Convierte kg a g sin mezclar magnitudes y calcula el faltante parcial
# ✓ El inventario que cubre todo el requerimiento elimina el producto de compras
# ✓ No deduce stock vencido ni artículos archivados
# ✓ Mantiene separados crudo, cocido, marca y dimensiones de unidad
# ✓ No inventa faltantes numéricos cuando la cantidad o la unidad son desconocidas
# ✓ Normaliza nombres y unidades habituales del español sin forzar unidades incompatibles
# ✓ La lista de compras consulta stock antes de guardar y ofrece registrar compras en la despensa
# ✓ El descuento confirmado usa RPC transaccional y la comida planificada queda protegida contra doble uso
# ✓ La migración limita acceso a filas propias y cambios de existencias mediante funciones protegidas
# ✓ El postcheck es estrictamente de solo lectura
# ✓ El HTML carga la despensa dentro de Alimentación y antes de uso interactivo, con CSS aislado y móvil
# Etapa E3: 11 pruebas aprobadas.
# Subtest: tests/nutrition-pantry-stage-e3.test.cjs
ok 2 - tests/nutrition-pantry-stage-e3.test.cjs
  ---
  duration_ms: 42.243315
  type: 'test'
  ...
# E11 premium dashboard checks completed.
# Subtest: E11 loads after the established nutrition styles without duplicate references
ok 3 - E11 loads after the established nutrition styles without duplicate references
  ---
  duration_ms: 0.775137
  type: 'test'
  ...
# Subtest: E11 defines dedicated light and dark design tokens scoped to Nutrition
ok 4 - E11 defines dedicated light and dark design tokens scoped to Nutrition
  ---
  duration_ms: 0.31229
  type: 'test'
  ...
# Subtest: primary action, save status and plan-versus-consumed hierarchy are explicit
ok 5 - primary action, save status and plan-versus-consumed hierarchy are explicit
  ---
  duration_ms: 0.32528
  type: 'test'
  ...
# Subtest: responsive rules keep day, meal, summary and action controls usable
ok 6 - responsive rules keep day, meal, summary and action controls usable
  ---
  duration_ms: 0.900034
  type: 'test'
  ...
# Subtest: shared navigation receives scoped styles only while Nutrition is active
ok 7 - shared navigation receives scoped styles only while Nutrition is active
  ---
  duration_ms: 0.462366
  type: 'test'
  ...
# Subtest: accessibility preferences are preserved
ok 8 - accessibility preferences are preserved
  ---
  duration_ms: 2.058178
  type: 'test'
  ...
# E10 professional finish checks completed.
# Subtest: E10 se carga después de los ajustes E6 y E7
ok 9 - E10 se carga después de los ajustes E6 y E7
  ---
  duration_ms: 2.853115
  type: 'test'
  ...
# Subtest: el sistema visual incluye tema oscuro y tema claro
ok 10 - el sistema visual incluye tema oscuro y tema claro
  ---
  duration_ms: 0.323647
  type: 'test'
  ...
# Subtest: los estados de sincronización diferencian guardado, pendiente, advertencia y error
ok 11 - los estados de sincronización diferencian guardado, pendiente, advertencia y error
  ---
  duration_ms: 0.238219
  type: 'test'
  ...
# Subtest: controles y tarjetas tienen foco visible y estados activos explícitos
ok 12 - controles y tarjetas tienen foco visible y estados activos explícitos
  ---
  duration_ms: 0.359441
  type: 'test'
  ...
# Subtest: la capa visual respeta movimiento reducido y alto contraste
ok 13 - la capa visual respeta movimiento reducido y alto contraste
  ---
  duration_ms: 0.23887
  type: 'test'
  ...
# Subtest: la hoja no redefine estilos globales de secciones ajenas
ok 14 - la hoja no redefine estilos globales de secciones ajenas
  ---
  duration_ms: 1.552567
  type: 'test'
  ...
1..14
# tests 14
# suites 0
# pass 14
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 240.963606
```

---

## tests/artifacts/e19/node-regression-group-4.log

```text
TAP version 13
# ✓ Una cantidad guardada en gramos se reutiliza con el mismo valor
# ✓ Se conserva una unidad ml solo si existe densidad válida
# ✓ Unidad y porción requieren equivalencia positiva a gramos
# ✓ Los nutrientes incompletos impiden el atajo de agregar
# ✓ Un estado de calidad incompleto bloquea el atajo incluso si falta la lista detallada
# ✓ Las cantidades inválidas o desmesuradas se rechazan
# ✓ Los registros antiguos con unidad de última operación ausente no se reinterpretan
# ✓ El HTML declara un estado accesible para confirmar el registro rápido
# ✓ La tarjeta ofrece elegir cantidad y agregar rápidamente con unidad explícita
# ✓ Los accesos conservan procedencia y marcadores de nutrientes faltantes
# ✓ El módulo vuelve a leer el almacén de la cuenta activa al mostrar la app
# ✓ Los botones del atajo cumplen mínimo táctil de 44 px y estados de foco
# E7: 12 pruebas aprobadas.
# Subtest: tests/nutrition-quick-registration-e7.test.cjs
ok 1 - tests/nutrition-quick-registration-e7.test.cjs
  ---
  duration_ms: 48.288731
  type: 'test'
  ...
# ✓ La migración agrega instrucciones, tiempos y vínculo de variante sin eliminar datos previos
# ✓ La base limita minutos, tipo de lista, cantidad de pasos y longitud de cada paso en servidor
# ✓ Una variante no puede apuntar a sí misma ni a una receta de otra cuenta
# ✓ El historial guarda una instantánea de ingredientes, pasos, tiempos y nutrición
# ✓ La tabla de historial tiene RLS y el cliente autenticado recibe solo SELECT directo
# ✓ El registro de preparación es RPC SECURITY DEFINER con comprobación explícita de usuario y receta propia
# ✓ La clave idempotente evita duplicar preparaciones al reintentar una respuesta incierta
# ✓ El postcheck no modifica la base de datos
# ✓ El módulo de persistencia valida los pasos y tiempos antes de guardar la receta
# ✓ El registro de preparación envía una solicitud autenticada al RPC y valida fecha, peso y porciones
# ✓ La interfaz incluye pasos, tiempos, variante separada y registro de tandas
# ✓ El modo de cocina avanza, retrocede y solicita Wake Lock cuando el navegador lo admite
# ✓ El historial presenta los valores de la instantánea y conserva preparaciones tras editar o borrar la receta
# ✓ El modo de cocina y sus controles tienen estilos adaptables, foco visible y movimiento reducido
# ✓ La acción para guardar una receta se enlaza una sola vez
# ✓ El módulo de persistencia se inicializa en un contexto aislado
# ✓ Prueba dinámica: guardar receta conserva pasos, tiempos y vínculo de variante
# ✓ Prueba dinámica: una receta con más de 40 pasos es rechazada antes de escribir
# ✓ Prueba dinámica: se rechaza una fecha inexistente sin llamar a Supabase
# ✓ Prueba dinámica: registrar preparación envía al RPC los datos validados y la clave idempotente
# ✓ Prueba dinámica: el historial filtra por usuario y receta
# Etapa E4A: 21 pruebas aprobadas.
# Subtest: tests/nutrition-recipes-advanced-e4.test.cjs
ok 2 - tests/nutrition-recipes-advanced-e4.test.cjs
  ---
  duration_ms: 59.629478
  type: 'test'
  ...
# Subtest: rechaza un formato ajeno antes de hacer consultas o escrituras
ok 3 - rechaza un formato ajeno antes de hacer consultas o escrituras
  ---
  duration_ms: 13.200961
  type: 'test'
  ...
# Subtest: bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
ok 4 - bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
  ---
  duration_ms: 4.249968
  type: 'test'
  ...
# Subtest: restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
ok 5 - restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
  ---
  duration_ms: 7.931169
  type: 'test'
  ...
# Subtest: valida formato y versión del respaldo cuando Alimentación está seleccionada
ok 6 - valida formato y versión del respaldo cuando Alimentación está seleccionada
  ---
  duration_ms: 2.170357
  type: 'test'
  ...
# Subtest: la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
ok 7 - la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
  ---
  duration_ms: 0.579412
  type: 'test'
  ...
# Subtest: carga el historial importado antes de limpiar las filas históricas originales
ok 8 - carga el historial importado antes de limpiar las filas históricas originales
  ---
  duration_ms: 0.209095
  type: 'test'
  ...
# Subtest: la exportación siempre serializa la cola pendiente como objeto
ok 9 - la exportación siempre serializa la cola pendiente como objeto
  ---
  duration_ms: 0.273452
  type: 'test'
  ...
# Subtest: la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
ok 10 - la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
  ---
  duration_ms: 0.302435
  type: 'test'
  ...
# Subtest: la paginación de IDs que protege el reemplazo usa un orden estable
ok 11 - la paginación de IDs que protege el reemplazo usa un orden estable
  ---
  duration_ms: 1.14239
  type: 'test'
  ...
# Subtest: la edición conserva la sintaxis JavaScript
ok 12 - la edición conserva la sintaxis JavaScript
  ---
  duration_ms: 50.875415
  type: 'test'
  ...
1..12
# tests 12
# suites 0
# pass 12
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 346.894136
```

---

## tests/artifacts/e19/node-regression-group-5.log

```text
TAP version 13
# Subtest: serializa dos guardados de detalle para la misma comida y no duplica filas
ok 1 - serializa dos guardados de detalle para la misma comida y no duplica filas
  ---
  duration_ms: 39.799111
  type: 'test'
  ...
# Subtest: aborta después de un cambio de cuenta y no escribe en la cuenta nueva
ok 2 - aborta después de un cambio de cuenta y no escribe en la cuenta nueva
  ---
  duration_ms: 32.373504
  type: 'test'
  ...
# Subtest: un fallo de inserción no deja una fila nueva parcialmente persistida
ok 3 - un fallo de inserción no deja una fila nueva parcialmente persistida
  ---
  duration_ms: 1.408059
  type: 'test'
  ...
# Subtest: el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
ok 4 - el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
  ---
  duration_ms: 4.054233
  type: 'test'
  ...
# Subtest: la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
ok 5 - la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
  ---
  duration_ms: 1.527079
  type: 'test'
  ...
# Subtest: la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
ok 6 - la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
  ---
  duration_ms: 0.3122
  type: 'test'
  ...
# Subtest: Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
ok 7 - Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
  ---
  duration_ms: 1.479176
  type: 'test'
  ...
# Subtest: editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
ok 8 - editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
  ---
  duration_ms: 1.533268
  type: 'test'
  ...
# Subtest: el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
ok 9 - el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
  ---
  duration_ms: 1.54768
  type: 'test'
  ...
# Subtest: el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
ok 10 - el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
  ---
  duration_ms: 3.372006
  type: 'test'
  ...
# Subtest: editar una receta actualiza su fila y recalcula los valores por 100 g
ok 11 - editar una receta actualiza su fila y recalcula los valores por 100 g
  ---
  duration_ms: 1.609363
  type: 'test'
  ...
# Subtest: la migración prevalidada no modifica filas de usuario
ok 12 - la migración prevalidada no modifica filas de usuario
  ---
  duration_ms: 1.48116
  type: 'test'
  ...
# Subtest: reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
ok 13 - reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
  ---
  duration_ms: 0.489086
  type: 'test'
  ...
# Subtest: solo elimina guards redundantes si son idénticos a su policy canónica
ok 14 - solo elimina guards redundantes si son idénticos a su policy canónica
  ---
  duration_ms: 0.231909
  type: 'test'
  ...
# Subtest: la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
ok 15 - la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
  ---
  duration_ms: 0.746353
  type: 'test'
  ...
# Subtest: el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
ok 16 - el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
  ---
  duration_ms: 0.310006
  type: 'test'
  ...
# Subtest: el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
ok 17 - el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
  ---
  duration_ms: 0.322235
  type: 'test'
  ...
# Subtest: el preflight trata food_catalog como catálogo de solo lectura
ok 18 - el preflight trata food_catalog como catálogo de solo lectura
  ---
  duration_ms: 0.609948
  type: 'test'
  ...
# Etapa B2: 20 pruebas aprobadas.
# OK - 100 g equivale a 100 g
# OK - 100 ml usa densidad explícita y no asume 1 g/ml
# OK - una unidad usa gramos por unidad explícitos
# OK - una porción usa su propio peso por porción explícito
# OK - un peso de unidad no se reutiliza como peso de porción
# OK - un peso de porción no se reutiliza como peso de unidad
# OK - sin densidad no convierte ml
# OK - sin peso por unidad no convierte unidad
# OK - snapshot conserva gramos, densidad y estado
# OK - nombre explicito arroz cocido detecta estado cocido
# OK - receta convierte ingredientes antes de calcular macros
# OK - peso final preparado cambia denominador, no energía total
# OK - receta no inventa conversión ml desconocida
# OK - migración es aditiva e incluye equivalencias separadas y snapshots
# OK - HTML expone unidades y estado sin modificar navegación
# OK - instantánea de gramos prevalece sobre una densidad futura modificada
# OK - la validación del consumo carga primero la fila de la cuenta propietaria
# OK - la etiqueta de porción respeta la unidad de la fuente
# OK - la migración no propaga conversiones actuales a registros históricos
# OK - Open Food Facts no usa energía sin unidad por 100 g como kcal/100 g
# Subtest: tests/nutrition-stage-b2.test.cjs
ok 3 - tests/nutrition-stage-b2.test.cjs
  ---
  duration_ms: 42.018191
  type: 'test'
  ...
# Etapa B3: 13 pruebas aprobadas.
# OK - día copiado recibe nuevo día/dueño y no reutiliza IDs ni claves idempotentes de la comida original
# OK - alimentos copiados generan nuevas filas y quedan desmarcados
# OK - promedios semanales calculan solo días con registros
# OK - un día con registros cuyos nutrientes suman cero se diferencia de uno sin registros
# OK - ignora registros fuera del período y fechas inválidas
# OK - consulta el historial autenticado con paginación por fecha
# OK - copiar día carga primero todos los detalles y luego guarda mediante la clave idempotente del lote
# OK - si falla copiar día conserva el lote y no borra filas a ciegas
# OK - deshacer captura comidas y detalles antes de delegar la eliminación
# OK - deshacer restaura usando los mismos IDs y un insert reconciliable sin borrar para compensar
# OK - la copia individual no permite continuar si no pudo cargar alimentos
# OK - HTML carga solo el nuevo módulo de herramientas de Alimentación
# OK - los controles nuevos son responsivos y tienen foco de diálogo accesible
# Subtest: tests/nutrition-stage-b3.test.cjs
ok 4 - tests/nutrition-stage-b3.test.cjs
  ---
  duration_ms: 52.023067
  type: 'test'
  ...
1..20
# tests 20
# suites 0
# pass 20
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 328.464464
```

---

## tests/artifacts/e19/node-regression-group-6.log

```text
TAP version 13
# Etapa C1: 19 pruebas aprobadas.
# OK - el módulo de accesibilidad se carga después del módulo de rutinas de Alimentación
# OK - selector de días expone un nombre de grupo accesible
# OK - selector de días informa qué botón está seleccionado
# OK - cada día tiene una etiqueta accesible descriptiva
# OK - categorías de comida se etiquetan como grupo y marcan su selección
# OK - asocia etiquetas visibles sin for a su único campo
# OK - diálogo principal está descrito y etiquetado con aria-describedby
# OK - diálogos estáticos de comida y objetivos añaden Escape y trampa de foco
# OK - al cerrar un diálogo se devuelve el foco al elemento que lo abrió
# OK - bloquea desplazamiento de fondo solo mientras el diálogo está abierto
# OK - diálogo avanzado incluye descripción accesible y foco inicial
# OK - diálogos de herramientas incorporan texto descriptivo y trampa de foco
# OK - estados seleccionados se anuncian además del color
# OK - todos los ámbitos interactivos nutricionales tienen foco visible
# OK - controles táctiles de uso frecuente tienen un mínimo de 44px
# OK - tema claro define colores legibles sin depender solo de opacidad
# OK - respeta movimiento reducido y colores forzados
# OK - reinicio del manejador de deshacer agrupa mutaciones en requestAnimationFrame
# OK - el módulo de accesibilidad solo enlaza contenedores de Alimentación
# Subtest: tests/nutrition-stage-c1.test.cjs
ok 1 - tests/nutrition-stage-c1.test.cjs
  ---
  duration_ms: 43.902964
  type: 'test'
  ...
# Etapa C2: 20 pruebas aprobadas.
# OK - C2 carga después de sincronización y accesibilidad de Alimentación
# OK - detecta mensajes claros de error como error
# OK - detecta estados pendientes y búsquedas en curso
# OK - detecta confirmaciones positivas sin confundirlas con error
# OK - texto vacío, validación o ausencia de resultados no se convierten en pendiente
# OK - los mensajes de sincronización no anuncian éxito desde el botón de reintento
# OK - el reintento intenta sincronizar preferencias y consumo pendiente
# OK - el reintento controla el usuario activo antes de proceder y al volver
# OK - un cambio de cuenta invalida estados visuales de la cuenta anterior
# OK - no se muestra la acción de reintento sin conexión o con estado guardado
# OK - los módulos de sincronización ya validan el propietario al informar el estado
# OK - la búsqueda del catálogo descarta respuestas antiguas
# OK - el autocompletado administra identificadores de solicitud
# OK - los estados dinámicos usan roles y atributos de anuncio accesibles
# OK - evita crear un segundo live region dentro del estado de sincronización existente
# OK - la interfaz limita los estados nuevos a mensajes de Alimentación
# OK - el botón de reintento tiene etiqueta accesible y estado de operación
# OK - el estilo del botón ofrece foco visible y adaptación móvil
# OK - estados visuales distinguen error, pendiente y éxito con bordes
# OK - no se añadió una migración SQL nueva en C2
# Subtest: tests/nutrition-stage-c2.test.cjs
ok 2 - tests/nutrition-stage-c2.test.cjs
  ---
  duration_ms: 49.753105
  type: 'test'
  ...
# ✓ La búsqueda inteligente prioriza la coincidencia exacta sobre la aproximada
# ✓ El buscador tolera un error pequeño de escritura sin perder el resultado
# ✓ La deduplicación conserva la copia con datos nutricionales más completos
# ✓ La normalización detecta nutrientes desconocidos sin confundirlos con cero
# ✓ No considera conocido un dato energético por porción sin unidad por 100 g
# ✓ Normaliza un EAN copiado con espacios y guiones
# ✓ Admite las longitudes estándar EAN-8, UPC-A, EAN-13 y GTIN-14
# ✓ Valida dígitos de control habituales
# ✓ Rechaza entradas con longitud inválida o letras incrustadas
# ✓ La lista de nutrientes incompletos es conservadora
# ✓ El catálogo conserva la lista de nutrientes desconocidos del producto externo
# ✓ No permite guardar ni agregar al registro productos externos con nutrientes principales desconocidos
# ✓ El HTML carga el lector después del catálogo y su adaptador
# ✓ El lector mantiene un ingreso manual aunque el navegador no soporte cámara
# D6: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d6-search-barcode.test.cjs
ok 3 - tests/nutrition-stage-d6-search-barcode.test.cjs
  ---
  duration_ms: 68.491298
  type: 'test'
  ...
# ✓ CSV neutraliza celdas que podrían ejecutar fórmulas en hojas de cálculo
# ✓ Estado desconocido se informa como registro previo no verificado
# ✓ El informe cuenta cada estado sin reinterpretar el valor nutricional cero
# ✓ La exportación de historial lleva procedencia y datos faltantes desde la instantánea
# ✓ La exportación de alimentos contiene procedencia, estado de calidad y nutrientes
# ✓ Los informes paginan datos y filtran cada consulta por el usuario activo
# ✓ La verificación de etiqueta exige ausencia de campos marcados como faltantes
# ✓ La instantánea del alimento guarda procedencia, URL, calidad, faltantes y fecha de verificación
# ✓ La lectura de catálogos carga las nuevas columnas de trazabilidad
# ✓ La verificación no actualiza alimentos de otra cuenta
# ✓ Open Food Facts conserva fuente, URL y estado de completitud sin marcarlo como verificado por usuario
# ✓ La migración D7 es aditiva y registra procedencia sin borrar datos
# ✓ La migración valida URLs y estados de calidad conocidos
# ✓ El HTML enlaza el informe después del catálogo y del escáner existente
# D7: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d7-quality-report.test.cjs
ok 4 - tests/nutrition-stage-d7-quality-report.test.cjs
  ---
  duration_ms: 57.137566
  type: 'test'
  ...
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 237.887861
```

---

## tests/artifacts/e19/node-regression-group-7.log

```text
TAP version 13
# ✓ El período por defecto usa el día local del navegador y cubre 30 días
# ✓ Valida fechas reales, orden y límite de período
# ✓ El resumen diferencia día sin registros de día con nutrientes registrados en cero
# ✓ Un nutriente sin dato permanece vacío y no se suma como cero
# ✓ Múltiples comidas se agregan por día sin mezclar fechas
# ✓ La descripción del período contabiliza por separado los días vacíos
# ✓ La exportación incluye todos los días solicitados y el estado de cada uno
# ✓ La consulta de historial se filtra por usuario y por rango en el servidor
# ✓ Un período inválido bloquea las exportaciones para no descargar resultados antiguos con fechas nuevas
# ✓ Cambiar el rango sin aplicarlo desactiva la exportación del historial anterior
# ✓ Al actualizar o fallar un filtro no deja visible el resumen anterior como si fuera actual
# ✓ La interfaz tiene filtros de fecha y tres exportaciones separadas
# ✓ Las celdas CSV siguen neutralizando fórmulas
# D8: 13 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d8-period-report.test.cjs
ok 1 - tests/nutrition-stage-d8-period-report.test.cjs
  ---
  duration_ms: 66.401387
  type: 'test'
  ...
# ✓ Calcula el período anterior de igual duración, contiguo y sin solapamiento
# ✓ La comparación calcula diferencias solo cuando ambos períodos tienen totales completos
# ✓ La falta de un nutriente en un día impide mostrar una suma completa, pero preserva el subtotal conocido y su denominador
# ✓ Un período sin registros no se confunde con un total registrado de cero
# ✓ El filtro de categoría reconoce claves antiguas y nombres en español
# ✓ Auditoría marca valores negativos, origen ausente y posible discrepancia energética sin corregir el alimento
# ✓ Auditoría diferencia campos no declarados, estados contradictorios y datos incompletos
# ✓ Un alimento completo y coherente no genera alertas con las reglas orientativas
# ✓ Un alimento con macros superiores a 100 g/100 g recibe una advertencia, no se elimina
# ✓ La exportación de auditoría contiene una fila por hallazgo y un resumen cuando no hay alertas
# ✓ El informe puede cargar el período comparativo sin volver a descargar el catálogo de alimentos
# ✓ La interfaz limita filtros y exportaciones al informe cargado, y añade auditoría CSV
# E4B: 12 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e4b-quality-comparison.test.cjs
ok 2 - tests/nutrition-stage-e4b-quality-comparison.test.cjs
  ---
  duration_ms: 48.46477
  type: 'test'
  ...
# ✓ La exportación del plan fechado crea una fila resumen y filas estructuradas por ingrediente
# ✓ La exportación CSV conserva acentos y separadores y neutraliza fórmulas
# ✓ La exportación de planificación verifica la cuenta activa y se bloquea mientras se carga
# ✓ La despensa ofrece exportación del inventario, faltantes, uso planificado y movimientos
# ✓ La exportación del plan dentro de la despensa mantiene las 22 columnas alineadas
# ✓ El CSV de despensa incluye BOM, separa columnas y neutraliza fórmulas
# ✓ El estado sin conexión aclara qué datos no se ponen automáticamente en cola
# ✓ Las herramientas de exportación siguen cargadas en Alimentación sin añadir scripts globales
# ✓ Las descargas CSV esperan antes de revocar la URL temporal
# E5: 9 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e5-final-polish.test.cjs
ok 3 - tests/nutrition-stage-e5-final-polish.test.cjs
  ---
  duration_ms: 35.390649
  type: 'test'
  ...
# OK - no borra una entrada más reciente que se escribió mientras el request estaba en vuelo
# OK - elimina de la cola solo la entrada exacta confirmada por Supabase
# OK - si cambia la cuenta durante una solicitud conserva la cola de la cuenta original
# OK - si Supabase confirma el consumo pero no el historial mantiene el reintento
# OK - dos flush simultáneos del mismo usuario no envían la misma entrada dos veces
# OK - si se agrega otra entrada durante el flush se programa una pasada adicional
# OK - las operaciones directas y el flush comparten el bloqueo por alimento
# OK - el módulo no escribe una instantánea obsoleta de toda la cola tras un await
# OK - la auditoría de producción es de solo lectura y cubre RLS, grants y restricciones
# Sincronización D1: 9 pruebas aprobadas.
# Subtest: tests/nutrition-sync-hardening-d1.test.cjs
ok 4 - tests/nutrition-sync-hardening-d1.test.cjs
  ---
  duration_ms: 46.146941
  type: 'test'
  ...
1..4
# tests 4
# suites 0
# pass 4
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 211.134613
```

---

## tests/artifacts/e19/node-regression-group-8.log

```text
TAP version 13
# Subtest: E15 loads its scoped visual layer after E14 and keeps the original nutrition handlers
ok 1 - E15 loads its scoped visual layer after E14 and keeps the original nutrition handlers
  ---
  duration_ms: 1.582382
  type: 'test'
  ...
# Subtest: E15 groups existing actions without replacing their IDs or creating fake database actions
ok 2 - E15 groups existing actions without replacing their IDs or creating fake database actions
  ---
  duration_ms: 0.480163
  type: 'test'
  ...
# Subtest: E15 meal-card presentation preserves the existing consumption host insertion point
ok 3 - E15 meal-card presentation preserves the existing consumption host insertion point
  ---
  duration_ms: 1.112054
  type: 'test'
  ...
# Subtest: E15 styles are scoped to Alimentación and retain touch, keyboard and reduced-motion support
ok 4 - E15 styles are scoped to Alimentación and retain touch, keyboard and reduced-motion support
  ---
  duration_ms: 1.327228
  type: 'test'
  ...
# D3 trigger-function lockdown: 11 checks passed
# Subtest: tests/nutrition-trigger-function-lockdown-d3.test.cjs
ok 2 - tests/nutrition-trigger-function-lockdown-d3.test.cjs
  ---
  duration_ms: 37.959622
  type: 'test'
  ...
# Subtest: E18 loads after E17 and adds its own presentation assets exactly once
ok 6 - E18 loads after E17 and adds its own presentation assets exactly once
  ---
  duration_ms: 1.439888
  type: 'test'
  ...
# Subtest: E18 stores only view preferences under a per-account local key and validates values
ok 7 - E18 stores only view preferences under a per-account local key and validates values
  ---
  duration_ms: 0.397578
  type: 'test'
  ...
# Subtest: E18 applies detail display mode to day summary and meal details without changing nutrient data
ok 8 - E18 applies detail display mode to day summary and meal details without changing nutrient data
  ---
  duration_ms: 0.409676
  type: 'test'
  ...
# Subtest: E18 dialog supports Escape, a focus trap, save/cancel/reset and accessible labels
ok 9 - E18 dialog supports Escape, a focus trap, save/cancel/reset and accessible labels
  ---
  duration_ms: 1.354609
  type: 'test'
  ...
# Subtest: E18 last-tool shortcut is opt-in, excludes its own settings button, and is account scoped
ok 10 - E18 last-tool shortcut is opt-in, excludes its own settings button, and is account scoped
  ---
  duration_ms: 0.241183
  type: 'test'
  ...
# Subtest: E18 style remains scoped to Alimentación and supports keyboard, touch, light/dark, reduced motion and forced colors
ok 11 - E18 style remains scoped to Alimentación and supports keyboard, touch, light/dark, reduced motion and forced colors
  ---
  duration_ms: 0.32602
  type: 'test'
  ...
# ✓ Escala ingredientes y nutrientes al planificar menos porciones que el rendimiento guardado
# ✓ Conserva marca, preparación, categoría y metadatos en una instantánea independiente
# ✓ No mezcla unidades diferentes ni normaliza crudo y cocido como si fueran iguales
# ✓ Rechaza cantidades de porciones nulas, negativas, no numéricas o superiores al límite
# ✓ Rechaza recetas sin rendimiento o sin ingredientes detallados
# ✓ Rechaza ingredientes sin cantidad positiva o sin unidad en lugar de inventar una cantidad
# ✓ La interfaz usa las recetas autenticadas y guarda origen más instantánea para la compra
# ✓ El origen de compras lee solo la semana y la cuenta activas y conserva la instantánea de cada comida
# ✓ La fuente de compras rechaza semanas que no comienzan en lunes y un cambio de cuenta durante la lectura
# ✓ La generación agrupa solo ingredientes compatibles y no suma unidades ni preparaciones distintas
# ✓ Detecta cambios de cantidades en productos ya comprados sin marcar como conflicto los productos manuales
# ✓ El editor usa estilos locales, la tabla mantiene snapshots con RLS y el HTML carga módulos en orden
# E2: 12 pruebas aprobadas.
# Subtest: tests/nutrition-week-plan-recipes-e2.test.cjs
ok 4 - tests/nutrition-week-plan-recipes-e2.test.cjs
  ---
  duration_ms: 55.741779
  type: 'test'
  ...
1..12
# tests 12
# suites 0
# pass 12
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 241.786889
```

---

## tests/artifacts/e19/node-regression-group-9.log

```text
TAP version 13
# ✓ Agrupa alimentos iguales y suma cantidad con precisión de tres decimales
# ✓ Normaliza alias de unidades inequívocos antes de sumar cantidades
# ✓ No mezcla unidades diferentes ni estados de preparación diferentes
# ✓ No combina cantidad desconocida con una cantidad conocida del mismo ingrediente
# ✓ Distingue un cero real de una cantidad desconocida
# ✓ No incluye una fila auxiliar de unidad plan como ingrediente comprable
# ✓ Conserva un ingrediente de cantidad cero como cantidad no inventada
# ✓ La clave generada normaliza tildes y separa marca/unidad/preparación
# ✓ Normaliza semana a lunes y resuelve cambio de semana sin zona horaria local
# ✓ Escapa celdas CSV y neutraliza posibles fórmulas de hoja de cálculo
# ✓ La migración utiliza RLS, un ámbito por cuenta y privilegios CRUD mínimos
# ✓ El postcheck no intenta consultar el pseudo-rol PUBLIC como si fuera un rol nombrado
# D4: 10 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d4.test.cjs
ok 1 - tests/nutrition-week-planner-d4.test.cjs
  ---
  duration_ms: 60.940766
  type: 'test'
  ...
# ✓ Rechaza fecha ISO imposible
# ✓ Normaliza domingo a lunes de la misma semana
# ✓ Mantiene lunes si ya empieza semana
# ✓ Suma días sin depender de zona horaria
# ✓ Filtra ingredientes sin nombre y normaliza snapshots
# ✓ Construye snapshot de receta plantilla sin compartir referencias mutables
# ✓ Las claves de plantilla son estables para que un reintento no duplique una comida
# ✓ Las claves separan el día/categoría para no sobrescribir otra franja planificada
# ✓ Los ingredientes se guardan como instantánea y no se mutan al editar después
# ✓ La policy no permite vincular una plantilla de otra cuenta
# ✓ La migración crea tabla aislada, RLS y privilegios mínimos
# ✓ El postcheck es de solo lectura
# ✓ El HTML carga el editor y su CSS después de las herramientas anteriores
# ✓ El guardado de una comida planificada usa una clave idempotente y solo informa confirmación del servidor
# ✓ Generación de compras está vinculada a la semana planificada fechada
# D5: 15 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d5.test.cjs
ok 2 - tests/nutrition-week-planner-d5.test.cjs
  ---
  duration_ms: 51.400194
  type: 'test'
  ...
1..2
# tests 2
# suites 0
# pass 2
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 122.355837
```

---

## tests/artifacts/e20/node-regression-summary.txt

```text
TAP version 13
# Subtest: E20 loads after the E19 visual layer and reuses the existing autocomplete runtime
ok 1 - E20 loads after the E19 visual layer and reuses the existing autocomplete runtime
  ---
  duration_ms: 1.49349
  type: 'test'
  ...
# Subtest: Both nutrition autocomplete inputs expose the combobox contract and point to the real listbox
ok 2 - Both nutrition autocomplete inputs expose the combobox contract and point to the real listbox
  ---
  duration_ms: 0.410219
  type: 'test'
  ...
# Subtest: Suggestions expose option semantics and selection state, not only a visual class
ok 3 - Suggestions expose option semantics and selection state, not only a visual class
  ---
  duration_ms: 0.916331
  type: 'test'
  ...
# Subtest: Arrow navigation updates the accessible active option in the food catalog
ok 4 - Arrow navigation updates the accessible active option in the food catalog
  ---
  duration_ms: 0.463449
  type: 'test'
  ...
# Subtest: Arrow navigation updates the accessible active option for the meal-title search
ok 5 - Arrow navigation updates the accessible active option for the meal-title search
  ---
  duration_ms: 0.317698
  type: 'test'
  ...
# Subtest: Loading and empty states are polite live regions separate from selectable options
ok 6 - Loading and empty states are polite live regions separate from selectable options
  ---
  duration_ms: 0.319521
  type: 'test'
  ...
# Subtest: Escape and successful selection collapse the popup and clear the active descendant
ok 7 - Escape and successful selection collapse the popup and clear the active descendant
  ---
  duration_ms: 0.473083
  type: 'test'
  ...
# Subtest: E20 styling is limited to nutrition autocomplete and supports high contrast/reduced motion
ok 8 - E20 styling is limited to nutrition autocomplete and supports high contrast/reduced motion
  ---
  duration_ms: 0.312741
  type: 'test'
  ...
# Subtest: E20 retains existing search providers and does not introduce new storage/network writes
ok 9 - E20 retains existing search providers and does not introduce new storage/network writes
  ---
  duration_ms: 1.390115
  type: 'test'
  ...
# Subtest: E12 search is accent-insensitive, case-insensitive and trims whitespace
ok 10 - E12 search is accent-insensitive, case-insensitive and trims whitespace
  ---
  duration_ms: 1.885421
  type: 'test'
  ...
# Subtest: E12 history filter normalizes Spanish and English meal categories
ok 11 - E12 history filter normalizes Spanish and English meal categories
  ---
  duration_ms: 0.403107
  type: 'test'
  ...
# Subtest: E12 history search finds brand, meal title, date, and snapshot fields
ok 12 - E12 history search finds brand, meal title, date, and snapshot fields
  ---
  duration_ms: 0.208975
  type: 'test'
  ...
# Subtest: E12 recipe search includes notes, ingredients and procedure and supports structure filters
ok 13 - E12 recipe search includes notes, ingredients and procedure and supports structure filters
  ---
  duration_ms: 1.005065
  type: 'test'
  ...
# Subtest: E12 personal food search filters by name, brand, ingredients and preparation
ok 14 - E12 personal food search filters by name, brand, ingredients and preparation
  ---
  duration_ms: 1.354532
  type: 'test'
  ...
# Subtest: E12 controls are added once and styled after E11 without touching global section styles
ok 15 - E12 controls are added once and styled after E11 without touching global section styles
  ---
  duration_ms: 1.146378
  type: 'test'
  ...
# Subtest: E12 filter helpers handle a large cached list without mutating source records
ok 16 - E12 filter helpers handle a large cached list without mutating source records
  ---
  duration_ms: 7.778211
  type: 'test'
  ...
# Subtest: E14 loads after the current nutrition interface and E13
ok 17 - E14 loads after the current nutrition interface and E13
  ---
  duration_ms: 1.146057
  type: 'test'
  ...
# Subtest: E14 classifies loading, success, empty, warning and failures without treating failures as empty data
ok 18 - E14 classifies loading, success, empty, warning and failures without treating failures as empty data
  ---
  duration_ms: 0.303297
  type: 'test'
  ...
# Subtest: main meal loader publishes explicit error state, cache fallback and success state
ok 19 - main meal loader publishes explicit error state, cache fallback and success state
  ---
  duration_ms: 0.496758
  type: 'test'
  ...
# Subtest: E14 error notice explains when cached data is stale and avoids a false empty state
ok 20 - E14 error notice explains when cached data is stale and avoids a false empty state
  ---
  duration_ms: 1.250945
  type: 'test'
  ...
# Subtest: E14 only offers safe retries for operations with an existing refresh path
ok 21 - E14 only offers safe retries for operations with an existing refresh path
  ---
  duration_ms: 0.334484
  type: 'test'
  ...
# Subtest: E14 keeps its status observer scoped to nutrition panels and nutrition dialogs
ok 22 - E14 keeps its status observer scoped to nutrition panels and nutrition dialogs
  ---
  duration_ms: 0.162925
  type: 'test'
  ...
# Subtest: E14 CSS supports touch-sized retry controls and accessible reduced-motion/forced-colors modes
ok 23 - E14 CSS supports touch-sized retry controls and accessible reduced-motion/forced-colors modes
  ---
  duration_ms: 0.296076
  type: 'test'
  ...
# Subtest: E14 CSS states and feedback are scoped to nutrition components, not global workout/calendar panels
ok 24 - E14 CSS states and feedback are scoped to nutrition components, not global workout/calendar panels
  ---
  duration_ms: 0.304599
  type: 'test'
  ...
# Subtest: E13 groups nutritional detail and objectives without changing existing dynamic IDs
ok 25 - E13 groups nutritional detail and objectives without changing existing dynamic IDs
  ---
  duration_ms: 1.428643
  type: 'test'
  ...
# Subtest: E13 loads only after prior nutrition modules and E12 visual layer
ok 26 - E13 loads only after prior nutrition modules and E12 visual layer
  ---
  duration_ms: 0.493894
  type: 'test'
  ...
# Subtest: E13 CSS stays scoped to Alimentación and honors desktop/mobile breakpoints and accessibility
ok 27 - E13 CSS stays scoped to Alimentación and honors desktop/mobile breakpoints and accessibility
  ---
  duration_ms: 0.40483
  type: 'test'
  ...
# Subtest: E13 progressive script dynamically groups action buttons so modules may still append tools
ok 28 - E13 progressive script dynamically groups action buttons so modules may still append tools
  ---
  duration_ms: 0.164698
  type: 'test'
  ...
# E9 integrated reliability checks completed.
# Subtest: el diario E9 guarda y recupera un lote por cuenta y tipo de operación
ok 29 - el diario E9 guarda y recupera un lote por cuenta y tipo de operación
  ---
  duration_ms: 3.434136
  type: 'test'
  ...
# Subtest: el diario rechaza reanudar un lote con ámbito diferente
ok 30 - el diario rechaza reanudar un lote con ámbito diferente
  ---
  duration_ms: 1.021069
  type: 'test'
  ...
# Subtest: el diario no permite sobrescribir una operación pendiente con otra clave
ok 31 - el diario no permite sobrescribir una operación pendiente con otra clave
  ---
  duration_ms: 0.578352
  type: 'test'
  ...
# Subtest: solo se elimina del diario la operación identificada por la misma clave
ok 32 - solo se elimina del diario la operación identificada por la misma clave
  ---
  duration_ms: 0.826305
  type: 'test'
  ...
# Subtest: una instantánea multi-paso ilegible no se sobrescribe
ok 33 - una instantánea multi-paso ilegible no se sobrescribe
  ---
  duration_ms: 2.670114
  type: 'test'
  ...
# Subtest: la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
ok 34 - la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
  ---
  duration_ms: 0.57751
  type: 'test'
  ...
# Subtest: el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
ok 35 - el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
  ---
  duration_ms: 0.216146
  type: 'test'
  ...
# Subtest: la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
ok 36 - la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
  ---
  duration_ms: 1.960675
  type: 'test'
  ...
# Subtest: la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
ok 37 - la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
  ---
  duration_ms: 0.614066
  type: 'test'
  ...
# Subtest: si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
ok 38 - si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
  ---
  duration_ms: 0.346552
  type: 'test'
  ...
# Subtest: repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
ok 39 - repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
  ---
  duration_ms: 0.425722
  type: 'test'
  ...
# Subtest: al reabrir repetir día se recupera el origen y destino del diario local
ok 40 - al reabrir repetir día se recupera el origen y destino del diario local
  ---
  duration_ms: 0.097937
  type: 'test'
  ...
# Subtest: deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
ok 41 - deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
  ---
  duration_ms: 0.228575
  type: 'test'
  ...
# Subtest: los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
ok 42 - los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
  ---
  duration_ms: 0.123436
  type: 'test'
  ...
# Subtest: E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
ok 43 - E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
  ---
  duration_ms: 0.326892
  type: 'test'
  ...
# Subtest: E16 loads strictly after E15 and introduces only its scoped runtime and stylesheet
ok 44 - E16 loads strictly after E15 and introduces only its scoped runtime and stylesheet
  ---
  duration_ms: 1.305507
  type: 'test'
  ...
# Subtest: E16 derives visible summary pills from existing nutritional metadata without persistence calls
ok 45 - E16 derives visible summary pills from existing nutritional metadata without persistence calls
  ---
  duration_ms: 0.25903
  type: 'test'
  ...
# Subtest: E16 keeps the E15 detail disclosure, compact labels and accessible action names
ok 46 - E16 keeps the E15 detail disclosure, compact labels and accessible action names
  ---
  duration_ms: 0.212661
  type: 'test'
  ...
# Subtest: E16 CSS is scoped to Alimentación and supports keyboard, reduced motion, forced colors and touch
ok 47 - E16 CSS is scoped to Alimentación and supports keyboard, reduced motion, forced colors and touch
  ---
  duration_ms: 0.246362
  type: 'test'
  ...
# Subtest: genera una clave UUID estable para identificar el intento de guardado
ok 48 - genera una clave UUID estable para identificar el intento de guardado
  ---
  duration_ms: 2.278814
  type: 'test'
  ...
# Subtest: guarda y recupera el borrador por cuenta y día
ok 49 - guarda y recupera el borrador por cuenta y día
  ---
  duration_ms: 2.502412
  type: 'test'
  ...
# Subtest: no permite sobrescribir un intento pendiente con otra clave
ok 50 - no permite sobrescribir un intento pendiente con otra clave
  ---
  duration_ms: 1.049571
  type: 'test'
  ...
# Subtest: rechaza borrar un intento con una clave diferente
ok 51 - rechaza borrar un intento con una clave diferente
  ---
  duration_ms: 0.792103
  type: 'test'
  ...
# Subtest: borra solo el intento confirmado con la misma clave
ok 52 - borra solo el intento confirmado con la misma clave
  ---
  duration_ms: 0.735168
  type: 'test'
  ...
# Subtest: rechaza un borrador que pertenezca a otra cuenta o día
ok 53 - rechaza un borrador que pertenezca a otra cuenta o día
  ---
  duration_ms: 0.549948
  type: 'test'
  ...
# Subtest: no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
ok 54 - no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
  ---
  duration_ms: 0.691462
  type: 'test'
  ...
# Subtest: el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
ok 55 - el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
  ---
  duration_ms: 0.202114
  type: 'test'
  ...
# Subtest: el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
ok 56 - el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
  ---
  duration_ms: 0.547565
  type: 'test'
  ...
# Subtest: un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
ok 57 - un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
  ---
  duration_ms: 1.534743
  type: 'test'
  ...
# Subtest: no se puede cerrar el diálogo mientras el guardado está en curso
ok 58 - no se puede cerrar el diálogo mientras el guardado está en curso
  ---
  duration_ms: 0.385311
  type: 'test'
  ...
# Subtest: si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
ok 59 - si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
  ---
  duration_ms: 0.157588
  type: 'test'
  ...
# Subtest: el HTML incluye el helper E8 una única vez
ok 60 - el HTML incluye el helper E8 una única vez
  ---
  duration_ms: 0.088854
  type: 'test'
  ...
# Subtest: la migración es aditiva, exige RLS y crea el índice único
ok 61 - la migración es aditiva, exige RLS y crea el índice único
  ---
  duration_ms: 0.223938
  type: 'test'
  ...
# Subtest: el postcheck es de solo lectura y revisa la unicidad y los permisos
ok 62 - el postcheck es de solo lectura y revisa la unicidad y los permisos
  ---
  duration_ms: 0.254163
  type: 'test'
  ...
# Subtest: E17 loads after E16 and adds exactly one scoped runtime and stylesheet
ok 63 - E17 loads after E16 and adds exactly one scoped runtime and stylesheet
  ---
  duration_ms: 1.33991
  type: 'test'
  ...
# Subtest: E17 gives visual feedback only for confirmed saved meals and respects account ownership
ok 64 - E17 gives visual feedback only for confirmed saved meals and respects account ownership
  ---
  duration_ms: 0.361745
  type: 'test'
  ...
# Subtest: E17 adds tactile and state feedback without replacing existing button handlers
ok 65 - E17 adds tactile and state feedback without replacing existing button handlers
  ---
  duration_ms: 0.217208
  type: 'test'
  ...
# Subtest: E17 restores keyboard focus after a confirmed meal deletion when possible
ok 66 - E17 restores keyboard focus after a confirmed meal deletion when possible
  ---
  duration_ms: 0.184669
  type: 'test'
  ...
# Subtest: E17 CSS keeps motion and focus treatment scoped to Nutrition
ok 67 - E17 CSS keeps motion and focus treatment scoped to Nutrition
  ---
  duration_ms: 0.280222
  type: 'test'
  ...
# OK - la migración es transaccional y falla antes de cambiar permisos si falta el esquema/policy
# OK - revoca privilegios existentes, también los heredados por PUBLIC y anon
# OK - el catálogo solo concede lectura a authenticated
# OK - las tablas personales conceden solo CRUD
# OK - no revoca ni modifica los privilegios directos de service_role
# OK - verifica los privilegios efectivos y fuerza rollback si persiste un privilegio excesivo
# OK - no cambia filas ni elimina policies, funciones, tablas o índices
# Privilegios mínimos D2: 7 pruebas estáticas aprobadas.
# Subtest: tests/nutrition-minimum-privileges-d2.test.cjs
ok 9 - tests/nutrition-minimum-privileges-d2.test.cjs
  ---
  duration_ms: 31.61113
  type: 'test'
  ...
# ✓ E6 carga la hoja responsive después de los estilos de Alimentación
# ✓ La nueva hoja se limita a Alimentación y sus diálogos nutricionales
# ✓ Los rótulos nutricionales pueden envolver texto en pantallas estrechas
# ✓ La grilla de días no depende de desplazamiento horizontal en móvil
# ✓ Las pestañas de comida pueden ajustarse sin desbordar texto
# ✓ Los controles interactivos importantes alcanzan al menos 44 px en móvil
# ✓ Los campos de formulario usan 16 px para evitar zoom automático en Safari iOS
# ✓ Los formularios principales usan áreas seguras y altura del viewport dinámico
# ✓ La cabecera del editor permanece disponible al recorrer formularios largos
# ✓ Los diálogos secundarios contemplan pantalla apaisada
# ✓ E6 conserva movimiento reducido y modo de colores forzados
# ✓ El HTML conserva la estructura principal de Alimentación y no añade scripts nuevos
# ✓ Los diálogos de comida y objetivos tienen nombre accesible y modalidad declarada
# ✓ Los campos de objetivos quedan asociados a sus etiquetas
# ✓ La acción de guardar permanece legible sobre un fondo opaco en el formulario móvil
# ✓ Las áreas de toque siguen siendo amplias en dispositivos táctiles tipo tableta
# ✓ El botón Guardar objetivos queda dentro de una barra accesible en móvil
# ✓ El botón flotante global no tapa las tarjetas de Alimentación en móvil
# ✓ Los formularios siguen ofreciendo guardar y cerrar en móviles apaisados
# ✓ La hoja móvil no cambia el layout global ni define reglas fuera de Alimentación
# E6: 20 pruebas aprobadas.
# Subtest: tests/nutrition-mobile-accessibility-e6.test.cjs
ok 10 - tests/nutrition-mobile-accessibility-e6.test.cjs
  ---
  duration_ms: 34.346397
  type: 'test'
  ...
# ✓ Convierte kg a g sin mezclar magnitudes y calcula el faltante parcial
# ✓ El inventario que cubre todo el requerimiento elimina el producto de compras
# ✓ No deduce stock vencido ni artículos archivados
# ✓ Mantiene separados crudo, cocido, marca y dimensiones de unidad
# ✓ No inventa faltantes numéricos cuando la cantidad o la unidad son desconocidas
# ✓ Normaliza nombres y unidades habituales del español sin forzar unidades incompatibles
# ✓ La lista de compras consulta stock antes de guardar y ofrece registrar compras en la despensa
# ✓ El descuento confirmado usa RPC transaccional y la comida planificada queda protegida contra doble uso
# ✓ La migración limita acceso a filas propias y cambios de existencias mediante funciones protegidas
# ✓ El postcheck es estrictamente de solo lectura
# ✓ El HTML carga la despensa dentro de Alimentación y antes de uso interactivo, con CSS aislado y móvil
# Etapa E3: 11 pruebas aprobadas.
# Subtest: tests/nutrition-pantry-stage-e3.test.cjs
ok 11 - tests/nutrition-pantry-stage-e3.test.cjs
  ---
  duration_ms: 31.495716
  type: 'test'
  ...
# E11 premium dashboard checks completed.
# Subtest: E11 loads after the established nutrition styles without duplicate references
ok 71 - E11 loads after the established nutrition styles without duplicate references
  ---
  duration_ms: 0.761608
  type: 'test'
  ...
# Subtest: E11 defines dedicated light and dark design tokens scoped to Nutrition
ok 72 - E11 defines dedicated light and dark design tokens scoped to Nutrition
  ---
  duration_ms: 0.400183
  type: 'test'
  ...
# Subtest: primary action, save status and plan-versus-consumed hierarchy are explicit
ok 73 - primary action, save status and plan-versus-consumed hierarchy are explicit
  ---
  duration_ms: 0.19205
  type: 'test'
  ...
# Subtest: responsive rules keep day, meal, summary and action controls usable
ok 74 - responsive rules keep day, meal, summary and action controls usable
  ---
  duration_ms: 0.229415
  type: 'test'
  ...
# Subtest: shared navigation receives scoped styles only while Nutrition is active
ok 75 - shared navigation receives scoped styles only while Nutrition is active
  ---
  duration_ms: 0.429777
  type: 'test'
  ...
# Subtest: accessibility preferences are preserved
ok 76 - accessibility preferences are preserved
  ---
  duration_ms: 1.33426
  type: 'test'
  ...
# E10 professional finish checks completed.
# Subtest: E10 se carga después de los ajustes E6 y E7
ok 77 - E10 se carga después de los ajustes E6 y E7
  ---
  duration_ms: 1.005004
  type: 'test'
  ...
# Subtest: el sistema visual incluye tema oscuro y tema claro
ok 78 - el sistema visual incluye tema oscuro y tema claro
  ---
  duration_ms: 0.383098
  type: 'test'
  ...
# Subtest: los estados de sincronización diferencian guardado, pendiente, advertencia y error
ok 79 - los estados de sincronización diferencian guardado, pendiente, advertencia y error
  ---
  duration_ms: 0.184859
  type: 'test'
  ...
# Subtest: controles y tarjetas tienen foco visible y estados activos explícitos
ok 80 - controles y tarjetas tienen foco visible y estados activos explícitos
  ---
  duration_ms: 0.175815
  type: 'test'
  ...
# Subtest: la capa visual respeta movimiento reducido y alto contraste
ok 81 - la capa visual respeta movimiento reducido y alto contraste
  ---
  duration_ms: 0.501405
  type: 'test'
  ...
# Subtest: la hoja no redefine estilos globales de secciones ajenas
ok 82 - la hoja no redefine estilos globales de secciones ajenas
  ---
  duration_ms: 0.312401
  type: 'test'
  ...
# ✓ Una cantidad guardada en gramos se reutiliza con el mismo valor
# ✓ Se conserva una unidad ml solo si existe densidad válida
# ✓ Unidad y porción requieren equivalencia positiva a gramos
# ✓ Los nutrientes incompletos impiden el atajo de agregar
# ✓ Un estado de calidad incompleto bloquea el atajo incluso si falta la lista detallada
# ✓ Las cantidades inválidas o desmesuradas se rechazan
# ✓ Los registros antiguos con unidad de última operación ausente no se reinterpretan
# ✓ El HTML declara un estado accesible para confirmar el registro rápido
# ✓ La tarjeta ofrece elegir cantidad y agregar rápidamente con unidad explícita
# ✓ Los accesos conservan procedencia y marcadores de nutrientes faltantes
# ✓ El módulo vuelve a leer el almacén de la cuenta activa al mostrar la app
# ✓ Los botones del atajo cumplen mínimo táctil de 44 px y estados de foco
# E7: 12 pruebas aprobadas.
# Subtest: tests/nutrition-quick-registration-e7.test.cjs
ok 14 - tests/nutrition-quick-registration-e7.test.cjs
  ---
  duration_ms: 27.871825
  type: 'test'
  ...
# ✓ La migración agrega instrucciones, tiempos y vínculo de variante sin eliminar datos previos
# ✓ La base limita minutos, tipo de lista, cantidad de pasos y longitud de cada paso en servidor
# ✓ Una variante no puede apuntar a sí misma ni a una receta de otra cuenta
# ✓ El historial guarda una instantánea de ingredientes, pasos, tiempos y nutrición
# ✓ La tabla de historial tiene RLS y el cliente autenticado recibe solo SELECT directo
# ✓ El registro de preparación es RPC SECURITY DEFINER con comprobación explícita de usuario y receta propia
# ✓ La clave idempotente evita duplicar preparaciones al reintentar una respuesta incierta
# ✓ El postcheck no modifica la base de datos
# ✓ El módulo de persistencia valida los pasos y tiempos antes de guardar la receta
# ✓ El registro de preparación envía una solicitud autenticada al RPC y valida fecha, peso y porciones
# ✓ La interfaz incluye pasos, tiempos, variante separada y registro de tandas
# ✓ El modo de cocina avanza, retrocede y solicita Wake Lock cuando el navegador lo admite
# ✓ El historial presenta los valores de la instantánea y conserva preparaciones tras editar o borrar la receta
# ✓ El modo de cocina y sus controles tienen estilos adaptables, foco visible y movimiento reducido
# ✓ La acción para guardar una receta se enlaza una sola vez
# ✓ El módulo de persistencia se inicializa en un contexto aislado
# ✓ Prueba dinámica: guardar receta conserva pasos, tiempos y vínculo de variante
# ✓ Prueba dinámica: una receta con más de 40 pasos es rechazada antes de escribir
# ✓ Prueba dinámica: se rechaza una fecha inexistente sin llamar a Supabase
# ✓ Prueba dinámica: registrar preparación envía al RPC los datos validados y la clave idempotente
# ✓ Prueba dinámica: el historial filtra por usuario y receta
# Etapa E4A: 21 pruebas aprobadas.
# Subtest: tests/nutrition-recipes-advanced-e4.test.cjs
ok 15 - tests/nutrition-recipes-advanced-e4.test.cjs
  ---
  duration_ms: 33.030839
  type: 'test'
  ...
# Subtest: rechaza un formato ajeno antes de hacer consultas o escrituras
ok 85 - rechaza un formato ajeno antes de hacer consultas o escrituras
  ---
  duration_ms: 3.552775
  type: 'test'
  ...
# Subtest: bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
ok 86 - bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
  ---
  duration_ms: 1.541714
  type: 'test'
  ...
# Subtest: restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
ok 87 - restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
  ---
  duration_ms: 3.439384
  type: 'test'
  ...
# Subtest: valida formato y versión del respaldo cuando Alimentación está seleccionada
ok 88 - valida formato y versión del respaldo cuando Alimentación está seleccionada
  ---
  duration_ms: 1.133258
  type: 'test'
  ...
# Subtest: la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
ok 89 - la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
  ---
  duration_ms: 0.576839
  type: 'test'
  ...
# Subtest: carga el historial importado antes de limpiar las filas históricas originales
ok 90 - carga el historial importado antes de limpiar las filas históricas originales
  ---
  duration_ms: 0.199401
  type: 'test'
  ...
# Subtest: la exportación siempre serializa la cola pendiente como objeto
ok 91 - la exportación siempre serializa la cola pendiente como objeto
  ---
  duration_ms: 0.618162
  type: 'test'
  ...
# Subtest: la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
ok 92 - la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
  ---
  duration_ms: 0.290839
  type: 'test'
  ...
# Subtest: la paginación de IDs que protege el reemplazo usa un orden estable
ok 93 - la paginación de IDs que protege el reemplazo usa un orden estable
  ---
  duration_ms: 0.781127
  type: 'test'
  ...
# Subtest: la edición conserva la sintaxis JavaScript
ok 94 - la edición conserva la sintaxis JavaScript
  ---
  duration_ms: 23.672376
  type: 'test'
  ...
# Subtest: serializa dos guardados de detalle para la misma comida y no duplica filas
ok 95 - serializa dos guardados de detalle para la misma comida y no duplica filas
  ---
  duration_ms: 36.021256
  type: 'test'
  ...
# Subtest: aborta después de un cambio de cuenta y no escribe en la cuenta nueva
ok 96 - aborta después de un cambio de cuenta y no escribe en la cuenta nueva
  ---
  duration_ms: 32.511958
  type: 'test'
  ...
# Subtest: un fallo de inserción no deja una fila nueva parcialmente persistida
ok 97 - un fallo de inserción no deja una fila nueva parcialmente persistida
  ---
  duration_ms: 1.023092
  type: 'test'
  ...
# Subtest: el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
ok 98 - el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
  ---
  duration_ms: 2.96583
  type: 'test'
  ...
# Subtest: la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
ok 99 - la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
  ---
  duration_ms: 0.810712
  type: 'test'
  ...
# Subtest: la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
ok 100 - la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
  ---
  duration_ms: 0.177227
  type: 'test'
  ...
# Subtest: Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
ok 101 - Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
  ---
  duration_ms: 0.78954
  type: 'test'
  ...
# Subtest: editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
ok 102 - editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
  ---
  duration_ms: 0.991734
  type: 'test'
  ...
# Subtest: el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
ok 103 - el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
  ---
  duration_ms: 1.188631
  type: 'test'
  ...
# Subtest: el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
ok 104 - el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
  ---
  duration_ms: 1.571639
  type: 'test'
  ...
# Subtest: editar una receta actualiza su fila y recalcula los valores por 100 g
ok 105 - editar una receta actualiza su fila y recalcula los valores por 100 g
  ---
  duration_ms: 1.137063
  type: 'test'
  ...
# Subtest: la migración prevalidada no modifica filas de usuario
ok 106 - la migración prevalidada no modifica filas de usuario
  ---
  duration_ms: 0.906296
  type: 'test'
  ...
# Subtest: reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
ok 107 - reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
  ---
  duration_ms: 0.318299
  type: 'test'
  ...
# Subtest: solo elimina guards redundantes si son idénticos a su policy canónica
ok 108 - solo elimina guards redundantes si son idénticos a su policy canónica
  ---
  duration_ms: 0.269646
  type: 'test'
  ...
# Subtest: la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
ok 109 - la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
  ---
  duration_ms: 0.259641
  type: 'test'
  ...
# Subtest: el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
ok 110 - el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
  ---
  duration_ms: 0.308525
  type: 'test'
  ...
# Subtest: el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
ok 111 - el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
  ---
  duration_ms: 0.184348
  type: 'test'
  ...
# Subtest: el preflight trata food_catalog como catálogo de solo lectura
ok 112 - el preflight trata food_catalog como catálogo de solo lectura
  ---
  duration_ms: 1.224576
  type: 'test'
  ...
# Etapa B2: 20 pruebas aprobadas.
# OK - 100 g equivale a 100 g
# OK - 100 ml usa densidad explícita y no asume 1 g/ml
# OK - una unidad usa gramos por unidad explícitos
# OK - una porción usa su propio peso por porción explícito
# OK - un peso de unidad no se reutiliza como peso de porción
# OK - un peso de porción no se reutiliza como peso de unidad
# OK - sin densidad no convierte ml
# OK - sin peso por unidad no convierte unidad
# OK - snapshot conserva gramos, densidad y estado
# OK - nombre explicito arroz cocido detecta estado cocido
# OK - receta convierte ingredientes antes de calcular macros
# OK - peso final preparado cambia denominador, no energía total
# OK - receta no inventa conversión ml desconocida
# OK - migración es aditiva e incluye equivalencias separadas y snapshots
# OK - HTML expone unidades y estado sin modificar navegación
# OK - instantánea de gramos prevalece sobre una densidad futura modificada
# OK - la validación del consumo carga primero la fila de la cuenta propietaria
# OK - la etiqueta de porción respeta la unidad de la fuente
# OK - la migración no propaga conversiones actuales a registros históricos
# OK - Open Food Facts no usa energía sin unidad por 100 g como kcal/100 g
# Subtest: tests/nutrition-stage-b2.test.cjs
ok 20 - tests/nutrition-stage-b2.test.cjs
  ---
  duration_ms: 27.41134
  type: 'test'
  ...
# Etapa B3: 13 pruebas aprobadas.
# OK - día copiado recibe nuevo día/dueño y no reutiliza IDs ni claves idempotentes de la comida original
# OK - alimentos copiados generan nuevas filas y quedan desmarcados
# OK - promedios semanales calculan solo días con registros
# OK - un día con registros cuyos nutrientes suman cero se diferencia de uno sin registros
# OK - ignora registros fuera del período y fechas inválidas
# OK - consulta el historial autenticado con paginación por fecha
# OK - copiar día carga primero todos los detalles y luego guarda mediante la clave idempotente del lote
# OK - si falla copiar día conserva el lote y no borra filas a ciegas
# OK - deshacer captura comidas y detalles antes de delegar la eliminación
# OK - deshacer restaura usando los mismos IDs y un insert reconciliable sin borrar para compensar
# OK - la copia individual no permite continuar si no pudo cargar alimentos
# OK - HTML carga solo el nuevo módulo de herramientas de Alimentación
# OK - los controles nuevos son responsivos y tienen foco de diálogo accesible
# Subtest: tests/nutrition-stage-b3.test.cjs
ok 21 - tests/nutrition-stage-b3.test.cjs
  ---
  duration_ms: 26.322189
  type: 'test'
  ...
# Etapa C1: 19 pruebas aprobadas.
# OK - el módulo de accesibilidad se carga después del módulo de rutinas de Alimentación
# OK - selector de días expone un nombre de grupo accesible
# OK - selector de días informa qué botón está seleccionado
# OK - cada día tiene una etiqueta accesible descriptiva
# OK - categorías de comida se etiquetan como grupo y marcan su selección
# OK - asocia etiquetas visibles sin for a su único campo
# OK - diálogo principal está descrito y etiquetado con aria-describedby
# OK - diálogos estáticos de comida y objetivos añaden Escape y trampa de foco
# OK - al cerrar un diálogo se devuelve el foco al elemento que lo abrió
# OK - bloquea desplazamiento de fondo solo mientras el diálogo está abierto
# OK - diálogo avanzado incluye descripción accesible y foco inicial
# OK - diálogos de herramientas incorporan texto descriptivo y trampa de foco
# OK - estados seleccionados se anuncian además del color
# OK - todos los ámbitos interactivos nutricionales tienen foco visible
# OK - controles táctiles de uso frecuente tienen un mínimo de 44px
# OK - tema claro define colores legibles sin depender solo de opacidad
# OK - respeta movimiento reducido y colores forzados
# OK - reinicio del manejador de deshacer agrupa mutaciones en requestAnimationFrame
# OK - el módulo de accesibilidad solo enlaza contenedores de Alimentación
# Subtest: tests/nutrition-stage-c1.test.cjs
ok 22 - tests/nutrition-stage-c1.test.cjs
  ---
  duration_ms: 27.420234
  type: 'test'
  ...
# Etapa C2: 20 pruebas aprobadas.
# OK - C2 carga después de sincronización y accesibilidad de Alimentación
# OK - detecta mensajes claros de error como error
# OK - detecta estados pendientes y búsquedas en curso
# OK - detecta confirmaciones positivas sin confundirlas con error
# OK - texto vacío, validación o ausencia de resultados no se convierten en pendiente
# OK - los mensajes de sincronización no anuncian éxito desde el botón de reintento
# OK - el reintento intenta sincronizar preferencias y consumo pendiente
# OK - el reintento controla el usuario activo antes de proceder y al volver
# OK - un cambio de cuenta invalida estados visuales de la cuenta anterior
# OK - no se muestra la acción de reintento sin conexión o con estado guardado
# OK - los módulos de sincronización ya validan el propietario al informar el estado
# OK - la búsqueda del catálogo descarta respuestas antiguas
# OK - el autocompletado administra identificadores de solicitud
# OK - los estados dinámicos usan roles y atributos de anuncio accesibles
# OK - evita crear un segundo live region dentro del estado de sincronización existente
# OK - la interfaz limita los estados nuevos a mensajes de Alimentación
# OK - el botón de reintento tiene etiqueta accesible y estado de operación
# OK - el estilo del botón ofrece foco visible y adaptación móvil
# OK - estados visuales distinguen error, pendiente y éxito con bordes
# OK - no se añadió una migración SQL nueva en C2
# Subtest: tests/nutrition-stage-c2.test.cjs
ok 23 - tests/nutrition-stage-c2.test.cjs
  ---
  duration_ms: 25.632239
  type: 'test'
  ...
# ✓ La búsqueda inteligente prioriza la coincidencia exacta sobre la aproximada
# ✓ El buscador tolera un error pequeño de escritura sin perder el resultado
# ✓ La deduplicación conserva la copia con datos nutricionales más completos
# ✓ La normalización detecta nutrientes desconocidos sin confundirlos con cero
# ✓ No considera conocido un dato energético por porción sin unidad por 100 g
# ✓ Normaliza un EAN copiado con espacios y guiones
# ✓ Admite las longitudes estándar EAN-8, UPC-A, EAN-13 y GTIN-14
# ✓ Valida dígitos de control habituales
# ✓ Rechaza entradas con longitud inválida o letras incrustadas
# ✓ La lista de nutrientes incompletos es conservadora
# ✓ El catálogo conserva la lista de nutrientes desconocidos del producto externo
# ✓ No permite guardar ni agregar al registro productos externos con nutrientes principales desconocidos
# ✓ El HTML carga el lector después del catálogo y su adaptador
# ✓ El lector mantiene un ingreso manual aunque el navegador no soporte cámara
# D6: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d6-search-barcode.test.cjs
ok 24 - tests/nutrition-stage-d6-search-barcode.test.cjs
  ---
  duration_ms: 29.015318
  type: 'test'
  ...
# ✓ CSV neutraliza celdas que podrían ejecutar fórmulas en hojas de cálculo
# ✓ Estado desconocido se informa como registro previo no verificado
# ✓ El informe cuenta cada estado sin reinterpretar el valor nutricional cero
# ✓ La exportación de historial lleva procedencia y datos faltantes desde la instantánea
# ✓ La exportación de alimentos contiene procedencia, estado de calidad y nutrientes
# ✓ Los informes paginan datos y filtran cada consulta por el usuario activo
# ✓ La verificación de etiqueta exige ausencia de campos marcados como faltantes
# ✓ La instantánea del alimento guarda procedencia, URL, calidad, faltantes y fecha de verificación
# ✓ La lectura de catálogos carga las nuevas columnas de trazabilidad
# ✓ La verificación no actualiza alimentos de otra cuenta
# ✓ Open Food Facts conserva fuente, URL y estado de completitud sin marcarlo como verificado por usuario
# ✓ La migración D7 es aditiva y registra procedencia sin borrar datos
# ✓ La migración valida URLs y estados de calidad conocidos
# ✓ El HTML enlaza el informe después del catálogo y del escáner existente
# D7: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d7-quality-report.test.cjs
ok 25 - tests/nutrition-stage-d7-quality-report.test.cjs
  ---
  duration_ms: 27.769039
  type: 'test'
  ...
# ✓ El período por defecto usa el día local del navegador y cubre 30 días
# ✓ Valida fechas reales, orden y límite de período
# ✓ El resumen diferencia día sin registros de día con nutrientes registrados en cero
# ✓ Un nutriente sin dato permanece vacío y no se suma como cero
# ✓ Múltiples comidas se agregan por día sin mezclar fechas
# ✓ La descripción del período contabiliza por separado los días vacíos
# ✓ La exportación incluye todos los días solicitados y el estado de cada uno
# ✓ La consulta de historial se filtra por usuario y por rango en el servidor
# ✓ Un período inválido bloquea las exportaciones para no descargar resultados antiguos con fechas nuevas
# ✓ Cambiar el rango sin aplicarlo desactiva la exportación del historial anterior
# ✓ Al actualizar o fallar un filtro no deja visible el resumen anterior como si fuera actual
# ✓ La interfaz tiene filtros de fecha y tres exportaciones separadas
# ✓ Las celdas CSV siguen neutralizando fórmulas
# D8: 13 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d8-period-report.test.cjs
ok 26 - tests/nutrition-stage-d8-period-report.test.cjs
  ---
  duration_ms: 28.163604
  type: 'test'
  ...
# ✓ Calcula el período anterior de igual duración, contiguo y sin solapamiento
# ✓ La comparación calcula diferencias solo cuando ambos períodos tienen totales completos
# ✓ La falta de un nutriente en un día impide mostrar una suma completa, pero preserva el subtotal conocido y su denominador
# ✓ Un período sin registros no se confunde con un total registrado de cero
# ✓ El filtro de categoría reconoce claves antiguas y nombres en español
# ✓ Auditoría marca valores negativos, origen ausente y posible discrepancia energética sin corregir el alimento
# ✓ Auditoría diferencia campos no declarados, estados contradictorios y datos incompletos
# ✓ Un alimento completo y coherente no genera alertas con las reglas orientativas
# ✓ Un alimento con macros superiores a 100 g/100 g recibe una advertencia, no se elimina
# ✓ La exportación de auditoría contiene una fila por hallazgo y un resumen cuando no hay alertas
# ✓ El informe puede cargar el período comparativo sin volver a descargar el catálogo de alimentos
# ✓ La interfaz limita filtros y exportaciones al informe cargado, y añade auditoría CSV
# E4B: 12 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e4b-quality-comparison.test.cjs
ok 27 - tests/nutrition-stage-e4b-quality-comparison.test.cjs
  ---
  duration_ms: 30.21126
  type: 'test'
  ...
# ✓ La exportación del plan fechado crea una fila resumen y filas estructuradas por ingrediente
# ✓ La exportación CSV conserva acentos y separadores y neutraliza fórmulas
# ✓ La exportación de planificación verifica la cuenta activa y se bloquea mientras se carga
# ✓ La despensa ofrece exportación del inventario, faltantes, uso planificado y movimientos
# ✓ La exportación del plan dentro de la despensa mantiene las 22 columnas alineadas
# ✓ El CSV de despensa incluye BOM, separa columnas y neutraliza fórmulas
# ✓ El estado sin conexión aclara qué datos no se ponen automáticamente en cola
# ✓ Las herramientas de exportación siguen cargadas en Alimentación sin añadir scripts globales
# ✓ Las descargas CSV esperan antes de revocar la URL temporal
# E5: 9 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e5-final-polish.test.cjs
ok 28 - tests/nutrition-stage-e5-final-polish.test.cjs
  ---
  duration_ms: 31.247772
  type: 'test'
  ...
# OK - no borra una entrada más reciente que se escribió mientras el request estaba en vuelo
# OK - elimina de la cola solo la entrada exacta confirmada por Supabase
# OK - si cambia la cuenta durante una solicitud conserva la cola de la cuenta original
# OK - si Supabase confirma el consumo pero no el historial mantiene el reintento
# OK - dos flush simultáneos del mismo usuario no envían la misma entrada dos veces
# OK - si se agrega otra entrada durante el flush se programa una pasada adicional
# OK - las operaciones directas y el flush comparten el bloqueo por alimento
# OK - el módulo no escribe una instantánea obsoleta de toda la cola tras un await
# OK - la auditoría de producción es de solo lectura y cubre RLS, grants y restricciones
# Sincronización D1: 9 pruebas aprobadas.
# Subtest: tests/nutrition-sync-hardening-d1.test.cjs
ok 29 - tests/nutrition-sync-hardening-d1.test.cjs
  ---
  duration_ms: 28.342428
  type: 'test'
  ...
# Subtest: E15 loads its scoped visual layer after E14 and keeps the original nutrition handlers
ok 123 - E15 loads its scoped visual layer after E14 and keeps the original nutrition handlers
  ---
  duration_ms: 1.321111
  type: 'test'
  ...
# Subtest: E15 groups existing actions without replacing their IDs or creating fake database actions
ok 124 - E15 groups existing actions without replacing their IDs or creating fake database actions
  ---
  duration_ms: 0.337359
  type: 'test'
  ...
# Subtest: E15 meal-card presentation preserves the existing consumption host insertion point
ok 125 - E15 meal-card presentation preserves the existing consumption host insertion point
  ---
  duration_ms: 0.300643
  type: 'test'
  ...
# Subtest: E15 styles are scoped to Alimentación and retain touch, keyboard and reduced-motion support
ok 126 - E15 styles are scoped to Alimentación and retain touch, keyboard and reduced-motion support
  ---
  duration_ms: 1.093889
  type: 'test'
  ...
# D3 trigger-function lockdown: 11 checks passed
# Subtest: tests/nutrition-trigger-function-lockdown-d3.test.cjs
ok 31 - tests/nutrition-trigger-function-lockdown-d3.test.cjs
  ---
  duration_ms: 22.968154
  type: 'test'
  ...
# Subtest: E18 loads after E17 and adds its own presentation assets exactly once
ok 128 - E18 loads after E17 and adds its own presentation assets exactly once
  ---
  duration_ms: 1.137484
  type: 'test'
  ...
# Subtest: E18 stores only view preferences under a per-account local key and validates values
ok 129 - E18 stores only view preferences under a per-account local key and validates values
  ---
  duration_ms: 0.453944
  type: 'test'
  ...
# Subtest: E18 applies detail display mode to day summary and meal details without changing nutrient data
ok 130 - E18 applies detail display mode to day summary and meal details without changing nutrient data
  ---
  duration_ms: 0.322827
  type: 'test'
  ...
# Subtest: E18 dialog supports Escape, a focus trap, save/cancel/reset and accessible labels
ok 131 - E18 dialog supports Escape, a focus trap, save/cancel/reset and accessible labels
  ---
  duration_ms: 1.022982
  type: 'test'
  ...
# Subtest: E18 last-tool shortcut is opt-in, excludes its own settings button, and is account scoped
ok 132 - E18 last-tool shortcut is opt-in, excludes its own settings button, and is account scoped
  ---
  duration_ms: 0.258719
  type: 'test'
  ...
# Subtest: E18 style remains scoped to Alimentación and supports keyboard, touch, light/dark, reduced motion and forced colors
ok 133 - E18 style remains scoped to Alimentación and supports keyboard, touch, light/dark, reduced motion and forced colors
  ---
  duration_ms: 0.281804
  type: 'test'
  ...
# Subtest: E19 stylesheet loads once after E18 and does not add a runtime dependency
ok 134 - E19 stylesheet loads once after E18 and does not add a runtime dependency
  ---
  duration_ms: 1.130013
  type: 'test'
  ...
# Subtest: E19 tokens are defined for panel and standalone nutrition dialogs in both themes
ok 135 - E19 tokens are defined for panel and standalone nutrition dialogs in both themes
  ---
  duration_ms: 0.284889
  type: 'test'
  ...
# Subtest: E19 unifies form fields and visible focus without styling unrelated sections
ok 136 - E19 unifies form fields and visible focus without styling unrelated sections
  ---
  duration_ms: 0.390037
  type: 'test'
  ...
# Subtest: E19 has consistent disabled states, reduced-motion and forced-colors fallbacks
ok 137 - E19 has consistent disabled states, reduced-motion and forced-colors fallbacks
  ---
  duration_ms: 1.019126
  type: 'test'
  ...
# Subtest: E19 table styles are limited to nutrition reports and routine statistics
ok 138 - E19 table styles are limited to nutrition reports and routine statistics
  ---
  duration_ms: 0.307704
  type: 'test'
  ...
# Subtest: E19 is a presentation-only layer and retains all E18/runtime entry points
ok 139 - E19 is a presentation-only layer and retains all E18/runtime entry points
  ---
  duration_ms: 0.847137
  type: 'test'
  ...
# ✓ Escala ingredientes y nutrientes al planificar menos porciones que el rendimiento guardado
# ✓ Conserva marca, preparación, categoría y metadatos en una instantánea independiente
# ✓ No mezcla unidades diferentes ni normaliza crudo y cocido como si fueran iguales
# ✓ Rechaza cantidades de porciones nulas, negativas, no numéricas o superiores al límite
# ✓ Rechaza recetas sin rendimiento o sin ingredientes detallados
# ✓ Rechaza ingredientes sin cantidad positiva o sin unidad en lugar de inventar una cantidad
# ✓ La interfaz usa las recetas autenticadas y guarda origen más instantánea para la compra
# ✓ El origen de compras lee solo la semana y la cuenta activas y conserva la instantánea de cada comida
# ✓ La fuente de compras rechaza semanas que no comienzan en lunes y un cambio de cuenta durante la lectura
# ✓ La generación agrupa solo ingredientes compatibles y no suma unidades ni preparaciones distintas
# ✓ Detecta cambios de cantidades en productos ya comprados sin marcar como conflicto los productos manuales
# ✓ El editor usa estilos locales, la tabla mantiene snapshots con RLS y el HTML carga módulos en orden
# E2: 12 pruebas aprobadas.
# Subtest: tests/nutrition-week-plan-recipes-e2.test.cjs
ok 34 - tests/nutrition-week-plan-recipes-e2.test.cjs
  ---
  duration_ms: 39.01006
  type: 'test'
  ...
# ✓ Agrupa alimentos iguales y suma cantidad con precisión de tres decimales
# ✓ Normaliza alias de unidades inequívocos antes de sumar cantidades
# ✓ No mezcla unidades diferentes ni estados de preparación diferentes
# ✓ No combina cantidad desconocida con una cantidad conocida del mismo ingrediente
# ✓ Distingue un cero real de una cantidad desconocida
# ✓ No incluye una fila auxiliar de unidad plan como ingrediente comprable
# ✓ Conserva un ingrediente de cantidad cero como cantidad no inventada
# ✓ La clave generada normaliza tildes y separa marca/unidad/preparación
# ✓ Normaliza semana a lunes y resuelve cambio de semana sin zona horaria local
# ✓ Escapa celdas CSV y neutraliza posibles fórmulas de hoja de cálculo
# ✓ La migración utiliza RLS, un ámbito por cuenta y privilegios CRUD mínimos
# ✓ El postcheck no intenta consultar el pseudo-rol PUBLIC como si fuera un rol nombrado
# D4: 10 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d4.test.cjs
ok 35 - tests/nutrition-week-planner-d4.test.cjs
  ---
  duration_ms: 33.816513
  type: 'test'
  ...
# ✓ Rechaza fecha ISO imposible
# ✓ Normaliza domingo a lunes de la misma semana
# ✓ Mantiene lunes si ya empieza semana
# ✓ Suma días sin depender de zona horaria
# ✓ Filtra ingredientes sin nombre y normaliza snapshots
# ✓ Construye snapshot de receta plantilla sin compartir referencias mutables
# ✓ Las claves de plantilla son estables para que un reintento no duplique una comida
# ✓ Las claves separan el día/categoría para no sobrescribir otra franja planificada
# ✓ Los ingredientes se guardan como instantánea y no se mutan al editar después
# ✓ La policy no permite vincular una plantilla de otra cuenta
# ✓ La migración crea tabla aislada, RLS y privilegios mínimos
# ✓ El postcheck es de solo lectura
# ✓ El HTML carga el editor y su CSS después de las herramientas anteriores
# ✓ El guardado de una comida planificada usa una clave idempotente y solo informa confirmación del servidor
# ✓ Generación de compras está vinculada a la semana planificada fechada
# D5: 15 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d5.test.cjs
ok 36 - tests/nutrition-week-planner-d5.test.cjs
  ---
  duration_ms: 27.131163
  type: 'test'
  ...
1..142
# tests 142
# suites 0
# pass 142
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1490.187562
```

---

## tests/artifacts/e25/node-test-output.log

```text
TAP version 13
# Subtest: E20 loads after the E19 visual layer and reuses the existing autocomplete runtime
ok 1 - E20 loads after the E19 visual layer and reuses the existing autocomplete runtime
  ---
  duration_ms: 1.311106
  type: 'test'
  ...
# Subtest: Both nutrition autocomplete inputs expose the combobox contract and point to the real listbox
ok 2 - Both nutrition autocomplete inputs expose the combobox contract and point to the real listbox
  ---
  duration_ms: 0.350989
  type: 'test'
  ...
# Subtest: Suggestions expose option semantics and selection state, not only a visual class
ok 3 - Suggestions expose option semantics and selection state, not only a visual class
  ---
  duration_ms: 0.945845
  type: 'test'
  ...
# Subtest: Arrow navigation updates the accessible active option in the food catalog
ok 4 - Arrow navigation updates the accessible active option in the food catalog
  ---
  duration_ms: 0.382466
  type: 'test'
  ...
# Subtest: Arrow navigation updates the accessible active option for the meal-title search
ok 5 - Arrow navigation updates the accessible active option for the meal-title search
  ---
  duration_ms: 0.35883
  type: 'test'
  ...
# Subtest: Loading and empty states are polite live regions separate from selectable options
ok 6 - Loading and empty states are polite live regions separate from selectable options
  ---
  duration_ms: 0.275435
  type: 'test'
  ...
# Subtest: Escape and successful selection collapse the popup and clear the active descendant
ok 7 - Escape and successful selection collapse the popup and clear the active descendant
  ---
  duration_ms: 1.203002
  type: 'test'
  ...
# Subtest: E20 styling is limited to nutrition autocomplete and supports high contrast/reduced motion
ok 8 - E20 styling is limited to nutrition autocomplete and supports high contrast/reduced motion
  ---
  duration_ms: 0.439993
  type: 'test'
  ...
# Subtest: E20 retains existing search providers and does not introduce new storage/network writes
ok 9 - E20 retains existing search providers and does not introduce new storage/network writes
  ---
  duration_ms: 0.547996
  type: 'test'
  ...
# Subtest: E21 autocomplete reads nutrition quality and provenance fields for both food sources
ok 10 - E21 autocomplete reads nutrition quality and provenance fields for both food sources
  ---
  duration_ms: 1.018675
  type: 'test'
  ...
# Subtest: A genuinely absent required nutrient is distinguished from a real numeric zero
ok 11 - A genuinely absent required nutrient is distinguished from a real numeric zero
  ---
  duration_ms: 1.169913
  type: 'test'
  ...
# Subtest: The local-search adapter preserves explicit zero and derives a missing-field warning from NULL
ok 12 - The local-search adapter preserves explicit zero and derives a missing-field warning from NULL
  ---
  duration_ms: 3.05248
  type: 'test'
  ...
# Subtest: Incomplete results show a warning instead of presenting missing values as zero macros
ok 13 - Incomplete results show a warning instead of presenting missing values as zero macros
  ---
  duration_ms: 0.75034
  type: 'test'
  ...
# Subtest: Choosing a meal-title suggestion cannot select or add a catalog ingredient
ok 14 - Choosing a meal-title suggestion cannot select or add a catalog ingredient
  ---
  duration_ms: 0.263357
  type: 'test'
  ...
# Subtest: Asynchronous local/online refresh preserves an active suggestion by variant identity
ok 15 - Asynchronous local/online refresh preserves an active suggestion by variant identity
  ---
  duration_ms: 0.242987
  type: 'test'
  ...
# Subtest: Deduplication keys distinguish preparation states and measurement variants
ok 16 - Deduplication keys distinguish preparation states and measurement variants
  ---
  duration_ms: 0.271479
  type: 'test'
  ...
# Subtest: E21 visual cues are scoped to the autocomplete and preserve accessibility fallbacks
ok 17 - E21 visual cues are scoped to the autocomplete and preserve accessibility fallbacks
  ---
  duration_ms: 0.505792
  type: 'test'
  ...
# Subtest: E12 search is accent-insensitive, case-insensitive and trims whitespace
ok 18 - E12 search is accent-insensitive, case-insensitive and trims whitespace
  ---
  duration_ms: 2.19003
  type: 'test'
  ...
# Subtest: E12 history filter normalizes Spanish and English meal categories
ok 19 - E12 history filter normalizes Spanish and English meal categories
  ---
  duration_ms: 0.371129
  type: 'test'
  ...
# Subtest: E12 history search finds brand, meal title, date, and snapshot fields
ok 20 - E12 history search finds brand, meal title, date, and snapshot fields
  ---
  duration_ms: 0.260092
  type: 'test'
  ...
# Subtest: E12 recipe search includes notes, ingredients and procedure and supports structure filters
ok 21 - E12 recipe search includes notes, ingredients and procedure and supports structure filters
  ---
  duration_ms: 0.515587
  type: 'test'
  ...
# Subtest: E12 personal food search filters by name, brand, ingredients and preparation
ok 22 - E12 personal food search filters by name, brand, ingredients and preparation
  ---
  duration_ms: 1.27454
  type: 'test'
  ...
# Subtest: E12 controls are added once and styled after E11 without touching global section styles
ok 23 - E12 controls are added once and styled after E11 without touching global section styles
  ---
  duration_ms: 1.21439
  type: 'test'
  ...
# Subtest: E12 filter helpers handle a large cached list without mutating source records
ok 24 - E12 filter helpers handle a large cached list without mutating source records
  ---
  duration_ms: 6.354494
  type: 'test'
  ...
# Subtest: E23 shares one missing-nutrient interpretation across the nutrition modules
ok 25 - E23 shares one missing-nutrient interpretation across the nutrition modules
  ---
  duration_ms: 4.409254
  type: 'test'
  ...
# Subtest: E23 builder does not show a missing nutrient as zero and marks only affected totals unknown
ok 26 - E23 builder does not show a missing nutrient as zero and marks only affected totals unknown
  ---
  duration_ms: 1.874525
  type: 'test'
  ...
# Subtest: E23 builder marks all totals unknown when a food quantity cannot be converted
ok 27 - E23 builder marks all totals unknown when a food quantity cannot be converted
  ---
  duration_ms: 1.969147
  type: 'test'
  ...
# Subtest: E23 daily summary keeps planned and consumed incompleteness separate
ok 28 - E23 daily summary keeps planned and consumed incompleteness separate
  ---
  duration_ms: 2.003629
  type: 'test'
  ...
# Subtest: E23 daily goals and summaries expose incomplete-data state without claiming zero progress
ok 29 - E23 daily goals and summaries expose incomplete-data state without claiming zero progress
  ---
  duration_ms: 0.686164
  type: 'test'
  ...
# Subtest: E23 save payload preserves a confirmed numerical zero and keeps empty fields null
ok 30 - E23 save payload preserves a confirmed numerical zero and keeps empty fields null
  ---
  duration_ms: 0.580755
  type: 'test'
  ...
# Subtest: E23 presentation is scoped to Alimentación and preserves accessibility modes
ok 31 - E23 presentation is scoped to Alimentación and preserves accessibility modes
  ---
  duration_ms: 0.714607
  type: 'test'
  ...
# Subtest: E22 dashboard polish loads once after E21 without adding runtime dependencies
ok 32 - E22 dashboard polish loads once after E21 without adding runtime dependencies
  ---
  duration_ms: 1.362152
  type: 'test'
  ...
# Subtest: E22 makes routine sync metadata compact but keeps errors and warnings prominent
ok 33 - E22 makes routine sync metadata compact but keeps errors and warnings prominent
  ---
  duration_ms: 0.420484
  type: 'test'
  ...
# Subtest: E22 has responsive day selection and mobile summary rules
ok 34 - E22 has responsive day selection and mobile summary rules
  ---
  duration_ms: 0.246662
  type: 'test'
  ...
# Subtest: E22 improves first-use guidance, meal cards and editor step hierarchy without changing core IDs
ok 35 - E22 improves first-use guidance, meal cards and editor step hierarchy without changing core IDs
  ---
  duration_ms: 0.574305
  type: 'test'
  ...
# Subtest: E22 stays scoped and includes reduced-motion and forced-color fallbacks
ok 36 - E22 stays scoped and includes reduced-motion and forced-color fallbacks
  ---
  duration_ms: 0.421165
  type: 'test'
  ...
# Subtest: E14 loads after the current nutrition interface and E13
ok 37 - E14 loads after the current nutrition interface and E13
  ---
  duration_ms: 1.223193
  type: 'test'
  ...
# Subtest: E14 classifies loading, success, empty, warning and failures without treating failures as empty data
ok 38 - E14 classifies loading, success, empty, warning and failures without treating failures as empty data
  ---
  duration_ms: 0.350649
  type: 'test'
  ...
# Subtest: main meal loader publishes explicit error state, cache fallback and success state
ok 39 - main meal loader publishes explicit error state, cache fallback and success state
  ---
  duration_ms: 0.547254
  type: 'test'
  ...
# Subtest: E14 error notice explains when cached data is stale and avoids a false empty state
ok 40 - E14 error notice explains when cached data is stale and avoids a false empty state
  ---
  duration_ms: 1.177254
  type: 'test'
  ...
# Subtest: E14 only offers safe retries for operations with an existing refresh path
ok 41 - E14 only offers safe retries for operations with an existing refresh path
  ---
  duration_ms: 0.286903
  type: 'test'
  ...
# Subtest: E14 keeps its status observer scoped to nutrition panels and nutrition dialogs
ok 42 - E14 keeps its status observer scoped to nutrition panels and nutrition dialogs
  ---
  duration_ms: 0.208204
  type: 'test'
  ...
# Subtest: E14 CSS supports touch-sized retry controls and accessible reduced-motion/forced-colors modes
ok 43 - E14 CSS supports touch-sized retry controls and accessible reduced-motion/forced-colors modes
  ---
  duration_ms: 0.276997
  type: 'test'
  ...
# Subtest: E14 CSS states and feedback are scoped to nutrition components, not global workout/calendar panels
ok 44 - E14 CSS states and feedback are scoped to nutrition components, not global workout/calendar panels
  ---
  duration_ms: 0.349056
  type: 'test'
  ...
# Subtest: E13 groups nutritional detail and objectives without changing existing dynamic IDs
ok 45 - E13 groups nutritional detail and objectives without changing existing dynamic IDs
  ---
  duration_ms: 1.371316
  type: 'test'
  ...
# Subtest: E13 loads only after prior nutrition modules and E12 visual layer
ok 46 - E13 loads only after prior nutrition modules and E12 visual layer
  ---
  duration_ms: 0.519803
  type: 'test'
  ...
# Subtest: E13 CSS stays scoped to Alimentación and honors desktop/mobile breakpoints and accessibility
ok 47 - E13 CSS stays scoped to Alimentación and honors desktop/mobile breakpoints and accessibility
  ---
  duration_ms: 0.454004
  type: 'test'
  ...
# Subtest: E13 progressive script dynamically groups action buttons so modules may still append tools
ok 48 - E13 progressive script dynamically groups action buttons so modules may still append tools
  ---
  duration_ms: 0.233972
  type: 'test'
  ...
# E9 integrated reliability checks completed.
# Subtest: el diario E9 guarda y recupera un lote por cuenta y tipo de operación
ok 49 - el diario E9 guarda y recupera un lote por cuenta y tipo de operación
  ---
  duration_ms: 3.157076
  type: 'test'
  ...
# Subtest: el diario rechaza reanudar un lote con ámbito diferente
ok 50 - el diario rechaza reanudar un lote con ámbito diferente
  ---
  duration_ms: 1.650397
  type: 'test'
  ...
# Subtest: el diario no permite sobrescribir una operación pendiente con otra clave
ok 51 - el diario no permite sobrescribir una operación pendiente con otra clave
  ---
  duration_ms: 0.671141
  type: 'test'
  ...
# Subtest: solo se elimina del diario la operación identificada por la misma clave
ok 52 - solo se elimina del diario la operación identificada por la misma clave
  ---
  duration_ms: 0.731683
  type: 'test'
  ...
# Subtest: una instantánea multi-paso ilegible no se sobrescribe
ok 53 - una instantánea multi-paso ilegible no se sobrescribe
  ---
  duration_ms: 0.620735
  type: 'test'
  ...
# Subtest: la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
ok 54 - la persistencia de alimentos detallados exige cuenta activa, comida y lista válida
  ---
  duration_ms: 0.228525
  type: 'test'
  ...
# Subtest: el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
ok 55 - el guardado inicial pasa explícitamente la cuenta capturada al módulo de detalles
  ---
  duration_ms: 0.088654
  type: 'test'
  ...
# Subtest: la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
ok 56 - la persistencia real rechaza una cuenta ausente o cambiada antes de consultar Supabase
  ---
  duration_ms: 1.579901
  type: 'test'
  ...
# Subtest: la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
ok 57 - la copia individual guarda un diario antes de escribir y utiliza upsert idempotente
  ---
  duration_ms: 0.367814
  type: 'test'
  ...
# Subtest: si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
ok 58 - si falla refrescar la vista después de duplicar, no informa falsamente que falló el guardado confirmado
  ---
  duration_ms: 0.3788
  type: 'test'
  ...
# Subtest: repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
ok 59 - repetir un día guarda el lote antes de escribir y no borra copias ante una respuesta incierta
  ---
  duration_ms: 0.176005
  type: 'test'
  ...
# Subtest: al reabrir repetir día se recupera el origen y destino del diario local
ok 60 - al reabrir repetir día se recupera el origen y destino del diario local
  ---
  duration_ms: 0.087251
  type: 'test'
  ...
# Subtest: deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
ok 61 - deshacer eliminación usa IDs estables y verifica registros existentes antes de insertar los faltantes
  ---
  duration_ms: 0.113391
  type: 'test'
  ...
# Subtest: los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
ok 62 - los módulos E9 siguen cargados en Alimentación sin cargar un segundo helper E8
  ---
  duration_ms: 0.10599
  type: 'test'
  ...
# Subtest: E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
ok 63 - E9 no introduce otra migración SQL ni modifica el esquema de la restauración E8
  ---
  duration_ms: 0.26564
  type: 'test'
  ...
# Subtest: E16 loads strictly after E15 and introduces only its scoped runtime and stylesheet
ok 64 - E16 loads strictly after E15 and introduces only its scoped runtime and stylesheet
  ---
  duration_ms: 1.253749
  type: 'test'
  ...
# Subtest: E16 derives visible summary pills from existing nutritional metadata without persistence calls
ok 65 - E16 derives visible summary pills from existing nutritional metadata without persistence calls
  ---
  duration_ms: 0.303057
  type: 'test'
  ...
# Subtest: E16 keeps the E15 detail disclosure, compact labels and accessible action names
ok 66 - E16 keeps the E15 detail disclosure, compact labels and accessible action names
  ---
  duration_ms: 0.284358
  type: 'test'
  ...
# Subtest: E16 CSS is scoped to Alimentación and supports keyboard, reduced motion, forced colors and touch
ok 67 - E16 CSS is scoped to Alimentación and supports keyboard, reduced motion, forced colors and touch
  ---
  duration_ms: 0.269837
  type: 'test'
  ...
# Subtest: genera una clave UUID estable para identificar el intento de guardado
ok 68 - genera una clave UUID estable para identificar el intento de guardado
  ---
  duration_ms: 2.0374
  type: 'test'
  ...
# Subtest: guarda y recupera el borrador por cuenta y día
ok 69 - guarda y recupera el borrador por cuenta y día
  ---
  duration_ms: 2.371684
  type: 'test'
  ...
# Subtest: no permite sobrescribir un intento pendiente con otra clave
ok 70 - no permite sobrescribir un intento pendiente con otra clave
  ---
  duration_ms: 0.889841
  type: 'test'
  ...
# Subtest: rechaza borrar un intento con una clave diferente
ok 71 - rechaza borrar un intento con una clave diferente
  ---
  duration_ms: 0.653384
  type: 'test'
  ...
# Subtest: borra solo el intento confirmado con la misma clave
ok 72 - borra solo el intento confirmado con la misma clave
  ---
  duration_ms: 0.682719
  type: 'test'
  ...
# Subtest: rechaza un borrador que pertenezca a otra cuenta o día
ok 73 - rechaza un borrador que pertenezca a otra cuenta o día
  ---
  duration_ms: 0.561786
  type: 'test'
  ...
# Subtest: no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
ok 74 - no interpreta un JSON ilegible ni lo sobrescribe silenciosamente
  ---
  duration_ms: 0.669168
  type: 'test'
  ...
# Subtest: el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
ok 75 - el guardado nuevo usa el helper idempotente y no vuelve a INSERT desde la interfaz
  ---
  duration_ms: 0.199381
  type: 'test'
  ...
# Subtest: el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
ok 76 - el borrador se conserva antes de llamar a Supabase y se elimina solo al cerrar el flujo exitoso
  ---
  duration_ms: 0.342986
  type: 'test'
  ...
# Subtest: un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
ok 77 - un resultado de red incierto se reintenta con la misma clave y conserva una sola fila
  ---
  duration_ms: 1.334421
  type: 'test'
  ...
# Subtest: no se puede cerrar el diálogo mientras el guardado está en curso
ok 78 - no se puede cerrar el diálogo mientras el guardado está en curso
  ---
  duration_ms: 0.230507
  type: 'test'
  ...
# Subtest: si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
ok 79 - si el módulo de detalle no está cargado, no declara completa una comida parcialmente guardada
  ---
  duration_ms: 0.154944
  type: 'test'
  ...
# Subtest: el HTML incluye el helper E8 una única vez
ok 80 - el HTML incluye el helper E8 una única vez
  ---
  duration_ms: 0.125779
  type: 'test'
  ...
# Subtest: la migración es aditiva, exige RLS y crea el índice único
ok 81 - la migración es aditiva, exige RLS y crea el índice único
  ---
  duration_ms: 0.179701
  type: 'test'
  ...
# Subtest: el postcheck es de solo lectura y revisa la unicidad y los permisos
ok 82 - el postcheck es de solo lectura y revisa la unicidad y los permisos
  ---
  duration_ms: 0.260553
  type: 'test'
  ...
# Subtest: E17 loads after E16 and adds exactly one scoped runtime and stylesheet
ok 83 - E17 loads after E16 and adds exactly one scoped runtime and stylesheet
  ---
  duration_ms: 1.257464
  type: 'test'
  ...
# Subtest: E17 gives visual feedback only for confirmed saved meals and respects account ownership
ok 84 - E17 gives visual feedback only for confirmed saved meals and respects account ownership
  ---
  duration_ms: 0.358961
  type: 'test'
  ...
# Subtest: E17 adds tactile and state feedback without replacing existing button handlers
ok 85 - E17 adds tactile and state feedback without replacing existing button handlers
  ---
  duration_ms: 0.226401
  type: 'test'
  ...
# Subtest: E17 restores keyboard focus after a confirmed meal deletion when possible
ok 86 - E17 restores keyboard focus after a confirmed meal deletion when possible
  ---
  duration_ms: 0.156837
  type: 'test'
  ...
# Subtest: E17 CSS keeps motion and focus treatment scoped to Nutrition
ok 87 - E17 CSS keeps motion and focus treatment scoped to Nutrition
  ---
  duration_ms: 0.402787
  type: 'test'
  ...
# OK - la migración es transaccional y falla antes de cambiar permisos si falta el esquema/policy
# OK - revoca privilegios existentes, también los heredados por PUBLIC y anon
# OK - el catálogo solo concede lectura a authenticated
# OK - las tablas personales conceden solo CRUD
# OK - no revoca ni modifica los privilegios directos de service_role
# OK - verifica los privilegios efectivos y fuerza rollback si persiste un privilegio excesivo
# OK - no cambia filas ni elimina policies, funciones, tablas o índices
# Privilegios mínimos D2: 7 pruebas estáticas aprobadas.
# Subtest: tests/nutrition-minimum-privileges-d2.test.cjs
ok 12 - tests/nutrition-minimum-privileges-d2.test.cjs
  ---
  duration_ms: 27.207284
  type: 'test'
  ...
# ✓ E6 carga la hoja responsive después de los estilos de Alimentación
# ✓ La nueva hoja se limita a Alimentación y sus diálogos nutricionales
# ✓ Los rótulos nutricionales pueden envolver texto en pantallas estrechas
# ✓ La grilla de días no depende de desplazamiento horizontal en móvil
# ✓ Las pestañas de comida pueden ajustarse sin desbordar texto
# ✓ Los controles interactivos importantes alcanzan al menos 44 px en móvil
# ✓ Los campos de formulario usan 16 px para evitar zoom automático en Safari iOS
# ✓ Los formularios principales usan áreas seguras y altura del viewport dinámico
# ✓ La cabecera del editor permanece disponible al recorrer formularios largos
# ✓ Los diálogos secundarios contemplan pantalla apaisada
# ✓ E6 conserva movimiento reducido y modo de colores forzados
# ✓ El HTML conserva la estructura principal de Alimentación y no añade scripts nuevos
# ✓ Los diálogos de comida y objetivos tienen nombre accesible y modalidad declarada
# ✓ Los campos de objetivos quedan asociados a sus etiquetas
# ✓ La acción de guardar permanece legible sobre un fondo opaco en el formulario móvil
# ✓ Las áreas de toque siguen siendo amplias en dispositivos táctiles tipo tableta
# ✓ El botón Guardar objetivos queda dentro de una barra accesible en móvil
# ✓ El botón flotante global no tapa las tarjetas de Alimentación en móvil
# ✓ Los formularios siguen ofreciendo guardar y cerrar en móviles apaisados
# ✓ La hoja móvil no cambia el layout global ni define reglas fuera de Alimentación
# E6: 20 pruebas aprobadas.
# Subtest: tests/nutrition-mobile-accessibility-e6.test.cjs
ok 13 - tests/nutrition-mobile-accessibility-e6.test.cjs
  ---
  duration_ms: 28.575005
  type: 'test'
  ...
# ✓ Convierte kg a g sin mezclar magnitudes y calcula el faltante parcial
# ✓ El inventario que cubre todo el requerimiento elimina el producto de compras
# ✓ No deduce stock vencido ni artículos archivados
# ✓ Mantiene separados crudo, cocido, marca y dimensiones de unidad
# ✓ No inventa faltantes numéricos cuando la cantidad o la unidad son desconocidas
# ✓ Normaliza nombres y unidades habituales del español sin forzar unidades incompatibles
# ✓ La lista de compras consulta stock antes de guardar y ofrece registrar compras en la despensa
# ✓ El descuento confirmado usa RPC transaccional y la comida planificada queda protegida contra doble uso
# ✓ La migración limita acceso a filas propias y cambios de existencias mediante funciones protegidas
# ✓ El postcheck es estrictamente de solo lectura
# ✓ El HTML carga la despensa dentro de Alimentación y antes de uso interactivo, con CSS aislado y móvil
# Etapa E3: 11 pruebas aprobadas.
# Subtest: tests/nutrition-pantry-stage-e3.test.cjs
ok 14 - tests/nutrition-pantry-stage-e3.test.cjs
  ---
  duration_ms: 33.511243
  type: 'test'
  ...
# E11 premium dashboard checks completed.
# Subtest: E11 loads after the established nutrition styles without duplicate references
ok 91 - E11 loads after the established nutrition styles without duplicate references
  ---
  duration_ms: 0.744382
  type: 'test'
  ...
# Subtest: E11 defines dedicated light and dark design tokens scoped to Nutrition
ok 92 - E11 defines dedicated light and dark design tokens scoped to Nutrition
  ---
  duration_ms: 0.343407
  type: 'test'
  ...
# Subtest: primary action, save status and plan-versus-consumed hierarchy are explicit
ok 93 - primary action, save status and plan-versus-consumed hierarchy are explicit
  ---
  duration_ms: 0.195525
  type: 'test'
  ...
# Subtest: responsive rules keep day, meal, summary and action controls usable
ok 94 - responsive rules keep day, meal, summary and action controls usable
  ---
  duration_ms: 0.203617
  type: 'test'
  ...
# Subtest: shared navigation receives scoped styles only while Nutrition is active
ok 95 - shared navigation receives scoped styles only while Nutrition is active
  ---
  duration_ms: 0.459913
  type: 'test'
  ...
# Subtest: accessibility preferences are preserved
ok 96 - accessibility preferences are preserved
  ---
  duration_ms: 1.160889
  type: 'test'
  ...
# E10 professional finish checks completed.
# Subtest: E10 se carga después de los ajustes E6 y E7
ok 97 - E10 se carga después de los ajustes E6 y E7
  ---
  duration_ms: 0.819575
  type: 'test'
  ...
# Subtest: el sistema visual incluye tema oscuro y tema claro
ok 98 - el sistema visual incluye tema oscuro y tema claro
  ---
  duration_ms: 0.363538
  type: 'test'
  ...
# Subtest: los estados de sincronización diferencian guardado, pendiente, advertencia y error
ok 99 - los estados de sincronización diferencian guardado, pendiente, advertencia y error
  ---
  duration_ms: 0.180933
  type: 'test'
  ...
# Subtest: controles y tarjetas tienen foco visible y estados activos explícitos
ok 100 - controles y tarjetas tienen foco visible y estados activos explícitos
  ---
  duration_ms: 0.177577
  type: 'test'
  ...
# Subtest: la capa visual respeta movimiento reducido y alto contraste
ok 101 - la capa visual respeta movimiento reducido y alto contraste
  ---
  duration_ms: 0.23863
  type: 'test'
  ...
# Subtest: la hoja no redefine estilos globales de secciones ajenas
ok 102 - la hoja no redefine estilos globales de secciones ajenas
  ---
  duration_ms: 0.321294
  type: 'test'
  ...
# ✓ Una cantidad guardada en gramos se reutiliza con el mismo valor
# ✓ Se conserva una unidad ml solo si existe densidad válida
# ✓ Unidad y porción requieren equivalencia positiva a gramos
# ✓ Los nutrientes incompletos impiden el atajo de agregar
# ✓ Un estado de calidad incompleto bloquea el atajo incluso si falta la lista detallada
# ✓ Las cantidades inválidas o desmesuradas se rechazan
# ✓ Los registros antiguos con unidad de última operación ausente no se reinterpretan
# ✓ El HTML declara un estado accesible para confirmar el registro rápido
# ✓ La tarjeta ofrece elegir cantidad y agregar rápidamente con unidad explícita
# ✓ Los accesos conservan procedencia y marcadores de nutrientes faltantes
# ✓ El módulo vuelve a leer el almacén de la cuenta activa al mostrar la app
# ✓ Los botones del atajo cumplen mínimo táctil de 44 px y estados de foco
# E7: 12 pruebas aprobadas.
# Subtest: tests/nutrition-quick-registration-e7.test.cjs
ok 17 - tests/nutrition-quick-registration-e7.test.cjs
  ---
  duration_ms: 29.42438
  type: 'test'
  ...
# Subtest: E25 recipe calculation labels an explicitly missing macro instead of treating it as zero
ok 104 - E25 recipe calculation labels an explicitly missing macro instead of treating it as zero
  ---
  duration_ms: 4.861695
  type: 'test'
  ...
# Subtest: E25 keeps an explicitly verified zero valid and tracks fiber completeness separately
ok 105 - E25 keeps an explicitly verified zero valid and tracks fiber completeness separately
  ---
  duration_ms: 1.331977
  type: 'test'
  ...
# Subtest: E25 preserves quantity conversion errors instead of fabricating recipe macros
ok 106 - E25 preserves quantity conversion errors instead of fabricating recipe macros
  ---
  duration_ms: 1.22099
  type: 'test'
  ...
# Subtest: E25 weekly plan snapshots scale known nutrient totals and preserve missing-metric flags
ok 107 - E25 weekly plan snapshots scale known nutrient totals and preserve missing-metric flags
  ---
  duration_ms: 3.30549
  type: 'test'
  ...
# Subtest: E25 recipe editor has explicit incomplete-data labels and reversible ingredient removal
ok 108 - E25 recipe editor has explicit incomplete-data labels and reversible ingredient removal
  ---
  duration_ms: 1.124204
  type: 'test'
  ...
# ✓ La migración agrega instrucciones, tiempos y vínculo de variante sin eliminar datos previos
# ✓ La base limita minutos, tipo de lista, cantidad de pasos y longitud de cada paso en servidor
# ✓ Una variante no puede apuntar a sí misma ni a una receta de otra cuenta
# ✓ El historial guarda una instantánea de ingredientes, pasos, tiempos y nutrición
# ✓ La tabla de historial tiene RLS y el cliente autenticado recibe solo SELECT directo
# ✓ El registro de preparación es RPC SECURITY DEFINER con comprobación explícita de usuario y receta propia
# ✓ La clave idempotente evita duplicar preparaciones al reintentar una respuesta incierta
# ✓ El postcheck no modifica la base de datos
# ✓ El módulo de persistencia valida los pasos y tiempos antes de guardar la receta
# ✓ El registro de preparación envía una solicitud autenticada al RPC y valida fecha, peso y porciones
# ✓ La interfaz incluye pasos, tiempos, variante separada y registro de tandas
# ✓ El modo de cocina avanza, retrocede y solicita Wake Lock cuando el navegador lo admite
# ✓ El historial presenta los valores de la instantánea y conserva preparaciones tras editar o borrar la receta
# ✓ El modo de cocina y sus controles tienen estilos adaptables, foco visible y movimiento reducido
# ✓ La acción para guardar una receta se enlaza una sola vez
# ✓ El módulo de persistencia se inicializa en un contexto aislado
# ✓ Prueba dinámica: guardar receta conserva pasos, tiempos y vínculo de variante
# ✓ Prueba dinámica: una receta con más de 40 pasos es rechazada antes de escribir
# ✓ Prueba dinámica: se rechaza una fecha inexistente sin llamar a Supabase
# ✓ Prueba dinámica: registrar preparación envía al RPC los datos validados y la clave idempotente
# ✓ Prueba dinámica: el historial filtra por usuario y receta
# Etapa E4A: 21 pruebas aprobadas.
# Subtest: tests/nutrition-recipes-advanced-e4.test.cjs
ok 19 - tests/nutrition-recipes-advanced-e4.test.cjs
  ---
  duration_ms: 36.422109
  type: 'test'
  ...
# Subtest: rechaza un formato ajeno antes de hacer consultas o escrituras
ok 110 - rechaza un formato ajeno antes de hacer consultas o escrituras
  ---
  duration_ms: 4.184305
  type: 'test'
  ...
# Subtest: bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
ok 111 - bloquea el reemplazo de un respaldo antiguo incompleto antes de tocar Supabase
  ---
  duration_ms: 1.656426
  type: 'test'
  ...
# Subtest: restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
ok 112 - restaura datos, limpia IDs antiguos después del historial y remapea reintentos pendientes
  ---
  duration_ms: 4.689526
  type: 'test'
  ...
# Subtest: valida formato y versión del respaldo cuando Alimentación está seleccionada
ok 113 - valida formato y versión del respaldo cuando Alimentación está seleccionada
  ---
  duration_ms: 0.879095
  type: 'test'
  ...
# Subtest: la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
ok 114 - la confirmación muestra un resumen nutricional y bloquea el reemplazo de copias incompletas
  ---
  duration_ms: 0.761117
  type: 'test'
  ...
# Subtest: carga el historial importado antes de limpiar las filas históricas originales
ok 115 - carga el historial importado antes de limpiar las filas históricas originales
  ---
  duration_ms: 0.207032
  type: 'test'
  ...
# Subtest: la exportación siempre serializa la cola pendiente como objeto
ok 116 - la exportación siempre serializa la cola pendiente como objeto
  ---
  duration_ms: 0.337599
  type: 'test'
  ...
# Subtest: la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
ok 117 - la importación restaura consumos pendientes con los IDs nuevos de detalle y comida
  ---
  duration_ms: 0.288585
  type: 'test'
  ...
# Subtest: la paginación de IDs que protege el reemplazo usa un orden estable
ok 118 - la paginación de IDs que protege el reemplazo usa un orden estable
  ---
  duration_ms: 0.829611
  type: 'test'
  ...
# Subtest: la edición conserva la sintaxis JavaScript
ok 119 - la edición conserva la sintaxis JavaScript
  ---
  duration_ms: 23.686544
  type: 'test'
  ...
# Subtest: E24 loads exactly once after E23 and stays an incremental Alimentación layer
ok 120 - E24 loads exactly once after E23 and stays an incremental Alimentación layer
  ---
  duration_ms: 1.277645
  type: 'test'
  ...
# Subtest: E24 protects close, cancel, backdrop, Escape and navigation when changes are unsaved
ok 121 - E24 protects close, cancel, backdrop, Escape and navigation when changes are unsaved
  ---
  duration_ms: 0.289857
  type: 'test'
  ...
# Subtest: E24 validates quantities and blocks saving invalid values instead of silently clamping them
ok 122 - E24 validates quantities and blocks saving invalid values instead of silently clamping them
  ---
  duration_ms: 0.280293
  type: 'test'
  ...
# Subtest: E24 supports undo for ingredient removals and confirms clearing the entire draft
ok 123 - E24 supports undo for ingredient removals and confirms clearing the entire draft
  ---
  duration_ms: 1.076883
  type: 'test'
  ...
# Subtest: E24 is presentation and interaction only: no database mutations, SQL changes or shared workout edits
ok 124 - E24 is presentation and interaction only: no database mutations, SQL changes or shared workout edits
  ---
  duration_ms: 0.571311
  type: 'test'
  ...
# Subtest: serializa dos guardados de detalle para la misma comida y no duplica filas
ok 125 - serializa dos guardados de detalle para la misma comida y no duplica filas
  ---
  duration_ms: 37.979154
  type: 'test'
  ...
# Subtest: aborta después de un cambio de cuenta y no escribe en la cuenta nueva
ok 126 - aborta después de un cambio de cuenta y no escribe en la cuenta nueva
  ---
  duration_ms: 32.614152
  type: 'test'
  ...
# Subtest: un fallo de inserción no deja una fila nueva parcialmente persistida
ok 127 - un fallo de inserción no deja una fila nueva parcialmente persistida
  ---
  duration_ms: 1.300379
  type: 'test'
  ...
# Subtest: el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
ok 128 - el buscador no devuelve alimentos de una cuenta anterior si cambia la sesión durante la búsqueda externa
  ---
  duration_ms: 4.130995
  type: 'test'
  ...
# Subtest: la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
ok 129 - la migración preserva policies permisivas, valida el esquema y elimina comida/detalles mediante RPC
  ---
  duration_ms: 0.877011
  type: 'test'
  ...
# Subtest: la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
ok 130 - la exportación completa no descarga un archivo cuando falla alguna tabla nutricional
  ---
  duration_ms: 0.223517
  type: 'test'
  ...
# Subtest: Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
ok 131 - Mis alimentos solo carga registros de la cuenta activa y expone el id real para editar
  ---
  duration_ms: 0.799906
  type: 'test'
  ...
# Subtest: editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
ok 132 - editar un alimento personalizado actualiza la fila propia en lugar de insertar un duplicado
  ---
  duration_ms: 0.973376
  type: 'test'
  ...
# Subtest: el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
ok 133 - el intento de editar o borrar un alimento de otra cuenta no modifica sus datos
  ---
  duration_ms: 1.714754
  type: 'test'
  ...
# Subtest: el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
ok 134 - el módulo avanzado habilita edición de recetas y edición de alimentos propios sin migración nueva
  ---
  duration_ms: 1.925311
  type: 'test'
  ...
# Subtest: editar una receta actualiza su fila y recalcula los valores por 100 g
ok 135 - editar una receta actualiza su fila y recalcula los valores por 100 g
  ---
  duration_ms: 1.746863
  type: 'test'
  ...
# Subtest: la migración prevalidada no modifica filas de usuario
ok 136 - la migración prevalidada no modifica filas de usuario
  ---
  duration_ms: 1.048139
  type: 'test'
  ...
# Subtest: reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
ok 137 - reduce grants de anon/PUBLIC y conserva permisos explícitos de la app y service_role
  ---
  duration_ms: 0.354775
  type: 'test'
  ...
# Subtest: solo elimina guards redundantes si son idénticos a su policy canónica
ok 138 - solo elimina guards redundantes si son idénticos a su policy canónica
  ---
  duration_ms: 0.219691
  type: 'test'
  ...
# Subtest: la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
ok 139 - la nueva policy valida que user_food_id pertenezca a la cuenta autenticada
  ---
  duration_ms: 0.268875
  type: 'test'
  ...
# Subtest: el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
ok 140 - el informe de integridad es de solo lectura y devuelve solo contadores de anomalías
  ---
  duration_ms: 0.327584
  type: 'test'
  ...
# Subtest: el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
ok 141 - el preflight evita la ambigüedad PL/pgSQL entre variable y columna cmd
  ---
  duration_ms: 0.188093
  type: 'test'
  ...
# Subtest: el preflight trata food_catalog como catálogo de solo lectura
ok 142 - el preflight trata food_catalog como catálogo de solo lectura
  ---
  duration_ms: 1.257134
  type: 'test'
  ...
# Etapa B2: 20 pruebas aprobadas.
# OK - 100 g equivale a 100 g
# OK - 100 ml usa densidad explícita y no asume 1 g/ml
# OK - una unidad usa gramos por unidad explícitos
# OK - una porción usa su propio peso por porción explícito
# OK - un peso de unidad no se reutiliza como peso de porción
# OK - un peso de porción no se reutiliza como peso de unidad
# OK - sin densidad no convierte ml
# OK - sin peso por unidad no convierte unidad
# OK - snapshot conserva gramos, densidad y estado
# OK - nombre explicito arroz cocido detecta estado cocido
# OK - receta convierte ingredientes antes de calcular macros
# OK - peso final preparado cambia denominador, no energía total
# OK - receta no inventa conversión ml desconocida
# OK - migración es aditiva e incluye equivalencias separadas y snapshots
# OK - HTML expone unidades y estado sin modificar navegación
# OK - instantánea de gramos prevalece sobre una densidad futura modificada
# OK - la validación del consumo carga primero la fila de la cuenta propietaria
# OK - la etiqueta de porción respeta la unidad de la fuente
# OK - la migración no propaga conversiones actuales a registros históricos
# OK - Open Food Facts no usa energía sin unidad por 100 g como kcal/100 g
# Subtest: tests/nutrition-stage-b2.test.cjs
ok 25 - tests/nutrition-stage-b2.test.cjs
  ---
  duration_ms: 32.279558
  type: 'test'
  ...
# Etapa B3: 13 pruebas aprobadas.
# OK - día copiado recibe nuevo día/dueño y no reutiliza IDs ni claves idempotentes de la comida original
# OK - alimentos copiados generan nuevas filas y quedan desmarcados
# OK - promedios semanales calculan solo días con registros
# OK - un día con registros cuyos nutrientes suman cero se diferencia de uno sin registros
# OK - ignora registros fuera del período y fechas inválidas
# OK - consulta el historial autenticado con paginación por fecha
# OK - copiar día carga primero todos los detalles y luego guarda mediante la clave idempotente del lote
# OK - si falla copiar día conserva el lote y no borra filas a ciegas
# OK - deshacer captura comidas y detalles antes de delegar la eliminación
# OK - deshacer restaura usando los mismos IDs y un insert reconciliable sin borrar para compensar
# OK - la copia individual no permite continuar si no pudo cargar alimentos
# OK - HTML carga solo el nuevo módulo de herramientas de Alimentación
# OK - los controles nuevos son responsivos y tienen foco de diálogo accesible
# Subtest: tests/nutrition-stage-b3.test.cjs
ok 26 - tests/nutrition-stage-b3.test.cjs
  ---
  duration_ms: 27.768534
  type: 'test'
  ...
# Etapa C1: 19 pruebas aprobadas.
# OK - el módulo de accesibilidad se carga después del módulo de rutinas de Alimentación
# OK - selector de días expone un nombre de grupo accesible
# OK - selector de días informa qué botón está seleccionado
# OK - cada día tiene una etiqueta accesible descriptiva
# OK - categorías de comida se etiquetan como grupo y marcan su selección
# OK - asocia etiquetas visibles sin for a su único campo
# OK - diálogo principal está descrito y etiquetado con aria-describedby
# OK - diálogos estáticos de comida y objetivos añaden Escape y trampa de foco
# OK - al cerrar un diálogo se devuelve el foco al elemento que lo abrió
# OK - bloquea desplazamiento de fondo solo mientras el diálogo está abierto
# OK - diálogo avanzado incluye descripción accesible y foco inicial
# OK - diálogos de herramientas incorporan texto descriptivo y trampa de foco
# OK - estados seleccionados se anuncian además del color
# OK - todos los ámbitos interactivos nutricionales tienen foco visible
# OK - controles táctiles de uso frecuente tienen un mínimo de 44px
# OK - tema claro define colores legibles sin depender solo de opacidad
# OK - respeta movimiento reducido y colores forzados
# OK - reinicio del manejador de deshacer agrupa mutaciones en requestAnimationFrame
# OK - el módulo de accesibilidad solo enlaza contenedores de Alimentación
# Subtest: tests/nutrition-stage-c1.test.cjs
ok 27 - tests/nutrition-stage-c1.test.cjs
  ---
  duration_ms: 26.721047
  type: 'test'
  ...
# Etapa C2: 20 pruebas aprobadas.
# OK - C2 carga después de sincronización y accesibilidad de Alimentación
# OK - detecta mensajes claros de error como error
# OK - detecta estados pendientes y búsquedas en curso
# OK - detecta confirmaciones positivas sin confundirlas con error
# OK - texto vacío, validación o ausencia de resultados no se convierten en pendiente
# OK - los mensajes de sincronización no anuncian éxito desde el botón de reintento
# OK - el reintento intenta sincronizar preferencias y consumo pendiente
# OK - el reintento controla el usuario activo antes de proceder y al volver
# OK - un cambio de cuenta invalida estados visuales de la cuenta anterior
# OK - no se muestra la acción de reintento sin conexión o con estado guardado
# OK - los módulos de sincronización ya validan el propietario al informar el estado
# OK - la búsqueda del catálogo descarta respuestas antiguas
# OK - el autocompletado administra identificadores de solicitud
# OK - los estados dinámicos usan roles y atributos de anuncio accesibles
# OK - evita crear un segundo live region dentro del estado de sincronización existente
# OK - la interfaz limita los estados nuevos a mensajes de Alimentación
# OK - el botón de reintento tiene etiqueta accesible y estado de operación
# OK - el estilo del botón ofrece foco visible y adaptación móvil
# OK - estados visuales distinguen error, pendiente y éxito con bordes
# OK - no se añadió una migración SQL nueva en C2
# Subtest: tests/nutrition-stage-c2.test.cjs
ok 28 - tests/nutrition-stage-c2.test.cjs
  ---
  duration_ms: 28.472931
  type: 'test'
  ...
# ✓ La búsqueda inteligente prioriza la coincidencia exacta sobre la aproximada
# ✓ El buscador tolera un error pequeño de escritura sin perder el resultado
# ✓ La deduplicación conserva la copia con datos nutricionales más completos
# ✓ La normalización detecta nutrientes desconocidos sin confundirlos con cero
# ✓ No considera conocido un dato energético por porción sin unidad por 100 g
# ✓ Normaliza un EAN copiado con espacios y guiones
# ✓ Admite las longitudes estándar EAN-8, UPC-A, EAN-13 y GTIN-14
# ✓ Valida dígitos de control habituales
# ✓ Rechaza entradas con longitud inválida o letras incrustadas
# ✓ La lista de nutrientes incompletos es conservadora
# ✓ El catálogo conserva la lista de nutrientes desconocidos del producto externo
# ✓ No permite guardar ni agregar al registro productos externos con nutrientes principales desconocidos
# ✓ El HTML carga el lector después del catálogo y su adaptador
# ✓ El lector mantiene un ingreso manual aunque el navegador no soporte cámara
# D6: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d6-search-barcode.test.cjs
ok 29 - tests/nutrition-stage-d6-search-barcode.test.cjs
  ---
  duration_ms: 30.629051
  type: 'test'
  ...
# ✓ CSV neutraliza celdas que podrían ejecutar fórmulas en hojas de cálculo
# ✓ Estado desconocido se informa como registro previo no verificado
# ✓ El informe cuenta cada estado sin reinterpretar el valor nutricional cero
# ✓ La exportación de historial lleva procedencia y datos faltantes desde la instantánea
# ✓ La exportación de alimentos contiene procedencia, estado de calidad y nutrientes
# ✓ Los informes paginan datos y filtran cada consulta por el usuario activo
# ✓ La verificación de etiqueta exige ausencia de campos marcados como faltantes
# ✓ La instantánea del alimento guarda procedencia, URL, calidad, faltantes y fecha de verificación
# ✓ La lectura de catálogos carga las nuevas columnas de trazabilidad
# ✓ La verificación no actualiza alimentos de otra cuenta
# ✓ Open Food Facts conserva fuente, URL y estado de completitud sin marcarlo como verificado por usuario
# ✓ La migración D7 es aditiva y registra procedencia sin borrar datos
# ✓ La migración valida URLs y estados de calidad conocidos
# ✓ El HTML enlaza el informe después del catálogo y del escáner existente
# D7: 14 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d7-quality-report.test.cjs
ok 30 - tests/nutrition-stage-d7-quality-report.test.cjs
  ---
  duration_ms: 30.56948
  type: 'test'
  ...
# ✓ El período por defecto usa el día local del navegador y cubre 30 días
# ✓ Valida fechas reales, orden y límite de período
# ✓ El resumen diferencia día sin registros de día con nutrientes registrados en cero
# ✓ Un nutriente sin dato permanece vacío y no se suma como cero
# ✓ Múltiples comidas se agregan por día sin mezclar fechas
# ✓ La descripción del período contabiliza por separado los días vacíos
# ✓ La exportación incluye todos los días solicitados y el estado de cada uno
# ✓ La consulta de historial se filtra por usuario y por rango en el servidor
# ✓ Un período inválido bloquea las exportaciones para no descargar resultados antiguos con fechas nuevas
# ✓ Cambiar el rango sin aplicarlo desactiva la exportación del historial anterior
# ✓ Al actualizar o fallar un filtro no deja visible el resumen anterior como si fuera actual
# ✓ La interfaz tiene filtros de fecha y tres exportaciones separadas
# ✓ Las celdas CSV siguen neutralizando fórmulas
# D8: 13 pruebas aprobadas.
# Subtest: tests/nutrition-stage-d8-period-report.test.cjs
ok 31 - tests/nutrition-stage-d8-period-report.test.cjs
  ---
  duration_ms: 32.088248
  type: 'test'
  ...
# ✓ Calcula el período anterior de igual duración, contiguo y sin solapamiento
# ✓ La comparación calcula diferencias solo cuando ambos períodos tienen totales completos
# ✓ La falta de un nutriente en un día impide mostrar una suma completa, pero preserva el subtotal conocido y su denominador
# ✓ Un período sin registros no se confunde con un total registrado de cero
# ✓ El filtro de categoría reconoce claves antiguas y nombres en español
# ✓ Auditoría marca valores negativos, origen ausente y posible discrepancia energética sin corregir el alimento
# ✓ Auditoría diferencia campos no declarados, estados contradictorios y datos incompletos
# ✓ Un alimento completo y coherente no genera alertas con las reglas orientativas
# ✓ Un alimento con macros superiores a 100 g/100 g recibe una advertencia, no se elimina
# ✓ La exportación de auditoría contiene una fila por hallazgo y un resumen cuando no hay alertas
# ✓ El informe puede cargar el período comparativo sin volver a descargar el catálogo de alimentos
# ✓ La interfaz limita filtros y exportaciones al informe cargado, y añade auditoría CSV
# E4B: 12 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e4b-quality-comparison.test.cjs
ok 32 - tests/nutrition-stage-e4b-quality-comparison.test.cjs
  ---
  duration_ms: 36.73462
  type: 'test'
  ...
# ✓ La exportación del plan fechado crea una fila resumen y filas estructuradas por ingrediente
# ✓ La exportación CSV conserva acentos y separadores y neutraliza fórmulas
# ✓ La exportación de planificación verifica la cuenta activa y se bloquea mientras se carga
# ✓ La despensa ofrece exportación del inventario, faltantes, uso planificado y movimientos
# ✓ La exportación del plan dentro de la despensa mantiene las 22 columnas alineadas
# ✓ El CSV de despensa incluye BOM, separa columnas y neutraliza fórmulas
# ✓ El estado sin conexión aclara qué datos no se ponen automáticamente en cola
# ✓ Las herramientas de exportación siguen cargadas en Alimentación sin añadir scripts globales
# ✓ Las descargas CSV esperan antes de revocar la URL temporal
# E5: 9 pruebas aprobadas.
# Subtest: tests/nutrition-stage-e5-final-polish.test.cjs
ok 33 - tests/nutrition-stage-e5-final-polish.test.cjs
  ---
  duration_ms: 31.450127
  type: 'test'
  ...
# OK - no borra una entrada más reciente que se escribió mientras el request estaba en vuelo
# OK - elimina de la cola solo la entrada exacta confirmada por Supabase
# OK - si cambia la cuenta durante una solicitud conserva la cola de la cuenta original
# OK - si Supabase confirma el consumo pero no el historial mantiene el reintento
# OK - dos flush simultáneos del mismo usuario no envían la misma entrada dos veces
# OK - si se agrega otra entrada durante el flush se programa una pasada adicional
# OK - las operaciones directas y el flush comparten el bloqueo por alimento
# OK - el módulo no escribe una instantánea obsoleta de toda la cola tras un await
# OK - la auditoría de producción es de solo lectura y cubre RLS, grants y restricciones
# Sincronización D1: 9 pruebas aprobadas.
# Subtest: tests/nutrition-sync-hardening-d1.test.cjs
ok 34 - tests/nutrition-sync-hardening-d1.test.cjs
  ---
  duration_ms: 32.549795
  type: 'test'
  ...
# Subtest: E15 loads its scoped visual layer after E14 and keeps the original nutrition handlers
ok 153 - E15 loads its scoped visual layer after E14 and keeps the original nutrition handlers
  ---
  duration_ms: 1.286699
  type: 'test'
  ...
# Subtest: E15 groups existing actions without replacing their IDs or creating fake database actions
ok 154 - E15 groups existing actions without replacing their IDs or creating fake database actions
  ---
  duration_ms: 0.415506
  type: 'test'
  ...
# Subtest: E15 meal-card presentation preserves the existing consumption host insertion point
ok 155 - E15 meal-card presentation preserves the existing consumption host insertion point
  ---
  duration_ms: 0.410218
  type: 'test'
  ...
# Subtest: E15 styles are scoped to Alimentación and retain touch, keyboard and reduced-motion support
ok 156 - E15 styles are scoped to Alimentación and retain touch, keyboard and reduced-motion support
  ---
  duration_ms: 1.079727
  type: 'test'
  ...
# D3 trigger-function lockdown: 11 checks passed
# Subtest: tests/nutrition-trigger-function-lockdown-d3.test.cjs
ok 36 - tests/nutrition-trigger-function-lockdown-d3.test.cjs
  ---
  duration_ms: 25.04127
  type: 'test'
  ...
# Subtest: E18 loads after E17 and adds its own presentation assets exactly once
ok 158 - E18 loads after E17 and adds its own presentation assets exactly once
  ---
  duration_ms: 1.382624
  type: 'test'
  ...
# Subtest: E18 stores only view preferences under a per-account local key and validates values
ok 159 - E18 stores only view preferences under a per-account local key and validates values
  ---
  duration_ms: 0.409277
  type: 'test'
  ...
# Subtest: E18 applies detail display mode to day summary and meal details without changing nutrient data
ok 160 - E18 applies detail display mode to day summary and meal details without changing nutrient data
  ---
  duration_ms: 0.339913
  type: 'test'
  ...
# Subtest: E18 dialog supports Escape, a focus trap, save/cancel/reset and accessible labels
ok 161 - E18 dialog supports Escape, a focus trap, save/cancel/reset and accessible labels
  ---
  duration_ms: 1.20115
  type: 'test'
  ...
# Subtest: E18 last-tool shortcut is opt-in, excludes its own settings button, and is account scoped
ok 162 - E18 last-tool shortcut is opt-in, excludes its own settings button, and is account scoped
  ---
  duration_ms: 0.293993
  type: 'test'
  ...
# Subtest: E18 style remains scoped to Alimentación and supports keyboard, touch, light/dark, reduced motion and forced colors
ok 163 - E18 style remains scoped to Alimentación and supports keyboard, touch, light/dark, reduced motion and forced colors
  ---
  duration_ms: 0.303958
  type: 'test'
  ...
# Subtest: E19 stylesheet loads once after E18 and does not add a runtime dependency
ok 164 - E19 stylesheet loads once after E18 and does not add a runtime dependency
  ---
  duration_ms: 1.18093
  type: 'test'
  ...
# Subtest: E19 tokens are defined for panel and standalone nutrition dialogs in both themes
ok 165 - E19 tokens are defined for panel and standalone nutrition dialogs in both themes
  ---
  duration_ms: 0.465671
  type: 'test'
  ...
# Subtest: E19 unifies form fields and visible focus without styling unrelated sections
ok 166 - E19 unifies form fields and visible focus without styling unrelated sections
  ---
  duration_ms: 0.398831
  type: 'test'
  ...
# Subtest: E19 has consistent disabled states, reduced-motion and forced-colors fallbacks
ok 167 - E19 has consistent disabled states, reduced-motion and forced-colors fallbacks
  ---
  duration_ms: 1.071414
  type: 'test'
  ...
# Subtest: E19 table styles are limited to nutrition reports and routine statistics
ok 168 - E19 table styles are limited to nutrition reports and routine statistics
  ---
  duration_ms: 0.319341
  type: 'test'
  ...
# Subtest: E19 is a presentation-only layer and retains all E18/runtime entry points
ok 169 - E19 is a presentation-only layer and retains all E18/runtime entry points
  ---
  duration_ms: 0.742329
  type: 'test'
  ...
# ✓ Escala ingredientes y nutrientes al planificar menos porciones que el rendimiento guardado
# ✓ Conserva marca, preparación, categoría y metadatos en una instantánea independiente
# ✓ No mezcla unidades diferentes ni normaliza crudo y cocido como si fueran iguales
# ✓ Rechaza cantidades de porciones nulas, negativas, no numéricas o superiores al límite
# ✓ Rechaza recetas sin rendimiento o sin ingredientes detallados
# ✓ Rechaza ingredientes sin cantidad positiva o sin unidad en lugar de inventar una cantidad
# ✓ La interfaz usa las recetas autenticadas y guarda origen más instantánea para la compra
# ✓ El origen de compras lee solo la semana y la cuenta activas y conserva la instantánea de cada comida
# ✓ La fuente de compras rechaza semanas que no comienzan en lunes y un cambio de cuenta durante la lectura
# ✓ La generación agrupa solo ingredientes compatibles y no suma unidades ni preparaciones distintas
# ✓ Detecta cambios de cantidades en productos ya comprados sin marcar como conflicto los productos manuales
# ✓ El editor usa estilos locales, la tabla mantiene snapshots con RLS y el HTML carga módulos en orden
# E2: 12 pruebas aprobadas.
# Subtest: tests/nutrition-week-plan-recipes-e2.test.cjs
ok 39 - tests/nutrition-week-plan-recipes-e2.test.cjs
  ---
  duration_ms: 43.548486
  type: 'test'
  ...
# ✓ Agrupa alimentos iguales y suma cantidad con precisión de tres decimales
# ✓ Normaliza alias de unidades inequívocos antes de sumar cantidades
# ✓ No mezcla unidades diferentes ni estados de preparación diferentes
# ✓ No combina cantidad desconocida con una cantidad conocida del mismo ingrediente
# ✓ Distingue un cero real de una cantidad desconocida
# ✓ No incluye una fila auxiliar de unidad plan como ingrediente comprable
# ✓ Conserva un ingrediente de cantidad cero como cantidad no inventada
# ✓ La clave generada normaliza tildes y separa marca/unidad/preparación
# ✓ Normaliza semana a lunes y resuelve cambio de semana sin zona horaria local
# ✓ Escapa celdas CSV y neutraliza posibles fórmulas de hoja de cálculo
# ✓ La migración utiliza RLS, un ámbito por cuenta y privilegios CRUD mínimos
# ✓ El postcheck no intenta consultar el pseudo-rol PUBLIC como si fuera un rol nombrado
# D4: 10 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d4.test.cjs
ok 40 - tests/nutrition-week-planner-d4.test.cjs
  ---
  duration_ms: 39.569882
  type: 'test'
  ...
# ✓ Rechaza fecha ISO imposible
# ✓ Normaliza domingo a lunes de la misma semana
# ✓ Mantiene lunes si ya empieza semana
# ✓ Suma días sin depender de zona horaria
# ✓ Filtra ingredientes sin nombre y normaliza snapshots
# ✓ Construye snapshot de receta plantilla sin compartir referencias mutables
# ✓ Las claves de plantilla son estables para que un reintento no duplique una comida
# ✓ Las claves separan el día/categoría para no sobrescribir otra franja planificada
# ✓ Los ingredientes se guardan como instantánea y no se mutan al editar después
# ✓ La policy no permite vincular una plantilla de otra cuenta
# ✓ La migración crea tabla aislada, RLS y privilegios mínimos
# ✓ El postcheck es de solo lectura
# ✓ El HTML carga el editor y su CSS después de las herramientas anteriores
# ✓ El guardado de una comida planificada usa una clave idempotente y solo informa confirmación del servidor
# ✓ Generación de compras está vinculada a la semana planificada fechada
# D5: 15 pruebas aprobadas.
# Subtest: tests/nutrition-week-planner-d5.test.cjs
ok 41 - tests/nutrition-week-planner-d5.test.cjs
  ---
  duration_ms: 31.600254
  type: 'test'
  ...
1..172
# tests 172
# suites 0
# pass 172
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 1789.374459
```

---

## tests/artifacts/e43/post-apply-shopping-impact-e43.csv

```text
﻿"Informe generado";"Semana";"Tipo de cambio";"Producto";"Marca";"Cantidad anterior";"Cantidad estimada";"Unidad";"Preparación";"Categoría";"Ya comprado";"Observaciones"
"22/10/2026, 04:59:22";"2026-10-26";"Actualizar";"Avena";"";"25 g";"50 g";"g";"unspecified";"Otros";"Sí";"Ya figura como comprado; revisar la cantidad antes de sincronizar. Estimación informativa capturada antes de guardar el plan; no es una lista sincronizada y no modifica compras ni despensa."
```

---

## tests/artifacts/e59/history-export.csv

```text
﻿"ID evento","Fecha UTC","Operación","Alimento","ID alimento","Cuenta actora","Campos modificados","Antes (JSON)","Después (JSON)"
"205","2026-10-22T23:59:00.000Z","Creación de alimento","'=Formula guard","food-0","user-a","Nombre; Calorías (kcal/100 g); Procedencia","{""name"":""Anterior 205"",""calories_per_100g"":100,""data_source_label"":""Fuente anterior""}","{""name"":""=Formula guard"",""calories_per_100g"":120,""data_source_label"":""Fuente nueva""}"
```

---

## E71-INTEGRIDAD.sha256 (manifiesto histórico E71)

```text
81e0aa3cf909240a2bbe721f63a0340faae5942e08605bc110f7203b96a0dcf9  index.html
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
9d85585dded3b8a7c2136b3e997b6a05d1400c76776e0a0012f4637192e69de4  js/47-nutrition-food-catalog.js
f92bf7409474c904020eeaa6c0c1ee60b5091f643419d5a7312c3dce179317a3  js/48-openfoodfacts-adapter.js
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
a01a3596eb982549aa54f3af9b38c8be5e506b82b723b7d1db4e82222db50cf4  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
20e1f15d28bcd6751e8e33c22a92e2f59b0f9ebc835a608736a903d04dbafc56  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
8fa3529a3544027f4e5c132fa8274b0096e30e0992d049b7b1533a9a6c6d94af  js/62-nutrition-week-planner-shopping.js
acff5544b79a72ac6ef277640fe03a9b5b62aacbb9a9030a475d737dd8d4fe56  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
a9ccf79473e393b20fbc8b6437eac9067633be07debfbc3b37795b583dcb2fb7  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
4eb2ffa0cde49aac409984e2eebdc062f33f6e8c32222af62da1a442340d6ccb  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
30640cca4a773ad1c6fb19f30e28e3c607d5c55d0d9e3aaf2002613440311208  js/80-nutrition-kitchen-planner-e48.js
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
8cf3cac4efb9cd41d591808d0d2e1f6d9cdae8520a800fcfb91172424e68b15e  js/83-nutrition-food-quality-e54.js
6979e3b567f4079197dbd6a204d042a8672d539a4208d6602cef2e2a88ccef1e  js/84-nutrition-label-transcription-e57.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
087428eca06ee67e97faf8ac344381c8dae92b4d48877c2022903d8957dd7264  js/86-nutrition-meal-editor-controls-e65.js
a59f2c87e5ae321ca5a5386febe1e47cefc8f9d2a32add610c52b96b5d5e294b  js/87-nutrition-consumption-presentation-e66.js
1dab949e1ed848f188fb10329cfcc9392d43efc6fbbae18104277cb3cb6caaa8  js/88-nutrition-food-entry-simplification-e67.js
8a4c3c12fc8f5fe9d2cb883a17ce87f3cfa9e4f9154ac3b3602f1f19dd675a92  js/89-nutrition-catalog-quality-details-e68.js
7402372fece66c91aad4327a959bdd1ffe3ae5a115634162e72ce6cc0010d97b  js/90-nutrition-final-feedback-polish-e71.js
646ec971ee621e1618c708b1f279631a58fd13c1109fb85d54e8bcdacb445385  css/00-inline-style-00.css
a0494b70a5ad444fd698e769506b79f37c3f65fa68c08cc987b87eccd86ec1d6  css/01-v22-top-search-style.css
57338e6e2207f42d215200829350b1207a8e75f7197815dea9b7cdf321330364  css/02-v16-settings-style.css
eec54c4d6588d0f0c8d1d7816ed4bede0920b48f7a8de04df1b812332a5320df  css/03-v15-final-fixes.css
9a002ed787b7d0098fe2ad86468aebf23cb5707a7fe37cedb6ce55980c2558c9  css/04-v22-search-fix.css
3aed04dc81e3bcba2d6cd4598894fa14b8bbada06c63559b2269990727bcfd52  css/05-v21-clean-import-style.css
79aaa773d534efbb229cab7b735346e9c1aabaf25d803d6b07ac428113b22894  css/06-v22-focus-remove.css
a4930599c24d5d3d2c97e151b727ac07f2c0ab112ffe61be4d443d6765837d84  css/07-v23-search-professional.css
96277e74b95931bbef03d187de6f0b89df9a12939302514b1e5d55753bcc826d  css/08-v24-upgrades.css
9b3e953a5a0460188ab95daad3d7daa027c7413098c70fe9f772b57ae6610ea4  css/09-v25-upgrades-style.css
0f337af17d159aaddaa652f402e392a3c5c5cd1d523d97ff0e63acf661885748  css/10-v26-final-mobile-fix.css
54db8e9183f436b3ad979f7a6184115949561432ab74681cff22ea801084ea9d  css/100-nutrition-view-preferences-e18.css
c3d2e6379893aacafd9240931d1fab4e8543c73cc949223a398cad6abb2f4026  css/101-nutrition-visual-consistency-e19.css
c81d7ce30540d2d0feb88b7798519ebfb4b3d51a7c4d1e0b4f68c9d7a8089483  css/102-nutrition-autocomplete-accessibility-e20.css
3b01503f1d67c2f689308f8b1830a7b8aa00d83d2d701508514dddf303381d0c  css/103-nutrition-workflow-polish-e22.css
a5210372e4253a70c3b59f912e76e13d059b6579f6c965468e4bf29f22387e6c  css/104-nutrition-calculation-integrity-e23.css
f262d45b35d50af0bc14b72e68a3c21f0bb900518bd26d53054be14cce70e9fe  css/105-nutrition-safe-editor-e24.css
f8e302d7b51bc131c866894e070030c3df01f7d4c3d53be8c00fdfb88eaa241a  css/106-nutrition-recipe-quality-e25.css
ef5f4f582c96d0543bf15c16aa6b4c437999ef8c57470a357f4aed4dd0402bc5  css/107-nutrition-shopping-workflow-e26.css
0c846aa523fab5c96ce57da3fb088ecd0477d81f2e1d85d9bc41b54442727236  css/108-nutrition-shopping-review-e27.css
84523bf7d2422838df8b91170d1f0a10497a16da4d2d54648ce4328ee7d2793b  css/109-nutrition-shopping-recovery-e28.css
88e5685a5cc643a52da8330f3945a97cb97a9b6d274e0979f6d3393554b840e8  css/11-v27-polish.css
65a4a89300f65c1d9805ac53f20d47eccb9fa88bf8bed37c5cb70dc5ed9209a0  css/110-nutrition-week-plan-quick-actions-e29.css
187a281c28c16de72c0541e82341f513060e2bee07dda9aafe7af5ab45008239  css/111-nutrition-recipe-portion-adjustment-e30.css
d2bc545d32b00e1ae0b61621e8a8f494692f2c4a141013ea02369ba22649c631  css/112-nutrition-week-plan-copy-day-e31.css
7852a417f32bef1d598514a9f56a75990bf90b0e6eeed010a06e369919b504ea  css/113-nutrition-week-templates-e32.css
ad2fe5d5473b90542445fe02100a4c782e91e4d0943649bfc77b61112954e20b  css/114-nutrition-week-template-merge-e33.css
b4715d39dfb2e33c873358b0d03c7a1d84fc7c9d6335323f65b535dc8645bb37  css/115-nutrition-week-template-management-e34.css
4bbbcf44835f7144f23abb08551f649d247c7ae37955c81c9cd24d45cb1db7d3  css/116-nutrition-week-template-comparison-e35.css
21c4bd83b4df7478512d3281375c9da9c0b970966d338520b9cdd1caaea5af1b  css/117-nutrition-week-template-selection-e36.css
18405447ba7fb955015aa95ae13401ca478183a11f2e8bedf42f60e9b4a803cf  css/118-nutrition-week-template-target-day-e37.css
439f215912af1c0e9f1bab1e0c6bd0bf1691832e51d4516235aeaf286e696ebf  css/119-nutrition-week-template-bulk-target-e38.css
512b5fb858141f8b9b23990f4ff270529236ce4b01c46445199337bb9f561397  css/12-v28-workout-mode-style.css
57646d631c92992fdc149c9a8a4356493075a4c672c74595a074fc6ff13817c8  css/120-nutrition-week-template-change-review-e39.css
86ef1cb89a542a8e97de5ba2a50b05629baa4eee5da92fea2058795ae0ee51eb  css/121-nutrition-week-template-shopping-impact-e40.css
b1257e9a70875eda6169ca25e53124fc781a253a51b3611a5357cdc5ec9ca472  css/122-nutrition-week-template-shopping-handoff-e41.css
405d3750cad42bfc63ae69cc565640a99c5722ff29843c83954c3ebd70a9d50e  css/123-nutrition-week-template-post-apply-impact-e42.css
35af0af7122c29023aac7480860e0bb65e0778c0a0d443ff5ad189fc69961f75  css/124-nutrition-week-template-post-apply-export-e43.css
13098ca16bb0ba6e0ab16abd9185e5149470a6b942ed9731df6b46357a3c48ce  css/125-nutrition-responsive-accessibility-e44.css
8c4c6e37da0f2d029a9d83f894a7254332526864475f3dfea7aaf38af0c08537  css/126-nutrition-meal-shortcuts-e45.css
8e53490f42f150ee1a93f585af9743e00b741ed82d4282e6ca56721f496979a9  css/127-nutrition-pantry-recipe-assistant-e46.css
4398e4bde2fc754701cd268892e65df6d4c9136e90da37d6fa90fe6427ea8b75  css/128-nutrition-expiry-recipe-helper-e47.css
737177f5669fc1ae8974142c0ed15906df4fdf8a81c945e6d5bd79d88984807e  css/129-nutrition-kitchen-planner-e48.css
f8549e9ba8291092cbdc00431e090d065bdf3d399a1252672580e112e12a1ce7  css/13-v31-persistent-training-css.css
929fe9fe7751467586efe85c56c630f6522c5eed874317bb28a4730baa4c1c16  css/130-nutrition-kitchen-portions-e49.css
5c3453f57f919fd52b46bfaec19213d0941b5dabee19d4bee4ac96ab4ff748a8  css/131-nutrition-kitchen-shopping-handoff-e51.css
9c435daea5c6f8d07285a0a91cdde9c481adec1841722fa987903a3ac215bbb5  css/132-nutrition-recipe-preparation-pantry-e52.css
cbaead9d486d04e641c86606c53526eb78f85c134d99ea5c0b50bba15edd3d08  css/133-nutrition-recipe-quality-e53.css
99cd1c5a1709d47e18df8c6007fae013d60615bcd8f6a5614253d23acc787a9e  css/134-nutrition-food-quality-e54.css
fb4eaa1c5eb311138ac8abf0a3c69b35325bf4891fac1af5b0435d4cce199655  css/135-nutrition-quality-workbench-e55.css
2c4bacbe580fc6673ece955098cdfb1eadfffdbf84fc524d41c425906c58267a  css/136-nutrition-verification-review-e56.css
0ac4f0063c9cdd46482553b5569a5a245f1a07aa5e275e494a07209b1d98116d  css/137-nutrition-label-transcription-e57.css
4d4f3925b84963b569c97a53dd83d401f74a7469b72579881cb3f7581a273c1a  css/138-nutrition-food-quality-history-e58.css
bdf3eaad8041f08a75f3b700dc305746533ed3d9dc5ee2a03693562889d0cdfc  css/139-nutrition-food-quality-history-pagination-e59.css
394f0b871bae88e03437574c8b6b0b215f8e1d5d452ecb811fad3caf168e2fd6  css/14-v32-final-layout.css
fc450f74a61a82764e66692872daf7408f1fbf7ae03c6399c53cafa50363c623  css/140-nutrition-dashboard-e63.css
1c8b16c9dd3b711f3c7be58d7fbb8cf7a1c0c9e637851a35d77bbde80e369a9c  css/141-nutrition-meal-details-collapse-e64.css
00bb0cf9d203bdf8ae1142d65e925722d3214c6425913330411b992048dad4d4  css/142-nutrition-meal-editor-controls-e65.css
4364ed50d08bb9c4f337f54872ea0aff927023be251902173825853405e9962c  css/143-nutrition-consumption-summary-e66.css
be9308a01c85b98e201248393296b1503d1b92b3754dce678da9301512cbf970  css/144-nutrition-food-entry-simplification-e67.css
9d626d39537e4216d841d765ceb52c2bdb9e3c24203f758e37bf4be62f403aa9  css/145-nutrition-catalog-quality-details-e68.css
a48f751908999e42bf923e8eb22200d1ca4463113975521602457d95e197e445  css/146-nutrition-final-feedback-polish-e71.css
d9f36260967a2dbdb0e3d0ca195ed03ed642b172c414c8aa00f49b44bd4765e9  css/15-final-single-floating-nav.css
5784d4afdfad9b91af3b45c0d4cb94949d65d1dc9cbde2b4e0f57d20ae9c6e9f  css/16-v33-section-isolation.css
64247051abbc9e993dfd89efeb9776a7e062172f4ede3c1b06e349ec84158d60  css/17-v44-home-only-fix.css
cb6c6d93e2affbf58f75798ba9157943e34ce3d78e5d1926371a710bd98dc40d  css/18-v48-training-actuals-style.css
22f22a455a3b18b7779f50189a50741993d3f121b6b829b46fe4aa2167205c33  css/19-v49-training-cancel-comparison.css
d6eb7151b108cbbcd394289966ccbb344e62bc88e6054f833db11bf28cd55966  css/20-v54-template-style.css
74c1fb74e50c9a7dfa6bd341e73c52b08669ceec20835cef525ba80ea7dca8ed  css/21-v57-focus-task-style.css
ede15ea5e48f7e15a95f9b818b65c5a0e71240f72fbe0cac4778def0ffb8e4dc  css/22-v58-training-input-fix.css
d63fb79d7613abf2f663b94e58a6be2e4943d4f936234c76734d902fb3295806  css/23-v58-persistence-fix-style.css
c9d0c41934a21cb0470b989eb8b8e93f6f4b55017a9d637c32894ae338300a0b  css/24-v59-training-editor-style.css
df240e0eecd9a893d74bee085d4bea1145cf37bd7278427723270e0cfd6c2ef4  css/25-v60-training-fixes.css
5b58ebfed26a8b7a23a21cdfe2a1c857f640352e7aedc4096999b4eabb7e3564  css/26-v61-training-series-fix.css
b9f18f775228918c6a15cd2dd53b276199771a99056f993abd3fbf6830466785  css/27-v62-productivity-style.css
138efe7611296eb098e98874f860ea9df8aeb1837249905075f50b5c94def75e  css/28-v63-progress-metric-style.css
094b0423b984ba3d1612d0d33717ee1d1b49bb5deff9d044c882635b3e2e9be7  css/29-v78-training-finish-style.css
30c545d226f89a0b0523acaa99b8c496860d2656330d05eeb6c0baf45ec15421  css/30-agenda-structure-guard.css
918a1134931e5bac4a892dfc99d89177b932baa1bbf379cc78cfc59f75046133  css/31-v33-upgrades-style.css
e13942c3658e65f91621d58c00005cce2ad477fb123b2d05061ab234a843925b  css/32-v34-upgrades-style.css
b649775f9b78175b914aaa72d1f3e8d91d5e884fa8e2523f1c664688034e64a8  css/33-v35-upgrades-style.css
49540e75c3754814edb24739a12074750666dca438f99fd0b264b2c8e1fd9df4  css/34-v36-enhancements-style.css
e31931e6eecaf28d09ce1064d49bd3dec0c5436b59fc0bf7481f86e981b5e8fc  css/35-v37-advanced-style.css
0285456714e0c43d2e6d4e531c2d69962131b777805713ee31d892243030e971  css/36-v38-productivity-style.css
2a05f6e810aaefae0038b60fbb536d5657a7c3ae4525f7e58c486687507d6e8c  css/37-v39-sync-style.css
e5dc9ebef3fd52ad9e7374da035ac28fb50f0e50ae1056829b1b43d503ae7864  css/38-v40-smart-style.css
5e156f31c3cf8453fbcc78e42dc50381229fe38e4c23051aff85a35bafcc7f2b  css/39-v41-productivity-style.css
a42f3ad1254b142e7fb5e61fc353d2055c9c9aa3bd57773d0fadfae5d7f20305  css/40-v42-desktop-nav-enhancement.css
7e9387d79059502e952c9dcbfd6a3b9b5bf76ed7927fe305d5934595a487ef1d  css/41-v44-suite-style.css
04ecf3196ecac86680e9baa0ce46333a67a0a51d3cf7dd837c29e93d08109272  css/42-v45-productivity-style.css
ee846bb1a392921f35d85bbf0fafaa7ed4f2ab846994e366faed772c89351ca8  css/43-v46-timeblock-style.css
13474846dba8f0513c5920b5912c4f4440ab6113fddf3a8aca73db4038c4549f  css/44-v47-training-reps-style.css
7a21a01a5cca9122475f35076c5ebabd9dd7a9cefff42ad669bbcc08150efaae  css/45-v50-upgrades-style.css
a1183117a1bc1f22951ea3b35a99b52599f3b75e22832149f92e0117312dada1  css/46-v51-training-insights-style.css
a1f70063a670211df72009e18713f9bb97179a31994dd9fd917970e7a273314e  css/47-v52-training-progress-style.css
df42af5cf603816cd0bc29b78301c975608d626becc9e917a60e95d00d5a3177  css/48-v52-dashboard-style.css
65441079512904074e123a10dd1881b7e770ee32e02199ca2d8119b7dc7fbfd7  css/49-v43-planner-style.css
caf6f6920172fcdc332c537532265a00bbb831925b7776092e489ded1aabf24b  css/50-v52-workout-enhanced-style.css
8ede387b7212428cc6d0dbe15742262055a6fa79040e459df5aaeea811aa6818  css/51-v53-home-planning-style.css
dfc96f068ba6ab2da4e41d54c1cc54af824642c654271eb8ba0a4583d85f9e28  css/52-v55-upgrades-style.css
27abf30010e62fe2542864bdc729e21dca90cd51cfad5226c32aa0cf3169e8b1  css/53-v56-focus-insights-style.css
f5c14fe5a52dfd878d87abc8fb4ed0777081fe617eb714eedf2a5d1ef1d26fc1  css/54-v64-stability-hardening.css
8da83ef433256b4a8ec8c127a72dc4fe0415b7cb994bed195c2796b8bafca378  css/55-v87-personal-suite.css
4bd6c2510248f9c6706b40b186690723d139cf81202dca67a67ac894595f970d  css/56-v89-weather.css
bd1f8bddb3db3a6a68fbb5576184e05e0c58498ceaed6653fe6cb00c8427e952  css/57-v93-training-insights.css
2e2049496bf89d2ae695cb6343835b870bd969995c72ff9d6c3d7cdf42c750ee  css/58-v94-rest-tracking.css
9329e3d1a6a6dbad7d57341c35b04584b71e3b1c9930c6cf17ed55fa74899141  css/59-v96-training-final.css
f2125794a00982d205cf4a32a8b6b2333d2face3689c2b526da8762efd429b24  css/60-agenda-final-enhancements.css
3d2c1e0411214fa1aab59d0f97f649ff47fd8430b599d8a02efc5ecf1a0af346  css/61-v98-stability-improvements.css
9d1d2f7ba76f6107b5a6803568a70cf3a7043d96c585fbe6ebe1f2e455a8b790  css/62-training-collapsed.css
c42cb980c4a13ac7491eb8369e0b465f6ae54e114f6a9a3065d0d2151d0fc972  css/63-training-view-compact.css
4e47651cf05032fca55476f40e65a20a86ac41a731faab88500952882fb240ba  css/64-training-hide-home-summary.css
3f69d3c2bd1b96b70db8af80df01805ccf6f5782a992f6e5ea4a595a6397095c  css/65-training-stats-repair.css
82ca1b3c0ff2d57a3c0e1aa356df6fba797a9fff68771397d2fac7b4d509e57f  css/66-home-practical-summary.css
d7e09de0f73259bf83b5f933db0d7083be9c7beaf017d9b628f0e7b9625231b3  css/67-nutrition-daily-summary.css
57463025fcf441616d3f978edac6eaea97e0e73d05fb6aebbe1671e30d05a05b  css/68-nutrition-food-catalog.css
092e39d3453e215b8fcb5251ded25bfabae69686c3dccbecebcd9aea6a8017b3  css/69-nutrition-professional.css
18bcd4b40e97a723d00fc8a8492bc275ce047df995d4c8f315a8312d22326113  css/70-nutrition-autocomplete.css
90215e22d304644b029ee79af01261d800ae57fc2234cae94b547a5a3494ff92  css/71-nutrition-consumption.css
6cc55f733ef3f39f70a45f1e12444bfaa487138153d37e8f70d5de6ddd1df988  css/71-nutrition-meal-order.css
6e5f59abf862dcb9cf3da7ed7fec1d2dc79dc403e74d0ce73bbc5534b94cc7c1  css/72-nutrition-meal-builder.css
1efdc002757dc9a3f1e49ae00a87a766ceec4121befbeff58f51932d953bba84  css/73-nutrition-stage1-summary.css
d275d9a57b4ff93a622e7f9aff260e78d7e432f62b740f17410ee889c4c39da2  css/74-nutrition-quick-access.css
c9168a4754144c0b2400ed9c757fc738723c407ecb6be1f1cc97ea193b4c8ace  css/75-nutrition-data-protection.css
f8e82647970ad621780e71c26cfa000489d87b5e1e78395b7c905e76a910aa88  css/76-nutrition-advanced.css
5ec51023f6dcc74c8eb9a69fea6985fc0bbc7852c7f04f2868872667dd634a44  css/77-nutrition-stage5-polish.css
2d1c4e33abc16b29a5e7bae4ad4270ed9675f26603ed09a2d389950b77acaacc  css/78-nutrition-food-entry.css
873b70611d8e4aead3c4d4776fcded827ae905355955e351e65d5314305921ed  css/79-nutrition-units-preparation.css
8fc297c3cb4304a7206652d964d89fa6a5e3b5a44789784b2a680978242376ab  css/80-nutrition-routine-tools.css
4a6010b34d8d070c0e889dfe30fe4c13e18c04f93263266237abf178f16c0db5  css/81-nutrition-accessibility-final.css
3b387115a89df73078add67c7004471a9d5267171d1797145abdb40e815c6f10  css/82-nutrition-final-audit.css
9fa73613041406f048cc26590cd58f2a6d1c28c624da4f90755015d0d8cf92e7  css/83-nutrition-week-planner-shopping.css
0b8608e01977781809fbafd15fa7ee7f0a3533296e38b7a3e7c7958bfc0dc618  css/86-nutrition-week-plan-editor.css
100b18c45f4b6f2f692c3b2b4832e0848b2b6393cfb619dd936cebc06e981b33  css/87-nutrition-barcode-scanner.css
0c495226be9dcb62f8d5cf783675e92bada3cb699c099ba1eb84a44c60e2afd3  css/88-nutrition-quality-report.css
6fe0b2679e80a20949e1cbbdc63d0477fa343e375d545c56bba3c76158e3e1c0  css/89-nutrition-pantry.css
f0c8207e69b6914ecf06a54e0ef7da59289dcd2622a6d7af67aa59705819d5a2  css/90-nutrition-mobile-e6.css
51ddd80526f79d1298069d43bd0130eace29baca339c9352e2ca3b14020a51c5  css/91-nutrition-quick-registration-e7.css
8f40579ea939e2de236a6dbe51849e1f07e66567b8dd7eafe84041bc9a43ad27  css/92-nutrition-professional-finish-e10.css
bb29a28391699e11deb9a75bef01b254d0c9fdc573df521adfbe4790d3d9f043  css/93-nutrition-premium-dashboard-e11.css
5bb279a4e358438a15af273a9d457496357b353f6b73b2678ad0956d6d0ac927  css/94-nutrition-browse-filters-e12.css
8a0dc56938ef2509c13b22759d2e331a35cd047537e6991e03647e914c8a5735  css/95-nutrition-guided-layout-e13.css
2800315f2980ebb55ac372c24771b12167edb98ec0e2ab20d3cb21ad9fb554c5  css/96-nutrition-feedback-states-e14.css
f564abfd4ef0a397fefd0ebf93d3fec5264410549b2bdaa566a0775f3e25acd0  css/97-nutrition-task-hub-e15.css
0b2989b4934b570882d0244cafa156dd09efb2d63b72bfeb324cdd5f8f63e6fc  css/98-nutrition-meal-cards-e16.css
6452a242ce75e9379f13d49b12da096b58fa9f33c3213fb7674d5e2fc584f5b3  css/99-nutrition-microinteractions-e17.css
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
942f4743a7174c24fc43c03e65bff890cab054f2158c8d9250b25483a4f4ebc0  sql/39-nutrition-production-audit-e60.sql
f808f0e02ae9017dac9206676e8657df52b3adeaaab3603b1616bf796c62d125  sql/40-nutrition-shopping-sync-transaction-e61.sql
0d5bde9f98666b48a928e9bbc98d94044def028b2b7bdee2288a34615a3e34e5  sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
9fd261d0a7ecb13820592f6895ea6d3c29fda0dc72695544bd7ffbe24ed38978  sql/README.md
```

---

## E71-PROTEGIDOS.sha256 (manifiesto histórico E71)

```text
369ba878780bc372bf36b8f36ea49d9e08540be2fa27dbf3f4238321c5ba0e34  js/00-v58-persistence-fix-note.js
be6cc8b8df0c4a927f31bcdc2de4f8b89de1945dafcabc08f7d9c2d799923ac6  js/01-v59-training-editor-fix.js
bba48d5b2f6364bf65cad88222f9e3082ced40dfa98c877cce16f791086f6bff  js/02-v61-training-series-fix-script.js
27884e785bbeb485f09acdc233652aaa0c4397f974cea3f4ee26cde5cdfe772d  js/03-inline-script-03.js
e2928b76af4acdb3baa04850f5d41f68adaf88640cde4cdff082e8ba8ae9d74a  js/04-inline-script-04.js
50d846169588945ac0331ddb1789a36b887c7f8d58356f04406df3682987bcf4  js/05-v25-upgrades-script.js
6e1dfd05f92168eb8541d210a8bd45d01ac20af3dcb1c75f9157e736c89cb6a9  js/06-v27-search-portrait-fix.js
061821c841c8fa5d09457e8e41bc12d08244b16a329b8bd948cfe6974764b820  js/07-v31-training-persistence.js
bb562d393f7ab39772d10da64cd18f5ef060374bec42dc19a63277bbc67d3cdb  js/08-v32-section-controller.js
82f64f0ea0f8e8033fade08007bf88400adf9f92e1cf2e06f7192590b0dbb815  js/09-v32-training-guard.js
bf8c1cdf53c7d02cbff3825d2d2940269b1b7928ca2d745399763e64a2876052  js/10-v33-upgrades-script.js
9a53bdf17a7a1a85f1132e058967ee5ae6cc4bc68f4e70b63fb8660dc9c8e67f  js/11-v34-upgrades-script.js
ab3771f4eb83d76c250495076ca7d9be09036a454f6db344d9efdec3a8f19624  js/12-v35-upgrades-script.js
bc09459a59253138c4e70b13071fb5c474755c2335a696fa5e0fb84a6eaefe94  js/13-v36-enhancements-script.js
d63aad364c661420eb7bcf03b07a8cc216defebb084f6d636ffadd3b201710c1  js/14-v37-advanced-script.js
0a97ff9dc72ec6b1a35527f862936c698b3766f18e2d96a43d105da31e381819  js/15-v38-productivity-script.js
08fa0212beec69ed089dfb057a7d837dd960b39a5105622e7ce39f6fe0507ad6  js/16-v39-real-sync.js
26abf5ef1957d125db097406646956710b1076bd55634501d66e9e5373342e72  js/17-v40-smart-and-offline.js
1b511cb3a0b4ab7a3ac75d244c55484657ceda934ea177fb27b748157ecdae36  js/18-v41-action-center.js
e33a6d24a72f72aa6395a62eb48f96ca70324890ce6b7a16551cd75a271b3b5a  js/19-v42-desktop-nav-script.js
f9955e474d27912a4a7e283591de38ad097fad14c7740230e9e7bf866c132a48  js/20-v44-suite-script.js
13d8b3b4ff634564f9a12c42c6f0a9d9dc0860c4d1477b9beb17dfada969ed53  js/21-v45-productivity-script.js
103ef326233e703e126a6571887cfc6ae9966e78738dc4af2e7ea8f820e788a6  js/22-v46-timeblock-script.js
8d0ba0b23c739191af901813a875251e100fbd772a16c586be08cae97be135aa  js/23-v50-workflow-upgrades.js
ce7a908d7ec32840fa9ab0a15c7afe8a6d04776657da17493d1a51393cd64216  js/24-v51-training-insights-script.js
7fa088df7c9e1cb6586bcedaab2ebc367689fc14aa91a574af37611d699a33a1  js/25-v52-training-progress-script.js
1365c3895e966740e1f78ea930fd12d044769badf179d16c6fb9efda9ef7deab  js/26-v52-dashboard-script.js
ca19a6f80a269a224c77b45b58891d1a7025397bbb61bb768ffc13a8329f8885  js/27-v43-planner-script.js
6758004f2ea683df585871cd0a7de4c2b6fce41707475a1a2854d6b741feb9a8  js/28-v52-workout-enhancements-script.js
fe0848a4eb38c2d61c2841a227b4b272556eff4fba6f84e58b2ff8f0c82663e3  js/29-v53-planning-script.js
2fc0deb179a0b97213f4b6429c432f0e2ec05022be07638f4e9a4577725b7ee8  js/30-v54-template-script.js
cfc08a549005a3d3b0b33811003447875782c4e8ecea6fcba7271032649843d9  js/31-v55-planning-upgrades.js
10b2eb7c3997e4fda6f63db453bdff9cec83201cff4064b2f788814c0e95e20c  js/32-v56-focus-insights-script.js
8bd7d5a93e828906783a78a93b4c661ff94c7b18700bc1240d17d00aecd2cf05  js/33-v57-focus-task-script.js
5f8768fe544871361f1fe855595fa4c42f5bc5598196d93c92f8e23cb8a7b859  js/34-v62-productivity-script.js
75186b18eb7dd3ef3c9e0a4fef9d5355f5f6d4343b287b14ea8bceb085df7dd5  js/35-v64-stability-hardening-script.js
2ce18eabc605d510e93246cc038a0c671408a192474f8d77864ba2bebde89c71  js/36-v87-personal-suite.js
8d3231b68e918c4beada87c7338887b6095e7a8bf13423601637c032cf82b761  js/37-v89-weather.js
b0d6c71ace469688c1768035ed03e365470f970b23bfdec2651563f32feb4ae0  js/38-v93-training-insights.js
cf3fdda190bbd9d6fbee15558487f8efaf16f5c503712253b70ac3500076e570  js/39-v94-rest-tracking.js
eb2e465b48b0d0fc2169020f9a4a565439c7d34850123cedb45c4d8b73f88937  js/40-v96-training-final.js
6afd01b5a0c869db5ae37e12b18d3abb41b81ded0a40e1e5a289fdf5211c506e  js/41-agenda-final-enhancements.js
ce634f8e8ef5097b6b15f522b849c74b39b654a5bf86c7f1403c470b98d0f85c  js/42-v98-stability-improvements.js
dc1357f1dfbda9601cd3bd7a7000708920fcb5ff41f13f5b058d6e98b2817af1  js/43-training-collapsed.js
063d1452cdf38b8003d6d74668721f156fac4f0364a8a183d17aa1f884b7f59d  js/44-training-view-compact.js
924fa95dee8a2d2a3b0c2bae2042337814bd12e427f23ec2ad248d5a1fcd9797  js/45-training-hide-home-summary.js
7cf4f8fb5df81ef238564ad24fe84c152e3ccdd60b0b3b4a7c47851e572e5a23  js/46-v98-training-stats-repair.js
9d85585dded3b8a7c2136b3e997b6a05d1400c76776e0a0012f4637192e69de4  js/47-nutrition-food-catalog.js
f92bf7409474c904020eeaa6c0c1ee60b5091f643419d5a7312c3dce179317a3  js/48-openfoodfacts-adapter.js
bae918199adbbcb6880ea4bc0144c8f45293770b98478d07c53da08ad54273b5  js/49-nutrition-persistence.js
a01a3596eb982549aa54f3af9b38c8be5e506b82b723b7d1db4e82222db50cf4  js/50-nutrition-food-autocomplete.js
77fa809dd0e88670fad176d4c8d635e6a1fb43c4a6c63a75061c0378013f32e4  js/51-nutrition-meal-order.js
19cced726add8481aa404a586b38b79b9f8788a65379db4234a727b59d403f92  js/52-nutrition-meal-builder.js
1f24f9b744d54960478bcb2375f55435a7d8f35d41f542bb77576500e274e563  js/53-nutrition-meal-copy.js
d2a89d45623c7ae503df8eef66ad17c140c9d95735810fdda037a5f706087a58  js/54-nutrition-consumption.js
99f5c8a47bad826013121721e012a8fca11fe082cce9a590625376b3b66f5a92  js/55-nutrition-live-summary.js
6064ed068f33b0f1bc414d2a0f882d0633a9240a7588f4a9d339c029e708fdfd  js/56-nutrition-quick-access.js
e8b241660423de07914257ec07f3eac7f69d7e7b88683af7be66edd5b1a0f7a9  js/57-nutrition-account-sync.js
20e1f15d28bcd6751e8e33c22a92e2f59b0f9ebc835a608736a903d04dbafc56  js/58-nutrition-advanced.js
c5886074508d1247034b0a9f077e0561070537f2543d2e120beba4dadfbe7bce  js/59-nutrition-routine-tools.js
eb942b828bc92644493a05c0202bf537711c72095c24b69298dded7eeee3da7c  js/60-nutrition-accessibility-final.js
458cc540b5e7e983cfcfd7df9b5ec1354c8cb9da4cf2878759cd04dbfe58136d  js/61-nutrition-final-audit.js
8fa3529a3544027f4e5c132fa8274b0096e30e0992d049b7b1533a9a6c6d94af  js/62-nutrition-week-planner-shopping.js
acff5544b79a72ac6ef277640fe03a9b5b62aacbb9a9030a475d737dd8d4fe56  js/63-nutrition-week-plan-editor.js
f0d291719529519820a4a7723cd64780d305b74ce8c527327a9cdfe707cadcc5  js/64-nutrition-barcode-scanner.js
91bc3b0219f3199eff0c1197fd34c70f3a7d19cbd5a362f3cb8d6a68a830b8e0  js/65-nutrition-quality-report.js
a9ccf79473e393b20fbc8b6437eac9067633be07debfbc3b37795b583dcb2fb7  js/66-nutrition-pantry.js
fa1c5f87684b1af0d845a81e651eb5fe61139a7f064db2c16fda8f3f56513db1  js/67-nutrition-meal-save-safety-e8.js
960e47d02aaeebc80f1e2a05924d139fa0d1efbb418f63209b1290ea0c2ea574  js/68-nutrition-guided-layout-e13.js
118562a4c99705e5af6a3c823985744ce927cbae143f382fec5bee982637ae55  js/69-nutrition-feedback-states-e14.js
8ebc69983622309380a2d6c67c5ae8150e2b2f391808e9b597ca3d10625537d8  js/70-nutrition-task-hub-e15.js
46783dac0d4704e5dadd7e82db4b31fee7365ecb50b33c70fd02746151144b49  js/71-nutrition-meal-cards-e16.js
41bfa895ff66d202fa65f39e52067f29562c38ef67bcd42db38579fddf11fe74  js/72-nutrition-microinteractions-e17.js
4eb2ffa0cde49aac409984e2eebdc062f33f6e8c32222af62da1a442340d6ccb  js/73-nutrition-view-preferences-e18.js
25aa6ef65471c6035ee2736ae900ace93b168dc715f30aedb40a7b0dc9bbb050  js/74-nutrition-data-integrity-e23.js
7dbed12281555a5de17aabd7b4435b3a395c4bdf0dec733c9a673334b7b0f9fd  js/75-nutrition-safe-editor-e24.js
2d543abb0450305a04c7e768a1b8bbeabc0a324340f4cf2573975de420f8b370  js/76-nutrition-accessibility-e44.js
4ce7b98c49eea36a242dfb398ad257a774ee7155f6c709bb33093cbe52febb34  js/77-nutrition-meal-shortcuts-e45.js
f70a92e1e3a666bb3b24a2da8a541515e7999765aed6ccb2888e1db5c9ff2471  js/78-nutrition-pantry-recipe-assistant-e46.js
2047485b78a642e433132ff702b98ea595406b2744465356252cb5767e2b6db4  js/79-nutrition-expiry-recipe-helper-e47.js
30640cca4a773ad1c6fb19f30e28e3c607d5c55d0d9e3aaf2002613440311208  js/80-nutrition-kitchen-planner-e48.js
bb1ebff7267162d39903528d2cbf01b9e1e1f2ac736add67381a1daf2943c09b  js/81-nutrition-recipe-preparation-pantry-e52.js
26d3e8fe45fd665b5c6160673d509c37ad0a6805ca0238a1654383fdf797905f  js/82-nutrition-recipe-quality-e53.js
8cf3cac4efb9cd41d591808d0d2e1f6d9cdae8520a800fcfb91172424e68b15e  js/83-nutrition-food-quality-e54.js
6979e3b567f4079197dbd6a204d042a8672d539a4208d6602cef2e2a88ccef1e  js/84-nutrition-label-transcription-e57.js
e96bc9646c75220f0cbd969166970dfaa961311100dd87f575da281a55cdf11b  js/85-nutrition-food-quality-history-e58.js
087428eca06ee67e97faf8ac344381c8dae92b4d48877c2022903d8957dd7264  js/86-nutrition-meal-editor-controls-e65.js
a59f2c87e5ae321ca5a5386febe1e47cefc8f9d2a32add610c52b96b5d5e294b  js/87-nutrition-consumption-presentation-e66.js
1dab949e1ed848f188fb10329cfcc9392d43efc6fbbae18104277cb3cb6caaa8  js/88-nutrition-food-entry-simplification-e67.js
8a4c3c12fc8f5fe9d2cb883a17ce87f3cfa9e4f9154ac3b3602f1f19dd675a92  js/89-nutrition-catalog-quality-details-e68.js
646ec971ee621e1618c708b1f279631a58fd13c1109fb85d54e8bcdacb445385  css/00-inline-style-00.css
a0494b70a5ad444fd698e769506b79f37c3f65fa68c08cc987b87eccd86ec1d6  css/01-v22-top-search-style.css
57338e6e2207f42d215200829350b1207a8e75f7197815dea9b7cdf321330364  css/02-v16-settings-style.css
eec54c4d6588d0f0c8d1d7816ed4bede0920b48f7a8de04df1b812332a5320df  css/03-v15-final-fixes.css
9a002ed787b7d0098fe2ad86468aebf23cb5707a7fe37cedb6ce55980c2558c9  css/04-v22-search-fix.css
3aed04dc81e3bcba2d6cd4598894fa14b8bbada06c63559b2269990727bcfd52  css/05-v21-clean-import-style.css
79aaa773d534efbb229cab7b735346e9c1aabaf25d803d6b07ac428113b22894  css/06-v22-focus-remove.css
a4930599c24d5d3d2c97e151b727ac07f2c0ab112ffe61be4d443d6765837d84  css/07-v23-search-professional.css
96277e74b95931bbef03d187de6f0b89df9a12939302514b1e5d55753bcc826d  css/08-v24-upgrades.css
9b3e953a5a0460188ab95daad3d7daa027c7413098c70fe9f772b57ae6610ea4  css/09-v25-upgrades-style.css
0f337af17d159aaddaa652f402e392a3c5c5cd1d523d97ff0e63acf661885748  css/10-v26-final-mobile-fix.css
54db8e9183f436b3ad979f7a6184115949561432ab74681cff22ea801084ea9d  css/100-nutrition-view-preferences-e18.css
c3d2e6379893aacafd9240931d1fab4e8543c73cc949223a398cad6abb2f4026  css/101-nutrition-visual-consistency-e19.css
c81d7ce30540d2d0feb88b7798519ebfb4b3d51a7c4d1e0b4f68c9d7a8089483  css/102-nutrition-autocomplete-accessibility-e20.css
3b01503f1d67c2f689308f8b1830a7b8aa00d83d2d701508514dddf303381d0c  css/103-nutrition-workflow-polish-e22.css
a5210372e4253a70c3b59f912e76e13d059b6579f6c965468e4bf29f22387e6c  css/104-nutrition-calculation-integrity-e23.css
f262d45b35d50af0bc14b72e68a3c21f0bb900518bd26d53054be14cce70e9fe  css/105-nutrition-safe-editor-e24.css
f8e302d7b51bc131c866894e070030c3df01f7d4c3d53be8c00fdfb88eaa241a  css/106-nutrition-recipe-quality-e25.css
ef5f4f582c96d0543bf15c16aa6b4c437999ef8c57470a357f4aed4dd0402bc5  css/107-nutrition-shopping-workflow-e26.css
0c846aa523fab5c96ce57da3fb088ecd0477d81f2e1d85d9bc41b54442727236  css/108-nutrition-shopping-review-e27.css
84523bf7d2422838df8b91170d1f0a10497a16da4d2d54648ce4328ee7d2793b  css/109-nutrition-shopping-recovery-e28.css
88e5685a5cc643a52da8330f3945a97cb97a9b6d274e0979f6d3393554b840e8  css/11-v27-polish.css
65a4a89300f65c1d9805ac53f20d47eccb9fa88bf8bed37c5cb70dc5ed9209a0  css/110-nutrition-week-plan-quick-actions-e29.css
187a281c28c16de72c0541e82341f513060e2bee07dda9aafe7af5ab45008239  css/111-nutrition-recipe-portion-adjustment-e30.css
d2bc545d32b00e1ae0b61621e8a8f494692f2c4a141013ea02369ba22649c631  css/112-nutrition-week-plan-copy-day-e31.css
7852a417f32bef1d598514a9f56a75990bf90b0e6eeed010a06e369919b504ea  css/113-nutrition-week-templates-e32.css
ad2fe5d5473b90542445fe02100a4c782e91e4d0943649bfc77b61112954e20b  css/114-nutrition-week-template-merge-e33.css
b4715d39dfb2e33c873358b0d03c7a1d84fc7c9d6335323f65b535dc8645bb37  css/115-nutrition-week-template-management-e34.css
4bbbcf44835f7144f23abb08551f649d247c7ae37955c81c9cd24d45cb1db7d3  css/116-nutrition-week-template-comparison-e35.css
21c4bd83b4df7478512d3281375c9da9c0b970966d338520b9cdd1caaea5af1b  css/117-nutrition-week-template-selection-e36.css
18405447ba7fb955015aa95ae13401ca478183a11f2e8bedf42f60e9b4a803cf  css/118-nutrition-week-template-target-day-e37.css
439f215912af1c0e9f1bab1e0c6bd0bf1691832e51d4516235aeaf286e696ebf  css/119-nutrition-week-template-bulk-target-e38.css
512b5fb858141f8b9b23990f4ff270529236ce4b01c46445199337bb9f561397  css/12-v28-workout-mode-style.css
57646d631c92992fdc149c9a8a4356493075a4c672c74595a074fc6ff13817c8  css/120-nutrition-week-template-change-review-e39.css
86ef1cb89a542a8e97de5ba2a50b05629baa4eee5da92fea2058795ae0ee51eb  css/121-nutrition-week-template-shopping-impact-e40.css
b1257e9a70875eda6169ca25e53124fc781a253a51b3611a5357cdc5ec9ca472  css/122-nutrition-week-template-shopping-handoff-e41.css
405d3750cad42bfc63ae69cc565640a99c5722ff29843c83954c3ebd70a9d50e  css/123-nutrition-week-template-post-apply-impact-e42.css
35af0af7122c29023aac7480860e0bb65e0778c0a0d443ff5ad189fc69961f75  css/124-nutrition-week-template-post-apply-export-e43.css
13098ca16bb0ba6e0ab16abd9185e5149470a6b942ed9731df6b46357a3c48ce  css/125-nutrition-responsive-accessibility-e44.css
8c4c6e37da0f2d029a9d83f894a7254332526864475f3dfea7aaf38af0c08537  css/126-nutrition-meal-shortcuts-e45.css
8e53490f42f150ee1a93f585af9743e00b741ed82d4282e6ca56721f496979a9  css/127-nutrition-pantry-recipe-assistant-e46.css
4398e4bde2fc754701cd268892e65df6d4c9136e90da37d6fa90fe6427ea8b75  css/128-nutrition-expiry-recipe-helper-e47.css
737177f5669fc1ae8974142c0ed15906df4fdf8a81c945e6d5bd79d88984807e  css/129-nutrition-kitchen-planner-e48.css
f8549e9ba8291092cbdc00431e090d065bdf3d399a1252672580e112e12a1ce7  css/13-v31-persistent-training-css.css
929fe9fe7751467586efe85c56c630f6522c5eed874317bb28a4730baa4c1c16  css/130-nutrition-kitchen-portions-e49.css
5c3453f57f919fd52b46bfaec19213d0941b5dabee19d4bee4ac96ab4ff748a8  css/131-nutrition-kitchen-shopping-handoff-e51.css
9c435daea5c6f8d07285a0a91cdde9c481adec1841722fa987903a3ac215bbb5  css/132-nutrition-recipe-preparation-pantry-e52.css
cbaead9d486d04e641c86606c53526eb78f85c134d99ea5c0b50bba15edd3d08  css/133-nutrition-recipe-quality-e53.css
99cd1c5a1709d47e18df8c6007fae013d60615bcd8f6a5614253d23acc787a9e  css/134-nutrition-food-quality-e54.css
fb4eaa1c5eb311138ac8abf0a3c69b35325bf4891fac1af5b0435d4cce199655  css/135-nutrition-quality-workbench-e55.css
2c4bacbe580fc6673ece955098cdfb1eadfffdbf84fc524d41c425906c58267a  css/136-nutrition-verification-review-e56.css
0ac4f0063c9cdd46482553b5569a5a245f1a07aa5e275e494a07209b1d98116d  css/137-nutrition-label-transcription-e57.css
4d4f3925b84963b569c97a53dd83d401f74a7469b72579881cb3f7581a273c1a  css/138-nutrition-food-quality-history-e58.css
bdf3eaad8041f08a75f3b700dc305746533ed3d9dc5ee2a03693562889d0cdfc  css/139-nutrition-food-quality-history-pagination-e59.css
394f0b871bae88e03437574c8b6b0b215f8e1d5d452ecb811fad3caf168e2fd6  css/14-v32-final-layout.css
fc450f74a61a82764e66692872daf7408f1fbf7ae03c6399c53cafa50363c623  css/140-nutrition-dashboard-e63.css
1c8b16c9dd3b711f3c7be58d7fbb8cf7a1c0c9e637851a35d77bbde80e369a9c  css/141-nutrition-meal-details-collapse-e64.css
00bb0cf9d203bdf8ae1142d65e925722d3214c6425913330411b992048dad4d4  css/142-nutrition-meal-editor-controls-e65.css
4364ed50d08bb9c4f337f54872ea0aff927023be251902173825853405e9962c  css/143-nutrition-consumption-summary-e66.css
be9308a01c85b98e201248393296b1503d1b92b3754dce678da9301512cbf970  css/144-nutrition-food-entry-simplification-e67.css
9d626d39537e4216d841d765ceb52c2bdb9e3c24203f758e37bf4be62f403aa9  css/145-nutrition-catalog-quality-details-e68.css
d9f36260967a2dbdb0e3d0ca195ed03ed642b172c414c8aa00f49b44bd4765e9  css/15-final-single-floating-nav.css
5784d4afdfad9b91af3b45c0d4cb94949d65d1dc9cbde2b4e0f57d20ae9c6e9f  css/16-v33-section-isolation.css
64247051abbc9e993dfd89efeb9776a7e062172f4ede3c1b06e349ec84158d60  css/17-v44-home-only-fix.css
cb6c6d93e2affbf58f75798ba9157943e34ce3d78e5d1926371a710bd98dc40d  css/18-v48-training-actuals-style.css
22f22a455a3b18b7779f50189a50741993d3f121b6b829b46fe4aa2167205c33  css/19-v49-training-cancel-comparison.css
d6eb7151b108cbbcd394289966ccbb344e62bc88e6054f833db11bf28cd55966  css/20-v54-template-style.css
74c1fb74e50c9a7dfa6bd341e73c52b08669ceec20835cef525ba80ea7dca8ed  css/21-v57-focus-task-style.css
ede15ea5e48f7e15a95f9b818b65c5a0e71240f72fbe0cac4778def0ffb8e4dc  css/22-v58-training-input-fix.css
d63fb79d7613abf2f663b94e58a6be2e4943d4f936234c76734d902fb3295806  css/23-v58-persistence-fix-style.css
c9d0c41934a21cb0470b989eb8b8e93f6f4b55017a9d637c32894ae338300a0b  css/24-v59-training-editor-style.css
df240e0eecd9a893d74bee085d4bea1145cf37bd7278427723270e0cfd6c2ef4  css/25-v60-training-fixes.css
5b58ebfed26a8b7a23a21cdfe2a1c857f640352e7aedc4096999b4eabb7e3564  css/26-v61-training-series-fix.css
b9f18f775228918c6a15cd2dd53b276199771a99056f993abd3fbf6830466785  css/27-v62-productivity-style.css
138efe7611296eb098e98874f860ea9df8aeb1837249905075f50b5c94def75e  css/28-v63-progress-metric-style.css
094b0423b984ba3d1612d0d33717ee1d1b49bb5deff9d044c882635b3e2e9be7  css/29-v78-training-finish-style.css
30c545d226f89a0b0523acaa99b8c496860d2656330d05eeb6c0baf45ec15421  css/30-agenda-structure-guard.css
918a1134931e5bac4a892dfc99d89177b932baa1bbf379cc78cfc59f75046133  css/31-v33-upgrades-style.css
e13942c3658e65f91621d58c00005cce2ad477fb123b2d05061ab234a843925b  css/32-v34-upgrades-style.css
b649775f9b78175b914aaa72d1f3e8d91d5e884fa8e2523f1c664688034e64a8  css/33-v35-upgrades-style.css
49540e75c3754814edb24739a12074750666dca438f99fd0b264b2c8e1fd9df4  css/34-v36-enhancements-style.css
e31931e6eecaf28d09ce1064d49bd3dec0c5436b59fc0bf7481f86e981b5e8fc  css/35-v37-advanced-style.css
0285456714e0c43d2e6d4e531c2d69962131b777805713ee31d892243030e971  css/36-v38-productivity-style.css
2a05f6e810aaefae0038b60fbb536d5657a7c3ae4525f7e58c486687507d6e8c  css/37-v39-sync-style.css
e5dc9ebef3fd52ad9e7374da035ac28fb50f0e50ae1056829b1b43d503ae7864  css/38-v40-smart-style.css
5e156f31c3cf8453fbcc78e42dc50381229fe38e4c23051aff85a35bafcc7f2b  css/39-v41-productivity-style.css
a42f3ad1254b142e7fb5e61fc353d2055c9c9aa3bd57773d0fadfae5d7f20305  css/40-v42-desktop-nav-enhancement.css
7e9387d79059502e952c9dcbfd6a3b9b5bf76ed7927fe305d5934595a487ef1d  css/41-v44-suite-style.css
04ecf3196ecac86680e9baa0ce46333a67a0a51d3cf7dd837c29e93d08109272  css/42-v45-productivity-style.css
ee846bb1a392921f35d85bbf0fafaa7ed4f2ab846994e366faed772c89351ca8  css/43-v46-timeblock-style.css
13474846dba8f0513c5920b5912c4f4440ab6113fddf3a8aca73db4038c4549f  css/44-v47-training-reps-style.css
7a21a01a5cca9122475f35076c5ebabd9dd7a9cefff42ad669bbcc08150efaae  css/45-v50-upgrades-style.css
a1183117a1bc1f22951ea3b35a99b52599f3b75e22832149f92e0117312dada1  css/46-v51-training-insights-style.css
a1f70063a670211df72009e18713f9bb97179a31994dd9fd917970e7a273314e  css/47-v52-training-progress-style.css
df42af5cf603816cd0bc29b78301c975608d626becc9e917a60e95d00d5a3177  css/48-v52-dashboard-style.css
65441079512904074e123a10dd1881b7e770ee32e02199ca2d8119b7dc7fbfd7  css/49-v43-planner-style.css
caf6f6920172fcdc332c537532265a00bbb831925b7776092e489ded1aabf24b  css/50-v52-workout-enhanced-style.css
8ede387b7212428cc6d0dbe15742262055a6fa79040e459df5aaeea811aa6818  css/51-v53-home-planning-style.css
dfc96f068ba6ab2da4e41d54c1cc54af824642c654271eb8ba0a4583d85f9e28  css/52-v55-upgrades-style.css
27abf30010e62fe2542864bdc729e21dca90cd51cfad5226c32aa0cf3169e8b1  css/53-v56-focus-insights-style.css
f5c14fe5a52dfd878d87abc8fb4ed0777081fe617eb714eedf2a5d1ef1d26fc1  css/54-v64-stability-hardening.css
8da83ef433256b4a8ec8c127a72dc4fe0415b7cb994bed195c2796b8bafca378  css/55-v87-personal-suite.css
4bd6c2510248f9c6706b40b186690723d139cf81202dca67a67ac894595f970d  css/56-v89-weather.css
bd1f8bddb3db3a6a68fbb5576184e05e0c58498ceaed6653fe6cb00c8427e952  css/57-v93-training-insights.css
2e2049496bf89d2ae695cb6343835b870bd969995c72ff9d6c3d7cdf42c750ee  css/58-v94-rest-tracking.css
9329e3d1a6a6dbad7d57341c35b04584b71e3b1c9930c6cf17ed55fa74899141  css/59-v96-training-final.css
f2125794a00982d205cf4a32a8b6b2333d2face3689c2b526da8762efd429b24  css/60-agenda-final-enhancements.css
3d2c1e0411214fa1aab59d0f97f649ff47fd8430b599d8a02efc5ecf1a0af346  css/61-v98-stability-improvements.css
9d1d2f7ba76f6107b5a6803568a70cf3a7043d96c585fbe6ebe1f2e455a8b790  css/62-training-collapsed.css
c42cb980c4a13ac7491eb8369e0b465f6ae54e114f6a9a3065d0d2151d0fc972  css/63-training-view-compact.css
4e47651cf05032fca55476f40e65a20a86ac41a731faab88500952882fb240ba  css/64-training-hide-home-summary.css
3f69d3c2bd1b96b70db8af80df01805ccf6f5782a992f6e5ea4a595a6397095c  css/65-training-stats-repair.css
82ca1b3c0ff2d57a3c0e1aa356df6fba797a9fff68771397d2fac7b4d509e57f  css/66-home-practical-summary.css
d7e09de0f73259bf83b5f933db0d7083be9c7beaf017d9b628f0e7b9625231b3  css/67-nutrition-daily-summary.css
57463025fcf441616d3f978edac6eaea97e0e73d05fb6aebbe1671e30d05a05b  css/68-nutrition-food-catalog.css
092e39d3453e215b8fcb5251ded25bfabae69686c3dccbecebcd9aea6a8017b3  css/69-nutrition-professional.css
18bcd4b40e97a723d00fc8a8492bc275ce047df995d4c8f315a8312d22326113  css/70-nutrition-autocomplete.css
90215e22d304644b029ee79af01261d800ae57fc2234cae94b547a5a3494ff92  css/71-nutrition-consumption.css
6cc55f733ef3f39f70a45f1e12444bfaa487138153d37e8f70d5de6ddd1df988  css/71-nutrition-meal-order.css
6e5f59abf862dcb9cf3da7ed7fec1d2dc79dc403e74d0ce73bbc5534b94cc7c1  css/72-nutrition-meal-builder.css
1efdc002757dc9a3f1e49ae00a87a766ceec4121befbeff58f51932d953bba84  css/73-nutrition-stage1-summary.css
d275d9a57b4ff93a622e7f9aff260e78d7e432f62b740f17410ee889c4c39da2  css/74-nutrition-quick-access.css
c9168a4754144c0b2400ed9c757fc738723c407ecb6be1f1cc97ea193b4c8ace  css/75-nutrition-data-protection.css
f8e82647970ad621780e71c26cfa000489d87b5e1e78395b7c905e76a910aa88  css/76-nutrition-advanced.css
5ec51023f6dcc74c8eb9a69fea6985fc0bbc7852c7f04f2868872667dd634a44  css/77-nutrition-stage5-polish.css
2d1c4e33abc16b29a5e7bae4ad4270ed9675f26603ed09a2d389950b77acaacc  css/78-nutrition-food-entry.css
873b70611d8e4aead3c4d4776fcded827ae905355955e351e65d5314305921ed  css/79-nutrition-units-preparation.css
8fc297c3cb4304a7206652d964d89fa6a5e3b5a44789784b2a680978242376ab  css/80-nutrition-routine-tools.css
4a6010b34d8d070c0e889dfe30fe4c13e18c04f93263266237abf178f16c0db5  css/81-nutrition-accessibility-final.css
3b387115a89df73078add67c7004471a9d5267171d1797145abdb40e815c6f10  css/82-nutrition-final-audit.css
9fa73613041406f048cc26590cd58f2a6d1c28c624da4f90755015d0d8cf92e7  css/83-nutrition-week-planner-shopping.css
0b8608e01977781809fbafd15fa7ee7f0a3533296e38b7a3e7c7958bfc0dc618  css/86-nutrition-week-plan-editor.css
100b18c45f4b6f2f692c3b2b4832e0848b2b6393cfb619dd936cebc06e981b33  css/87-nutrition-barcode-scanner.css
0c495226be9dcb62f8d5cf783675e92bada3cb699c099ba1eb84a44c60e2afd3  css/88-nutrition-quality-report.css
6fe0b2679e80a20949e1cbbdc63d0477fa343e375d545c56bba3c76158e3e1c0  css/89-nutrition-pantry.css
f0c8207e69b6914ecf06a54e0ef7da59289dcd2622a6d7af67aa59705819d5a2  css/90-nutrition-mobile-e6.css
51ddd80526f79d1298069d43bd0130eace29baca339c9352e2ca3b14020a51c5  css/91-nutrition-quick-registration-e7.css
8f40579ea939e2de236a6dbe51849e1f07e66567b8dd7eafe84041bc9a43ad27  css/92-nutrition-professional-finish-e10.css
bb29a28391699e11deb9a75bef01b254d0c9fdc573df521adfbe4790d3d9f043  css/93-nutrition-premium-dashboard-e11.css
5bb279a4e358438a15af273a9d457496357b353f6b73b2678ad0956d6d0ac927  css/94-nutrition-browse-filters-e12.css
8a0dc56938ef2509c13b22759d2e331a35cd047537e6991e03647e914c8a5735  css/95-nutrition-guided-layout-e13.css
2800315f2980ebb55ac372c24771b12167edb98ec0e2ab20d3cb21ad9fb554c5  css/96-nutrition-feedback-states-e14.css
f564abfd4ef0a397fefd0ebf93d3fec5264410549b2bdaa566a0775f3e25acd0  css/97-nutrition-task-hub-e15.css
0b2989b4934b570882d0244cafa156dd09efb2d63b72bfeb324cdd5f8f63e6fc  css/98-nutrition-meal-cards-e16.css
6452a242ce75e9379f13d49b12da096b58fa9f33c3213fb7674d5e2fc584f5b3  css/99-nutrition-microinteractions-e17.css
e646318a28c875cf721c2e12a474acc3e8ad07781aeb4b6c3368b730dc21c808  sql/01-nutrition-food-catalog.sql
dc2ad7b71b3bc6a161b970375360c3d5e099b4bcad3b3ca24019bab1d0db3096  sql/02-nutrition-food-catalog-expansion.sql
9cb6f2fa3ee45031c929b28477bd6abc85927ae87dcaa48a4a3c169f30aeb65d  sql/03-nutrition-food-catalog-large-expansion.README.md
acc58d66a7862fab938e2ba797c09158a8818b97f427e3678f2168334052bd3a  sql/03-nutrition-food-catalog-large-expansion.sql
f6f8875578a5cb606373f201e4770beb84547432ffdbff6f546708eade4026d8  sql/04-nutrition-meal-order.sql
f5f73b1c8b48c1a0b4eeae9a10c437b080b60371bfe1efc031975ce59f2f3479  sql/05-nutrition-meal-item-consumption.sql
f089f9cb61a127bdaf5cafbd09181c31335201f12c29fc1eb8064e093e6eda08  sql/06-nutrition-account-sync.sql
9cbd7d794d8d8980aeb4dadcab43b9892b2ca720a1dfa40e5267387de0df24c8  sql/07-nutrition-advanced.sql
da514a42246b8cffabe6b08a6fe235ad4943fbaae5723de0ff28dfb216249311  sql/08-nutrition-production-hardening.sql
bf41940cde18e0ca229355ccac30942dbe610f2910695895fa31c82dfb1981eb  sql/09-nutrition-audit-readonly.sql
546fc7c4a086f0d99f9054ca31e0a8affba7f731ac5dfea80d4ae1cfafec151e  sql/10-nutrition-supabase-findings-fix.sql
cdc21012160d3e8333835a3bf2d427e0011317958b9f7f46e13b8a5fccf60fd4  sql/11-nutrition-integrity-audit-readonly.sql
90514b15f98cc9970bd26288ac34b374108d4c488b2fe2de265749a59f2d282d  sql/12-nutrition-units-preparation.sql
80b0d750f6a07a7d61897e1e5932bc5346d1f61049591b47c11368315a2cd856  sql/13-nutrition-sync-audit-readonly.sql
c744f1da4396702a650c9365a6759af2be7d9e8527f927474ea0d844d6266eb2  sql/14-nutrition-minimum-privileges.sql
145645070cf5bc389b81156eb0fcfd72b8437e326164002f2a85f8758334e22d  sql/15-nutrition-trigger-function-rpc-lockdown.sql
e9dff77a5e1cb7aab05fe1a4a0b9f3def8d82713cbbee1de24c58f3a9df6e99e  sql/16-nutrition-sync-postcheck-readonly.sql
27a488c6e04b94c6579e38c5a227ebd5f08f9884967b137ac31f67c64578d9f5  sql/17-nutrition-shopping-list.sql
8b4b9894665bdd748c5c18b9bde48784ce6b59e655186e3784d7c9c7327ffcb2  sql/18-nutrition-shopping-list-postcheck.sql
9dfc98ee3cce1e23d67922fc530d0db24caba659542c57da393c3b286c562dc0  sql/19-nutrition-weekly-plan.sql
bc4b002aa707728322a86a633e4ed1653bc13ffe6a75caa1f4b05518a8343c4d  sql/20-nutrition-weekly-plan-postcheck.sql
cf0567a47167ce5d8a96a2ba5302581a3ef00e588a5707296e20bf5e20d39d42  sql/21-nutrition-quality-provenance.sql
154e88b4054245f6d89710d6f4aa2724cf57ea37c35346b6455174f75ef83b40  sql/22-nutrition-quality-postcheck.sql
78c86c330168cd3e3f8a35169699ec0a3674643c6a31bda9c3e4e5c21782ba5e  sql/23-nutrition-pantry.sql
12c448b5f31acc5073d2913517c127925f1550a73d07aa05329abea49f475543  sql/24-nutrition-pantry-postcheck.sql
d9d0ff72a9608755f51881963072f14d8bb2885f88aae548997802e86c4b2070  sql/25-nutrition-recipes-advanced.sql
168f7deb05cb8b06058a86f657ecc24d3f6235d2dcb968c658f007f995909422  sql/26-nutrition-recipes-advanced-postcheck.sql
e28bc20140171209452152c33e66d545296e0bb485daef693bb6843235e2022e  sql/27-nutrition-meal-save-idempotency.sql
938ffa5e357cf7bab4caa456b1fb9bdb3ab1449001e9a3c774d8f5d128ce0630  sql/28-nutrition-meal-save-idempotency-postcheck.sql
b18caa0854b262a011f635dd10fd57c2e78dca56c6d3581845856788edb94d66  sql/29-nutrition-weekly-plan-templates.sql
00180cfe757a2737d6a5ec2f1b726cd92ad825e4d30945069baeac4ab9a31757  sql/30-nutrition-weekly-plan-templates-postcheck.sql
389bc18f5a0b9ea84c59ee8655952f4fb2678d7355cbdd3531a70caae2c3510c  sql/31-nutrition-meal-shortcuts-e45.sql
59822698a5634cf4ae78485631d0e18757f2cc4f4d50b2771e547e6f7ba8bbe1  sql/32-nutrition-meal-shortcuts-postcheck-e45.sql
8d26c04bcc549fe09f9616cfb2d1211989a81334d3fe9277449e27f7ff14b497  sql/33-nutrition-production-security-audit-e50.sql
60c47f9c472c2012a35226ee5891c8106b5f83c9f70184c93f4c613a7fd49ab3  sql/34-nutrition-meal-shortcuts-least-privilege-e50.sql
e54f7b817b77f0c8244cb4803f72815b3d41bbcd507e6aa9759ec09d81d3ff2e  sql/35-nutrition-recipe-preparation-pantry-e52.sql
61b7767b05221a031a612dd9b0f0eb9e9fa22b9da993148ed2d32836b3395dd3  sql/36-nutrition-recipe-preparation-pantry-postcheck-e52.sql
612f40dfeb44a6e5bc653f05caedc5f46530bfa9836a8d6b83b4bac2174334f2  sql/37-nutrition-food-quality-history-e58.sql
a4cf98f391dacc99ec57e4b25f7bdb0762bf29537c262c41ce1cf2ba9cd906ba  sql/38-nutrition-food-quality-history-postcheck-e58.sql
942f4743a7174c24fc43c03e65bff890cab054f2158c8d9250b25483a4f4ebc0  sql/39-nutrition-production-audit-e60.sql
f808f0e02ae9017dac9206676e8657df52b3adeaaab3603b1616bf796c62d125  sql/40-nutrition-shopping-sync-transaction-e61.sql
0d5bde9f98666b48a928e9bbc98d94044def028b2b7bdee2288a34615a3e34e5  sql/41-nutrition-shopping-sync-transaction-postcheck-e61.sql
307fe25d9d4f7638fb1520534e5562e684a0a9af841ceac1c23af5105f1fcbb9  sql/README-05-nutrition-meal-item-consumption.md
efe27fae7342c9bbd0e22711515191da7cff32b191e7968f6bec43aecff3ef68  sql/README-meal-order.md
9fd261d0a7ecb13820592f6895ea6d3c29fda0dc72695544bd7ffbe24ed38978  sql/README.md
```

## E86 — Calidad por ingrediente y recuperación segura de recetas

- Suite Node completa: 424/424.
- Chromium E86: 11/11.
- E85 recetas: 20/20; E84 cantidades: 109/109; E83 alta de comidas: 74/74.
- E71 feedback visual: 80/80; E10: 14/14; E6: siete tamaños de pantalla.
- 278 hashes protegidos de E72 verificados.
- Agrega el detalle de calidad por ingrediente, descarga local de borrador tras fallo de guardado y reintento de búsqueda de solo lectura.
- No realiza nuevas escrituras ni requiere SQL. La sincronización real de Supabase queda pendiente de prueba en la instancia del usuario.

## E86 — Calidad por ingrediente y recuperación segura de recetas

- Suite Node completa: 424/424.
- Chromium E86: 11/11.
- E85 recetas: 20/20; E84 cantidades: 109/109; E83 alta de comidas: 74/74.
- E71 feedback visual: 80/80; E10: 14/14; E6: siete tamaños de pantalla, incluidos diálogos de 320×400.
- 278 hashes protegidos de E72 verificados.
- Agrega detalle de calidad por ingrediente, descarga local de borrador tras fallo de guardado y reintento de búsqueda de solo lectura.
- No realiza nuevas escrituras ni requiere SQL. La sincronización real de Supabase queda pendiente de prueba en la instancia del usuario.

## E87 — Auditoría previa a producción de Alimentación

- Añadidos `sql/42-nutrition-production-security-audit-e87-readonly.sql` y `sql/43-nutrition-production-integrity-e87-readonly.sql`.
- SQL42 consulta catálogos de PostgreSQL, RLS, políticas, grants y funciones; SQL43 cuenta relaciones cruzadas y posibles claves duplicadas mediante una tabla TEMP de sesión, sin modificaciones permanentes.
- La revisión estática identificó E87-F01 (carrera potencial de cambio de cuenta en el controlador compartido), E87-F02 (creación de recetas sin clave idempotente), E87-F03 (bug histórico `acldefault` en SQL39) y E87-F04 (cola offline parcial).
- La ejecución contra Supabase real y las pruebas autenticadas con dos cuentas siguen pendientes; no se declara la instancia certificada hasta recibir y revisar los CSV de SQL42/43 y completar el protocolo manual.
