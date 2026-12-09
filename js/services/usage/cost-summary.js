import { formatTokenCount } from "./tokens.js";
import { getTokenPrice } from "./costs.js";

export function createCostSummaryUpdater({
  tokenPriceInput,
  priceHint,
  costSummary,
  getLastUsage,
  getSessionTokens
}) {
  return function updateCostSummary() {
    const price = getTokenPrice(tokenPriceInput);
    const lastUsage = getLastUsage();
    const sessionTokens = getSessionTokens();

    priceHint.hidden = price !== null;
    tokenPriceInput.setAttribute("aria-invalid", String(price === null));

    if (!lastUsage) {
      costSummary.textContent = `Last check: — | Session: ${price === null ? "—" : `$${((sessionTokens / 1000000) * price).toFixed(4)}`}`;
      return;
    }

    const lastCost = price === null
      ? "—"
      : `$${((lastUsage.totalTokens / 1000000) * price).toFixed(4)}`;
    const sessionTotal = price === null
      ? "—"
      : `$${((sessionTokens / 1000000) * price).toFixed(4)}`;
    costSummary.textContent = `Last check: ${formatTokenCount(lastUsage.totalTokens)} tokens ~ ${lastCost} | Session: ${sessionTotal}`;
  };
}
