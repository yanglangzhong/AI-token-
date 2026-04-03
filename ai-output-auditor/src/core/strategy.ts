import type { IntentType, OptimizationStrategy } from "./types";
import type { RuleName } from "./rewriter";

export const STRATEGY_MAP: Record<IntentType, OptimizationStrategy> = {
  code_request: {
    priority: ["extract", "rewrite", "compress"],
    rules: [
      "extractCodeBlocks",
      "removeFillerOpenings",
      "removeFillerEndings",
      "removeAllFluff",
      "compressExamples",
    ] as RuleName[],
    maxTokens: 500,
  },
  explanation: {
    priority: ["rewrite", "compress", "extract"],
    rules: [
      "removeFillerOpenings",
      "removeFillerEndings",
      "removeAllFluff",
      "mergeDuplicates",
      "compressExamples",
    ] as RuleName[],
    maxTokens: 800,
  },
  comparison: {
    priority: ["rewrite", "extract", "compress"],
    rules: [
      "removeFillerOpenings",
      "removeFillerEndings",
      "removeAllFluff",
    ] as RuleName[],
    maxTokens: 600,
  },
  how_to: {
    priority: ["extract", "rewrite", "compress"],
    rules: [
      "extractNumberedSteps",
      "removeFillerOpenings",
      "removeFillerEndings",
      "removeAllFluff",
    ] as RuleName[],
    maxTokens: 700,
  },
  yes_no: {
    priority: ["rewrite", "compress", "extract"],
    rules: [
      "extractFirstSentence",
      "removeFillerOpenings",
      "removeFillerEndings",
      "removeAllFluff",
      "forceShortAnswer",
    ] as RuleName[],
    maxTokens: 150,
  },
  creative: {
    priority: ["rewrite", "compress"],
    rules: [
      "removeFillerOpenings",
      "removeFillerEndings",
    ] as RuleName[],
    maxTokens: 1000,
  },
  summarization: {
    priority: ["compress", "rewrite", "extract"],
    rules: [
      "removeFillerOpenings",
      "removeFillerEndings",
      "removeAllFluff",
      "compressExamples",
      "mergeDuplicates",
    ] as RuleName[],
    maxTokens: 400,
  },
  debugging: {
    priority: ["extract", "rewrite", "compress"],
    rules: [
      "extractCodeBlocks",
      "removeFillerOpenings",
      "removeFillerEndings",
      "removeAllFluff",
    ] as RuleName[],
    maxTokens: 600,
  },
  translation: {
    priority: ["rewrite", "compress"],
    rules: [
      "removeFillerOpenings",
      "removeFillerEndings",
      "removeAllFluff",
    ] as RuleName[],
    maxTokens: 500,
  },
};
