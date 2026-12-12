const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('E89 carga su módulo y estilos sin sustituir el editor principal', () => {
  const html = read('index.html');
  assert.match(html, /css\/165-nutrition-recipe-editor-layout-e89\.css\?v=e89/);
  assert.match(html, /js\/102-nutrition-recipe-editor-layout-e89\.js\?v=e89/);
  assert.match(html, /js\/101-nutrition-recipe-save-idempotency-e88\.js\?v=e88[\s\S]*js\/102-nutrition-recipe-editor-layout-e89\.js\?v=e89/);
});

test('E89 conserva los selectores y controles de formulario que usa la persistencia', () => {
  const source = read('js/102-nutrition-recipe-editor-layout-e89.js');
  for (const id of [
    'nutritionRecipeSaveForm', 'nutritionRecipeName', 'nutritionRecipeServings',
    'nutritionRecipeNotes', 'nutritionRecipeInstructions', 'nutritionRecipePrepTime',
    'nutritionRecipeCookTime', 'nutritionRecipeFinishedWeight',
    'nutrition-recipe-editor-section', 'nutrition-recipe-add-ingredient'
  ]) assert.ok(source.includes(id), `Falta conservar ${id}`);
  const coreEditor = read('js/58-nutrition-advanced.js');
  for (const id of ['nutritionRecipeIngredientEditor','nutritionRecipeIngredientSearch','nutritionRecipeIngredientSearchBtn','nutritionRecipeSaveBtn']) {
    assert.ok(coreEditor.includes(id), `El módulo original debe conservar ${id}`);
  }
  assert.doesNotMatch(source, /AgendaNutritionData\s*\.\s*saveRecipe\s*=|\.saveRecipe\s*=/);
  assert.doesNotMatch(source, /fetch\s*\(|localStorage|sessionStorage/);
});

test('E89 limita la presentación al modal de recetas y respeta accesibilidad', () => {
  const css = read('css/165-nutrition-recipe-editor-layout-e89.css');
  assert.ok(css.split('\n').filter(line => line.trim().startsWith('#')).every(line => line.trim().startsWith('#nutritionAdvancedModal')));
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /forced-colors/);
  assert.match(css, /max-width:\s*620px/);
});
