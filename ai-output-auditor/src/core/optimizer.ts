import { detectIntent } from "./intent";
import { STRATEGY_MAP } from "./strategy";
import { RULES, type RuleName } from "./rewriter";
import { estimateTokens } from "./tokenizer";
import type { OptimizationResult, OptimizationChange, OptimizationMetrics } from "./types";

function calculateInformationRetention(original: string, optimized: string): number {
  if (!original || original.length === 0) return 1;
  const originalWords = original.split(/\s+/).filter((w) => w.length > 0);
  const optimizedWords = optimized.split(/\s+/).filter((w) => w.length > 0);
  const originalSet = new Set(originalWords.map((w) => w.toLowerCase()));
  let retained = 0;
  for (const word of optimizedWords) {
    if (originalSet.has(word.toLowerCase())) {
      retained++;
    }
  }
  return originalWords.length > 0 ? retained / originalWords.length : 1;
}

export function optimize(aiOutput: string, userQuery: string): OptimizationResult {
  const intent = detectIntent(userQuery);
  const strategy = STRATEGY_MAP[intent.type];
  const originalTokens = estimateTokens(aiOutput);
  let currentText = aiOutput;
  const changes: OptimizationChange[] = [];
  for (const ruleName of strategy.rules) {
    const rule = RULES[ruleName as RuleName];
    if (rule) {
      const previousText = currentText;
      const previousTokens = estimateTokens(previousText);
      if (ruleName === "forceShortAnswer") {
        currentText = (rule as any)(currentText, strategy.maxTokens);
      } else {
        currentText = rule(currentText);
      }
      const newTokens = estimateTokens(currentText);
      const tokensSaved = previousTokens - newTokens;
      if (tokensSaved > 0 && previousText !== currentText) {
        changes.push({
          rule: ruleName,
          description: getRuleDescription(ruleName),
          tokensSaved,
        });
      }
    }
  }
  if (currentText.trim().length === 0) {
    currentText = aiOutput;
  }
  const optimizedTokens = estimateTokens(currentText);
  const compressionRatio = originalTokens > 0 ? 1 - optimizedTokens / originalTokens : 0;
  const informationRetention = calculateInformationRetention(aiOutput, currentText);
  const metrics: OptimizationMetrics = {
    originalTokens,
    optimizedTokens,
    compressionRatio,
    informationRetention,
  };
  return {
    original: aiOutput,
    optimized: currentText,
    intent,
    changes,
    metrics,
  };
}

function getRuleDescription(ruleName: string): string {
  const descriptions: Record<string, string> = {
    removeFillerOpenings: "删除废话开场白",
    removeFillerEndings: "删除废话结尾",
    removeAllFluff: "删除通用填充词",
    extractFirstSentence: "提取第一句",
    extractCodeBlocks: "提取代码块",
    extractNumberedSteps: "提取编号步骤",
    forceShortAnswer: "强制简短回答",
    compressExamples: "压缩示例",
    mergeDuplicates: "合并重复内容",
  };
  return descriptions[ruleName] || ruleName;
}
