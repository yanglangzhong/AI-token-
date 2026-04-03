import { test } from "node:test";
import assert from "node:assert/strict";
import { LocalDB } from "../src/storage/local-db";

test("LocalDB 初始化", () => {
  const db = new LocalDB();
  assert.ok(db);
});

test("LocalDB 添加对话记录", async () => {
  const db = new LocalDB();
  await db.clearAllData();
  const conv = await db.addConversation({
    model: "gpt-4",
    query: "测试问题",
    output: "这是一个测试回答",
    score: 85,
    tokens: 100,
    wastedTokens: 10,
    issues: [],
  });
  assert.ok(conv.id);
  assert.equal(conv.model, "gpt-4");
  const conversations = await db.getConversations();
  assert.equal(conversations.length, 1);
});

test("LocalDB 统计计算正确", async () => {
  const db = new LocalDB();
  await db.clearAllData();
  await db.addConversation({
    model: "gpt-4",
    query: "问题1",
    output: "回答1",
    score: 80,
    tokens: 100,
    wastedTokens: 10,
    issues: [],
  });
  await db.addConversation({
    model: "claude-3",
    query: "问题2",
    output: "回答2",
    score: 90,
    tokens: 200,
    wastedTokens: 5,
    issues: [],
  });
  const stats = await db.getDashboardStats();
  assert.equal(stats.totalConversations, 2);
  assert.equal(stats.totalTokens, 300);
  assert.equal(stats.totalWastedTokens, 15);
  assert.ok(stats.avgScore > 0);
});

test("LocalDB 导出 JSON 功能", async () => {
  const db = new LocalDB();
  await db.clearAllData();
  await db.addConversation({
    model: "gpt-4",
    query: "导出测试",
    output: "这是导出内容",
    score: 85,
    tokens: 100,
    wastedTokens: 10,
    issues: [],
  });
  const json = db.exportToJSON();
  assert.ok(json.includes("gpt-4"));
  assert.ok(json.includes("导出测试"));
});

test("LocalDB 模型统计正确", async () => {
  const db = new LocalDB();
  await db.clearAllData();
  await db.addConversation({
    model: "gpt-4",
    query: "Q1",
    output: "A1",
    score: 80,
    tokens: 100,
    wastedTokens: 10,
    issues: [],
  });
  await db.addConversation({
    model: "gpt-4",
    query: "Q2",
    output: "A2",
    score: 90,
    tokens: 150,
    wastedTokens: 5,
    issues: [],
  });
  const modelStats = await db.getModelStats();
  assert.ok(modelStats.find((m) => m.model === "gpt-4"));
  const gpt4Stat = modelStats.find((m) => m.model === "gpt-4")!;
  assert.equal(gpt4Stat.totalUsage, 2);
  assert.equal(gpt4Stat.totalTokens, 250);
});
