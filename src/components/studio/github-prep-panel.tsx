"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  GitBranch,
  Lock,
  ShieldCheck,
  Terminal,
  FileCode2,
  AlertTriangle,
  Download,
} from "lucide-react";
import type { GitHubPrepBundle } from "@/lib/multi-agent/types";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function GitHubPrepPanel({
  githubPrep,
  onExportZip,
  isExporting,
}: {
  githubPrep: GitHubPrepBundle;
  onExportZip: () => void;
  isExporting: boolean;
}) {
  const [repoName, setRepoName] = useState(githubPrep.repoName);
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const safeRepo = slugify(repoName) || githubPrep.repoName;
  const commands = [
    `git init -b ${githubPrep.defaultBranch}`,
    `git add .`,
    `git status --short`,
    `git commit -m "${githubPrep.commitMessage}"`,
    `gh repo create ${safeRepo} --${visibility} --source . --remote origin --push`,
  ].join("\n");

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="p-5 sm:p-6 space-y-6 bg-[#fafafa] min-h-[540px]">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <GitBranch className="h-4 w-4 text-zinc-900" aria-hidden="true" />
            <h2 className="text-base font-semibold text-zinc-950">
              GitHub Integration Preparation
            </h2>
            <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
              Preparation Kit Only
            </span>
          </div>
          <p className="text-xs text-zinc-600 max-w-2xl">
            Export the generated project with pre-built <code className="font-mono">.gitignore</code>,{" "}
            <code className="font-mono">.env.example</code>, and{" "}
            <code className="font-mono">GITHUB_SETUP.md</code>. Nothing is pushed automatically until
            you confirm and run the commands locally.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={onExportZip} loading={isExporting} className="shrink-0">
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Export Full ZIP
        </Button>
      </div>

      {/* Preflight Security Scan */}
      <div
        className={
          githubPrep.secretScan.passed
            ? "flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-emerald-900"
            : "flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-900"
        }
      >
        {githubPrep.secretScan.passed ? (
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
        ) : (
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
        )}
        <div className="text-xs space-y-1">
          <div className="font-semibold">
            {githubPrep.secretScan.passed
              ? `Secret preflight PASSED — 0 credentials found across ${githubPrep.secretScan.scannedFiles} files`
              : `Secret preflight flagged ${githubPrep.secretScan.findings.length} potential issue(s)`}
          </div>
          <p className="text-[11px] opacity-90">
            <Lock className="mr-1 inline h-3 w-3" aria-hidden="true" />
            Real <code className="font-mono">.env</code> and <code className="font-mono">.env.local</code> files are strictly blocked from export bundles and Git staging.
          </p>
        </div>
      </div>

      {/* Repository Options */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-2">
          <label htmlFor="gh-repo-name" className="block text-xs font-semibold text-zinc-900">
            Repository Name
          </label>
          <input
            id="gh-repo-name"
            type="text"
            value={repoName}
            onChange={(e) => setRepoName(e.target.value)}
            className="h-9 w-full rounded-lg border border-zinc-300 bg-white px-3 text-xs font-mono text-zinc-900 focus:border-indigo-500 focus:outline-none"
          />
          <p className="text-[11px] text-zinc-500">
            Normalized slug: <code className="font-mono text-zinc-800">{safeRepo}</code>
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 space-y-2">
          <span className="block text-xs font-semibold text-zinc-900">Visibility</span>
          <div className="grid grid-cols-2 gap-2">
            {(["public", "private"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVisibility(v)}
                className={
                  visibility === v
                    ? "h-9 rounded-lg border border-zinc-950 bg-zinc-950 text-xs font-medium text-white capitalize cursor-pointer"
                    : "h-9 rounded-lg border border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-700 capitalize hover:bg-zinc-100 cursor-pointer"
                }
              >
                {v}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-zinc-500">
            Public repos support free GitHub Pages static hosting.
          </p>
        </div>
      </div>

      {/* CLI Commands */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100 overflow-hidden">
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
            <Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            Ready-to-run Git &amp; GitHub CLI Commands
          </div>
          <button
            type="button"
            onClick={() => copyText("cli", commands)}
            className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-zinc-800 cursor-pointer"
          >
            {copiedId === "cli" ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        </div>
        <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-zinc-200">
          {commands}
        </pre>
      </div>

      {/* .gitignore & GitHub Pages Workflow */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-4 py-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-zinc-800">
              <FileCode2 className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
              .gitignore
            </span>
            <button
              type="button"
              onClick={() => copyText("gitignore", githubPrep.gitignoreContent)}
              className="text-[11px] font-medium text-indigo-600 hover:underline cursor-pointer"
            >
              {copiedId === "gitignore" ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="max-h-56 overflow-auto p-3.5 font-mono text-[11px] leading-relaxed text-zinc-700">
            {githubPrep.gitignoreContent}
          </pre>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-4 py-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-zinc-800">
              <FileCode2 className="h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
              deploy-pages.yml (GitHub Actions)
            </span>
            <button
              type="button"
              onClick={() => copyText("workflow", githubPrep.workflowYaml)}
              className="text-[11px] font-medium text-indigo-600 hover:underline cursor-pointer"
            >
              {copiedId === "workflow" ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="max-h-56 overflow-auto p-3.5 font-mono text-[11px] leading-relaxed text-zinc-700">
            {githubPrep.workflowYaml}
          </pre>
        </div>
      </div>
    </div>
  );
}
