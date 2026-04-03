# AI Output Auditor

检测 AI 输出内容的 token 效率，识别废话和冗余，给出改进建议。支持多模型对比和使用习惯统计。

## 功能特性

### 核心分析引擎 (P0)
- 🎯 **6 种检测维度**：废话开场白、废话结尾、过度列举、重复表达、过度解释、通用填充
- 🧠 **意图识别引擎**：自动识别用户问题意图（代码/解释/对比/步骤/简短回答等）
- ✨ **自动优化重写**：根据意图直接输出压缩后的可用版本
- ⚡ **毫秒级响应**：核心分析基于正则+启发式规则，零重型依赖
- 📊 **意图匹配度**：检测 AI 回答是否文不对题

### 多模型对比 (P1)
- 🎯 **Benchmark 模式**：同一问题对比多个 AI 模型输出
- 🏆 **综合评分**：效率、速度、废话率加权计算
- 📈 **可视化排名**：清晰展示谁最啰嗦、谁最简洁
- 📊 **多维度对比**：Token 数量、效率分、废话率、耗时

### 数据统计仪表盘 (P1)
- 📉 **效率趋势**：近 7 天/30 天的效率分变化
- 🥧 **Token 构成**：有效 vs 浪费 Token 占比
- 👥 **模型使用分布**：各模型使用频率和平均效率
- 🎯 **问题类型分布**：意图类型占比统计
- 🔥 **浪费热点 TOP5**：最常出现的废话类型排行
- 💡 **智能建议**：根据使用数据给出个性化建议
- 💾 **数据导出**：支持导出 JSON/CSV 格式

### 使用方式
- 🔌 **多种使用方式**：浏览器插件、CLI 命令行、npm 包 SDK
- 📊 **直观评分**：0-100 分的综合评分，浪费 token 统计
- ✨ **自动优化**：一键生成优化后的文本
- 🛡️ **隐私优先**：所有数据本地存储，不上传云端

## 安装

### 方式 1：浏览器插件

1. 克隆本仓库
2. 运行 `npm install && npm run build`
3. 在 Chrome/Edge 中打开 `chrome://extensions/`
4. 开启「开发者模式」
5. 点击「加载已解压的扩展程序」，选择 `dist/extension/` 目录

### 方式 2：CLI 命令行

```bash
npm install -g ai-output-auditor
```

### 方式 3：npm 包

```bash
npm install ai-output-auditor
```

## 使用

### 浏览器插件

访问 ChatGPT、Claude 或 Kimi 页面，AI 输出旁会自动显示评分徽章，点击查看详细分析。点击 Popup 中的「📊 打开仪表盘」查看统计数据。

### CLI 命令行

分析文件：

```bash
npx ai-auditor analyze output.txt
```

通过管道输入：

```bash
cat output.txt | npx ai-auditor
```

输出 JSON 格式：

```bash
npx ai-auditor analyze output.txt --format json
```

### SDK 使用

```typescript
import { audit, detectIntent, optimize, runBenchmark } from "ai-output-auditor";

// 基础分析
const result = audit("当然，我很乐意帮助你！这是答案。", {
  expectedAnswerLength: "short",
});

// 意图识别
const intent = detectIntent("怎么写 Python 列表去重？");

// 自动优化
const optimized = optimize(aiOutput, userQuery);

// 多模型对比
const benchmark = runBenchmark({
  query: "Python列表去重",
  models: ["gpt-4", "claude-3", "kimi"],
}, modelOutputs);
```

## 支持的 AI 平台

- ChatGPT (https://chat.openai.com)
- Claude (https://claude.ai)
- Kimi (https://kimi.moonshot.cn)
- DeepSeek (https://chat.deepseek.com)

## 检测维度

| 类型 | 说明 | 示例 |
|------|------|------|
| `filler_opening` | 废话开场白 | "当然"、"好的"、"让我"、"作为AI" |
| `filler_ending` | 废话结尾 | "希望这能帮到你"、"欢迎继续提问" |
| `over_listing` | 过度列举 | "首先/其次/最后" 用于简单问题 |
| `repetition` | 重复表达 | 同一句子换说法说两遍 |
| `over_explaining` | 过度解释 | 用 500 字回答 Yes/No 问题 |
| `generic_fluff` | 通用填充 | "需要注意的是"、"值得一提的是" |

## 意图类型

| 类型 | 说明 |
|------|------|
| `code_request` | 代码请求 |
| `explanation` | 解释说明 |
| `comparison` | 对比分析 |
| `how_to` | 步骤教程 |
| `yes_no` | 简短问答 |
| `creative` | 创意内容 |
| `summarization` | 摘要总结 |
| `debugging` | 调试问题 |
| `translation` | 翻译请求 |

## 评分算法

- 基础分 100 分
- 每种问题按严重程度扣分
- `wastedTokens` = 识别出的废话字符数 × 0.5（粗略估算）

## 多模型对比评分

综合加权评分公式：
```
综合分 = 效率分 × 0.4 + 速度分 × 0.2 + (100 - 废话率) × 0.4
```

## 贡献指南

### 添加新废话模式

在 `src/core/patterns.ts` 中添加新的正则表达式：

```typescript
{
  name: "generic_fluff",
  regex: /你的模式/g,
  severity: "low", // low | medium | high
  points: 5,
  replacement: () => "",
}
```

### 添加新模型适配器

在 `src/core/model-adapters/` 中创建新的适配器：

```typescript
export const myModelAdapter: ModelAdapter = {
  modelName: "my-model",
  extractLastResponse(): string | null {
    // 实现 DOM 选择逻辑
  },
  extractQuery(): string | null {
    // 实现用户问题提取逻辑
  },
};
```

欢迎提交 Issue 和 Pull Request！

## 隐私声明

所有数据存储在浏览器本地（localStorage），不会上传到任何服务器。

## 许可证

MIT
