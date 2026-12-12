# Checklist manual E86 — recetas

Realizar en una copia de prueba, con una cuenta no productiva si es posible.

## Detalle de calidad

- [ ] Abrir el editor de recetas y comprobar que el detalle por ingrediente aparece plegado.
- [ ] Desplegarlo y revisar origen, calidad, preparación, unidad y equivalencia de cada ingrediente.
- [ ] Comprobar un alimento propio y uno del catálogo.
- [ ] Comprobar un ingrediente con nutrientes incompletos.
- [ ] Comprobar un ingrediente sin equivalencia de peso.
- [ ] Verificar que `Verificado` se entienda como revisión del usuario, no como certificación externa.
- [ ] Confirmar tema claro y oscuro.

## Búsqueda

- [ ] Forzar un fallo de búsqueda y comprobar que aparece `Reintentar búsqueda`.
- [ ] Pulsar el reintento y confirmar que delega en la búsqueda habitual.
- [ ] Comprobar que el botón queda deshabilitado sin conexión.
- [ ] Confirmar que desaparece cuando la búsqueda vuelve a un estado normal.

## Recuperación de un borrador

- [ ] En un entorno de prueba, simular el estado de error de guardado.
- [ ] Confirmar que el editor conserva el borrador.
- [ ] Descargar la copia JSON local.
- [ ] Abrir el archivo y verificar que incluye la receta, ingredientes, fecha y aviso de que no confirma el guardado remoto.
- [ ] Revisar `Mis recetas` antes de repetir manualmente el guardado para evitar duplicados.
- [ ] Confirmar que E86 no hace un reintento automático de escritura.

## Regresión

- [ ] Crear, editar y guardar una receta mediante el flujo original.
- [ ] Agregar alimentos propios y del catálogo.
- [ ] Verificar unidades y equivalencias.
- [ ] Confirmar que el historial E58 siga disponible.
- [ ] Confirmar que Entrenamiento y las otras secciones no se modificaron.
- [ ] Probar en celular y escritorio, en claro y oscuro.
