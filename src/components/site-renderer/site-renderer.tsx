"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import type { SiteDocument } from "@/lib/schema";
import { cn, normalizePageSlug, safeUrl } from "@/lib/utils";
import { SectionView, type ViewportMode } from "./section-views";

export function SiteRenderer({
  site,
  activePageSlug,
  onNavigatePage,
  viewport = "desktop",
  selectedSectionId,
  onSelectSection,
}: {
  site: SiteDocument;
  activePageSlug: string;
  onNavigatePage: (slug: string) => void;
  viewport?: ViewportMode;
  selectedSectionId?: string | null;
  onSelectSection?: (id: string) => void;
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isDemo = site.meta.mode === "demo";

  useEffect(() => {
    if (viewport !== "mobile") setMobileMenuOpen(false);
  }, [viewport, activePageSlug]);

  const normalizedActive = normalizePageSlug(activePageSlug);
  const page =
    site.pages.find((p) => normalizePageSlug(p.slug) === normalizedActive) ||
    site.pages[0];

  const { theme } = site;
  const isMobile = viewport === "mobile";
  const btnRadius =
    theme.buttonStyle === "pill"
      ? "9999px"
      : theme.spacing.radius === "sharp"
        ? "6px"
        : "9px";

  const handleLinkClick = (href: string) => {
    const safe = safeUrl(href);
    if (safe.startsWith("#")) {
      const target = document.getElementById(safe.slice(1));
      if (target) target.scrollIntoView({ behavior: "smooth" });
      setMobileMenuOpen(false);
      return;
    }
    if (safe.startsWith("/")) {
      const slug = normalizePageSlug(safe.split("#")[0].split("?")[0]);
      const match = site.pages.find((p) => normalizePageSlug(p.slug) === slug);
      if (match) {
        onNavigatePage(match.slug);
        setMobileMenuOpen(false);
      }
    }
  };

  return (
    <div
      className="min-h-full flex flex-col"
      style={{
        backgroundColor: theme.colors.background,
        color: theme.colors.text,
        fontFamily:
          theme.typography.bodyFont === "serif"
            ? "var(--font-newsreader), Georgia, serif"
            : "var(--font-inter), system-ui, sans-serif",
      }}
    >
      {/* Transparent Demo Mode Notice */}
      {isDemo && (
        <div
          role="note"
          className="border-b px-4 py-1.5 text-center text-[11px] font-medium"
          style={{
            backgroundColor: theme.themeMode === "dark" ? "#1e1b13" : "#fffbeb",
            borderColor: theme.themeMode === "dark" ? "#453a1b" : "#fde68a",
            color: theme.themeMode === "dark" ? "#fcd34d" : "#92400e",
          }}
        >
          Demo Mode preview — copy, metrics, testimonials, and contact details are illustrative placeholders. Replace before publishing.
        </div>
      )}

      {/* Header Navigation */}
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-md"
        style={{
          backgroundColor: `${theme.colors.background}e8`,
          borderColor: theme.colors.border,
        }}
      >
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={() => handleLinkClick("/")}
            className="inline-flex items-center gap-2.5 text-left font-bold tracking-tight cursor-pointer"
            style={{ color: theme.colors.text }}
          >
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold shrink-0"
              style={{
                backgroundColor: theme.colors.primary,
                color: theme.colors.primaryForeground,
              }}
            >
              {site.logoInitials}
            </span>
            <span className="text-sm sm:text-[15px] truncate max-w-[180px]">{site.siteName}</span>
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border cursor-pointer"
              style={{
                borderColor: theme.colors.border,
                color: theme.colors.text,
              }}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          ) : (
            <nav className="flex items-center gap-5" aria-label="Generated site navigation">
              {site.navLinks.slice(0, 6).map((link) => {
                const isCurrent = normalizePageSlug(link.href) === normalizePageSlug(page.slug);
                return (
                  <button
                    key={`${link.label}-${link.href}`}
                    type="button"
                    onClick={() => handleLinkClick(link.href)}
                    className="text-xs font-medium transition-opacity hover:opacity-100 cursor-pointer"
                    style={{
                      color: isCurrent ? theme.colors.text : theme.colors.textMuted,
                      opacity: isCurrent ? 1 : 0.85,
                    }}
                  >
                    {link.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => handleLinkClick(site.navCta.href)}
                className="border px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90 cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: theme.colors.primary,
                  color: theme.colors.primaryForeground,
                  borderColor: theme.colors.primary,
                  borderRadius: btnRadius,
                }}
              >
                {site.navCta.label}
              </button>
            </nav>
          )}
        </div>

        {/* Mobile Drawer */}
        {isMobile && mobileMenuOpen && (
          <nav
            aria-label="Mobile generated site navigation"
            className="border-t px-5 py-4 flex flex-col gap-3"
            style={{
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.border,
            }}
          >
            {site.navLinks.map((link) => {
              const isCurrent = normalizePageSlug(link.href) === normalizePageSlug(page.slug);
              return (
                <button
                  key={`m-${link.label}-${link.href}`}
                  type="button"
                  onClick={() => handleLinkClick(link.href)}
                  className={cn("text-left text-sm cursor-pointer", isCurrent && "font-semibold")}
                  style={{
                    color: isCurrent ? theme.colors.text : theme.colors.textMuted,
                  }}
                >
                  {link.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleLinkClick(site.navCta.href)}
              className="mt-1 w-full border px-4 py-2.5 text-center text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: theme.colors.primary,
                color: theme.colors.primaryForeground,
                borderColor: theme.colors.primary,
                borderRadius: btnRadius,
              }}
            >
              {site.navCta.label}
            </button>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {page.sections.filter((s) => !s.hidden).length === 0 ? (
          <div className="px-6 py-24 text-center">
            <p className="text-sm" style={{ color: theme.colors.textMuted }}>
              All sections on &ldquo;{page.title}&rdquo; are currently hidden. Unhide or add a section in the Structure panel.
            </p>
          </div>
        ) : (
          page.sections.map((section) => (
            <SectionView
              key={section.id}
              section={section}
              theme={theme}
              viewport={viewport}
              onNavigate={handleLinkClick}
              selected={selectedSectionId === section.id}
              onSelect={onSelectSection ? () => onSelectSection(section.id) : undefined}
              isDemo={isDemo}
            />
          ))
        )}
      </main>

      {/* Footer */}
      <footer
        className="mt-auto"
        style={{
          backgroundColor: theme.colors.surfaceMuted,
          color: theme.colors.text,
        }}
      >
        <div className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8">
          <div
            className={cn(
              "grid gap-8",
              isMobile ? "grid-cols-1" : "grid-cols-12"
            )}
          >
            <div className={cn(!isMobile && "col-span-5")}>
              <div className="inline-flex items-center gap-2.5 font-bold">
                <span
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-bold"
                  style={{
                    backgroundColor: theme.colors.primary,
                    color: theme.colors.primaryForeground,
                  }}
                >
                  {site.logoInitials}
                </span>
                <span className="text-sm">{site.siteName}</span>
              </div>
              <p
                className="mt-3 max-w-xs text-xs leading-relaxed"
                style={{ color: theme.colors.textMuted }}
              >
                {site.footer.summary}
              </p>
            </div>
            <div
              className={cn(
                "grid gap-6",
                !isMobile && "col-span-7",
                site.footer.columns.length >= 3
                  ? isMobile
                    ? "grid-cols-2"
                    : "grid-cols-3"
                  : "grid-cols-2"
              )}
            >
              {site.footer.columns.map((col) => (
                <div key={col.heading}>
                  <h4 className="text-xs font-semibold">{col.heading}</h4>
                  <ul className="mt-3 space-y-2">
                    {col.links.map((l) => (
                      <li key={`${col.heading}-${l.label}`}>
                        <button
                          type="button"
                          onClick={() => handleLinkClick(l.href)}
                          className="text-xs hover:underline cursor-pointer"
                          style={{ color: theme.colors.textMuted }}
                        >
                          {l.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div
            className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t pt-6 text-[11px]"
            style={{
              borderColor: theme.colors.border,
              color: theme.colors.textMuted,
            }}
          >
            <span>{site.footer.copyright}</span>
            <span>
              {isDemo
                ? "Generated in SiteForge AI Demo Mode (illustrative sample content)"
                : "Built with SiteForge AI"}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
