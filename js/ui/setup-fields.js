export function syncSetupFields(
  setupBaseUrlInput,
  baseUrlInput,
  setupModelNameInput,
  modelNameInput,
  setupApiKeyInput,
  apiKeyInput
) {
  setupBaseUrlInput.value = baseUrlInput.value;
  setupModelNameInput.value = modelNameInput.value;
  setupApiKeyInput.value = apiKeyInput.value;
}
