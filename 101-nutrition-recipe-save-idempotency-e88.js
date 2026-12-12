/* AgendaFICH E88 — clave estable por formulario para crear recetas sin duplicados.
 * Se integra con la API ya existente y no modifica el editor, comidas ni Entrenamiento.
 */
(function () {
  'use strict';

  const api = window.AgendaNutritionData;
  if (!api || typeof api.saveRecipe !== 'function' || api.saveRecipe.__e88Wrapped) return;

  function activeUserId() {
    try {
      if (typeof currentUser !== 'undefined' && currentUser?.id) return String(currentUser.id);
    } catch (_) {}
    try { return String(window.currentUser?.id || ''); } catch (_) { return ''; }
  }

  function createUuid() {
    const cryptoApi = window.crypto || (typeof globalThis !== 'undefined' ? globalThis.crypto : null);
    if (typeof cryptoApi?.randomUUID === 'function') return cryptoApi.randomUUID();
    if (typeof cryptoApi?.getRandomValues === 'function') {
      const bytes = new Uint8Array(16);
      cryptoApi.getRandomValues(bytes);
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    throw new Error('El navegador no pudo generar una clave segura para guardar la receta. Actualizalo e intentá nuevamente.');
  }

  const originalSaveRecipe = api.saveRecipe.bind(api);
  async function saveRecipeWithStableKey(recipe) {
    if (recipe?.id) return originalSaveRecipe(recipe);

    const form = document.getElementById('nutritionRecipeSaveForm');
    const uid = activeUserId();
    if (form) {
      const previousOwner = String(form.dataset.e88RequestOwner || '');
      if (previousOwner && uid && previousOwner !== uid) {
        throw new Error('La cuenta activa cambió. Cerrá este formulario y volvé a abrirlo con la cuenta correcta antes de guardar.');
      }
      if (uid) form.dataset.e88RequestOwner = uid;
      if (!form.dataset.e88RequestKey) form.dataset.e88RequestKey = createUuid();
      const operationKey = form.dataset.e88RequestKey;
      const result = await originalSaveRecipe({ ...recipe, operationKey });
      // Al confirmar el guardado, el siguiente alta en el mismo modal recibe
      // otra clave. Si falla la respuesta, no se borra y el reintento reutiliza.
      if (result?.ok && form.dataset.e88RequestKey === operationKey) {
        delete form.dataset.e88RequestKey;
        delete form.dataset.e88RequestOwner;
      }
      return result;
    }

    // Compatibilidad para llamadas internas que no nacen del modal.
    return originalSaveRecipe({ ...recipe, operationKey: createUuid() });
  }
  Object.defineProperty(saveRecipeWithStableKey, '__e88Wrapped', { value: true });
  api.saveRecipe = saveRecipeWithStableKey;
})();
