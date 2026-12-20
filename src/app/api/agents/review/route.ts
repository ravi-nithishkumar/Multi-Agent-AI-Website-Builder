import { NextResponse } from "next/server";
import { z } from "zod";
import { ReviewReportSchema, SiteDocumentSchema } from "@/lib/schema";
import { getActiveProvider, generateStructuredJSON } from "@/lib/ai/provider";
import { REVIEW_NOTES_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import {
  apiErrorResponse,
  missingLiveKeyResponse,
  readBoundedJson,
  resolveRequestedMode,
} from "@/lib/ai/http";
import { runDeterministicReview } from "@/lib/review/analyzer";

export const dynamic = "force-dynamic";

const AIReviewNotesSchema = z.object({
  summary: z.string().min(1).max(400),
  extraFindings: z
    .array(
      z.object({
        severity: z.enum(["info", "warning"]),
        category: z.enum(["content", "links", "accessibility", "responsive"]),
        title: z.string().min(1).max(100),
        detail: z.string().min(1).max(300),
        location: z.string().max(100).optional(),
        suggestion: z.string().min(1).max(260),
      })
    )
    .max(4)
    .default([]),
});

export async function POST(request: Request) {
  const startedAt = Date.now();
  try {
    const bodyResult = await readBoundedJson(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsedSite = SiteDocumentSchema.safeParse(bodyResult.data.site);
    if (!parsedSite.success) {
      return NextResponse.json(
        { error: "A valid SiteDocument is required for review." },
        { status: 400 }
      );
    }

    const requestedMode = resolveRequestedMode(bodyResult.data);
    const config = getActiveProvider();
    const useDemo = requestedMode === "demo" || !config;
    if (!config && requestedMode === "live") return missingLiveKeyResponse();
    const report = runDeterministicReview(parsedSite.data, useDemo ? "demo" : "live");

    if (!useDemo && config) {
      // Do NOT silently swallow live AI errors or claim live review succeeded when it didn't.
      const aiNotes = await generateStructuredJSON(
        config,
        REVIEW_NOTES_SYSTEM_PROMPT,
        JSON.stringify(
          {
            siteName: parsedSite.data.siteName,
            pages: parsedSite.data.pages.map((p) => ({
              title: p.title,
              slug: p.slug,
              sections: p.sections.map((s) => ({
                type: s.type,
                heading:
                  "heading" in s && typeof s.heading === "string"
                    ? s.heading
                    : "headline" in s
                      ? s.headline
                      : undefined,
              })),
            })),
            staticAudit: {
              overallScore: report.overallScore,
              checks: report.checks,
              existingFindings: report.findings.map((f) => f.title),
            },
          },
          null,
          2
        ),
        AIReviewNotesSchema
      );

      report.summary = aiNotes.summary;
      (aiNotes.extraFindings ?? []).forEach((f, idx) => {
        report.findings.push({
          id: `ai-note-${idx + 1}`,
          ...f,
        });
      });
    }

    const validated = ReviewReportSchema.parse(report);
    return NextResponse.json({
      mode: useDemo ? ("demo" as const) : ("live" as const),
      provider: useDemo ? null : config?.provider || null,
      model: useDemo ? null : config?.model || null,
      durationMs: Date.now() - startedAt,
      summary: `Quality score ${validated.overallScore}/100 across ${validated.checks.length} audit categories (${validated.findings.length} finding${validated.findings.length === 1 ? "" : "s"})${useDemo ? " (Demo Mode — deterministic checks only)" : ""}.`,
      review: validated,
    });
  } catch (err) {
    return apiErrorResponse(err, "Reviewer Agent failed unexpectedly.");
  }
}
