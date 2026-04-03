import type {
  Conversation,
  DailyStats,
  ModelStats,
  DashboardStats,
  ModelName,
  IntentType,
  IssueType,
} from "../core/types";

const STORAGE_KEYS = {
  CONVERSATIONS: "ai_auditor_conversations",
  DAILY_STATS: "ai_auditor_daily_stats",
  MODEL_STATS: "ai_auditor_model_stats",
};

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export class LocalDB {
  private inMemoryConversations: Conversation[] = [];
  private inMemoryDailyStats: DailyStats[] = [];
  private inMemoryModelStats: ModelStats[] = [];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage(): void {
    try {
      if (typeof localStorage !== "undefined") {
        const convs = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
        if (convs) this.inMemoryConversations = JSON.parse(convs);
        const daily = localStorage.getItem(STORAGE_KEYS.DAILY_STATS);
        if (daily) this.inMemoryDailyStats = JSON.parse(daily);
        const model = localStorage.getItem(STORAGE_KEYS.MODEL_STATS);
        if (model) this.inMemoryModelStats = JSON.parse(model);
      }
    } catch (e) {
      console.warn("Failed to load from storage:", e);
    }
  }

  private saveToStorage(): void {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(this.inMemoryConversations));
        localStorage.setItem(STORAGE_KEYS.DAILY_STATS, JSON.stringify(this.inMemoryDailyStats));
        localStorage.setItem(STORAGE_KEYS.MODEL_STATS, JSON.stringify(this.inMemoryModelStats));
      }
    } catch (e) {
      console.warn("Failed to save to storage:", e);
    }
  }

  async addConversation(conv: Omit<Conversation, "id" | "date">): Promise<Conversation> {
    const conversation: Conversation = {
      ...conv,
      id: generateId(),
      date: Date.now(),
    };
    this.inMemoryConversations.push(conversation);
    this.updateDailyStats(conversation);
    this.updateModelStats(conversation);
    this.saveToStorage();
    return conversation;
  }

  async getConversations(limit?: number, offset?: number): Promise<Conversation[]> {
    let result = [...this.inMemoryConversations].sort((a, b) => b.date - a.date);
    if (offset) result = result.slice(offset);
    if (limit) result = result.slice(0, limit);
    return result;
  }

  private updateDailyStats(conv: Conversation): void {
    const todayKey = getTodayKey();
    let todayStats = this.inMemoryDailyStats.find((s) => s.date === todayKey);
    if (!todayStats) {
      todayStats = {
        date: todayKey,
        totalTokens: 0,
        wastedTokens: 0,
        avgScore: 0,
        conversationCount: 0,
      };
      this.inMemoryDailyStats.push(todayStats);
    }
    const previousTotal = todayStats.totalTokens;
    const previousCount = todayStats.conversationCount;
    todayStats.totalTokens += conv.tokens;
    todayStats.wastedTokens += conv.wastedTokens;
    if (todayStats.totalTokens > 0) {
      todayStats.avgScore = ((previousTotal * todayStats.avgScore) + (conv.tokens * conv.score)) / todayStats.totalTokens;
    } else {
      todayStats.avgScore = conv.score;
    }
    todayStats.conversationCount = previousCount + 1;
  }

  private updateModelStats(conv: Conversation): void {
    let modelStat = this.inMemoryModelStats.find((s) => s.model === conv.model);
    if (!modelStat) {
      modelStat = {
        model: conv.model,
        totalUsage: 0,
        avgEfficiency: 0,
        totalTokens: 0,
      };
      this.inMemoryModelStats.push(modelStat);
    }
    const prevTokens = modelStat.totalTokens;
    modelStat.totalTokens += conv.tokens;
    modelStat.totalUsage += 1;
    if (modelStat.totalTokens > 0) {
      modelStat.avgEfficiency = ((prevTokens * modelStat.avgEfficiency) + (conv.tokens * conv.score)) / modelStat.totalTokens;
    } else {
      modelStat.avgEfficiency = conv.score;
    }
  }

  async getDailyStats(days: number = 7): Promise<DailyStats[]> {
    return [...this.inMemoryDailyStats]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, days)
      .reverse();
  }

  async getModelStats(): Promise<ModelStats[]> {
    return [...this.inMemoryModelStats];
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const conversations = await this.getConversations();
    const totalTokens = conversations.reduce((sum, c) => sum + c.tokens, 0);
    const totalWasted = conversations.reduce((sum, c) => sum + c.wastedTokens, 0);
    const avgScore = conversations.length > 0
      ? conversations.reduce((sum, c) => sum + c.score, 0) / conversations.length
      : 0;
    const intentDistribution: Record<IntentType, number> = {
      code_request: 0,
      explanation: 0,
      comparison: 0,
      how_to: 0,
      yes_no: 0,
      creative: 0,
      summarization: 0,
      debugging: 0,
      translation: 0,
    };
    conversations.forEach((c) => {
      if (c.intentType) {
        intentDistribution[c.intentType] = (intentDistribution[c.intentType] || 0) + 1;
      }
    });
    const issueCounts: Record<IssueType, number> = {
      filler_opening: 0,
      filler_ending: 0,
      over_listing: 0,
      repetition: 0,
      over_explaining: 0,
      generic_fluff: 0,
    };
    conversations.forEach((c) => {
      c.issues.forEach((issue) => {
        issueCounts[issue.type] = (issueCounts[issue.type] || 0) + 1;
      });
    });
    const issueHotspots = Object.entries(issueCounts)
      .map(([type, count]) => ({ type: type as IssueType, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
    return {
      totalConversations: conversations.length,
      totalTokens,
      totalWastedTokens: totalWasted,
      avgScore,
      dailyStats: await this.getDailyStats(30),
      modelStats: await this.getModelStats(),
      intentDistribution,
      issueHotspots,
    };
  }

  async clearAllData(): Promise<void> {
    this.inMemoryConversations = [];
    this.inMemoryDailyStats = [];
    this.inMemoryModelStats = [];
    this.saveToStorage();
  }

  exportToJSON(): string {
    return JSON.stringify({
      conversations: this.inMemoryConversations,
      dailyStats: this.inMemoryDailyStats,
      modelStats: this.inMemoryModelStats,
      exportedAt: new Date().toISOString(),
    }, null, 2);
  }

  exportToCSV(): string {
    const headers = ["ID", "Date", "Model", "Query", "Score", "Tokens", "Wasted Tokens"];
    const rows = this.inMemoryConversations.map((c) => [
      c.id,
      new Date(c.date).toISOString(),
      c.model,
      `"${c.query.replace(/"/g, '""')}"`,
      c.score,
      c.tokens,
      c.wastedTokens,
    ]);
    return [headers, ...rows].map((row) => row.join(",")).join("\n");
  }
}

export const localDB = new LocalDB();
