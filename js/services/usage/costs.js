export function getTokenPrice(tokenPriceInput) {
  const rawPrice = tokenPriceInput.value.trim();
  if (!rawPrice) {
    return null;
  }

  const price = Number(rawPrice);
  return Number.isFinite(price) && price >= 0 ? price : null;
}
