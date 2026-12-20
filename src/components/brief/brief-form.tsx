"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, FlaskConical, Sparkles, Check, AlertCircle, RefreshCw } from "lucide-react";
import {
  BriefSchema,
  type PageOption,
  type VisualStyle,
  type WebsiteType,
} from "@/lib/schema";
import {
  COLOR_PALETTES,
  PAGE_OPTIONS,
  SAMPLE_BRIEFS,
  VISUAL_STYLES,
  WEBSITE_TYPES,
} from "@/lib/presets";
import { createNewProject, upsertProject } from "@/lib/storage";
import { cn, createId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAIStatus } from "@/components/ui/mode-badge";

export function BriefForm() {
  const router = useRouter();
  const { status, loading: statusLoading, error: statusError, refresh: refreshStatus } = useAIStatus();

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [websiteType, setWebsiteType] = useState<WebsiteType>("other");
  const [visualStyle, setVisualStyle] = useState<VisualStyle>("modern-tech");
  const [primaryColor, setPrimaryColor] = useState("#4f46e5");
  const [accentColor, setAccentColor] = useState("#0ea5e9");
  const [requiredPages, setRequiredPages] = useState<PageOption[]>([
    "home",
    "about",
    "services",
    "contact",
  ]);
  const [targetAudience, setTargetAudience] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const togglePage = (page: PageOption) => {
    if (page === "home") return; // Home is always included
    setRequiredPages((prev) =>
      prev.includes(page) ? prev.filter((p) => p !== page) : [...prev, page]
    );
  };

  const applySample = (index: number) => {
    const sample = SAMPLE_BRIEFS[index].brief;
    setBusinessName(sample.businessName || "");
    setBusinessDescription(sample.businessDescription);
    setWebsiteType(sample.websiteType || "other");
    setVisualStyle(sample.visualStyle || "modern-tech");
    if (sample.primaryColor) setPrimaryColor(sample.primaryColor);
    if (sample.accentColor) setAccentColor(sample.accentColor);
    setRequiredPages(
      sample.requiredPages && sample.requiredPages.length > 0
        ? sample.requiredPages
        : ["home", "about", "services", "contact"]
    );
    setTargetAudience(sample.targetAudience || "");
    setError(null);
  };

  const launchProject = (requestedMode: "live" | "demo") => {
    setError(null);

    const parsed = BriefSchema.safeParse({
      businessName,
      businessDescription,
      websiteType,
      visualStyle,
      primaryColor,
      accentColor,
      requiredPages,
      targetAudience,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please check your inputs and try again.");
      return;
    }

    if (requestedMode === "live" && status?.mode !== "live") {
      setError(
        "Live AI requires OPENAI_API_KEY in .env.local. Paste your real key into .env.local, restart the server, and reload — or click 'Try in Demo Mode' below for a clearly labeled sample build."
      );
      return;
    }

    setSubmitting(true);
    const id = createId("site");
    const project = createNewProject(id, parsed.data, requestedMode, requestedMode);
    upsertProject(project);
    router.push(`/workspace/${id}?autostart=1`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    launchProject("demo");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8" noValidate>
      {/* Mode Notice Banner */}
      {statusLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600 animate-pulse"
        >
          <span className="h-4 w-4 shrink-0 rounded-full bg-zinc-200" aria-hidden="true" />
          <div className="flex-1 space-y-1.5">
            <div className="h-3 w-48 rounded bg-zinc-200" />
            <div className="h-2.5 w-3/4 rounded bg-zinc-200/80" />
          </div>
        </div>
      ) : (
        status && (
          <div
            className={cn(
              "flex items-start gap-3 rounded-2xl border p-4 text-sm",
              status.mode === "live"
                ? "border-emerald-200 bg-emerald-50/70 text-emerald-950"
                : "border-amber-200 bg-amber-50/80 text-amber-950"
            )}
          >
            {status.mode === "live" ? (
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-xs uppercase tracking-wide">
                  {status.mode === "live"
                    ? `Live AI Active · ${status.provider} (${status.model})`
                    : "Demo Mode Fallback — No AI API Key Configured"}
                </p>
                <button
                  type="button"
                  onClick={() => void refreshStatus()}
                  className="inline-flex items-center gap-1 rounded-md border border-current/20 bg-white/70 px-2 py-0.5 text-[11px] font-medium hover:bg-white cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  Re-check
                </button>
              </div>
              <p className="text-xs opacity-90 leading-relaxed">
                {statusError ? `${statusError} ` : ""}
                {status.message}
              </p>
              {status.mode === "demo" && (
                <div className="mt-2 overflow-x-auto rounded-lg border border-amber-200/80 bg-white/80 px-3 py-2 font-mono text-[11px] text-amber-950">
                  cp .env.example .env.local → set OPENAI_API_KEY=your-key → restart pnpm dev
                </div>
              )}
            </div>
          </div>
        )
      )}

      {/* Quick Start Examples */}
      <div className="space-y-2.5">
        <span className="text-xs font-medium text-zinc-500">
          Need inspiration? Load an example brief:
        </span>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_BRIEFS.map((sample, idx) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => applySample(idx)}
              className="rounded-full border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 transition-colors cursor-pointer"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Brief Card */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs space-y-5">
        <div>
          <h2 className="text-base font-semibold text-zinc-950">1. Describe your business</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Plain language works best. Include what you offer, who you help, and what makes you different.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="business-description"
              className="mb-1.5 block text-xs font-semibold text-zinc-900"
            >
              Business or website description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="business-description"
              rows={4}
              value={businessDescription}
              onChange={(e) => {
                setBusinessDescription(e.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. A boutique physiotherapy clinic in Seattle helping runners recover from injuries with 1-on-1 strength assessments, gait analysis, and custom mobility plans."
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 py-3 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-y"
              required
            />
            <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-400">
              <span>Minimum 12 characters</span>
              <span>{businessDescription.length} / 2,000</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="business-name"
              className="mb-1.5 block text-xs font-semibold text-zinc-900"
            >
              Brand / business name <span className="font-normal text-zinc-400">(optional)</span>
            </label>
            <input
              id="business-name"
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Leave blank to infer automatically"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="target-audience"
              className="mb-1.5 block text-xs font-semibold text-zinc-900"
            >
              Target audience <span className="font-normal text-zinc-400">(optional)</span>
            </label>
            <input
              id="target-audience"
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g. Busy founders, local families, runners"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="website-type"
              className="mb-1.5 block text-xs font-semibold text-zinc-900"
            >
              Website type <span className="font-normal text-zinc-400">(optional)</span>
            </label>
            <select
              id="website-type"
              value={websiteType}
              onChange={(e) => setWebsiteType(e.target.value as WebsiteType)}
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 text-sm text-zinc-950 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              {WEBSITE_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label} — {type.description}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Visual Style & Colors */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs space-y-6">
        <div>
          <h2 className="text-base font-semibold text-zinc-950">2. Visual style & colors</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            The Design Agent uses these preferences to build accessible color and typography tokens.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {VISUAL_STYLES.map((style) => {
            const active = visualStyle === style.value;
            return (
              <button
                key={style.value}
                type="button"
                onClick={() => setVisualStyle(style.value)}
                className={cn(
                  "flex flex-col items-start rounded-xl border p-4 text-left transition-all cursor-pointer",
                  active
                    ? "border-indigo-600 bg-indigo-50/40 ring-1 ring-indigo-600"
                    : "border-zinc-200 bg-white hover:border-zinc-300"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-1">
                    {style.swatch.map((hex) => (
                      <span
                        key={hex}
                        className="h-4 w-4 rounded-full border border-black/10"
                        style={{ backgroundColor: hex }}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="text-[10px] font-medium uppercase tracking-wide text-zinc-400">
                    {style.themeMode}
                  </span>
                </div>
                <span className="mt-3 text-sm font-semibold text-zinc-950">{style.label}</span>
                <span className="mt-0.5 text-xs text-zinc-500 leading-snug">
                  {style.description}
                </span>
              </button>
            );
          })}
        </div>

        <div className="border-t border-zinc-100 pt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-zinc-900">Preferred palette</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {COLOR_PALETTES.map((p) => {
                const selected = primaryColor.toLowerCase() === p.primary.toLowerCase();
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setPrimaryColor(p.primary);
                      setAccentColor(p.accent);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium cursor-pointer transition-colors",
                      selected
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                    )}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: p.primary }}
                      aria-hidden="true"
                    />
                    {p.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 py-2.5 text-xs font-medium text-zinc-700">
              <span>Primary color</span>
              <span className="flex items-center gap-2">
                <span className="font-mono text-zinc-500">{primaryColor}</span>
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                  aria-label="Primary brand color"
                />
              </span>
            </label>
            <label className="flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50/40 px-3.5 py-2.5 text-xs font-medium text-zinc-700">
              <span>Accent color</span>
              <span className="flex items-center gap-2">
                <span className="font-mono text-zinc-500">{accentColor}</span>
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                  aria-label="Accent color"
                />
              </span>
            </label>
          </div>
        </div>
      </section>

      {/* Required Pages */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-950">3. Required pages</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Select the pages you want generated. Home is always included.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {PAGE_OPTIONS.map((page) => {
            const active = requiredPages.includes(page.value);
            const locked = page.value === "home";
            return (
              <button
                key={page.value}
                type="button"
                disabled={locked}
                onClick={() => togglePage(page.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all",
                  locked ? "cursor-default" : "cursor-pointer",
                  active
                    ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300"
                )}
              >
                {active && <Check className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />}
                <span>{page.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
          {status?.mode !== "live" && !statusLoading && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0 w-full sm:w-auto border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
              onClick={() => launchProject("demo")}
            >
              Try in Demo Mode
            </Button>
          )}
        </div>
      )}

      {/* Submit Bar */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-zinc-500">
          Runs Planner → Design → Developer → Reviewer sequentially on the server.
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full sm:w-auto">
          {!statusLoading && status?.mode === "live" && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
              disabled={submitting}
              onClick={() => launchProject("live")}
            >
              <span>Use Live AI</span>
            </Button>
          )}
          <Button
            type="submit"
            size="lg"
            className="w-full sm:w-auto"
            loading={submitting}
          >
            <span>Generate Website (Demo Mode)</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </form>
  );
}
