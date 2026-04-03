export function estimateTokens(text: string): number {
  if (!text || text.trim().length === 0) {
    return 0;
  }
  const chineseChars = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const remainingText = text.replace(/[\u4e00-\u9fa5]/g, " ");
  const words = remainingText.trim().split(/\s+/).filter((w) => w.length > 0);
  const englishTokens = Math.ceil(words.length * 1.3);
  const chineseTokens = chineseChars * 0.7;
  return Math.ceil(englishTokens + chineseTokens);
}

export function charCount(text: string): number {
  return text.length;
}
