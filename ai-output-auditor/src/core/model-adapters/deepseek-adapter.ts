import type { ModelAdapter } from "./index";

export const deepseekAdapter: ModelAdapter = {
  modelName: "deepseek",

  extractLastResponse(): string | null {
    try {
      const selectors = [
        "[class*='assistant']",
        "[class*='response']",
        ".prose",
        "article",
      ];
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          const lastElement = elements[elements.length - 1] as HTMLElement;
          return lastElement.innerText || lastElement.textContent;
        }
      }
    } catch (e) {
      console.warn("DeepSeek adapter extraction failed:", e);
    }
    return null;
  },

  extractQuery(): string | null {
    try {
      const selectors = [
        "[class*='user']",
        "[class*='query']",
        "[class*='input']",
      ];
      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          const lastElement = elements[elements.length - 1] as HTMLElement;
          return lastElement.innerText || lastElement.textContent;
        }
      }
    } catch (e) {
      console.warn("DeepSeek query extraction failed:", e);
    }
    return null;
  },
};
