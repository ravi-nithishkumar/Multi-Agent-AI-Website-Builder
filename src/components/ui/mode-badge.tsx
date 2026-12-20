"use client";

import { useCallback, useEffect, useState } from "react";
import { Sparkles, FlaskConical, Loader2 } from "lucide-react";
import type { AIStatusResponse } from "@/lib/schema";
import { cn } from "@/lib/utils";

export function useAIStatus() {
  const [status, setStatus] = useState<AIStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch("/api/status", {
        cache: "no-store",
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`Status check returned HTTP ${res.status}.`);
      }
      const data = (await res.json()) as AIStatusResponse;
      setStatus(data);
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "AbortError"
          ? "AI status check timed out — defaulting to Demo Mode."
          : "Unable to verify AI status — defaulting to Demo Mode.";
      setError(msg);
      setStatus({
        mode: "demo",
        provider: null,
        model: null,
        label: "Demo Mode",
        message:
          "Could not reach /api/status to confirm OPENAI_API_KEY. Retry status check or continue in clearly labeled Demo Mode.",
      });
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStatus();
  }, [fetchStatus]);

  return { status, loading, error, refresh: fetchStatus };
}

export function ModeBadge({
  status,
  loading = false,
  compact = false,
  className,
}: {
  status?: { mode: "live" | "demo"; label?: string; provider?: string | null } | null;
  loading?: boolean;
  compact?: boolean;
  className?: string;
}) {
  if (loading || !status) {
    return (
      <span
        role="status"
        aria-live="polite"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-100/90 px-2.5 py-1 text-[11px] font-medium text-zinc-600 animate-pulse whitespace-nowrap",
          className
        )}
      >
        <Loader2 className="h-3 w-3 animate-spin text-zinc-500" aria-hidden="true" />
        <span>{compact ? "Checking…" : "Checking AI…"}</span>
      </span>
    );
  }

  const isLive = status.mode === "live";
  const label = compact
    ? isLive
      ? "Live AI"
      : "Demo"
    : status.label || (isLive ? "Live AI" : "Demo Mode");

  return (
    <span
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium whitespace-nowrap",
        isLive
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-amber-200 bg-amber-50 text-amber-800",
        className
      )}
      title={
        isLive
          ? `Live AI provider active${status.provider ? `: ${status.provider}` : ""}`
          : "No AI API key configured — running clearly labeled Demo Mode"
      }
    >
      {isLive ? (
        <Sparkles className="h-3 w-3 text-emerald-600 shrink-0" aria-hidden="true" />
      ) : (
        <FlaskConical className="h-3 w-3 text-amber-600 shrink-0" aria-hidden="true" />
      )}
      <span>{label}</span>
    </span>
  );
}
