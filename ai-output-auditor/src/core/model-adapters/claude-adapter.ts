import type { ModelAdapter } from "./index";

export const claudeAdapter: ModelAdapter = {
  modelName: "claude-3",

  extractLastResponse(): string | null {
    try {
      const selectors = [
        ". Claude-message-content",
        "[data-testid*='assistant']",
        ".message-assistant",
        ".flex-1 p",
      ];
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          const lastElement = elements[elements.length - 1] as HTMLElement;
          return lastElement.innerText || lastElement.textContent;
        }
      }
    } catch (e) {
      console.warn("Claude adapter extraction failed:", e);
    }
    return null;
  },

  extractQuery(): string | null {
    try {
      const selectors = [
        ".user-message",
        "[data-testid*='user']",
        ".message-user",
      ];
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          const lastElement = elements[elements.length - 1] as HTMLElement;
          return lastElement.innerText || lastElement.textContent;
        }
      }
    } catch (e) {
      console.warn("Claude query extraction failed:", e);
    }
    return null;
  },
};
