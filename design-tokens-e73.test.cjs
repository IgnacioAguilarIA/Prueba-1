'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const cssPath = path.join(ROOT, 'css', '147-design-tokens-e73.css');
const css = fs.readFileSync(cssPath, 'utf8');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

test('E73: la hoja de tokens se carga una sola vez al final de los estilos', () => {
  const reference = './css/147-design-tokens-e73.css?v=e73';
  assert.equal(html.split(reference).length - 1, 1);
  assert.ok(html.indexOf(reference) < html.indexOf('</body>'));
  assert.ok(html.indexOf(reference) > html.indexOf('./css/146-nutrition-final-feedback-polish-e71.css'));
  assert.ok(html.indexOf(reference) < html.indexOf('</body>'));
});

test('E73: se definen tokens para los grupos principales del sistema de diseño', () => {
  const required = [
    '--af-font-family-sans', '--af-font-size-md', '--af-line-height-normal',
    '--af-space-4', '--af-radius-md', '--af-control-height-md',
    '--af-color-canvas', '--af-color-surface', '--af-color-border',
    '--af-color-text-primary', '--af-color-primary', '--af-color-success',
    '--af-color-warning', '--af-color-danger', '--af-color-info',
    '--af-shadow-md', '--af-motion-duration-normal', '--af-z-modal',
    '--af-layout-content-max'
  ];
  for (const token of required) assert.match(css, new RegExp(`${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`));
});

test('E73: los temas usan el mecanismo existente body.light', () => {
  assert.match(css, /body\s*\{[\s\S]*?--af-theme-mode:\s*dark\s*;/);
  assert.match(css, /body\.light\s*\{[\s\S]*?--af-theme-mode:\s*light\s*;/);
  assert.match(html, /themeValue/);
});

test('E73: la paleta neutra se deriva de las variables base de E72', () => {
  for (const legacy of ['--bg', '--card', '--card2', '--line', '--text', '--muted', '--blue', '--blue2']) {
    assert.ok(css.includes(`var(${legacy}`), `Falta compatibilidad con ${legacy}`);
  }
});

test('E73: la hoja solo declara tokens y no aplica rediseños globales todavía', () => {
  assert.doesNotMatch(css, /!important/i);
  assert.doesNotMatch(css, /\*\s*\{/);
  assert.doesNotMatch(css, /(?:^|})\s*(?:button|input|select|textarea|\.modal|\.card|#app)\s*\{/);
});

test('E73: se respeta prefers-reduced-motion sin modificar componentes existentes', () => {
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /--af-motion-duration-fast:\s*1ms/);
});

test('E73: conserva los archivos protegidos; solo la persistencia nutricional cambia en E87.8', () => {
  const manifest = fs.readFileSync(path.join(ROOT, 'E72-PROTEGIDOS.sha256'), 'utf8');
  const entries = manifest.split(/\r?\n/).filter(Boolean);
  assert.ok(entries.length > 0);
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
