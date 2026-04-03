console.log('[AI Auditor] Content script loaded!');
console.log('[AI Auditor] URL:', window.location.href);

import { audit } from "../core/analyzer";
import { detectIntent } from "../core/intent";
import { localDB } from "../storage/local-db";
import {
  gptAdapter,
  claudeAdapter,
  kimiAdapter,
} from "../core/model-adapters";
import type { AuditResult, IssueType, ModelName } from "../core/types";

let lastSavedOutput: string | null = null;

console.log("🤖 AI Output Auditor 已加载！");

function getScoreClass(score: number): "high" | "medium" | "low" {
  if (score >= 80) return "high";
  if (score >= 50) return "medium";
  return "low";
}

function issueTypeLabel(type: IssueType): string {
  const labels: Record<IssueType, string> = {
    filler_opening: "废话开场白",
    filler_ending: "废话结尾",
    over_listing: "过度列举",
    repetition: "重复表达",
    over_explaining: "过度解释",
    generic_fluff: "通用填充",
  };
  return labels[type] || type;
}

function getCurrentModel(): ModelName {
  const host = window.location.hostname;
  if (host.includes("chat.openai.com")) return "gpt-4";
  if (host.includes("claude.ai")) return "claude-3";
  if (host.includes("kimi.moonshot.cn") || host.includes("chat.moonshot.cn") || host.includes("www.kimi.com")) return "kimi";
  if (host.includes("deepseek.com")) return "deepseek";
  return "other";
}

function getCurrentAdapter() {
  const model = getCurrentModel();
  switch (model) {
    case "gpt-4":
      return gptAdapter;
    case "claude-3":
      return claudeAdapter;
    case "kimi":
      return kimiAdapter;
    default:
      return null;
  }
}

async function autoSaveConversation(output: string) {
  if (output === lastSavedOutput || output.length < 5) return;
  try {
    const adapter = getCurrentAdapter();
    let query = adapter?.extractQuery() || "";
    if (!query) {
      query = "未知问题";
    }
    const auditResult = audit(output);
    const intentResult = detectIntent(query);
    await localDB.addConversation({
      model: getCurrentModel(),
      query,
      output,
      score: auditResult.score,
      tokens: auditResult.totalTokens,
      wastedTokens: auditResult.wastedTokens,
      issues: auditResult.issues,
      intentType: intentResult.type,
    });
    lastSavedOutput = output;
    console.log("✅ 对话已保存");
  } catch (e) {
    console.warn("Failed to save conversation:", e);
  }
}

function createBadge(result: AuditResult): HTMLButtonElement {
  const badge = document.createElement("button");
  badge.className = `ai-auditor-badge score-${getScoreClass(result.score)}`;
  badge.textContent = `评分: ${result.score}`;
  badge.addEventListener("click", (e) => {
    e.stopPropagation();
    showPanel(result);
  });
  return badge;
}

function createPanel(result: AuditResult): HTMLDivElement {
  const panel = document.createElement("div");
  panel.className = "ai-auditor-panel";
  const issuesHtml = result.issues
    .map(
      (issue) => `
    <div class="ai-auditor-issue ${issue.severity}">
      <div class="ai-auditor-issue-type">${issueTypeLabel(issue.type)}</div>
      <div class="ai-auditor-issue-text">${issue.text.trim()}</div>
      ${issue.suggestion ? `<div class="ai-auditor-issue-suggestion">💡 ${issue.suggestion}</div>` : ""}
    </div>
  `
    )
    .join("");
  panel.innerHTML = `
    <div class="ai-auditor-panel-header">
      <h3 class="ai-auditor-panel-title">AI 输出审计报告</h3>
      <button class="ai-auditor-panel-close" id="ai-auditor-close">&times;</button>
    </div>
    <div class="ai-auditor-panel-content">
      <div class="ai-auditor-score-display">
        <div class="ai-auditor-score-number score-${getScoreClass(result.score)}">${result.score}</div>
        <div class="ai-auditor-score-label">综合评分</div>
      </div>
      <div class="ai-auditor-stats">
        <div class="ai-auditor-stat">
          <div class="ai-auditor-stat-value">${result.totalTokens}</div>
          <div class="ai-auditor-stat-label">总 Tokens</div>
        </div>
        <div class="ai-auditor-stat">
          <div class="ai-auditor-stat-value">${result.wastedTokens}</div>
          <div class="ai-auditor-stat-label">浪费 Tokens</div>
        </div>
      </div>
      ${
        result.issues.length > 0
          ? `
        <div class="ai-auditor-issues-title">发现 ${result.issues.length} 个问题：</div>
        ${issuesHtml}
      `
          : '<div style="text-align:center;color:#10b981;padding:20px;">✨ 太棒了！没有发现任何问题</div>'
      }
      ${
        result.optimizedText
          ? `
        <div class="ai-auditor-optimized-section">
          <div class="ai-auditor-optimized-title">优化后的文本：</div>
          <div class="ai-auditor-optimized-text">${result.optimizedText}</div>
          <button class="ai-auditor-copy-btn" id="ai-auditor-copy">📋 复制优化文本</button>
        </div>
      `
          : ""
      }
    </div>
  `;
  const closeBtn = panel.querySelector("#ai-auditor-close");
  closeBtn?.addEventListener("click", () => panel.remove());
  const copyBtn = panel.querySelector("#ai-auditor-copy");
  copyBtn?.addEventListener("click", () => {
    if (result.optimizedText) {
      navigator.clipboard.writeText(result.optimizedText);
      copyBtn.textContent = "✅ 已复制！";
      setTimeout(() => {
        copyBtn.textContent = "📋 复制优化文本";
      }, 2000);
    }
  });
  return panel;
}

function showPanel(result: AuditResult) {
  const existing = document.querySelector(".ai-auditor-panel");
  if (existing) existing.remove();
  const panel = createPanel(result);
  document.body.appendChild(panel);
}

function detectPlatform(): "chatgpt" | "claude" | "kimi" | null {
  const host = window.location.hostname;
  if (host.includes("chat.openai.com")) return "chatgpt";
  if (host.includes("claude.ai")) return "claude";
  if (host.includes("kimi.moonshot.cn") || host.includes("chat.moonshot.cn") || host.includes("www.kimi.com")) return "kimi";
  return null;
}

function getMessageElements(platform: string): Element[] {
  const selectors: Record<string, string[]> = {
    chatgpt: [
      '[data-message-author-role="assistant"]',
      '.markdown',
      '.message-content',
      '[class*="assistant"]',
      '[class*="response"]',
      'article'
    ],
    claude: [
      '.claude-message-content',
      '[class*="assistant"]',
      '[data-testid*="assistant"]',
      '.flex-1 p'
    ],
    kimi: [
      '.message-content-assistant',
      '[class*="assistant"]',
      '[class*="response"]',
      '.prose',
      'article',
      '[class*="chat"] [class*="message"]',
      'div[class*="assistant"]',
      '[class*="content"]'
    ],
  };
  const platformSelectors = selectors[platform] || [];
  console.log(`[AI Auditor] 尝试选择器: ${JSON.stringify(platformSelectors)}`);
  for (const selector of platformSelectors) {
    try {
      const elements = document.querySelectorAll(selector);
      if (elements.length > 0) {
        console.log(`✅ 找到 ${elements.length} 个元素 (选择器: ${selector})`);
        return Array.from(elements);
      }
    } catch (e) {
      console.log(`⚠️ 选择器失败: ${selector}`, e);
    }
  }
  console.log(`⚠️ 未找到任何元素，平台: ${platform}`);
  return [];
}

function getMessageText(element: Element): string {
  return element.textContent || "";
}

function processMessages() {
  const platform = detectPlatform();
  if (!platform) {
    console.log("⚠️ 不支持的平台");
    return;
  }
  console.log(`🔍 检测平台: ${platform}`);
  const messages = getMessageElements(platform);
  console.log(`📝 找到 ${messages.length} 条消息`);
  messages.forEach((msgEl, index) => {
    if (msgEl.querySelector(".ai-auditor-badge")) {
      console.log(`⏭️ 消息 ${index + 1} 已有徽章，跳过`);
      return;
    }
    const text = getMessageText(msgEl);
    console.log(`📄 消息 ${index + 1} 长度: ${text.length}`);
    if (text.length < 5) {
      console.log(`⏭️ 消息 ${index + 1} 太短，跳过`);
      return;
    }
    console.log(`✨ 为消息 ${index + 1} 创建徽章`);
    const result = audit(text);
    const badge = createBadge(result);
    const targetContainer = (msgEl.querySelector("div") || msgEl) as HTMLElement;
    targetContainer.style.position = "relative";
    targetContainer.appendChild(badge);
    autoSaveConversation(text);
  });
}

function init() {
  console.log("🚀 初始化 AI Output Auditor...");
  processMessages();
  
  const observer = new MutationObserver(() => {
    processMessages();
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
  
  console.log("✅ 初始化完成！");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

console.log('[AI Auditor] Content script execution complete!');
