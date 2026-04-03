import { patterns } from "./patterns";

function removeFillerOpenings(text: string): string {
  let result = text;
  const openingPatterns = patterns.filter((p) => p.name === "filler_opening");
  for (const pattern of openingPatterns) {
    result = result.replace(pattern.regex, "");
  }
  return result.trim();
}

function removeFillerEndings(text: string): string {
  let result = text;
  const endingPatterns = patterns.filter((p) => p.name === "filler_ending");
  for (const pattern of endingPatterns) {
    result = result.replace(pattern.regex, "");
  }
  return result.trim();
}

function removeAllFluff(text: string): string {
  let result = text;
  const fluffPatterns = patterns.filter((p) => p.name === "generic_fluff");
  for (const pattern of fluffPatterns) {
    result = result.replace(pattern.regex, "");
  }
  return result.trim();
}

function extractFirstSentence(text: string): string {
  const match = text.match(/^[^。！？.!?]+[。！？.!?]/);
  if (match) {
    return match[0].trim();
  }
  const firstPart = text.split(/[。！？.!?]/)[0];
  return firstPart.trim() + "。";
}

function extractCodeBlocks(text: string): string {
  const codeBlockRegex = /```[\s\S]*?```/g;
  const codeBlocks = text.match(codeBlockRegex);
  if (codeBlocks && codeBlocks.length > 0) {
    return codeBlocks.join("\n\n");
  }
  const inlineCodeRegex = /`[^`]+`/g;
  const inlineCodes = text.match(inlineCodeRegex);
  if (inlineCodes && inlineCodes.length > 0) {
    return inlineCodes.join("\n");
  }
  return text;
}

function extractNumberedSteps(text: string): string {
  const stepRegex = /(\d+[.、]\s*[^\n]+)/g;
  const steps = text.match(stepRegex);
  if (steps && steps.length > 0) {
    return steps.join("\n");
  }
  return text;
}

function forceShortAnswer(text: string, maxLength: number = 100): string {
  const firstSentence = extractFirstSentence(text);
  if (firstSentence.length <= maxLength) {
    return firstSentence;
  }
  return firstSentence.substring(0, maxLength) + "…";
}

function compressExamples(text: string): string {
  let result = text;
  const exampleRegex = /(例如|比如|举个例子|例如：|比如：)[^。！？.!?]*[。！？.!?]/g;
  result = result.replace(exampleRegex, "");
  return result.trim();
}

function mergeDuplicates(text: string): string {
  const sentences = text.split(/[。！？.!?]+/).filter((s) => s.trim().length > 0);
  const uniqueSentences: string[] = [];
  const seen = new Set<string>();
  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    const normalized = trimmed.toLowerCase().replace(/\s+/g, "");
    if (!seen.has(normalized)) {
      seen.add(normalized);
      uniqueSentences.push(trimmed);
    }
  }
  return uniqueSentences.join("。") + "。";
}

export const RULES = {
  removeFillerOpenings,
  removeFillerEndings,
  removeAllFluff,
  extractFirstSentence,
  extractCodeBlocks,
  extractNumberedSteps,
  forceShortAnswer,
  compressExamples,
  mergeDuplicates,
};

export type RuleName = keyof typeof RULES;
