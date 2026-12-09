export function setStatus(elements, message) {
  elements.documentStatus.textContent = message;
  elements.headerSaveStatus.textContent = message.replace(/^All changes saved$/u, "Saved").replace(/^Saved in this browser$/u, "Saved");
}
