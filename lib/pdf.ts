import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  AnalysisResult,
  CATEGORY_KEYS,
  CATEGORY_LABELS,
  getScoreGrade,
  getGradeLabel,
} from "./types";

/**
 * Generate a professional PDF QA report from the analysis result.
 * Returns a Uint8Array (PDF bytes).
 */
export function generateReport(analysis: AnalysisResult): Uint8Array {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  let y = margin;

  // ─── Helper ────────────────────────────────────────────────
  const addPageIfNeeded = (requiredSpace: number) => {
    if (y + requiredSpace > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // ─── Title ─────────────────────────────────────────────────
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 38, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("UI/UX Visual QA Report", margin, 18);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Generated: ${new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })}`,
    margin,
    28
  );

  y = 48;

  // ─── Overall Score ─────────────────────────────────────────
  const grade = getScoreGrade(analysis.overall_score);
  const gradeLabel = getGradeLabel(grade);

  doc.setTextColor(0, 0, 0);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Overall Compatibility Score", margin, y);
  y += 10;

  // Score box
  const scoreBoxWidth = 50;
  const scoreBoxHeight = 22;
  const gradeColor = gradeToRGB(grade);
  doc.setFillColor(...gradeColor);
  doc.roundedRect(margin, y, scoreBoxWidth, scoreBoxHeight, 4, 4, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text(`${analysis.overall_score}/100`, margin + 8, y + 15);

  doc.setTextColor(...gradeColor);
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(gradeLabel, margin + scoreBoxWidth + 8, y + 14);

  y += scoreBoxHeight + 12;

  // ─── Summary ───────────────────────────────────────────────
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Summary", margin, y);
  y += 6;

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(60, 60, 60);
  const summaryLines = doc.splitTextToSize(
    analysis.summary,
    pageWidth - margin * 2
  );
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 4.5 + 8;

  // ─── Category Scores Table ─────────────────────────────────
  addPageIfNeeded(50);
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Category Breakdown", margin, y);
  y += 4;

  const tableBody = CATEGORY_KEYS.map((key) => {
    const cat = analysis[key];
    const s = cat.score;
    const g = getScoreGrade(s);
    return [CATEGORY_LABELS[key], `${s}/100`, getGradeLabel(g)];
  });

  autoTable(doc, {
    startY: y,
    head: [["Category", "Score", "Grade"]],
    body: tableBody,
    margin: { left: margin, right: margin },
    styles: { fontSize: 9, cellPadding: 3 },
    headStyles: {
      fillColor: [15, 23, 42],
      textColor: [255, 255, 255],
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    didParseCell: (data) => {
      if (data.section === "body" && data.column.index === 1) {
        const val = parseInt(data.cell.raw as string);
        const rgb = gradeToRGB(getScoreGrade(val));
        data.cell.styles.textColor = rgb;
        data.cell.styles.fontStyle = "bold";
      }
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  y = (doc as any).lastAutoTable.finalY + 12;

  // ─── Detailed Issues per Category ──────────────────────────
  for (const key of CATEGORY_KEYS) {
    const cat = analysis[key];
    if (cat.issues.length === 0) continue;

    addPageIfNeeded(30);
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text(`${CATEGORY_LABELS[key]} Issues`, margin, y);
    y += 5;

    doc.setFontSize(8.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(50, 50, 50);

    for (const issue of cat.issues) {
      addPageIfNeeded(10);
      const lines = doc.splitTextToSize(
        `• ${issue}`,
        pageWidth - margin * 2 - 4
      );
      doc.text(lines, margin + 2, y);
      y += lines.length * 4 + 2;
    }

    y += 6;
  }

  // ─── Critical Issues ───────────────────────────────────────
  if (analysis.critical_issues.length > 0) {
    addPageIfNeeded(30);
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(239, 68, 68);
    const boxH = 8 + analysis.critical_issues.length * 6;
    doc.roundedRect(margin, y, pageWidth - margin * 2, boxH, 3, 3, "FD");

    y += 6;
    doc.setTextColor(153, 27, 27);
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Critical Issues (Production Blockers)", margin + 4, y);
    y += 5;

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    for (const issue of analysis.critical_issues) {
      const lines = doc.splitTextToSize(
        `⚠ ${issue}`,
        pageWidth - margin * 2 - 12
      );
      doc.text(lines, margin + 6, y);
      y += lines.length * 4 + 2;
    }
    y += 6;
  }

  // ─── Footer ────────────────────────────────────────────────
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `UI Compare QA Report — Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: "center" }
    );
  }

  return doc.output("arraybuffer") as unknown as Uint8Array;
}

// ─── Internal helpers ────────────────────────────────────────
function gradeToRGB(
  grade: ReturnType<typeof getScoreGrade>
): [number, number, number] {
  switch (grade) {
    case "excellent":
      return [34, 197, 94];
    case "good":
      return [59, 130, 246];
    case "fair":
      return [245, 158, 11];
    case "poor":
      return [239, 68, 68];
    case "critical":
      return [153, 27, 27];
  }
}
