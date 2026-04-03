const CHART_COLORS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
  "#84CC16",
];

export function renderLineChart(
  data: Array<{ label: string; value: number }>,
  width: number = 300,
  height: number = 150
): string {
  const padding = 30;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const points = data.map((d, i) => {
    const x = padding + (i / (data.length - 1 || 1)) * innerWidth;
    const y = padding + innerHeight - (d.value / maxValue) * innerHeight;
    return `${x},${y}`;
  });
  const polylinePoints = points.join(" ");
  const gridLines = Array.from({ length: 5 }, (_, i) => {
    const y = padding + (i / 4) * innerHeight;
    const value = Math.round(maxValue - (i / 4) * maxValue);
    return `
      <line x1="${padding}" y1="${y}" x2="${width - padding}" y2="${y}" stroke="#E5E7EB" stroke-width="1"/>
      <text x="${padding - 5}" y="${y + 4}" text-anchor="end" font-size="10" fill="#6B7280">${value}</text>
    `;
  }).join("");
  const dataPoints = data
    .map((d, i) => {
      const x = padding + (i / (data.length - 1 || 1)) * innerWidth;
      const y = padding + innerHeight - (d.value / maxValue) * innerHeight;
      return `
        <circle cx="${x}" cy="${y}" r="4" fill="#3B82F6"/>
        <text x="${x}" y="${height - 5}" text-anchor="middle" font-size="10" fill="#6B7280">${d.label}</text>
      `;
    })
    .join("");
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      ${gridLines}
      <polyline points="${polylinePoints}" fill="none" stroke="#3B82F6" stroke-width="2"/>
      ${dataPoints}
    </svg>
  `;
}

export function renderPieChart(
  data: Array<{ label: string; value: number; color?: string }>,
  width: number = 200,
  height: number = 200
): string {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 20;
  let currentAngle = 0;
  const slices = data.map((d, i) => {
    const sliceAngle = (d.value / total) * Math.PI * 2;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;
    const x1 = centerX + radius * Math.cos(startAngle - Math.PI / 2);
    const y1 = centerY + radius * Math.sin(startAngle - Math.PI / 2);
    const x2 = centerX + radius * Math.cos(endAngle - Math.PI / 2);
    const y2 = centerY + radius * Math.sin(endAngle - Math.PI / 2);
    const largeArc = sliceAngle > Math.PI ? 1 : 0;
    const color = d.color || CHART_COLORS[i % CHART_COLORS.length];
    currentAngle = endAngle;
    const path = `M ${centerX} ${centerY} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    return `<path d="${path}" fill="${color}" stroke="white" stroke-width="2"/>`;
  }).join("");
  const legend = data
    .map((d, i) => {
      const color = d.color || CHART_COLORS[i % CHART_COLORS.length];
      const percent = ((d.value / total) * 100).toFixed(1);
      const x = 10;
      const y = height - 30 - (data.length - 1 - i) * 20;
      return `
        <rect x="${x}" y="${y}" width="12" height="12" fill="${color}"/>
        <text x="${x + 18}" y="${y + 10}" font-size="10" fill="#374151">${d.label} (${percent}%)</text>
      `;
    })
    .join("");
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      ${slices}
      ${legend}
    </svg>
  `;
}

export function renderBarChart(
  data: Array<{ label: string; value: number; color?: string }>,
  width: number = 300,
  height: number = 150
): string {
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(...data.map((d) => d.value), 1);
  const barWidth = innerWidth / data.length - 10;
  const bars = data
    .map((d, i) => {
      const x = padding.left + i * (innerWidth / data.length) + 5;
      const barHeight = (d.value / maxValue) * innerHeight;
      const y = padding.top + innerHeight - barHeight;
      const color = d.color || CHART_COLORS[i % CHART_COLORS.length];
      return `
        <rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" fill="${color}" rx="2"/>
        <text x="${x + barWidth / 2}" y="${height - 10}" text-anchor="middle" font-size="10" fill="#6B7280">${d.label}</text>
        <text x="${x + barWidth / 2}" y="${y - 5}" text-anchor="middle" font-size="10" fill="#374151">${d.value}</text>
      `;
    })
    .join("");
  const gridLines = Array.from({ length: 5 }, (_, i) => {
    const y = padding.top + (i / 4) * innerHeight;
    const value = Math.round(maxValue - (i / 4) * maxValue);
    return `
      <line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="#E5E7EB" stroke-width="1"/>
      <text x="${padding.left - 5}" y="${y + 4}" text-anchor="end" font-size="10" fill="#6B7280">${value}</text>
    `;
  }).join("");
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      ${gridLines}
      ${bars}
    </svg>
  `;
}
