# AgendaFICH — E73: sistema de diseño unificado

## Alcance implementado

E73 agrega `css/147-design-tokens-e73.css` y lo carga desde `index.html` después de las hojas existentes. La nueva hoja define una nomenclatura centralizada `--af-*` para:

- Paleta de marca y colores semánticos de éxito, advertencia, error e información.
- Superficies, bordes, texto y foco para tema oscuro y claro.
- Familia, escala, pesos y alturas tipográficas.
- Espaciado, radios, tamaños de controles y sombras.
- Duraciones, curvas de transición, capas y anchos de contenido.

## Compatibilidad y protección

- El tema continúa controlado por `body.light` y por el mecanismo de preferencias ya existente. No se añadió un segundo controlador de temas.
- Los colores de superficie principales se derivan de las variables base `--bg`, `--card`, `--card2`, `--line`, `--text`, `--muted`, `--blue` y `--blue2` de E72.
- E73 no cambia la tipografía efectiva, los componentes ni los estilos heredados: por ahora declara tokens para que las etapas siguientes puedan consumirlos gradualmente.
- No se modifican JavaScript, SQL, consultas, eventos, persistencia, Supabase ni identificadores HTML.
- Se conserva `E72-PROTEGIDOS.sha256` como manifiesto de protección de la base. La prueba E73 verifica los hashes de todos sus archivos.

## Validación

Ejecutar desde la raíz:

```bash
node --test tests/*.test.cjs
python tests/e73_design_tokens_browser_audit.py
sha256sum -c E72-PROTEGIDOS.sha256
```

La auditoría Chromium comprueba disponibilidad y resolución de tokens en temas claro/oscuro a 320, 390, 768 y 1366 px. Es una fixture estática: no prueba una sesión real ni la conexión de Supabase.

## Próxima etapa

E74 podrá aplicar los tokens a componentes generales en grupos pequeños, empezando por componentes aislados y verificando regresiones después de cada grupo. No se deben hacer reemplazos globales indiscriminados ni alterar selectores usados por JavaScript.
