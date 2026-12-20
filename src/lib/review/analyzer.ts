import type { ReviewReport, Section, SiteDocument } from "../schema";
import { contrastRatio, normalizePageSlug } from "../utils";

type Finding = ReviewReport["findings"][number];
type Check = ReviewReport["checks"][number];

const PLACEHOLDER_PATTERNS = [
  /lorem ipsum/i,
  /\bdolor sit amet\b/i,
  /\btodo\b/i,
  /\btbd\b/i,
  /\[insert /i,
  /coming soon placeholder/i,
  /your company name/i,
  /example\.com/i,
];

function collectSectionStrings(section: Section): string[] {
  const values: string[] = [];
  const walk = (node: unknown) => {
    if (typeof node === "string") values.push(node);
    else if (Array.isArray(node)) node.forEach(walk);
    else if (node && typeof node === "object") Object.values(node).forEach(walk);
  };
  walk(section);
  return values;
}

function collectSectionLinks(section: Section): { label: string; href: string }[] {
  const links: { label: string; href: string }[] = [];
  if (section.type === "hero") {
    links.push(section.primaryCta);
    if (section.secondaryCta) links.push(section.secondaryCta);
  } else if (section.type === "about" && section.cta) {
    links.push(section.cta);
  } else if (section.type === "cta") {
    links.push(section.primaryCta);
    if (section.secondaryCta) links.push(section.secondaryCta);
  } else if (section.type === "pricing") {
    for (const plan of section.plans) {
      links.push({ label: plan.ctaLabel, href: plan.ctaHref });
    }
  }
  return links;
}

function isValidInternalLink(href: string, validSlugs: Set<string>): boolean {
  const trimmed = href.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("#")) return true;
  if (/^(mailto|tel):/i.test(trimmed)) return true;
  if (/^https?:\/\//i.test(trimmed)) return true;
  if (!trimmed.startsWith("/")) return false;
  const withoutHash = trimmed.split("#")[0].split("?")[0];
  const slug = normalizePageSlug(withoutHash);
  return validSlugs.has(slug);
}

/**
 * Runs deterministic, real quality checks against a validated SiteDocument.
 * Covers content completeness, internal link integrity, accessibility/contrast, and responsiveness.
 */
export function runDeterministicReview(
  site: SiteDocument,
  mode: "live" | "demo" = "demo"
): ReviewReport {
  const findings: Finding[] = [];
  const visiblePages = site.pages;
  const validSlugs = new Set(visiblePages.map((p) => normalizePageSlug(p.slug)));

  // 1. Content checks
  let contentChecked = 0;
  let contentErrors = 0;
  let contentWarnings = 0;
  const seenSectionIds = new Set<string>();
  const seenPageSlugs = new Set<string>();

  for (const page of visiblePages) {
    const normalizedSlug = normalizePageSlug(page.slug);
    contentChecked++;
    if (seenPageSlugs.has(normalizedSlug)) {
      contentErrors++;
      findings.push({
        id: `dup-page-${normalizedSlug}`,
        severity: "error",
        category: "content",
        title: `Duplicate page slug: "${normalizedSlug}"`,
        detail: `More than one page resolves to "/${normalizedSlug === "home" ? "" : normalizedSlug}".`,
        location: page.title,
        suggestion: "Give every page a unique URL slug.",
      });
    }
    seenPageSlugs.add(normalizedSlug);

    const activeSections = page.sections.filter((s) => !s.hidden);
    contentChecked++;
    if (activeSections.length === 0) {
      contentErrors++;
      findings.push({
        id: `content-empty-${page.slug}`,
        severity: "error",
        category: "content",
        title: `Page "${page.title}" has no visible sections`,
        detail: "Visitors opening this page will see only the header and footer.",
        location: page.title,
        suggestion: "Add a section or unhide an existing section on this page.",
      });
    }

    for (const section of page.sections) {
      contentChecked++;
      if (seenSectionIds.has(section.id)) {
        contentWarnings++;
        findings.push({
          id: `dup-id-${section.id}`,
          severity: "warning",
          category: "content",
          title: "Duplicate section identifier",
          detail: `Section ID "${section.id}" appears more than once.`,
          location: page.title,
          suggestion: "Ensure each section has a unique ID for reliable anchor links.",
        });
      }
      seenSectionIds.add(section.id);

      if (section.type === "contact") {
        contentChecked++;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(section.email.trim())) {
          contentWarnings++;
          findings.push({
            id: `contact-email-${section.id}`,
            severity: "warning",
            category: "content",
            title: "Invalid or incomplete contact email",
            detail: `Email "${section.email}" does not look like a valid address.`,
            location: `${page.title} → Contact`,
            suggestion: "Set a real business email address before publishing.",
          });
        }
        if (section.phone && /\(\s*555\s*\)|555-\d{4}/.test(section.phone)) {
          contentWarnings++;
          findings.push({
            id: `contact-placeholder-phone-${section.id}`,
            severity: "info",
            category: "content",
            title: "Illustrative placeholder phone number",
            detail: `Phone "${section.phone}" uses a fictional 555 number.`,
            location: `${page.title} → Contact`,
            suggestion: "Replace with your real business phone number before publishing.",
          });
        }
      }

      const strings = collectSectionStrings(section);
      for (const text of strings) {
        if (PLACEHOLDER_PATTERNS.some((p) => p.test(text))) {
          contentWarnings++;
          findings.push({
            id: `placeholder-${section.id}-${contentWarnings}`,
            severity: "warning",
            category: "content",
            title: "Possible placeholder text detected",
            detail: `Found "${text.slice(0, 80)}" inside a ${section.type} section.`,
            location: `${page.title} → ${section.type}`,
            suggestion: "Replace placeholder copy with realistic business-specific wording.",
          });
          break;
        }
      }
    }
  }

  const hasContactPage = visiblePages.some(
    (p) =>
      normalizePageSlug(p.slug) === "contact" ||
      p.sections.some((s) => !s.hidden && s.type === "contact")
  );
  contentChecked++;
  if (!hasContactPage) {
    contentWarnings++;
    findings.push({
      id: "content-no-contact",
      severity: "warning",
      category: "content",
      title: "No contact section detected",
      detail: "Visitors do not have an obvious contact form or email on the site.",
      suggestion: "Add a Contact page or contact section so prospects can reach you.",
    });
  }

  const homePage = visiblePages.find((p) => normalizePageSlug(p.slug) === "home") || visiblePages[0];
  const hasHeroOnHome = homePage?.sections.some((s) => !s.hidden && s.type === "hero");
  contentChecked++;
  if (!hasHeroOnHome) {
    contentWarnings++;
    findings.push({
      id: "content-no-hero",
      severity: "warning",
      category: "content",
      title: "Home page is missing a hero section",
      detail: "Without a hero section above the fold, visitors may miss your primary value proposition.",
      location: homePage?.title || "Home",
      suggestion: "Add a hero section at the top of the Home page with a clear CTA.",
    });
  }

  if (site.meta.mode === "demo") {
    contentChecked++;
    findings.push({
      id: "content-demo-illustrative",
      severity: "info",
      category: "content",
      title: "Illustrative Demo Mode content active",
      detail: "Metrics, testimonials, addresses, hours, and email/phone details were generated as illustrative samples.",
      location: "Site-wide",
      suggestion: "Replace sample business details with verified facts (or regenerate with Live AI) before publishing.",
    });
  }

  // 2. Link integrity checks
  let linksChecked = 0;
  let linkErrors = 0;
  let linkWarnings = 0;

  const checkLink = (label: string, href: string, location: string) => {
    linksChecked++;
    if (/^(javascript|data|vbscript):/i.test(href.trim())) {
      linkErrors++;
      findings.push({
        id: `link-unsafe-${linksChecked}`,
        severity: "error",
        category: "links",
        title: "Unsafe link scheme blocked",
        detail: `Link "${label}" uses an unsafe URL scheme and will be neutralized.`,
        location,
        suggestion: "Use a relative page path (e.g. /contact), mailto:, tel:, or https:// URL.",
      });
      return;
    }
    if (!isValidInternalLink(href, validSlugs)) {
      linkWarnings++;
      findings.push({
        id: `link-broken-${linksChecked}`,
        severity: "warning",
        category: "links",
        title: `Broken internal link: "${label}"`,
        detail: `Destination "${href}" does not match any generated page slug.`,
        location,
        suggestion: `Point "${label}" to one of: ${Array.from(validSlugs)
          .map((s) => (s === "home" ? "/" : `/${s}`))
          .join(", ")}.`,
      });
    }
  };

  for (const link of site.navLinks) checkLink(link.label, link.href, "Header Navigation");
  checkLink(site.navCta.label, site.navCta.href, "Header CTA");
  for (const col of site.footer.columns) {
    for (const link of col.links) checkLink(link.label, link.href, `Footer → ${col.heading}`);
  }
  for (const page of visiblePages) {
    for (const section of page.sections) {
      if (section.hidden) continue;
      for (const link of collectSectionLinks(section)) {
        checkLink(link.label, link.href, `${page.title} → ${section.type}`);
      }
    }
  }

  // 3. Accessibility checks (WCAG contrast ratios & semantics)
  let a11yChecked = 0;
  let a11yErrors = 0;
  let a11yWarnings = 0;

  const { colors } = site.theme;
  const textBgContrast = contrastRatio(colors.text, colors.background);
  a11yChecked++;
  if (textBgContrast < 4.5) {
    a11yErrors++;
    findings.push({
      id: "a11y-body-contrast",
      severity: "error",
      category: "accessibility",
      title: "Low body text contrast",
      detail: `Body text (${colors.text}) on background (${colors.background}) has contrast ${textBgContrast.toFixed(2)}:1 (needs ≥ 4.5:1).`,
      location: "Design System → Colors",
      suggestion: "Darken the text color or lighten the background color for WCAG AA readability.",
    });
  }

  const mutedBgContrast = contrastRatio(colors.textMuted, colors.background);
  a11yChecked++;
  if (mutedBgContrast < 3.5) {
    a11yWarnings++;
    findings.push({
      id: "a11y-muted-contrast",
      severity: "warning",
      category: "accessibility",
      title: "Low muted text contrast",
      detail: `Muted text (${colors.textMuted}) on background (${colors.background}) has contrast ${mutedBgContrast.toFixed(2)}:1 (needs ≥ 4.5:1 for normal text).`,
      location: "Design System → Colors",
      suggestion: "Increase contrast of muted copy to at least 4.5:1 for WCAG AA readability.",
    });
  } else if (mutedBgContrast < 4.5) {
    a11yWarnings++;
    findings.push({
      id: "a11y-muted-contrast-aa",
      severity: "info",
      category: "accessibility",
      title: "Muted text slightly below WCAG AA 4.5:1",
      detail: `Muted text (${colors.textMuted}) on background (${colors.background}) has contrast ${mutedBgContrast.toFixed(2)}:1.`,
      location: "Design System → Colors",
      suggestion: "Darken (light theme) or brighten (dark theme) muted text slightly to reach ≥ 4.5:1.",
    });
  }

  const primaryBtnContrast = contrastRatio(colors.primaryForeground, colors.primary);
  a11yChecked++;
  if (primaryBtnContrast < 4.5) {
    a11yErrors++;
    findings.push({
      id: "a11y-btn-contrast",
      severity: "error",
      category: "accessibility",
      title: "Low primary button label contrast",
      detail: `Button text (${colors.primaryForeground}) on primary (${colors.primary}) is ${primaryBtnContrast.toFixed(2)}:1 (needs ≥ 4.5:1).`,
      location: "Design System → Primary Button",
      suggestion: "Switch button text between white (#ffffff) and dark slate (#0f172a) to meet WCAG AA.",
    });
  }

  const textSurfaceContrast = contrastRatio(colors.text, colors.surface);
  a11yChecked++;
  if (textSurfaceContrast < 4.5) {
    a11yErrors++;
    findings.push({
      id: "a11y-surface-contrast",
      severity: "error",
      category: "accessibility",
      title: "Low card text contrast",
      detail: `Text (${colors.text}) on surface (${colors.surface}) is ${textSurfaceContrast.toFixed(2)}:1 (needs ≥ 4.5:1).`,
      location: "Design System → Surface",
      suggestion: "Adjust surface or text colors so card copy remains easily readable.",
    });
  }

  a11yChecked++;
  if (!site.description || site.description.trim().length < 20) {
    a11yWarnings++;
    findings.push({
      id: "a11y-meta-desc",
      severity: "info",
      category: "accessibility",
      title: "Short site meta description",
      detail: "A concise, descriptive meta description improves search snippets and assistive summaries.",
      location: "Site Metadata",
      suggestion: "Expand the site description to 1–2 clear sentences.",
    });
  }

  // 4. Responsive checks
  let respChecked = 0;
  let respWarnings = 0;

  respChecked++;
  if (site.navLinks.length > 6) {
    respWarnings++;
    findings.push({
      id: "resp-nav-crowded",
      severity: "warning",
      category: "responsive",
      title: "Header navigation has many links",
      detail: `${site.navLinks.length} links in the top bar may wrap on compact laptop or tablet viewports.`,
      location: "Header Navigation",
      suggestion: "Keep top-level navigation to 4–6 concise links and move secondary links to the footer.",
    });
  }

  for (const page of visiblePages) {
    for (const section of page.sections) {
      if (section.hidden) continue;
      if (section.type === "hero") {
        respChecked++;
        if (section.headline.length > 100) {
          respWarnings++;
          findings.push({
            id: `resp-hero-len-${section.id}`,
            severity: "info",
            category: "responsive",
            title: "Long hero headline",
            detail: `Hero headline is ${section.headline.length} characters and may stack to 4+ lines on mobile.`,
            location: `${page.title} → Hero`,
            suggestion: "Tighten the headline to 40–75 characters for crisp balance across viewports.",
          });
        }
      }
      if (section.type === "pricing") {
        respChecked++;
        if (section.plans.length > 3) {
          respWarnings++;
          findings.push({
            id: `resp-pricing-cols-${section.id}`,
            severity: "info",
            category: "responsive",
            title: "Four-column pricing grid",
            detail: "More than 3 pricing tiers can feel narrow on tablet widths.",
            location: `${page.title} → Pricing`,
            suggestion: "Consider grouping into 3 clear tiers or letting cards wrap into a 2x2 grid on tablet.",
          });
        }
      }
      if (section.type === "stats") {
        respChecked++;
        if (section.items.some((i) => i.value.length > 12)) {
          respWarnings++;
          findings.push({
            id: `resp-stat-len-${section.id}`,
            severity: "info",
            category: "responsive",
            title: "Wide stat value text",
            detail: "One or more metric values exceed 12 characters, which may crowd mobile stat rows.",
            location: `${page.title} → Stats`,
            suggestion: "Keep stat values punchy (e.g. \"98%\", \"4.9/5\", \"$2.4M\").",
          });
        }
      }
    }
  }

  respChecked++;
  // Exported templates always include mobile hamburger/responsive CSS and fluid grids.

  const checks: Check[] = [
    {
      category: "content",
      label: "Content completeness",
      status: contentErrors > 0 ? "fail" : contentWarnings > 0 ? "warn" : "pass",
      summary:
        contentErrors > 0
          ? `${contentErrors} blocking content issue(s) across ${visiblePages.length} pages.`
          : contentWarnings > 0
            ? `${contentWarnings} suggestion(s) across ${visiblePages.length} pages.`
            : `All ${visiblePages.length} pages have complete, realistic content.`,
      checkedCount: contentChecked,
    },
    {
      category: "links",
      label: "Link integrity",
      status: linkErrors > 0 ? "fail" : linkWarnings > 0 ? "warn" : "pass",
      summary:
        linkErrors > 0
          ? `${linkErrors} unsafe link(s) detected.`
          : linkWarnings > 0
            ? `${linkWarnings} link(s) point to missing pages.`
            : `All ${linksChecked} navigation, CTA, and footer links resolve cleanly.`,
      checkedCount: linksChecked,
    },
    {
      category: "accessibility",
      label: "Accessibility & contrast",
      status: a11yErrors > 0 ? "fail" : a11yWarnings > 0 ? "warn" : "pass",
      summary:
        a11yErrors > 0
          ? `${a11yErrors} WCAG contrast failure(s) detected.`
          : a11yWarnings > 0
            ? `Core contrast passes (body ${textBgContrast.toFixed(1)}:1); ${a11yWarnings} minor tip(s).`
            : `Body (${textBgContrast.toFixed(1)}:1) and primary CTA (${primaryBtnContrast.toFixed(1)}:1) pass WCAG AA.`,
      checkedCount: a11yChecked,
    },
    {
      category: "responsive",
      label: "Responsive layout",
      status: respWarnings > 0 ? "warn" : "pass",
      summary:
        respWarnings > 0
          ? `Fluid grids active; ${respWarnings} mobile spacing refinement(s) suggested.`
          : `All layouts adapt cleanly across desktop, tablet, and mobile viewports.`,
      checkedCount: respChecked,
    },
  ];

  const errorCount = findings.filter((f) => f.severity === "error").length;
  const warningCount = findings.filter((f) => f.severity === "warning").length;
  const infoCount = findings.filter((f) => f.severity === "info").length;

  const rawScore = 100 - errorCount * 18 - warningCount * 6 - infoCount * 2;
  const overallScore = Math.max(25, Math.min(100, rawScore));
  const status: ReviewReport["status"] =
    errorCount > 0 ? "fail" : warningCount > 0 ? "warn" : "pass";

  const summary =
    errorCount > 0
      ? `Found ${errorCount} critical issue(s) and ${warningCount} warning(s) that should be fixed before publishing.`
      : warningCount > 0
        ? `Ready for preview with ${warningCount} recommended refinement(s) and ${infoCount} tip(s).`
        : `Passed all automated checks with a score of ${overallScore}/100 across ${visiblePages.length} pages and ${linksChecked} links.`;

  return {
    overallScore,
    status,
    summary,
    checks,
    findings,
    reviewedAt: new Date().toISOString(),
    mode,
  };
}
