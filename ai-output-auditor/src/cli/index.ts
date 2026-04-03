#!/usr/bin/env node

import { readFileSync } from "fs";
import { audit } from "../core/analyzer";
import type { AuditResult, IssueType } from "../core/types";

interface CliOptions {
  format: "json" | "pretty";
  file?: string;
}

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  const options: CliOptions = {
    format: "pretty",
  };
  let i = 0;
  while (i < args.length) {
    const arg = args[i];
    if (arg === "--format" || arg === "-f") {
      options.format = (args[i + 1] as "json" | "pretty") || "pretty";
      i += 2;
    } else if (arg === "analyze" || arg.startsWith("-")) {
      i++;
    } else {
      options.file = arg;
      i++;
    }
  }
  return options;
}

async function readInput(options: CliOptions): Promise<string> {
  if (options.file) {
    return readFileSync(options.file, "utf-8");
  }
  return new Promise((resolve, reject) => {
    let data = "";
    process.stdin.on("data", (chunk) => {
      data += chunk;
    });
    process.stdin.on("end", () => {
      resolve(data);
    });
    process.stdin.on("error", reject);
    if (process.stdin.isTTY) {
      reject(new Error("请提供文件路径或通过管道输入内容"));
    }
  });
}

function issueTypeLabel(type: IssueType): string {
  const labels: Record<IssueType, string> = {
    filler_opening: "废话开场白",
    filler_ending: "废话结尾",
    over_listing: "过度列举",
    repetition: "重复表达",
    over_explaining: "过度解释",
    generic_fluff: "通用填充",
  };
  return labels[type] || type;
}

function severityLabel(sev: "low" | "medium" | "high"): string {
  const labels = {
    low: "低",
    medium: "中",
    high: "高",
  };
  return labels[sev];
}

function scoreColor(score: number): string {
  if (score >= 80) return "\x1b[32m";
  if (score >= 50) return "\x1b[33m";
  return "\x1b[31m";
}

function printPretty(result: AuditResult) {
  const reset = "\x1b[0m";
  console.log();
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  AI 输出审计报告");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log();
  console.log(`  评分: ${scoreColor(result.score)}${result.score}${reset}/100`);
  console.log(`  总 tokens: ${result.totalTokens}`);
  console.log(`  浪费 tokens: ${result.wastedTokens} (${Math.round(((result.wastedTokens / result.totalTokens) * 100) || 0)}%)`);
  console.log();
  if (result.issues.length === 0) {
    console.log("  ✨ 太棒了！没有发现任何问题");
  } else {
    console.log(`  发现 ${result.issues.length} 个问题：`);
    console.log();
    result.issues.forEach((issue, index) => {
      console.log(`  ${index + 1}. [${issueTypeLabel(issue.type)}] (${severityLabel(issue.severity)})`);
      console.log(`     文本: "${issue.text.trim()}"`);
      if (issue.suggestion) {
        console.log(`     建议: ${issue.suggestion}`);
      }
      console.log();
    });
  }
  if (result.optimizedText) {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("  优化后的文本：");
    console.log();
    console.log(result.optimizedText);
    console.log();
  }
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log();
}

function printJson(result: AuditResult) {
  console.log(JSON.stringify(result, null, 2));
}

async function main() {
  try {
    const options = parseArgs();
    const input = await readInput(options);
    const result = audit(input);
    if (options.format === "json") {
      printJson(result);
    } else {
      printPretty(result);
    }
  } catch (error) {
    console.error("错误:", (error as Error).message);
    process.exit(1);
  }
}

main();
