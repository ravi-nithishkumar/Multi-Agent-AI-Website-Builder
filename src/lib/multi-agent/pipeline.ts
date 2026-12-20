import type { Brief } from "../schema";
import { createId } from "../utils";
import { buildGeneratedFiles } from "../codegen/files";
import { runOrchestratorAgent } from "./orchestrator-agent";
import { runDesignAgent } from "./design-agent";
import { runFrontendAgent } from "./frontend-agent";
import { runBackendAgent } from "./backend-agent";
import { runTestingAgent } from "./testing-agent";
import { buildGitHubPrepBundle } from "./github-prep";
import type { MultiAgentRunResult } from "./types";

export interface RunMultiAgentOptions {
  brief: Brief;
  repoName?: string;
  includeBackend?: boolean;
}

/**
 * Executes the complete 5-agent Phase 1 build pipeline strictly in Free Demo Mode.
 * Never makes paid external AI calls or requires API credits.
 */
export function runMultiAgentDemoPipeline(
  options: RunMultiAgentOptions
): MultiAgentRunResult {
  const startedAt = Date.now();
  const includeBackend = options.includeBackend ?? true;

  // 1. AI Orchestrator Agent
  const orchestrator = runOrchestratorAgent(options.brief);

  // 2. UI/UX Design Agent
  const design = runDesignAgent(options.brief, orchestrator.output.sitePlan);

  // 3. Frontend Development Agent
  const frontendRun = runFrontendAgent(
    options.brief,
    orchestrator.output.sitePlan,
    design.output.design
  );

  // 4. Backend Development Agent
  const backend = runBackendAgent(
    options.brief,
    orchestrator.output.sitePlan,
    includeBackend
  );

  // 5. Testing and Bug Fixing Agent (may repair site colors/links/contact safely)
  const testing = runTestingAgent(frontendRun.stage.output.site);

  // Rebuild frontend files from the repaired, QA-verified site document
  const repairedSite = testing.output.repairedSite;
  const frontendFiles = buildGeneratedFiles(repairedSite);
  const backendFiles = backend.output.files;

  const githubPrep = buildGitHubPrepBundle(
    repairedSite,
    backend.output,
    [...frontendFiles, ...backendFiles],
    options.repoName
  );

  const allExportFiles = [...frontendFiles, ...backendFiles, ...githubPrep.files];

  return {
    runId: createId("run"),
    mode: "demo",
    usesPaidApi: false,
    createdAt: new Date().toISOString(),
    totalDurationMs: Math.max(25, Date.now() - startedAt),
    brief: options.brief,
    stages: {
      orchestrator,
      design,
      frontend: frontendRun.stage,
      backend,
      testing,
    },
    site: repairedSite,
    review: testing.output.review,
    frontendFiles,
    backendFiles,
    githubPrep,
    allExportFiles,
  };
}
