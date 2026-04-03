import { patterns } from "./patterns";
import { estimateTokens, charCount } from "./tokenizer";
import { detectIntent } from "./intent";
import { optimize } from "./optimizer";
import type { AuditResult, AuditContext, Issue, IssueType, IntentType } from "./types";

const BASE_SCORE = 100;

function detectFillerOpening(text: string): Issue[] {
  const issues: Issue[] = [];
  const openingPatterns = patterns.filter((p) => p.name === "filler_opening");
  for (const pattern of openingPatterns) {
    const match = text.match(pattern.regex);
    if (match && match[0].length < 80) {
      issues.push({
        type: "filler_opening",
        text: match[0],
        start: 0,
        end: match[0].length,
        severity: pattern.severity,
        suggestion: "直接切入主题",
      });
    }
  }
  return issues;
}

function detectFillerEnding(text: string): Issue[] {
  const issues: Issue[] = [];
  const endingPatterns = patterns.filter((p) => p.name === "filler_ending");
  for (const pattern of endingPatterns) {
    const match = text.match(pattern.regex);
    if (match) {
      const start = text.lastIndexOf(match[0]);
      issues.push({
        type: "filler_ending",
        text: match[0],
        start,
        end: start + match[0].length,
        severity: pattern.severity,
        suggestion: "移除礼貌性结尾",
      });
    }
  }
  return issues;
}

function detectOverListing(text: string): Issue[] {
  const issues: Issue[] = [];
  const listingPattern = patterns.find((p) => p.name === "over_listing");
  if (!listingPattern) return issues;
  const matches = [...text.matchAll(listingPattern.regex)];
  if (matches.length >= 3) {
    for (const match of matches) {
      if (match.index !== undefined) {
        issues.push({
          type: "over_listing",
          text: match[0],
          start: match.index,
          end: match.index + match[0].length,
          severity: listingPattern.severity,
          suggestion: "简化列举，直接陈述要点",
        });
      }
    }
  }
  return issues;
}

function detectGenericFluff(text: string): Issue[] {
  const issues: Issue[] = [];
  const fluffPatterns = patterns.filter((p) => p.name === "generic_fluff");
  for (const pattern of fluffPatterns) {
    const matches = [...text.matchAll(pattern.regex)];
    for (const match of matches) {
      if (match.index !== undefined) {
        issues.push({
          type: "generic_fluff",
          text: match[0],
          start: match.index,
          end: match.index + match[0].length,
          severity: pattern.severity,
          suggestion: "删除此填充词",
        });
      }
    }
  }
  return issues;
}

function detectRepetition(text: string): Issue[] {
  const issues: Issue[] = [];
  const sentences = text.split(/[。！？.!?]+/).filter((s) => s.trim().length > 5);
  for (let i = 0; i < sentences.length; i++) {
    for (let j = i + 1; j < sentences.length; j++) {
      const sim = similarity(sentences[i].trim(), sentences[j].trim());
      if (sim > 0.6) {
        const start = text.indexOf(sentences[j]);
        if (start !== -1) {
          issues.push({
            type: "repetition",
            text: sentences[j],
            start,
            end: start + sentences[j].length,
            severity: "medium",
            suggestion: "删除重复内容",
          });
        }
      }
    }
  }
  return issues;
}

function detectOverExplaining(text: string, context?: AuditContext): Issue[] {
  const issues: Issue[] = [];
  const expectedLength = context?.expectedAnswerLength || "medium";
  const tokenCount = estimateTokens(text);
  let threshold = 300;
  if (expectedLength === "short") threshold = 100;
  if (expectedLength === "long") threshold = 600;
  if (tokenCount > threshold) {
    issues.push({
      type: "over_explaining",
      text: text.substring(0, Math.min(100, text.length)) + "...",
      start: 0,
      end: text.length,
      severity: "high",
      suggestion: `内容过长，建议精简到 ${threshold} tokens 以内`,
    });
  }
  return issues;
}

function similarity(s1: string, s2: string): number {
  const longer = s1.length > s2.length ? s1 : s2;
  const shorter = s1.length > s2.length ? s2 : s1;
  if (longer.length === 0) return 1.0;
  const editDistance = levenshtein(longer, shorter);
  return (longer.length - editDistance) / longer.length;
}

function levenshtein(s1: string, s2: string): number {
  const costs: number[] = [];
  for (let i = 0; i <= s1.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= s2.length; j++) {
      if (i === 0) {
        costs[j] = j;
      } else if (j > 0) {
        let newValue = costs[j - 1];
        if (s1.charAt(i - 1) !== s2.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) costs[s2.length] = lastValue;
  }
  return costs[s2.length];
}

function mergeOverlappingIssues(issues: Issue[]): Issue[] {
  if (issues.length === 0) return [];
  const overExplainingIssue = issues.find((i) => i.type === "over_explaining");
  const otherIssues = issues.filter((i) => i.type !== "over_explaining");
  const sorted = [...otherIssues].sort((a, b) => a.start - b.start);
  const merged: Issue[] = sorted.length > 0 ? [sorted[0]] : [];
  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const last = merged[merged.length - 1];
    if (current.start < last.end) {
      if (current.end > last.end) {
        last.end = current.end;
      }
    } else {
      merged.push(current);
    }
  }
  if (overExplainingIssue) {
    merged.push(overExplainingIssue);
  }
  return merged;
}

function generateOptimizedText(text: string, issues: Issue[]): string {
  let result = text;
  const sortedIssues = [...issues].sort((a, b) => b.start - a.start);
  for (const issue of sortedIssues) {
    result = result.substring(0, issue.start) + result.substring(issue.end);
  }
  return result.replace(/\s+/g, " ").trim();
}

function calculateScore(issues: Issue[]): number {
  let totalPoints = 0;
  const typePoints: Record<IssueType, number> = {
    filler_opening: 5,
    filler_ending: 5,
    over_listing: 10,
    repetition: 15,
    over_explaining: 20,
    generic_fluff: 4,
  };
  for (const issue of issues) {
    totalPoints += typePoints[issue.type] || 5;
  }
  return Math.max(0, BASE_SCORE - totalPoints);
}

function calculateIntentMatchScore(text: string, intentType: IntentType): number {
  let score = 100;
  const hasCodeBlock = /```[\s\S]*?```/g.test(text);
  const hasTable = /\|.*\|/.test(text);
  switch (intentType) {
    case "code_request":
      if (!hasCodeBlock) {
        score -= 30;
      }
      break;
    case "comparison":
      if (!hasTable) {
        score -= 20;
      }
      break;
    case "yes_no":
      if (text.length > 200) {
        score -= 40;
      }
      break;
  }
  return Math.max(0, score);
}

export function audit(output: string, context?: AuditContext): AuditResult {
  const trimmedOutput = output.trim();
  const userQuery = context?.question || "";
  if (trimmedOutput.length === 0) {
    return {
      score: 100,
      wastedTokens: 0,
      totalTokens: 0,
      issues: [],
      intentMatchScore: 100,
    };
  }
  const allIssues: Issue[] = [
    ...detectFillerOpening(trimmedOutput),
    ...detectFillerEnding(trimmedOutput),
    ...detectOverListing(trimmedOutput),
    ...detectGenericFluff(trimmedOutput),
    ...detectRepetition(trimmedOutput),
    ...detectOverExplaining(trimmedOutput, context),
  ];
  const mergedIssues = mergeOverlappingIssues(allIssues);
  const totalTokens = estimateTokens(trimmedOutput);
  const wastedChars = mergedIssues.reduce((sum, issue) => sum + (issue.end - issue.start), 0);
  const wastedTokens = Math.ceil(wastedChars * 0.5);
  const optimizedText = generateOptimizedText(trimmedOutput, mergedIssues);
  let optimizationResult;
  let intentMatchScore = 100;
  let suggestedOutput;
  if (userQuery) {
    const intent = detectIntent(userQuery);
    intentMatchScore = calculateIntentMatchScore(trimmedOutput, intent.type);
    optimizationResult = optimize(trimmedOutput, userQuery);
    if (optimizationResult.metrics.compressionRatio < 0.8) {
      suggestedOutput = optimizationResult.optimized;
    }
  }
  return {
    score: calculateScore(mergedIssues),
    wastedTokens,
    totalTokens,
    issues: mergedIssues,
    optimizedText: optimizedText !== trimmedOutput ? optimizedText : undefined,
    intentMatchScore,
    optimization: optimizationResult,
    suggestedOutput,
  };
}
