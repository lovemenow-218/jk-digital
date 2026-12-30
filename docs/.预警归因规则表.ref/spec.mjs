import { readFileSync } from "node:fs";

const base = "/Users/jk/WorkBuddy/spaces/2026_12_16_15-28-43/.sheet-materials/20261230_144652/";
const mind = JSON.parse(readFileSync(base + "mindmap_source.json", "utf8"));
const attr = JSON.parse(readFileSync(base + "attribution_data.json", "utf8"));

const styles = {
  th: { bold: true, fill: "#4472C4", color: "#FFFFFF", align: "center", valign: "center", wrap: true, border: "thin", size: 10 },
  td: { align: "left", valign: "top", wrap: true, border: "thin", size: 10 },
  id: { bold: true, align: "center", valign: "center", wrap: true, border: "thin", size: 10, fill: "#EDF2FA" },
  alt: { align: "left", valign: "top", wrap: true, border: "thin", size: 10, fill: "#F7FAFE" },
  ok: { align: "center", valign: "center", wrap: true, border: "thin", size: 10, fill: "#C6EFCE", color: "#006100", bold: true },
  warn: { align: "center", valign: "center", wrap: true, border: "thin", size: 10, fill: "#FFEB9C", color: "#9C6500", bold: true },
  no: { align: "center", valign: "center", wrap: true, border: "thin", size: 10, fill: "#FFC7CE", color: "#9C0006", bold: true },
};

const statusStyle = (s) => (s === "可自动判定" ? "ok" : s === "需补数据" || s === "需补" ? "warn" : "no");
const rowCells = (arr, alt) => arr.map((v, i) => ({ v, style: i === 0 ? "id" : alt ? "alt" : "td" }));

const mapHeader = ["规则编号", "模块", "预警规则（导图原文）", "触发阈值", "关联归因判定项", "主因优先级", "组合与输出规则", "证据输出要求"];
const mapRows = [
  mapHeader.map((v) => ({ v, style: "th" })),
  ...attr.ruleMappings.map((r, i) => rowCells([
    r.id, r.module, r.rule, r.threshold, r.items, r.priority, r.combo, r.evidence,
  ], i % 2 === 1)),
];

const itemHeader = ["归因编号", "模块", "分析动作（导图原文）", "归因原因", "判定公式与命中条件", "组合关系", "证据字段", "处置动作", "所需数据", "判定状态", "备注"];
const itemRows = [
  itemHeader.map((v) => ({ v, style: "th" })),
  ...attr.attributionItems.map((r, i) => {
    const cells = rowCells([
      r.id, r.module, r.sourceAction, r.cause, r.formula, r.combo, r.evidence, r.action, r.data, r.status, r.note,
    ], i % 2 === 1);
    cells[9] = { v: r.status, style: statusStyle(r.status) };
    return cells;
  }),
];

const mindHeader = ["模块编号", "模块", "核心指标（导图原文）", "预警规则（导图原文）", "分析动作（导图原文）", "核对备注"];
const mindNotes = {
  "01": "价格敏感节点与节假日节点的子原因文字在导图中重复，A01-10 已按原文标注待确认；末尾两条「子主题」未展开，不作为判定项",
  "02": "全部条目已纳入 A02-01 至 A02-04",
  "03": "全部条目已纳入 A03-01 至 A03-03",
  "04": "全部条目已纳入 A04-01 至 A04-03",
  "05": "全部条目已纳入 A05-01 至 A05-04",
  "06": "全部条目已纳入 A06-01 至 A06-04",
  "07": "全部条目已纳入 A07-01 至 A07-03",
  "08": "全部条目已纳入 A08-01 至 A08-03",
};
const mindRows = [
  mindHeader.map((v) => ({ v, style: "th" })),
  ...mind.modules.map((m, i) => rowCells([
    m.id, m.name, m.core.join("\n"), m.rules.join("\n"), m.actions.join("\n"), mindNotes[m.id],
  ], i % 2 === 1)),
];

const gapHeader = ["数据项", "用途", "涉及归因编号", "来源建议", "当前状态"];
const gapRows = [
  gapHeader.map((v) => ({ v, style: "th" })),
  ...attr.dataGaps.map((r, i) => {
    const cells = rowCells([r.item, r.use, r.items, r.source, r.status], i % 2 === 1);
    cells[4] = { v: r.status, style: statusStyle(r.status) };
    return cells;
  }),
];

export default {
  sheets: [
    {
      name: "预警与归因映射",
      styles,
      rows: mapRows,
      freeze: { rows: 1, cols: 2 },
      filter: "A1:H21",
      columns: { A: 10, B: 18, C: 30, D: 16, E: 22, F: 32, G: 44, H: 36 },
      rowHeights: { "1": 32 },
    },
    {
      name: "归因判定项",
      styles,
      rows: itemRows,
      freeze: { rows: 1, cols: 2 },
      filter: "A1:K38",
      columns: { A: 10, B: 16, C: 28, D: 26, E: 56, F: 32, G: 34, H: 30, I: 26, J: 14, K: 34 },
      rowHeights: { "1": 32 },
      conditionalFormats: [
        { range: "J2:J38", op: "==", value: "可自动判定", style: { fill: "#C6EFCE", color: "#006100" } },
        { range: "J2:J38", op: "==", value: "需补数据", style: { fill: "#FFEB9C", color: "#9C6500" } },
        { range: "J2:J38", op: "==", value: "暂不自动判定", style: { fill: "#FFC7CE", color: "#9C0006" } },
      ],
    },
    {
      name: "导图原文核对",
      styles,
      rows: mindRows,
      freeze: { rows: 1, cols: 2 },
      filter: "A1:F9",
      columns: { A: 10, B: 18, C: 50, D: 42, E: 46, F: 36 },
      rowHeights: { "1": 32 },
    },
    {
      name: "待补数据清单",
      styles,
      rows: gapRows,
      freeze: { rows: 1 },
      filter: "A1:E12",
      columns: { A: 30, B: 42, C: 24, D: 38, E: 16 },
      rowHeights: { "1": 32 },
      conditionalFormats: [
        { range: "E2:E12", op: "==", value: "需补", style: { fill: "#FFEB9C", color: "#9C6500" } },
        { range: "E2:E12", op: "==", value: "暂不自动判定", style: { fill: "#FFC7CE", color: "#9C0006" } },
      ],
    },
  ],
};
