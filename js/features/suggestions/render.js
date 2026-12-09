export function renderSuggestions(elements, suggestions) {
  const {
    suggestionsList,
    suggestionCount,
    issueCount,
    suggestionBulkActions,
    suggestionsEmpty,
    suggestionsContent,
    suggestionsEmptyTitle,
    suggestionsEmptyDescription
  } = elements;
  suggestionsList.replaceChildren();
  suggestionCount.textContent = String(suggestions.length);
  issueCount.textContent = String(suggestions.length);
  suggestionBulkActions.hidden = suggestions.length === 0;

  if (suggestions.length === 0) {
    suggestionsEmpty.hidden = false;
    suggestionsList.hidden = true;
    suggestionsContent.classList.remove("has-suggestions");
    suggestionsEmptyTitle.textContent = "No suggestions found";
    suggestionsEmptyDescription.textContent = "Your text looks good as written.";
    return;
  }

  suggestionsEmpty.hidden = true;
  suggestionsList.hidden = false;
  suggestionsContent.classList.add("has-suggestions");

  suggestions.forEach((suggestion) => {
    const item = document.createElement("li");
    item.className = "suggestion-card";

    const heading = document.createElement("div");
    heading.className = "suggestion-card-heading";
    const category = document.createElement("span");
    category.className = `suggestion-category suggestion-category-${suggestion.category}`;
    category.textContent = suggestion.category === "spelling" ? "Spelling / Typo" : suggestion.category;
    heading.append(category);
    const suggestionId = document.createElement("small");
    suggestionId.textContent = `#${suggestion.id}`;
    heading.append(suggestionId);

    const textPair = document.createElement("div");
    textPair.className = "suggestion-text-pair";
    const originalLabel = document.createElement("span");
    originalLabel.textContent = "Original";
    const original = document.createElement("p");
    original.className = "suggestion-original";
    original.textContent = suggestion.original;
    const replacementLabel = document.createElement("span");
    replacementLabel.textContent = "Suggestion";
    const replacement = document.createElement("p");
    replacement.className = "suggestion-replacement";
    replacement.textContent = suggestion.replacement;
    textPair.append(originalLabel, original, replacementLabel, replacement);

    const explanation = document.createElement("p");
    explanation.className = "suggestion-explanation";
    explanation.textContent = suggestion.explanation;
    const actions = document.createElement("div");
    actions.className = "suggestion-card-actions";
    const applyButton = document.createElement("button");
    applyButton.type = "button";
    applyButton.className = "apply-suggestion-button";
    applyButton.dataset.suggestionKey = suggestion.key;
    applyButton.dataset.suggestionAction = "apply";
    applyButton.textContent = "Apply";
    const ignoreButton = document.createElement("button");
    ignoreButton.type = "button";
    ignoreButton.className = "ignore-suggestion-button";
    ignoreButton.dataset.suggestionKey = suggestion.key;
    ignoreButton.dataset.suggestionAction = "ignore";
    ignoreButton.textContent = "Ignore";
    actions.append(applyButton, ignoreButton);
    item.dataset.category = suggestion.category;
    item.classList.add(`suggestion-card-${suggestion.category}`);
    item.append(heading, textPair, explanation, actions);
    suggestionsList.append(item);
  });
}
