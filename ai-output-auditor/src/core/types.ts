export type IssueType =
  | "filler_opening"
  | "filler_ending"
  | "over_listing"
  | "repetition"
  | "over_explaining"
  | "generic_fluff";

export interface Issue {
  type: IssueType;
  text: string;
  start: number;
  end: number;
  severity: "low" | "medium" | "high";
  suggestion?: string;
}

export interface AuditContext {
  expectedAnswerLength?: "short" | "medium" | "long";
  question?: string;
}

export type IntentType =
  | "code_request"
  | "explanation"
  | "comparison"
  | "how_to"
  | "yes_no"
  | "creative"
  | "summarization"
  | "debugging"
  | "translation";

export interface Intent {
  type: IntentType;
  confidence: number;
  keyEntities: string[];
  constraints: {
    format?: "code" | "table" | "list";
    maxLength?: number;
    language?: string;
  };
}

export interface OptimizationStrategy {
  priority: ("rewrite" | "compress" | "extract")[];
  rules: string[];
  maxTokens: number;
}

export interface OptimizationMetrics {
  originalTokens: number;
  optimizedTokens: number;
  compressionRatio: number;
  informationRetention: number;
}

export interface OptimizationChange {
  rule: string;
  description: string;
  tokensSaved: number;
}

export interface OptimizationResult {
  original: string;
  optimized: string;
  intent: Intent;
  changes: OptimizationChange[];
  metrics: OptimizationMetrics;
}

export interface AuditResult {
  score: number;
  wastedTokens: number;
  totalTokens: number;
  issues: Issue[];
  optimizedText?: string;
  intentMatchScore: number;
  optimization?: OptimizationResult;
  suggestedOutput?: string;
}

export interface Pattern {
  name: IssueType;
  regex: RegExp;
  severity: "low" | "medium" | "high";
  points: number;
  replacement?: (match: string) => string;
}

export type ModelName = "gpt-4" | "claude-3" | "kimi" | "deepseek" | "other";

export interface Conversation {
  id: string;
  date: number;
  model: ModelName;
  query: string;
  output: string;
  score: number;
  tokens: number;
  wastedTokens: number;
  issues: Issue[];
  intentType?: IntentType;
}

export interface DailyStats {
  date: string;
  totalTokens: number;
  wastedTokens: number;
  avgScore: number;
  conversationCount: number;
}

export interface ModelStats {
  model: ModelName;
  totalUsage: number;
  avgEfficiency: number;
  totalTokens: number;
}

export interface BenchmarkRequest {
  query: string;
  models: ModelName[];
}

export interface BenchmarkModelResult {
  model: ModelName;
  output: string;
  metrics: {
    tokenCount: number;
    efficiencyScore: number;
    fillerRate: number;
    responseTime?: number;
    accuracyScore?: number;
  };
  issues: Issue[];
  optimizedLength: number;
}

export interface BenchmarkRanking {
  model: ModelName;
  score: number;
  rank: number;
}

export interface BenchmarkResult {
  query: string;
  results: BenchmarkModelResult[];
  winner: ModelName;
  rankings: BenchmarkRanking[];
}

export interface DashboardStats {
  totalConversations: number;
  totalTokens: number;
  totalWastedTokens: number;
  avgScore: number;
  dailyStats: DailyStats[];
  modelStats: ModelStats[];
  intentDistribution: Record<IntentType, number>;
  issueHotspots: Array<{type: IssueType, count: number}>;
}

