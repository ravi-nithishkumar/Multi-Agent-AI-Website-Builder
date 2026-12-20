import type { Section, SiteDocument } from "../schema";
import { createId, getInitials, mixHex, pickReadableForeground, slugify } from "../utils";

const COLOR_MAP: Record<string, string> = {
  blue: "#2563eb",
  cobalt: "#2563eb",
  navy: "#1e3a8a",
  indigo: "#4f46e5",
  purple: "#7c3aed",
  violet: "#6d28d9",
  emerald: "#059669",
  green: "#15803d",
  forest: "#166534",
  teal: "#0d9488",
  cyan: "#0891b2",
  orange: "#c2410c",
  terracotta: "#c2410c",
  amber: "#b45309",
  gold: "#b45309",
  red: "#b91c1c",
  crimson: "#be123c",
  rose: "#be123c",
  pink: "#db2777",
  slate: "#334155",
  charcoal: "#18181b",
  black: "#18181b",
};

/**
 * Deterministic plain-language editor used in Demo Mode.
 * Makes genuine, safe, schema-validated updates to the active SiteDocument.
 */
export function applyDemoEdit(
  current: SiteDocument,
  instruction: string,
  activePageSlug = "home"
): { site: SiteDocument; summary: string; changes: string[]; applied: boolean } {
  const site: SiteDocument = structuredClone(current);
  const lower = instruction.toLowerCase();
  const changes: string[] = [];

  const targetPage =
    site.pages.find((p) => p.slug === activePageSlug) ||
    site.pages.find((p) => p.slug === "home") ||
    site.pages[0];

  // 1. Dark / light mode toggle
  if (/\b(dark mode|dark theme|go dark|make it dark|obsidian)\b/.test(lower)) {
    site.theme.themeMode = "dark";
    site.theme.colors.background = "#0b0f14";
    site.theme.colors.surface = "#121821";
    site.theme.colors.surfaceMuted = "#1a2230";
    site.theme.colors.text = "#f8fafc";
    site.theme.colors.textMuted = "#a8b3c4";
    site.theme.colors.border = "#243041";
    site.theme.colors.primaryForeground = pickReadableForeground(site.theme.colors.primary);
    changes.push("Switched site theme to dark mode with high-contrast text tokens.");
  } else if (/\b(light mode|light theme|go light|make it light|brighter)\b/.test(lower)) {
    site.theme.themeMode = "light";
    site.theme.colors.background = "#ffffff";
    site.theme.colors.surface = "#ffffff";
    site.theme.colors.surfaceMuted = mixHex("#ffffff", site.theme.colors.primary, 0.05);
    site.theme.colors.text = "#0f172a";
    site.theme.colors.textMuted = "#475569";
    site.theme.colors.border = "#e2e8f0";
    site.theme.colors.primaryForeground = pickReadableForeground(site.theme.colors.primary);
    changes.push("Switched site theme to light mode with crisp neutral surfaces.");
  }

  // 2. Color palette changes (named or explicit hex)
  const hexMatch = instruction.match(/#[0-9a-fA-F]{6}/);
  let matchedColor: { name: string; hex: string } | null = null;
  if (hexMatch) {
    matchedColor = { name: hexMatch[0], hex: hexMatch[0] };
  } else {
    for (const [name, hex] of Object.entries(COLOR_MAP)) {
      if (new RegExp(`\\b${name}\\b`).test(lower) && /(color|theme|primary|accent|make|change|switch|use|turn|set)/.test(lower)) {
        matchedColor = { name, hex };
        break;
      }
    }
  }
  if (matchedColor) {
    if (/\baccent\b/.test(lower) && !/\bprimary\b/.test(lower)) {
      site.theme.colors.accent = matchedColor.hex;
      changes.push(`Updated accent color to ${matchedColor.name} (${matchedColor.hex}).`);
    } else {
      site.theme.colors.primary = matchedColor.hex;
      site.theme.colors.primaryForeground = pickReadableForeground(matchedColor.hex);
      if (site.theme.themeMode === "light") {
        site.theme.colors.surfaceMuted = mixHex(site.theme.colors.background, matchedColor.hex, 0.05);
      }
      changes.push(
        `Updated primary brand color to ${matchedColor.name} (${matchedColor.hex}) with accessible foreground contrast.`
      );
    }
  }

  // 3. Typography & button shape
  if (/\b(serif|editorial|classic font|elegant font)\b/.test(lower)) {
    site.theme.typography.headingFont = "serif";
    site.theme.spacing.density = "airy";
    changes.push("Switched headings to serif typography with airy editorial spacing.");
  } else if (/\b(sans|modern font|clean font|geometric)\b/.test(lower)) {
    site.theme.typography.headingFont = "sans";
    changes.push("Switched headings to clean modern sans-serif typography.");
  }

  if (/\b(pill|rounded buttons|round buttons)\b/.test(lower)) {
    site.theme.buttonStyle = "pill";
    site.theme.spacing.radius = "pill";
    changes.push("Updated buttons and accents to rounded pill styling.");
  } else if (/\b(sharp|square corners|brutalist|boxy)\b/.test(lower)) {
    site.theme.buttonStyle = "solid";
    site.theme.spacing.radius = "sharp";
    changes.push("Updated cards and buttons to sharp architectural corners.");
  }

  // 4. Hero layout adjustments
  if (/\b(center|centered)\b/.test(lower) && /\bhero\b/.test(lower)) {
    const hero = targetPage.sections.find((s) => s.type === "hero");
    if (hero && hero.type === "hero") {
      hero.layout = "centered";
      changes.push(`Switched the hero on "${targetPage.title}" to a centered layout.`);
    }
  }

  // 5. Explicit headline rewrite: "change headline to ..."
  const headlineMatch = instruction.match(
    /(?:headline|title)\s+(?:to|should say)\s+["']?([^"'\n]{6,140})["']?/i
  );
  if (headlineMatch) {
    const newHeadline = headlineMatch[1].trim().replace(/[.]+$/, "") + (headlineMatch[1].trim().endsWith("?") ? "" : ".");
    const hero = targetPage.sections.find((s) => s.type === "hero") ||
      site.pages[0]?.sections.find((s) => s.type === "hero");
    if (hero && hero.type === "hero") {
      hero.headline = newHeadline;
      changes.push(`Updated hero headline to "${newHeadline}".`);
    }
  }

  // 6. Rename site: "rename to ..." / "change name to ..."
  const renameMatch = instruction.match(
    /(?:rename(?:\s+the)?(?:\s+site|\s+brand|\s+business)?\s+to|change\s+(?:site|brand|business)\s+name\s+to)\s+["']?([A-Za-z0-9&\s.-]{2,50})["']?/i
  );
  if (renameMatch) {
    const oldName = site.siteName;
    const newName = renameMatch[1].trim();
    site.siteName = newName;
    site.logoInitials = getInitials(newName);
    site.footer.copyright = site.footer.copyright.replace(oldName, newName);
    site.domainHint = `${slugify(newName).replace(/-/g, "")}.com`;
    changes.push(`Renamed brand from "${oldName}" to "${newName}".`);
  }

  const isBakeryOrFood =
    /(bakery|sourdough|pastry|pastries|bread|croissant|cafe|coffee|espresso|restaurant|bistro|kitchen|hospitality|culinary)/i.test(
      `${site.siteName} ${site.tagline} ${site.description}`
    );

  // 7. Add sections
  if (/\badd\b.*\b(faq|frequently asked|questions)\b/.test(lower)) {
    const newFaq: Section = {
      id: createId("faq"),
      type: "faq",
      eyebrow: "FAQ",
      heading: `Common questions about ${site.siteName}`,
      items: isBakeryOrFood
        ? [
            {
              question: "Do you bake fresh every morning?",
              answer: "Yes. Loaves and pastries leave our ovens starting early morning until sellout each open day.",
            },
            {
              question: "Can I pre-order for weekends or events?",
              answer: "Yes. Use our contact form to reserve weekend loaves, pastry boxes, or catering platters in advance.",
            },
            {
              question: "Do you label allergens clearly?",
              answer: "Yes. Our team gladly shares full ingredient and allergen details for every daily bake and drink.",
            },
          ]
        : [
            {
              question: "How quickly can we get started?",
              answer: "Reach out via our contact form and we will reply within one business day with clear next steps.",
            },
            {
              question: "Can options be tailored to our needs?",
              answer: "Yes. We routinely adjust scope, timeline, and details to match your specific goals.",
            },
            {
              question: "What makes your approach different?",
              answer: "Clear communication, transparent expectations, and thoughtful attention to detail from start to finish.",
            },
          ],
    };
    const ctaIdx = targetPage.sections.findIndex((s) => s.type === "cta");
    if (ctaIdx >= 0) targetPage.sections.splice(ctaIdx, 0, newFaq);
    else targetPage.sections.push(newFaq);
    changes.push(`Added an FAQ section to the "${targetPage.title}" page.`);
  }

  if (/\badd\b.*\b(pricing|plans|tiers|menu boxes|boxes)\b/.test(lower)) {
    const contactHref = site.pages.some((p) => p.slug === "contact") ? "/contact" : "/";
    const newPricing: Section = isBakeryOrFood
      ? {
          id: createId("pricing"),
          type: "pricing",
          eyebrow: "Boxes & Catering",
          heading: "Weekly bake boxes & event platters",
          description: `Reserve fresh pickups or custom catering from ${site.siteName} (illustrative sample pricing).`,
          plans: [
            {
              name: "Weekend Morning Box",
              price: "$28",
              period: "/ box",
              description: "One country loaf and two seasonal morning pastries for easy weekends.",
              features: ["Rotating seasonal flavors", "Reserved pickup window", "Add whole-bean coffee"],
              ctaLabel: "Reserve box",
              ctaHref: contactHref,
            },
            {
              name: "Pastry & Coffee Catering",
              price: "From $180",
              period: "/ order",
              description: "Curated platters and hot batch brew for offices, brunches, and celebrations.",
              features: ["Custom dietary labels", "Napkins & cups included", "Morning local delivery"],
              ctaLabel: "Request catering",
              ctaHref: contactHref,
              highlighted: true,
            },
          ],
        }
      : {
          id: createId("pricing"),
          type: "pricing",
          eyebrow: "Pricing",
          heading: "Simple, transparent options",
          description: `Flexible options designed around your needs with ${site.siteName} (illustrative sample pricing).`,
          plans: [
            {
              name: "Essential",
              price: "$199",
              period: "/ month",
              description: "Core support to get started cleanly and reliably.",
              features: ["Initial consultation", "Email support", "Clear deliverables"],
              ctaLabel: "Choose Essential",
              ctaHref: contactHref,
            },
            {
              name: "Pro",
              price: "$499",
              period: "/ month",
              description: "Expanded scope with priority hands-on collaboration.",
              features: ["Priority turnaround", "Custom refinements", "Dedicated check-ins"],
              ctaLabel: "Choose Pro",
              ctaHref: contactHref,
              highlighted: true,
            },
          ],
        };
    const ctaIdx = targetPage.sections.findIndex((s) => s.type === "cta");
    if (ctaIdx >= 0) targetPage.sections.splice(ctaIdx, 0, newPricing);
    else targetPage.sections.push(newPricing);
    changes.push(`Added a Pricing section to the "${targetPage.title}" page.`);
  }

  if (/\badd\b.*\b(testimonial|reviews|social proof)\b/.test(lower)) {
    const newTestimonials: Section = {
      id: createId("testimonials"),
      type: "testimonials",
      eyebrow: isBakeryOrFood ? "Guest notes" : "Testimonials",
      heading: isBakeryOrFood ? "From our neighborhood guests" : "Voices from our customers",
      items: isBakeryOrFood
        ? [
            {
              quote: `The loaves at ${site.siteName} are still warm every morning, and the coffee bar feels like a genuine neighborhood ritual.`,
              author: "Maya Patel",
              role: "Illustrative Guest",
              company: "Local Regular",
            },
            {
              quote: "Ordered pastry platters for our team brunch and every single croissant disappeared in ten minutes.",
              author: "Jonas Lind",
              role: "Illustrative Guest",
              company: "Event Host",
            },
          ]
        : [
            {
              quote: `Working with ${site.siteName} was refreshingly clear from day one. Every detail felt considered and dependable.`,
              author: "Nadia Brooks",
              role: "Illustrative Customer",
              company: "Partner Team",
            },
            {
              quote: "They delivered exactly what we needed without unnecessary complexity. Easily one of our best decisions this year.",
              author: "Trevor Hale",
              role: "Illustrative Customer",
              company: "Local Client",
            },
          ],
    };
    const ctaIdx = targetPage.sections.findIndex((s) => s.type === "cta");
    if (ctaIdx >= 0) targetPage.sections.splice(ctaIdx, 0, newTestimonials);
    else targetPage.sections.push(newTestimonials);
    changes.push(`Added a Testimonials section to the "${targetPage.title}" page.`);
  }

  if (/\badd\b.*\b(stats|metrics|numbers)\b/.test(lower)) {
    const newStats: Section = {
      id: createId("stats"),
      type: "stats",
      items: [
        { value: "4.9/5", label: "Average rating", detail: "Verified feedback" },
        { value: "98%", label: "On-time delivery", detail: "Last 12 months" },
        { value: "24 hr", label: "Response SLA", detail: "Human support" },
      ],
    };
    targetPage.sections.splice(Math.min(1, targetPage.sections.length), 0, newStats);
    changes.push(`Added a Stats highlight band to "${targetPage.title}".`);
  }

  if (/\badd\b.*\b(team|founders|people)\b/.test(lower)) {
    const newTeam: Section = {
      id: createId("team"),
      type: "team",
      eyebrow: "Our team",
      heading: `The people behind ${site.siteName}`,
      members: [
        { name: "Claire Bennett", role: "Founder", bio: "Guides strategy, quality standards, and partner relationships.", initials: "CB" },
        { name: "Marcus Reed", role: "Head of Delivery", bio: "Keeps every project clear, thoughtful, and on schedule.", initials: "MR" },
      ],
    };
    targetPage.sections.push(newTeam);
    changes.push(`Added a Team section to "${targetPage.title}".`);
  }

  // 8. CTA wording update
  const ctaMatch = instruction.match(/(?:cta|button)\s+(?:to|text to|label to)\s+["']?([^"'\n]{2,40})["']?/i);
  if (ctaMatch) {
    const newLabel = ctaMatch[1].trim();
    site.navCta.label = newLabel;
    const hero = targetPage.sections.find((s) => s.type === "hero");
    if (hero && hero.type === "hero") {
      hero.primaryCta.label = newLabel;
    }
    changes.push(`Updated primary call-to-action label to "${newLabel}".`);
  }

  // 9. Tone refresh fallback so every realistic request gives clear feedback
  if (changes.length === 0) {
    if (/\b(bold|punchy|short|tight|concise|confident)\b/.test(lower)) {
      const hero = targetPage.sections.find((s) => s.type === "hero");
      if (hero && hero.type === "hero") {
        hero.headline = `${site.siteName}. Built for clarity and momentum.`;
        changes.push(`Tightened the hero headline on "${targetPage.title}" for a bolder, more concise tone.`);
      }
    } else if (/\b(warm|friendly|welcoming|human|approachable)\b/.test(lower)) {
      const hero = targetPage.sections.find((s) => s.type === "hero");
      if (hero && hero.type === "hero") {
        hero.subheadline = `Welcome to ${site.siteName}—where thoughtful craft meets clear, friendly service tailored around what matters most to you.`;
        changes.push(`Softened hero copy on "${targetPage.title}" for a warmer, more welcoming tone.`);
      }
    } else {
      // Honest demo-mode note when the prompt is too bespoke for deterministic parsing
      return {
        site,
        applied: false,
        summary:
          "Demo Mode supports structured edits like colors, dark/light theme, fonts, renaming, headlines, CTA labels, and adding sections (FAQ, pricing, testimonials, stats, team). Connect an AI API key in .env.local for open-ended copy rewrites.",
        changes: [
          "No destructive changes applied (request requires open-ended LLM rewriting).",
          'Try: "Switch to dark mode", "Use emerald primary color", "Add an FAQ section", or "Change headline to ...".',
        ],
      };
    }
  }

  site.meta = {
    ...site.meta,
    mode: "demo",
    updatedAt: new Date().toISOString(),
  };

  return {
    site,
    applied: true,
    summary: `Applied ${changes.length} update${changes.length === 1 ? "" : "s"} in Demo Mode.`,
    changes,
  };
}
