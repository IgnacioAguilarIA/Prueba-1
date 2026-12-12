const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '../js/95-nutrition-label-portion-converter-e81.js'), 'utf8');
const context = {
  window: {},
  document: { readyState: 'loading', addEventListener() {} },
  console,
  Number,
  Math,
  String,
  Object,
  Array,
  Event: class Event {}
};
vm.runInNewContext(source, context, { filename: '95-nutrition-label-portion-converter-e81.js' });
const api = context.window.AgendaNutritionPortionConverterE81;

test('E81 exposes a deterministic conversion API without a browser or persistence provider', () => {
  assert.equal(typeof api.calculate, 'function');
  assert.equal(typeof api.parseDecimal, 'function');
  assert.equal(context.window.AgendaNutritionData, undefined);
});

test('converts label values from a 45 g serving to per-100-g values', () => {
  const result = api.calculate({
    portionGrams: '45', calories: '81', protein: '4,5', carbs: '20,25', fat: '2,25', fiber: '1,8'
  });
  assert.equal(result.portionGrams, 45);
  assert.deepEqual(JSON.parse(JSON.stringify(result.valuesPer100g)), {
    calories: 180, protein: 10, carbs: 45, fat: 5, fiber: 4
  });
  assert.equal(result.fiberReported, true);
});

test('does not invent a fiber value when the label leaves it blank', () => {
  const result = api.calculate({
    portionGrams: '50', calories: '90', protein: '5', carbs: '12', fat: '2', fiber: ''
  });
  assert.equal(result.fiberReported, false);
  assert.equal(Object.hasOwn(result.valuesPer100g, 'fiber'), false);
});

test('accepts a decimal comma but rejects ambiguous thousands separators and text', () => {
  assert.equal(api.parseDecimal('2,75'), 2.75);
  assert.ok(Number.isNaN(api.parseDecimal('1.234,56')));
  assert.ok(Number.isNaN(api.parseDecimal('2 kcal')));
});

test('rejects missing required nutrients and portion weights outside 1–5000 g', () => {
  assert.throws(() => api.calculate({ portionGrams: '50', calories: '', protein: '2', carbs: '3', fat: '1' }), /calorías/);
  for (const portionGrams of ['0', '0,5', '5001', '-2', 'abc']) {
    assert.throws(() => api.calculate({ portionGrams, calories: '10', protein: '1', carbs: '2', fat: '1' }), /peso real/);
  }
});

test('rejects negative, nonnumeric, out-of-range and implausible mass values', () => {
  assert.throws(() => api.calculate({ portionGrams: '50', calories: '-1', protein: '1', carbs: '2', fat: '1' }), /Calorías/);
  assert.throws(() => api.calculate({ portionGrams: '50', calories: '10', protein: 'x', carbs: '2', fat: '1' }), /Proteínas/);
  assert.throws(() => api.calculate({ portionGrams: '50', calories: '600', protein: '1', carbs: '2', fat: '1' }), /supera 1000/);
  assert.throws(() => api.calculate({ portionGrams: '50', calories: '100', protein: '30', carbs: '20', fat: '10' }), /superan 100,5/);
});
