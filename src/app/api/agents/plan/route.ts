import { NextResponse } from "next/server";
import { BriefSchema, PlannerOutputSchema } from "@/lib/schema";
import { getActiveProvider, generateStructuredJSON } from "@/lib/ai/provider";
import { PLANNER_SYSTEM_PROMPT, buildPlannerUserPrompt } from "@/lib/ai/prompts";
import {
  apiErrorResponse,
  missingLiveKeyResponse,
  readBoundedJson,
  resolveRequestedMode,
} from "@/lib/ai/http";
import { generateDemoPlan } from "@/lib/demo/generator";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const startedAt = Date.now();
  try {
    const bodyResult = await readBoundedJson(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsedBrief = BriefSchema.safeParse(bodyResult.data.brief);
    if (!parsedBrief.success) {
      return NextResponse.json(
        {
          error: parsedBrief.error.issues[0]?.message || "Invalid business brief.",
        },
        { status: 400 }
      );
    }

    const requestedMode = resolveRequestedMode(bodyResult.data);
    const config = getActiveProvider();
    if (requestedMode === "demo" || !config) {
      if (requestedMode === "live" && !config) return missingLiveKeyResponse();
      const plan = PlannerOutputSchema.parse(generateDemoPlan(parsedBrief.data));
      return NextResponse.json({
        mode: "demo" as const,
        provider: null,
        model: null,
        durationMs: Date.now() - startedAt,
        summary: `Proposed a ${plan.pages.length}-page sitemap for ${plan.brandName} with ${plan.pages.reduce((sum, p) => sum + p.sections.length, 0)} planned sections (Demo Mode).`,
        plan,
      });
    }

    const plan = await generateStructuredJSON(
      config,
      PLANNER_SYSTEM_PROMPT,
      buildPlannerUserPrompt(parsedBrief.data),
      PlannerOutputSchema
    );

    return NextResponse.json({
      mode: "live" as const,
      provider: config.provider,
      model: config.model,
      durationMs: Date.now() - startedAt,
      summary: `Proposed a ${plan.pages.length}-page sitemap for ${plan.brandName} with ${plan.pages.reduce((sum, p) => sum + p.sections.length, 0)} planned sections.`,
      plan,
    });
  } catch (err) {
    return apiErrorResponse(err, "Planner Agent failed unexpectedly.");
  }
}
