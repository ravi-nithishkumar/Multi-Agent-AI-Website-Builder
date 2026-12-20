import type { PageOption, VisualStyle, WebsiteType, Brief, AgentId, AgentStepState } from "./schema";

export const WEBSITE_TYPES: { value: WebsiteType; label: string; description: string }[] = [
  { value: "saas", label: "SaaS / Software", description: "Product landing, pricing & features" },
  { value: "agency", label: "Agency / Studio", description: "Services, case studies & team" },
  { value: "restaurant", label: "Restaurant / Cafe", description: "Menu highlights, story & reservations" },
  { value: "portfolio", label: "Portfolio / Creator", description: "Selected work, bio & inquiries" },
  { value: "consulting", label: "Consulting", description: "Advisory expertise, proof & booking" },
  { value: "ecommerce", label: "Store / Brand", description: "Products, craft story & FAQ" },
  { value: "wellness", label: "Health & Wellness", description: "Programs, practitioners & sessions" },
  { value: "education", label: "Education / Course", description: "Curriculum, outcomes & enrollment" },
  { value: "real-estate", label: "Real Estate", description: "Listings, advisory & neighborhoods" },
  { value: "event", label: "Event / Conference", description: "Schedule, speakers & passes" },
  { value: "nonprofit", label: "Nonprofit", description: "Mission, impact & ways to help" },
  { value: "other", label: "Auto-detect / Custom", description: "Automatically match your business description" },
];

export const VISUAL_STYLES: {
  value: VisualStyle;
  label: string;
  description: string;
  swatch: string[];
  themeMode: "light" | "dark";
}[] = [
  {
    value: "modern-tech",
    label: "Modern Tech",
    description: "Crisp sans-serif, subtle depth, confident indigo accents",
    swatch: ["#ffffff", "#0f172a", "#4f46e5"],
    themeMode: "light",
  },
  {
    value: "editorial-minimal",
    label: "Editorial Minimal",
    description: "Refined serif headlines, generous whitespace, calm neutrals",
    swatch: ["#faf9f6", "#1c1917", "#b45309"],
    themeMode: "light",
  },
  {
    value: "warm-artisan",
    label: "Warm Artisan",
    description: "Tactile ivory tones, terracotta & forest accents, approachable copy",
    swatch: ["#fdf8f3", "#292524", "#c2410c"],
    themeMode: "light",
  },
  {
    value: "bold-studio",
    label: "Bold Studio",
    description: "High-contrast geometry, sharp edges, expressive type",
    swatch: ["#f8fafc", "#09090b", "#0d9488"],
    themeMode: "light",
  },
  {
    value: "luxury-dark",
    label: "Luxury Dark",
    description: "Obsidian surfaces, warm champagne highlights, refined contrast",
    swatch: ["#0b0f14", "#f8fafc", "#d4a359"],
    themeMode: "dark",
  },
  {
    value: "clean-corporate",
    label: "Clean Corporate",
    description: "Structured grids, trustworthy navy & slate, clear hierarchy",
    swatch: ["#ffffff", "#0f172a", "#1d4ed8"],
    themeMode: "light",
  },
];

export const COLOR_PALETTES: {
  name: string;
  primary: string;
  accent: string;
}[] = [
  { name: "Cobalt", primary: "#2563eb", accent: "#0ea5e9" },
  { name: "Indigo", primary: "#4f46e5", accent: "#06b6d4" },
  { name: "Emerald", primary: "#059669", accent: "#0f766e" },
  { name: "Terracotta", primary: "#c2410c", accent: "#d97706" },
  { name: "Rose", primary: "#be123c", accent: "#9333ea" },
  { name: "Obsidian", primary: "#18181b", accent: "#2563eb" },
  { name: "Forest", primary: "#166534", accent: "#ca8a04" },
  { name: "Gold", primary: "#b45309", accent: "#0f766e" },
];

export const PAGE_OPTIONS: { value: PageOption; label: string }[] = [
  { value: "home", label: "Home" },
  { value: "about", label: "About" },
  { value: "services", label: "Services" },
  { value: "products", label: "Products" },
  { value: "pricing", label: "Pricing" },
  { value: "portfolio", label: "Work / Portfolio" },
  { value: "faq", label: "FAQ" },
  { value: "contact", label: "Contact" },
];

export const SAMPLE_BRIEFS: { label: string; brief: Brief }[] = [
  {
    label: "B2B SaaS · Analytics",
    brief: {
      businessName: "Northbeam Analytics",
      businessDescription:
        "A calm revenue intelligence platform for B2B SaaS founders and finance teams. Connects Stripe, HubSpot, and spreadsheets in two minutes to forecast churn, expansion MRR, and cash runway without messy dashboards.",
      websiteType: "saas",
      visualStyle: "modern-tech",
      primaryColor: "#4f46e5",
      accentColor: "#0ea5e9",
      requiredPages: ["home", "about", "services", "pricing", "contact"],
      targetAudience: "Seed to Series B SaaS founders, CFOs, and RevOps leads",
    },
  },
  {
    label: "Artisan Bakery & Cafe",
    brief: {
      businessName: "Hearth & Crumb",
      businessDescription:
        "A neighborhood sourdough bakery and specialty coffee bar in Portland baking naturally leavened loaves, seasonal viennoiserie, and hosting weekend bread workshops with stone-milled local grain.",
      websiteType: "restaurant",
      visualStyle: "warm-artisan",
      primaryColor: "#c2410c",
      accentColor: "#166534",
      requiredPages: ["home", "about", "products", "contact"],
      targetAudience: "Local food lovers, morning commuters, and weekend brunch guests",
    },
  },
  {
    label: "Design & Brand Studio",
    brief: {
      businessName: "Kestrel Studio",
      businessDescription:
        "An independent brand identity and product design studio partnering with climate tech and fintech teams to build clear positioning, bespoke design systems, and high-converting web experiences.",
      websiteType: "agency",
      visualStyle: "editorial-minimal",
      primaryColor: "#18181b",
      accentColor: "#0f766e",
      requiredPages: ["home", "about", "services", "portfolio", "contact"],
      targetAudience: "Founders and VPs of Product launching or rebranding digital products",
    },
  },
  {
    label: "Luxury Architecture",
    brief: {
      businessName: "Vaelor Architects",
      businessDescription:
        "A bespoke residential architecture and interior practice designing quiet, daylight-driven timber and stone homes across coastal California and the Pacific Northwest.",
      websiteType: "portfolio",
      visualStyle: "luxury-dark",
      primaryColor: "#d4a359",
      accentColor: "#94a3b8",
      requiredPages: ["home", "about", "portfolio", "services", "contact"],
      targetAudience: "Discerning homeowners and boutique hospitality developers",
    },
  },
];

export const AGENT_METADATA: Record<AgentId, { name: string; role: string }> = {
  planner: {
    name: "Planner Agent",
    role: "Information architecture, page sitemap & section strategy",
  },
  design: {
    name: "Design Agent",
    role: "Color tokens, typography scale, spacing & visual direction",
  },
  developer: {
    name: "Developer Agent",
    role: "Structured website content, reusable components & files",
  },
  reviewer: {
    name: "Reviewer Agent",
    role: "Quality audit for content, links, accessibility & responsiveness",
  },
};

export function createInitialAgents(): Record<AgentId, AgentStepState> {
  return {
    planner: { id: "planner", ...AGENT_METADATA.planner, status: "idle", summary: "Waiting to start" },
    design: { id: "design", ...AGENT_METADATA.design, status: "idle", summary: "Waiting for Planner Agent" },
    developer: { id: "developer", ...AGENT_METADATA.developer, status: "idle", summary: "Waiting for Design Agent" },
    reviewer: { id: "reviewer", ...AGENT_METADATA.reviewer, status: "idle", summary: "Waiting for Developer Agent" },
  };
}
