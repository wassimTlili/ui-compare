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
  Mail,
  Send,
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
  const [sendingEmail, setSendingEmail] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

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

  const handleSendEmail = async () => {
    setSendingEmail(true);
    setEmailError(null);
    setEmailSent(false);

    try {
      const res = await fetch("/api/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to send email");
      }

      setEmailSent(true);
      setTimeout(() => setEmailSent(false), 5000); // Hide success message after 5s
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to send email";
      setEmailError(errorMsg);
      setTimeout(() => setEmailError(null), 5000); // Hide error after 5s
    } finally {
      setSendingEmail(false);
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
        <div className="report-actions">
          <button
            className="btn btn-secondary"
            onClick={handleDownload}
            disabled={downloading}
          >
            <Download size={16} />
            {downloading ? "Generating…" : "Download PDF"}
          </button>
          {analysis.critical_issues.length > 0 && (
            <button
              className="btn btn-email"
              onClick={handleSendEmail}
              disabled={sendingEmail || emailSent}
              title="Send critical issues report via email"
            >
              {sendingEmail ? (
                <>
                  <Send size={16} className="spin" />
                  Sending...
                </>
              ) : emailSent ? (
                <>
                  <CheckCircle size={16} />
                  Sent!
                </>
              ) : (
                <>
                  <Mail size={16} />
                  Email Report
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Email Status Messages */}
      {emailError && (
        <div className="email-error">
          <AlertTriangle size={16} />
          {emailError}
        </div>
      )}
      {emailSent && (
        <div className="email-success">
          <CheckCircle size={16} />
          Critical issues report sent successfully!
        </div>
      )}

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
