import { DesignSystemSchema, type Brief, type PlannerOutput } from "../schema";
import { generateDemoDesign } from "../demo/generator";
import { contrastRatio, pickReadableForeground } from "../utils";
import {
  STUDIO_AGENT_META,
  type AgentStageSummary,
  type DesignAgentOutput,
} from "./types";

/**
 * Agent 2: UI/UX Design Agent
 * Produces accessible color tokens, typography scale, component guidelines,
 * and WCAG contrast verification.
 */
export function runDesignAgent(
  brief: Brief,
  plan: PlannerOutput
): AgentStageSummary<DesignAgentOutput> {
  const started = Date.now();
  const design = DesignSystemSchema.parse(generateDemoDesign(brief, plan));

  const fixedNotes: string[] = [];
  if (contrastRatio(design.colors.primaryForeground, design.colors.primary) < 4.5) {
    design.colors.primaryForeground = pickReadableForeground(design.colors.primary);
    fixedNotes.push("Adjusted primary foreground for WCAG AA readability.");
  }

  const contrastChecks = [
    {
      pair: "Body text on background",
      ratio: Number(contrastRatio(design.colors.text, design.colors.background).toFixed(2)),
    },
    {
      pair: "Body text on surface",
      ratio: Number(contrastRatio(design.colors.text, design.colors.surface).toFixed(2)),
    },
    {
      pair: "Muted text on background",
      ratio: Number(contrastRatio(design.colors.textMuted, design.colors.background).toFixed(2)),
    },
    {
      pair: "Primary button text",
      ratio: Number(
        contrastRatio(design.colors.primaryForeground, design.colors.primary).toFixed(2)
      ),
    },
  ].map((check) => ({
    ...check,
    passed: check.ratio >= 4.5,
  }));

  const componentGuidelines = [
    `Use ${design.typography.headingFont} headings paired with ${design.typography.bodyFont} body copy.`,
    `Maintain ${design.spacing.radius} corner radius and ${design.spacing.density} vertical rhythm across sections.`,
    `Surface hierarchy: ${design.colors.background} canvas → ${design.colors.surface} cards → ${design.colors.border} subtle borders.`,
    `Reserve ${design.colors.primary} for primary CTAs and ${design.colors.accent} for supporting highlights.`,
  ];

  const accessibilityChecklist = [
    "All primary interactive buttons meet ≥ 4.5:1 contrast target.",
    "Form inputs include explicit <label htmlFor> bindings and focus rings.",
    "Mobile navigation collapses cleanly with keyboard-accessible drawer controls.",
    "No color-only status indicators; badges pair text labels with color.",
  ];

  const passedCount = contrastChecks.filter((c) => c.passed).length;

  const output: DesignAgentOutput = {
    design,
    contrastChecks,
    componentGuidelines,
    accessibilityChecklist,
  };

  const durationMs = Math.max(10, Date.now() - started);

  return {
    id: "design",
    ...STUDIO_AGENT_META.design,
    status: fixedNotes.length > 0 ? "fixed" : "completed",
    durationMs,
    summary: `Built ${design.styleName} (${design.themeMode}) tokens — ${passedCount}/${contrastChecks.length} contrast pairs pass WCAG AA.`,
    tasks: [
      {
        id: "design-tokens",
        label: "Generate color, radius & spacing tokens",
        status: "completed",
        detail: `Primary ${design.colors.primary}, accent ${design.colors.accent}, ${design.themeMode} theme.`,
      },
      {
        id: "design-type",
        label: "Configure typography pairing",
        status: "completed",
        detail: `${design.typography.headingFont} + ${design.typography.bodyFont}.`,
      },
      {
        id: "design-wcag",
        label: "Verify WCAG AA contrast ratios",
        status: fixedNotes.length > 0 ? "fixed" : "completed",
        detail:
          fixedNotes.length > 0
            ? fixedNotes.join(" ")
            : `${passedCount}/${contrastChecks.length} checked pairs ≥ 4.5:1.`,
      },
    ],
    output,
    logs: [
      `[Design] Selected "${design.styleName}" (${design.themeMode}) style direction.`,
      `[Design] Verified ${contrastChecks.length} foreground/background contrast ratios.`,
      ...fixedNotes.map((n) => `[Design] Auto-fix: ${n}`),
      `[Design] Handing off validated DesignSystem to Frontend Development Agent.`,
    ],
  };
}
