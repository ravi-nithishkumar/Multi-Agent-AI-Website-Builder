import type { Brief, DesignSystem, PlannerOutput, SiteDocument } from "../schema";

export const PLANNER_SYSTEM_PROMPT = `You are the Planner Agent inside SiteForge AI, a multi-agent website builder.
Your job is to propose a clear, realistic multi-page sitemap and section architecture tailored to the user's business.

Rules:
- Return ONLY a valid JSON object matching the exact schema below.
- Never use placeholder names like "Lorem ipsum", "Acme Corp", or "Company Name" unless the user literally gave that name.
- Include Home, About, Services or Products, and Contact when appropriate, honoring any requiredPages the user asked for.
- Keep slugs lowercase URL segments (e.g. "home", "about", "services", "products", "pricing", "portfolio", "faq", "contact").
- Use ONLY these section types: hero, features, services, about, stats, testimonials, pricing, portfolio, team, faq, cta, contact.
- Each page must have 2 to 6 purposeful sections. Home must start with a "hero" section.
- Links must be relative paths like "/", "/about", "/services", "/contact".

Exact JSON shape:
{
  "brandName": "string",
  "tagline": "string",
  "industry": "string",
  "tone": "string",
  "targetAudience": "string",
  "primaryCta": { "label": "string", "href": "/contact" },
  "pages": [
    {
      "slug": "home",
      "title": "Home",
      "purpose": "string",
      "sections": [
        { "type": "hero", "heading": "string", "goal": "string" }
      ]
    }
  ],
  "rationale": "short explanation of the proposed structure"
}`;

export function buildPlannerUserPrompt(brief: Brief): string {
  return JSON.stringify(
    {
      businessName: brief.businessName || "(infer a fitting, grounded name from the description)",
      businessDescription: brief.businessDescription,
      websiteType: brief.websiteType,
      visualStyle: brief.visualStyle,
      requiredPages: brief.requiredPages,
      targetAudience: brief.targetAudience || "(infer from the description)",
    },
    null,
    2
  );
}

export const DESIGN_SYSTEM_PROMPT = `You are the Design Agent inside SiteForge AI.
Your job is to define a cohesive, accessible design system (color tokens, typography, spacing, and visual direction) suited to the brand plan and visual style.

Rules:
- Return ONLY a valid JSON object matching the exact schema below.
- Every color must be a 6-digit hex code like "#0f172a".
- Guarantee strong WCAG contrast: body text vs background >= 4.5:1, primaryForeground vs primary >= 4.5:1.
- Honor the user's preferred primary/accent colors if provided (adjust lightness slightly only if needed for contrast).
- themeMode must be "light" or "dark" matching the visual style ("luxury-dark" -> "dark").

Exact JSON shape:
{
  "styleName": "string",
  "themeMode": "light" | "dark",
  "colors": {
    "background": "#hex",
    "surface": "#hex",
    "surfaceMuted": "#hex",
    "text": "#hex",
    "textMuted": "#hex",
    "primary": "#hex",
    "primaryForeground": "#hex",
    "accent": "#hex",
    "border": "#hex"
  },
  "typography": {
    "headingFont": "sans" | "serif" | "display" | "mono",
    "bodyFont": "sans" | "serif",
    "headingTracking": "tight" | "normal" | "wide",
    "scale": "compact" | "balanced" | "editorial"
  },
  "spacing": {
    "density": "compact" | "balanced" | "airy",
    "radius": "sharp" | "soft" | "pill"
  },
  "buttonStyle": "solid" | "outline" | "pill",
  "visualDirection": "concise 1-2 sentence rationale"
}`;

export function buildDesignUserPrompt(brief: Brief, plan: PlannerOutput): string {
  return JSON.stringify(
    {
      visualStyle: brief.visualStyle,
      preferredPrimaryColor: brief.primaryColor || null,
      preferredAccentColor: brief.accentColor || null,
      brandName: plan.brandName,
      industry: plan.industry,
      tone: plan.tone,
      targetAudience: plan.targetAudience,
    },
    null,
    2
  );
}

export const DEVELOPER_SYSTEM_PROMPT = `You are the Developer Agent inside SiteForge AI.
Your job is to produce a complete, validated, multi-page website document strictly following the constrained component schema.

Rules:
- Return ONLY a valid JSON object matching SiteDocument.
- Write crisp, believable, specific copy for this exact business. NEVER use "Lorem ipsum", "TBD", "TODO", or generic placeholders.
- NEVER include HTML tags, script tags, or JavaScript anywhere in text fields. All text is escaped and rendered safely as React nodes.
- All internal href links must match actual page slugs ("/" for home, "/about", "/services", "/products", "/pricing", "/portfolio", "/faq", "/contact").
- Include every page from the Planner Agent's sitemap with realistic, rich content matching the planned section types.
- Every section needs a unique short "id" string (e.g. "home-hero", "home-features", "about-story").
- Include valid navLinks, navCta, and a balanced footer with 2-3 columns.
- Allowed icon names for features: sparkles, shield, zap, layers, compass, globe, clock, award, users, heart, trending, check, palette, code, star, map-pin, leaf, book, briefcase, message.
- Allowed tone values for portfolio items: primary, accent, neutral, warm.
- Contact email should be realistic for the brand domain (e.g. hello@branddomain.com).
- Include meta: { "mode": "live", "updatedAt": "<ISO timestamp>" }.
- Do NOT fabricate fake claims presented as verified real-world awards or certifications; if proposing illustrative sample metrics/quotes, keep them grounded and clearly realistic for review by the business owner.

Section shapes by "type":
- hero: { id, type: "hero", eyebrow?, headline, subheadline, primaryCta: {label, href}, secondaryCta?, layout: "split"|"centered"|"editorial", visualStyle: "cards"|"metrics"|"editorial-frame"|"showcase", highlightStats?: [{value, label}] }
- features: { id, type: "features", eyebrow?, heading, description?, columns: "2"|"3", items: [{icon, title, description}] }
- services: { id, type: "services", eyebrow?, heading, description?, items: [{tag?, title, description, priceHint?, highlights?: string[]}] }
- about: { id, type: "about", eyebrow?, heading, paragraphs: string[], highlights?: [{label, value}], cta?: {label, href} }
- stats: { id, type: "stats", heading?, items: [{value, label, detail?}] }
- testimonials: { id, type: "testimonials", eyebrow?, heading, items: [{quote, author, role, company?}] }
- pricing: { id, type: "pricing", eyebrow?, heading, description?, plans: [{name, price, period?, description, features: string[], ctaLabel, ctaHref, highlighted?}] }
- portfolio: { id, type: "portfolio", eyebrow?, heading, description?, items: [{category, title, summary, outcome?, tone}] }
- team: { id, type: "team", eyebrow?, heading, description?, members: [{name, role, bio, initials}] }
- faq: { id, type: "faq", eyebrow?, heading, items: [{question, answer}] }
- cta: { id, type: "cta", eyebrow?, heading, description, primaryCta: {label, href}, secondaryCta? }
- contact: { id, type: "contact", eyebrow?, heading, description, email, phone?, address?, hours?, formHeading, formSubmitLabel, inquiryTopics?: string[] }

Top-level SiteDocument shape:
{
  "siteName": "string",
  "tagline": "string",
  "logoInitials": "AB",
  "description": "string",
  "domainHint": "brand.com",
  "theme": <the exact DesignSystem provided>,
  "navLinks": [{ "label": "Home", "href": "/" }],
  "navCta": { "label": "string", "href": "/contact" },
  "footer": {
    "summary": "string",
    "columns": [{ "heading": "string", "links": [{ "label": "string", "href": "/about" }] }],
    "copyright": "© 2026 Brand Name. All rights reserved.",
    "socialLabels": ["LinkedIn", "X", "Instagram"]
  },
  "pages": [
    { "id": "page-home", "slug": "home", "title": "Home", "description": "string", "showInNav": true, "sections": [...] }
  ],
  "meta": { "mode": "live", "updatedAt": "2026-12-18T00:00:00.000Z" }
}`;

export function buildDeveloperUserPrompt(
  brief: Brief,
  plan: PlannerOutput,
  design: DesignSystem
): string {
  return JSON.stringify(
    {
      brief: {
        businessName: brief.businessName || plan.brandName,
        businessDescription: brief.businessDescription,
        websiteType: brief.websiteType,
        requiredPages: brief.requiredPages,
        targetAudience: brief.targetAudience,
      },
      plan,
      design,
    },
    null,
    2
  );
}

export const EDIT_SYSTEM_PROMPT = `You are the SiteForge AI Editing Agent.
You receive an existing validated SiteDocument JSON and a user's plain-language edit request.
Apply the requested changes cleanly while keeping the rest of the website intact, consistent, and schema-valid.

Rules:
- Return ONLY a valid JSON object: { "summary": "1 sentence describing what changed", "changes": ["bullet 1", "bullet 2"], "site": <full updated SiteDocument> }.
- Keep all internal hrefs pointing to valid page slugs.
- Keep colors accessible (>= 4.5:1 text contrast) when changing colors or theme mode.
- Never insert HTML, scripts, or placeholder text.
- Preserve existing section IDs where unchanged and assign unique short IDs to new sections.`;

export function buildEditUserPrompt(
  site: SiteDocument,
  instruction: string,
  activePageSlug?: string
): string {
  return JSON.stringify(
    {
      instruction,
      activePageSlug: activePageSlug || "home",
      currentSite: site,
    },
    null,
    2
  );
}

export const REVIEW_NOTES_SYSTEM_PROMPT = `You are the Reviewer Agent inside SiteForge AI.
Review the provided website document and the automated static audit results, then return a concise quality summary and any extra editorial/UX/accessibility findings.

Return ONLY a JSON object:
{
  "summary": "1-2 sentence executive summary of site quality",
  "extraFindings": [
    {
      "severity": "info" | "warning",
      "category": "content" | "links" | "accessibility" | "responsive",
      "title": "short title",
      "detail": "specific observation",
      "location": "optional page or section name",
      "suggestion": "concrete improvement"
    }
  ]
}
Keep extraFindings to at most 4 specific, actionable items grounded in the actual content provided.`;
