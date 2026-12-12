#!/usr/bin/env python3
"""Auditoría Chromium E74 para componentes generales y ambos temas."""
from __future__ import annotations
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CSS_FILES = [
    ROOT / 'css' / '00-inline-style-00.css',
    ROOT / 'css' / '03-v15-final-fixes.css',
    ROOT / 'css' / '147-design-tokens-e73.css',
    ROOT / 'css' / '148-component-system-e74.css',
]
OUT = ROOT / 'tests' / 'artifacts' / 'e74' / 'components-browser-audit.json'
OUT.parent.mkdir(parents=True, exist_ok=True)

HTML = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body><main class="container">
  <section class="auth-card"><h1>Agenda FICH</h1><p>Ingresá para continuar.</p>
    <div class="auth-tabs"><button class="auth-tab active" type="button">Ingresar</button><button class="auth-tab" type="button">Crear cuenta</button></div>
    <div class="field"><label for="email">Email</label><input class="input" id="email" type="email" placeholder="nombre@ejemplo.com"></div>
    <button class="primary" type="button">Entrar</button>
    <div class="msg error" style="display:block">Mensaje de error de prueba</div>
    <div class="msg ok" style="display:block">Mensaje correcto de prueba</div>
  </section>
  <section class="stat" style="margin-top:20px">Tarjeta de resumen</section>
  <section class="calendar open" style="display:block;margin-top:12px;padding:10px">Panel de calendario</section>
  <section style="margin-top:20px"><button class="small-btn">Acción secundaria</button> <button class="secondary">Cancelar</button> <button class="danger">Eliminar</button></section>
  <div class="overlay" style="position:relative;display:flex;margin-top:20px;min-height:250px"><section class="modal" role="dialog" aria-modal="true"><div class="modal-head"><div><h3>Ventana de prueba</h3><span>Descripción breve</span></div><button class="close" aria-label="Cerrar">×</button></div><label for="demo">Nombre</label><input class="input" id="demo" placeholder="Escribí acá"><button class="save">Guardar</button></section></div>
  <div class="notice" style="display:block;margin-top:20px"><strong>Aviso</strong>Mensaje de advertencia de prueba.</div>
</main></body></html>'''

checks: list[dict[str, object]] = []
def check(name: str, passed: bool, detail: str = '') -> None:
    checks.append({'name': name, 'passed': bool(passed), 'detail': detail})

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for theme in ('dark', 'light'):
        for width in (320, 390, 768, 1366):
            page = browser.new_page(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
            page.set_content(HTML, wait_until='load')
            for stylesheet in CSS_FILES:
                page.add_style_tag(path=str(stylesheet))
            if theme == 'light':
                page.locator('body').evaluate("el => el.classList.add('light')")
            page.keyboard.press('Tab')
            result = page.evaluate(r'''() => {
              const style = getComputedStyle(document.body);
              const auth = getComputedStyle(document.querySelector('.auth-card'));
              const stat = getComputedStyle(document.querySelector('.stat'));
              const calendar = getComputedStyle(document.querySelector('.calendar'));
              const input = getComputedStyle(document.querySelector('#email'));
              const activeTab = getComputedStyle(document.querySelector('.auth-tab.active'));
              const primary = getComputedStyle(document.querySelector('.primary'));
              const modal = getComputedStyle(document.querySelector('.modal'));
              const danger = getComputedStyle(document.querySelector('.danger'));
              const notice = getComputedStyle(document.querySelector('.notice'));
              const contrast = (rgb) => { const values = rgb.match(/[0-9.]+/g).slice(0,3).map(Number).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); const lum = .2126*values[0] + .7152*values[1] + .0722*values[2]; return 1.05 / (lum + .05); };
              const gradientStops = (image) => [...image.matchAll(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/g)].map(m => `rgb(${m[1]}, ${m[2]}, ${m[3]})`);
              const focused = getComputedStyle(document.activeElement);
              return {
                mode: style.getPropertyValue('--af-theme-mode').trim(),
                authBackground: auth.backgroundColor,
                authColor: auth.color,
                statBackground: stat.backgroundColor,
                calendarBackground: calendar.backgroundColor,
                inputBackground: input.backgroundColor,
                inputColor: input.color,
                inputRadius: input.borderRadius,
                activeTabBackground: activeTab.backgroundImage,
                activeTabColor: activeTab.color,
                activeTabContrast: Math.min(...gradientStops(activeTab.backgroundImage).map(contrast)),
                primaryBackground: primary.backgroundImage,
                primaryContrast: Math.min(...gradientStops(primary.backgroundImage).map(contrast)),
                modalBackground: modal.backgroundColor,
                modalShadow: modal.boxShadow,
                dangerColor: danger.color,
                noticeBackground: notice.backgroundColor,
                focusOutline: focused.outlineStyle,
                focusWidth: focused.outlineWidth,
                motion: style.getPropertyValue('--af-motion-duration-fast').trim(),
                horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
                controlsVisible: [...document.querySelectorAll('button,input')].every(el => el.getBoundingClientRect().width > 0)
              };
            }''')
            check(f'{theme} {width}px: tema y tarjeta de acceso válidos', bool(result['mode'] == theme and result['authBackground'] and result['authColor']))
            check(f'{theme} {width}px: tarjetas generales usan superficies del tema', bool(result['statBackground'] and result['calendarBackground']), json.dumps({'stat': result['statBackground'], 'calendar': result['calendarBackground']}))
            check(f'{theme} {width}px: campos y modales tienen superficie legible', bool(result['inputBackground'] and result['inputColor'] and result['modalBackground'] and result['modalShadow']))
            check(f'{theme} {width}px: pestaña activa conserva contraste AA', bool('linear-gradient' in result['activeTabBackground'] and result['activeTabColor'] == 'rgb(255, 255, 255)' and result['activeTabContrast'] >= 4.5), json.dumps({'background': result['activeTabBackground'], 'color': result['activeTabColor'], 'minimumContrast': result['activeTabContrast']}))
            check(f'{theme} {width}px: botón principal conserva contraste AA', bool('linear-gradient' in result['primaryBackground'] and result['primaryContrast'] >= 4.5), json.dumps({'background': result['primaryBackground'], 'minimumContrast': result['primaryContrast']}))
            check(f'{theme} {width}px: estados destructivo y advertencia visibles', bool(result['dangerColor'] and result['noticeBackground']))
            check(f'{theme} {width}px: controles no desbordan ni desaparecen', bool(not result['horizontalOverflow'] and result['controlsVisible']), json.dumps(result, ensure_ascii=False))
            check(f'{theme} {width}px: movimiento reducido se respeta', result['motion'] == '1ms', str(result['motion']))
            if width == 390:
                page.screenshot(path=str(OUT.parent / f'e74-{theme}-390px.png'), full_page=True)
            page.close()
    # Foco real con teclado y comprobación de regla @focus-visible.
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    page.set_content(HTML, wait_until='load')
    for stylesheet in CSS_FILES:
        page.add_style_tag(path=str(stylesheet))
    page.keyboard.press('Tab')
    focus = page.evaluate('''() => ({tag: document.activeElement.tagName, outline: getComputedStyle(document.activeElement).outlineStyle, width: getComputedStyle(document.activeElement).outlineWidth})''')
    check('teclado: primer control recibe un foco visible', focus['outline'] == 'solid' and focus['width'] != '0px', json.dumps(focus))
    page.close()
    browser.close()

report = {
    'stage': 'E74 general components',
    'mode': 'static Chromium fixture with E72 base styles, E73 tokens and E74 components',
    'passed': sum(bool(c['passed']) for c in checks),
    'total': len(checks),
    'failed': sum(not bool(c['passed']) for c in checks),
    'checks': checks,
    'limitations': 'No authentication, real application data, Supabase or production synchronization was exercised.'
}
OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
if report['failed']:
    raise SystemExit(1)
