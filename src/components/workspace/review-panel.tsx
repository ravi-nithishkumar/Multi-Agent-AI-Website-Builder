"use client";

import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Info,
  RotateCcw,
  ShieldCheck,
} from "lucide-react";
import type { ReviewReport } from "@/lib/schema";
import { cn, formatRelativeTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function ReviewPanel({
  review,
  isReviewing,
  onRerunReview,
}: {
  review?: ReviewReport;
  isReviewing: boolean;
  onRerunReview: () => void;
}) {
  if (!review) {
    return (
      <div className="mx-auto max-w-2xl p-10 text-center">
        <ShieldCheck className="mx-auto h-10 w-10 text-zinc-300" aria-hidden="true" />
        <h3 className="mt-3 text-base font-semibold text-zinc-900">No review report yet</h3>
        <p className="mt-1 text-sm text-zinc-500">
          Run the Reviewer Agent to check missing content, broken links, WCAG contrast, and responsive layouts.
        </p>
        <div className="mt-5">
          <Button onClick={onRerunReview} loading={isReviewing}>
            Run Reviewer Agent
          </Button>
        </div>
      </div>
    );
  }

  const scoreTone =
    review.overallScore >= 88
      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
      : review.overallScore >= 70
        ? "text-amber-700 bg-amber-50 border-amber-200"
        : "text-red-700 bg-red-50 border-red-200";

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-5 sm:p-8">
      {/* Header Summary Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs">
        <div className="flex items-center gap-5">
          <div
            className={cn(
              "flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border",
              scoreTone
            )}
          >
            <span className="text-2xl font-bold leading-none">{review.overallScore}</span>
            <span className="text-[10px] font-semibold uppercase tracking-wide opacity-80">
              / 100
            </span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-zinc-950">Reviewer Agent Report</h2>
              <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                {review.mode === "live" ? "Static + AI Review" : "Deterministic Audit"}
              </span>
            </div>
            <p className="mt-1 text-sm text-zinc-600">{review.summary}</p>
            <p className="mt-1 text-[11px] text-zinc-400">
              Last checked {formatRelativeTime(review.reviewedAt)}
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={onRerunReview} loading={isReviewing}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Re-run review</span>
        </Button>
      </div>

      {/* Category Checks */}
      <div className="grid gap-3.5 sm:grid-cols-2">
        {review.checks.map((check) => {
          const Icon =
            check.status === "pass"
              ? CheckCircle2
              : check.status === "warn"
                ? AlertTriangle
                : XCircle;
          return (
            <div
              key={check.category}
              className="rounded-xl border border-zinc-200 bg-white p-4 flex items-start gap-3"
            >
              <Icon
                className={cn(
                  "mt-0.5 h-4 w-4 shrink-0",
                  check.status === "pass"
                    ? "text-emerald-600"
                    : check.status === "warn"
                      ? "text-amber-600"
                      : "text-red-600"
                )}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-zinc-900">{check.label}</h3>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {check.checkedCount} checks
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-600 leading-relaxed">{check.summary}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Findings */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-zinc-900">
          Findings & Suggestions ({review.findings.length})
        </h3>
        {review.findings.length === 0 ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center text-sm text-emerald-900">
            No issues found. Content, internal links, WCAG contrast, and responsive structure all passed cleanly.
          </div>
        ) : (
          <div className="space-y-2.5">
            {review.findings.map((finding) => {
              const Icon =
                finding.severity === "error"
                  ? XCircle
                  : finding.severity === "warning"
                    ? AlertTriangle
                    : Info;
              return (
                <div
                  key={finding.id}
                  className="rounded-xl border border-zinc-200 bg-white p-4 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Icon
                      className={cn(
                        "h-4 w-4 shrink-0",
                        finding.severity === "error"
                          ? "text-red-600"
                          : finding.severity === "warning"
                            ? "text-amber-600"
                            : "text-indigo-600"
                      )}
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-zinc-950">{finding.title}</span>
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-600">
                      {finding.category}
                    </span>
                    {finding.location && (
                      <span className="text-[11px] text-zinc-400">{finding.location}</span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-600">{finding.detail}</p>
                  <p className="text-xs text-zinc-800">
                    <span className="font-semibold text-indigo-700">Fix:</span> {finding.suggestion}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
