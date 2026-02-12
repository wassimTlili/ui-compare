import { NextRequest, NextResponse } from "next/server";
import { generateReport } from "@/lib/pdf";
import type { AnalysisResult } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const analysis: AnalysisResult = body.analysis;

    if (!analysis || typeof analysis.overall_score !== "number") {
      return NextResponse.json(
        { error: "Invalid analysis data." },
        { status: 400 }
      );
    }

    const pdfBytes = generateReport(analysis);

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition":
          'attachment; filename="ui-qa-report.pdf"',
      },
    });
  } catch (error: unknown) {
    console.error("Report generation error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to generate report";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
