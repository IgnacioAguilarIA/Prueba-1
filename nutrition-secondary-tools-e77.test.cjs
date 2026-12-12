'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const cssPath = path.join(ROOT, 'css', '151-nutrition-secondary-tools-e77.css');
const css = fs.readFileSync(cssPath, 'utf8');

test('E77 se carga una sola vez inmediatamente después de E76', () => {
  const e76 = '<link href="./css/150-nutrition-design-integration-e76.css?v=e76" rel="stylesheet"/>';
  const e77 = '<link href="./css/151-nutrition-secondary-tools-e77.css?v=e77" rel="stylesheet"/>';
  assert.equal((html.match(/151-nutrition-secondary-tools-e77\.css/g) || []).length, 1);
  assert.ok(html.indexOf(e76) >= 0, 'debe conservar la hoja E76');
  assert.ok(html.indexOf(e77) > html.indexOf(e76), 'E77 debe cargarse después de E76');
  assert.ok(html.indexOf(e77) - html.indexOf(e76) < 180, 'las hojas deben permanecer consecutivas');
});

test('E77 integra las herramientas secundarias sin selectores globales genéricos', () => {
  for (const selector of [
    '#nutritionPanel', '.e45-shortcut-layer', '.e52-recipe-prep-overlay',
    '.e52-recipe-prep-toast', '.e48-kitchen-planner', '.e46-recipe-pantry-panel'
  ]) assert.ok(css.includes(selector), `falta integración de ${selector}`);
  assert.doesNotMatch(css, /^(?:button|input|textarea|select|\.modal|\.card)\s*\{/m,
    'no debe redefinir controles o modales globales');
  assert.doesNotMatch(css, /#workoutPanel|#trainingPanel|\.workout-panel\s*\{/i,
    'no debe apuntar a Entrenamiento');
});

test('E77 conserva los contratos y nombres de los componentes existentes', () => {
  for (const selector of [
    '.e45-shortcut-dialog', '.e45-shortcut-card', '.e45-shortcut-primary',
    '.e52-recipe-prep-dialog', '.e52-recipe-prep-primary',
    '.e48-kitchen-disclosure', '.e46-recipe-pantry-panel'
  ]) assert.ok(css.includes(selector), `debe seguir estilizando ${selector} sin renombrarlo`);
  assert.doesNotMatch(css, /addEventListener|fetch\s*\(|supabase|\.from\s*\(/i,
    'la hoja visual no debe introducir eventos ni llamadas de datos');
});

test('E77 define accesibilidad para foco, movimiento reducido y alto contraste', () => {
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /forced-colors:\s*active/);
  assert.match(css, /min-height:\s*44px/);
});
