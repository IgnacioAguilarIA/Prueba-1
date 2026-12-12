#!/usr/bin/env python3
"""Auditoría Chromium E75 para panel principal y navegación en ambos temas."""
from __future__ import annotations
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CSS_FILES = [
    ROOT / 'css' / '00-inline-style-00.css',
    ROOT / 'css' / '03-v15-final-fixes.css',
    ROOT / 'css' / '08-v24-upgrades.css',
    ROOT / 'css' / '14-v32-final-layout.css',
    ROOT / 'css' / '15-final-single-floating-nav.css',
    ROOT / 'css' / '40-v42-desktop-nav-enhancement.css',
    ROOT / 'css' / '66-home-practical-summary.css',
    ROOT / 'css' / '147-design-tokens-e73.css',
    ROOT / 'css' / '148-component-system-e74.css',
    ROOT / 'css' / '149-layout-refinement-e75.css',
]
OUT = ROOT / 'tests' / 'artifacts' / 'e75' / 'layout-navigation-audit.json'
OUT.parent.mkdir(parents=True, exist_ok=True)

HTML = r'''<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body><section id="app">
  <div class="topbar"><div class="brand">Agenda FICH<small>Tu agenda personal + calendario compartido</small></div><div class="userbar"><span class="user-email">usuario@ejemplo.test</span><button class="ghost" type="button">Ajustes</button></div></div>
  <div class="v32-section-nav" id="v32SectionNav">
    <button class="v32-section-btn active" data-v32-section="home" type="button">🏠 Inicio</button>
    <button class="v32-section-btn" data-v32-section="agenda" type="button">🕒 Agenda</button>
    <button class="v32-section-btn" data-v32-section="calendar" type="button">📅 Calendario</button>
    <button class="v32-section-btn" data-v32-section="workout" type="button">🏋️ Entrenamiento</button>
    <button class="v32-section-btn" data-v32-section="nutrition" type="button">🍽️ Alimentación</button>
  </div>
  <main class="container"><section class="dashboard" id="dashboard">
    <div class="dashboard-head"><div><h2>Resumen de hoy</h2><p>Una vista rápida de tus tareas, entrenamiento y alimentación.</p></div><div class="dashboard-date">Miércoles · 9 de diciembre</div></div>
    <div class="home-quick-summary">
      <div class="home-quick-item"><span class="home-quick-label">Ahora</span><strong class="home-quick-value">Libre</strong><span class="home-quick-meta">No hay una tarea en curso.</span></div>
      <div class="home-quick-item"><span class="home-quick-label">Siguiente</span><strong class="home-quick-value">Estudiar</strong><span class="home-quick-meta">Próxima actividad del día.</span></div>
      <div class="home-quick-item"><span class="home-quick-label">Pendientes</span><strong class="home-quick-value">3</strong><span class="home-quick-meta">tareas hoy</span></div>
      <div class="home-quick-item"><span class="home-quick-label">Completadas</span><strong class="home-quick-value">2</strong><span class="home-quick-meta">tareas hoy</span></div>
      <div class="home-quick-item"><span class="home-quick-label">Tiempo libre</span><strong class="home-quick-value">4 h</strong><span class="home-quick-meta">estimado por bloques</span></div>
    </div>
    <div class="dashboard-grid">
      <div class="dashboard-card"><h3>📌 Próxima actividad</h3><div class="dashboard-main">Estudiar álgebra</div><div class="dashboard-sub">A las 18:00 · 60 minutos</div></div>
      <div class="dashboard-card"><h3>🏋️ Entrenamiento</h3><div class="dashboard-main">Rutina cargada</div><div class="dashboard-sub">Tu planificación sigue disponible.</div><div class="dashboard-chip">4 ejercicios</div></div>
      <div class="dashboard-card"><h3>🍽️ Alimentación</h3><div class="dashboard-main">3 comidas</div><div class="dashboard-sub">Resumen de comidas de hoy.</div><div class="dashboard-progress"><span style="width:55%"></span></div></div>
      <div class="dashboard-card"><h3>📈 Estado del día</h3><div class="dashboard-main">5 tareas</div><div class="dashboard-sub">2 de 16 bloques ocupados</div><div class="dashboard-progress"><span style="width:35%"></span></div><div class="dashboard-actions"><button class="dashboard-btn">Calendario</button><button class="dashboard-btn">Entrenamiento</button><button class="dashboard-btn">Alimentación</button></div></div>
    </div>
  </section>
  <section class="insights-panel"><div class="insights-head"><div><h3>📊 Resumen semanal</h3><p>Una vista rápida de cómo viene tu semana.</p></div><div class="streak-badge">🔥 3 días</div></div>
    <div class="insights-week"><div class="insight-day"><div class="insight-day-name">Lunes</div><div class="insight-day-date">7 dic.</div><div class="insight-progress"><span style="width:55%"></span></div><div class="insight-day-meta">Actividad registrada</div></div><div class="insight-day today"><div class="insight-day-name">Miércoles</div><div class="insight-day-date">9 dic.</div><div class="insight-progress"><span style="width:35%"></span></div><div class="insight-day-meta">Día actual</div></div></div>
    <div class="insight-summary"><div class="insight-stat"><strong>65%</strong><span>Tareas completadas</span></div><div class="insight-stat"><strong>2</strong><span>Sesiones</span></div></div>
  </section>
  <section class="today-timeline"><div class="today-timeline-head"><div><h3>🕒 Próximas actividades</h3><p>Una vista rápida de lo que viene en tu día.</p></div><div class="today-now-badge">Ahora</div></div><div class="today-timeline-list"><div class="timeline-item next"><span class="timeline-time">18:00</span><span class="timeline-line"></span><div class="timeline-main"><div class="timeline-title">Estudiar álgebra</div><div class="timeline-sub">Facultad · 60 minutos</div></div><span class="timeline-type">Tarea</span></div></div></section>
  <section class="smart-panel"><div class="smart-head"><div><h3>🧠 Centro de control</h3><p>La app resume automáticamente lo más importante de tu día.</p></div><div class="smart-badge">Todo tranquilo</div></div><div class="smart-grid"><div class="smart-primary"><div class="label">Ahora / próxima actividad</div><div class="big">Estudiar álgebra</div><div class="sub">Tu próxima actividad está prevista para las 18:00.</div><div class="smart-bar"><span style="width:35%"></span></div></div><div class="smart-side"><div class="icon">✅</div><strong>65%</strong><span>tareas del día completadas</span></div><div class="smart-side"><div class="icon">🏋️</div><strong>Rutina cargada</strong><span>estado del entrenamiento</span></div><div class="smart-side"><div class="icon">🍽️</div><strong>3 comidas</strong><span>registro de alimentación</span></div></div><div class="quick-summary"><div class="quick-summary-card"><strong>3</strong><span>actividades pendientes</span></div><div class="quick-summary-card"><strong>2</strong><span>tareas terminadas</span></div><div class="quick-summary-card"><strong>0</strong><span>conflictos activos</span></div><div class="quick-summary-card"><strong>3 días</strong><span>racha actual</span></div></div><div class="smart-actions"><button class="smart-action">✅ Completar próxima</button><button class="smart-action">🕒 Ver horario</button><button class="smart-action">🏋️ Ver entrenamiento</button><button class="smart-action">🍽️ Ver alimentación</button></div></section>
  </main>
</section>
<nav aria-label="Navegación principal" class="mobile-nav" id="mobileNav">
<button class="mobile-nav-btn active" data-v32-section="home" type="button"><span>⌂</span><span class="nav-title">Inicio</span><span class="nav-sub">Resumen de hoy</span></button>
<button class="mobile-nav-btn" data-v32-section="agenda" type="button"><span>🗓</span><span class="nav-title">Agenda</span><span class="nav-sub">Horario y tareas</span></button>
<button class="mobile-nav-btn" data-v32-section="calendar" type="button"><span>📅</span><span class="nav-title">Calendario</span><span class="nav-sub">Feriados y eventos</span></button>
<button class="mobile-nav-btn" data-v32-section="workout" type="button"><span>🏋️</span><span class="nav-title">Entrenamiento</span><span class="nav-sub">Rutina semanal</span></button>
<button class="mobile-nav-btn" data-v32-section="nutrition" type="button"><span>🍽️</span><span class="nav-title">Alimentación</span><span class="nav-sub">Plan y objetivos</span></button>
</nav>
<style>@media(max-width:700px){.v32-section-nav,.section-switcher{display:none!important}}</style>
</body></html>'''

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
            result = page.evaluate(r'''() => {
              const css = (selector, prop) => getComputedStyle(document.querySelector(selector))[prop];
              const rect = selector => { const r = document.querySelector(selector).getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height}; };
              const topNav = document.querySelector('#v32SectionNav');
              const floatNav = document.querySelector('#mobileNav');
              const grid = getComputedStyle(document.querySelector('.dashboard-grid'));
              const columns = grid.gridTemplateColumns.split(' ').filter(Boolean).length;
              return {
                theme: getComputedStyle(document.body).getPropertyValue('--af-theme-mode').trim(),
                topNavDisplay: getComputedStyle(topNav).display,
                floatNavDisplay: getComputedStyle(floatNav).display,
                floatNavPosition: getComputedStyle(floatNav).position,
                floatNavBottom: getComputedStyle(floatNav).bottom,
                floatNavButtons: [...floatNav.querySelectorAll('button')].map(el => ({w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height,visible:getComputedStyle(el).visibility})),
                topActiveBg: css('.v32-section-btn.active','backgroundImage'),
                topActiveColor: css('.v32-section-btn.active','color'),
                floatActiveBg: css('.mobile-nav-btn.active','backgroundColor'),
                floatActiveBgImage: css('.mobile-nav-btn.active','backgroundImage'),
                floatActiveColor: css('.mobile-nav-btn.active','color'),
                dashboardBg: css('.dashboard','backgroundImage'),
                cardBg: css('.dashboard-card','backgroundColor'),
                quickBg: css('.home-quick-item','backgroundColor'),
                insightsBg: css('.insights-panel','backgroundColor'),
                timelineBg: css('.today-timeline','backgroundColor'),
                smartBg: css('.smart-panel','backgroundImage'),
                columns,
                cardCount: document.querySelectorAll('.dashboard-card').length,
                hasHorizontalOverflow: document.documentElement.scrollWidth > innerWidth,
                allFloatButtonsVisible: [...floatNav.querySelectorAll('button')].every(el => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0 && getComputedStyle(el).visibility === 'visible'),
                reducedMotion: getComputedStyle(document.querySelector('.v32-section-btn')).transitionDuration
              };
            }''')
            check(f'{theme} {width}px: tokens y tema aplicados', result['theme'] == theme)
            expected_top = 'none'
            check(f'{theme} {width}px: navegación superior antigua continúa oculta como en E72', result['topNavDisplay'] == expected_top, result['topNavDisplay'])
            check(f'{theme} {width}px: menú flotante visible, fijo y con cinco botones', result['floatNavDisplay'] == 'grid' and result['floatNavPosition'] == 'fixed' and len(result['floatNavButtons']) == 5 and result['allFloatButtonsVisible'], json.dumps(result['floatNavButtons']))
            check(f'{theme} {width}px: el estado activo del menú flotante se distingue', bool(result['floatActiveBg'] != 'rgba(0, 0, 0, 0)' or result['floatActiveBgImage'] != 'none') and result['floatActiveColor'])
            check(f'{theme} {width}px: panel principal y tarjetas usan superficies', bool(result['dashboardBg']) and result['cardBg'] != 'rgba(0, 0, 0, 0)' and result['quickBg'] != 'rgba(0, 0, 0, 0)')
            check(f'{theme} {width}px: paneles semanales y de actividad tienen superficie', result['insightsBg'] != 'rgba(0, 0, 0, 0)' and result['timelineBg'] != 'rgba(0, 0, 0, 0)' and bool(result['smartBg']))
            expected_columns = 1 if width <= 700 else (2 if width <= 1100 else 4)
            check(f'{theme} {width}px: grilla mantiene distribución responsive {expected_columns} col.', result['columns'] == expected_columns, str(result['columns']))
            check(f'{theme} {width}px: contenido sin desbordamiento y cuatro tarjetas presentes', not result['hasHorizontalOverflow'] and result['cardCount'] == 4)
            check(f'{theme} {width}px: movimiento reducido se respeta', result['reducedMotion'] in ('1e-05s', '0.00001s', '0s'), result['reducedMotion'])
            if width == 390:
                page.screenshot(path=str(OUT.parent / f'e75-{theme}-390px.png'), full_page=True)
            if width == 1366:
                page.screenshot(path=str(OUT.parent / f'e75-{theme}-1366px.png'), full_page=True)
            page.close()
    # Estado activo dinámico: la capa CSS sigue leyendo las clases ya controladas por E72.
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    page.set_content(HTML, wait_until='load')
    for stylesheet in CSS_FILES:
        page.add_style_tag(path=str(stylesheet))
    before = page.locator('#mobileNav button[data-v32-section="nutrition"]').evaluate("el => getComputedStyle(el).background")
    page.locator('#mobileNav button[data-v32-section="nutrition"]').evaluate("el => el.classList.add('active')")
    page.wait_for_timeout(250)
    after = page.locator('#mobileNav button[data-v32-section="nutrition"]').evaluate("el => getComputedStyle(el).background")
    check('navegación: estilo activo responde al cambio de clase existente', before != after, f'before={before}; after={after}')
    page.keyboard.press('Tab')
    focus = page.evaluate("() => ({outline:getComputedStyle(document.activeElement).outlineStyle,width:getComputedStyle(document.activeElement).outlineWidth})")
    check('navegación: foco visible por teclado', focus['outline'] == 'solid' and focus['width'] != '0px', json.dumps(focus))
    page.close()
    browser.close()

report = {
    'stage': 'E75 panels and navigation refinement',
    'mode': 'static Chromium fixture using E72 base CSS, E73 tokens, E74 components and E75 visual layer',
    'passed': sum(bool(c['passed']) for c in checks),
    'total': len(checks),
    'failed': sum(not bool(c['passed']) for c in checks),
    'checks': checks,
    'limitations': 'This is a local visual/layout fixture. It does not authenticate, run the application JavaScript, connect to Supabase, or certify synchronization on a production device.'
}
OUT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
if report['failed']:
    raise SystemExit(1)
