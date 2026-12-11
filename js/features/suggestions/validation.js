export function suggestionsOverlap(first, second) {
  if (first.start === first.end && second.start === second.end) {
    return first.start === second.start;
  }
  if (first.start === first.end) {
    return first.start > second.start && first.start < second.end;
  }
  if (second.start === second.end) {
    return second.start > first.start && second.start < first.end;
  }
  return first.start < second.end && second.start < first.end;
}

export function getRemainingSuggestionsAfterApply(suggestions, appliedSuggestion) {
  const offsetChange = appliedSuggestion.replacement.length
    - (appliedSuggestion.end - appliedSuggestion.start);
  const remaining = [];

  suggestions.forEach((other) => {
    if (other.key === appliedSuggestion.key || suggestionsOverlap(appliedSuggestion, other)) {
      return;
    }
    if (other.end <= appliedSuggestion.start) {
      remaining.push(other);
    } else if (other.start >= appliedSuggestion.end) {
      remaining.push({
        ...other,
        start: other.start + offsetChange,
        end: other.end + offsetChange
      });
    }
  });

  return remaining;
}
