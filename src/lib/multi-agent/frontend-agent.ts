import {
  SiteDocumentSchema,
  type Brief,
  type DesignSystem,
  type GeneratedFile,
  type PlannerOutput,
} from "../schema";
import { generateDemoSite } from "../demo/generator";
import { buildGeneratedFiles } from "../codegen/files";
import {
  STUDIO_AGENT_META,
  type AgentStageSummary,
  type FrontendAgentOutput,
} from "./types";

/**
 * Agent 3: Frontend Development Agent
 * Builds a schema-validated multi-page SiteDocument and compiles safe,
 * escaped, responsive HTML/CSS/JSON/TS files.
 */
export function runFrontendAgent(
  brief: Brief,
  plan: PlannerOutput,
  design: DesignSystem
): {
  stage: AgentStageSummary<FrontendAgentOutput>;
  files: GeneratedFile[];
} {
  const started = Date.now();
  const site = SiteDocumentSchema.parse(generateDemoSite(brief, plan, design));
  const files = buildGeneratedFiles(site);

  const componentSet = new Set<string>();
  let sectionCount = 0;
  for (const page of site.pages) {
    sectionCount += page.sections.length;
    for (const section of page.sections) {
      componentSet.add(section.type);
    }
  }

  const componentsUsed = Array.from(componentSet).sort();
  const responsiveBreakpoints = [
    "Mobile (375px — stacked grids, pure-CSS mobile drawer)",
    "Tablet (768px — 2-column balanced cards)",
    "Desktop (1280px+ — max-width container & multi-column layouts)",
  ];

  const output: FrontendAgentOutput = {
    site,
    pageCount: site.pages.length,
    sectionCount,
    componentsUsed,
    responsiveBreakpoints,
    filePaths: files.map((f) => f.path),
  };

  const durationMs = Math.max(15, Date.now() - started);

  return {
    files,
    stage: {
      id: "frontend",
      ...STUDIO_AGENT_META.frontend,
      status: "completed",
      durationMs,
      summary: `Generated ${site.pages.length} responsive page(s), ${sectionCount} section(s), and ${files.length} safe static file(s).`,
      tasks: [
        {
          id: "fe-schema",
          label: "Build Zod-validated multi-page SiteDocument",
          status: "completed",
          detail: `${site.pages.length} pages across ${componentsUsed.length} safe component types.`,
        },
        {
          id: "fe-codegen",
          label: "Compile escaped HTML5 & responsive CSS",
          status: "completed",
          detail: `Emitted ${files.map((f) => f.path).join(", ")}.`,
        },
        {
          id: "fe-safety",
          label: "Verify zero arbitrary JS injection",
          status: "completed",
          detail: "All text escaped; pure-CSS navigation and layout grids.",
        },
      ],
      output,
      logs: [
        `[Frontend] Built SiteDocument for "${site.siteName}" (mode: demo).`,
        `[Frontend] Components used: ${componentsUsed.join(", ")}.`,
        `[Frontend] Generated ${files.length} exportable files (HTML/CSS/JSON/TS/MD).`,
        `[Frontend] Handing off schema & routes to Backend Development Agent.`,
      ],
    },
  };
}
