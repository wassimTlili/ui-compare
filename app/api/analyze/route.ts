import { createAzure } from "@ai-sdk/azure";
import { generateText } from "ai";
import { NextRequest, NextResponse } from "next/server";
import { SYSTEM_PROMPT, USER_PROMPT } from "@/lib/prompts";
import type { AnalysisResult } from "@/lib/types";

// Increase body size limit for image uploads
export const maxDuration = 120; // seconds

const azure = createAzure({
  apiKey: process.env.AZURE_OPENAI_API_KEY!,
  resourceName: extractResourceName(process.env.AZURE_OPENAI_ENDPOINT!),
  apiVersion: process.env.AZURE_OPENAI_API_VERSION || "2024-10-21",
  useDeploymentBasedUrls: true,
});

function extractResourceName(endpoint: string): string {
  // Extracts "my-resource" from "https://my-resource.openai.azure.com"
  try {
    const url = new URL(endpoint);
    return url.hostname.split(".")[0];
  } catch {
    return endpoint;
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const figmaImage = formData.get("figmaImage") as File | null;
    const actualImage = formData.get("actualImage") as File | null;

    if (!figmaImage || !actualImage) {
      return NextResponse.json(
        { error: "Both figmaImage and actualImage are required." },
        { status: 400 }
      );
    }

    // Convert files to base64 data URLs
    const [figmaBuffer, actualBuffer] = await Promise.all([
      figmaImage.arrayBuffer(),
      actualImage.arrayBuffer(),
    ]);

    const figmaBase64 = Buffer.from(figmaBuffer).toString("base64");
    const actualBase64 = Buffer.from(actualBuffer).toString("base64");

    const figmaDataUrl = `data:${figmaImage.type};base64,${figmaBase64}`;
    const actualDataUrl = `data:${actualImage.type};base64,${actualBase64}`;

    const deploymentName =
      process.env.AZURE_OPENAI_DEPLOYMENT || "gpt-4o";

    const { text } = await generateText({
      model: azure.chat(deploymentName),
      messages: [
        {
          role: "system",
          content: SYSTEM_PROMPT,
        },
        {
          role: "user",
          content: [
            { type: "text", text: USER_PROMPT },
            {
              type: "image",
              image: figmaDataUrl,
            },
            {
              type: "image",
              image: actualDataUrl,
            },
          ],
        },
      ],
      maxOutputTokens: 4096,
      temperature: 0.1,
    });

    // Parse the JSON from the model response
    const cleaned = text
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    let analysis: AnalysisResult;
    try {
      analysis = JSON.parse(cleaned);
    } catch {
      return NextResponse.json(
        {
          error: "Failed to parse AI response as JSON.",
          rawResponse: text,
        },
        { status: 500 }
      );
    }

    // Recalculate overall score as weighted average for consistency
    const weights: Record<string, number> = {
      layout_analysis: 0.25,
      typography_analysis: 0.15,
      color_analysis: 0.20,
      component_analysis: 0.15,
      spacing_analysis: 0.15,
      visual_hierarchy: 0.10,
    };

    let weightedSum = 0;
    for (const [key, weight] of Object.entries(weights)) {
      const cat = analysis[key as keyof AnalysisResult] as
        | { score: number }
        | undefined;
      if (cat && typeof cat.score === "number") {
        weightedSum += cat.score * weight;
      }
    }

    analysis.overall_score = Math.round(weightedSum);

    return NextResponse.json({ analysis }, { status: 200 });
  } catch (error: unknown) {
    console.error("Analysis API error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    const stack = error instanceof Error ? error.stack : undefined;
    return NextResponse.json({ error: message, details: stack }, { status: 500 });
  }
}
