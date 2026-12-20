"use client";

import { Suspense, use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  Download,
  Eye,
  Cpu,
  ShieldCheck,
  Code2,
  PanelLeft,
  Globe,
  Loader2,
  AlertCircle,
  X,
  Save,
} from "lucide-react";
import type {
  AgentId,
  DesignSystem,
  PlannerOutput,
  ProjectRecord,
  ReviewReport,
  SiteDocument,
} from "@/lib/schema";
import { AGENT_METADATA } from "@/lib/presets";
import { getProjectById, upsertProject } from "@/lib/storage";
import { cn, createId, slugify } from "@/lib/utils";
import { SiteRenderer } from "@/components/site-renderer/site-renderer";
import type { ViewportMode } from "@/components/site-renderer/section-views";
import { AgentPipeline } from "@/components/workspace/agent-pipeline";
import { StructureSidebar } from "@/components/workspace/structure-sidebar";
import { ReviewPanel } from "@/components/workspace/review-panel";
import { CodeViewer } from "@/components/workspace/code-viewer";
import { EditPromptBar } from "@/components/workspace/edit-prompt-bar";
import { ModeBadge } from "@/components/ui/mode-badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { AuthGuard } from "@/components/auth/auth-guard";

type WorkspaceTab = "preview" | "agents" | "review" | "code";

const PIPELINE_ORDER: AgentId[] = ["planner", "design", "developer", "reviewer"];

async function parseJsonSafe(res: Response): Promise<Record<string, unknown> | null> {
  try {
    return (await res.json()) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function WorkspacePageInner({
  id,
}: {
  id: string;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { notify } = useToast();

  const [project, setProject] = useState<ProjectRecord | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("preview");
  const [activePageSlug, setActivePageSlug] = useState("home");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [showSidebar, setShowSidebar] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [isRunningPipeline, setIsRunningPipeline] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [undoStack, setUndoStack] = useState<SiteDocument[]>([]);
  const [lastEditSummary, setLastEditSummary] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  const autoStartedRef = useRef(false);
  const initializedForIdRef = useRef<string | null>(null);
  const projectRef = useRef<ProjectRecord | null>(null);
  projectRef.current = project;

  const persist = useCallback((next: ProjectRecord) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    projectRef.current = stamped;
    setProject(stamped);
    upsertProject(stamped);
    return stamped;
  }, []);

  const updateAgent = useCallback(
    (
      agentId: AgentId,
      patch: Partial<ProjectRecord["agents"][AgentId]>
    ) => {
      const current = projectRef.current;
      if (!current) return;
      persist({
        ...current,
        agents: {
          ...current.agents,
          [agentId]: {
            ...current.agents[agentId],
            ...patch,
          },
        },
      });
    },
    [persist]
  );

  const runPipelineFrom = useCallback(
    async (startFrom: AgentId = "planner") => {
      const current = projectRef.current;
      if (!current) return;

      const startIndex = PIPELINE_ORDER.indexOf(startFrom);
      const stepsToRun = PIPELINE_ORDER.slice(Math.max(0, startIndex));

      setIsRunningPipeline(true);
      setActiveTab("agents");

      let plan: PlannerOutput | undefined = current.plan;
      let design: DesignSystem | undefined = current.design;
      let site: SiteDocument | undefined = current.site;
      let review: ReviewReport | undefined = current.review;
      let activeMode: "live" | "demo" = current.mode;
      const requestedMode: "live" | "demo" = current.requestedMode || current.mode;
      let activeProvider = current.provider;
      let activeModel = current.model;

      // Reset downstream statuses before running
      const resetAgents = { ...current.agents };
      for (const id of stepsToRun) {
        resetAgents[id] = {
          id,
          ...AGENT_METADATA[id],
          status: "idle",
          summary: "Queued",
          error: undefined,
        };
      }
      persist({ ...current, agents: resetAgents });

      let activeStep: AgentId = startFrom;
      try {
        for (const step of stepsToRun) {
          activeStep = step;
          const startedAt = new Date().toISOString();
          updateAgent(step, {
            status: "running",
            startedAt,
            error: undefined,
            summary: `Running ${AGENT_METADATA[step].name}…`,
          });

          const latest = projectRef.current!;

          if (step === "planner") {
            const res = await fetch("/api/agents/plan", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ brief: latest.brief, requestedMode }),
            });
            const data = await parseJsonSafe(res);
            if (!res.ok || !data?.plan) {
              throw {
                step,
                message: (typeof data?.error === "string" && data.error) || `Planner Agent failed (HTTP ${res.status}).`,
              };
            }
            plan = data.plan as PlannerOutput;
            activeMode = data.mode === "live" ? "live" : "demo";
            activeProvider = typeof data.provider === "string" ? data.provider : undefined;
            activeModel = typeof data.model === "string" ? data.model : undefined;
            persist({
              ...projectRef.current!,
              plan,
              mode: activeMode,
              provider: activeProvider,
              model: activeModel,
            });
            updateAgent("planner", {
              status: "completed",
              summary: typeof data.summary === "string" ? data.summary : "Planned website structure.",
              durationMs: typeof data.durationMs === "number" ? data.durationMs : undefined,
              mode: activeMode,
              completedAt: new Date().toISOString(),
            });
          } else if (step === "design") {
            if (!plan) throw { step, message: "Planner output is missing. Please retry Planner first." };
            const res = await fetch("/api/agents/design", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ brief: latest.brief, plan, requestedMode }),
            });
            const data = await parseJsonSafe(res);
            if (!res.ok || !data?.design) {
              throw {
                step,
                message: (typeof data?.error === "string" && data.error) || `Design Agent failed (HTTP ${res.status}).`,
              };
            }
            design = data.design as DesignSystem;
            activeMode = data.mode === "live" ? "live" : "demo";
            persist({ ...projectRef.current!, design, mode: activeMode });
            updateAgent("design", {
              status: "completed",
              summary: typeof data.summary === "string" ? data.summary : "Defined design system tokens.",
              durationMs: typeof data.durationMs === "number" ? data.durationMs : undefined,
              mode: activeMode,
              completedAt: new Date().toISOString(),
            });
          } else if (step === "developer") {
            if (!plan || !design) {
              throw { step, message: "Planner and Design outputs are required before running Developer." };
            }
            const res = await fetch("/api/agents/develop", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ brief: latest.brief, plan, design, requestedMode }),
            });
            const data = await parseJsonSafe(res);
            if (!res.ok || !data?.site) {
              throw {
                step,
                message: (typeof data?.error === "string" && data.error) || `Developer Agent failed (HTTP ${res.status}).`,
              };
            }
            site = data.site as SiteDocument;
            activeMode = data.mode === "live" ? "live" : "demo";
            persist({ ...projectRef.current!, site, mode: activeMode });
            setActivePageSlug(site.pages[0]?.slug || "home");
            updateAgent("developer", {
              status: "completed",
              summary: typeof data.summary === "string" ? data.summary : "Generated website content and files.",
              durationMs: typeof data.durationMs === "number" ? data.durationMs : undefined,
              mode: activeMode,
              completedAt: new Date().toISOString(),
            });
          } else if (step === "reviewer") {
            if (!site) {
              throw { step, message: "Generate website files before running the Reviewer Agent." };
            }
            const res = await fetch("/api/agents/review", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ site, requestedMode }),
            });
            const data = await parseJsonSafe(res);
            if (!res.ok || !data?.review) {
              throw {
                step,
                message: (typeof data?.error === "string" && data.error) || `Reviewer Agent failed (HTTP ${res.status}).`,
              };
            }
            review = data.review as ReviewReport;
            persist({ ...projectRef.current!, review });
            updateAgent("reviewer", {
              status: "completed",
              summary: typeof data.summary === "string" ? data.summary : "Completed quality review.",
              durationMs: typeof data.durationMs === "number" ? data.durationMs : undefined,
              mode: data.mode === "live" ? "live" : "demo",
              completedAt: new Date().toISOString(),
            });
          }
        }

        setActiveTab("preview");
        notify({
          kind: "success",
          title: activeMode === "live" ? "Website generated" : "Website generated (Demo Mode)",
          description: `Ready to preview and edit${review ? ` · Review score ${review.overallScore}/100` : ""}.`,
        });
      } catch (err) {
        const stepId =
          typeof err === "object" && err && "step" in err
            ? (err.step as AgentId)
            : activeStep;
        const message =
          typeof err === "object" && err && "message" in err
            ? String(err.message)
            : err instanceof Error
              ? err.message
              : "Unexpected agent failure.";

        updateAgent(stepId, {
          status: "failed",
          summary: "Step failed — review error and click Retry.",
          error: message,
        });
        notify({
          kind: "error",
          title: `${AGENT_METADATA[stepId].name} failed`,
          description: message,
        });
      } finally {
        setIsRunningPipeline(false);
      }
    },
    [notify, persist, updateAgent]
  );

  useEffect(() => {
    if (initializedForIdRef.current === id) return;
    initializedForIdRef.current = id;

    const loaded = getProjectById(id);
    if (!loaded) {
      setNotFound(true);
      return;
    }
    setProject(loaded);
    projectRef.current = loaded;
    if (loaded.site?.pages[0]?.slug) {
      setActivePageSlug(loaded.site.pages[0].slug);
    }

    const shouldAutostart = searchParams.get("autostart") === "1" && !loaded.site;
    if (shouldAutostart && !autoStartedRef.current) {
      autoStartedRef.current = true;
      router.replace(`/workspace/${id}`);
      runPipelineFrom("planner");
    } else if (!loaded.site) {
      setActiveTab("agents");
    }
  }, [id, router, runPipelineFrom, searchParams]);

  const handleUpdateSiteInline = (nextSite: SiteDocument, note?: string) => {
    if (!project) return;
    setUndoStack((prev) => [...prev.slice(-14), project.site!]);
    persist({ ...project, site: nextSite });
    if (note) setLastEditSummary(note);
  };

  const handlePromptEdit = async (instruction: string) => {
    if (!project?.site) return;
    setIsEditing(true);
    setEditError(null);
    setLastEditSummary(null);

    try {
      const res = await fetch("/api/agents/edit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instruction,
          site: project.site,
          activePageSlug,
          requestedMode: project.requestedMode || project.mode,
        }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok || !data?.site) {
        throw new Error((typeof data?.error === "string" && data.error) || `Could not apply requested edit (HTTP ${res.status}).`);
      }

      const applied = data.applied !== false;
      const summary = typeof data.summary === "string" ? data.summary : "Edit processed.";
      const nextSite = data.site as SiteDocument;
      const nextReview = data.review as ReviewReport;
      const mode = data.mode === "live" ? "live" : "demo";
      const changes = Array.isArray(data.changes) ? (data.changes as string[]) : [];

      if (applied) {
        setUndoStack((prev) => [...prev.slice(-14), project.site!]);
        persist({
          ...project,
          mode,
          provider: typeof data.provider === "string" ? data.provider : project.provider,
          model: typeof data.model === "string" ? data.model : project.model,
          site: nextSite,
          review: nextReview,
          editHistory: [
            {
              id: createId("edit"),
              prompt: instruction,
              summary,
              changes,
              timestamp: new Date().toISOString(),
              mode,
            },
            ...project.editHistory.slice(0, 19),
          ],
        });
      }
      setLastEditSummary(summary);
      setActiveTab("preview");
      notify({
        kind: applied ? "success" : "info",
        title: applied ? "Changes applied" : "No changes applied in Demo Mode",
        description: summary,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Edit request failed.";
      setEditError(msg);
      notify({ kind: "error", title: "Edit failed", description: msg });
    } finally {
      setIsEditing(false);
    }
  };

  const handleUndo = () => {
    if (!project || undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    persist({ ...project, site: previous });
    setLastEditSummary("Reverted to previous version.");
    notify({ kind: "info", title: "Reverted last change" });
  };

  const handleRerunReview = async () => {
    if (!project?.site) return;
    setIsReviewing(true);
    try {
      const res = await fetch("/api/agents/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site: project.site,
          requestedMode: project.requestedMode || project.mode,
        }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok || !data?.review) {
        throw new Error(
          (typeof data?.error === "string" && data.error) || `Reviewer Agent failed (HTTP ${res.status}).`
        );
      }
      const reviewMode = data.mode === "live" ? "live" : "demo";
      const summary = typeof data.summary === "string" ? data.summary : "Review complete.";
      persist({ ...project, review: data.review as ReviewReport });
      updateAgent("reviewer", {
        status: "completed",
        summary,
        durationMs: typeof data.durationMs === "number" ? data.durationMs : undefined,
        mode: reviewMode,
        error: undefined,
        completedAt: new Date().toISOString(),
      });
      notify({
        kind: "success",
        title: reviewMode === "live" ? "Live AI review complete" : "Review complete (Demo Mode)",
        description: summary,
      });
    } catch (err) {
      notify({
        kind: "error",
        title: "Review failed",
        description: err instanceof Error ? err.message : "Please try again.",
      });
    } finally {
      setIsReviewing(false);
    }
  };

  const handleExportZip = async () => {
    if (!project?.site) return;
    setIsExporting(true);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ site: project.site }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || `Export failed (HTTP ${res.status}).`);
      }
      const blob = await res.blob();
      if (blob.size === 0) throw new Error("Export returned an empty archive.");

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${slugify(project.site.siteName) || "siteforge-site"}-site.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      notify({
        kind: "success",
        title: "ZIP archive downloaded",
        description: `${anchor.download} (${(blob.size / 1024).toFixed(1)} KB)`,
      });
    } catch (err) {
      notify({
        kind: "error",
        title: "Export failed",
        description: err instanceof Error ? err.message : "Could not generate ZIP file.",
      });
    } finally {
      setIsExporting(false);
    }
  };

  if (notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fafafa] px-6 text-center">
        <AlertCircle className="h-10 w-10 text-zinc-400" aria-hidden="true" />
        <h1 className="mt-4 text-xl font-semibold text-zinc-950">Project not found</h1>
        <p className="mt-2 max-w-md text-sm text-zinc-600">
          This workspace project isn&apos;t stored in this browser yet. Create a new site or open the sample workspace.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            href="/create"
            className="inline-flex h-10 items-center rounded-xl bg-zinc-950 px-4 text-sm font-medium text-white hover:bg-zinc-800"
          >
            Create a website
          </Link>
          <Link
            href="/workspace/sample-northbeam"
            className="inline-flex h-10 items-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-50"
          >
            Open sample
          </Link>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafafa]">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-400" aria-label="Loading workspace" />
      </div>
    );
  }

  const displayName =
    project.site?.siteName || project.plan?.brandName || project.brief.businessName || "New Site";
  const currentPage =
    project.site?.pages.find((p) => p.slug === activePageSlug) || project.site?.pages[0];

  const tabs: { id: WorkspaceTab; label: string; icon: typeof Eye; badge?: string }[] = [
    { id: "preview", label: "Preview", icon: Eye },
    { id: "agents", label: "Agents", icon: Cpu },
    {
      id: "review",
      label: "Review",
      icon: ShieldCheck,
      badge: project.review ? String(project.review.overallScore) : undefined,
    },
    { id: "code", label: "Code", icon: Code2 },
  ];

  const viewportWidthClass =
    viewport === "mobile"
      ? "max-w-[375px]"
      : viewport === "tablet"
        ? "max-w-[768px]"
        : "w-full";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#fafafa]">
      {/* Top Workspace Header */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white px-3 sm:px-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/workspace"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
            title="Back to projects"
            aria-label="Back to projects"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          {project.site && activeTab === "preview" && (
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 1024) setMobileSidebarOpen((v) => !v);
                else setShowSidebar((v) => !v);
              }}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 cursor-pointer"
              title="Toggle pages & sections panel"
              aria-label="Toggle pages and sections panel"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
          )}
          <div className="hidden sm:block min-w-0">
            <h1 className="truncate text-sm font-semibold text-zinc-950 max-w-[160px] lg:max-w-[240px]">
              {displayName}
            </h1>
          </div>
          <div className="hidden md:block">
            <ModeBadge
              status={{
                mode: project.mode,
                provider: project.provider,
                label:
                  project.mode === "live"
                    ? `Live AI · ${project.provider || "Active"}`
                    : "Demo Mode",
              }}
            />
          </div>
        </div>

        {/* Center View Tabs */}
        <nav
          className="inline-flex items-center rounded-xl border border-zinc-200 bg-zinc-50 p-0.5 shrink-0"
          aria-label="Workspace views"
        >
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                aria-label={t.badge ? `${t.label} (score ${t.badge})` : t.label}
                aria-current={active ? "page" : undefined}
                title={t.label}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-all cursor-pointer",
                  active
                    ? "bg-white text-zinc-950 shadow-2xs ring-1 ring-zinc-200/80"
                    : "text-zinc-600 hover:text-zinc-950"
                )}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.label}</span>
                {t.badge && (
                  <span
                    className={cn(
                      "hidden sm:inline-flex rounded-full px-1.5 py-0 text-[10px] font-mono font-semibold",
                      Number(t.badge) >= 88
                        ? "bg-emerald-100 text-emerald-800"
                        : Number(t.badge) >= 70
                          ? "bg-amber-100 text-amber-800"
                          : "bg-red-100 text-red-800"
                    )}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Save & Export Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="secondary"
            size="sm"
            aria-label="Save project"
            title="Save project in browser storage"
            disabled={!project || isRunningPipeline}
            onClick={() => {
              const current = projectRef.current;
              if (!current) return;
              persist(current);
              notify({
                kind: "success",
                title: "Project saved",
                description: `"${displayName}" is saved in your browser's Projects list.`,
              });
            }}
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">Save</span>
          </Button>
          <Button
            variant="primary"
            size="sm"
            aria-label="Export ZIP"
            title="Export website as ZIP"
            disabled={!project.site || isRunningPipeline}
            loading={isExporting}
            onClick={handleExportZip}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Export ZIP</span>
          </Button>
        </div>
      </header>

      {/* Main Workspace Area */}
      <div className="flex min-h-0 flex-1 overflow-hidden relative">
        {/* Structure Sidebar (Desktop) */}
        {activeTab === "preview" && project.site && showSidebar && (
          <div className="hidden lg:block w-72 shrink-0 h-full overflow-hidden">
            <StructureSidebar
              site={project.site}
              activePageSlug={activePageSlug}
              selectedSectionId={selectedSectionId}
              onSelectPage={(slug) => setActivePageSlug(slug)}
              onSelectSection={(secId) => setSelectedSectionId(secId)}
              onUpdateSite={handleUpdateSiteInline}
            />
          </div>
        )}

        {/* Structure Sidebar Drawer (Mobile/Tablet) */}
        {activeTab === "preview" && project.site && mobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-40 flex">
            <div
              className="fixed inset-0 bg-zinc-950/30 backdrop-blur-[1px]"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2.5">
                <span className="text-xs font-semibold text-zinc-900">Structure</span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100"
                  aria-label="Close structure panel"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-hidden">
                <StructureSidebar
                  site={project.site}
                  activePageSlug={activePageSlug}
                  selectedSectionId={selectedSectionId}
                  onSelectPage={(slug) => {
                    setActivePageSlug(slug);
                    setMobileSidebarOpen(false);
                  }}
                  onSelectSection={(secId) => setSelectedSectionId(secId)}
                  onUpdateSite={handleUpdateSiteInline}
                />
              </div>
            </div>
          </div>
        )}

        {/* Primary Tab Viewport */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {activeTab === "preview" && project.site ? (
            <>
              {/* Preview Toolbar: Pages + Viewport Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50/90 px-4 py-2">
                <div className="flex items-center gap-1 overflow-x-auto sf-scroll min-w-0">
                  {project.site.pages.map((p) => {
                    const active = p.slug === currentPage?.slug;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setActivePageSlug(p.slug);
                          setSelectedSectionId(null);
                        }}
                        className={cn(
                          "rounded-lg px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer",
                          active
                            ? "bg-white text-zinc-950 shadow-2xs ring-1 ring-zinc-200"
                            : "text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950"
                        )}
                      >
                        {p.title}
                      </button>
                    );
                  })}
                </div>

                <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-mono text-zinc-500">
                  <Globe className="h-3 w-3 text-zinc-400" aria-hidden="true" />
                  <span>
                    {project.site.domainHint}
                    {currentPage?.slug === "home" ? "/" : `/${currentPage?.slug}`}
                  </span>
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-white p-0.5">
                  {(
                    [
                      { id: "desktop", icon: Monitor, label: "Desktop (100%)" },
                      { id: "tablet", icon: Tablet, label: "Tablet (768px)" },
                      { id: "mobile", icon: Smartphone, label: "Mobile (375px)" },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = viewport === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setViewport(item.id)}
                        title={item.label}
                        aria-label={item.label}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer",
                          active
                            ? "bg-zinc-950 text-white"
                            : "text-zinc-500 hover:text-zinc-900"
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span className="hidden xl:inline">
                          {item.id === "desktop"
                            ? "Desktop"
                            : item.id === "tablet"
                              ? "768px"
                              : "375px"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Scrollable Canvas */}
              <div className="flex-1 overflow-auto sf-scroll bg-subtle-grid p-3 sm:p-6">
                <div
                  className={cn(
                    "mx-auto min-h-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg shadow-zinc-950/6 transition-all duration-300",
                    viewportWidthClass
                  )}
                >
                  <SiteRenderer
                    site={project.site}
                    activePageSlug={activePageSlug}
                    onNavigatePage={(slug) => {
                      setActivePageSlug(slug);
                      setSelectedSectionId(null);
                    }}
                    viewport={viewport}
                    selectedSectionId={selectedSectionId}
                    onSelectSection={(secId) => setSelectedSectionId(secId)}
                  />
                </div>
              </div>

              {/* Plain-Language Edit Prompt Bar */}
              <EditPromptBar
                isEditing={isEditing}
                canUndo={undoStack.length > 0}
                mode={project.mode}
                lastSummary={lastEditSummary}
                error={editError}
                editHistory={project.editHistory}
                onSubmit={handlePromptEdit}
                onUndo={handleUndo}
                onSwitchToDemo={() => {
                  const current = projectRef.current;
                  if (!current) return;
                  persist({
                    ...current,
                    mode: "demo",
                    requestedMode: "demo",
                  });
                  setEditError(null);
                  notify({
                    kind: "info",
                    title: "Switched to Free Demo Mode",
                    description: "Edits now run locally with zero API credits required.",
                  });
                }}
              />
            </>
          ) : activeTab === "agents" || !project.site ? (
            <div className="flex-1 overflow-y-auto sf-scroll bg-[#fafafa]">
              <AgentPipeline
                agents={project.agents}
                plan={project.plan}
                design={project.design}
                site={project.site}
                review={project.review}
                isRunning={isRunningPipeline}
                onRetryStep={(step) => runPipelineFrom(step)}
                onRunAll={() => runPipelineFrom("planner")}
                onSwitchToDemo={() => {
                  const current = projectRef.current;
                  if (!current) return;
                  persist({
                    ...current,
                    mode: "demo",
                    requestedMode: "demo",
                  });
                  runPipelineFrom("planner");
                }}
              />
            </div>
          ) : activeTab === "review" ? (
            <div className="flex-1 overflow-y-auto sf-scroll bg-[#fafafa]">
              <ReviewPanel
                review={project.review}
                isReviewing={isReviewing}
                onRerunReview={handleRerunReview}
              />
            </div>
          ) : (
            <div className="flex-1 overflow-hidden">
              <CodeViewer
                site={project.site}
                onExportZip={handleExportZip}
                isExporting={isExporting}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function WorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <AuthGuard pageLabel="this project workspace">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#fafafa]">
            <Loader2 className="h-6 w-6 animate-spin text-zinc-400" aria-label="Loading workspace" />
          </div>
        }
      >
        <WorkspacePageInner id={id} />
      </Suspense>
    </AuthGuard>
  );
}
