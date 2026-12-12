'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css', '148-component-system-e74.css'), 'utf8');
const tokens = fs.readFileSync(path.join(ROOT, 'css', '147-design-tokens-e73.css'), 'utf8');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

test('E74: la hoja de componentes se carga una sola vez después de E73', () => {
  const reference = './css/148-component-system-e74.css?v=e74';
  assert.equal(html.split(reference).length - 1, 1);
  assert.ok(html.indexOf(reference) > html.indexOf('./css/147-design-tokens-e73.css?v=e73'));
  assert.ok(html.indexOf(reference) < html.indexOf('</body>'));
});

test('E74: los componentes consumen tokens E73 y cubren estados semánticos', () => {
  for (const token of [
    '--af-color-surface', '--af-color-border', '--af-color-text-primary',
    '--af-color-text-secondary', '--af-color-primary', '--af-color-focus-ring',
    '--af-color-danger-bg', '--af-color-danger-text', '--af-color-success-bg',
    '--af-color-warning-bg', '--af-shadow-modal', '--af-motion-duration-fast'
  ]) {
    assert.ok(tokens.includes(token), `El token base ${token} no existe en E73`);
    assert.ok(css.includes(token), `E74 no consume ${token}`);
  }
});

test('E74: contempla controles, modales, mensajes y preferencia de movimiento reducido', () => {
  for (const selector of ['.auth-card', '.input', '.primary', '.save', '.secondary', '.danger', '.overlay > .modal', '.stat', '.calendar', '.msg.error', '.msg.ok', '.notice']) {
    assert.ok(css.includes(selector), `Falta el componente ${selector}`);
  }
  assert.match(css, /\.auth-tabs \.auth-tab\.active[\s\S]*?linear-gradient/);
  assert.match(css, /\.primary,[\s\S]*?\.save[\s\S]*?linear-gradient/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /forced-colors:\s*active/);
});

test('E74: no introduce dependencias JavaScript ni cambios de base de datos', () => {
  assert.doesNotMatch(css, /@import|url\s*\(/i);
  assert.doesNotMatch(css, /<script|document\.|window\.|localStorage/i);
  assert.equal(fs.existsSync(path.join(ROOT, 'js', '91-design-system-e74.js')), false);
});

test('E74: conserva los archivos protegidos; solo la persistencia nutricional cambia en E87.8', () => {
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
