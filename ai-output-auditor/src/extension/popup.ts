declare const chrome: any;

document.addEventListener("DOMContentLoaded", () => {
  const dashboardBtn = document.getElementById("dashboardBtn");
  const benchmarkBtn = document.getElementById("benchmarkBtn");
  const settingsBtn = document.getElementById("settingsBtn");

  dashboardBtn?.addEventListener("click", () => {
    if (typeof chrome !== "undefined" && chrome.tabs) {
      chrome.tabs.create({
        url: chrome.runtime.getURL("dashboard.html"),
      });
    } else {
      window.location.href = "dashboard.html";
    }
  });

  benchmarkBtn?.addEventListener("click", () => {
    if (typeof chrome !== "undefined" && chrome.tabs) {
      chrome.tabs.create({
        url: chrome.runtime.getURL("benchmark.html"),
      });
    } else {
      window.location.href = "benchmark.html";
    }
  });

  settingsBtn?.addEventListener("click", () => {
    alert("设置功能即将上线！");
  });
});
