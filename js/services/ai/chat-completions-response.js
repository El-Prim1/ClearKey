export function parseChatCompletionResponse(responseText) {
  let providerResponse;
  try {
    providerResponse = JSON.parse(responseText);
  } catch {
    throw new Error("The provider returned an invalid response.");
  }

  const choices = providerResponse && providerResponse.choices;
  const message = Array.isArray(choices) && choices[0] && choices[0].message;
  let content = message && message.content;
  if (Array.isArray(content)) {
    content = content
      .filter((part) => part && typeof part.text === "string")
      .map((part) => part.text)
      .join("");
  }

  return {
    content,
    usage: providerResponse && providerResponse.usage
  };
}
