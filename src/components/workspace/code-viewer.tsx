"use client";

import { useMemo, useState } from "react";
import { FileCode, Copy, Check, Download } from "lucide-react";
import type { SiteDocument } from "@/lib/schema";
import { buildGeneratedFiles } from "@/lib/codegen/files";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function CodeViewer({
  site,
  onExportZip,
  isExporting,
}: {
  site: SiteDocument;
  onExportZip: () => void;
  isExporting: boolean;
}) {
  const files = useMemo(() => buildGeneratedFiles(site), [site]);
  const [selectedPath, setSelectedPath] = useState(files[0]?.path || "index.html");
  const [copied, setCopied] = useState(false);

  const activeFile = files.find((f) => f.path === selectedPath) || files[0];

  const handleCopy = async () => {
    if (!activeFile) return;
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="flex h-full min-h-[540px] flex-col lg:flex-row bg-white">
      {/* File Tree */}
      <div className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-zinc-200 bg-zinc-50/60 p-4 flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Generated Files ({files.length})
          </h3>
        </div>
        <ul className="space-y-1 flex-1 overflow-y-auto sf-scroll">
          {files.map((file) => {
            const active = file.path === activeFile?.path;
            return (
              <li key={file.path}>
                <button
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-mono transition-colors cursor-pointer",
                    active
                      ? "bg-white text-indigo-700 shadow-2xs ring-1 ring-zinc-200"
                      : "text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900"
                  )}
                >
                  <FileCode className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{file.path}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 pt-3 border-t border-zinc-200">
          <Button
            variant="primary"
            size="sm"
            className="w-full"
            onClick={onExportZip}
            loading={isExporting}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download ZIP</span>
          </Button>
        </div>
      </div>

      {/* Code Pane */}
      <div className="flex min-w-0 flex-1 flex-col bg-zinc-950 text-zinc-100">
        <div className="flex items-center justify-between gap-3 border-b border-zinc-800 px-4 py-2.5">
          <div className="min-w-0">
            <div className="font-mono text-xs font-medium text-white truncate">
              {activeFile?.path}
            </div>
            <div className="text-[11px] text-zinc-400 truncate">{activeFile?.description}</div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer shrink-0"
          >
            {copied ? (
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
        <div className="flex-1 overflow-auto sf-scroll p-4">
          <pre className="font-mono text-[11.5px] leading-relaxed text-zinc-200 whitespace-pre">
            {activeFile?.content}
          </pre>
        </div>
      </div>
    </div>
  );
}
