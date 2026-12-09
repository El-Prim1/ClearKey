import { formatTokenCount, getUsageCount } from "./tokens.js";

export function createTokenUsageRecorder({
  inputTokenCount,
  outputTokenCount,
  totalTokenCount,
  setLastUsage,
  addSessionTokens,
  updateCostSummary
}) {
  return function recordTokenUsage(usage, inputText, outputText) {
    const reportedInput = getUsageCount(usage, ["prompt_tokens", "input_tokens"]);
    const reportedOutput = getUsageCount(usage, ["completion_tokens", "output_tokens"]);
    const totalReported = getUsageCount(usage, ["total_tokens"]);
    const hasReportedBreakdown = reportedInput !== null && reportedOutput !== null;
    const inputTokens = hasReportedBreakdown
      ? reportedInput
      : Math.ceil(inputText.length / 4);
    const outputTokens = hasReportedBreakdown
      ? reportedOutput
      : Math.ceil(outputText.length / 4);
    const totalTokens = hasReportedBreakdown && totalReported !== null
      ? totalReported
      : inputTokens + outputTokens;

    setLastUsage({ inputTokens, outputTokens, totalTokens });
    addSessionTokens(totalTokens);
    inputTokenCount.textContent = formatTokenCount(inputTokens);
    outputTokenCount.textContent = formatTokenCount(outputTokens);
    totalTokenCount.textContent = formatTokenCount(totalTokens);
    updateCostSummary();
  };
}
