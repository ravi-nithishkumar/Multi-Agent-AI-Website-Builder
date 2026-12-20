import Link from "next/link";
import {
  ArrowRight,
  Layers,
  Palette,
  Code2,
  ShieldCheck,
  MonitorSmartphone,
  Wand2,
  Download,
  Lock,
} from "lucide-react";
import { AppNavbar } from "@/components/landing/navbar";
import { AppFooter } from "@/components/landing/footer";
import { HeroPreview } from "@/components/landing/hero-preview";

const AGENTS = [
  {
    step: "01",
    name: "Planner Agent",
    icon: Layers,
    color: "text-indigo-600 bg-indigo-50 border-indigo-100",
    description:
      "Turns your plain-language brief into a clear multi-page sitemap, navigation flow, and purposeful section plan.",
    output: "Structured sitemap JSON",
  },
  {
    step: "02",
    name: "Design Agent",
    icon: Palette,
    color: "text-sky-600 bg-sky-50 border-sky-100",
    description:
      "Defines harmonious color tokens, typography hierarchy, density, and WCAG-verified foreground contrast.",
    output: "Validated theme tokens",
  },
  {
    step: "03",
    name: "Developer Agent",
    icon: Code2,
    color: "text-emerald-600 bg-emerald-50 border-emerald-100",
    description:
      "Builds realistic, business-specific copy and safe, responsive components inside a constrained schema.",
    output: "Multi-page site + files",
  },
  {
    step: "04",
    name: "Reviewer Agent",
    icon: ShieldCheck,
    color: "text-amber-600 bg-amber-50 border-amber-100",
    description:
      "Audits missing content, broken internal links, contrast ratios, and mobile layout risks before you export.",
    output: "Quality score & fixes",
  },
];

const CAPABILITIES = [
  {
    icon: MonitorSmartphone,
    title: "Responsive live preview",
    description:
      "Switch cleanly between Desktop, Tablet (768px), and Mobile (375px) viewports with real responsive grids and mobile drawer navigation.",
  },
  {
    icon: Wand2,
    title: "Plain-language edits",
    description:
      "Request changes like “Switch to dark mode”, “Add an FAQ section”, or “Use emerald accents” with instant Undo and re-review.",
  },
  {
    icon: Lock,
    title: "Safe by architecture",
    description:
      "Zero arbitrary JavaScript execution in the browser. Every section is schema-validated with Zod and safely escaped by React.",
  },
  {
    icon: Download,
    title: "Clean ZIP project export",
    description:
      "Download a ready-to-deploy multi-page HTML/CSS site alongside theme tokens, structured JSON schema, and a README.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa]">
      <AppNavbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-zinc-200/80 bg-white">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-indigo-50/60 via-white to-transparent" />
          <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-16 sm:px-8 sm:pt-24 sm:pb-20">
            <div className="mx-auto max-w-3xl text-center animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/70 bg-indigo-50/80 px-3 py-1 text-xs font-medium text-indigo-700">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                Coordinated 4-Agent Website Architecture
              </div>
              <h1 className="mt-6 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-[54px] sm:leading-[1.08]">
                Describe your business.{" "}
                <span className="text-indigo-600">Launch a complete website.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
                SiteForge AI orchestrates specialized Planner, Design, Developer, and Reviewer
                agents to turn plain language into an editable, responsive multi-page website you
                can refine and export as clean code.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/create"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-zinc-950 px-6 text-sm font-medium text-white shadow-sm hover:bg-zinc-800 transition-all"
                >
                  <span>Create a website</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/workspace/sample-northbeam"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-6 text-sm font-medium text-zinc-900 hover:bg-zinc-50 hover:border-zinc-300 transition-all shadow-2xs"
                >
                  Explore sample workspace
                </Link>
              </div>
              <p className="mt-4 text-xs text-zinc-500">
                Works out of the box in clearly labeled Demo Mode · Supports OpenAI, Gemini, and Anthropic keys server-side
              </p>
            </div>

            {/* Interactive Showcase Preview */}
            <div className="mt-14">
              <HeroPreview />
            </div>
          </div>
        </section>

        {/* Multi-Agent Workflow */}
        <section id="workflow" className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-indigo-600">
              How it works
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Four focused agents, one transparent pipeline.
            </h2>
            <p className="mt-3 text-base text-zinc-600">
              Every generation step produces structured, validated output you can inspect—and retry
              individually if anything ever fails.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {AGENTS.map((agent) => {
              const Icon = agent.icon;
              return (
                <article
                  key={agent.step}
                  className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs hover:border-zinc-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${agent.color}`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs font-medium text-zinc-400">
                      {agent.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-zinc-950">{agent.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600">
                    {agent.description}
                  </p>
                  <div className="mt-5 border-t border-zinc-100 pt-3 text-[11px] font-medium text-zinc-500">
                    Output: <span className="text-zinc-800">{agent.output}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Capabilities */}
        <section className="border-y border-zinc-200/80 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-indigo-600">
                  Workspace & export
                </p>
                <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-zinc-950">
                  Built to edit, inspect, and ship safely.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                  SiteForge AI is designed like a real product studio—not a black-box mockup. Edit
                  sections directly, prompt updates in plain language, inspect generated files, and
                  download clean source code.
                </p>
                <Link
                  href="/create"
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  Start building your site
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
                {CAPABILITIES.map((cap) => {
                  const Icon = cap.icon;
                  return (
                    <div
                      key={cap.title}
                      className="rounded-2xl border border-zinc-200 bg-[#fafafa] p-6"
                    >
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-900 shadow-2xs">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 text-base font-semibold text-zinc-950">{cap.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                        {cap.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <div className="rounded-3xl bg-zinc-950 px-6 py-14 text-center text-white sm:px-12 shadow-xl shadow-zinc-950/10">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Ready to forge your next website?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-zinc-300 sm:text-base">
              Enter your business idea, pick a visual style, and watch all four agents build a
              polished multi-page preview in seconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/create"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-zinc-950 hover:bg-zinc-100 transition-colors"
              >
                <span>Create a website</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/workspace/sample-northbeam"
                className="inline-flex h-11 items-center rounded-xl border border-zinc-700 px-6 text-sm font-medium text-zinc-100 hover:bg-zinc-900 transition-colors"
              >
                Inspect sample project
              </Link>
            </div>
          </div>
        </section>
      </main>

      <AppFooter />
    </div>
  );
}
