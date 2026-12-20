"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Loader2,
  AlertCircle,
  Clock,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Layers,
  Palette,
  Code2,
  ShieldCheck,
} from "lucide-react";
import type {
  AgentId,
  AgentStepState,
  DesignSystem,
  PlannerOutput,
  ReviewReport,
  SiteDocument,
} from "@/lib/schema";
import { cn, formatDuration } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const AGENT_ICONS: Record<AgentId, typeof Layers> = {
  planner: Layers,
  design: Palette,
  developer: Code2,
  reviewer: ShieldCheck,
};

const ORDER: AgentId[] = ["planner", "design", "developer", "reviewer"];

export function AgentPipeline({
  agents,
  plan,
  design,
  site,
  review,
  isRunning,
  onRetryStep,
  onRunAll,
  onSwitchToDemo,
}: {
  agents: Record<AgentId, AgentStepState>;
  plan?: PlannerOutput;
  design?: DesignSystem;
  site?: SiteDocument;
  review?: ReviewReport;
  isRunning: boolean;
  onRetryStep: (step: AgentId) => void;
  onRunAll: () => void;
  onSwitchToDemo?: () => void;
}) {
  const [expanded, setExpanded] = useState<AgentId | null>(null);

  const getStructuredPreview = (id: AgentId): unknown => {
    if (id === "planner") return plan || null;
    if (id === "design") return design || null;
    if (id === "developer")
      return site
        ? {
            siteName: site.siteName,
            tagline: site.tagline,
            pages: site.pages.map((p) => ({
              title: p.title,
              slug: p.slug,
              sections: p.sections.map((s) => s.type),
            })),
          }
        : null;
    if (id === "reviewer") return review || null;
    return null;
  };

  const completedCount = ORDER.filter((id) => agents[id].status === "completed").length;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-zinc-950">
            Multi-Agent Build Pipeline
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            {completedCount === 4
              ? "All four agents completed with validated structured outputs."
              : isRunning
                ? "Coordinating agents sequentially and validating every output schema…"
                : "Inspect each agent's output below, or retry any step individually."}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onRunAll} loading={isRunning}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Re-run full pipeline</span>
        </Button>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-500"
          style={{ width: `${(completedCount / 4) * 100}%` }}
        />
      </div>

      <div className="space-y-3">
        {ORDER.map((id, idx) => {
          const step = agents[id];
          const Icon = AGENT_ICONS[id];
          const payload = getStructuredPreview(id);
          const isOpen = expanded === id;

          return (
            <div
              key={id}
              className={cn(
                "rounded-2xl border bg-white transition-all",
                step.status === "running"
                  ? "border-indigo-300 shadow-sm shadow-indigo-500/10"
                  : step.status === "failed"
                    ? "border-red-300"
                    : "border-zinc-200"
              )}
            >
              <div className="flex flex-wrap items-center gap-4 p-4 sm:p-5">
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                      step.status === "completed"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : step.status === "running"
                          ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                          : step.status === "failed"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-zinc-200 bg-zinc-50 text-zinc-500"
                    )}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-zinc-400">0{idx + 1}</span>
                      <h3 className="text-sm font-semibold text-zinc-950">{step.name}</h3>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                          step.status === "completed" && "bg-emerald-50 text-emerald-700",
                          step.status === "running" && "bg-indigo-50 text-indigo-700",
                          step.status === "failed" && "bg-red-50 text-red-700",
                          step.status === "idle" && "bg-zinc-100 text-zinc-500"
                        )}
                      >
                        {step.status === "completed" && (
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        )}
                        {step.status === "running" && (
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                        )}
                        {step.status === "failed" && (
                          <AlertCircle className="h-3 w-3" aria-hidden="true" />
                        )}
                        {step.status === "idle" && <Clock className="h-3 w-3" aria-hidden="true" />}
                        {step.status}
                      </span>
                      {step.mode === "demo" && step.status === "completed" && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800 border border-amber-200/80">
                          Demo Mode
                        </span>
                      )}
                      {step.durationMs && (
                        <span className="text-[11px] font-mono text-zinc-400">
                          {formatDuration(step.durationMs)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-zinc-600">{step.summary}</p>
                    {step.error && (
                      <div className="mt-2 space-y-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-900">
                        <p className="leading-relaxed">{step.error}</p>
                        <div className="flex flex-wrap items-center gap-2">
                          {/insufficient_quota|credits exhausted|billing credits/i.test(step.error) && (
                            <a
                              href="https://platform.openai.com/settings/organization/billing/overview"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center rounded-md border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-900 hover:bg-red-100/60"
                            >
                              Open OpenAI Billing Settings
                            </a>
                          )}
                          <button
                            type="button"
                            disabled={isRunning}
                            onClick={() => onRetryStep(id)}
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-900 hover:bg-zinc-100 disabled:opacity-50 cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" aria-hidden="true" />
                            Retry Live AI
                          </button>
                          {onSwitchToDemo && (
                            <button
                              type="button"
                              onClick={onSwitchToDemo}
                              className="inline-flex items-center rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 cursor-pointer"
                            >
                              Switch to Free Demo Mode (labeled)
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {(step.status === "failed" || (step.status === "completed" && !isRunning)) && (
                    <Button
                      variant={step.status === "failed" ? "danger" : "outline"}
                      size="sm"
                      disabled={isRunning}
                      onClick={() => onRetryStep(id)}
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>{step.status === "failed" ? "Retry" : "Re-run"}</span>
                    </Button>
                  )}
                  {payload !== null && (
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : id)}
                      aria-expanded={isOpen}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                    >
                      <span>Output</span>
                      {isOpen ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {isOpen && payload !== null && (
                <div className="border-t border-zinc-100 bg-zinc-950/95 p-4 rounded-b-2xl overflow-x-auto sf-scroll">
                  <pre className="text-[11px] leading-relaxed text-zinc-200 font-mono">
                    {JSON.stringify(payload, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
