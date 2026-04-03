import type { ModelAdapter } from "./index";

export const gptAdapter: ModelAdapter = {
  modelName: "gpt-4",

  extractLastResponse(): string | null {
    try {
      const selectors = [
        "[data-message-author-role='assistant']",
        ".markdown",
        ".message-content",
      ];
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          const lastElement = elements[elements.length - 1] as HTMLElement;
          return lastElement.innerText || lastElement.textContent;
        }
      }
    } catch (e) {
      console.warn("GPT adapter extraction failed:", e);
    }
    return null;
  },

  extractQuery(): string | null {
    try {
      const selectors = [
        "[data-message-author-role='user']",
        ".user-message",
      ];
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          const lastElement = elements[elements.length - 1] as HTMLElement;
          return lastElement.innerText || lastElement.textContent;
        }
      }
    } catch (e) {
      console.warn("GPT query extraction failed:", e);
    }
    return null;
  },
};
