import { NextResponse } from "next/server";
import { BriefSchema, DesignSystemSchema, PlannerOutputSchema } from "@/lib/schema";
import { getActiveProvider, generateStructuredJSON } from "@/lib/ai/provider";
import { DESIGN_SYSTEM_PROMPT, buildDesignUserPrompt } from "@/lib/ai/prompts";
import {
  apiErrorResponse,
  missingLiveKeyResponse,
  readBoundedJson,
  resolveRequestedMode,
} from "@/lib/ai/http";
import { generateDemoDesign } from "@/lib/demo/generator";
import { contrastRatio, pickReadableForeground } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const startedAt = Date.now();
  try {
    const bodyResult = await readBoundedJson(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsedBrief = BriefSchema.safeParse(bodyResult.data.brief);
    const parsedPlan = PlannerOutputSchema.safeParse(bodyResult.data.plan);
    if (!parsedBrief.success || !parsedPlan.success) {
      return NextResponse.json(
        { error: "Valid brief and Planner Agent output are required." },
        { status: 400 }
      );
    }

    const requestedMode = resolveRequestedMode(bodyResult.data);
    const config = getActiveProvider();
    if (requestedMode === "demo" || !config) {
      if (requestedMode === "live" && !config) return missingLiveKeyResponse();
      const design = DesignSystemSchema.parse(
        generateDemoDesign(parsedBrief.data, parsedPlan.data)
      );
      return NextResponse.json({
        mode: "demo" as const,
        provider: null,
        model: null,
        durationMs: Date.now() - startedAt,
        summary: `Configured ${design.styleName} (${design.themeMode}) tokens with primary ${design.colors.primary} and ${design.typography.headingFont} headings (Demo Mode).`,
        design,
      });
    }

    const design = await generateStructuredJSON(
      config,
      DESIGN_SYSTEM_PROMPT,
      buildDesignUserPrompt(parsedBrief.data, parsedPlan.data),
      DesignSystemSchema
    );

    if (contrastRatio(design.colors.primaryForeground, design.colors.primary) < 4.5) {
      design.colors.primaryForeground = pickReadableForeground(design.colors.primary);
    }

    return NextResponse.json({
      mode: "live" as const,
      provider: config.provider,
      model: config.model,
      durationMs: Date.now() - startedAt,
      summary: `Configured ${design.styleName} (${design.themeMode}) tokens with primary ${design.colors.primary} and ${design.typography.headingFont} headings.`,
      design,
    });
  } catch (err) {
    return apiErrorResponse(err, "Design Agent failed unexpectedly.");
  }
}
