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
