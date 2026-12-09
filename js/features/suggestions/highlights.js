function appendTextWithBreaks(container, text) {
  const lines = text.split("\n");
  lines.forEach((line, index) => {
    if (index > 0) {
      container.append(document.createElement("br"));
    }
    if (line) {
      container.append(document.createTextNode(line));
    }
  });
}

export function renderEditorHighlights(editor, text, suggestions) {
  editor.replaceChildren();
  const points = new Set([0, text.length]);
  suggestions.forEach((suggestion) => {
    points.add(suggestion.start);
    points.add(suggestion.end);
  });
  const offsets = Array.from(points).sort((left, right) => left - right);

  offsets.forEach((start, index) => {
    const insertionSuggestions = suggestions.filter(
      (suggestion) => suggestion.start === start && suggestion.end === start
    );
    insertionSuggestions.forEach((suggestion) => {
      const marker = document.createElement("span");
      marker.className = `suggestion-highlight suggestion-highlight-${suggestion.category} suggestion-insertion-marker`;
      marker.dataset.suggestionKeys = JSON.stringify([suggestion.key]);
      marker.setAttribute("aria-label", `${suggestion.category} suggestion`);
      editor.append(marker);
    });

    if (index === offsets.length - 1) {
      return;
    }

    const end = offsets[index + 1];
    if (end <= start) {
      return;
    }
    const segment = text.slice(start, end);
    const overlapping = suggestions.filter(
      (suggestion) => suggestion.start < end && suggestion.end > start
    );
    if (overlapping.length === 0) {
      appendTextWithBreaks(editor, segment);
      return;
    }

    const highlight = document.createElement("span");
    highlight.className = `suggestion-highlight suggestion-highlight-${overlapping[0].category}`;
    highlight.dataset.suggestionKeys = JSON.stringify(overlapping.map((suggestion) => suggestion.key));
    appendTextWithBreaks(highlight, segment);
    editor.append(highlight);
  });

  editor.dataset.empty = String(text.length === 0);
}

export function clearEditorHighlights(editor) {
  Array.from(editor.querySelectorAll(".suggestion-highlight")).forEach((highlight) => {
    if (highlight.classList.contains("suggestion-insertion-marker")) {
      highlight.remove();
      return;
    }
    const parent = highlight.parentNode;
    while (highlight.firstChild) {
      parent.insertBefore(highlight.firstChild, highlight);
    }
    parent.removeChild(highlight);
  });
}
