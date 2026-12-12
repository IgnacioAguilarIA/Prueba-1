const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');
const html = read('index.html');
const moduleSource = read('js/100-nutrition-dashboard-compact-e87-5.js');
const css = read('css/162-nutrition-dashboard-compact-e87-5.css');

test('E87.5: la capa visual y el módulo compacto se cargan después de los componentes nutricionales', () => {
  const style = '<link href="./css/162-nutrition-dashboard-compact-e87-5.css?v=e87.5" rel="stylesheet"/>';
  const script = '<script src="./js/100-nutrition-dashboard-compact-e87-5.js?v=e87.5"></script>';
  assert.equal(html.split(style).length - 1, 1);
  assert.equal(html.split(script).length - 1, 1);
  assert.ok(html.indexOf(style) > html.indexOf('161-nutrition-quick-access-polish-e87.css'));
  assert.ok(html.indexOf(script) > html.indexOf('99-nutrition-recipe-quality-recovery-e86.js'));
});

test('E87.5: Más herramientas se pliega una sola vez al iniciar', () => {
  assert.match(moduleSource, /function closeToolsAtStartup\(\)[\s\S]*?hub\.open = false/);
  assert.match(moduleSource, /closeToolsAtStartup\(\);/);
});

test('E87.5: los detalles de comida se pliegan en adaptable/compacta y se abren en Completa', () => {
  assert.match(moduleSource, /function detailMode\(\)[\s\S]*?mode === 'detailed' \|\| mode === 'compact'/);
  assert.match(moduleSource, /const shouldOpen = detailMode\(\) === 'detailed'/);
  assert.match(moduleSource, /details\.open = shouldOpen/);
});

test('E87.5: los cambios dinámicos solo aplican el valor predeterminado a las comidas nuevas', () => {
  assert.match(moduleSource, /function scheduleNewCards\(cards\)/);
  assert.match(moduleSource, /scheduleNewCards\(\[\.\.\.cards\]\)/);
  assert.match(moduleSource, /details\.dataset\.e15UserToggled === '1'/);
});

test('E87.5: se preservan preferencias, cambios manuales y separación por cuenta', () => {
  assert.match(moduleSource, /\.e18-view-button\.primary/);
  assert.match(moduleSource, /agenda:nutrition-preferences-restored/);
  assert.match(moduleSource, /agenda:nutrition-meals-loaded/);
  assert.match(moduleSource, /agenda:nutrition-day-changed/);
  assert.match(moduleSource, /onAuthStateChange/);
  assert.match(moduleSource, /agendaNutritionViewPrefsE18:/);
});

test('E87.5: el contenido plegado no ocupa espacio y todos los selectores se limitan a Alimentación', () => {
  assert.match(css, /#nutritionPanel \.e13-tools-disclosure:not\(\[open\]\)\s*>\s*\.e13-tools-content[\s\S]*?display:\s*none\s*!important/);
  assert.match(css, /#nutritionPanel #mealList \.e15-meal-details:not\(\[open\]\)\s*>\s*\.e15-meal-details-body[\s\S]*?display:\s*none\s*!important/);
  const uncommented = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = [...uncommented.matchAll(/^[ \t]*([^@{}\s][^{}\n]*)[ \t]*\{/gm)].map(m => m[1].trim());
  for (const selector of selectors) assert.ok(selector.startsWith('#nutritionPanel'), `Selector fuera de Alimentación: ${selector}`);
});

test('E87.5: los módulos compartidos de E13/E15/E18 conservan sus hashes de E87.4', () => {
  const manifest = read('E87.4-PROTEGIDOS.sha256');
  for (const name of [
    'js/68-nutrition-guided-layout-e13.js',
    'js/70-nutrition-task-hub-e15.js',
    'js/73-nutrition-view-preferences-e18.js'
  ]) {
    const line = manifest.split(/\r?\n/).find(item => item.endsWith(`  ${name}`));
    assert.ok(line, `No se encontró ${name} en el manifiesto de E87.4`);
    const expected = line.split(/\s+/)[0];
    const actual = crypto.createHash('sha256').update(read(name)).digest('hex');
    assert.equal(actual, expected, `Cambió un archivo protegido: ${name}`);
  }
});
