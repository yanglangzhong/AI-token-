import type { Intent, IntentType } from "./types";

interface IntentPattern {
  type: IntentType;
  regex: RegExp;
  confidence: number;
}

const INTENT_PATTERNS: IntentPattern[] = [
  {
    type: "yes_no",
    regex: /(是否|对吗|是吗|有没有|能不能|可以吗|do you|is it|can you|will you)/i,
    confidence: 0.8,
  },
  {
    type: "yes_no",
    regex: /\?(吗|呢|啊|呀)?\s*$/i,
    confidence: 0.6,
  },
  {
    type: "code_request",
    regex: /(代码|写|实现|示例|例子|怎么写|如何写|代码示例|code|example|implement|write.*code)/i,
    confidence: 0.9,
  },
  {
    type: "code_request",
    regex: /(python|javascript|typescript|java|c\+\+|c#|go|rust|react|vue|node\.js|html|css)/i,
    confidence: 0.7,
  },
  {
    type: "comparison",
    regex: /(区别|差异|对比|比较|vs|versus|difference|compare)/i,
    confidence: 0.9,
  },
  {
    type: "how_to",
    regex: /(怎么做|如何做|步骤|教程|guide|how to|step by step)/i,
    confidence: 0.85,
  },
  {
    type: "explanation",
    regex: /(为什么|原理|怎么回事|解释|说明|什么是|what is|why|explain)/i,
    confidence: 0.85,
  },
  {
    type: "summarization",
    regex: /(总结|摘要|概括|总结一下|summarize|summary)/i,
    confidence: 0.85,
  },
  {
    type: "debugging",
    regex: /(错误|bug|报错|调试|debug|error|fix|troubleshoot)/i,
    confidence: 0.9,
  },
  {
    type: "translation",
    regex: /(翻译|translate|translation|译成|翻译成)/i,
    confidence: 0.9,
  },
  {
    type: "creative",
    regex: /(写一篇|创作|写一个|写个|create|write a|story|poem)/i,
    confidence: 0.8,
  },
];

function extractKeyEntities(query: string): string[] {
  const entities: string[] = [];
  const codeLangMatch = query.match(/(python|javascript|typescript|java|c\+\+|c#|go|rust|react|vue|node\.js|html|css)/i);
  if (codeLangMatch) {
    entities.push(codeLangMatch[0].toLowerCase());
  }
  return entities;
}

function extractConstraints(query: string): Intent["constraints"] {
  const constraints: Intent["constraints"] = {};
  if (query.match(/(表格|table)/i)) {
    constraints.format = "table";
  }
  if (query.match(/(简短|简短一点|简洁|short|brief)/i)) {
    constraints.maxLength = 200;
  }
  if (query.match(/(列表|list)/i)) {
    constraints.format = "list";
  }
  return constraints;
}

export function detectIntent(query: string): Intent {
  const lowerQuery = query.toLowerCase().trim();
  let bestMatch: { type: IntentType; confidence: number } = {
    type: "explanation",
    confidence: 0.3,
  };
  for (const pattern of INTENT_PATTERNS) {
    if (pattern.regex.test(lowerQuery)) {
      if (pattern.confidence > bestMatch.confidence) {
        bestMatch = { type: pattern.type, confidence: pattern.confidence };
      }
    }
  }
  const keyEntities = extractKeyEntities(query);
  const constraints = extractConstraints(query);
  return {
    type: bestMatch.type,
    confidence: bestMatch.confidence,
    keyEntities,
    constraints,
  };
}

export function intentTypeLabel(type: IntentType): string {
  const labels: Record<IntentType, string> = {
    code_request: "代码请求",
    explanation: "解释说明",
    comparison: "对比分析",
    how_to: "步骤教程",
    yes_no: "简短问答",
    creative: "创意写作",
    summarization: "内容总结",
    debugging: "调试排错",
    translation: "翻译需求",
  };
  return labels[type] || type;
}
