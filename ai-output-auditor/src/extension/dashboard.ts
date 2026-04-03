import { localDB } from "../storage/local-db";
import {
  renderLineChart,
  renderPieChart,
  renderBarChart,
} from "../dashboard/charts";
import { intentTypeLabel } from "../core/intent";
import { getModelLabel } from "../core/benchmark";

declare const chrome: any;

document.addEventListener("DOMContentLoaded", async () => {
  await loadDashboardData();

  document.getElementById("backBtn")?.addEventListener("click", () => {
    window.location.href = "popup.html";
  });

  document.getElementById("exportBtn")?.addEventListener("click", () => {
    const jsonData = localDB.exportToJSON();
    const blob = new Blob([jsonData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ai-auditor-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("clearBtn")?.addEventListener("click", () => {
    if (confirm("确定要清除所有数据吗？此操作不可撤销。")) {
      localDB.clearAllData();
      loadDashboardData();
    }
  });
});

async function loadDashboardData() {
  const stats = await localDB.getDashboardStats();

  document.getElementById("totalConversations")!.textContent =
    stats.totalConversations.toString();
  document.getElementById("savedTokens")!.textContent = formatNumber(
    stats.totalWastedTokens
  );
  document.getElementById("avgScore")!.textContent = stats.avgScore.toFixed(0);

  const trendData = stats.dailyStats.slice(-7).map((d) => ({
    label: d.date.slice(5),
    value: d.avgScore,
  }));
  const trendChartContainer = document.getElementById("trendChart")!;
  if (trendData.length > 0) {
    trendChartContainer.innerHTML = renderLineChart(trendData, 260, 150);
  } else {
    trendChartContainer.innerHTML =
      '<p style="color:#9ca3af;text-align:center;padding:40px 0;">暂无数据</p>';
  }

  const tokenData = [
    { label: "有效 Token", value: stats.totalTokens - stats.totalWastedTokens },
    { label: "浪费 Token", value: stats.totalWastedTokens },
  ];
  const tokenChartContainer = document.getElementById("tokenChart")!;
  if (stats.totalTokens > 0) {
    tokenChartContainer.innerHTML = renderPieChart(tokenData, 200, 200);
  } else {
    tokenChartContainer.innerHTML =
      '<p style="color:#9ca3af;text-align:center;padding:40px 0;">暂无数据</p>';
  }

  const modelData = stats.modelStats.map((m) => ({
    label: getModelLabel(m.model),
    value: m.totalUsage,
  }));
  const modelChartContainer = document.getElementById("modelChart")!;
  if (modelData.length > 0) {
    modelChartContainer.innerHTML = renderBarChart(modelData, 260, 150);
  } else {
    modelChartContainer.innerHTML =
      '<p style="color:#9ca3af;text-align:center;padding:40px 0;">暂无数据</p>';
  }

  const intentData = Object.entries(stats.intentDistribution)
    .filter(([_, count]) => count > 0)
    .map(([type, count]) => ({
      label: intentTypeLabel(type as any),
      value: count,
    }));
  const intentChartContainer = document.getElementById("intentChart")!;
  if (intentData.length > 0) {
    intentChartContainer.innerHTML = renderPieChart(intentData, 200, 200);
  } else {
    intentChartContainer.innerHTML =
      '<p style="color:#9ca3af;text-align:center;padding:40px 0;">暂无数据</p>';
  }

  const hotspotsList = document.getElementById("hotspotsList")!;
  if (stats.issueHotspots.length > 0) {
    hotspotsList.innerHTML = stats.issueHotspots
      .map(
        (hs) => `
      <div class="hotspot-item">
        <span class="hotspot-type">${getIssueTypeLabel(hs.type)}</span>
        <span class="hotspot-count">${hs.count} 次</span>
      </div>
    `
      )
      .join("");
  } else {
    hotspotsList.innerHTML =
      '<p style="color:#9ca3af;text-align:center;">暂无数据</p>';
  }

  const suggestionBox = document.getElementById("suggestionBox")!;
  if (stats.modelStats.length >= 2) {
    const bestModel = stats.modelStats.sort(
      (a, b) => b.avgEfficiency - a.avgEfficiency
    )[0];
    suggestionBox.textContent = `你向 ${getModelLabel(
      bestModel.model
    )} 提问时效率最高，建议优先使用该模型！`;
  } else if (stats.totalConversations > 0) {
    suggestionBox.textContent = "继续使用 AI 对话，积累更多数据后会生成更精准的建议！";
  }
}

function formatNumber(num: number): string {
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

function getIssueTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    filler_opening: "废话开场白",
    filler_ending: "废话结尾",
    over_listing: "过度列举",
    repetition: "重复表达",
    over_explaining: "过度解释",
    generic_fluff: "通用填充",
  };
  return labels[type] || type;
}
