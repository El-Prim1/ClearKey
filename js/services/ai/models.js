import { getProviderErrorMessage } from "./provider-utils.js";

export async function fetchAvailableModels(endpoint, apiKey) {
  const response = await fetch(endpoint, {
    method: "GET",
    headers: { Authorization: `Bearer ${apiKey}` },
    cache: "no-store",
    credentials: "omit",
    redirect: "error"
  });

  if (!response.ok) {
    const providerMessage = getProviderErrorMessage(await response.text());
    throw new Error(providerMessage
      ? `Provider error (${response.status}): ${providerMessage}`
      : `Provider returned HTTP ${response.status}.`);
  }

  const payload = await response.json();
  if (!payload || !Array.isArray(payload.data)) {
    throw new Error("The provider response did not contain a models list.");
  }

  return payload.data
    .map((item) => item && item.id)
    .filter((id) => typeof id === "string" && id.trim());
}
