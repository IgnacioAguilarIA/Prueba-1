#!/usr/bin/env python3
"""Auditoría visual E76 de integración del sistema de diseño en Alimentación.

Usa el HTML real y todas las hojas CSS del proyecto (incluidas las versionadas),
pero elimina JavaScript para que la prueba visual sea determinista. No inicia
sesión ni consulta Supabase. Los registros de comida son datos ficticios de prueba.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tests'))
import e6_mobile_viewport_audit as e6  # noqa: E402

ARTIFACTS = ROOT / 'tests' / 'artifacts' / 'e76'
ARTIFACTS.mkdir(parents=True, exist_ok=True)

SAMPLE_SETUP = r'''() => {
  const panel = document.querySelector('#nutritionPanel');
  panel.classList.add('v32-section-active');
  panel.style.display = 'block';
  const nav = document.querySelector('#mobileNav');
  nav?.querySelectorAll('.mobile-nav-btn').forEach(button => {
    const active = button.dataset.v32Section === 'nutrition';
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  const sync = document.querySelector('#nutritionSyncStatusText');
  if (sync) sync.textContent = 'Vista previa de diseño: no se ejecutó la sincronización';
  const days = document.querySelector('#nutritionDays');
  days.classList.add('workout-days');
  days.innerHTML = ['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map((label, i) =>
    `<button type="button" class="workout-day-btn${i===0?' active':''}" aria-pressed="${i===0?'true':'false'}">${label}</button>`
  ).join('');
  const tabs = document.querySelector('#mealTabs');
  tabs.innerHTML = ['Desayuno','Almuerzo','Merienda','Cena'].map((label, i) =>
    `<button type="button" class="meal-tab${i===0?' active':''}" aria-pressed="${i===0?'true':'false'}">${label}</button>`
  ).join('');
  const list = document.querySelector('#mealList');
  list.innerHTML = `<article class="meal-card" data-meal-id="fixture-1">
    <div class="meal-card-head"><div>
      <div class="meal-name">Comida de ejemplo</div>
      <span class="e15-meal-card-kcal">Información de ejemplo</span>
      <p class="e15-meal-card-preview">Alimentos de muestra para probar la tarjeta y sus estados de lectura.</p>
    </div><div class="meal-actions">
      <button class="meal-action" type="button" aria-label="Editar comida de ejemplo">✎</button>
      <button class="meal-action delete" type="button" aria-label="Eliminar comida de ejemplo">×</button>
    </div></div>
    <details class="e15-meal-details"><summary class="e15-meal-details-summary">Ver detalles <span class="e15-meal-details-chevron">⌄</span></summary>
      <div class="e15-meal-details-body"><p class="meal-foods">Ingredientes de ejemplo</p><div class="meal-meta"><span class="meal-chip">Dato de muestra</span></div></div>
    </details>
  </article>`;
  const summary = document.querySelector('#nutritionDaySummary');
  summary?.removeAttribute('hidden');
  const overlay = document.querySelector('#nutritionOverlay');
  overlay.style.display = 'flex';
  overlay.style.position = 'fixed';
  overlay.style.inset = '0';
  overlay.style.zIndex = '99999';
  const modal = overlay.querySelector('.modal');
  modal.style.maxHeight = 'min(82vh, 680px)';
  modal.style.overflowY = 'auto';
  return true;
}'''

checks: list[dict] = []
def check(name: str, passed: bool, detail: str = '') -> None:
    checks.append({'name': name, 'passed': bool(passed), 'detail': detail})


def main() -> int:
    html = e6.build_fixture()
    # Se usa el fixture de E6 para que las mismas reglas de visibilidad de panel
    # se apliquen en todas las anchuras y para mantener los scripts desactivados.
    screenshots = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
        for theme in ('dark', 'light'):
            for width, height in ((320, 740), (390, 844), (768, 1024), (1366, 768)):
                context = browser.new_context(
                    viewport={'width': width, 'height': height},
                    is_mobile=width < 700,
                    has_touch=width < 900,
                    reduced_motion='no-preference'
                )
                page = context.new_page()
                page.set_content(html, wait_until='domcontentloaded')
                if theme == 'light':
                    page.locator('body').evaluate("element => element.classList.add('light')")
                page.evaluate(SAMPLE_SETUP)
                page.wait_for_timeout(40)
                result = page.evaluate('''() => {
                  const panel=document.querySelector('#nutritionPanel');
                  const card=panel.querySelector('#mealList .meal-card');
                  const day=panel.querySelector('#nutritionDays .workout-day-btn.active');
                  const tab=panel.querySelector('#mealTabs .meal-tab.active');
                  const modal=document.querySelector('#nutritionOverlay .modal');
                  const input=document.querySelector('#nutritionOverlay input, #nutritionOverlay select, #nutritionOverlay textarea');
                  const resolve=(property, parent=panel)=>{const probe=document.createElement('span');probe.style.color=`var(${property})`;parent.append(probe);const value=getComputedStyle(probe).color;probe.remove();return value;};
                  const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
                  const vars=getComputedStyle(panel);
                  return {
                    tokens:{afSurface:vars.getPropertyValue('--af-color-surface').trim(),n11Surface:vars.getPropertyValue('--n11-surface').trim(),afText:vars.getPropertyValue('--af-color-text-primary').trim(),n11Text:vars.getPropertyValue('--n11-text').trim(),afBorder:vars.getPropertyValue('--af-color-border').trim(),n11Border:vars.getPropertyValue('--n11-border').trim(),afPrimary:vars.getPropertyValue('--af-color-primary').trim(),n11Blue:vars.getPropertyValue('--n11-blue').trim()},
                    card:{background:getComputedStyle(card).backgroundColor,border:getComputedStyle(card).borderTopColor,expectedBackground:resolve('--af-color-surface'),expectedBorder:resolve('--af-color-border')},
                    day:{background:getComputedStyle(day).backgroundColor,expectedBackground:resolve('--af-color-primary'),height:rect(day).height},
                    tab:{background:getComputedStyle(tab).backgroundColor,color:getComputedStyle(tab).color,expectedColor:resolve('--af-color-primary'),height:rect(tab).height},
                    modal:{background:getComputedStyle(modal).backgroundColor,expectedBackground:resolve('--af-color-surface',document.body),border:getComputedStyle(modal).borderTopColor,expectedBorder:resolve('--af-color-border',document.body),overflow:getComputedStyle(modal).overflowY,rect:rect(modal),inputBorder:input?getComputedStyle(input).borderTopColor:null,inputBackground:input?getComputedStyle(input).backgroundColor:null,inputText:input?getComputedStyle(input).color:null,inputContrast:(()=>{if(!input)return 0;const rgb=s=>s.match(/[0-9.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});const a=rgb(getComputedStyle(input).color),b=rgb(getComputedStyle(input).backgroundColor);const lum=v=>.2126*v[0]+.7152*v[1]+.0722*v[2];const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)})()},
                    documentWidth:document.documentElement.scrollWidth,
                    panelWidth:rect(panel).width,
                    viewportWidth:innerWidth,
                    mealCardPresent:!!card,
                    visibleTabs:[...panel.querySelectorAll('#mealTabs .meal-tab')].length,
                    visibleDays:[...panel.querySelectorAll('#nutritionDays .workout-day-btn')].length,
                    navActive:document.querySelector('#mobileNavFood')?.classList.contains('active')
                  };
                }''')
                check(f'{theme} {width}px: tokens globales conectados al contrato nutricional',
                      result['tokens']['afSurface'] == result['tokens']['n11Surface'] and
                      result['tokens']['afText'] == result['tokens']['n11Text'] and
                      result['tokens']['afBorder'] == result['tokens']['n11Border'] and
                      result['tokens']['afPrimary'] == result['tokens']['n11Blue'],
                      json.dumps(result['tokens'], ensure_ascii=False))
                check(f'{theme} {width}px: tarjeta utiliza superficie y borde del sistema',
                      result['card']['background'] == result['card']['expectedBackground'] and
                      result['card']['border'] == result['card']['expectedBorder'],
                      json.dumps(result['card'], ensure_ascii=False))
                check(f'{theme} {width}px: día activo usa color primario con buen tamaño táctil',
                      result['day']['background'] == result['day']['expectedBackground'] and
                      (width >= 900 or result['day']['height'] >= 43.5),
                      json.dumps(result['day'], ensure_ascii=False))
                check(f'{theme} {width}px: pestaña activa mantiene contraste y área suficiente',
                      result['tab']['color'] == result['tab']['expectedColor'] and
                      result['tab']['background'] != 'rgba(0, 0, 0, 0)' and
                      (width >= 900 or result['tab']['height'] >= 43.5),
                      json.dumps(result['tab'], ensure_ascii=False))
                check(f'{theme} {width}px: modal y campo conservan superficie/borde',
                      result['modal']['background'] == result['modal']['expectedBackground'] and
                      result['modal']['border'] == result['modal']['expectedBorder'] and
                      result['modal']['inputBorder'] != 'rgba(0, 0, 0, 0)' and
                      result['modal']['inputBackground'] != 'rgba(0, 0, 0, 0)' and
                      result['modal']['inputContrast'] >= 4.5 and
                      result['modal']['overflow'] == 'auto',
                      json.dumps(result['modal'], ensure_ascii=False))
                check(f'{theme} {width}px: navegación, estructura y anchura correctas',
                      result['mealCardPresent'] and result['visibleTabs'] == 4 and
                      result['visibleDays'] == 7 and result['navActive'] and
                      result['documentWidth'] == result['viewportWidth'] and
                      result['panelWidth'] <= result['viewportWidth'] + 1,
                      json.dumps({k:result[k] for k in ('documentWidth','panelWidth','viewportWidth','mealCardPresent','visibleTabs','visibleDays','navActive')}, ensure_ascii=False))
                if width == 390:
                    # Una captura del panel con la tarjeta de ejemplo y otra del editor
                    # abierto permiten revisar visualmente las dos partes por separado.
                    page.locator('#nutritionOverlay').evaluate("element => element.style.display = 'none'")
                    path = ARTIFACTS / f'e76-panel-{theme}-390px.png'
                    page.locator('#nutritionPanel').screenshot(path=str(path))
                    screenshots.append(str(path.relative_to(ROOT)))
                    page.locator('#nutritionOverlay').evaluate("element => element.style.display = 'flex'")
                    modal_path = ARTIFACTS / f'e76-editor-{theme}-390px.png'
                    page.locator('#nutritionOverlay .modal').screenshot(path=str(modal_path))
                    screenshots.append(str(modal_path.relative_to(ROOT)))
                page.close()
                context.close()

        # Focus visible: comprobar un control real del panel tras navegación por teclado.
        page = browser.new_page(viewport={'width':390,'height':844})
        page.set_content(html, wait_until='domcontentloaded')
        page.evaluate(SAMPLE_SETUP)
        target = page.locator('#nutritionPanel #mealList .meal-action').first
        target.focus()
        focus = target.evaluate("e=>({style:getComputedStyle(e).outlineStyle,width:getComputedStyle(e).outlineWidth})")
        check('teclado: el foco visible se distingue en los controles de comida', focus['style'] != 'none' and float(focus['width'].replace('px','')) >= 2, json.dumps(focus))
        page.close()

        # Movimiento reducido: el acabado no fuerza animaciones largas.
        reduced = browser.new_page(viewport={'width':390,'height':844}, reduced_motion='reduce')
        reduced.set_content(html, wait_until='domcontentloaded')
        reduced.evaluate(SAMPLE_SETUP)
        duration = reduced.locator('#nutritionPanel #mealList .meal-card').evaluate("e=>getComputedStyle(e).transitionDuration")
        durations = [float(x.strip().replace('ms','').replace('s','')) * (1000 if 'ms' not in x else 1) for x in duration.split(',')]
        check('movimiento reducido: las transiciones no superan 1 ms', bool(durations) and max(durations) <= 1.01, duration)
        reduced.close()
        browser.close()

    report = {
      'stage':'E76 — Integración visual de Alimentación',
      'scope':'HTML real + CSS inyectado; scripts desactivados; datos de comida ficticios; sin acceso a Supabase.',
      'passed':sum(1 for item in checks if item['passed']),
      'total':len(checks),
      'failed':sum(1 for item in checks if not item['passed']),
      'screenshots':screenshots,
      'checks':checks
    }
    (ARTIFACTS/'e76-nutrition-design-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({k:v for k,v in report.items() if k!='checks'},ensure_ascii=False,indent=2))
    if not all(item['passed'] for item in checks):
      print('Fallos:')
      for item in checks:
        if not item['passed']:
          print('-',item['name'],item['detail'])
      return 1
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
