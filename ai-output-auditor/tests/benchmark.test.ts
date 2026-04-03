import { test } from "node:test";
import assert from "node:assert/strict";
import { runBenchmark, getModelLabel } from "../src/core/benchmark";
import type { ModelName } from "../src/core/types";

test("Benchmark scoring algorithm works correctly", () => {
  const request = {
    query: "Python列表去重",
    models: ["gpt-4", "claude-3", "kimi"] as ModelName[],
  };
  const modelOutputs: Record<ModelName, string> = {
    "gpt-4": "当然，我很乐意帮助你！以下是Python列表去重的方法：list(set([1,2,2,3]))。希望这能帮到你！",
    "claude-3": "你可以用 list(set([1,2,2,3]))。",
    kimi: "这是一个很好的问题。让我来详细解释一下。Python列表去重可以用多种方法。首先...",
  };
  const result = runBenchmark(request, modelOutputs);
  assert.ok(result.query === request.query);
  assert.ok(result.results.length === 3);
  assert.ok(result.winner);
  assert.ok(result.rankings.length === 3);
});

test("Model label conversion works", () => {
  assert.equal(getModelLabel("gpt-4"), "GPT-4");
  assert.equal(getModelLabel("claude-3"), "Claude 3");
  assert.equal(getModelLabel("kimi"), "Kimi");
});

test("Ranking logic handles ties", () => {
  const request = {
    query: "测试",
    models: ["gpt-4", "claude-3"] as ModelName[],
  };
  const modelOutputs: Record<ModelName, string> = {
    "gpt-4": "这是一个简洁的回答。",
    "claude-3": "这是一个简洁的回答。",
  };
  const result = runBenchmark(request, modelOutputs);
  assert.ok(result.rankings[0].rank === 1);
  assert.ok(result.rankings[1].rank === 2);
});
