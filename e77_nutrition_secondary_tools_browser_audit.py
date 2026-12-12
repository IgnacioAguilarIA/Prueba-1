#!/usr/bin/env python3
"""Auditoría visual E77 de herramientas secundarias de Alimentación.

Carga el HTML y todas las hojas CSS reales del proyecto, elimina JavaScript y
usa fixtures ficticios para probar el puente de tokens en ambos temas. No inicia
sesión, no ejecuta operaciones de inventario y no accede a Supabase.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tests'))
import e6_mobile_viewport_audit as e6  # noqa: E402

ARTIFACTS = ROOT / 'tests' / 'artifacts' / 'e77'
ARTIFACTS.mkdir(parents=True, exist_ok=True)

FIXTURE = r'''() => {
  const panel = document.querySelector('#nutritionPanel');
  panel.classList.add('v32-section-active');
  panel.style.display = 'block';
  panel.insertAdjacentHTML('beforeend', `
    <section class="e48-kitchen-planner" aria-label="Planificador de cocina de ejemplo">
      <details class="e48-kitchen-disclosure" open>
        <summary><span class="e48-kitchen-summary-title">Planificar varias recetas</span><span class="e48-kitchen-summary-subtitle">Herramienta de ejemplo</span></summary>
        <div class="e48-kitchen-content">
          <p class="e48-kitchen-intro">Seleccioná recetas y cantidades para preparar.</p>
          <div class="e48-kitchen-controls"><label>Porciones<input type="number" value="4"></label><button type="button" class="nutrition-advanced-primary">Calcular</button></div>
          <div class="e48-kitchen-recipe-list">
            <label class="e48-kitchen-recipe-choice is-selected"><input type="checkbox" checked><span class="e48-kitchen-recipe-choice-content"><strong>Panqueques caseros</strong><span>2 ingredientes</span></span></label>
          </div>
          <p class="e48-kitchen-status" data-kind="success">Cantidades calculadas para el ejemplo.</p>
          <div class="e48-kitchen-results"><h5>Resultado</h5><ul class="e48-kitchen-result-list"><li class="e48-kitchen-result-item"><strong>Harina</strong><span class="e48-kitchen-result-amount">200 g</span></li></ul></div>
        </div>
      </details>
    </section>`);

  const shortcut = document.createElement('div');
  shortcut.className = 'e45-shortcut-layer';
  shortcut.id = 'e77ShortcutLayer';
  shortcut.style.display = 'none';
  shortcut.innerHTML = `
    <div class="e45-shortcut-backdrop">
      <section class="e45-shortcut-dialog" role="dialog" aria-modal="true" aria-labelledby="e77ShortcutTitle">
        <header class="e45-shortcut-dialog-head"><div class="e45-shortcut-dialog-title-wrap"><h2 id="e77ShortcutTitle">Mis comidas habituales</h2><p>Guardá y reutilizá combinaciones.</p></div><button type="button" class="e45-shortcut-close" aria-label="Cerrar">×</button></header>
        <div class="e45-shortcut-dialog-body">
          <div class="e45-shortcut-save-panel"><h3>Guardar la comida actual</h3><label for="e77ShortcutInput">Nombre de la combinación</label><div class="e45-shortcut-save-row"><input id="e77ShortcutInput" placeholder="Ej.: Desayuno"><button class="e45-shortcut-primary" type="button">Guardar combinación</button></div></div>
          <div class="e45-shortcut-list"><article class="e45-shortcut-card"><div class="e45-shortcut-card-main"><div class="e45-shortcut-card-heading"><h3>Comida de ejemplo</h3><span class="e45-shortcut-count-pill">2 ingredientes</span></div><p class="e45-shortcut-food-preview">Harina, leche y otros datos de muestra.</p></div><div class="e45-shortcut-card-actions"><button class="e45-shortcut-use" type="button">Agregar a esta comida</button><button class="e45-shortcut-delete" type="button">Eliminar</button></div></article></div>
        </div><footer class="e45-shortcut-dialog-footer"><span>Privadas de tu cuenta</span><button type="button">Cerrar</button></footer>
      </section>
    </div>`;
  document.body.append(shortcut);

  const prep = document.createElement('div');
  prep.id = 'e52RecipePrepOverlay';
  prep.className = 'e52-recipe-prep-overlay';
  prep.style.display = 'none';
  prep.innerHTML = `
    <section class="e52-recipe-prep-dialog" role="dialog" aria-modal="true" aria-labelledby="e77PrepTitle" tabindex="-1">
      <header class="e52-recipe-prep-head"><div><span class="e52-recipe-prep-eyebrow">PREPARACIÓN CON INVENTARIO</span><h2 id="e77PrepTitle">Preparar receta</h2><p>Revisá las cantidades antes de confirmar.</p></div><button type="button" class="e52-recipe-prep-close" aria-label="Cerrar preparación">×</button></header>
      <div class="e52-recipe-prep-body">
        <div class="e52-recipe-prep-recipe-card"><strong>Panqueques caseros</strong><span>2 ingredientes · rendimiento guardado: 4 porciones</span><small>Instantánea histórica de ejemplo.</small></div>
        <form class="e52-recipe-prep-form"><div class="e52-recipe-prep-fields"><label>Fecha de preparación<input type="date" value="2026-12-10"></label><label>Porciones preparadas<input type="number" value="4"></label><label>Peso final real en gramos<input type="number" placeholder="Si lo pesaste"></label></div><label class="e52-recipe-prep-notes">Notas de esta tanda<textarea rows="2" placeholder="Cambios, resultado, rendimiento…"></textarea></label><div class="e52-recipe-prep-refresh-row"><button type="button" class="e52-recipe-prep-secondary">Actualizar existencias</button><span>Vista previa estimada</span></div><div class="e52-recipe-prep-summary"><div><span>Porciones solicitadas</span><strong>4</strong></div><div><span>Rendimiento base</span><strong>4</strong></div><div><span>Factor aplicado</span><strong>1×</strong></div></div><ul class="e52-recipe-prep-ingredients"><li class="e52-recipe-prep-ingredient is-covered"><div><strong>Harina</strong><small>Disponible en despensa</small><span>200 g</span></div><span class="e52-recipe-prep-pill">Cubierto</span></li></ul><p class="e52-recipe-prep-danger-note">Solo confirmes si realmente preparaste esta receta. Este es un texto informativo de prueba.</p><div class="e52-recipe-prep-actions"><button type="button" class="e52-recipe-prep-secondary">Cancelar</button><button type="button" class="e52-recipe-prep-primary">Confirmar preparación</button></div></form>
      </div>
    </section>`;
  document.body.append(prep);
}'''


def main() -> int:
    html = e6.build_fixture()
    checks: list[dict] = []
    screenshots: list[str] = []

    def check(name: str, passed: bool, detail=None):
        checks.append({'name': name, 'passed': bool(passed), 'detail': detail})
        if not passed:
            print(f'FAIL: {name}: {detail}')

    with sync_playwright() as p:
        executable = Path('/usr/bin/chromium')
        browser = p.chromium.launch(headless=True, args=['--no-sandbox'], executable_path=str(executable) if executable.is_file() else None)

        for theme in ('dark', 'light'):
            for width, height in ((320, 740), (390, 844), (768, 1024), (1366, 768)):
                context = browser.new_context(
                    viewport={'width': width, 'height': height},
                    is_mobile=width < 700,
                    has_touch=width < 900,
                )
                page = context.new_page()
                page.set_content(html, wait_until='domcontentloaded')
                if theme == 'light':
                    page.locator('body').evaluate("el => el.classList.add('light')")
                page.evaluate(FIXTURE)
                page.wait_for_timeout(25)

                panel = page.evaluate('''() => {
                  const root=document.querySelector('#nutritionPanel');
                  const style=getComputedStyle(root);
                  const probe=(prop)=>{const el=document.createElement('span');el.style.color=`var(${prop})`;root.append(el);const v=getComputedStyle(el).color;el.remove();return v;};
                  const kitchen=root.querySelector('.e48-kitchen-disclosure');
                  const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,height:r.height};};
                  return {theme:style.getPropertyValue('--af-theme-mode').trim(),tokens:{border:probe('--border-color'),surface:probe('--surface-elevated'),text:probe('--text-color'),muted:probe('--muted-text'),success:probe('--success-color'),warning:probe('--warning-color'),danger:probe('--danger-color'),input:probe('--input-bg')},
                    kitchen:{font:getComputedStyle(kitchen).fontFamily,background:getComputedStyle(kitchen).backgroundColor,color:getComputedStyle(kitchen).color,border:getComputedStyle(kitchen).borderTopColor,rect:rect(kitchen)},
                    docWidth:document.documentElement.scrollWidth,viewport:innerWidth};
                }''')
                check(f'{theme} {width}px: tokens heredados de los módulos secundarios se resuelven',
                      all(panel['tokens'].values()) and panel['kitchen']['font'].lower().find('arial') >= 0,
                      json.dumps(panel, ensure_ascii=False))
                check(f'{theme} {width}px: planificador de cocina conserva superficie y no desborda',
                      panel['kitchen']['background'] != 'rgba(0, 0, 0, 0)' and
                      panel['kitchen']['border'] != 'rgba(0, 0, 0, 0)' and
                      panel['kitchen']['rect']['left'] >= -1 and panel['kitchen']['rect']['right'] <= width + 1 and
                      panel['docWidth'] == width,
                      json.dumps(panel['kitchen'], ensure_ascii=False))

                # Diálogo de preparación de receta.
                prep = page.locator('#e52RecipePrepOverlay')
                prep.evaluate("el => el.style.display='flex'")
                prep_data = page.evaluate('''() => {
                  const overlay=document.querySelector('#e52RecipePrepOverlay');
                  const dialog=overlay.querySelector('.e52-recipe-prep-dialog');
                  const input=dialog.querySelector('input');
                  const primary=dialog.querySelector('.e52-recipe-prep-primary');
                  const close=dialog.querySelector('.e52-recipe-prep-close');
                  const style=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {font:s.fontFamily,bg:s.backgroundColor,color:s.color,border:s.borderTopColor,height:r.height,left:r.left,right:r.right,width:r.width};};
                  const rgb=s=>{const m=s.match(/[0-9.]+/g);if(!m||m.length<3)return [0,0,0];return m.slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});};
                  const contrast=(fg,bg)=>{const lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],a=lum(rgb(fg)),b=lum(rgb(bg));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
                  const d=style(dialog),i=style(input),p=style(primary),c=style(close);
                  const surface=getComputedStyle(document.body).getPropertyValue('--af-color-surface').trim();
                  return {dialog:d,input:i,primary:p,close:c,inputContrast:contrast(i.color,i.bg),primaryContrast:contrast(p.color,p.bg),docWidth:document.documentElement.scrollWidth,viewport:innerWidth,surface};
                }''')
                check(f'{theme} {width}px: modal de preparación usa tipografía y superficie unificadas',
                      'Arial' in prep_data['dialog']['font'] and prep_data['dialog']['bg'] != 'rgba(0, 0, 0, 0)' and
                      prep_data['dialog']['color'] != 'rgb(0, 0, 0)' and prep_data['dialog']['border'] != 'rgba(0, 0, 0, 0)',
                      json.dumps(prep_data, ensure_ascii=False))
                check(f'{theme} {width}px: campos y acciones tienen contraste y tamaño táctil suficiente',
                      prep_data['input']['height'] >= 44 and prep_data['inputContrast'] >= 4.5 and
                      prep_data['primary']['height'] >= 44 and prep_data['primaryContrast'] >= 4.5 and
                      prep_data['close']['height'] >= 44,
                      json.dumps(prep_data, ensure_ascii=False))
                check(f'{theme} {width}px: modal de preparación cabe dentro del viewport',
                      prep_data['dialog']['left'] >= -1 and prep_data['dialog']['right'] <= width + 1 and
                      prep_data['docWidth'] == width,
                      json.dumps(prep_data, ensure_ascii=False))

                if width == 390:
                    path = ARTIFACTS / f'e77-preparar-receta-{theme}-390px.png'
                    prep.screenshot(path=str(path))
                    screenshots.append(str(path.relative_to(ROOT)))
                prep.evaluate("el => el.style.display='none'")

                # Modal de comidas habituales.
                shortcut = page.locator('#e77ShortcutLayer')
                shortcut.evaluate("el => el.style.display='block'")
                page.wait_for_timeout(260)  # La auditoría mide tamaños después de la animación de entrada.
                shortcut_data = page.evaluate('''() => {
                  const layer=document.querySelector('#e77ShortcutLayer'),dialog=layer.querySelector('.e45-shortcut-dialog');
                  const card=dialog.querySelector('.e45-shortcut-card'),input=dialog.querySelector('input'),button=dialog.querySelector('.e45-shortcut-primary'),close=dialog.querySelector('.e45-shortcut-close');
                  const style=e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {font:s.fontFamily,bg:s.backgroundColor,color:s.color,border:s.borderTopColor,height:r.height,left:r.left,right:r.right,width:r.width};};
                  const rgb=s=>{const m=s.match(/[0-9.]+/g);if(!m||m.length<3)return [0,0,0];return m.slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});};
                  const contrast=(fg,bg)=>{const lum=c=>.2126*c[0]+.7152*c[1]+.0722*c[2],a=lum(rgb(fg)),b=lum(rgb(bg));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);};
                  const d=style(dialog),c=style(card),i=style(input),b=style(button),x=style(close);
                  return {dialog:d,card:c,input:i,button:b,close:x,inputContrast:contrast(i.color,i.bg),buttonContrast:contrast(b.color,b.bg),docWidth:document.documentElement.scrollWidth,viewport:innerWidth};
                }''')
                check(f'{theme} {width}px: modal de comidas habituales usa tipografía/superficies de AgendaFICH',
                      'Arial' in shortcut_data['dialog']['font'] and shortcut_data['card']['bg'] != 'rgba(0, 0, 0, 0)' and
                      shortcut_data['dialog']['bg'] != 'rgba(0, 0, 0, 0)' and shortcut_data['card']['color'] != 'rgb(0, 0, 0)',
                      json.dumps(shortcut_data, ensure_ascii=False))
                check(f'{theme} {width}px: campos y botones de comidas habituales son accesibles',
                      shortcut_data['input']['height'] >= 43.5 and shortcut_data['inputContrast'] >= 4.5 and
                      shortcut_data['button']['height'] >= 43.5 and shortcut_data['buttonContrast'] >= 4.5 and
                      shortcut_data['close']['height'] >= 43.5,
                      json.dumps(shortcut_data, ensure_ascii=False))
                check(f'{theme} {width}px: modal de comidas habituales no genera desplazamiento horizontal',
                      shortcut_data['dialog']['left'] >= -1 and shortcut_data['dialog']['right'] <= width + 1 and
                      shortcut_data['docWidth'] == width,
                      json.dumps(shortcut_data, ensure_ascii=False))

                if width == 390:
                    path = ARTIFACTS / f'e77-comidas-habituales-{theme}-390px.png'
                    shortcut.screenshot(path=str(path))
                    screenshots.append(str(path.relative_to(ROOT)))
                    # Captura del bloque de planificación integrado en el panel.
                    shortcut.evaluate("el => el.style.display='none'")
                    path = ARTIFACTS / f'e77-planificador-cocina-{theme}-390px.png'
                    page.locator('#nutritionPanel .e48-kitchen-planner').screenshot(path=str(path))
                    screenshots.append(str(path.relative_to(ROOT)))

                page.close()
                context.close()

        # Movimiento reducido para overlays creados por los módulos de Alimentación.
        context = browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
        page = context.new_page()
        page.set_content(html, wait_until='domcontentloaded')
        page.evaluate(FIXTURE)
        durations = page.evaluate('''() => {
          const d=document.querySelector('.e52-recipe-prep-dialog');
          const s=getComputedStyle(d).animationDuration.split(',').map(x=>parseFloat(x)* (x.includes('ms')?1:1000));
          const t=getComputedStyle(d).transitionDuration.split(',').map(x=>parseFloat(x)* (x.includes('ms')?1:1000));
          return {animation:s,transition:t};
        }''')
        check('movimiento reducido: los overlays no fuerzan animaciones/transiciones largas',
              max(durations['animation'] + durations['transition'], default=0) <= 1.1,
              json.dumps(durations))
        context.close()

        # Foco visible con teclado en el formulario de preparación.
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        page.set_content(html, wait_until='domcontentloaded')
        page.evaluate(FIXTURE)
        page.locator('#e52RecipePrepOverlay').evaluate("el => el.style.display='flex'")
        field = page.locator('#e52RecipePrepOverlay input').first
        field.focus()
        focus = field.evaluate("e=>({style:getComputedStyle(e).outlineStyle,width:getComputedStyle(e).outlineWidth})")
        check('teclado: el campo de preparación conserva un indicador de foco visible',
              focus['style'] != 'none' and float(focus['width'].replace('px', '')) >= 2,
              json.dumps(focus))
        page.close()
        browser.close()

    report = {
        'stage': 'E77 — Integración de herramientas secundarias de Alimentación',
        'scope': 'HTML real + CSS de producción; scripts desactivados; fixtures ficticios; sin conexión a Supabase ni ejecución de operaciones.',
        'passed': sum(1 for item in checks if item['passed']),
        'total': len(checks),
        'failed': sum(1 for item in checks if not item['passed']),
        'screenshots': screenshots,
        'checks': checks,
    }
    (ARTIFACTS / 'e77-secondary-tools-audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({k: v for k, v in report.items() if k != 'checks'}, ensure_ascii=False, indent=2))
    return 0 if report['failed'] == 0 else 1

if __name__ == '__main__':
    raise SystemExit(main())
