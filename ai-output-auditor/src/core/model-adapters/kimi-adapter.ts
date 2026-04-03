import type { ModelAdapter } from "./index";

export const kimiAdapter: ModelAdapter = {
  modelName: "kimi",

  extractLastResponse(): string | null {
    try {
      const selectors = [
        ".assistant-message",
        "[class*='message-assistant']",
        "[class*='response']",
        ".prose",
      ];
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          const lastElement = elements[elements.length - 1] as HTMLElement;
          return lastElement.innerText || lastElement.textContent;
        }
      }
    } catch (e) {
      console.warn("Kimi adapter extraction failed:", e);
    }
    return null;
  },

  extractQuery(): string | null {
    try {
      const selectors = [
        ".user-message",
        "[class*='message-user']",
        "[class*='query']",
      ];
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          const lastElement = elements[elements.length - 1] as HTMLElement;
          return lastElement.innerText || lastElement.textContent;
        }
      }
    } catch (e) {
      console.warn("Kimi query extraction failed:", e);
    }
    return null;
  },
};
