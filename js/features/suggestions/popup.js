export function positionSuggestionPopup(suggestionPopup, popupAnchor) {
  if (suggestionPopup.hidden || !popupAnchor || !popupAnchor.isConnected) {
    return;
  }

  const anchorRect = popupAnchor.getBoundingClientRect();
  const popupRect = suggestionPopup.getBoundingClientRect();
  const margin = 12;
  let left = Math.min(anchorRect.left, window.innerWidth - popupRect.width - margin);
  left = Math.max(margin, left);

  let top = anchorRect.bottom + 8;
  if (top + popupRect.height > window.innerHeight - margin) {
    top = anchorRect.top - popupRect.height - 8;
  }
  top = Math.max(margin, Math.min(top, window.innerHeight - popupRect.height - margin));

  suggestionPopup.style.left = `${left}px`;
  suggestionPopup.style.top = `${top}px`;
}
