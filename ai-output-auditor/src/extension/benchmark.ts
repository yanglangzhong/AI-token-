import { runBenchmark, getModelLabel } from "../core/benchmark";
import type { ModelName, BenchmarkResult } from "../core/types";

declare const chrome: any;

const SAMPLE_RESPONSES: Record<ModelName, string> = {
  "gpt-4": "当然，我很乐意帮助你！以下是Python列表去重的方法：1. 使用 set()：list(set([1,2,2,3])) 2. 使用 dict.fromkeys() 3. 使用列表推导式。希望这能帮到你！",
  "claude-3": "你可以用 list(set([1,2,2,3]))。这是最简单的方法。",
  kimi: "这是一个很好的问题！让我详细解释一下。Python列表去重有多种方法。首先，你可以使用集合...",
  deepseek: "Python列表去重：list(set(my_list))",
  other: "这是一个回答。",
};

function getSelectedModels(): ModelName[] {
  const checkboxes = document.querySelectorAll(".model-checkbox:checked") as NodeListOf<HTMLInputElement>;
  return Array.from(checkboxes).map((cb) => cb.value as ModelName);
}

function getRankClass(rank: number): string {
  if (rank === 1) return "rank-1";
  if (rank === 2) return "rank-2";
  if (rank === 3) return "rank-3";
  return "rank-default";
}

function getScoreClass(score: number): string {
  if (score >= 80) return "score-high";
  if (score >= 50) return "score-medium";
  return "score-low";
}

function renderResults(result: BenchmarkResult) {
  document.getElementById("winnerModel")!.textContent = getModelLabel(result.winner);

  const tbody = document.getElementById("resultsTableBody")!;
  tbody.innerHTML = "";

  result.rankings.forEach((ranking) => {
    const modelResult = result.results.find((r) => r.model === ranking.model)!;
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <span class="rank-badge ${getRankClass(ranking.rank)}">${ranking.rank}</span>
      </td>
      <td>${getModelLabel(ranking.model)}</td>
      <td>${modelResult.metrics.tokenCount}</td>
      <td class="${getScoreClass(modelResult.metrics.efficiencyScore)}">${modelResult.metrics.efficiencyScore}</td>
      <td>${modelResult.metrics.fillerRate.toFixed(0)}%</td>
    `;
    tbody.appendChild(tr);
  });

  document.getElementById("inputSection")!.style.display = "none";
  document.getElementById("resultsSection")!.classList.add("active");
}

document.addEventListener("DOMContentLoaded", () => {
  const modelOptions = document.querySelectorAll(".model-option");
  modelOptions.forEach((option) => {
    const checkbox = option.querySelector(".model-checkbox") as HTMLInputElement;
    option.addEventListener("click", (e) => {
      if (e.target !== checkbox) {
        checkbox.checked = !checkbox.checked;
      }
      option.classList.toggle("selected", checkbox.checked);
    });
  });

  document.getElementById("backBtn")?.addEventListener("click", () => {
    if (typeof chrome !== "undefined" && chrome.tabs) {
      window.location.href = "popup.html";
    } else {
      window.location.href = "popup.html";
    }
  });

  document.getElementById("startBenchmark")?.addEventListener("click", () => {
    const queryInput = document.getElementById("queryInput") as HTMLTextAreaElement;
    const query = queryInput.value.trim();
    if (!query) {
      alert("请输入要测试的问题！");
      return;
    }
    const models = getSelectedModels();
    if (models.length === 0) {
      alert("请至少选择一个模型！");
      return;
    }

    const modelOutputs: Record<ModelName, string> = {} as any;
    models.forEach((model) => {
      modelOutputs[model] = SAMPLE_RESPONSES[model] || "这是一个示例回答。";
    });

    const result = runBenchmark({ query, models }, modelOutputs);
    renderResults(result);
  });

  document.getElementById("backToInput")?.addEventListener("click", () => {
    document.getElementById("inputSection")!.style.display = "block";
    document.getElementById("resultsSection")!.classList.remove("active");
  });
});
