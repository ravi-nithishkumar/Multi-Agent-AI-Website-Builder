"use client";

import { useState, type FormEvent } from "react";
import { ArrowUp, Loader2, Undo2, Sparkles, History, ChevronDown } from "lucide-react";
import type { EditHistoryEntry } from "@/lib/schema";
import { formatRelativeTime } from "@/lib/utils";

const SUGGESTIONS = [
  "Switch to dark mode",
  "Use emerald primary color",
  "Add an FAQ section",
  "Add a pricing section",
  "Use serif editorial headings",
];

export function EditPromptBar({
  isEditing,
  canUndo,
  mode,
  lastSummary,
  error,
  editHistory = [],
  onSubmit,
  onUndo,
  onSwitchToDemo,
}: {
  isEditing: boolean;
  canUndo: boolean;
  mode: "live" | "demo";
  lastSummary?: string | null;
  error?: string | null;
  editHistory?: EditHistoryEntry[];
  onSubmit: (instruction: string) => void;
  onUndo: () => void;
  onSwitchToDemo?: () => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [showHistory, setShowHistory] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || isEditing) return;
    onSubmit(trimmed);
    setPrompt("");
  };

  return (
    <div className="border-t border-zinc-200 bg-white px-4 py-3 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-2">
        {showHistory && editHistory.length > 0 && (
          <div className="max-h-40 overflow-y-auto sf-scroll rounded-xl border border-zinc-200 bg-zinc-50 p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-semibold text-zinc-700">
              <span>Recent edits ({editHistory.length})</span>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                className="text-zinc-500 hover:text-zinc-900 cursor-pointer"
              >
                Hide
              </button>
            </div>
            <ul className="space-y-1.5">
              {editHistory.slice(0, 6).map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-[11px]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-zinc-900 truncate">
                      &ldquo;{entry.prompt}&rdquo;
                    </span>
                    <span className="shrink-0 text-[10px] text-zinc-400">
                      {entry.mode === "live" ? "Live AI" : "Demo"} · {formatRelativeTime(entry.timestamp)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-zinc-600">{entry.summary}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {(lastSummary || error) && (
          <div
            className={`flex items-center justify-between gap-3 rounded-lg px-3 py-1.5 text-xs ${
              error
                ? "border border-red-200 bg-red-50 text-red-800"
                : "border border-indigo-100 bg-indigo-50/60 text-indigo-900"
            }`}
            role={error ? "alert" : "status"}
          >
            <span className="truncate">{error || lastSummary}</span>
            {error && mode === "live" && onSwitchToDemo && (
              <button
                type="button"
                onClick={onSwitchToDemo}
                className="inline-flex items-center rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-100 shrink-0 cursor-pointer"
              >
                Use Demo Mode
              </button>
            )}
            {canUndo && !error && (
              <button
                type="button"
                onClick={onUndo}
                className="inline-flex items-center gap-1 font-semibold text-indigo-700 hover:underline shrink-0 cursor-pointer"
              >
                <Undo2 className="h-3 w-3" />
                Undo
              </button>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Sparkles
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={isEditing}
              placeholder={
                mode === "live"
                  ? "Ask for any edit in plain language (e.g. 'Rewrite hero for enterprise buyers' or 'Add a FAQ section')…"
                  : "Request an edit (Demo Mode: colors, dark mode, serif font, rename, headline, add FAQ/pricing/testimonials)…"
              }
              aria-label="Request website edits in plain language"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/60 pl-10 pr-4 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              disabled={isEditing}
              title="Undo last change"
              aria-label="Undo last change"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 cursor-pointer"
            >
              <Undo2 className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={isEditing || prompt.trim().length < 3}
            aria-label="Apply edit"
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-sm font-medium text-white hover:bg-zinc-800 disabled:bg-zinc-300 disabled:cursor-not-allowed cursor-pointer transition-colors"
          >
            {isEditing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span className="hidden sm:inline">Apply</span>
                <ArrowUp className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                disabled={isEditing}
                onClick={() => onSubmit(s)}
                className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-40 transition-colors cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
          {editHistory.length > 0 && (
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              aria-expanded={showHistory}
              className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 hover:bg-zinc-100 cursor-pointer"
            >
              <History className="h-3 w-3" aria-hidden="true" />
              <span>History ({editHistory.length})</span>
              <ChevronDown
                className={`h-3 w-3 transition-transform ${showHistory ? "rotate-180" : ""}`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
