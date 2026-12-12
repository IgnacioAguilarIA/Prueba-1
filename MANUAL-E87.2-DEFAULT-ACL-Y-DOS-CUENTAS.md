# E87.2 — Prueba manual de dos cuentas (staging)

Usar dos cuentas de prueba A y B. No compartir contraseñas, JWT ni claves. Antes de empezar, confirmar que existe un respaldo reciente.

## A. Datos privados de Alimentación

1. Iniciar sesión como A y crear un alimento personalizado identificable como `E87-A-<fecha>`.
2. Crear una comida y una receta que utilicen ese alimento.
3. Agregar un registro de consumo y, si se usa en staging, un plan semanal y un elemento de despensa.
4. Cerrar sesión y entrar como B.
5. Confirmar que B no puede encontrar ni abrir el alimento, comida, receta, historial, plan o lote de A desde la interfaz.
6. En DevTools/Network, verificar que las consultas de B usan su propia sesión. No copiar ni compartir los tokens.
7. Volver a A y confirmar que sus registros siguen presentes.

## B. Prueba negativa de propiedad

Con cuentas de prueba y solo sobre datos de staging:
1. Identificar un ID de prueba creado por A.
2. Desde la sesión B, intentar una consulta por ese ID usando el endpoint ya utilizado por la aplicación.
3. Resultado esperado: ninguna fila de A debe ser devuelta ni modificada. Un `200` vacío o una denegación apropiada puede ser válido según la operación; lo importante es que nunca aparezcan datos ajenos.
4. Intentar actualizar/eliminar desde B el ID de prueba de A. Resultado esperado: cero filas afectadas o denegación.
5. No hacer pruebas de truncado ni operaciones destructivas.

## C. Cambio rápido de cuenta

1. Como A, abrir Alimentación y comenzar una búsqueda/carga que tarde lo suficiente para quedar pendiente.
2. Cerrar sesión antes de que termine y entrar como B.
3. Repetir con recetas, biblioteca de alimentos y carga del panel.
4. Resultado esperado: ninguna respuesta iniciada por A debe poblar la pantalla, caché, contadores o borrador de B.
5. Repetir al revés (B a A) y después de refrescar la página.

## D. Sincronización entre dispositivos

1. Iniciar sesión como A en dos navegadores/dispositivos de prueba.
2. Crear una comida o receta en el primero.
3. Consultar el segundo después de la confirmación del servidor.
4. Modificarla desde el segundo y verificar la recuperación en el primero.
5. Repetir con un plan semanal y una lista de compras, confirmando E61.
6. Cortar la conexión solo en staging y observar que la aplicación distingue claramente pendiente/no confirmado de guardado confirmado.

## Criterio de aprobación

- B nunca ve ni modifica los datos privados de A.
- Las respuestas asíncronas de una sesión no contaminan la sesión siguiente.
- Los datos aparecen en el segundo dispositivo solo después de confirmación del servidor.
- No se generan recetas, consumos o movimientos duplicados al repetir una operación.
- Los mensajes de error no afirman que una escritura se guardó si el servidor no lo confirmó.

Registrar por cada paso: `PASS`, `FAIL` o `NOT_TESTED`, el navegador, y una descripción sin datos personales. Si un control falla, detener la publicación y guardar la evidencia sin modificar las políticas en caliente.
