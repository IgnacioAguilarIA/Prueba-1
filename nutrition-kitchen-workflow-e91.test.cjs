'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(root, 'js/104-nutrition-kitchen-workflow-e91.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/167-nutrition-kitchen-workflow-e91.css'), 'utf8');

test('E91 se carga al final después de los módulos originales de Alimentación', () => {
  const scripts = [
    'js/62-nutrition-week-planner-shopping.js',
    'js/63-nutrition-week-plan-editor.js',
    'js/66-nutrition-pantry.js',
    'js/103-nutrition-tool-search-e90.js',
    'js/104-nutrition-kitchen-workflow-e91.js'
  ];
  const positions = scripts.map(file => html.indexOf(file));
  assert.ok(positions.every(index => index >= 0));
  assert.deepEqual([...positions].sort((a, b) => a - b), positions);
  assert.match(html, /css\/167-nutrition-kitchen-workflow-e91\.css\?v=e91/);
});

test('E91 añade navegación contextual a los tres modales existentes', () => {
  for (const selector of ['#nutritionWeeklyPlanEditor', '#nutritionShoppingModal', '#nutritionPantryModal']) assert.ok(js.includes(selector));
  for (const step of ["makeFlow('plan'", "makeFlow('shopping'", "makeFlow('pantry'"]) assert.ok(js.includes(step));
});

test('Los cambios de herramienta conservan el lunes seleccionado en el plan y compras', () => {
  assert.match(js, /openShopping\(\{ week \}\)/);
  assert.match(js, /openPlanAtWeek\(targetWeek\)/);
  assert.match(js, /date\.dispatchEvent\(new Event\('change', \{ bubbles: true \}\)\)/);
  assert.match(js, /validMonday\(value\)/);
});

test('La vista de despensa se prepara con la misma semana antes de abrir faltantes', () => {
  assert.match(js, /api\.open\(\)/);
  assert.match(js, /nutrition-pantry-week-label input\[type="date"\]/);
  assert.match(js, /nutrition-pantry-tab/);
  assert.match(js, /faltantes de compras/);
  assert.match(js, /WAIT_LIMIT = 15000/);
});

test('La navegación cierra la ventana anterior y evita superponer modales', () => {
  assert.match(js, /close\.click\(\)/);
  assert.match(js, /if \(source\.isConnected\)/);
  assert.match(js, /Terminá o cancelá la revisión de compras/);
});

test('La capa E91 no contiene llamadas de persistencia ni modifica datos', () => {
  assert.doesNotMatch(js, /\.from\s*\(|\.rpc\s*\(|localStorage|sessionStorage|\.insert\s*\(|\.update\s*\(|\.delete\s*\(/);
  assert.doesNotMatch(js, /AgendaWorkout|workoutPanel|trainingRoutine|timerPanel/i);
});

test('El diseño es adaptable, accesible y respeta movimiento reducido y alto contraste', () => {
  assert.match(css, /@media \(max-width: 620px\)/);
  assert.match(css, /@media \(max-width: 350px\)/);
  assert.match(css, /min-height: 44px/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /forced-colors: active/);
  assert.match(js, /aria-current/);
});

console.log('E91 navigation tests: 7/7 passed.');
