# E87.3 — Prueba manual de dos cuentas y cambio de sesión

Usar exclusivamente staging y dos cuentas propias/de prueba. No introducir ni compartir contraseñas, tokens o credenciales.

## A. Aislamiento básico

- [ ] Cuenta A crea un alimento personalizado, una comida, una receta y un elemento de despensa con identificadores de prueba.
- [ ] Cuenta B inicia sesión en otra ventana/dispositivo.
- [ ] B no puede ver ni buscar los registros privados de A.
- [ ] B no puede editar ni eliminar esos registros de A mediante la interfaz.
- [ ] B crea registros propios; al volver a A, los registros de B no aparecen.

## B. Cambios de sesión durante operaciones

- [ ] Con A abierta, iniciar una búsqueda o lectura de biblioteca con respuesta demorada.
- [ ] Antes de recibir la respuesta, cerrar sesión e ingresar como B.
- [ ] Confirmar que el resultado de A no aparece ni se guarda en el estado visible de B.
- [ ] Repetir con una consulta de comidas/recetas y con una operación de carga del panel.
- [ ] Cambiar A→B→A durante una consulta y comprobar que solo se muestra el resultado de la sesión vigente.

## C. Guardado y recuperación

- [ ] Crear una comida y una receta con varios ingredientes en A.
- [ ] Desconectar la red antes de guardar y confirmar que la interfaz no presenta éxito falso.
- [ ] Reconectar, revisar si el servidor llegó a recibir la operación y evitar reintentos ciegos.
- [ ] Confirmar que no quedan registros duplicados.
- [ ] Repetir una sincronización de plan semanal/lista de compras desde dos dispositivos y confirmar idempotencia.

## D. Entrenamiento como regresión protegida

- [ ] En A, abrir Entrenamiento y consultar una rutina y un registro propios.
- [ ] Cambiar a B mientras una lectura está en curso.
- [ ] Confirmar que no se muestran registros de A en B.
- [ ] Volver a A y verificar que rutina, registros y acciones siguen funcionando.

## Evidencia que se debe compartir

Compartir solo resultados PASS/FAIL, texto de errores y CSV de SQL48. Ocultar correos, IDs personales, JWT, API keys y cualquier dato de salud/alimentación identificable.
