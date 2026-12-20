import { NextResponse } from "next/server";
import {
  BriefSchema,
  DesignSystemSchema,
  PlannerOutputSchema,
  SiteDocumentSchema,
} from "@/lib/schema";
import { getActiveProvider, generateStructuredJSON } from "@/lib/ai/provider";
import { DEVELOPER_SYSTEM_PROMPT, buildDeveloperUserPrompt } from "@/lib/ai/prompts";
import {
  apiErrorResponse,
  missingLiveKeyResponse,
  readBoundedJson,
  resolveRequestedMode,
} from "@/lib/ai/http";
import { generateDemoSite } from "@/lib/demo/generator";
import { buildGeneratedFiles } from "@/lib/codegen/files";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const startedAt = Date.now();
  try {
    const bodyResult = await readBoundedJson(request);
    if (!bodyResult.ok) return bodyResult.response;

    const parsedBrief = BriefSchema.safeParse(bodyResult.data.brief);
    const parsedPlan = PlannerOutputSchema.safeParse(bodyResult.data.plan);
    const parsedDesign = DesignSystemSchema.safeParse(bodyResult.data.design);

    if (!parsedBrief.success || !parsedPlan.success || !parsedDesign.success) {
      return NextResponse.json(
        { error: "Valid brief, plan, and design system outputs are required." },
        { status: 400 }
      );
    }

    const requestedMode = resolveRequestedMode(bodyResult.data);
    const config = getActiveProvider();
    let site;
    let mode: "live" | "demo" = "demo";
    let provider: string | null = null;
    let model: string | null = null;

    if (requestedMode === "demo" || !config) {
      if (requestedMode === "live" && !config) return missingLiveKeyResponse();
      site = SiteDocumentSchema.parse(
        generateDemoSite(parsedBrief.data, parsedPlan.data, parsedDesign.data)
      );
    } else {
      const generated = await generateStructuredJSON(
        config,
        DEVELOPER_SYSTEM_PROMPT,
        buildDeveloperUserPrompt(parsedBrief.data, parsedPlan.data, parsedDesign.data),
        SiteDocumentSchema
      );
      site = SiteDocumentSchema.parse({
        ...generated,
        theme: parsedDesign.data,
        meta: {
          mode: "live" as const,
          provider: config.provider,
          model: config.model,
          updatedAt: new Date().toISOString(),
        },
      });
      mode = "live";
      provider = config.provider;
      model = config.model;
    }

    const files = buildGeneratedFiles(site);
    const sectionCount = site.pages.reduce((sum, p) => sum + p.sections.length, 0);

    return NextResponse.json({
      mode,
      provider,
      model,
      durationMs: Date.now() - startedAt,
      summary: `Generated ${site.pages.length} page(s), ${sectionCount} section(s), and ${files.length} exportable project file(s)${mode === "demo" ? " (Demo Mode)" : ""}.`,
      site,
      fileCount: files.length,
    });
  } catch (err) {
    return apiErrorResponse(err, "Developer Agent failed unexpectedly.");
  }
}
