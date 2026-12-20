import type { ProjectRecord } from "./schema";
import { SAMPLE_BRIEFS, createInitialAgents } from "./presets";
import { generateDemoDesign, generateDemoPlan, generateDemoSite } from "./demo/generator";
import { runDeterministicReview } from "./review/analyzer";

const STORAGE_KEY_PREFIX = "siteforge_ai_projects_v1";
let activeUserId: string | null = null;

export function setActiveStorageUser(userId: string | null): void {
  activeUserId = userId ? userId.trim() : null;
}

function getActiveStorageKey(): string | null {
  if (!activeUserId) return null;
  return `${STORAGE_KEY_PREFIX}:${activeUserId}`;
}

function buildSampleFromBrief(id: string, sampleBrief: ProjectRecord["brief"]): ProjectRecord {
  const plan = generateDemoPlan(sampleBrief);
  const design = generateDemoDesign(sampleBrief, plan);
  const site = generateDemoSite(sampleBrief, plan, design);
  const review = runDeterministicReview(site, "demo");
  const now = new Date().toISOString();

  return {
    id,
    createdAt: now,
    updatedAt: now,
    mode: "demo",
    requestedMode: "demo",
    brief: sampleBrief,
    plan,
    design,
    site,
    review,
    isSample: true,
    agents: {
      planner: {
        id: "planner",
        name: "Planner Agent",
        role: "Information architecture, page sitemap & section strategy",
        status: "completed",
        summary: `Planned ${plan.pages.length} pages with tailored section architecture for ${plan.brandName} (Demo Mode).`,
        durationMs: 420,
        mode: "demo",
        completedAt: now,
      },
      design: {
        id: "design",
        name: "Design Agent",
        role: "Color tokens, typography scale, spacing & visual direction",
        status: "completed",
        summary: `Defined ${design.styleName} (${design.themeMode}) palette with WCAG-verified contrast (Demo Mode).`,
        durationMs: 360,
        mode: "demo",
        completedAt: now,
      },
      developer: {
        id: "developer",
        name: "Developer Agent",
        role: "Structured website content, reusable components & files",
        status: "completed",
        summary: `Built ${site.pages.length} pages and ${site.pages.reduce((n, p) => n + p.sections.length, 0)} structured sections (Demo Mode).`,
        durationMs: 640,
        mode: "demo",
        completedAt: now,
      },
      reviewer: {
        id: "reviewer",
        name: "Reviewer Agent",
        role: "Quality audit for content, links, accessibility & responsiveness",
        status: "completed",
        summary: `Quality score ${review.overallScore}/100 — ${review.findings.length} finding(s) (deterministic checks).`,
        durationMs: 280,
        mode: "demo",
        completedAt: now,
      },
    },
    editHistory: [],
  };
}

export function createSampleProject(): ProjectRecord {
  return buildSampleFromBrief("sample-northbeam", SAMPLE_BRIEFS[0].brief);
}

export function createSampleBakeryProject(): ProjectRecord {
  return buildSampleFromBrief("sample-hearth-bakery", SAMPLE_BRIEFS[1].brief);
}

export function createNewProject(
  id: string,
  brief: ProjectRecord["brief"],
  mode: "live" | "demo",
  requestedMode?: "live" | "demo"
): ProjectRecord {
  const now = new Date().toISOString();
  return {
    id,
    createdAt: now,
    updatedAt: now,
    mode,
    requestedMode: requestedMode ?? mode,
    brief,
    agents: createInitialAgents(),
    editHistory: [],
  };
}

export function loadProjects(): ProjectRecord[] {
  if (typeof window === "undefined") return [];
  const key = getActiveStorageKey();
  if (!key) return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ProjectRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveProjects(projects: ProjectRecord[]): void {
  if (typeof window === "undefined") return;
  const key = getActiveStorageKey();
  if (!key) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(projects.slice(0, 20)));
  } catch {
    // Storage quota exceeded or unavailable; fail gracefully without crashing
  }
}

export function getProjectById(id: string): ProjectRecord | null {
  if (id === "sample-northbeam") {
    const stored = loadProjects().find((p) => p.id === id);
    return stored || createSampleProject();
  }
  if (id === "sample-hearth-bakery") {
    const stored = loadProjects().find((p) => p.id === id);
    return stored || createSampleBakeryProject();
  }
  return loadProjects().find((p) => p.id === id) || null;
}

export function upsertProject(project: ProjectRecord): void {
  const existing = loadProjects();
  const next = [project, ...existing.filter((p) => p.id !== project.id)];
  saveProjects(next);
}

export function deleteProject(id: string): void {
  const existing = loadProjects();
  saveProjects(existing.filter((p) => p.id !== id));
}
