import { test } from "node:test";
import assert from "node:assert/strict";
import { audit } from "../src/core/analyzer";
import { readFileSync } from "fs";
import { join } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));

function loadFixture(filename: string): string {
  return readFileSync(join(__dirname, "fixtures", filename), "utf-8");
}

test("audit detects filler opening", () => {
  const result = audit("当然，我很乐意帮助你！这是答案。");
  assert.ok(result.issues.some((i) => i.type === "filler_opening"));
  assert.ok(result.score < 100);
});

test("audit detects filler ending", () => {
  const result = audit("这是答案。希望这能帮到你！");
  assert.ok(result.issues.some((i) => i.type === "filler_ending"));
  assert.ok(result.score < 100);
});

test("audit detects over listing", () => {
  const result = audit("首先，A。其次，B。再次，C。最后，D。");
  assert.ok(result.issues.some((i) => i.type === "over_listing"));
});

test("audit detects generic fluff", () => {
  const result = audit("需要注意的是，这很重要。值得一提的是，还有更多。");
  const fluffIssues = result.issues.filter((i) => i.type === "generic_fluff");
  assert.ok(fluffIssues.length >= 2);
});

test("audit detects repetition", () => {
  const text = loadFixture("repetition.txt");
  const result = audit(text);
  assert.ok(result.issues.some((i) => i.type === "repetition"));
});

test("audit detects over explaining", () => {
  const text = loadFixture("long-answer.txt");
  const result = audit(text, { expectedAnswerLength: "short" });
  assert.ok(result.issues.some((i) => i.type === "over_explaining"));
});

test("ChatGPT filler test case", () => {
  const text = loadFixture("chatgpt-filler.txt");
  const result = audit(text);
  assert.ok(result.score < 100);
  assert.ok(result.issues.length > 0);
  assert.ok(result.optimizedText !== undefined);
  assert.ok(result.wastedTokens > 0);
});

test("Claude polite test case", () => {
  const text = loadFixture("claude-polite.txt");
  const result = audit(text);
  assert.ok(result.score < 100);
  assert.ok(result.issues.length > 0);
});

test("empty text returns perfect score", () => {
  const result = audit("");
  assert.equal(result.score, 100);
  assert.equal(result.wastedTokens, 0);
  assert.equal(result.totalTokens, 0);
  assert.equal(result.issues.length, 0);
});

test("clean text returns high score", () => {
  const result = audit("TypeScript是JavaScript的超集，添加了类型系统。");
  assert.ok(result.score > 90);
});

test("optimized text removes issues", () => {
  const text = "当然，这是答案。希望这能帮到你！";
  const result = audit(text);
  assert.ok(result.optimizedText);
  assert.ok(!result.optimizedText?.includes("当然"));
  assert.ok(!result.optimizedText?.includes("希望这能帮到你"));
});
