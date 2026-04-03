export interface ModelAdapter {
  modelName: string;
  extractLastResponse(): string | null;
  extractQuery(): string | null;
}

export { gptAdapter } from "./gpt-adapter";
export { claudeAdapter } from "./claude-adapter";
export { kimiAdapter } from "./kimi-adapter";
export { deepseekAdapter } from "./deepseek-adapter";
