export function extractJsonObject(text) {
  let start = -1;
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (start < 0) {
      if (character === "{") {
        start = index;
        depth = 1;
      }
      continue;
    }

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === '"') {
        inString = false;
      }
      continue;
    }

    if (character === '"') {
      inString = true;
    } else if (character === "{") {
      depth += 1;
    } else if (character === "}") {
      depth -= 1;
      if (depth === 0) {
        return text.slice(start, index + 1);
      }
    }
  }

  return null;
}

export function parseSuggestions(content, sourceText) {
  let payload;
  let recovered = false;

  try {
    payload = JSON.parse(content);
  } catch {
    const jsonObject = extractJsonObject(content);
    if (!jsonObject) {
      throw new Error("The model response did not contain a valid JSON object.");
    }
    try {
      payload = JSON.parse(jsonObject);
      recovered = true;
    } catch {
      throw new Error("Could not recover valid JSON from the model response.");
    }
  }

  if (
    !payload
    || typeof payload.detected_language !== "string"
    || !Array.isArray(payload.suggestions)
  ) {
    throw new Error("The model response is missing detected_language or the suggestions array.");
  }

  const categories = ["grammar", "spelling", "clarity", "punctuation"];
  const validSuggestions = [];
  let skippedCount = 0;

  payload.suggestions.forEach((suggestion, index) => {
    if (
      !suggestion
      || !Number.isInteger(suggestion.id)
      || !categories.includes(suggestion.category)
      || typeof suggestion.original !== "string"
      || typeof suggestion.replacement !== "string"
      || typeof suggestion.explanation !== "string"
      || !Number.isInteger(suggestion.start)
      || !Number.isInteger(suggestion.end)
      || suggestion.start < 0
      || suggestion.end < suggestion.start
      || suggestion.end > sourceText.length
      || sourceText.slice(suggestion.start, suggestion.end) !== suggestion.original
    ) {
      skippedCount += 1;
      return;
    }
    validSuggestions.push({ ...suggestion, key: `suggestion-${index}` });
  });

  return {
    detectedLanguage: payload.detected_language,
    suggestions: validSuggestions,
    skippedCount,
    recovered
  };
}
