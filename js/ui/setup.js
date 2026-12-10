export function createSetupController({
  setupModal,
  setupBackButton,
  setupNextButton,
  setupFinishButton,
  setupBaseUrlInput,
  setupModelNameInput,
  setupApiKeyInput,
  baseUrlInput,
  modelNameInput,
  apiKeyInput,
  setupDismissedStorageKey,
  showToast
}) {
  let currentStep = 1;

  function showSetupStep(step) {
    currentStep = step;
    document.querySelectorAll("[data-setup-step]").forEach((panel) => {
      panel.hidden = Number(panel.dataset.setupStep) !== step;
    });
    document.querySelectorAll("[data-step-indicator]").forEach((indicator) => {
      const indicatorStep = Number(indicator.dataset.stepIndicator);
      indicator.classList.toggle("is-active", indicatorStep === step);
      indicator.classList.toggle("is-complete", indicatorStep < step);
    });
    setupBackButton.hidden = step === 1;
    setupNextButton.hidden = step === 3;
    setupFinishButton.hidden = step !== 3;
  }

  function syncSetupFields() {
    setupBaseUrlInput.value = baseUrlInput.value;
    setupModelNameInput.value = modelNameInput.value;
    setupApiKeyInput.value = apiKeyInput.value;
  }

  function persistSetupDismissal() {
    try {
      localStorage.setItem(setupDismissedStorageKey, "true");
    } catch (error) {
      console.error("ClearKey could not save the setup dismissal in local storage.", error);
      showToast("Setup preference could not be saved in this browser.", "error");
    }
  }

  function maybeOpenSetupModal() {
    if (apiKeyInput.value.trim()) {
      return;
    }

    let setupDismissed = false;
    try {
      setupDismissed = localStorage.getItem(setupDismissedStorageKey) === "true";
    } catch (error) {
      console.error("ClearKey could not read the setup preference from local storage.", error);
      showToast("Setup preference could not be read in this browser.", "error");
    }

    if (!setupDismissed) {
      showSetupStep(1);
      setupModal.showModal();
      setupBaseUrlInput.focus();
    }
  }

  function focusSettingInput(input) {
    if (!setupModal.open) {
      input.focus();
      return;
    }

    if (input === baseUrlInput) {
      showSetupStep(1);
      setupBaseUrlInput.focus();
    } else if (input === modelNameInput) {
      showSetupStep(2);
      setupModelNameInput.focus();
    } else {
      showSetupStep(3);
      setupApiKeyInput.focus();
    }
  }

  return {
    showSetupStep,
    syncSetupFields,
    persistSetupDismissal,
    maybeOpenSetupModal,
    focusSettingInput,
    getCurrentStep: () => currentStep
  };
}
