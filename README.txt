ARTIFACTOS DE PRUEBA — PAQUETE COMPACTO
=======================================

Los informes JSON/CSV de las auditorías se conservan en esta carpeta.
Las 161 capturas PNG que se generaron como resultados visuales se separaron
del paquete principal para reducir su tamaño. No son recursos usados por la
aplicación ni datos de usuario.

Las capturas originales se incluyen, manteniendo sus rutas relativas, en el
archivo externo Evidencias_Visuales_E87_11.zip.

Para regenerarlas, ejecutá el script de auditoría de navegador correspondiente
desde la raíz del proyecto. Los scripts crean de nuevo los directorios/archivos
PNG. Se requiere Python, Playwright y Chromium según cada auditoría.

Los informes JSON conservan sus resultados y pueden mencionar los nombres de
las capturas originales, que están disponibles en el archivo de evidencias.
