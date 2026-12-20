import { z } from "zod";
import type {
  Brief,
  DesignSystem,
  PlannerOutput,
  ReviewReport,
  SiteDocument,
} from "../schema";

export interface StudioExportFile {
  path: string;
  language: "html" | "css" | "tsx" | "ts" | "json" | "md" | "sql" | "txt";
  description: string;
  content: string;
}

export type StudioAgentId =
  | "orchestrator"
  | "design"
  | "frontend"
  | "backend"
  | "testing";

export type StudioTaskStatus = "idle" | "running" | "completed" | "fixed" | "error";

export interface AgentTaskItem {
  id: string;
  label: string;
  status: StudioTaskStatus;
  detail: string;
}

export interface AgentStageSummary<T = unknown> {
  id: StudioAgentId;
  order: number;
  name: string;
  role: string;
  status: StudioTaskStatus;
  durationMs: number;
  summary: string;
  tasks: AgentTaskItem[];
  output: T;
  logs: string[];
}

export interface OrchestratorOutput {
  projectName: string;
  detectedCategory: string;
  complexity: "Starter" | "Standard" | "Multi-page Pro";
  executionOrder: StudioAgentId[];
  delegatedObjectives: Record<Exclude<StudioAgentId, "orchestrator">, string>;
  assumptions: string[];
  sitePlan: PlannerOutput;
}

export interface DesignAgentOutput {
  design: DesignSystem;
  contrastChecks: {
    pair: string;
    ratio: number;
    passed: boolean;
  }[];
  componentGuidelines: string[];
  accessibilityChecklist: string[];
}

export interface FrontendAgentOutput {
  site: SiteDocument;
  pageCount: number;
  sectionCount: number;
  componentsUsed: string[];
  responsiveBreakpoints: string[];
  filePaths: string[];
}

export interface BackendApiRouteSpec {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  purpose: string;
  validation: string;
  auth: "public" | "session";
}

export interface BackendDataModelSpec {
  name: string;
  fields: string[];
  notes: string;
}

export interface BackendAgentOutput {
  domainProfile: string;
  runtime: string;
  apiRoutes: BackendApiRouteSpec[];
  dataModels: BackendDataModelSpec[];
  envVariables: { name: string; required: boolean; purpose: string }[];
  securityControls: string[];
  files: StudioExportFile[];
}

export interface TestCaseResult {
  id: string;
  suite: "content" | "links" | "accessibility" | "responsive" | "security";
  name: string;
  status: "passed" | "fixed" | "warning";
  detail: string;
}

export interface AutoFixRecord {
  id: string;
  area: string;
  issue: string;
  action: string;
}

export interface TestingAgentOutput {
  review: ReviewReport;
  repairedSite: SiteDocument;
  testCases: TestCaseResult[];
  autoFixes: AutoFixRecord[];
  bugsFound: number;
  bugsFixed: number;
  passRate: number;
  readyToExport: boolean;
}

export interface GitHubPrepBundle {
  repoName: string;
  defaultBranch: string;
  commitMessage: string;
  gitignoreContent: string;
  envExampleContent: string;
  setupGuideMarkdown: string;
  workflowYaml: string;
  cliCommands: string[];
  secretScan: {
    passed: boolean;
    scannedFiles: number;
    findings: string[];
  };
  files: StudioExportFile[];
}

export interface MultiAgentRunResult {
  runId: string;
  mode: "demo";
  usesPaidApi: false;
  createdAt: string;
  totalDurationMs: number;
  brief: Brief;
  stages: {
    orchestrator: AgentStageSummary<OrchestratorOutput>;
    design: AgentStageSummary<DesignAgentOutput>;
    frontend: AgentStageSummary<FrontendAgentOutput>;
    backend: AgentStageSummary<BackendAgentOutput>;
    testing: AgentStageSummary<TestingAgentOutput>;
  };
  site: SiteDocument;
  review: ReviewReport;
  frontendFiles: StudioExportFile[];
  backendFiles: StudioExportFile[];
  githubPrep: GitHubPrepBundle;
  allExportFiles: StudioExportFile[];
}

export const MultiAgentRunRequestSchema = z.object({
  brief: z.object({
    businessDescription: z
      .string()
      .trim()
      .min(12, "Please enter at least 12 characters describing the website you want to build.")
      .max(2000, "Description must be under 2,000 characters."),
    businessName: z.string().trim().max(80).optional().default(""),
    websiteType: z
      .enum([
        "saas",
        "agency",
        "restaurant",
        "portfolio",
        "consulting",
        "ecommerce",
        "wellness",
        "education",
        "real-estate",
        "event",
        "nonprofit",
        "other",
      ])
      .optional()
      .default("other"),
    visualStyle: z
      .enum([
        "editorial-minimal",
        "modern-tech",
        "warm-artisan",
        "bold-studio",
        "luxury-dark",
        "clean-corporate",
      ])
      .optional()
      .default("modern-tech"),
    primaryColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .optional(),
    accentColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .optional(),
    requiredPages: z
      .array(
        z.enum([
          "home",
          "about",
          "services",
          "products",
          "pricing",
          "portfolio",
          "faq",
          "contact",
        ])
      )
      .max(8)
      .optional()
      .default([]),
    targetAudience: z.string().trim().max(300).optional().default(""),
  }),
  repoName: z.string().trim().max(80).optional(),
  includeBackend: z.boolean().optional().default(true),
});

export const STUDIO_AGENT_META: Record<
  StudioAgentId,
  { order: number; name: string; role: string }
> = {
  orchestrator: {
    order: 1,
    name: "AI Orchestrator Agent",
    role: "Analyzes prompt, plans sitemap & delegates work to specialist agents",
  },
  design: {
    order: 2,
    name: "UI/UX Design Agent",
    role: "Defines palette, typography, spacing & WCAG contrast tokens",
  },
  frontend: {
    order: 3,
    name: "Frontend Development Agent",
    role: "Builds responsive multi-page UI schema & clean HTML/CSS code",
  },
  backend: {
    order: 4,
    name: "Backend Development Agent",
    role: "Generates API routes, SQL schema, env template & security rules",
  },
  testing: {
    order: 5,
    name: "Testing & Bug Fixing Agent",
    role: "Runs QA suite, auto-fixes contrast/link issues & certifies export",
  },
};
