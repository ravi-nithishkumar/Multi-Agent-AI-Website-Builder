"use client";

import {
  FileText,
  Eye,
  EyeOff,
  ChevronUp,
  ChevronDown,
  Trash2,
  Plus,
  SlidersHorizontal,
} from "lucide-react";
import type { Section, SiteDocument } from "@/lib/schema";
import { cn, createId } from "@/lib/utils";

const SECTION_LABELS: Record<Section["type"], string> = {
  hero: "Hero",
  features: "Features",
  services: "Services / Products",
  about: "About Story",
  stats: "Stats",
  testimonials: "Testimonials",
  pricing: "Pricing",
  portfolio: "Work / Portfolio",
  team: "Team",
  faq: "FAQ",
  cta: "Call to Action",
  contact: "Contact Form",
};

const QUICK_ADD_TYPES: { type: "faq" | "pricing" | "testimonials" | "stats" | "cta"; label: string }[] = [
  { type: "faq", label: "FAQ" },
  { type: "pricing", label: "Pricing" },
  { type: "testimonials", label: "Testimonials" },
  { type: "stats", label: "Stats" },
  { type: "cta", label: "CTA Banner" },
];

export function StructureSidebar({
  site,
  activePageSlug,
  selectedSectionId,
  onSelectPage,
  onSelectSection,
  onUpdateSite,
}: {
  site: SiteDocument;
  activePageSlug: string;
  selectedSectionId: string | null;
  onSelectPage: (slug: string) => void;
  onSelectSection: (id: string | null) => void;
  onUpdateSite: (next: SiteDocument, note?: string) => void;
}) {
  const activePage = site.pages.find((p) => p.slug === activePageSlug) || site.pages[0];
  const selectedSection = activePage.sections.find((s) => s.id === selectedSectionId) || null;

  const updateActivePageSections = (updater: (sections: Section[]) => Section[], note?: string) => {
    const next: SiteDocument = structuredClone(site);
    const page = next.pages.find((p) => p.slug === activePage.slug);
    if (!page) return;
    page.sections = updater(page.sections);
    next.meta.updatedAt = new Date().toISOString();
    onUpdateSite(next, note);
  };

  const moveSection = (index: number, delta: -1 | 1) => {
    updateActivePageSections((sections) => {
      const target = index + delta;
      if (target < 0 || target >= sections.length) return sections;
      const copy = [...sections];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    }, "Reordered sections");
  };

  const toggleHide = (id: string) => {
    updateActivePageSections(
      (sections) => sections.map((s) => (s.id === id ? { ...s, hidden: !s.hidden } : s)),
      "Toggled section visibility"
    );
  };

  const removeSection = (id: string) => {
    if (activePage.sections.length <= 1) return;
    updateActivePageSections(
      (sections) => sections.filter((s) => s.id !== id),
      "Removed section"
    );
    if (selectedSectionId === id) onSelectSection(null);
  };

  const addQuickSection = (type: "faq" | "pricing" | "testimonials" | "stats" | "cta") => {
    const id = createId(type);
    const contactHref = site.pages.some((p) => p.slug === "contact") ? "/contact" : "/";
    const newSection: Section =
      type === "faq"
        ? {
            id,
            type: "faq",
            eyebrow: "FAQ",
            heading: "Frequently asked questions",
            items: [
              { question: "How do we get started?", answer: "Send us a quick message and we will respond within one business day." },
              { question: "Can scope be customized?", answer: "Yes, every engagement is tailored to your goals and timeline." },
            ],
          }
        : type === "pricing"
          ? {
              id,
              type: "pricing",
              eyebrow: "Pricing",
              heading: "Simple, transparent options",
              plans: [
                {
                  name: "Starter",
                  price: "$149",
                  period: "/ month",
                  description: "Essential support for getting started cleanly.",
                  features: ["Core onboarding", "Email support", "Monthly check-in"],
                  ctaLabel: "Get started",
                  ctaHref: contactHref,
                },
                {
                  name: "Growth",
                  price: "$349",
                  period: "/ month",
                  description: "Expanded scope with priority turnaround.",
                  features: ["Priority delivery", "Custom refinements", "Dedicated lead"],
                  ctaLabel: "Choose Growth",
                  ctaHref: contactHref,
                  highlighted: true,
                },
              ],
            }
          : type === "testimonials"
            ? {
                id,
                type: "testimonials",
                eyebrow: "Testimonials",
                heading: "What clients say",
                items: [
                  {
                    quote: `${site.siteName} made the entire process effortless and exceeded our expectations.`,
                    author: "Jordan Ellis",
                    role: "Partner",
                    company: "Northstar Group",
                  },
                ],
              }
            : type === "stats"
              ? {
                  id,
                  type: "stats",
                  items: [
                    { value: "4.9/5", label: "Customer rating" },
                    { value: "98%", label: "On-time delivery" },
                    { value: "24 hr", label: "Response time" },
                  ],
                }
              : {
                  id,
                  type: "cta",
                  heading: `Ready to work with ${site.siteName}?`,
                  description: "Reach out today for a straightforward conversation about next steps.",
                  primaryCta: { label: "Get in touch", href: contactHref },
                };

    updateActivePageSections((sections) => [...sections, newSection], `Added ${type} section`);
    onSelectSection(id);
  };

  const patchSelectedField = (patch: Partial<Record<string, unknown>>) => {
    if (!selectedSection) return;
    updateActivePageSections((sections) =>
      sections.map((s) => (s.id === selectedSection.id ? ({ ...s, ...patch } as Section) : s))
    );
  };

  return (
    <aside className="flex h-full flex-col border-r border-zinc-200 bg-white">
      {/* Pages List */}
      <div className="border-b border-zinc-200 p-4">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            Pages ({site.pages.length})
          </h3>
        </div>
        <ul className="space-y-1">
          {site.pages.map((page) => {
            const active = page.slug === activePage.slug;
            return (
              <li key={page.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPage(page.slug);
                    onSelectSection(null);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "bg-indigo-50 text-indigo-800"
                      : "text-zinc-700 hover:bg-zinc-100"
                  )}
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <FileText
                      className={cn("h-3.5 w-3.5 shrink-0", active ? "text-indigo-600" : "text-zinc-400")}
                      aria-hidden="true"
                    />
                    <span className="truncate">{page.title}</span>
                  </span>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {page.sections.filter((s) => !s.hidden).length}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Sections Tree */}
      <div className="flex-1 overflow-y-auto sf-scroll p-4 space-y-4">
        <div>
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            {activePage.title} Sections
          </h3>
          <ul className="space-y-1.5">
            {activePage.sections.map((section, idx) => {
              const selected = section.id === selectedSectionId;
              const titleText =
                "heading" in section && section.heading
                  ? section.heading
                  : "headline" in section
                    ? section.headline
                    : SECTION_LABELS[section.type];

              return (
                <li
                  key={section.id}
                  className={cn(
                    "rounded-xl border transition-all",
                    selected
                      ? "border-indigo-400 bg-indigo-50/40"
                      : "border-zinc-200/80 bg-zinc-50/40 hover:border-zinc-300",
                    section.hidden && "opacity-55"
                  )}
                >
                  <div className="flex items-center gap-1.5 px-2.5 py-2">
                    <button
                      type="button"
                      onClick={() => onSelectSection(selected ? null : section.id)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="text-[11px] font-semibold text-zinc-900 truncate">
                        {SECTION_LABELS[section.type]}
                      </div>
                      <div className="text-[10px] text-zinc-500 truncate">{titleText}</div>
                    </button>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveSection(idx, -1)}
                        disabled={idx === 0}
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-800 disabled:opacity-30 cursor-pointer"
                        aria-label={`Move ${section.type} up`}
                      >
                        <ChevronUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(idx, 1)}
                        disabled={idx === activePage.sections.length - 1}
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-800 disabled:opacity-30 cursor-pointer"
                        aria-label={`Move ${section.type} down`}
                      >
                        <ChevronDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleHide(section.id)}
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-800 cursor-pointer"
                        aria-label={section.hidden ? "Show section" : "Hide section"}
                      >
                        {section.hidden ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSection(section.id)}
                        disabled={activePage.sections.length <= 1}
                        className="rounded p-1 text-zinc-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 cursor-pointer"
                        aria-label={`Delete ${section.type} section`}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Inline Quick Inspector for Selected Section */}
        {selectedSection && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-3 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-indigo-800">
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
              <span>Edit {SECTION_LABELS[selectedSection.type]}</span>
            </div>

            {"eyebrow" in selectedSection && (
              <label className="block">
                <span className="text-[10px] font-medium text-zinc-600">Eyebrow label</span>
                <input
                  type="text"
                  value={selectedSection.eyebrow || ""}
                  onChange={(e) => patchSelectedField({ eyebrow: e.target.value })}
                  className="mt-0.5 h-8 w-full rounded-lg border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none"
                />
              </label>
            )}

            {"headline" in selectedSection && (
              <label className="block">
                <span className="text-[10px] font-medium text-zinc-600">Headline</span>
                <textarea
                  rows={2}
                  value={selectedSection.headline}
                  onChange={(e) => patchSelectedField({ headline: e.target.value })}
                  className={cn(
                    "mt-0.5 w-full rounded-lg border bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none resize-none",
                    !selectedSection.headline.trim() ? "border-red-400" : "border-zinc-200"
                  )}
                />
                {!selectedSection.headline.trim() && (
                  <span className="text-[10px] text-red-600">Headline is required for export.</span>
                )}
              </label>
            )}

            {"subheadline" in selectedSection && (
              <label className="block">
                <span className="text-[10px] font-medium text-zinc-600">Subheadline</span>
                <textarea
                  rows={3}
                  value={selectedSection.subheadline}
                  onChange={(e) => patchSelectedField({ subheadline: e.target.value })}
                  className={cn(
                    "mt-0.5 w-full rounded-lg border bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none resize-none",
                    !selectedSection.subheadline.trim() ? "border-red-400" : "border-zinc-200"
                  )}
                />
                {!selectedSection.subheadline.trim() && (
                  <span className="text-[10px] text-red-600">Subheadline is required for export.</span>
                )}
              </label>
            )}

            {selectedSection.type === "hero" && (
              <label className="block">
                <span className="text-[10px] font-medium text-zinc-600">Primary button label</span>
                <input
                  type="text"
                  value={selectedSection.primaryCta.label}
                  onChange={(e) =>
                    patchSelectedField({
                      primaryCta: {
                        ...selectedSection.primaryCta,
                        label: e.target.value,
                      },
                    })
                  }
                  className={cn(
                    "mt-0.5 h-8 w-full rounded-lg border bg-white px-2.5 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none",
                    !selectedSection.primaryCta.label.trim() ? "border-red-400" : "border-zinc-200"
                  )}
                />
              </label>
            )}

            {selectedSection.type === "contact" && (
              <label className="block">
                <span className="text-[10px] font-medium text-zinc-600">Contact email</span>
                <input
                  type="email"
                  value={selectedSection.email}
                  onChange={(e) => patchSelectedField({ email: e.target.value })}
                  className={cn(
                    "mt-0.5 h-8 w-full rounded-lg border bg-white px-2.5 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none",
                    !selectedSection.email.trim() ? "border-red-400" : "border-zinc-200"
                  )}
                />
              </label>
            )}

            {"heading" in selectedSection && typeof selectedSection.heading === "string" && (
              <label className="block">
                <span className="text-[10px] font-medium text-zinc-600">Section heading</span>
                <input
                  type="text"
                  value={selectedSection.heading}
                  onChange={(e) => patchSelectedField({ heading: e.target.value })}
                  className={cn(
                    "mt-0.5 h-8 w-full rounded-lg border bg-white px-2.5 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none",
                    !selectedSection.heading.trim() ? "border-red-400" : "border-zinc-200"
                  )}
                />
              </label>
            )}

            {"description" in selectedSection && typeof selectedSection.description === "string" && (
              <label className="block">
                <span className="text-[10px] font-medium text-zinc-600">Description</span>
                <textarea
                  rows={2}
                  value={selectedSection.description}
                  onChange={(e) => patchSelectedField({ description: e.target.value })}
                  className="mt-0.5 w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-indigo-500 focus:outline-none resize-none"
                />
              </label>
            )}
          </div>
        )}

        {/* Quick Add Section */}
        <div className="border-t border-zinc-100 pt-4">
          <h4 className="mb-2 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
            <Plus className="h-3 w-3" aria-hidden="true" />
            Add section
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_ADD_TYPES.map((item) => (
              <button
                key={item.type}
                type="button"
                onClick={() => addQuickSection(item.type)}
                className="rounded-lg border border-zinc-200 bg-white px-2 py-1 text-[11px] font-medium text-zinc-700 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 transition-colors cursor-pointer"
              >
                + {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
