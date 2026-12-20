"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, ArrowRight, FolderOpen, Layers } from "lucide-react";
import type { ProjectRecord } from "@/lib/schema";
import {
  createSampleBakeryProject,
  createSampleProject,
  deleteProject,
  loadProjects,
} from "@/lib/storage";
import { formatRelativeTime } from "@/lib/utils";
import { AppNavbar } from "@/components/landing/navbar";
import { AppFooter } from "@/components/landing/footer";
import { ModeBadge } from "@/components/ui/mode-badge";
import { AuthGuard } from "@/components/auth/auth-guard";

export default function WorkspaceIndexPage() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = loadProjects();
    setProjects(saved);
    setMounted(true);
  }, []);

  const handleDelete = (id: string) => {
    deleteProject(id);
    setProjects(loadProjects());
  };

  const builtInSamples = [createSampleBakeryProject(), createSampleProject()];
  const missingSamples = builtInSamples.filter((s) => !projects.some((p) => p.id === s.id));
  const allProjects = [...projects, ...missingSamples];

  return (
    <AuthGuard pageLabel="your projects">
      <div className="min-h-screen flex flex-col bg-[#fafafa]">
      <AppNavbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-indigo-600">
              Workspace
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950">
              Your generated websites
            </h1>
            <p className="mt-1.5 text-sm text-zinc-600">
              Saved locally in your browser. Open any project to preview, edit, review, or export as ZIP.
            </p>
          </div>
          <Link
            href="/create"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-4 text-sm font-medium text-white hover:bg-zinc-800 shadow-sm transition-colors"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create a website</span>
          </Link>
        </div>

        {!mounted ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-2xl border border-zinc-200 bg-white"
              />
            ))}
          </div>
        ) : allProjects.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-zinc-300 bg-white p-14 text-center">
            <FolderOpen className="mx-auto h-10 w-10 text-zinc-300" aria-hidden="true" />
            <h2 className="mt-4 text-base font-semibold text-zinc-900">No projects yet</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Describe your business to generate your first multi-page website.
            </p>
            <Link
              href="/create"
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800"
            >
              Create a website
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {allProjects.map((project) => {
              const title =
                project.site?.siteName ||
                project.plan?.brandName ||
                project.brief.businessName ||
                "Untitled site";
              const pageCount = project.site?.pages.length || project.plan?.pages.length || 0;
              const primaryColor = project.site?.theme.colors.primary || "#4f46e5";

              return (
                <article
                  key={project.id}
                  className="group flex flex-col rounded-2xl border border-zinc-200 bg-white overflow-hidden shadow-2xs hover:border-zinc-300 hover:shadow-md transition-all"
                >
                  <div
                    className="h-24 p-4 flex items-end justify-between text-white"
                    style={{
                      background: `linear-gradient(135deg, ${primaryColor}, #0f172a)`,
                    }}
                  >
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide backdrop-blur-sm">
                      {project.isSample
                        ? "Demo Sample"
                        : project.brief.websiteType && project.brief.websiteType !== "other"
                          ? project.brief.websiteType
                          : "Website"}
                    </span>
                    {project.review && (
                      <span className="rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-mono">
                        Score {project.review.overallScore}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-base font-semibold text-zinc-950 truncate">{title}</h2>
                      <ModeBadge
                        status={{
                          mode: project.mode,
                          label: project.mode === "live" ? "Live AI" : "Demo",
                        }}
                      />
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs text-zinc-600 flex-1">
                      {project.brief.businessDescription}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-[11px] text-zinc-500">
                      <span className="inline-flex items-center gap-1">
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        {pageCount} pages
                      </span>
                      <span>{formatRelativeTime(project.updatedAt)}</span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <Link
                        href={`/workspace/${project.id}`}
                        className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-3 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
                      >
                        <span>Open workspace</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      {!project.isSample && (
                        <button
                          type="button"
                          onClick={() => handleDelete(project.id)}
                          aria-label={`Delete ${title}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:border-red-200 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
        <AppFooter />
      </div>
    </AuthGuard>
  );
}
