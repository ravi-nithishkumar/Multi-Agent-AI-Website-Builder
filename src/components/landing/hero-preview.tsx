"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Monitor, Smartphone } from "lucide-react";
import { SAMPLE_BRIEFS } from "@/lib/presets";
import {
  generateDemoDesign,
  generateDemoPlan,
  generateDemoSite,
} from "@/lib/demo/generator";
import { SiteRenderer } from "@/components/site-renderer/site-renderer";
import { cn } from "@/lib/utils";

const SHOWCASE_INDICES = [0, 1, 2, 3];

export function HeroPreview() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activePageSlug, setActivePageSlug] = useState("home");
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");

  const site = useMemo(() => {
    const brief = SAMPLE_BRIEFS[selectedIdx].brief;
    const plan = generateDemoPlan(brief);
    const design = generateDemoDesign(brief, plan);
    return generateDemoSite(brief, plan, design);
  }, [selectedIdx]);

  const handleSelectPreset = (idx: number) => {
    setSelectedIdx(idx);
    setActivePageSlug("home");
  };

  const openWorkspaceHref =
    selectedIdx === 1 ? "/workspace/sample-hearth-bakery" : "/workspace/sample-northbeam";

  return (
    <div className="rounded-2xl border border-zinc-200/90 bg-white shadow-2xl shadow-zinc-950/6 overflow-hidden">
      {/* Top interactive showcase bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50/90 px-4 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 mr-2" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-300" />
          </div>
          <div className="flex flex-wrap items-center gap-1">
            {SHOWCASE_INDICES.map((idx) => {
              const item = SAMPLE_BRIEFS[idx];
              const active = selectedIdx === idx;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleSelectPreset(idx)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer",
                    active
                      ? "bg-white text-zinc-950 shadow-2xs ring-1 ring-zinc-200"
                      : "text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900"
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center rounded-md border border-zinc-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewport("desktop")}
              aria-label="Desktop preview"
              className={cn(
                "rounded p-1 cursor-pointer transition-colors",
                viewport === "desktop" ? "bg-zinc-950 text-white" : "text-zinc-500 hover:text-zinc-900"
              )}
            >
              <Monitor className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewport("mobile")}
              aria-label="Mobile preview"
              className={cn(
                "rounded p-1 cursor-pointer transition-colors",
                viewport === "mobile" ? "bg-zinc-950 text-white" : "text-zinc-500 hover:text-zinc-900"
              )}
            >
              <Smartphone className="h-3.5 w-3.5" />
            </button>
          </div>
          <Link
            href={openWorkspaceHref}
            className="hidden sm:inline-flex items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            Open workspace
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Live Preview Window */}
      <div className="bg-subtle-grid p-3 sm:p-5">
        <div
          className={cn(
            "mx-auto h-[420px] sm:h-[470px] overflow-y-auto sf-scroll rounded-xl border border-zinc-200 bg-white shadow-sm transition-all duration-300",
            viewport === "mobile" ? "max-w-[375px]" : "w-full"
          )}
        >
          <SiteRenderer
            site={site}
            activePageSlug={activePageSlug}
            onNavigatePage={setActivePageSlug}
            viewport={viewport}
          />
        </div>
      </div>

      {/* Footer note */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 bg-white px-4 py-2 text-[11px] text-zinc-500">
        <span>
          Interactive sample rendered safely from SiteForge AI&apos;s constrained schema · Click nav links inside the preview
        </span>
        <div className="flex items-center gap-2">
          <Link
            href={openWorkspaceHref}
            className="sm:hidden inline-flex items-center gap-1 font-medium text-indigo-600 hover:underline"
          >
            Open workspace
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
          <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
            Demo Sample Content
          </span>
        </div>
      </div>
    </div>
  );
}
