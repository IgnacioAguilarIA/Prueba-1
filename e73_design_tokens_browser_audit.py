#!/usr/bin/env python3
"""Auditoría Chromium de los tokens E73 en tema claro/oscuro y varios anchos.

La prueba usa una fixture estática y no conecta con Supabase ni ejecuta lógica de negocio.
"""
from __future__ import annotations
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE_CSS = ROOT / 'css' / '00-inline-style-00.css'
TOKENS_CSS = ROOT / 'css' / '147-design-tokens-e73.css'
OUT = ROOT / 'tests' / 'artifacts' / 'e73' / 'design-tokens-audit.json'
OUT.parent.mkdir(parents=True, exist_ok=True)

HTML = '''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body><main class="container"><section class="auth-card"><h1>Agenda FICH</h1><p>Fixture estática de compatibilidad visual.</p><input class="input" aria-label="Prueba"><button class="primary">Acción</button></section></main></body></html>'''

checks = []
def check(name: str, passed: bool, detail: str = '') -> None:
    checks.append({'name': name, 'passed': bool(passed), 'detail': detail})

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    for theme in ('dark', 'light'):
        for width in (320, 390, 768, 1366):
            page = browser.new_page(viewport={'width': width, 'height': 900}, reduced_motion='reduce')
            page.set_content(HTML, wait_until='load')
            page.add_style_tag(path=str(BASE_CSS))
            page.add_style_tag(path=str(TOKENS_CSS))
            if theme == 'light':
                page.locator('body').evaluate("el => el.classList.add('light')")
            result = page.evaluate('''() => {
              const style = getComputedStyle(document.body);
              const auth = getComputedStyle(document.querySelector('.auth-card'));
              const input = getComputedStyle(document.querySelector('.input'));
              const button = getComputedStyle(document.querySelector('.primary'));
              return {
                theme: style.getPropertyValue('--af-theme-mode').trim(),
                canvas: style.getPropertyValue('--af-color-canvas').trim(),
                surface: style.getPropertyValue('--af-color-surface').trim(),
                text: style.getPropertyValue('--af-color-text-primary').trim(),
                primary: style.getPropertyValue('--af-color-primary').trim(),
                success: style.getPropertyValue('--af-color-success-text').trim(),
                warning: style.getPropertyValue('--af-color-warning-text').trim(),
                danger: style.getPropertyValue('--af-color-danger-text').trim(),
                fontToken: style.getPropertyValue('--af-font-family-sans').trim(),
                reducedMotion: style.getPropertyValue('--af-motion-duration-normal').trim(),
                bodyFont: style.fontFamily,
                bodyBackground: style.backgroundImage,
                authBackground: auth.backgroundColor,
                inputBackground: input.backgroundColor,
                buttonBackground: button.backgroundImage,
                horizontalOverflow: document.documentElement.scrollWidth > innerWidth
              };
            }''')
            expect_theme = theme
            expect_canvas = '#eef2f7' if theme == 'light' else '#0f172a'
            expect_surface = '#fff' if theme == 'light' else '#111827'
            check(f'{theme} {width}px: modo y superficies correctas', result['theme'] == expect_theme and result['canvas'] == expect_canvas and result['surface'] == expect_surface, json.dumps(result, ensure_ascii=False))
            check(f'{theme} {width}px: tokens de texto, marca y estados disponibles', all(result[k] for k in ('text', 'primary', 'success', 'warning', 'danger', 'fontToken')))
            check(f'{theme} {width}px: movimiento reducido disponible', result['reducedMotion'] == '1ms', result['reducedMotion'])
            check(f'{theme} {width}px: no hay desbordamiento horizontal', not result['horizontalOverflow'])
            check(f'{theme} {width}px: estilos base de componentes no fueron reemplazados', bool(result['authBackground']) and bool(result['inputBackground']) and bool(result['buttonBackground']))
            if width == 390:
                page.screenshot(path=str(OUT.parent / f'e73-{theme}-390px.png'), full_page=True)
            page.close()
    browser.close()

report = {'stage': 'E73 design tokens', 'mode': 'static Chromium fixture', 'passed': sum(c['passed'] for c in checks), 'total': len(checks), 'failed': sum(not c['passed'] for c in checks), 'checks': checks,
          'limitations': 'No se ejecutó autenticación, Supabase ni flujos de negocio. La hoja E73 define tokens sin aplicar estilos visuales a componentes existentes.'}
OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
if report['failed']:
    raise SystemExit(1)
