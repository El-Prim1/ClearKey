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

export function createPopupAction(label, action, key, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.dataset.popupAction = action;
  if (key) {
    button.dataset.suggestionKey = key;
  }
  button.textContent = label;
  return button;
}

export function renderSuggestionPopup(suggestionPopup, suggestions) {
  suggestionPopup.replaceChildren();

  suggestions.forEach((suggestion) => {
    const card = document.createElement("section");
    card.className = "popup-suggestion";
    card.dataset.category = suggestion.category;

    const heading = document.createElement("div");
    heading.className = "popup-suggestion-heading";
    const category = document.createElement("span");
    category.className = `suggestion-category suggestion-category-${suggestion.category}`;
    category.textContent = suggestion.category === "spelling" ? "Spelling / Typo" : suggestion.category;
    const title = document.createElement("strong");
    title.textContent = `Suggestion #${suggestion.id}`;
    heading.append(category, title);

    const explanation = document.createElement("p");
    explanation.className = "popup-explanation";
    explanation.textContent = suggestion.explanation;

    const originalReplacement = document.createElement("p");
    originalReplacement.className = "popup-original-replacement";
    const original = document.createElement("span");
    original.className = "popup-original";
    original.textContent = suggestion.original || "(insert)";
    const arrow = document.createElement("span");
    arrow.className = "popup-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    const replacement = document.createElement("span");
    replacement.className = "popup-replacement";
    replacement.textContent = suggestion.replacement || "(delete)";
    originalReplacement.append(original, arrow, replacement);

    const actions = document.createElement("div");
    actions.className = "popup-actions";
    actions.append(
      createPopupAction("Apply", "apply", suggestion.key, "apply-suggestion-button"),
      createPopupAction("Ignore", "ignore", suggestion.key, "ignore-suggestion-button")
    );
    card.append(heading, explanation, originalReplacement, actions);
    suggestionPopup.append(card);
  });

  const dismissRow = document.createElement("div");
  dismissRow.className = "popup-dismiss-row";
  dismissRow.append(createPopupAction("Dismiss", "dismiss", "", "popup-dismiss"));
  suggestionPopup.append(dismissRow);
  suggestionPopup.hidden = false;
}

export function createSuggestionPopupController(suggestionPopup) {
  let popupAnchor = null;
  let popupCloseTimer = 0;

  function close() {
    window.clearTimeout(popupCloseTimer);
    popupCloseTimer = 0;
    suggestionPopup.hidden = true;
    popupAnchor = null;
  }

  function cancelClose() {
    window.clearTimeout(popupCloseTimer);
    popupCloseTimer = 0;
  }

  function scheduleClose() {
    window.clearTimeout(popupCloseTimer);
    popupCloseTimer = window.setTimeout(() => {
      popupCloseTimer = 0;
      if (
        (popupAnchor && popupAnchor.matches(":hover"))
        || suggestionPopup.matches(":hover")
      ) {
        return;
      }
      close();
    }, 300);
  }

  function open(highlight, activeSuggestions) {
    let keys;
    try {
      keys = JSON.parse(highlight.dataset.suggestionKeys);
    } catch {
      return;
    }
    const suggestions = activeSuggestions.filter((suggestion) => keys.includes(suggestion.key));
    if (suggestions.length === 0) {
      return;
    }
    if (popupAnchor === highlight && !suggestionPopup.hidden) {
      return;
    }

    popupAnchor = highlight;
    renderSuggestionPopup(suggestionPopup, suggestions);
    positionSuggestionPopup(suggestionPopup, popupAnchor);
  }

  function position() {
    positionSuggestionPopup(suggestionPopup, popupAnchor);
  }

  function getAnchor() {
    return popupAnchor;
  }

  return {
    close,
    cancelClose,
    scheduleClose,
    open,
    position,
    getAnchor
  };
}
