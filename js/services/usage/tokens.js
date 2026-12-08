export function formatTokenCount(count) {
  return count.toLocaleString();
}

export function getUsageCount(usage, names) {
  if (!usage || typeof usage !== "object") {
    return null;
  }

  for (const name of names) {
    const value = usage[name];
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) {
      return Math.round(value);
    }
  }
  return null;
}
