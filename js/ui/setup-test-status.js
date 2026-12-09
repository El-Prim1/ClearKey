export function createSetupTestStatus(setupTestStatus) {
  return function setSetupTestStatus(message, state) {
    setupTestStatus.textContent = message;
    if (state) {
      setupTestStatus.dataset.state = state;
    } else {
      delete setupTestStatus.dataset.state;
    }
  };
}
