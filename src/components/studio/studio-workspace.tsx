"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileCode2,
  GitBranch,
  Layers,
  Loader2,
  Menu,
  Monitor,
  Play,
  RotateCcw,
  Save,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Undo2,
  Wand2,
  Wrench,
  X,
  AlertTriangle,
  Check,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { SiteRenderer } from "@/components/site-renderer/site-renderer";
import { AgentTaskBoard } from "@/components/studio/agent-task-board";
import { GitHubPrepPanel } from "@/components/studio/github-prep-panel";
import { SAMPLE_BRIEFS, VISUAL_STYLES, WEBSITE_TYPES } from "@/lib/presets";
import type { Brief, ProjectRecord, VisualStyle, WebsiteType } from "@/lib/schema";
import type {
  AgentStageSummary,
  MultiAgentRunResult,
  StudioAgentId,
} from "@/lib/multi-agent/types";
import { upsertProject } from "@/lib/storage";
import { cn, createId, slugify } from "@/lib/utils";

type StudioTab = "preview" | "logs" | "code" | "qa" | "github";
type ViewportSize = "desktop" | "tablet" | "mobile";

const AGENT_SEQUENCE: StudioAgentId[] = [
  "orchestrator",
  "design",
  "frontend",
  "backend",
  "testing",
];

const QUICK_PROMPTS = [
  { label: "Artisan Bakery", brief: SAMPLE_BRIEFS[1].brief },
  { label: "B2B SaaS", brief: SAMPLE_BRIEFS[0].brief },
  { label: "Design Studio", brief: SAMPLE_BRIEFS[2].brief },
  {
    label: "Wellness Clinic",
    brief: {
      businessName: "Calmleaf Wellness",
      businessDescription:
        "A serene holistic wellness studio and physiotherapy clinic offering restorative massage, guided breathwork, personalized mobility plans, and weekend mindfulness workshops.",
      websiteType: "wellness" as WebsiteType,
      visualStyle: "editorial-minimal" as VisualStyle,
      primaryColor: "#166534",
      accentColor: "#b45309",
      requiredPages: ["home", "about", "services", "faq", "contact"] as Brief["requiredPages"],
      targetAudience: "Busy professionals seeking stress relief and long-term physical recovery",
    },
  },
];

export function StudioWorkspace() {
  // Brief / Prompt form state
  const [businessName, setBusinessName] = useState(SAMPLE_BRIEFS[1].brief.businessName);
  const [promptText, setPromptText] = useState(SAMPLE_BRIEFS[1].brief.businessDescription);
  const [websiteType, setWebsiteType] = useState<WebsiteType>("other");
  const [visualStyle, setVisualStyle] = useState<VisualStyle>("warm-artisan");
  const [includeBackend, setIncludeBackend] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);

  // Run & progress state
  const [isRunning, setIsRunning] = useState(false);
  const [activeAgentId, setActiveAgentId] = useState<StudioAgentId | null>(null);
  const [visibleStages, setVisibleStages] = useState<
    Partial<Record<StudioAgentId, AgentStageSummary<unknown>>>
  >({});
  const [runResult, setRunResult] = useState<MultiAgentRunResult | null>(null);

  // Workspace controls
  const [activeTab, setActiveTab] = useState<StudioTab>("preview");
  const [viewport, setViewport] = useState<ViewportSize>("desktop");
  const [activePageSlug, setActivePageSlug] = useState("home");
  const [selectedFilePath, setSelectedFilePath] = useState("index.html");
  const [copiedFile, setCopiedFile] = useState(false);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);

  // Edit & Undo state
  const [editPrompt, setEditPrompt] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editUndoStack, setEditUndoStack] = useState<MultiAgentRunResult["site"][]>([]);

  // Export state
  const [isExporting, setIsExporting] = useState(false);
  const { notify } = useToast();

  const pushToast = (
    title: string,
    description?: string,
    kind: "success" | "error" | "info" = "info"
  ) => {
    notify({ title, description, kind });
  };

  // Run an initial free Demo Mode build automatically on mount so the SaaS dashboard
  // opens with a rich, inspectable preview right away (zero paid API calls!).
  useEffect(() => {
    void executeBuild({
      businessName: SAMPLE_BRIEFS[1].brief.businessName,
      businessDescription: SAMPLE_BRIEFS[1].brief.businessDescription,
      websiteType: "other",
      visualStyle: "warm-artisan",
      requiredPages: ["home", "about", "products", "contact"],
      targetAudience: SAMPLE_BRIEFS[1].brief.targetAudience,
    }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const executeBuild = async (briefInput: Brief, silent = false) => {
    setFormError(null);
    if (briefInput.businessDescription.trim().length < 12) {
      setFormError("Please describe your business in at least 12 characters.");
      return;
    }

    setIsRunning(true);
    setVisibleStages({});
    setActiveAgentId("orchestrator");
    setEditUndoStack([]);

    try {
      const response = await fetch("/api/multi-agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brief: briefInput,
          repoName: slugify(briefInput.businessName || "siteforge-demo-site"),
          includeBackend,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Multi-agent build failed.");
      }

      const result = data as MultiAgentRunResult;

      // Animate progressive reveal of the 5 real agent stage outputs
      const delayMs = silent ? 40 : 180;
      for (const id of AGENT_SEQUENCE) {
        setActiveAgentId(id);
        await new Promise((r) => setTimeout(r, delayMs));
        setVisibleStages((prev) => ({
          ...prev,
          [id]: result.stages[id],
        }));
      }

      setActiveAgentId(null);
      setRunResult(result);
      setActivePageSlug(result.site.pages[0]?.slug || "home");
      setSelectedFilePath(result.allExportFiles[0]?.path || "index.html");
      setMobileRailOpen(false);

      if (!silent) {
        pushToast(
          "5-Agent build complete (Free Demo Mode)",
          `Built ${result.site.pages.length} pages + ${result.backendFiles.length} backend file(s). Quality score ${result.review.overallScore}/100.`,
          "success"
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not run multi-agent build.";
      setFormError(msg);
      pushToast("Build failed", msg, "error");
      setActiveAgentId(null);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitBuild = (e: FormEvent) => {
    e.preventDefault();
    void executeBuild({
      businessName: businessName.trim(),
      businessDescription: promptText.trim(),
      websiteType,
      visualStyle,
      requiredPages: [],
      targetAudience: "",
    });
  };

  const handleQuickPrompt = (brief: Brief) => {
    setBusinessName(brief.businessName || "");
    setPromptText(brief.businessDescription);
    setWebsiteType(brief.websiteType || "other");
    setVisualStyle(brief.visualStyle || "modern-tech");
    void executeBuild({ ...brief });
  };

  const handleDemoEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!runResult || !editPrompt.trim() || isEditing) return;

    setIsEditing(true);
    try {
      const res = await fetch("/api/multi-agent/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instruction: editPrompt.trim(),
          site: runResult.site,
          activePageSlug,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Could not apply edit.");

      setEditUndoStack((prev) => [...prev, runResult.site]);
      setRunResult((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          site: data.site,
          review: data.review,
          frontendFiles: data.frontendFiles,
          allExportFiles: [
            ...data.frontendFiles,
            ...prev.backendFiles,
            ...prev.githubPrep.files,
          ],
          stages: {
            ...prev.stages,
            testing: data.testing,
          },
        };
      });
      setVisibleStages((prev) => ({
        ...prev,
        testing: data.testing,
      }));
      setEditPrompt("");
      pushToast(
        data.applied ? "Edit applied (Free Demo Mode)" : "No matching demo rule",
        data.summary,
        data.applied ? "success" : "info"
      );
    } catch (err) {
      pushToast(
        "Edit failed",
        err instanceof Error ? err.message : "Could not apply edit.",
        "error"
      );
    } finally {
      setIsEditing(false);
    }
  };

  const handleUndoEdit = () => {
    if (!runResult || editUndoStack.length === 0) return;
    const previous = editUndoStack[editUndoStack.length - 1];
    setEditUndoStack((prev) => prev.slice(0, -1));
    setRunResult((prev) => (prev ? { ...prev, site: previous } : prev));
    pushToast("Reverted last edit", "Restored the previous preview state.", "info");
  };

  const handleExportZip = async () => {
    if (!runResult || isExporting) return;
    setIsExporting(true);
    try {
      const extraFiles = [
        ...runResult.backendFiles.map((f) => ({ path: f.path, content: f.content })),
        ...runResult.githubPrep.files.map((f) => ({ path: f.path, content: f.content })),
      ];
      const res = await fetch("/api/multi-agent/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: runResult.site,
          extraFiles,
        }),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody?.error || "ZIP export failed.");
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slugify(runResult.site.siteName) || "siteforge-project"}-multi-agent.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      pushToast(
        "Full-stack ZIP exported",
        `Downloaded ${runResult.allExportFiles.length} frontend, backend & GitHub prep files.`,
        "success"
      );
    } catch (err) {
      pushToast(
        "Export failed",
        err instanceof Error ? err.message : "Could not generate ZIP archive.",
        "error"
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveToProjects = () => {
    if (!runResult) return;
    const now = new Date().toISOString();
    const record: ProjectRecord = {
      id: createId("studio"),
      createdAt: now,
      updatedAt: now,
      mode: "demo",
      requestedMode: "demo",
      brief: runResult.brief,
      plan: runResult.stages.orchestrator.output.sitePlan,
      design: runResult.stages.design.output.design,
      site: runResult.site,
      review: runResult.review,
      editHistory: [],
      agents: {
        planner: {
          id: "planner",
          name: "Planner Agent",
          role: runResult.stages.orchestrator.role,
          status: "completed",
          summary: runResult.stages.orchestrator.summary,
          durationMs: runResult.stages.orchestrator.durationMs,
          mode: "demo",
          completedAt: now,
        },
        design: {
          id: "design",
          name: "Design Agent",
          role: runResult.stages.design.role,
          status: "completed",
          summary: runResult.stages.design.summary,
          durationMs: runResult.stages.design.durationMs,
          mode: "demo",
          completedAt: now,
        },
        developer: {
          id: "developer",
          name: "Developer Agent",
          role: runResult.stages.frontend.role,
          status: "completed",
          summary: runResult.stages.frontend.summary,
          durationMs: runResult.stages.frontend.durationMs,
          mode: "demo",
          completedAt: now,
        },
        reviewer: {
          id: "reviewer",
          name: "Reviewer Agent",
          role: runResult.stages.testing.role,
          status: "completed",
          summary: runResult.stages.testing.summary,
          durationMs: runResult.stages.testing.durationMs,
          mode: "demo",
          completedAt: now,
        },
      },
    };
    upsertProject(record);
    pushToast("Saved to Projects", "Available now in your Projects dashboard.", "success");
  };

  const activeFile = useMemo(() => {
    if (!runResult) return null;
    return (
      runResult.allExportFiles.find((f) => f.path === selectedFilePath) ||
      runResult.allExportFiles[0] ||
      null
    );
  }, [runResult, selectedFilePath]);

  const handleCopyFile = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedFile(true);
      setTimeout(() => setCopiedFile(false), 1800);
    } catch {
      // ignore
    }
  };

  const viewportClass =
    viewport === "mobile"
      ? "max-w-[375px] mx-auto border-x border-zinc-300 shadow-lg rounded-2xl overflow-hidden"
      : viewport === "tablet"
        ? "max-w-[768px] mx-auto border-x border-zinc-300 shadow-md rounded-xl overflow-hidden"
        : "w-full";

  const sidebarContent = (
    <div className="space-y-4">
      {/* Prompt Input Card */}
      <form
        onSubmit={handleSubmitBuild}
        className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-800">
            Prompt &amp; Build Settings
          </h2>
          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
            Free Demo
          </span>
        </div>

        {/* Quick presets */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleQuickPrompt(preset.brief)}
              className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[10.5px] font-medium text-zinc-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="studio-biz-name" className="mb-1 block text-[11px] font-medium text-zinc-700">
            Business / Project Name
          </label>
          <input
            id="studio-biz-name"
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g. Golden Crumb Bakery"
            className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="studio-prompt" className="mb-1 block text-[11px] font-medium text-zinc-700">
            Describe your website
          </label>
          <textarea
            id="studio-prompt"
            rows={4}
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Describe your business, products or services, pages needed, and audience…"
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs leading-relaxed text-zinc-900 focus:border-indigo-500 focus:outline-none resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="studio-type" className="mb-1 block text-[10.5px] font-medium text-zinc-600">
              Type
            </label>
            <select
              id="studio-type"
              value={websiteType}
              onChange={(e) => setWebsiteType(e.target.value as WebsiteType)}
              className="h-8 w-full rounded-lg border border-zinc-300 bg-white px-2 text-[11px] text-zinc-900"
            >
              {WEBSITE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="studio-style" className="mb-1 block text-[10.5px] font-medium text-zinc-600">
              Visual Style
            </label>
            <select
              id="studio-style"
              value={visualStyle}
              onChange={(e) => setVisualStyle(e.target.value as VisualStyle)}
              className="h-8 w-full rounded-lg border border-zinc-300 bg-white px-2 text-[11px] text-zinc-900"
            >
              {VISUAL_STYLES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-[11px] text-zinc-700 cursor-pointer">
          <input
            type="checkbox"
            checked={includeBackend}
            onChange={(e) => setIncludeBackend(e.target.checked)}
            className="rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
          />
          Include Backend API &amp; SQL scaffold files
        </label>

        {formError && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] text-red-700">
            {formError}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="sm"
          loading={isRunning}
          className="w-full"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isRunning ? "Running 5 Agents…" : "Generate in Free Demo Mode"}</span>
        </Button>
      </form>

      {/* 5-Agent Task Progress Board */}
      <AgentTaskBoard
        stages={visibleStages}
        activeAgentId={activeAgentId}
        isRunning={isRunning}
      />
    </div>
  );

  const tabs: { id: StudioTab; label: string; icon: typeof Eye; badge?: string }[] = [
    { id: "preview", label: "Live Preview", icon: Eye },
    { id: "logs", label: "Agent Pipeline", icon: Layers },
    {
      id: "code",
      label: "Code & Backend",
      icon: FileCode2,
      badge: runResult ? String(runResult.allExportFiles.length) : undefined,
    },
    {
      id: "qa",
      label: "QA & Fixes",
      icon: ShieldCheck,
      badge: runResult ? `${runResult.review.overallScore}` : undefined,
    },
    { id: "github", label: "GitHub Prep", icon: GitBranch },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f5f7]">
      {/* Top SaaS Studio Header */}
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
        <div className="flex h-15 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileRailOpen(true)}
              className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 cursor-pointer shrink-0"
              aria-label="Open prompt and agents sidebar"
            >
              <Menu className="h-4 w-4" />
            </button>
            <Link href="/" className="shrink-0">
              <BrandLogo size="sm" />
            </Link>
            <span className="hidden sm:inline-block h-4 w-px bg-zinc-200" />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 shrink-0">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              Phase 1 · Free Demo Mode (No API Credits)
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/workspace"
              className="hidden md:inline-flex h-8 items-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Projects
            </Link>
            <Link
              href="/bakery"
              className="hidden xl:inline-flex h-8 items-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              Bakery Showcase
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSaveToProjects}
              disabled={!runResult || isRunning}
              className="hidden sm:inline-flex"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleExportZip}
              loading={isExporting}
              disabled={!runResult || isRunning}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Export ZIP</span>
              <span className="sm:hidden">ZIP</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-[360px] shrink-0 border-r border-zinc-200 bg-[#f8f9fb] p-4 overflow-y-auto sf-scroll max-h-[calc(100vh-60px)] sticky top-[60px]">
          {sidebarContent}
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileRailOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Prompt and agents panel">
            <div
              className="fixed inset-0 bg-zinc-950/40 backdrop-blur-[1px]"
              onClick={() => setMobileRailOpen(false)}
            />
            <div className="relative z-10 flex h-full w-full max-w-sm flex-col bg-[#f8f9fb] shadow-2xl">
              <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3">
                <span className="text-sm font-semibold text-zinc-900">
                  Prompt &amp; 5-Agent Pipeline
                </span>
                <button
                  type="button"
                  onClick={() => setMobileRailOpen(false)}
                  aria-label="Close sidebar"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 sf-scroll">{sidebarContent}</div>
            </div>
          </div>
        )}

        {/* Right Workspace Content */}
        <main className="flex-1 min-w-0 flex flex-col">
          {/* Tabs & Preview Controls Bar */}
          <div className="border-b border-zinc-200 bg-white px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto sf-scroll" role="tablist" aria-label="Studio views">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer",
                      active
                        ? "bg-zinc-950 text-white"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.2 text-[10px] font-semibold",
                          active ? "bg-white/20 text-white" : "bg-zinc-200 text-zinc-700"
                        )}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {activeTab === "preview" && runResult && (
              <div className="flex items-center gap-2">
                <div className="flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5">
                  {(
                    [
                      { id: "desktop", icon: Monitor, label: "Desktop preview" },
                      { id: "tablet", icon: Tablet, label: "Tablet preview" },
                      { id: "mobile", icon: Smartphone, label: "Mobile preview" },
                    ] as const
                  ).map((vp) => {
                    const Icon = vp.icon;
                    return (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => setViewport(vp.id)}
                        aria-label={vp.label}
                        className={cn(
                          "inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer",
                          viewport === vp.id
                            ? "bg-white text-zinc-950 shadow-2xs"
                            : "text-zinc-500 hover:text-zinc-900"
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Active Tab Panel */}
          {!runResult ? (
            <div className="flex flex-1 items-center justify-center p-12 text-center">
              <div className="space-y-3">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600" />
                <p className="text-sm font-medium text-zinc-800">
                  Running 5-agent Demo Mode build…
                </p>
                <p className="text-xs text-zinc-500">Zero paid API calls used.</p>
              </div>
            </div>
          ) : activeTab === "preview" ? (
            <div className="flex flex-1 flex-col min-h-0">
              {/* Page Switcher Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-4 py-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-zinc-500 mr-1">Pages:</span>
                  {runResult.site.pages.map((p) => (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => setActivePageSlug(p.slug)}
                      className={cn(
                        "rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                        activePageSlug === p.slug
                          ? "bg-white text-indigo-700 ring-1 ring-zinc-200 shadow-2xs"
                          : "text-zinc-600 hover:bg-zinc-200/50"
                      )}
                    >
                      {p.title}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-zinc-500">
                  {runResult.site.siteName} · {runResult.stages.design.output.design.styleName}
                </span>
              </div>

              {/* Live Safe Preview Canvas */}
              <div className="flex-1 overflow-auto p-3 sm:p-5 bg-zinc-200/55">
                <div className={cn("bg-white transition-all duration-300", viewportClass)}>
                  <SiteRenderer
                    site={runResult.site}
                    activePageSlug={activePageSlug}
                    onNavigatePage={setActivePageSlug}
                    viewport={viewport}
                  />
                </div>
              </div>

              {/* Free Demo Edit Prompt Bar */}
              <form
                onSubmit={handleDemoEdit}
                className="border-t border-zinc-200 bg-white px-4 py-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <div className="relative flex-1">
                  <Wand2
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-600"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={editPrompt}
                    onChange={(e) => setEditPrompt(e.target.value)}
                    placeholder='Free Demo Edit: e.g. "Switch to dark mode", "Add an FAQ section", "Use emerald accents"'
                    className="h-10 w-full rounded-xl border border-zinc-300 bg-zinc-50 pl-9 pr-3 text-xs sm:text-sm text-zinc-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleUndoEdit}
                    disabled={editUndoStack.length === 0}
                    className="h-10"
                  >
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Undo</span>
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    loading={isEditing}
                    disabled={!editPrompt.trim()}
                    className="h-10 px-4"
                  >
                    Apply Edit
                  </Button>
                </div>
              </form>
            </div>
          ) : activeTab === "logs" ? (
            <div className="p-5 sm:p-6 space-y-5 bg-[#fafafa] flex-1">
              <div className="grid gap-3 sm:grid-cols-4">
                {[
                  { label: "Agents Executed", value: "5 / 5", note: "Free Demo Mode" },
                  { label: "Pages & Sections", value: `${runResult.stages.frontend.output.pageCount} / ${runResult.stages.frontend.output.sectionCount}`, note: runResult.stages.orchestrator.output.complexity },
                  { label: "Backend Routes", value: String(runResult.stages.backend.output.apiRoutes.length), note: runResult.stages.backend.output.domainProfile },
                  { label: "QA Quality Score", value: `${runResult.review.overallScore}/100`, note: `${runResult.stages.testing.output.bugsFixed} auto-fix(es)` },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs">
                    <div className="text-[11px] font-medium text-zinc-500">{stat.label}</div>
                    <div className="mt-1 text-2xl font-semibold text-zinc-950">{stat.value}</div>
                    <div className="mt-0.5 text-[11px] text-zinc-500">{stat.note}</div>
                  </div>
                ))}
              </div>

              {AGENT_SEQUENCE.map((id) => {
                const stage = runResult.stages[id];
                return (
                  <article key={id} className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-semibold text-zinc-950">
                          {stage.order}. {stage.name}
                        </h3>
                        <p className="text-xs text-zinc-500">{stage.summary}</p>
                      </div>
                      <span className="font-mono text-[11px] text-zinc-500">
                        {stage.durationMs}ms · {stage.status}
                      </span>
                    </div>

                    {id === "backend" && (
                      <div className="grid gap-2 sm:grid-cols-2 pt-1">
                        {runResult.stages.backend.output.apiRoutes.map((route) => (
                          <div key={`${route.method}-${route.path}`} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs">
                            <div className="flex items-center gap-2 font-mono font-semibold text-zinc-900">
                              <span className="rounded bg-violet-100 px-1.5 py-0.5 text-[10px] text-violet-800">
                                {route.method}
                              </span>
                              <span>{route.path}</span>
                            </div>
                            <p className="mt-1 text-[11px] text-zinc-600">{route.purpose}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="rounded-xl bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-300 space-y-1">
                      {stage.logs.map((line, i) => (
                        <div key={i}>{line}</div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : activeTab === "code" ? (
            <div className="flex flex-1 flex-col lg:flex-row min-h-[560px] bg-white">
              <div className="w-full lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-200 bg-zinc-50 p-4 flex flex-col">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
                    All Generated Files ({runResult.allExportFiles.length})
                  </span>
                </div>
                <ul className="space-y-1 flex-1 overflow-y-auto sf-scroll">
                  {runResult.allExportFiles.map((file) => {
                    const active = file.path === activeFile?.path;
                    const isBackend = file.path.startsWith("backend/");
                    return (
                      <li key={file.path}>
                        <button
                          type="button"
                          onClick={() => setSelectedFilePath(file.path)}
                          className={cn(
                            "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-mono cursor-pointer transition-colors",
                            active
                              ? "bg-white text-indigo-700 ring-1 ring-zinc-200 shadow-2xs"
                              : "text-zinc-600 hover:bg-zinc-200/60"
                          )}
                        >
                          {isBackend ? (
                            <Server className="h-3.5 w-3.5 shrink-0 text-violet-600" />
                          ) : (
                            <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span className="truncate">{file.path}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="flex flex-1 min-w-0 flex-col bg-zinc-950 text-zinc-100">
                <div className="flex items-center justify-between gap-2 border-b border-zinc-800 px-4 py-2.5">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-white truncate">
                      {activeFile?.path}
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">
                      {activeFile?.description}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyFile}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer shrink-0"
                  >
                    {copiedFile ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="flex-1 overflow-auto p-4 font-mono text-[11.5px] leading-relaxed text-zinc-200 sf-scroll">
                  {activeFile?.content}
                </pre>
              </div>
            </div>
          ) : activeTab === "qa" ? (
            <div className="p-5 sm:p-6 space-y-5 bg-[#fafafa] flex-1">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5">
                <div>
                  <h2 className="text-base font-semibold text-zinc-950">
                    Testing &amp; Bug Fixing Report
                  </h2>
                  <p className="text-xs text-zinc-600">
                    {runResult.stages.testing.summary}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-2xl font-semibold text-zinc-950">
                      {runResult.review.overallScore}/100
                    </div>
                    <div className="text-[11px] text-zinc-500">
                      Pass rate: {runResult.stages.testing.output.passRate}%
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => void executeBuild(runResult.brief)}
                    disabled={isRunning}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Re-run Suite
                  </Button>
                </div>
              </div>

              {runResult.stages.testing.output.autoFixes.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                    <Wrench className="h-4 w-4" aria-hidden="true" />
                    Automatic Bug Fixes Applied ({runResult.stages.testing.output.autoFixes.length})
                  </div>
                  {runResult.stages.testing.output.autoFixes.map((fix) => (
                    <div key={fix.id} className="text-xs text-amber-900">
                      <strong>{fix.area}:</strong> {fix.issue} → <span>{fix.action}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-500">
                      <tr>
                        <th className="px-4 py-3">Test Case</th>
                        <th className="px-4 py-3">Suite</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Detail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {runResult.stages.testing.output.testCases.map((tc) => (
                        <tr key={tc.id}>
                          <td className="px-4 py-3 font-medium text-zinc-900">{tc.name}</td>
                          <td className="px-4 py-3 capitalize text-zinc-500">{tc.suite}</td>
                          <td className="px-4 py-3">
                            {tc.status === "passed" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                                <CheckCircle2 className="h-3 w-3" />
                                Passed
                              </span>
                            ) : tc.status === "fixed" ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 border border-amber-200">
                                <Wrench className="h-3 w-3" />
                                Fixed
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-yellow-50 px-2 py-0.5 text-[10px] font-semibold text-yellow-800 border border-yellow-200">
                                <AlertTriangle className="h-3 w-3" />
                                Warning
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-zinc-600">{tc.detail}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <GitHubPrepPanel
              githubPrep={runResult.githubPrep}
              onExportZip={handleExportZip}
              isExporting={isExporting}
            />
          )}
        </main>
      </div>

    </div>
  );
}
