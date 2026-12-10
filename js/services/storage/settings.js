export function createSettingsStorage({
  storageKey,
  baseUrlInput,
  modelNameInput,
  apiKeyInput,
  showToast
}) {
  let saveErrorLogged = false;

  function saveSettings() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        baseUrl: baseUrlInput.value,
        modelName: modelNameInput.value,
        apiKey: apiKeyInput.value
      }));
      saveErrorLogged = false;
      return true;
    } catch (error) {
      if (!saveErrorLogged) {
        console.error("ClearKey could not save settings in local storage.", error);
        showToast("Settings could not be saved in this browser.", "error");
        saveErrorLogged = true;
      }
      return false;
    }
  }

  function loadSettings() {
    try {
      const savedSettings = localStorage.getItem(storageKey);
      if (savedSettings === null) {
        return;
      }

      const settings = JSON.parse(savedSettings);
      if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
        throw new Error("Saved settings have an invalid format.");
      }

      if (typeof settings.baseUrl === "string") {
        baseUrlInput.value = settings.baseUrl;
      }
      if (typeof settings.modelName === "string") {
        modelNameInput.value = settings.modelName;
      }
      if (typeof settings.apiKey === "string") {
        apiKeyInput.value = settings.apiKey;
      }
    } catch (error) {
      console.error("ClearKey could not load settings from local storage.", error);
      showToast("Saved settings could not be loaded. Check this browser's local storage.", "error");
    }
  }

  return { saveSettings, loadSettings };
}
