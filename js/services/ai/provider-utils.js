export function getProviderErrorMessage(responseText) {
  if (!responseText) {
    return "";
  }

  try {
    const payload = JSON.parse(responseText);
    if (payload && payload.error) {
      if (typeof payload.error === "string") {
        return payload.error;
      }
      if (typeof payload.error.message === "string") {
        return payload.error.message;
      }
    }
    if (payload && typeof payload.message === "string") {
      return payload.message;
    }
  } catch {
    // Non-JSON provider errors are shown as plain text below.
  }

  return responseText.replace(/\s+/g, " ").trim().slice(0, 240);
}
