import type { SriPageLabel } from "@/features/public-data-collection/forms/annotation-types";

export const LABEL_COLORS: Record<SriPageLabel, { stroke: string; fill: string }> = {
  "Printed text": { stroke: "#16803c", fill: "rgba(22, 128, 60, .10)" },
  "Handwritten text": { stroke: "#d97706", fill: "rgba(217, 119, 6, .11)" },
  Table: { stroke: "#2563eb", fill: "rgba(37, 99, 235, .08)" },
  Title: { stroke: "#7c3aed", fill: "rgba(124, 58, 237, .10)" },
  "Section-header": { stroke: "#9333ea", fill: "rgba(147, 51, 234, .09)" },
  Logo: { stroke: "#db2777", fill: "rgba(219, 39, 119, .09)" },
  "Page-header": { stroke: "#0891b2", fill: "rgba(8, 145, 178, .09)" },
  "Page-footer": { stroke: "#0e7490", fill: "rgba(14, 116, 144, .09)" },
  "List-item": { stroke: "#4f46e5", fill: "rgba(79, 70, 229, .09)" },
  Footnote: { stroke: "#64748b", fill: "rgba(100, 116, 139, .10)" },
  Signature: { stroke: "#0f766e", fill: "rgba(15, 118, 110, .10)" },
  Stamp: { stroke: "#475569", fill: "rgba(71, 85, 105, .10)" },
};
