'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const js = fs.readFileSync(path.join(ROOT, 'js/90-nutrition-final-feedback-polish-e71.js'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'css/146-nutrition-final-feedback-polish-e71.css'), 'utf8');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

function loadApi() {
  const window = {};
  const document = { readyState: 'loading', addEventListener() {} };
  const context = { window, document, MutationObserver: function MutationObserver() {}, Set, String, Object, Array };
  vm.runInNewContext(js, context, { filename: '90-nutrition-final-feedback-polish-e71.js' });
  return window.AgendaNutritionFinalFeedbackE71;
}

const api = loadApi();

test('E71 carga una única vez después de los módulos de recetas, despensa y compras', () => {
  assert.match(html, /146-nutrition-final-feedback-polish-e71\.css\?v=e71/);
  assert.match(html, /90-nutrition-final-feedback-polish-e71\.js\?v=e71/);
  assert.equal((html.match(/90-nutrition-final-feedback-polish-e71\.js/g) || []).length, 1);
  assert.ok(html.indexOf('90-nutrition-final-feedback-polish-e71.js') > html.indexOf('89-nutrition-catalog-quality-details-e68.js'));
  assert.match(js, /#e46RecipePantryStatus/);
  assert.match(js, /#e47RecipeExpiryStatus/);
  assert.match(js, /#e48KitchenStatus/);
  assert.match(js, /#e52RecipePrepStatus/);
});

test('E71 normaliza estados existentes sin cambiar su significado', () => {
  assert.equal(api.normalizeDeclaredState('success'), 'success');
  assert.equal(api.normalizeDeclaredState('warning'), 'warning');
  assert.equal(api.normalizeDeclaredState('error'), 'error');
  assert.equal(api.normalizeDeclaredState('loading'), 'loading');
  assert.equal(api.normalizeDeclaredState('info'), 'neutral');
  assert.equal(api.normalizeDeclaredState('unexpected'), '');
});

test('E71 clasifica estados de carga, éxito, advertencia, error y vacío en español', () => {
  assert.equal(api.classifyStatusText('Consultando las recetas y la despensa de tu cuenta…'), 'loading');
  assert.equal(api.classifyStatusText('Análisis listo: 3 recetas pueden aprovechar ingredientes.'), 'success');
  assert.equal(api.classifyStatusText('Plan listo con faltantes y datos por revisar.'), 'warning');
  assert.equal(api.classifyStatusText('No se pudo verificar la disponibilidad.'), 'error');
  assert.equal(api.classifyStatusText('Todavía no hay recetas guardadas.'), 'empty');
  assert.equal(api.classifyStatusText('Vista previa estimada'), 'neutral');
});

test('Los estados declarados por los módulos tienen prioridad sobre el texto', () => {
  assert.equal(api.stateFor({ dataset: { state: 'success' }, textContent: 'Consultando…' }), 'success');
  assert.equal(api.stateFor({ dataset: { kind: 'warning' }, textContent: 'Plan listo' }), 'warning');
  assert.equal(api.stateFor({ dataset: {}, textContent: 'No se pudo cargar la lista.' }), 'error');
});

test('E71 se limita a feedback de recetas, vencimientos, cocina y preparación', () => {
  assert.equal((js.match(/#[A-Za-z][A-Za-z0-9]*Status/g) || []).length >= 5, true);
  assert.doesNotMatch(js, /ensureSupabase|\.from\(|\.rpc\(|localStorage|sessionStorage|fetch\(/);
  assert.match(js, /aria-atomic/);
  assert.match(js, /aria-busy/);
  assert.match(js, /MutationObserver/);
});

test('E71 ofrece tema claro/oscuro, foco visible de estados, movimiento reducido y alto contraste', () => {
  assert.match(css, /body\.light/);
  assert.match(css, /data-e71-state="loading"/);
  assert.match(css, /data-e71-state="success"/);
  assert.match(css, /data-e71-state="warning"/);
  assert.match(css, /data-e71-state="error"/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /forced-colors:\s*active/);
});
