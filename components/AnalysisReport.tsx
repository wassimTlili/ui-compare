"use client";

import {
  AnalysisResult,
  CATEGORY_KEYS,
  CATEGORY_LABELS,
  getScoreGrade,
  getGradeLabel,
  getGradeColor,
} from "@/lib/types";
import {
  AlertTriangle,
  CheckCircle,
  Download,
  LayoutGrid,
  Type,
  Palette,
  Box,
  Ruler,
  Eye,
} from "lucide-react";
import { useState } from "react";

interface AnalysisReportProps {
  analysis: AnalysisResult;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  layout_analysis: <LayoutGrid size={18} />,
  typography_analysis: <Type size={18} />,
  color_analysis: <Palette size={18} />,
  component_analysis: <Box size={18} />,
  spacing_analysis: <Ruler size={18} />,
  visual_hierarchy: <Eye size={18} />,
};

export default function AnalysisReport({ analysis }: AnalysisReportProps) {
  const [downloading, setDownloading] = useState(false);

  const overallGrade = getScoreGrade(analysis.overall_score);
  const overallColor = getGradeColor(overallGrade);
  const overallLabel = getGradeLabel(overallGrade);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis }),
      });
      if (!res.ok) throw new Error("Failed to generate report");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ui-qa-report.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Failed to download report.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="report">
      {/* ─── Header ───────────────────────────────────────── */}
      <div className="report-header">
        <div>
          <h2 className="report-title">Visual QA Analysis Report</h2>
          <p className="report-subtitle">
            Automated design-to-implementation comparison
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={handleDownload}
          disabled={downloading}
        >
          <Download size={16} />
          {downloading ? "Generating…" : "Download PDF"}
        </button>
      </div>

      {/* ─── Overall Score ────────────────────────────────── */}
      <div className="score-hero" style={{ borderColor: overallColor }}>
        <div
          className="score-circle"
          style={{
            background: `conic-gradient(${overallColor} ${analysis.overall_score * 3.6}deg, #e5e7eb ${analysis.overall_score * 3.6}deg)`,
          }}
        >
          <div className="score-inner">
            <span className="score-value">{analysis.overall_score}</span>
            <span className="score-max">/100</span>
          </div>
        </div>
        <div className="score-meta">
          <span className="score-grade" style={{ color: overallColor }}>
            {overallLabel}
          </span>
          <p className="score-summary">{analysis.summary}</p>
        </div>
      </div>

      {/* ─── Category Grid ────────────────────────────────── */}
      <div className="category-grid">
        {CATEGORY_KEYS.map((key) => {
          const cat = analysis[key];
          const grade = getScoreGrade(cat.score);
          const color = getGradeColor(grade);

          return (
            <div key={key} className="category-card">
              <div className="category-header">
                <div className="category-icon" style={{ color }}>
                  {CATEGORY_ICONS[key]}
                </div>
                <span className="category-name">{CATEGORY_LABELS[key]}</span>
                <span
                  className="category-score"
                  style={{ color }}
                >
                  {cat.score}
                </span>
              </div>

              {cat.issues.length > 0 ? (
                <ul className="issue-list">
                  {cat.issues.map((issue, i) => (
                    <li key={i} className="issue-item">
                      <span className="issue-dot" style={{ background: color }} />
                      {issue}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="no-issues">
                  <CheckCircle size={14} /> No issues detected
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* ─── Critical Issues ──────────────────────────────── */}
      {analysis.critical_issues.length > 0 && (
        <div className="critical-section">
          <h3 className="critical-title">
            <AlertTriangle size={18} />
            Critical Issues — Production Blockers
          </h3>
          <ul className="critical-list">
            {analysis.critical_issues.map((issue, i) => (
              <li key={i}>{issue}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
