"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Cpu,
  Loader2,
  Palette,
  Layout,
  Server,
  ShieldCheck,
  Sparkles,
  Wrench,
  Clock,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  STUDIO_AGENT_META,
  type AgentStageSummary,
  type StudioAgentId,
  type StudioTaskStatus,
} from "@/lib/multi-agent/types";

const AGENT_ORDER: StudioAgentId[] = [
  "orchestrator",
  "design",
  "frontend",
  "backend",
  "testing",
];

const AGENT_ICONS: Record<StudioAgentId, typeof Cpu> = {
  orchestrator: Cpu,
  design: Palette,
  frontend: Layout,
  backend: Server,
  testing: ShieldCheck,
};

const AGENT_COLORS: Record<StudioAgentId, string> = {
  orchestrator: "text-indigo-600 bg-indigo-50 border-indigo-200",
  design: "text-sky-600 bg-sky-50 border-sky-200",
  frontend: "text-emerald-600 bg-emerald-50 border-emerald-200",
  backend: "text-violet-600 bg-violet-50 border-violet-200",
  testing: "text-amber-600 bg-amber-50 border-amber-200",
};

function StatusBadge({ status }: { status: StudioTaskStatus }) {
  if (status === "running") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 border border-indigo-200">
        <Loader2 className="h-2.5 w-2.5 animate-spin" aria-hidden="true" />
        Running
      </span>
    );
  }
  if (status === "fixed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200">
        <Wrench className="h-2.5 w-2.5" aria-hidden="true" />
        Auto-fixed
      </span>
    );
  }
  if (status === "completed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
        <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
        Passed
      </span>
    );
  }
  if (status === "error") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700 border border-red-200">
        <AlertCircle className="h-2.5 w-2.5" aria-hidden="true" />
        Error
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-500">
      <Clock className="h-2.5 w-2.5" aria-hidden="true" />
      Queued
    </span>
  );
}

export function AgentTaskBoard({
  stages,
  activeAgentId,
  isRunning,
}: {
  stages: Partial<Record<StudioAgentId, AgentStageSummary<unknown>>>;
  activeAgentId: StudioAgentId | null;
  isRunning: boolean;
}) {
  const [expanded, setExpanded] = useState<StudioAgentId | null>("orchestrator");

  const completedCount = AGENT_ORDER.filter((id) => {
    const s = stages[id]?.status;
    return s === "completed" || s === "fixed";
  }).length;
  const progressPct = isRunning
    ? Math.max(
        Math.round((completedCount / AGENT_ORDER.length) * 100),
        activeAgentId ? Math.round(((STUDIO_AGENT_META[activeAgentId].order - 0.5) / AGENT_ORDER.length) * 100) : 10
      )
    : Math.round((completedCount / AGENT_ORDER.length) * 100);

  return (
    <section
      aria-label="Multi-Agent Task Progress Dashboard"
      className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-indigo-600" aria-hidden="true" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-800">
            5-Agent Task Pipeline
          </h2>
        </div>
        <span className="font-mono text-[11px] font-semibold text-zinc-600">
          {completedCount}/5 ({progressPct}%)
        </span>
      </div>

      {/* Progress Bar */}
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100"
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={cn(
            "h-full rounded-full transition-all duration-300",
            isRunning ? "bg-indigo-600" : completedCount === 5 ? "bg-emerald-500" : "bg-zinc-400"
          )}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Agent Cards */}
      <ul className="space-y-2">
        {AGENT_ORDER.map((id) => {
          const meta = STUDIO_AGENT_META[id];
          const stage = stages[id];
          const Icon = AGENT_ICONS[id];
          const isCurrent = isRunning && activeAgentId === id;
          const status: StudioTaskStatus = isCurrent
            ? "running"
            : stage?.status || "idle";
          const isOpen = expanded === id;

          return (
            <li
              key={id}
              className={cn(
                "rounded-xl border transition-colors",
                isCurrent
                  ? "border-indigo-300 bg-indigo-50/30"
                  : stage
                    ? "border-zinc-200 bg-zinc-50/40"
                    : "border-zinc-100 bg-white"
              )}
            >
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : id)}
                className="flex w-full items-start gap-2.5 p-2.5 text-left cursor-pointer"
                aria-expanded={isOpen}
              >
                <span
                  className={cn(
                    "mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border",
                    AGENT_COLORS[id]
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-zinc-900">
                      {meta.order}. {meta.name.replace(" Agent", "")}
                    </span>
                    <StatusBadge status={status} />
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-zinc-500">
                    {isCurrent
                      ? "Executing stage in Free Demo Mode…"
                      : stage?.summary || meta.role}
                  </p>
                </div>
                <span className="mt-1 shrink-0 text-zinc-400">
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5" />
                  )}
                </span>
              </button>

              {isOpen && stage && (
                <div className="border-t border-zinc-200/70 px-3 py-2.5 space-y-1.5">
                  {stage.tasks.map((task) => (
                    <div key={task.id} className="flex items-start gap-2 text-[11px]">
                      <CheckCircle2
                        className={cn(
                          "mt-0.5 h-3 w-3 shrink-0",
                          task.status === "fixed" ? "text-amber-600" : "text-emerald-600"
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <div className="font-medium text-zinc-800">{task.label}</div>
                        <div className="text-[10.5px] text-zinc-500">{task.detail}</div>
                      </div>
                    </div>
                  ))}
                  <div className="pt-1 font-mono text-[10px] text-zinc-400">
                    Duration: {stage.durationMs}ms · Free Demo Mode
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
