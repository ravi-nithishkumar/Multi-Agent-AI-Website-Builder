import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorResponse, readBoundedJson } from "@/lib/ai/http";
import { SiteDocumentSchema } from "@/lib/schema";
import { applyDemoEdit } from "@/lib/demo/editor";
import { runTestingAgent } from "@/lib/multi-agent/testing-agent";
import { buildGeneratedFiles } from "@/lib/codegen/files";

export const dynamic = "force-dynamic";

const DemoEditSchema = z.object({
  instruction: z
    .string()
    .trim()
    .min(3, "Describe the change you want to make (at least 3 characters).")
    .max(600, "Edit request must be under 600 characters."),
  site: SiteDocumentSchema,
  activePageSlug: z.string().optional().default("home"),
});

/**
 * Free Demo Mode editor + automatic Testing & Bug Fixing re-check.
 * Never calls paid external APIs even when OPENAI_API_KEY is configured in .env.local.
 */
export async function POST(request: Request) {
  const startedAt = Date.now();
  try {
    const bodyResult = await readBoundedJson(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsed = DemoEditSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid edit request." },
        { status: 400 }
      );
    }

    const editResult = applyDemoEdit(
      parsed.data.site,
      parsed.data.instruction,
      parsed.data.activePageSlug
    );
    const testingStage = runTestingAgent(editResult.site);
    const frontendFiles = buildGeneratedFiles(testingStage.output.repairedSite);

    return NextResponse.json({
      mode: "demo" as const,
      usesPaidApi: false,
      applied: editResult.applied,
      durationMs: Math.max(8, Date.now() - startedAt),
      summary: editResult.summary,
      changes: editResult.changes,
      site: testingStage.output.repairedSite,
      review: testingStage.output.review,
      testing: testingStage,
      frontendFiles,
    });
  } catch (err) {
    return apiErrorResponse(err, "Demo edit failed unexpectedly.");
  }
}
