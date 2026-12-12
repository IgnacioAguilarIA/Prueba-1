'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css', '149-layout-refinement-e75.css'), 'utf8');
const tokens = fs.readFileSync(path.join(ROOT, 'css', '147-design-tokens-e73.css'), 'utf8');
const commentsRemoved = css.replace(/\/\*[\s\S]*?\*\//g, '');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

test('E75: la hoja de paneles y navegación se carga una sola vez después de E74', () => {
  const reference = './css/149-layout-refinement-e75.css?v=e75';
  assert.equal(html.split(reference).length - 1, 1);
  assert.ok(html.indexOf(reference) > html.indexOf('./css/148-component-system-e74.css?v=e74'));
  assert.ok(html.indexOf(reference) < html.indexOf('</body>'));
});

test('E75: la navegación original mantiene los cinco destinos y sus atributos de sección', () => {
  for (const section of ['home', 'agenda', 'calendar', 'workout', 'nutrition']) {
    assert.match(html, new RegExp(`data-v32-section="${section}"`));
  }
  assert.match(html, /id="v32SectionNav"/);
  assert.match(html, /id="mobileNav"/);
  assert.match(html, /id="dashboard"/);
});

test('E75: consume tokens de los dos temas y conserva estados activos/hover', () => {
  for (const token of [
    '--af-color-surface', '--af-color-surface-raised', '--af-color-surface-muted',
    '--af-color-border', '--af-color-border-subtle', '--af-color-text-primary',
    '--af-color-text-secondary', '--af-color-text-muted', '--af-color-primary',
    '--af-color-primary-subtle', '--af-color-primary-border', '--af-shadow-sm',
    '--af-shadow-md', '--af-shadow-lg', '--af-motion-duration-fast'
  ]) {
    assert.ok(tokens.includes(token), `El token ${token} no existe en E73`);
    assert.ok(css.includes(token), `E75 no consume ${token}`);
  }
  for (const selector of ['.mobile-nav', '.mobile-nav-btn.active', '.dashboard', '.dashboard-card', '.home-quick-item', '.insights-panel', '.today-timeline', '.smart-panel']) {
    assert.ok(css.includes(selector), `Falta el refinamiento visual ${selector}`);
  }
});

test('E75: es una capa CSS visual y no controla la visibilidad, posición o eventos de secciones', () => {
  assert.doesNotMatch(commentsRemoved, /@import|url\s*\(|<script|document\.|window\.|localStorage/i);
  assert.doesNotMatch(commentsRemoved, /\b(display|position|visibility|pointer-events|z-index)\s*:/i);
  assert.doesNotMatch(commentsRemoved, /#workoutPanel|#nutritionPanel|\.workout-day-btn|\.nutrition-panel/i);
  assert.doesNotMatch(commentsRemoved, /\b(grid-template|flex-direction|width|height)\s*:/i);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});

test('E75: conserva 277 archivos protegidos; la persistencia nutricional cambia de forma intencional en E87.8', () => {
  const manifest = fs.readFileSync(path.join(ROOT, 'E72-PROTEGIDOS.sha256'), 'utf8');
  const entries = manifest.split(/\r?\n/).filter(Boolean);
  assert.equal(entries.length, 278);
  for (const entry of entries) {
    const match = entry.match(/^([a-f0-9]{64})\s+\*?(.+)$/);
    assert.ok(match, `Línea inválida en el manifiesto: ${entry}`);
    const [, expected, relative] = match;
    if (['js/49-nutrition-persistence.js','js/54-nutrition-consumption.js','js/55-nutrition-live-summary.js'].includes(relative)) continue;
    const filePath = path.join(ROOT, relative);
    assert.ok(fs.existsSync(filePath), `No existe el archivo protegido ${relative}`);
    assert.equal(sha256(filePath), expected, `Cambió un archivo protegido: ${relative}`);
  }
  assert.match(fs.readFileSync(path.join(ROOT, 'js/49-nutrition-persistence.js'), 'utf8'), /creation_request_id/);
});
