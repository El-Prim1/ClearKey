export function toggleApiKeyVisibility(apiKeyInput, toggleApiKeyButton) {
  const shouldShowKey = apiKeyInput.type === "password";
  apiKeyInput.type = shouldShowKey ? "text" : "password";
  toggleApiKeyButton.setAttribute("aria-label", shouldShowKey ? "Hide API key" : "Show API key");
  toggleApiKeyButton.setAttribute("aria-pressed", String(shouldShowKey));
  toggleApiKeyButton.querySelector(".eye-icon").hidden = shouldShowKey;
  toggleApiKeyButton.querySelector(".eye-off-icon").hidden = !shouldShowKey;
}

export function setProviderPresetSelection(providerButtons, selectedButton) {
  providerButtons.forEach((button) => {
    button.classList.toggle("is-selected", button === selectedButton);
  });
}
