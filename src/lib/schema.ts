import { z } from "zod";

export const WebsiteTypeSchema = z.enum([
  "saas",
  "agency",
  "restaurant",
  "portfolio",
  "consulting",
  "ecommerce",
  "wellness",
  "education",
  "real-estate",
  "event",
  "nonprofit",
  "other",
]);

export type WebsiteType = z.infer<typeof WebsiteTypeSchema>;

export const VisualStyleSchema = z.enum([
  "editorial-minimal",
  "modern-tech",
  "warm-artisan",
  "bold-studio",
  "luxury-dark",
  "clean-corporate",
]);

export type VisualStyle = z.infer<typeof VisualStyleSchema>;

export const PageOptionSchema = z.enum([
  "home",
  "about",
  "services",
  "products",
  "pricing",
  "portfolio",
  "faq",
  "contact",
]);

export type PageOption = z.infer<typeof PageOptionSchema>;

export const BriefSchema = z.object({
  businessDescription: z
    .string()
    .trim()
    .min(12, "Please describe your business or website in at least 12 characters.")
    .max(2000, "Business description must be under 2,000 characters."),
  businessName: z.string().trim().max(80).optional().default(""),
  websiteType: WebsiteTypeSchema.optional().default("other"),
  visualStyle: VisualStyleSchema.optional().default("modern-tech"),
  primaryColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Primary color must be a valid hex color (e.g. #2563eb).")
    .optional(),
  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Accent color must be a valid hex color (e.g. #0f766e).")
    .optional(),
  requiredPages: z.array(PageOptionSchema).max(8).optional().default([]),
  targetAudience: z.string().trim().max(300).optional().default(""),
});

export type Brief = z.infer<typeof BriefSchema>;

export const SectionTypeSchema = z.enum([
  "hero",
  "features",
  "services",
  "about",
  "stats",
  "testimonials",
  "pricing",
  "portfolio",
  "team",
  "faq",
  "cta",
  "contact",
]);

export type SectionType = z.infer<typeof SectionTypeSchema>;

export const SafeLinkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  href: z.string().trim().min(1).max(200),
});

export type SafeLink = z.infer<typeof SafeLinkSchema>;

export const PlannerPageSchema = z.object({
  slug: z.string().trim().min(1).max(60),
  title: z.string().trim().min(1).max(60),
  purpose: z.string().trim().min(1).max(240),
  sections: z
    .array(
      z.object({
        type: SectionTypeSchema,
        heading: z.string().trim().min(1).max(120),
        goal: z.string().trim().min(1).max(200),
      })
    )
    .min(1)
    .max(10),
});

export const PlannerOutputSchema = z.object({
  brandName: z.string().trim().min(1).max(80),
  tagline: z.string().trim().min(1).max(160),
  industry: z.string().trim().min(1).max(80),
  tone: z.string().trim().min(1).max(120),
  targetAudience: z.string().trim().min(1).max(240),
  primaryCta: SafeLinkSchema,
  pages: z.array(PlannerPageSchema).min(2).max(8),
  rationale: z.string().trim().min(1).max(500),
});

export type PlannerOutput = z.infer<typeof PlannerOutputSchema>;

const HexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const DesignSystemSchema = z.object({
  styleName: z.string().trim().min(1).max(80),
  themeMode: z.enum(["light", "dark"]),
  colors: z.object({
    background: HexColorSchema,
    surface: HexColorSchema,
    surfaceMuted: HexColorSchema,
    text: HexColorSchema,
    textMuted: HexColorSchema,
    primary: HexColorSchema,
    primaryForeground: HexColorSchema,
    accent: HexColorSchema,
    border: HexColorSchema,
  }),
  typography: z.object({
    headingFont: z.enum(["sans", "serif", "display", "mono"]),
    bodyFont: z.enum(["sans", "serif"]),
    headingTracking: z.enum(["tight", "normal", "wide"]),
    scale: z.enum(["compact", "balanced", "editorial"]),
  }),
  spacing: z.object({
    density: z.enum(["compact", "balanced", "airy"]),
    radius: z.enum(["sharp", "soft", "pill"]),
  }),
  buttonStyle: z.enum(["solid", "outline", "pill"]),
  visualDirection: z.string().trim().min(1).max(500),
});

export type DesignSystem = z.infer<typeof DesignSystemSchema>;

export const IconNameSchema = z.enum([
  "sparkles",
  "shield",
  "zap",
  "layers",
  "compass",
  "globe",
  "clock",
  "award",
  "users",
  "heart",
  "trending",
  "check",
  "palette",
  "code",
  "star",
  "map-pin",
  "leaf",
  "book",
  "briefcase",
  "message",
]);

export type IconName = z.infer<typeof IconNameSchema>;

const HeroSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("hero"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  headline: z.string().min(1).max(160),
  subheadline: z.string().min(1).max(400),
  primaryCta: SafeLinkSchema,
  secondaryCta: SafeLinkSchema.optional(),
  layout: z.enum(["split", "centered", "editorial"]).default("split"),
  visualStyle: z.enum(["cards", "metrics", "editorial-frame", "showcase"]).default("cards"),
  highlightStats: z
    .array(
      z.object({
        value: z.string().min(1).max(32),
        label: z.string().min(1).max(60),
      })
    )
    .max(4)
    .optional(),
});

const FeaturesSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("features"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  heading: z.string().min(1).max(140),
  description: z.string().max(320).optional(),
  columns: z.enum(["2", "3"]).default("3"),
  items: z
    .array(
      z.object({
        icon: IconNameSchema.default("sparkles"),
        title: z.string().min(1).max(80),
        description: z.string().min(1).max(260),
      })
    )
    .min(2)
    .max(6),
});

const ServicesSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("services"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  heading: z.string().min(1).max(140),
  description: z.string().max(320).optional(),
  items: z
    .array(
      z.object({
        tag: z.string().max(40).optional(),
        title: z.string().min(1).max(90),
        description: z.string().min(1).max(280),
        priceHint: z.string().max(50).optional(),
        highlights: z.array(z.string().min(1).max(80)).max(5).optional(),
      })
    )
    .min(2)
    .max(8),
});

const AboutSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("about"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  heading: z.string().min(1).max(140),
  paragraphs: z.array(z.string().min(1).max(500)).min(1).max(4),
  highlights: z
    .array(
      z.object({
        label: z.string().min(1).max(60),
        value: z.string().min(1).max(60),
      })
    )
    .max(4)
    .optional(),
  cta: SafeLinkSchema.optional(),
});

const StatsSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("stats"),
  hidden: z.boolean().optional(),
  heading: z.string().max(120).optional(),
  items: z
    .array(
      z.object({
        value: z.string().min(1).max(30),
        label: z.string().min(1).max(70),
        detail: z.string().max(120).optional(),
      })
    )
    .min(2)
    .max(4),
});

const TestimonialsSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("testimonials"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  heading: z.string().min(1).max(140),
  items: z
    .array(
      z.object({
        quote: z.string().min(1).max(400),
        author: z.string().min(1).max(80),
        role: z.string().min(1).max(80),
        company: z.string().max(80).optional(),
      })
    )
    .min(1)
    .max(6),
});

const PricingSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("pricing"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  heading: z.string().min(1).max(140),
  description: z.string().max(320).optional(),
  plans: z
    .array(
      z.object({
        name: z.string().min(1).max(60),
        price: z.string().min(1).max(40),
        period: z.string().max(40).optional(),
        description: z.string().min(1).max(200),
        features: z.array(z.string().min(1).max(100)).min(2).max(8),
        ctaLabel: z.string().min(1).max(40),
        ctaHref: z.string().min(1).max(160),
        highlighted: z.boolean().optional(),
      })
    )
    .min(2)
    .max(4),
});

const PortfolioSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("portfolio"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  heading: z.string().min(1).max(140),
  description: z.string().max(320).optional(),
  items: z
    .array(
      z.object({
        category: z.string().min(1).max(50),
        title: z.string().min(1).max(90),
        summary: z.string().min(1).max(260),
        outcome: z.string().max(80).optional(),
        tone: z.enum(["primary", "accent", "neutral", "warm"]).default("primary"),
      })
    )
    .min(2)
    .max(6),
});

const TeamSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("team"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  heading: z.string().min(1).max(140),
  description: z.string().max(320).optional(),
  members: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        role: z.string().min(1).max(80),
        bio: z.string().min(1).max(220),
        initials: z.string().min(1).max(3),
      })
    )
    .min(2)
    .max(6),
});

const FaqSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("faq"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  heading: z.string().min(1).max(140),
  items: z
    .array(
      z.object({
        question: z.string().min(1).max(180),
        answer: z.string().min(1).max(500),
      })
    )
    .min(2)
    .max(8),
});

const CtaSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("cta"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  heading: z.string().min(1).max(140),
  description: z.string().min(1).max(300),
  primaryCta: SafeLinkSchema,
  secondaryCta: SafeLinkSchema.optional(),
});

const ContactSectionSchema = z.object({
  id: z.string().min(1).max(60),
  type: z.literal("contact"),
  hidden: z.boolean().optional(),
  eyebrow: z.string().max(80).optional(),
  heading: z.string().min(1).max(140),
  description: z.string().min(1).max(300),
  email: z.string().min(1).max(120),
  phone: z.string().max(60).optional(),
  address: z.string().max(200).optional(),
  hours: z.string().max(120).optional(),
  formHeading: z.string().min(1).max(80).default("Send a message"),
  formSubmitLabel: z.string().min(1).max(50).default("Send inquiry"),
  inquiryTopics: z.array(z.string().min(1).max(60)).max(6).optional(),
});

export const SectionSchema = z.discriminatedUnion("type", [
  HeroSectionSchema,
  FeaturesSectionSchema,
  ServicesSectionSchema,
  AboutSectionSchema,
  StatsSectionSchema,
  TestimonialsSectionSchema,
  PricingSectionSchema,
  PortfolioSectionSchema,
  TeamSectionSchema,
  FaqSectionSchema,
  CtaSectionSchema,
  ContactSectionSchema,
]);

export type Section = z.infer<typeof SectionSchema>;

export const SitePageSchema = z.object({
  id: z.string().min(1).max(60),
  slug: z.string().min(1).max(60),
  title: z.string().min(1).max(60),
  description: z.string().min(1).max(200),
  showInNav: z.boolean().default(true),
  sections: z.array(SectionSchema).min(1).max(12),
});

export type SitePage = z.infer<typeof SitePageSchema>;

export const SiteDocumentSchema = z.object({
  siteName: z.string().min(1).max(80),
  tagline: z.string().min(1).max(160),
  logoInitials: z.string().min(1).max(3),
  description: z.string().min(1).max(300),
  domainHint: z.string().min(1).max(80),
  theme: DesignSystemSchema,
  navLinks: z.array(SafeLinkSchema).min(1).max(8),
  navCta: SafeLinkSchema,
  footer: z.object({
    summary: z.string().min(1).max(240),
    columns: z
      .array(
        z.object({
          heading: z.string().min(1).max(60),
          links: z.array(SafeLinkSchema).min(1).max(6),
        })
      )
      .min(1)
      .max(4),
    copyright: z.string().min(1).max(120),
    socialLabels: z.array(z.string().min(1).max(30)).max(5).optional(),
  }),
  pages: z.array(SitePageSchema).min(1).max(8),
  meta: z.object({
    mode: z.enum(["live", "demo"]),
    provider: z.string().optional(),
    model: z.string().optional(),
    updatedAt: z.string(),
  }),
});

export type SiteDocument = z.infer<typeof SiteDocumentSchema>;

export const ReviewCheckSchema = z.object({
  category: z.enum(["content", "links", "accessibility", "responsive"]),
  label: z.string(),
  status: z.enum(["pass", "warn", "fail"]),
  summary: z.string(),
  checkedCount: z.number().int().nonnegative(),
});

export const ReviewFindingSchema = z.object({
  id: z.string(),
  severity: z.enum(["error", "warning", "info"]),
  category: z.enum(["content", "links", "accessibility", "responsive"]),
  title: z.string(),
  detail: z.string(),
  location: z.string().optional(),
  suggestion: z.string(),
});

export const ReviewReportSchema = z.object({
  overallScore: z.number().min(0).max(100),
  status: z.enum(["pass", "warn", "fail"]),
  summary: z.string(),
  checks: z.array(ReviewCheckSchema),
  findings: z.array(ReviewFindingSchema),
  reviewedAt: z.string(),
  mode: z.enum(["live", "demo"]),
});

export type ReviewReport = z.infer<typeof ReviewReportSchema>;

export interface GeneratedFile {
  path: string;
  language: "html" | "css" | "tsx" | "ts" | "json" | "md";
  description: string;
  content: string;
}

export type AgentId = "planner" | "design" | "developer" | "reviewer";
export type AgentStatus = "idle" | "running" | "completed" | "failed";

export interface AgentStepState {
  id: AgentId;
  name: string;
  role: string;
  status: AgentStatus;
  summary: string;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  error?: string;
  mode?: "live" | "demo";
}

export interface EditHistoryEntry {
  id: string;
  prompt: string;
  summary: string;
  changes: string[];
  timestamp: string;
  mode: "live" | "demo";
}

export interface ProjectRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  mode: "live" | "demo";
  requestedMode?: "live" | "demo";
  provider?: string;
  model?: string;
  brief: Brief;
  plan?: PlannerOutput;
  design?: DesignSystem;
  site?: SiteDocument;
  review?: ReviewReport;
  agents: Record<AgentId, AgentStepState>;
  editHistory: EditHistoryEntry[];
  isSample?: boolean;
}

export interface AIStatusResponse {
  mode: "live" | "demo";
  provider: string | null;
  model: string | null;
  label: string;
  message: string;
}
