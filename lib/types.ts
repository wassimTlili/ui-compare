// ─── Analysis Result Types ─────────────────────────────────────

export interface AnalysisCategory {
  issues: string[];
  score: number;
}

export interface AnalysisResult {
  summary: string;
  layout_analysis: AnalysisCategory;
  typography_analysis: AnalysisCategory;
  color_analysis: AnalysisCategory;
  component_analysis: AnalysisCategory;
  spacing_analysis: AnalysisCategory;
  visual_hierarchy: AnalysisCategory;
  critical_issues: string[];
  overall_score: number;
}

// ─── Score Grade Helper ────────────────────────────────────────

export type ScoreGrade = "excellent" | "good" | "fair" | "poor" | "critical";

export function getScoreGrade(score: number): ScoreGrade {
  if (score >= 90) return "excellent";
  if (score >= 70) return "good";
  if (score >= 50) return "fair";
  if (score >= 30) return "poor";
  return "critical";
}

export function getGradeColor(grade: ScoreGrade): string {
  switch (grade) {
    case "excellent":
      return "#22c55e";
    case "good":
      return "#3b82f6";
    case "fair":
      return "#f59e0b";
    case "poor":
      return "#ef4444";
    case "critical":
      return "#991b1b";
  }
}

export function getGradeLabel(grade: ScoreGrade): string {
  switch (grade) {
    case "excellent":
      return "Pixel Perfect";
    case "good":
      return "Minor Differences";
    case "fair":
      return "Noticeable Issues";
    case "poor":
      return "Major Deviations";
    case "critical":
      return "Critical Mismatch";
  }
}

// ─── Category metadata ─────────────────────────────────────────

export const CATEGORY_LABELS: Record<string, string> = {
  layout_analysis: "Layout Structure",
  typography_analysis: "Typography",
  color_analysis: "Colors",
  component_analysis: "Components",
  spacing_analysis: "Spacing & Dimensions",
  visual_hierarchy: "Visual Hierarchy",
};

export const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS) as Array<
  keyof Pick<
    AnalysisResult,
    | "layout_analysis"
    | "typography_analysis"
    | "color_analysis"
    | "component_analysis"
    | "spacing_analysis"
    | "visual_hierarchy"
  >
>;
