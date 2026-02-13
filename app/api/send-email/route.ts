import { NextRequest, NextResponse } from "next/server";
import { sendCriticalIssuesEmail } from "@/lib/email";
import type { AnalysisResult } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { analysis } = body as { analysis: AnalysisResult };

    if (!analysis) {
      return NextResponse.json(
        { error: "Analysis data is required" },
        { status: 400 }
      );
    }

    // Check if there are critical issues
    if (!analysis.critical_issues || analysis.critical_issues.length === 0) {
      return NextResponse.json(
        { error: "No critical issues to report" },
        { status: 400 }
      );
    }

    const result = await sendCriticalIssuesEmail(analysis);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to send email" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Critical issues report sent successfully",
    });
  } catch (error) {
    console.error("Email API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
