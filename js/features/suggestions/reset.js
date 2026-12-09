import { clearEditorHighlights } from "./highlights.js";

export function resetSuggestions(editor, elements, closePopup) {
  clearEditorHighlights(editor);
  closePopup();
  elements.suggestionsList.replaceChildren();
  elements.suggestionCount.textContent = "0";
  elements.issueCount.textContent = "0";
  elements.suggestionBulkActions.hidden = true;
  elements.suggestionsEmpty.hidden = false;
  elements.suggestionsList.hidden = true;
  elements.suggestionsContent.classList.remove("has-suggestions");
  elements.suggestionsEmptyTitle.textContent = "Nothing to suggest — yet";
  elements.suggestionsEmptyDescription.textContent = "Your writing suggestions will show up here once you start.";
  return [];
}
