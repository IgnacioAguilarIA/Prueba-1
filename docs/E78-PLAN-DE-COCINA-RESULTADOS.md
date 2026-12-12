# E78 — Plan de cocina: resultados visibles y filtros

## Objetivo

Hacer que el resultado del Plan de cocina sea más fácil de interpretar sin reemplazar el cálculo de E48/E49 ni modificar recetas, despensa, compras, autenticación o sincronización.

## Cambios visibles

Se agrega una extensión aislada:

- `js/92-nutrition-kitchen-results-e78.js`
- `css/152-nutrition-kitchen-results-e78.css`

El `index.html` incorpora las referencias a esos dos archivos. Los módulos existentes permanecen sin cambios.

Cuando E48 presenta un resultado válido, E78 incorpora:

1. **Recetas:** cantidad de recetas seleccionadas que participaron del cálculo.
2. **Totalmente cubiertos:** cantidad de requisitos de ingredientes medibles que la despensa cubre por completo.
3. **Faltantes:** cantidad de ingredientes agrupados que todavía requieren compra.
4. **Por revisar:** cantidad de ingredientes cuyos datos no permiten establecer una necesidad fiable.
5. **Cobertura de la despensa:** proporción de requisitos medibles totalmente cubiertos respecto del total de requisitos medibles. Se expresa como `cubiertos / requisitos medibles`; no representa porcentaje de calorías, gramos consumidos ni cobertura parcial de cantidades.
6. **Filtros:** Todo, Faltantes y Por revisar. Cambian únicamente la visibilidad de las filas ya calculadas.

## Alcance técnico y protección

La nueva extensión observa el área de resultados que genera el Plan de cocina existente y lee el resumen/listas ya renderizados. No implementa otro cálculo de stock.

No escribe en:

- inventario o lotes de despensa;
- recetas o ingredientes de origen;
- lista oficial de compras;
- Supabase, `localStorage` o `sessionStorage`.

No realiza llamadas `fetch`, RPC ni consultas de red. Tampoco referencia Entrenamiento.

La lista oficial mantiene su comportamiento anterior: la integración con compras sigue exigiendo la vista previa y confirmación del flujo existente. Copiar o descargar un resultado del Plan de cocina no equivale a confirmar una compra.

## Corrección de auditoría E49

La auditoría E49 anterior contenía lotes de ejemplo con vencimiento en octubre de 2026. Al ejecutar la prueba el 10 de diciembre de 2026, dichos lotes ya estaban vencidos y el sistema los excluía correctamente. La prueba esperaba que siguieran disponibles, por lo que producía dos falsos negativos relacionados con faltantes y texto copiado.

En E78 se renovó el fixture con lotes vigentes de fecha futura y se agregó un lote de avena vencido, de cantidad deliberadamente alta, para verificar que no se compute. También se retiró un intento ineficaz de modificar una fecha en un objeto congelado. No se cambió la lógica de inventario de la aplicación.

## Verificaciones

- Auditoría de navegador E78/E49: 41/41.
- Auditoría de regresión del Plan de cocina E48: 18/18.
- E45: 20/20.
- E46: 17/17.
- E47: 20/20.
- E51: 17/17.
- E52: 17/17.
- Suite Node: 375/375.
- E76 visual: 50/50.
- E77 visual: 66/66.
- E71 visual: 80/80.
- E6: siete tamaños de viewport y diálogos móviles; PASS.

Las pruebas usan datos ficticios y proveedores simulados. No son una prueba de Supabase real, RLS ni sincronización entre dos dispositivos.
