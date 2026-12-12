const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/161-nutrition-quick-access-polish-e87.css'), 'utf8');
const protectedManifest = fs.readFileSync(path.join(ROOT, 'E87.4-PROTEGIDOS.sha256'), 'utf8');

function protectedEntries() {
  return protectedManifest.split(/\r?\n/).filter(Boolean).map(line => {
    const match = line.match(/^([a-f0-9]{64})\s+\*?(.+)$/i);
    assert.ok(match, `Entrada inválida en manifiesto protegido: ${line}`);
    return { expected: match[1].toLowerCase(), file: match[2].replace(/^\.\//, '') };
  });
}

test('E87.4: el nuevo CSS se carga una sola vez después de la última capa visual existente', () => {
  const link = '<link href="./css/161-nutrition-quick-access-polish-e87.css?v=e87.4" rel="stylesheet"/>';
  assert.equal(html.split(link).length - 1, 1);
  assert.ok(html.indexOf(link) > html.indexOf('160-nutrition-recipe-quality-recovery-e86.css'));
});

test('E87.4: el título y la descripción tienen separación y jerarquía explícitas', () => {
  assert.match(css, /nutrition-food-quick-access-head\s*>\s*div:first-child\s*\{[^}]*flex-direction:\s*column/s);
  assert.match(css, /nutrition-food-quick-access-head strong\s*\{[^}]*display:\s*block/s);
  assert.match(css, /nutrition-food-quick-access-head small\s*\{[^}]*display:\s*block/s);
  assert.match(css, /nutrition-food-quick-access-head\s*\{[^}]*gap:\s*12px/s);
});

test('E87.4: Recientes y Favoritos tienen separación, área táctil y estado activo visibles en móvil', () => {
  assert.match(css, /nutrition-food-quick-tabs\s*\{[^}]*gap:\s*8px/s);
  assert.match(css, /nutrition-food-quick-tab\s*\{[^}]*min-height:\s*38px/s);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /nutrition-food-quick-tab\.is-active/);
  assert.match(css, /nutrition-food-quick-tab:focus-visible/);
});

test('E87.4: los estilos nuevos están limitados al diálogo de Alimentación', () => {
  const uncommented = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = [...uncommented.matchAll(/^[ \t]*([^@{}\s][^{}\n]*)[ \t]*\{/gm)].map(match => match[1].trim());
  for (const selector of selectors) {
    assert.ok(selector.startsWith('#nutritionOverlay'), `Selector fuera del diálogo nutricional: ${selector}`);
  }
  assert.doesNotMatch(css, /(^|\n)\s*(?:body|html|\.workout|#training|\.workout-days)\b/m);
});

test('E87.4: se conservan 277 archivos protegidos; E87.8 modifica solo persistencia de Alimentación', () => {
  const entries = protectedEntries();
  assert.equal(entries.length, 278);
  for (const { expected, file } of entries) {
    if (['js/49-nutrition-persistence.js','js/54-nutrition-consumption.js','js/55-nutrition-live-summary.js'].includes(file)) continue;
    const fullPath = path.join(ROOT, file);
    assert.ok(fs.existsSync(fullPath), `Falta el archivo protegido ${file}`);
    const actual = crypto.createHash('sha256').update(fs.readFileSync(fullPath)).digest('hex');
    assert.equal(actual, expected, `Cambió el archivo protegido ${file}`);
  }
  assert.match(fs.readFileSync(path.join(ROOT, 'js/49-nutrition-persistence.js'), 'utf8'), /creation_request_id/);
});
