export function updateCounts(editor, elements, getEditorText) {
  const text = getEditorText(editor);
  const trimmedText = text.trim();
  elements.wordCount.textContent = trimmedText ? String(trimmedText.split(/\\s+/u).length) : "0";
  elements.headerWordCount.textContent = elements.wordCount.textContent;
  elements.characterCount.textContent = String(Array.from(text).length);
  elements.headerDocumentName.textContent = elements.documentTitleInput.value.trim() || "Untitled document";
  editor.dataset.empty = String(text.length === 0);
}
