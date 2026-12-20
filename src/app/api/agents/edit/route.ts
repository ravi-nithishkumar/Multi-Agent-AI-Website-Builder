import { NextResponse } from "next/server";
import { z } from "zod";
import { SiteDocumentSchema } from "@/lib/schema";
import { getActiveProvider, generateStructuredJSON } from "@/lib/ai/provider";
import { EDIT_SYSTEM_PROMPT, buildEditUserPrompt } from "@/lib/ai/prompts";
import {
  apiErrorResponse,
  missingLiveKeyResponse,
  readBoundedJson,
  resolveRequestedMode,
} from "@/lib/ai/http";
import { applyDemoEdit } from "@/lib/demo/editor";
import { runDeterministicReview } from "@/lib/review/analyzer";

export const dynamic = "force-dynamic";

const EditRequestSchema = z.object({
  instruction: z
    .string()
    .trim()
    .min(3, "Please describe the change you want to make.")
    .max(600, "Edit request must be under 600 characters."),
  site: SiteDocumentSchema,
  activePageSlug: z.string().optional().default("home"),
});

const EditResponseSchema = z.object({
  summary: z.string().min(1).max(300),
  changes: z.array(z.string().min(1).max(240)).min(1).max(8),
  site: SiteDocumentSchema,
});

export async function POST(request: Request) {
  const startedAt = Date.now();
  try {
    const bodyResult = await readBoundedJson(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = EditRequestSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid edit request." },
        { status: 400 }
      );
    }

    const requestedMode = resolveRequestedMode(bodyResult.data);
    const config = getActiveProvider();
    if (requestedMode === "demo" || !config) {
      if (requestedMode === "live" && !config) return missingLiveKeyResponse();
      const demoResult = applyDemoEdit(
        parsed.data.site,
        parsed.data.instruction,
        parsed.data.activePageSlug
      );
      const validatedSite = SiteDocumentSchema.parse(demoResult.site);
      const review = runDeterministicReview(validatedSite, "demo");
      return NextResponse.json({
        mode: "demo" as const,
        applied: demoResult.applied,
        provider: null,
        model: null,
        durationMs: Date.now() - startedAt,
        summary: demoResult.summary,
        changes: demoResult.changes,
        site: validatedSite,
        review,
      });
    }

    const aiResult = await generateStructuredJSON(
      config,
      EDIT_SYSTEM_PROMPT,
      buildEditUserPrompt(
        parsed.data.site,
        parsed.data.instruction,
        parsed.data.activePageSlug
      ),
      EditResponseSchema
    );

    const updatedSite = SiteDocumentSchema.parse({
      ...aiResult.site,
      meta: {
        mode: "live" as const,
        provider: config.provider,
        model: config.model,
        updatedAt: new Date().toISOString(),
      },
    });
    const review = runDeterministicReview(updatedSite, "live");

    return NextResponse.json({
      mode: "live" as const,
      applied: true,
      provider: config.provider,
      model: config.model,
      durationMs: Date.now() - startedAt,
      summary: aiResult.summary,
      changes: aiResult.changes,
      site: updatedSite,
      review,
    });
  } catch (err) {
    return apiErrorResponse(err, "Could not apply edit request.");
  }
}
