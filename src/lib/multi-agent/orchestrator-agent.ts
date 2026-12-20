import { PlannerOutputSchema, type Brief } from "../schema";
import { generateDemoPlan } from "../demo/generator";
import {
  STUDIO_AGENT_META,
  type AgentStageSummary,
  type OrchestratorOutput,
} from "./types";

/**
 * Agent 1: AI Orchestrator Agent
 * Breaks a plain-language prompt into a validated sitemap and clear task assignments
 * for Design, Frontend, Backend, and Testing agents in free Demo Mode.
 */
export function runOrchestratorAgent(
  brief: Brief
): AgentStageSummary<OrchestratorOutput> {
  const started = Date.now();
  const sitePlan = PlannerOutputSchema.parse(generateDemoPlan(brief));
  const totalSections = sitePlan.pages.reduce((sum, p) => sum + p.sections.length, 0);

  const complexity: OrchestratorOutput["complexity"] =
    sitePlan.pages.length >= 5
      ? "Multi-page Pro"
      : sitePlan.pages.length >= 4
        ? "Standard"
        : "Starter";

  const delegatedObjectives: OrchestratorOutput["delegatedObjectives"] = {
    design: `Craft a ${brief.visualStyle || "modern-tech"} design system for ${sitePlan.brandName} with readable WCAG AA contrast and cohesive typography.`,
    frontend: `Generate ${sitePlan.pages.length} responsive page(s) and ${totalSections} structured section(s) matching ${sitePlan.industry}.`,
    backend: `Design domain-specific API endpoints, relational data models, input validation, and secret-free .env.example for ${sitePlan.brandName}.`,
    testing: `Audit internal links, color contrast, mobile viewport ergonomics, and safe escaping; apply deterministic auto-fixes where possible.`,
  };

  const assumptions = [
    "Executed in Free Demo Mode (zero paid API calls or external credentials used).",
    "Sample metrics, testimonials, pricing, and contact details are clearly labeled as illustrative.",
    "Exported frontend uses safe, escaped HTML/CSS with no arbitrary browser JavaScript.",
  ];

  const output: OrchestratorOutput = {
    projectName: sitePlan.brandName,
    detectedCategory: sitePlan.industry,
    complexity,
    executionOrder: ["orchestrator", "design", "frontend", "backend", "testing"],
    delegatedObjectives,
    assumptions,
    sitePlan,
  };

  const durationMs = Math.max(12, Date.now() - started);

  return {
    id: "orchestrator",
    ...STUDIO_AGENT_META.orchestrator,
    status: "completed",
    durationMs,
    summary: `Orchestrated ${complexity} build for ${sitePlan.brandName} (${sitePlan.pages.length} pages, ${totalSections} sections, ${sitePlan.industry}).`,
    tasks: [
      {
        id: "orch-parse",
        label: "Parse business prompt & detect domain",
        status: "completed",
        detail: `Detected "${sitePlan.industry}" for ${sitePlan.brandName}.`,
      },
      {
        id: "orch-sitemap",
        label: "Draft multi-page information architecture",
        status: "completed",
        detail: `Pages: ${sitePlan.pages.map((p) => p.title).join(", ")}.`,
      },
      {
        id: "orch-delegate",
        label: "Assign contracts to 4 specialist agents",
        status: "completed",
        detail: "Queued Design → Frontend → Backend → Testing pipeline.",
      },
    ],
    output,
    logs: [
      `[Orchestrator] Mode locked to FREE DEMO (no paid API calls).`,
      `[Orchestrator] Classified brief as "${sitePlan.industry}" (${complexity}).`,
      `[Orchestrator] Planned ${sitePlan.pages.length} pages / ${totalSections} sections.`,
      `[Orchestrator] Handing off plan to UI/UX Design Agent.`,
    ],
  };
}
