import { audit } from "./analyzer";
import { estimateTokens } from "./tokenizer";
import type {
  BenchmarkRequest,
  BenchmarkResult,
  BenchmarkModelResult,
  BenchmarkRanking,
  ModelName,
  Issue,
} from "./types";

function calculateFillerRate(issues: Issue[], totalTokens: number): number {
  if (totalTokens === 0) return 0;
  const wastedChars = issues.reduce((sum, issue) => sum + (issue.end - issue.start), 0);
  const wastedTokens = Math.ceil(wastedChars * 0.5);
  return (wastedTokens / totalTokens) * 100;
}

function calculateWeightedScore(
  efficiencyScore: number,
  responseTime: number | undefined,
  fillerRate: number
): number {
  const speedScore = responseTime ? Math.max(0, 100 - (responseTime * 10)) : 50;
  const fillerScore = 100 - fillerRate;
  const efficiencyWeight = 0.4;
  const speedWeight = 0.2;
  const fillerWeight = 0.4;
  return (
    efficiencyScore * efficiencyWeight +
    speedScore * speedWeight +
    fillerScore * fillerWeight
  );
}

export function runBenchmark(
  request: BenchmarkRequest,
  modelOutputs: Record<ModelName, string>
): BenchmarkResult {
  const results: BenchmarkModelResult[] = [];
  for (const model of request.models) {
    const output = modelOutputs[model] || "";
    const auditResult = audit(output);
    const tokenCount = estimateTokens(output);
    const fillerRate = calculateFillerRate(auditResult.issues, tokenCount);
    const optimizedLength = auditResult.optimizedText
      ? estimateTokens(auditResult.optimizedText)
      : tokenCount;
    results.push({
      model,
      output,
      metrics: {
        tokenCount,
        efficiencyScore: auditResult.score,
        fillerRate,
      },
      issues: auditResult.issues,
      optimizedLength,
    });
  }
  const rankings: BenchmarkRanking[] = results
    .map((result) => ({
      model: result.model,
      score: calculateWeightedScore(
        result.metrics.efficiencyScore,
        result.metrics.responseTime,
        result.metrics.fillerRate
      ),
      rank: 0,
    }))
    .sort((a, b) => b.score - a.score)
    .map((item, index) => ({ ...item, rank: index + 1 }));
  const winner = rankings.length > 0 ? rankings[0].model : "other";
  return {
    query: request.query,
    results,
    winner,
    rankings,
  };
}

export function getModelLabel(model: ModelName): string {
  const labels: Record<ModelName, string> = {
    "gpt-4": "GPT-4",
    "claude-3": "Claude 3",
    kimi: "Kimi",
    deepseek: "DeepSeek",
    other: "其他模型",
  };
  return labels[model] || model;
}
