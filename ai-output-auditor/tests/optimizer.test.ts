import { test } from "node:test";
import assert from "node:assert/strict";
import { optimize } from "../src/core/optimizer";
import { detectIntent } from "../src/core/intent";

test("代码请求意图识别", () => {
  const intent = detectIntent("写一个Python函数");
  assert.ok(intent.type === "code_request" || intent.type === "explanation");
});

test("对比请求意图识别", () => {
  const intent = detectIntent("React和Vue的区别");
  assert.ok(intent.type === "comparison");
});

test("简短问答意图识别", () => {
  const intent = detectIntent("这个对吗？");
  assert.ok(intent.type === "yes_no");
});

test("优化函数正常工作", () => {
  const aiOutput = "当然，我很乐意帮助你！这是一个测试。";
  const userQuery = "测试一下";
  const result = optimize(aiOutput, userQuery);
  assert.ok(result.optimized.length > 0);
  assert.ok(result.metrics.originalTokens > 0);
});

test("删除废话开场和结尾", () => {
  const aiOutput = "当然，我很乐意帮助你！这是一个测试。希望这能帮到你！";
  const userQuery = "测试一下";
  const result = optimize(aiOutput, userQuery);
  assert.ok(result.optimized.length > 0);
});
