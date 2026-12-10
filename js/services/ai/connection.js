import { getProviderErrorMessage } from "./provider-utils.js";

export async function testApiKeyConnection(endpoint, apiKey, signal) {
  const response = await fetch(endpoint, {
    method: "GET",
    headers: { Authorization: `Bearer ${apiKey}` },
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    signal
  });

  if (response.ok) {
    return { ok: true };
  }

  return {
    ok: false,
    status: response.status,
    statusText: response.statusText,
    providerMessage: getProviderErrorMessage(await response.text())
  };
}
