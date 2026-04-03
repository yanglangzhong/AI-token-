import { test } from "node:test";
import assert from "node:assert/strict";
import {
  renderLineChart,
  renderPieChart,
  renderBarChart,
} from "../src/dashboard/charts";

test("折线图渲染正常", () => {
  const data = [
    { label: "1号", value: 80 },
    { label: "2号", value: 85 },
    { label: "3号", value: 75 },
  ];
  const svg = renderLineChart(data);
  assert.ok(svg.includes("<svg"));
  assert.ok(svg.includes("<polyline"));
  assert.ok(svg.includes("80"));
  assert.ok(svg.includes("85"));
});

test("饼图渲染正常", () => {
  const data = [
    { label: "有效", value: 80 },
    { label: "浪费", value: 20 },
  ];
  const svg = renderPieChart(data);
  assert.ok(svg.includes("<svg"));
  assert.ok(svg.includes("<path"));
  assert.ok(svg.includes("有效"));
  assert.ok(svg.includes("浪费"));
});

test("柱状图渲染正常", () => {
  const data = [
    { label: "GPT-4", value: 20 },
    { label: "Claude", value: 15 },
  ];
  const svg = renderBarChart(data);
  assert.ok(svg.includes("<svg"));
  assert.ok(svg.includes("<rect"));
  assert.ok(svg.includes("GPT-4"));
});

test("空数据处理正常", () => {
  const emptyLine = renderLineChart([]);
  const emptyPie = renderPieChart([]);
  assert.ok(emptyLine);
  assert.ok(emptyPie);
});

test("图表尺寸自定义", () => {
  const svg = renderLineChart([{ label: "test", value: 10 }], 400, 200);
  assert.ok(svg.includes('width="400"'));
  assert.ok(svg.includes('height="200"'));
});
