import type {
  Brief,
  DesignSystem,
  IconName,
  PageOption,
  PlannerOutput,
  Section,
  SiteDocument,
  SitePage,
  VisualStyle,
  WebsiteType,
} from "../schema";
import { getInitials, mixHex, pickReadableForeground, slugify } from "../utils";

function inferWebsiteType(brief: Brief): WebsiteType {
  if (brief.websiteType && brief.websiteType !== "other") return brief.websiteType;
  const text = `${brief.businessName || ""} ${brief.businessDescription}`.toLowerCase();
  if (
    /(bakery|bakeshop|patisserie|sourdough|pastry|pastries|croissant|bread|loaf|loaves|viennoiserie|cafe|coffee|espresso|roastery|tea house|restaurant|bistro|pizzeria|pizza|kitchen|dining|catering|food|bar|deli|gelato|dessert|cake|cupcake|donut|doughnut|brunch)/.test(
      text
    )
  )
    return "restaurant";
  if (/(saas|software|platform|analytics|app|api|cloud|dashboard|automation|ai tool|crm|b2b|startup|developer tool|workflow tool)/.test(text))
    return "saas";
  if (/(agency|branding|marketing|design studio|creative studio|web design|digital agency|ad agency|seo|pr firm|copywriting)/.test(text))
    return "agency";
  if (/(architect|architecture|portfolio|photographer|photography|illustrator|freelance|filmmaker|videographer|writer|interior designer|artist)/.test(text))
    return "portfolio";
  if (/(consult|advisory|strategy|legal|law firm|attorney|lawyer|accounting|cpa|bookkeep|cfo|financial|tax|wealth)/.test(text))
    return "consulting";
  if (/(shop|store|ecommerce|e-commerce|boutique|candles|apparel|clothing|fashion|jewelry|goods|skincare|ceramics|pottery|flowers|florist|furniture|retail|handmade|textile|soap)/.test(text))
    return "ecommerce";
  if (/(yoga|wellness|clinic|dental|dentist|physio|chiro|therapy|therapist|counseling|fitness|gym|pilates|health|medical|spa|salon|barber|massage|nutrition|vet|veterinary)/.test(text))
    return "wellness";
  if (/(course|school|academy|bootcamp|education|tutor|tutoring|coaching|workshop|learning|preschool|music lessons|training)/.test(text))
    return "education";
  if (/(real estate|property|homes|realtor|broker|apartment|housing|rental|mortgage)/.test(text))
    return "real-estate";
  if (/(conference|summit|event|festival|meetup|expo|forum|wedding planner|concert|gala)/.test(text))
    return "event";
  if (/(nonprofit|non-profit|charity|foundation|community|climate|shelter|donate|volunteer|rescue|ngo)/.test(text))
    return "nonprofit";
  return "other";
}

function inferCityFromDescription(description: string): string | null {
  const match = description.match(
    /\bin\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?(?:,\s*[A-Z]{2})?)(?=[.,;!?\s]|$)/
  );
  if (!match) return null;
  const candidate = match[1].trim();
  const skip = /^(The|Our|Your|This|That|Small|Real|Two|Three|Minutes|Seconds|One|Full|Each|Every|Local|Modern|New|High|Low)$/;
  if (skip.test(candidate)) return null;
  return candidate;
}

function inferBrandName(brief: Brief, type: WebsiteType): string {
  if (brief.businessName && brief.businessName.trim().length > 0) {
    return brief.businessName.trim();
  }
  const desc = brief.businessDescription.trim();
  const namedMatch = desc.match(/(?:called|named)\s+["']?([A-Z][A-Za-z0-9&\s-]{1,28})["']?/);
  if (namedMatch) return namedMatch[1].trim();

  const defaults: Record<WebsiteType, string> = {
    saas: "Northbeam",
    agency: "Kestrel Studio",
    restaurant: "Hearth & Table",
    portfolio: "Vaelor Works",
    consulting: "Alder Advisory",
    ecommerce: "Solstice Goods",
    wellness: "Stillwater Wellness",
    education: "Meridian Academy",
    "real-estate": "Harbor & Key",
    event: "Signal Summit",
    nonprofit: "Common Ground",
    other: "Beacon Collective",
  };
  return defaults[type];
}

function summarizeSentence(description: string, maxLen = 140): string {
  const cleaned = description.trim().replace(/\s+/g, " ");
  const firstSentence = cleaned.split(/(?<=[.!?])\s+/)[0] || cleaned;
  if (firstSentence.length <= maxLen) return firstSentence;
  return `${firstSentence.slice(0, maxLen - 1).trim()}…`;
}

function getDomainHint(brandName: string): string {
  const clean = brandName.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `${clean || "siteforge-demo"}.com`;
}

interface DomainCopy {
  industry: string;
  tone: string;
  tagline: string;
  eyebrow: string;
  heroHeadline: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  defaultPages: PageOption[];
  highlightStats: { value: string; label: string }[];
  features: { icon: IconName; title: string; description: string }[];
  services: {
    tag: string;
    title: string;
    description: string;
    priceHint: string;
    highlights: string[];
  }[];
  aboutParagraphs: (name: string, desc: string) => string[];
  aboutHighlights: { label: string; value: string }[];
  stats: { value: string; label: string; detail: string }[];
  testimonials: { quote: string; author: string; role: string; company: string }[];
  pricing: {
    name: string;
    price: string;
    period: string;
    description: string;
    features: string[];
    ctaLabel: string;
    highlighted?: boolean;
  }[];
  portfolio: {
    category: string;
    title: string;
    summary: string;
    outcome: string;
    tone: "primary" | "accent" | "neutral" | "warm";
  }[];
  team: { name: string; role: string; bio: string; initials: string }[];
  faqs: { question: string; answer: string }[];
  ctaHeading: string;
  ctaDescription: string;
  contactAddress: string;
  contactHours: string;
  inquiryTopics: string[];
  productsLabel: "Services" | "Products" | "Menu";
}

const DOMAIN_COPY: Record<WebsiteType, DomainCopy> = {
  saas: {
    industry: "B2B Software",
    tone: "Calm, precise, product-led",
    tagline: "Clarity for fast-moving teams without the dashboard sprawl.",
    eyebrow: "Revenue & operations intelligence",
    heroHeadline: "Turn scattered team data into confident decisions.",
    primaryCta: { label: "Start free trial", href: "/contact" },
    secondaryCta: { label: "Explore pricing", href: "/pricing" },
    defaultPages: ["home", "about", "services", "pricing", "contact"],
    highlightStats: [
      { value: "2 min", label: "Average setup time" },
      { value: "99.98%", label: "Platform uptime" },
      { value: "1,400+", label: "Active teams" },
    ],
    features: [
      {
        icon: "zap",
        title: "Connect in minutes",
        description: "Sync billing, CRM, and spreadsheets with read-only OAuth integrations and zero engineering work.",
      },
      {
        icon: "trending",
        title: "Live forecasting",
        description: "See churn trends, expansion velocity, and cash runway update automatically as deals close.",
      },
      {
        icon: "shield",
        title: "Audit-ready numbers",
        description: "Every metric traces straight back to the underlying record so leadership reviews stay calm.",
      },
      {
        icon: "layers",
        title: "Shared workspaces",
        description: "Build clean weekly board snapshots for founders, finance leads, and investors in one click.",
      },
      {
        icon: "clock",
        title: "Smart anomaly alerts",
        description: "Get quiet Slack or email summaries when retention or revenue shifts before quarter-end.",
      },
      {
        icon: "users",
        title: "Role-based permissions",
        description: "Give every department the views it needs while keeping sensitive financial data scoped.",
      },
    ],
    services: [
      {
        tag: "Core Platform",
        title: "Metric & Revenue Hub",
        description: "Unified recurring revenue tracking, cohort retention tables, and real-time net dollar retention.",
        priceHint: "Included in all plans",
        highlights: ["Stripe & HubSpot sync", "Automated MRR waterfall", "Board-ready exports"],
      },
      {
        tag: "Planning",
        title: "Scenario & Runway Modeling",
        description: "Compare hiring plans, pricing shifts, and churn assumptions side by side without fragile spreadsheets.",
        priceHint: "Growth & Scale plans",
        highlights: ["12–36 month cash views", "Hiring cost templates", "Versioned snapshots"],
      },
      {
        tag: "Workflows",
        title: "Executive Briefings",
        description: "Deliver crisp Monday digests directly to Slack and email with plain-language variance callouts.",
        priceHint: "Automated weekly",
        highlights: ["Custom KPI thresholds", "Zero manual slides", "Team annotations"],
      },
      {
        tag: "Enterprise",
        title: "Custom Onboarding & Advisory",
        description: "Partner with a dedicated analytics architect to validate historical cohorts and migrate legacy sheets.",
        priceHint: "Custom scope",
        highlights: ["SSO & SAML ready", "Dedicated Slack channel", "Historical data cleanup"],
      },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} was built because growing teams spend too many Sundays reconciling spreadsheets that still disagree by Monday morning. ${desc}`,
      "We believe software should feel quiet, trustworthy, and unmistakably clear. Every screen is designed so operators can answer a critical question in seconds rather than wading through dozens of fragile charts.",
    ],
    aboutHighlights: [
      { label: "Founded", value: "2022" },
      { label: "Customers", value: "1,400+ teams" },
      { label: "Data regions", value: "US & EU" },
      { label: "Support SLA", value: "< 2 hours" },
    ],
    stats: [
      { value: "42%", label: "Less time in spreadsheets", detail: "Reported after the first 30 days" },
      { value: "$1.8B", label: "Tracked annual revenue", detail: "Across SaaS and usage models" },
      { value: "4.9/5", label: "Customer satisfaction", detail: "Based on 320+ team reviews" },
      { value: "99.98%", label: "Reliability", detail: "Monitored 24/7 with status alerts" },
    ],
    testimonials: [
      {
        quote: "Our monthly board prep dropped from two full days to twenty minutes. Everyone finally trusts the same retention numbers.",
        author: "Elena Park",
        role: "VP of Finance",
        company: "Loomis Cloud",
      },
      {
        quote: "Setup genuinely took less time than making coffee. It caught a quiet expansion opportunity in our mid-market cohort the first afternoon.",
        author: "Marcus Bennett",
        role: "Co-founder & CEO",
        company: "Fieldnote HQ",
      },
    ],
    pricing: [
      {
        name: "Starter",
        price: "$79",
        period: "/ month",
        description: "For early-stage teams replacing their first messy KPI spreadsheet.",
        features: ["Up to 3 team seats", "2 live data integrations", "Core MRR & churn views", "Weekly email summary"],
        ctaLabel: "Start Starter",
      },
      {
        name: "Growth",
        price: "$249",
        period: "/ month",
        description: "Full forecasting, cohort analytics, and board-ready reporting.",
        features: ["Up to 15 team seats", "Unlimited integrations", "Scenario & runway modeling", "Slack alerts & API access", "Priority onboarding"],
        ctaLabel: "Start Growth",
        highlighted: true,
      },
      {
        name: "Scale",
        price: "Custom",
        period: "annual",
        description: "Tailored governance, multi-entity consolidation, and dedicated support.",
        features: ["Unlimited seats & entities", "SSO / SAML & audit logs", "Dedicated analytics advisor", "Custom SLA & migration"],
        ctaLabel: "Talk to sales",
      },
    ],
    portfolio: [
      { category: "Case Study", title: "Forecasting multi-currency growth", summary: "Unified billing across four regional subsidiaries into one clean weekly executive report.", outcome: "6x faster close", tone: "primary" },
      { category: "Case Study", title: "Spotting churn risk 45 days early", summary: "Connected product usage triggers to revenue health scores for customer success teams.", outcome: "-18% logo churn", tone: "accent" },
      { category: "Case Study", title: "Series A diligence data room", summary: "Generated verified cohort waterfalls and retention curves in a single afternoon.", outcome: "Closed in 5 weeks", tone: "neutral" },
    ],
    team: [
      { name: "Hannah Sato", role: "Co-founder & CEO", bio: "Former finance systems lead who spent a decade helping SaaS teams untangle revenue reporting.", initials: "HS" },
      { name: "David Okafor", role: "Co-founder & CTO", bio: "Distributed data engineer focused on fast, auditable pipelines and calm software design.", initials: "DO" },
      { name: "Claire Moreno", role: "Head of Design", bio: "Designs accessible interfaces that make complex operational data feel immediately legible.", initials: "CM" },
    ],
    faqs: [
      { question: "How long does setup actually take?", answer: "Most teams connect Stripe or HubSpot and see validated metrics in under two minutes with read-only permissions." },
      { question: "Is our financial data safe?", answer: "All connections use encrypted OAuth tokens, strict read-only scopes, and encryption at rest and in transit." },
      { question: "Can we cancel or switch plans anytime?", answer: "Yes. Upgrade, downgrade, or pause from your billing settings without annual lock-in on Starter or Growth plans." },
      { question: "Do you offer onboarding support?", answer: "Every Growth and Scale customer receives a live walkthrough to verify historical definitions and custom segments." },
    ],
    ctaHeading: "Ready for numbers your whole team trusts?",
    ctaDescription: "Book a 20-minute walkthrough or spin up a workspace with your own data today.",
    contactAddress: "548 Market Street, Suite 420, San Francisco, CA",
    contactHours: "Mon–Fri, 8:00 AM – 6:00 PM PT",
    inquiryTopics: ["Product demo", "Pricing question", "Security & compliance", "Migration support"],
    productsLabel: "Services",
  },
  restaurant: {
    industry: "Hospitality & Culinary",
    tone: "Warm, tactile, neighborhood-focused",
    tagline: "Seasonal ingredients, unhurried craft, and a table waiting for you.",
    eyebrow: "Fresh daily from our kitchen",
    heroHeadline: "Crafted slowly with local grain, heat, and hospitality.",
    primaryCta: { label: "Explore the menu", href: "/products" },
    secondaryCta: { label: "Visit & contact", href: "/contact" },
    defaultPages: ["home", "about", "products", "contact"],
    highlightStats: [
      { value: "7 AM", label: "First bake out daily" },
      { value: "36 hr", label: "Cold fermentation" },
      { value: "100%", label: "Regional farm partners" },
    ],
    features: [
      { icon: "leaf", title: "Local seasonal sourcing", description: "We mill regional grains and partner directly with nearby orchards, dairies, and roasters." },
      { icon: "clock", title: "Slow traditional craft", description: "Every batch rests naturally for flavor, aroma, and digestibility—never rushed with shortcuts." },
      { icon: "heart", title: "Baked fresh all morning", description: "Warm loaves, flaky pastries, and small-batch drinks leave the counter throughout the day." },
    ],
    services: [
      { tag: "Morning Staple", title: "Country Sourdough Loaf", description: "Naturally leavened hearth loaf with a deeply caramelized crust and open, tender crumb.", priceHint: "$9 / loaf", highlights: ["Stone-milled wheat", "36-hour ferment", "Available Tue–Sun"] },
      { tag: "Pastry Counter", title: "Seasonal Cardamom & Citrus Morning Bun", description: "Laminated butter dough folded with freshly ground cardamom and bright local orange zest.", priceHint: "$6.50", highlights: ["Cultured butter", "Baked at 6:30 & 9:30 AM", "Limited daily run"] },
      { tag: "Coffee Bar", title: "Single-Origin Pour Over & Espresso", description: "Rotating seasonal roasts dialed in every morning alongside house-made oat and vanilla syrups.", priceHint: "$4.50 – $6.50", highlights: ["Direct-trade beans", "House almond & oat milk", "Take-home bags"] },
      { tag: "Weekend Class", title: "Hands-On Bread Workshop", description: "Small-group Sunday session covering starter care, shaping, scoring, and home oven baking.", priceHint: "$95 / guest", highlights: ["Take home active starter", "Fresh lunch included", "Max 10 guests"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} started as a quiet weekend table built around simple ingredients treated with care. ${desc}`,
      "From pre-dawn oven loads to the last afternoon pour-over, our doors are open for unhurried mornings, neighborhood conversations, and food worth sharing around the table.",
    ],
    aboutHighlights: [
      { label: "Local partners", value: "14 farms" },
      { label: "Fermentation", value: "36 hours" },
      { label: "Seating", value: "Indoor & patio" },
      { label: "Workshops", value: "Every Sunday" },
    ],
    stats: [
      { value: "420+", label: "Fresh items baked daily", detail: "Across loaves and pastries" },
      { value: "14", label: "Regional farm partners", detail: "Within 120 miles of our kitchen" },
      { value: "4.9/5", label: "Neighborhood rating", detail: "From over 650 local guests" },
    ],
    testimonials: [
      { quote: "The country loaf is still warm when I pick it up on Saturday mornings, and the coffee program rivals any dedicated roaster in town.", author: "Maya Patel", role: "Regular guest", company: "Neighborhood Resident" },
      { quote: "Their weekend workshop demystified sourdough completely. I left with a live starter, two loaves, and a new Sunday ritual.", author: "Jonas Lindholm", role: "Workshop guest", company: "Portland" },
    ],
    pricing: [
      { name: "Morning Box", price: "$28", period: "/ week", description: "One fresh loaf and two seasonal pastries waiting every Friday.", features: ["Rotating seasonal selection", "Skip-the-line pickup", "Pause anytime"], ctaLabel: "Reserve box" },
      { name: "Family Table", price: "$52", period: "/ week", description: "Two artisan loaves, four pastries, and a bag of whole-bean coffee.", features: ["Choice of house roast", "Priority holiday orders", "10% off workshops"], ctaLabel: "Join weekly list", highlighted: true },
      { name: "Event Catering", price: "From $180", period: "/ event", description: "Curated pastry platters and batch-brew coffee for offices and gatherings.", features: ["Custom dietary options", "Compostable serviceware", "Morning delivery"], ctaLabel: "Request menu" },
    ],
    portfolio: [
      { category: "Seasonal Menu", title: "Autumn Pear & Buckwheat Galette", summary: "Hand-folded spelt crust filled with roasted orchard pears and thyme honey.", outcome: "Guest favorite", tone: "warm" },
      { category: "Community", title: "Sunday Grain Mill Talks", summary: "Open table tasting highlighting heritage wheat growers across the valley.", outcome: "Monthly series", tone: "accent" },
      { category: "Catering", title: "Local Office Breakfast Drops", summary: "Fresh morning boxes and seasonal batch brew delivered before 8:30 AM.", outcome: "25+ weekly offices", tone: "primary" },
    ],
    team: [
      { name: "Nora Alvarez", role: "Head Baker & Founder", bio: "Trained in traditional hearth baking with a focus on regional stone-milled grains.", initials: "NA" },
      { name: "Samir Haddad", role: "Coffee Director", bio: "Curates rotating single-origin lots and builds warm, approachable beverage menus.", initials: "SH" },
      { name: "Tessa Gallagher", role: "Pastry Lead", bio: "Crafts laminated viennoiserie and fruit galettes shaped by the farmers market each week.", initials: "TG" },
    ],
    faqs: [
      { question: "Can I pre-order loaves or whole pastries?", answer: "Yes. Pre-orders open every Tuesday for weekend pickup through our contact form or in person at the counter." },
      { question: "Do you offer vegan or gluten-friendly options?", answer: "Several naturally leavened loaves and seasonal fruit items are plant-based. While we work with wheat flour daily, we label allergens clearly." },
      { question: "How do I book a private workshop?", answer: "Send us a note with your group size (6–10 guests) and preferred Sunday date." },
    ],
    ctaHeading: "Stop by for something warm this morning.",
    ctaDescription: "Pre-order weekend loaves, inquire about catering, or reserve a seat at our next bread workshop.",
    contactAddress: "1284 SE Hawthorne Blvd, Portland, OR",
    contactHours: "Tue–Sun, 7:00 AM – 3:00 PM (Closed Mondays)",
    inquiryTopics: ["Pre-order inquiry", "Private workshop", "Event catering", "General question"],
    productsLabel: "Products",
  },
  agency: {
    industry: "Design & Strategy Studio",
    tone: "Editorial, sharp, outcome-driven",
    tagline: "Distinctive brands, design systems, and web products built to last.",
    eyebrow: "Independent creative partner",
    heroHeadline: "We craft digital brands that feel unmistakable from day one.",
    primaryCta: { label: "Start a project", href: "/contact" },
    secondaryCta: { label: "View selected work", href: "/portfolio" },
    defaultPages: ["home", "about", "services", "portfolio", "contact"],
    highlightStats: [
      { value: "48+", label: "Launches delivered" },
      { value: "9 yrs", label: "Senior-only practice" },
      { value: "4 wks", label: "Typical sprint cadence" },
    ],
    features: [
      { icon: "palette", title: "Senior craft only", description: "You work directly with principals from kickoff discovery through final production handoff." },
      { icon: "compass", title: "Sharp positioning", description: "We clarify what makes you worth remembering before designing a single headline or layout." },
      { icon: "code", title: "Production-ready systems", description: "Clean component libraries, accessible tokens, and responsive templates your engineers enjoy shipping." },
    ],
    services: [
      { tag: "Brand", title: "Identity & Messaging Systems", description: "Positioning narrative, typography, color tokens, and practical brand guidelines built for product teams.", priceHint: "4–6 weeks", highlights: ["Positioning workshop", "Visual identity suite", "Launch asset kit"] },
      { tag: "Product", title: "UI/UX & Design Systems", description: "End-to-end interface design paired with modular Figma and React component specifications.", priceHint: "6–8 weeks", highlights: ["Interactive prototypes", "WCAG-verified tokens", "Component handoff"] },
      { tag: "Web", title: "Marketing Sites & Launches", description: "High-converting multi-page websites built for clarity, fast performance, and easy team updates.", priceHint: "3–5 weeks", highlights: ["Copywriting & IA", "Responsive build", "Analytics setup"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} partners closely with founders and product leaders who care about both clarity and craft. ${desc}`,
      "We deliberately stay small—taking on just three partner teams per quarter so every engagement receives senior focus, candid strategy, and finished work that performs well after launch day.",
    ],
    aboutHighlights: [
      { label: "Active partners", value: "3 per quarter" },
      { label: "Client retention", value: "86%" },
      { label: "Avg. launch lift", value: "+38% signups" },
      { label: "Time zones", value: "US & Europe" },
    ],
    stats: [
      { value: "48+", label: "Shipped launches", detail: "Across SaaS, climate & fintech" },
      { value: "+38%", label: "Median conversion lift", detail: "Measured 60 days post-launch" },
      { value: "100%", label: "Senior team", detail: "Zero junior handoffs" },
    ],
    testimonials: [
      { quote: "They cut straight through six months of internal messaging debates in two workshops and shipped a site our sales team actually loves sharing.", author: "Rachel Kim", role: "VP of Marketing", company: "Canopy Grid" },
      { quote: "Rare balance of editorial taste and pragmatic product thinking. Our engineering team dropped the new design system straight into production.", author: "Owen Gallagher", role: "Head of Product", company: "Cinder Pay" },
    ],
    pricing: [
      { name: "Launch Sprint", price: "$12k", period: "fixed", description: "Focused messaging, visual direction, and flagship marketing site.", features: ["Discovery & sitemap", "Up to 5 custom pages", "Responsive code handoff"], ctaLabel: "Book sprint" },
      { name: "Full Brand + Web", price: "$28k", period: "fixed", description: "Complete brand identity paired with a scalable multi-page website.", features: ["Brand strategy & voice", "Visual identity & tokens", "Design system library", "Launch QA & training"], ctaLabel: "Start partnership", highlighted: true },
      { name: "Retained Partner", price: "$7.5k", period: "/ month", description: "Ongoing design direction and product iteration alongside your team.", features: ["Weekly design reviews", "Campaign & deck assets", "Priority Slack access"], ctaLabel: "Inquire" },
    ],
    portfolio: [
      { category: "Climate Tech", title: "Canopy Grid Rebrand", summary: "Reframed an industrial energy platform into an approachable B2B launch site and token system.", outcome: "+52% demo requests", tone: "accent" },
      { category: "Fintech", title: "Cinder Pay Design System", summary: "Unified web and mobile checkout flows with 40 accessible components and dark-mode parity.", outcome: "2x faster shipping", tone: "primary" },
      { category: "Developer Tools", title: "Traceway Documentation", summary: "Editorial product narrative and interactive onboarding guide for technical evaluators.", outcome: "41% lower bounce", tone: "neutral" },
    ],
    team: [
      { name: "Camille Laurent", role: "Creative Director", bio: "Leads brand identity and editorial typography with 12 years across studios in Paris and New York.", initials: "CL" },
      { name: "Devon Brooks", role: "Partner, Strategy", bio: "Translates complex technical products into clear positioning that resonates with buyers.", initials: "DB" },
      { name: "Kenji Takahashi", role: "Design Systems Lead", bio: "Bridges visual design and frontend engineering with accessible, maintainable component architectures.", initials: "KT" },
    ],
    faqs: [
      { question: "How far ahead should we book a project?", answer: "We typically schedule new engagements 3–4 weeks out, though we occasionally hold one rapid sprint slot per month." },
      { question: "Do you handle copywriting as well as design?", answer: "Yes. Positioning, headlines, and page copy are shaped alongside layout so words and design reinforce each other." },
      { question: "What files do we receive at handoff?", answer: "You own all source Figma libraries, brand guidelines, vector assets, and clean production-ready web code." },
    ],
    ctaHeading: "Have a launch or rebrand on the horizon?",
    ctaDescription: "Tell us what you are building and when you hope to ship—we reply within one business day.",
    contactAddress: "92 Mercer Street, Floor 4, New York, NY",
    contactHours: "Mon–Fri, 9:00 AM – 6:00 PM ET",
    inquiryTopics: ["Brand identity", "Marketing website", "Design system", "Retained partnership"],
    productsLabel: "Services",
  },
  portfolio: {
    industry: "Independent Practice",
    tone: "Measured, refined, craft-first",
    tagline: "Thoughtful spaces, enduring materials, and quiet attention to detail.",
    eyebrow: "Selected works & practice",
    heroHeadline: "Timeless design shaped by daylight, material, and place.",
    primaryCta: { label: "View selected work", href: "/portfolio" },
    secondaryCta: { label: "Start an inquiry", href: "/contact" },
    defaultPages: ["home", "about", "portfolio", "services", "contact"],
    highlightStats: [
      { value: "34", label: "Completed commissions" },
      { value: "12", label: "Design publications" },
      { value: "2016", label: "Studio established" },
    ],
    features: [
      { icon: "compass", title: "Context-driven approach", description: "Every project begins by listening carefully to the site, natural light, and daily rhythms." },
      { icon: "award", title: "Material permanence", description: "Natural timber, honed stone, and honest joinery chosen to age with quiet character." },
      { icon: "layers", title: "End-to-end stewardship", description: "We remain involved from early sketches through builder coordination and final walkthrough." },
    ],
    services: [
      { tag: "Commission", title: "Full Concept & Architecture", description: "Site studies, spatial planning, daylight modeling, and complete construction documentation.", priceHint: "Custom fee", highlights: ["Feasibility & zoning", "3D daylight studies", "Permit drawings"] },
      { tag: "Interiors", title: "Interior Material Direction", description: "Custom millwork, lighting plans, stone palettes, and furniture curation tailored to the architecture.", priceHint: "Standalone or paired", highlights: ["Finish schedules", "Custom joinery", "Art & lighting placement"] },
      { tag: "Advisory", title: "Site & Pre-Purchase Review", description: "Evaluate renovation potential, natural light exposure, and realistic build budgets before committing.", priceHint: "Fixed consultation", highlights: ["On-site walk", "Written feasibility brief", "Builder referrals"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} approaches every commission with restraint and clarity. ${desc}`,
      "Rather than chasing seasonal trends, our practice balances proportion, texture, and practical livability so the finished work feels calmer ten years in than on opening day.",
    ],
    aboutHighlights: [
      { label: "Practice founded", value: "2016" },
      { label: "Annual commissions", value: "4–6 projects" },
      { label: "Featured in", value: "12 journals" },
      { label: "Regions served", value: "West Coast & Global" },
    ],
    stats: [
      { value: "34", label: "Built works", detail: "Residential & boutique spaces" },
      { value: "100%", label: "Passive-first daylight", detail: "Engineered for seasonal comfort" },
      { value: "9 yrs", label: "Practice history", detail: "Led by principal architects" },
    ],
    testimonials: [
      { quote: "Every morning light shifts differently across the cedar gallery wall. They listened more carefully than anyone we have worked with.", author: "Julian & Mara Chen", role: "Private Homeowners", company: "Carmel Valley" },
      { quote: "Calm, organized, and uncompromising on detail throughout a complex coastal build.", author: "Arthur Lind", role: "Hospitality Founder", company: "Point Reyes Inn" },
    ],
    pricing: [
      { name: "Feasibility Study", price: "$4,800", period: "fixed", description: "Initial site analysis, spatial concepts, and high-level budget alignment.", features: ["Site & sun study", "Two schematic layouts", "Preliminary timeline"], ctaLabel: "Schedule study" },
      { name: "Full Commission", price: "Custom", period: "% of build", description: "Comprehensive design, documentation, and construction observation.", features: ["Architecture & interiors", "Contractor bidding support", "On-site milestone reviews"], ctaLabel: "Inquire", highlighted: true },
      { name: "Material Advisory", price: "$3,200", period: "phase", description: "Targeted palette, millwork, and lighting direction for existing spaces.", features: ["Physical sample box", "Vendor specifications", "Final styling walk"], ctaLabel: "Learn more" },
    ],
    portfolio: [
      { category: "Residence", title: "Ridge House, Big Sur", summary: "Cantilevered charred cedar and board-formed concrete retreat oriented to coastal fog and pines.", outcome: "Completed 2025", tone: "warm" },
      { category: "Hospitality", title: "Solstice Bathhouse", summary: "Quiet stone courtyard pavilion bringing diffuse skylight across warm mineral soaking pools.", outcome: "Design Honor Award", tone: "primary" },
      { category: "Interior", title: "Bainbridge Timber Pavilion", summary: "Reimagined 1970s cabin using Douglas fir joinery and floor-to-ceiling sliding glass.", outcome: "Featured in Dwell", tone: "neutral" },
    ],
    team: [
      { name: "Soren Halvorsen", role: "Founding Principal", bio: "Architect specializing in low-impact coastal residences and daylight-led timber structures.", initials: "SH" },
      { name: "Elena Morales", role: "Director of Interiors", bio: "Focuses on tactile stone, lime plaster, and bespoke millwork for quiet living spaces.", initials: "EM" },
      { name: "Noah Mercer", role: "Project Architect", bio: "Guides technical detailing, passive envelope performance, and contractor coordination.", initials: "NM" },
    ],
    faqs: [
      { question: "What project sizes do you take on?", answer: "We focus on ground-up homes, thoughtful renovations, and intimate hospitality spaces ranging from 1,500 to 8,000 sq ft." },
      { question: "Do you work outside your home region?", answer: "Yes. We regularly collaborate with trusted local builders across North America and select international sites." },
    ],
    ctaHeading: "Considering a new build or thoughtful renovation?",
    ctaDescription: "Share your site location, approximate scope, and desired timeline to schedule an introductory conversation.",
    contactAddress: "418 Second Avenue, Studio 302, Seattle, WA",
    contactHours: "By appointment, Mon–Fri",
    inquiryTopics: ["New residence", "Renovation / addition", "Hospitality space", "Press & speaking"],
    productsLabel: "Services",
  },
  consulting: {
    industry: "Advisory & Consulting",
    tone: "Authoritative, grounded, transparent",
    tagline: "Clear strategic guidance for pivotal business decisions.",
    eyebrow: "Independent advisory practice",
    heroHeadline: "Practical strategy that turns complex goals into measurable progress.",
    primaryCta: { label: "Book a consultation", href: "/contact" },
    secondaryCta: { label: "See our services", href: "/services" },
    defaultPages: ["home", "about", "services", "faq", "contact"],
    highlightStats: [
      { value: "120+", label: "Organizations advised" },
      { value: "15 yrs", label: "Leadership experience" },
      { value: "94%", label: "Client renewal rate" },
    ],
    features: [
      { icon: "briefcase", title: "Operator perspective", description: "Recommendations grounded in real execution experience—never recycled slide decks." },
      { icon: "shield", title: "Confidential rigor", description: "Thoughtful analysis and discreet counsel for leadership teams and boards." },
      { icon: "trending", title: "Measurable outcomes", description: "Every engagement starts with clear success criteria and concrete 90-day milestones." },
    ],
    services: [
      { tag: "Strategy", title: "Executive Alignment & Roadmaps", description: "Clarify priorities, resource allocation, and quarterly KPIs across leadership teams.", priceHint: "4-week engagement", highlights: ["Stakeholder interviews", "Prioritized 12-month plan", "Board readout"] },
      { tag: "Operations", title: "Process & Growth Audits", description: "Identify bottlenecks, strengthen unit economics, and build durable operating cadences.", priceHint: "6-week engagement", highlights: ["Diagnostic review", "Margin improvement map", "Playbook templates"] },
      { tag: "Advisory", title: "Fractional Leadership Support", description: "Ongoing weekly counsel for founders and executives navigating rapid growth or transitions.", priceHint: "Monthly retainer", highlights: ["Weekly working sessions", "Hiring panel support", "Direct async access"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} helps leaders cut through noise and move decisively on the opportunities that matter most. ${desc}`,
      "We combine structured analytical rigor with honest, plain-language partnership—leaving your internal team stronger and more self-sufficient after every engagement.",
    ],
    aboutHighlights: [
      { label: "Clients advised", value: "120+" },
      { label: "Avg. ROI window", value: "< 6 months" },
      { label: "Renewal rate", value: "94%" },
      { label: "Discovery call", value: "Complimentary" },
    ],
    stats: [
      { value: "120+", label: "Client engagements", detail: "Mid-market & growth-stage teams" },
      { value: "94%", label: "Client retention", detail: "Across multi-quarter retainers" },
      { value: "30 days", label: "Time to first wins", detail: "Focused action plans" },
    ],
    testimonials: [
      { quote: "Their diagnostic surfaced two margin leaks in three weeks that funded the entire engagement twice over.", author: "Gregory Hoffman", role: "Managing Director", company: "Brampton Logistics" },
      { quote: "Direct, thoughtful, and deeply practical. Our leadership team finally operates from a single quarterly plan.", author: "Priya Nair", role: "COO", company: "Verbena Health" },
    ],
    pricing: [
      { name: "Clarity Session", price: "$1,500", period: "one-time", description: "A focused 3-hour working session to solve an immediate strategic decision.", features: ["Pre-read diagnostic", "Action summary memo", "30-day follow-up call"], ctaLabel: "Book session" },
      { name: "Advisory Retainer", price: "$6,500", period: "/ month", description: "Dedicated weekly partner support across planning, ops, and board prep.", features: ["Weekly executive calls", "Async review of key docs", "Quarterly offsite prep"], ctaLabel: "Start retainer", highlighted: true },
      { name: "Transformation Sprint", price: "Custom", period: "6–10 wks", description: "Hands-on operational redesign and change-management execution.", features: ["Full team interviews", "Custom operating system", "Post-rollout check-ins"], ctaLabel: "Request proposal" },
    ],
    portfolio: [
      { category: "Operations", title: "Streamlining multi-site fulfillment", summary: "Redesigned inventory workflows across three regional hubs without disrupting orders.", outcome: "+14% gross margin", tone: "primary" },
      { category: "Strategy", title: "Pricing & packaging overhaul", summary: "Introduced tiered service bundles aligned with enterprise buyer expectations.", outcome: "+29% avg contract", tone: "accent" },
      { category: "Governance", title: "Board reporting cadence", summary: "Built a clean monthly scorecard connecting operational drivers to financial targets.", outcome: "Unified exec team", tone: "neutral" },
    ],
    team: [
      { name: "Margaret Ellis", role: "Managing Partner", bio: "20 years guiding operational turnarounds and sustainable growth across B2B firms.", initials: "ME" },
      { name: "Thomas Lindner", role: "Principal Advisor", bio: "Former COO specializing in pricing strategy, margin clarity, and executive alignment.", initials: "TL" },
      { name: "Aisha Rahman", role: "Strategy Director", bio: "Leads market research, financial modeling, and quarterly execution playbooks.", initials: "AR" },
    ],
    faqs: [
      { question: "How do engagements typically begin?", answer: "Every relationship starts with a complimentary 30-minute conversation to assess fit, scope, and desired outcomes." },
      { question: "Do you work remotely or on-site?", answer: "Most advisory cadences run remotely with optional in-person quarterly workshops." },
      { question: "How is pricing structured?", answer: "We prefer transparent fixed fees or monthly retainers so you never face surprise hourly billing." },
    ],
    ctaHeading: "Ready to move forward with clarity?",
    ctaDescription: "Schedule a complimentary 30-minute conversation to discuss your priorities and timeline.",
    contactAddress: "175 Federal Street, Suite 1100, Boston, MA",
    contactHours: "Mon–Fri, 8:30 AM – 5:30 PM ET",
    inquiryTopics: ["Strategic roadmap", "Operations audit", "Executive advisory", "Speaking inquiry"],
    productsLabel: "Services",
  },
  ecommerce: {
    industry: "Consumer Goods & Brand",
    tone: "Elevated, tactile, confident",
    tagline: "Everyday essentials thoughtfully crafted to endure.",
    eyebrow: "Small-batch signature collection",
    heroHeadline: "Thoughtful objects designed to elevate everyday rituals.",
    primaryCta: { label: "Browse products", href: "/products" },
    secondaryCta: { label: "Our craft story", href: "/about" },
    defaultPages: ["home", "about", "products", "faq", "contact"],
    highlightStats: [
      { value: "4.9/5", label: "Customer rating" },
      { value: "Plastic-free", label: "Recycled packaging" },
      { value: "30-day", label: "Easy returns" },
    ],
    features: [
      { icon: "award", title: "Heirloom materials", description: "Carefully sourced raw inputs built to perform beautifully year after year." },
      { icon: "leaf", title: "Responsible production", description: "Small-batch manufacturing with fair partner wages and plastic-free shipping." },
      { icon: "star", title: "Loved by thousands", description: "Backed by a straightforward 30-day trial and attentive human customer care." },
    ],
    services: [
      { tag: "Bestseller", title: "Signature Everyday Set", description: "Our most-loved core essentials packaged together in a reusable keepsake box.", priceHint: "$84", highlights: ["Save 15% as a bundle", "Gift note included", "Ships in 24 hours"] },
      { tag: "Seasonal", title: "Limited Autumn Edition", description: "Small-run release crafted with warm seasonal notes and numbered studio labels.", priceHint: "$48", highlights: ["Limited run of 500", "Recycled glass vessel", "Refillable design"] },
      { tag: "Refills", title: "Zero-Waste Refill Pouches", description: "Keep your original vessels on display while reducing packaging waste by 80%.", priceHint: "$32", highlights: ["Compostable liner", "Subscribe & save 15%", "Carbon-neutral post"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} was founded on a simple frustration: everyday goods shouldn't feel disposable or cluttered. ${desc}`,
      "Each product is refined through dozens of prototypes before release, pairing honest ingredients and tactile finishes with straightforward, transparent pricing.",
    ],
    aboutHighlights: [
      { label: "Packaging", value: "100% plastic-free" },
      { label: "Dispatch", value: "Ships in 24 hrs" },
      { label: "Returns", value: "30-day window" },
      { label: "Refill rate", value: "68% repeat" },
    ],
    stats: [
      { value: "28k+", label: "Orders delivered", detail: "Across 40+ regions" },
      { value: "4.9/5", label: "Verified rating", detail: "From 2,100+ customer reviews" },
      { value: "80%", label: "Less packaging waste", detail: "Through refill pouches" },
    ],
    testimonials: [
      { quote: "The craftsmanship feels three times the price. It's the rare brand where the unboxing and the product are equally thoughtful.", author: "Sophie Carter", role: "Verified buyer", company: "Chicago" },
      { quote: "I switched to the refill subscription six months ago and genuinely look forward to every delivery.", author: "Daniel Cho", role: "Repeat customer", company: "Seattle" },
    ],
    pricing: [
      { name: "Try One", price: "$38", period: "one-time", description: "Start with a single core favorite and experience the quality firsthand.", features: ["30-day guarantee", "Plastic-free shipping", "Care guide included"], ctaLabel: "Order now" },
      { name: "Starter Bundle", price: "$84", period: "set of 3", description: "Our bestselling trio with free shipping and a keepsake travel box.", features: ["15% bundle savings", "Free priority shipping", "Gift message ready"], ctaLabel: "Shop bundle", highlighted: true },
      { name: "Refill Club", price: "$32", period: "/ delivery", description: "Flexible eco-refills delivered every 4, 6, or 8 weeks.", features: ["Pause or skip anytime", "Early seasonal access", "Free sample included"], ctaLabel: "Join club" },
    ],
    portfolio: [
      { category: "Collection", title: "Core Ceramic Line", summary: "Hand-glazed matte vessels fired locally for durability and quiet shelf presence.", outcome: "Restocked monthly", tone: "warm" },
      { category: "Packaging", title: "Plastic-Free Shipping System", summary: "Custom molded pulp inserts designed to protect fragile goods with zero foam.", outcome: "99.7% intact rate", tone: "accent" },
    ],
    team: [
      { name: "Isabella Rossi", role: "Founder & Product Lead", bio: "Industrial designer passionate about replacing disposable goods with lasting everyday objects.", initials: "IR" },
      { name: "Liam Walker", role: "Supply & Sustainability", bio: "Partners with family-owned workshops to ensure ethical, low-waste production.", initials: "LW" },
    ],
    faqs: [
      { question: "How fast do orders ship?", answer: "Orders placed before 2 PM local time ship the same business day with tracking included." },
      { question: "What is your return policy?", answer: "If you are not thrilled within 30 days, email us for a prepaid return or complimentary exchange." },
      { question: "Do you offer wholesale or corporate gifting?", answer: "Yes! Reach out via our contact form for custom quantities, embossed notes, and volume pricing." },
    ],
    ctaHeading: "Questions about sizing, refills, or gifting?",
    ctaDescription: "Our small studio team reads and replies to every note within one business day.",
    contactAddress: "742 Abbot Kinney Blvd, Venice, CA",
    contactHours: "Mon–Fri, 9:00 AM – 5:00 PM PT",
    inquiryTopics: ["Order help", "Wholesale inquiry", "Corporate gifting", "Press"],
    productsLabel: "Products",
  },
  wellness: {
    industry: "Health & Wellness",
    tone: "Restorative, calm, supportive",
    tagline: "Grounded care designed to restore energy, strength, and balance.",
    eyebrow: "Modern holistic practice",
    heroHeadline: "A calmer space to move well, recover deeply, and feel like yourself.",
    primaryCta: { label: "Book a session", href: "/contact" },
    secondaryCta: { label: "Explore programs", href: "/services" },
    defaultPages: ["home", "about", "services", "pricing", "contact"],
    highlightStats: [
      { value: "12+", label: "Specialist guides" },
      { value: "60 min", label: "Unhurried sessions" },
      { value: "7 days", label: "Open weekly" },
    ],
    features: [
      { icon: "heart", title: "Whole-person care", description: "Sessions tailored to your energy, goals, and schedule rather than rigid one-size programs." },
      { icon: "users", title: "Small welcoming groups", description: "Intimate studio capacity ensures thoughtful guidance and room to breathe." },
      { icon: "clock", title: "Flexible scheduling", description: "Early morning, midday, and restorative evening slots that fit real life." },
    ],
    services: [
      { tag: "1-on-1", title: "Personal Intake & Care Plan", description: "A calm 60-minute assessment mapping movement patterns, recovery habits, and next steps.", priceHint: "$120 / session", highlights: ["Individual baseline", "Take-home routine", "Follow-up notes"] },
      { tag: "Classes", title: "Strength & Mobility Studio", description: "Small-group sessions focused on functional longevity, breathwork, and joint resilience.", priceHint: "$28 / drop-in", highlights: ["Max 10 participants", "All levels welcome", "Props provided"] },
      { tag: "Recovery", title: "Restorative Breath & Reset", description: "Guided evening down-regulation designed to ease tension and improve sleep quality.", priceHint: "$26 / session", highlights: ["Dim candlelit space", "Herbal tea after", "Weekend intensives"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} was created as an antidote to noisy, rushed wellness spaces. ${desc}`,
      "Whether you are rebuilding after an injury, seeking steadier energy, or simply claiming one quiet hour each week, our practitioners meet you where you are with warmth and evidence-informed guidance.",
    ],
    aboutHighlights: [
      { label: "Class size", value: "Max 10 guests" },
      { label: "Practitioners", value: "12 certified" },
      { label: "Open hours", value: "7 days a week" },
      { label: "Intro pass", value: "First week free" },
    ],
    stats: [
      { value: "900+", label: "Active members", detail: "Across classes & 1-on-1 care" },
      { value: "4.9/5", label: "Member rating", detail: "Warmest studio experience" },
      { value: "10", label: "Max group size", detail: "For attentive guidance" },
    ],
    testimonials: [
      { quote: "Walking in immediately lowers my shoulders. The instructors genuinely notice how your body is feeling that day.", author: "Claire Henderson", role: "Member", company: "2 years" },
      { quote: "My back stiffness disappeared within six weeks of combining their mobility classes with one monthly reset session.", author: "Benjamin Cruz", role: "Member", company: "Software Engineer" },
    ],
    pricing: [
      { name: "Drop-In", price: "$28", period: "/ class", description: "Try any group session with mats and props ready when you arrive.", features: ["No commitment", "All equipment included", "Herbal tea lounge"], ctaLabel: "Reserve spot" },
      { name: "Monthly Rhythm", price: "$149", period: "/ month", description: "Unlimited group classes plus one guest pass every month.", features: ["Unlimited mobility & breath", "Priority booking window", "10% off 1-on-1 care"], ctaLabel: "Join monthly", highlighted: true },
      { name: "Guided Care", price: "$320", period: "/ month", description: "Balanced personal sessions paired with unlimited studio access.", features: ["2 private sessions monthly", "Custom home plan", "Direct check-in support"], ctaLabel: "Book intake" },
    ],
    portfolio: [
      { category: "Program", title: "8-Week Posture & Mobility Reset", summary: "Progressive small-group series designed for desk-bound professionals.", outcome: "Sold out 4 cohorts", tone: "accent" },
      { category: "Workshop", title: "Sunday Rest & Breath Immersion", summary: "Two-hour somatic recovery workshop combining gentle stretching and sound.", outcome: "Monthly event", tone: "primary" },
    ],
    team: [
      { name: "Dr. Amara Osei", role: "Clinical Director", bio: "Physical therapist blending movement science with calm, sustainable habit building.", initials: "AO" },
      { name: "Lucas Weber", role: "Lead Movement Coach", bio: "Certified mobility and breathwork instructor with ten years of small-group coaching.", initials: "LW" },
    ],
    faqs: [
      { question: "I am completely new—can I join?", answer: "Absolutely. Every class offers clear progressions and props so beginners and experienced movers feel equally supported." },
      { question: "What should I bring?", answer: "Just comfortable clothes and water. We supply clean mats, blocks, bolsters, and filtered water." },
    ],
    ctaHeading: "Begin with a calm introductory week.",
    ctaDescription: "Reach out to reserve your first class or book a personal 1-on-1 intake conversation.",
    contactAddress: "312 NW 11th Ave, Suite 104, Denver, CO",
    contactHours: "Daily, 6:30 AM – 8:00 PM",
    inquiryTopics: ["Book intro week", "1-on-1 care plan", "Membership question", "Private group session"],
    productsLabel: "Services",
  },
  education: {
    industry: "Education & Training",
    tone: "Encouraging, structured, practical",
    tagline: "Hands-on learning built to turn curiosity into lasting skill.",
    eyebrow: "Cohort & self-paced programs",
    heroHeadline: "Master practical skills with guided projects and real feedback.",
    primaryCta: { label: "Explore curriculum", href: "/services" },
    secondaryCta: { label: "Request syllabus", href: "/contact" },
    defaultPages: ["home", "about", "services", "pricing", "contact"],
    highlightStats: [
      { value: "2,600+", label: "Graduates worldwide" },
      { value: "91%", label: "Completion rate" },
      { value: "Live", label: "Mentor office hours" },
    ],
    features: [
      { icon: "book", title: "Project-based lessons", description: "Build real portfolio pieces every week rather than passively watching long lectures." },
      { icon: "users", title: "Live mentor reviews", description: "Receive specific, actionable critiques from experienced practitioners every cohort." },
      { icon: "award", title: "Lifetime community", description: "Stay connected with peers, templates, and quarterly alumni workshops." },
    ],
    services: [
      { tag: "Flagship", title: "6-Week Core Cohort", description: "Structured live sessions, weekly capstones, and peer critiques guiding you from basics to fluency.", priceHint: "$890", highlights: ["2 live sessions / week", "Personal project reviews", "Certificate of completion"] },
      { tag: "Self-Paced", title: "Foundations Library", description: "Concise video modules, annotated templates, and hands-on drills you can tackle anytime.", priceHint: "$240", highlights: ["Lifetime access", "Downloadable worksheets", "Community Q&A"] },
      { tag: "Teams", title: "Corporate Upskilling Workshops", description: "Tailored 2-day intensives designed around your team's real workflows and internal tools.", priceHint: "Custom quote", highlights: ["Dedicated facilitator", "Custom case studies", "Post-workshop coaching"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} believes effective learning happens by doing—with clear milestones, kind accountability, and instructors who actively practice what they teach. ${desc}`,
      "Our curriculum trims out filler theory so busy learners can apply new frameworks immediately at work.",
    ],
    aboutHighlights: [
      { label: "Alumni", value: "2,600+" },
      { label: "Completion", value: "91%" },
      { label: "Avg. rating", value: "4.9 / 5" },
      { label: "Format", value: "Live + async" },
    ],
    stats: [
      { value: "91%", label: "Cohort completion", detail: "3x typical online course rate" },
      { value: "2,600+", label: "Graduates", detail: "Across 35 countries" },
      { value: "4.9/5", label: "Student rating", detail: "Post-cohort surveys" },
    ],
    testimonials: [
      { quote: "The weekly feedback alone paid for the program. I finished with three polished case studies and a new role two months later.", author: "Talia Brooks", role: "Graduate", company: "Spring Cohort" },
      { quote: "Concise, zero fluff, and immediately usable on Monday morning.", author: "Mateo Silva", role: "Team Lead", company: "Helios Labs" },
    ],
    pricing: [
      { name: "Self-Paced", price: "$240", period: "once", description: "Full recorded curriculum and downloadable templates.", features: ["Lifetime access", "Weekly exercises", "Community forum"], ctaLabel: "Enroll self-paced" },
      { name: "Live Cohort", price: "$890", period: "6 weeks", description: "Interactive workshops, mentor feedback, and accountability.", features: ["12 live sessions", "1-on-1 project critiques", "Alumni network access"], ctaLabel: "Reserve seat", highlighted: true },
      { name: "Team Pack", price: "Custom", period: "5+ seats", description: "Private sessions and team enablement reporting.", features: ["Invoice billing", "Private Slack channel", "Custom exercises"], ctaLabel: "Contact admissions" },
    ],
    portfolio: [
      { category: "Student Work", title: "Capstone Showcase", summary: "Real-world systems, analyses, and interactive prototypes built during week six.", outcome: "Weekly demos", tone: "primary" },
      { category: "Team Training", title: "Product Org Enablement", summary: "Trained 45 designers and managers in structured discovery workshops.", outcome: "4.95/5 NPS", tone: "accent" },
    ],
    team: [
      { name: "Dr. Hannah Price", role: "Curriculum Director", bio: "Educator and practitioner focused on applied project-based mastery.", initials: "HP" },
      { name: "Omar Farooq", role: "Lead Mentor", bio: "Guides capstone reviews and weekly office hours for international cohorts.", initials: "OF" },
    ],
    faqs: [
      { question: "What if I miss a live session?", answer: "Every workshop is recorded in HD and posted within two hours alongside transcripts and action steps." },
      { question: "Can my employer reimburse tuition?", answer: "Yes. We provide itemized receipts and a concise manager-approval letter upon request." },
    ],
    ctaHeading: "Ready to join our next cohort?",
    ctaDescription: "Request the full syllabus or ask an advisor which track fits your schedule best.",
    contactAddress: "Online worldwide · Studio in Austin, TX",
    contactHours: "Mon–Fri, 9:00 AM – 6:00 PM CT",
    inquiryTopics: ["Request syllabus", "Cohort dates", "Employer sponsorship", "Team workshop"],
    productsLabel: "Services",
  },
  "real-estate": {
    industry: "Real Estate & Advisory",
    tone: "Trustworthy, architectural, local",
    tagline: "Local market insight paired with transparent representation.",
    eyebrow: "Residential & boutique brokerage",
    heroHeadline: "Find a home or investment property with clarity and confidence.",
    primaryCta: { label: "View neighborhoods", href: "/portfolio" },
    secondaryCta: { label: "Schedule a tour", href: "/contact" },
    defaultPages: ["home", "about", "services", "portfolio", "contact"],
    highlightStats: [
      { value: "$410M+", label: "Lifetime volume" },
      { value: "18 days", label: "Median days to contract" },
      { value: "100%", label: "Transparent guidance" },
    ],
    features: [
      { icon: "map-pin", title: "Hyper-local insight", description: "Street-by-street pricing trends, school corridors, and upcoming zoning updates." },
      { icon: "shield", title: "Calm negotiation", description: "Clear data-backed offers and inspection guidance without high-pressure tactics." },
      { icon: "award", title: "Editorial presentation", description: "Architectural photography and narrative positioning that help listings stand out." },
    ],
    services: [
      { tag: "Buyers", title: "Buyer Representation", description: "Curated tours, off-market alerts, and disciplined offer strategy through closing day.", priceHint: "Private consultation", highlights: ["Off-market access", "Comps & valuation", "Closing coordination"] },
      { tag: "Sellers", title: "Listing & Staging Strategy", description: "Prep checklists, architectural staging, and targeted launch marketing for top value.", priceHint: "Custom marketing plan", highlights: ["Editorial photography", "Targeted digital reach", "Offer analysis"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} combines deep neighborhood knowledge with clear, honest communication. ${desc}`,
      "Buying or selling a property is one of the biggest decisions people make. We replace guesswork with transparent numbers, patient walkthroughs, and steady advocacy from first tour to keys.",
    ],
    aboutHighlights: [
      { label: "Volume closed", value: "$410M+" },
      { label: "Avg. sale-to-list", value: "102.4%" },
      { label: "Client referrals", value: "78%" },
      { label: "Local advisors", value: "9 specialists" },
    ],
    stats: [
      { value: "$410M+", label: "Closed transactions", detail: "Residential & mixed-use" },
      { value: "18 days", label: "Average to offer", detail: "Across featured listings" },
      { value: "78%", label: "Referral-driven", detail: "Built on lasting trust" },
    ],
    testimonials: [
      { quote: "They talked us OUT of two overpriced houses before helping us win the quiet corner home we still adore.", author: "Laura & Sam Reid", role: "Homebuyers", company: "Westside" },
    ],
    pricing: [
      { name: "Buyer Consult", price: "Free", period: "45 min", description: "Neighborhood overview, financing readiness, and market briefing.", features: ["Custom search setup", "Recent comp report", "Clear timeline"], ctaLabel: "Book consult" },
      { name: "Seller Launch", price: "Custom", period: "commission", description: "Complete staging, photography, pricing, and negotiation package.", features: ["Pre-listing prep plan", "Architectural media", "Open house hosting"], ctaLabel: "Request valuation", highlighted: true },
    ],
    portfolio: [
      { category: "Sold · Westside", title: "Elmwood Courtyard Residence", summary: "Sunlit 3-bed mid-century modern with restored walnut millwork and garden studio.", outcome: "Sold 4% over ask", tone: "warm" },
      { category: "Sold · Harbor", title: "The Mercer Loft", summary: "Corner timber-beam loft featuring private terrace views and radiant floors.", outcome: "Under contract in 9 days", tone: "primary" },
    ],
    team: [
      { name: "Claire Bennett", role: "Managing Broker", bio: "16 years guiding architectural home sales and buyer acquisitions.", initials: "CB" },
      { name: "Victor Reyes", role: "Senior Advisor", bio: "Specializes in historic restorations and multi-unit investment properties.", initials: "VR" },
    ],
    faqs: [
      { question: "How do I get notified about upcoming listings?", answer: "Send us your target neighborhoods and criteria and we will share both MLS and discreet coming-soon options." },
      { question: "Do you help prepare a home before listing?", answer: "Yes. We coordinate light repairs, painting, landscaping, and staging to maximize launch appeal." },
    ],
    ctaHeading: "Planning a move this year?",
    ctaDescription: "Connect with an advisor for a calm, no-obligation market briefing or home valuation.",
    contactAddress: "240 Harbor Plaza, Suite 210, Charleston, SC",
    contactHours: "Mon–Sat, 9:00 AM – 6:00 PM",
    inquiryTopics: ["Buying a home", "Selling valuation", "Private tour", "Relocation guide"],
    productsLabel: "Services",
  },
  event: {
    industry: "Events & Conferences",
    tone: "Energetic, focused, memorable",
    tagline: "Sharp talks, candid conversations, and zero wasted sessions.",
    eyebrow: "Annual flagship gathering",
    heroHeadline: "Two days of practical ideas with builders shaping what comes next.",
    primaryCta: { label: "Reserve a pass", href: "/pricing" },
    secondaryCta: { label: "Meet the speakers", href: "/about" },
    defaultPages: ["home", "about", "services", "pricing", "contact"],
    highlightStats: [
      { value: "450", label: "Curated attendees" },
      { value: "24", label: "Practitioner talks" },
      { value: "2 days", label: "Main stage & labs" },
    ],
    features: [
      { icon: "users", title: "Curated room", description: "Intimate scale so you leave with genuine peers and collaborators—not just business cards." },
      { icon: "sparkles", title: "Zero sales pitches", description: "Every talk is reviewed for concrete lessons, real trade-offs, and candid stories." },
      { icon: "globe", title: "Recorded archive", description: "Full HD talks and workshop notes delivered to every pass holder afterward." },
    ],
    services: [
      { tag: "Day 1", title: "Keynotes & Fireside Chats", description: "Opening perspectives on craft, leadership, and resilient growth across modern teams.", priceHint: "Main Hall", highlights: ["8 focused talks", "Live audience Q&A", "Evening reception"] },
      { tag: "Day 2", title: "Hands-On Breakout Labs", description: "Small-group working sessions tackling real architecture, product, and strategy challenges.", priceHint: "4 tracks", highlights: ["Interactive workbooks", "Direct speaker access", "Closing dinner"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} gathers thoughtful operators, designers, and founders for two days of honest conversation. ${desc}`,
      "We keep the schedule spacious—long coffee breaks, shared lunches, and well-moderated Q&A sessions where the best insights actually happen.",
    ],
    aboutHighlights: [
      { label: "Attendees", value: "450 curated" },
      { label: "Speakers", value: "24 practitioners" },
      { label: "Format", value: "Talks + labs" },
      { label: "Meals", value: "All included" },
    ],
    stats: [
      { value: "450", label: "Seats total", detail: "Intimate, high-signal room" },
      { value: "96%", label: "Would return", detail: "From last year's survey" },
      { value: "24", label: "Speakers", detail: "Practitioners, no pitches" },
    ],
    testimonials: [
      { quote: "The only conference all year where I actually filled ten pages of notes and met three future collaborators.", author: "Jordan Ellis", role: "Attendee", company: "Staff Engineer" },
    ],
    pricing: [
      { name: "Community Pass", price: "$295", period: "early bird", description: "Full access to Day 1 keynotes, meals, and recorded talks.", features: ["Main hall sessions", "Breakfast & lunch", "HD video archive"], ctaLabel: "Get Community" },
      { name: "All-Access Pass", price: "$540", period: "2 days", description: "Keynotes, hands-on breakout labs, and the opening reception.", features: ["Everything in Community", "Breakout lab seat", "Welcome dinner"], ctaLabel: "Reserve All-Access", highlighted: true },
      { name: "Team Group (4+)", price: "$420", period: "/ seat", description: "Discounted All-Access pricing with consolidated invoicing.", features: ["Group seating option", "Workshop workbook kit", "Invoice billing"], ctaLabel: "Request group" },
    ],
    portfolio: [
      { category: "Track A", title: "Building Resilient Products", summary: "Lessons from teams shipping reliably under rapid adoption.", outcome: "6 sessions", tone: "primary" },
      { category: "Track B", title: "Design & Brand Systems", summary: "Practical workshops on clarity, speed, and visual craft.", outcome: "6 labs", tone: "accent" },
    ],
    team: [
      { name: "Simone Patel", role: "Program Chair", bio: "Curates the main-stage agenda and mentors first-time practitioner speakers.", initials: "SP" },
      { name: "Grant Miller", role: "Community & Ops", bio: "Designs accessible venues, welcoming hospitality, and sponsor partnerships.", initials: "GM" },
    ],
    faqs: [
      { question: "Are passes refundable or transferable?", answer: "Passes may be transferred to a colleague free of charge anytime up to 48 hours before doors open." },
      { question: "Are meals included?", answer: "Yes, artisan coffee, breakfast, hot lunch, and dietary-friendly snacks are included each day." },
    ],
    ctaHeading: "Save your seat before passes close.",
    ctaDescription: "Reach out for team packages, accessibility accommodations, or sponsorship opportunities.",
    contactAddress: "Union Arts Pavilion, 880 Water Street, Seattle, WA",
    contactHours: "October 14–15 · Doors at 8:00 AM",
    inquiryTopics: ["Team passes", "Sponsorship", "Accessibility", "Speaker question"],
    productsLabel: "Services",
  },
  nonprofit: {
    industry: "Community & Impact",
    tone: "Compassionate, transparent, mobilizing",
    tagline: "Turning local generosity into measurable, lasting community impact.",
    eyebrow: "Transparent community impact",
    heroHeadline: "Working side by side with neighbors to build lasting opportunity.",
    primaryCta: { label: "Get involved", href: "/contact" },
    secondaryCta: { label: "Our mission", href: "/about" },
    defaultPages: ["home", "about", "services", "portfolio", "contact"],
    highlightStats: [
      { value: "92%", label: "Directly funds programs" },
      { value: "4,200+", label: "Neighbors supported" },
      { value: "380", label: "Active volunteers" },
    ],
    features: [
      { icon: "heart", title: "Community-led priorities", description: "Programs are shaped directly by local families, educators, and grassroots partners." },
      { icon: "shield", title: "Open financials", description: "Every annual report and program expense breakdown is published clearly for supporters." },
      { icon: "users", title: "Meaningful volunteering", description: "Flexible weekend and evening shifts where every hour makes a visible difference." },
    ],
    services: [
      { tag: "Program 1", title: "Neighborhood Resource Hubs", description: "Weekly essentials, warm meals, and navigation support delivered with dignity and privacy.", priceHint: "3 local sites", highlights: ["Open Tue–Sat", "Bilingual staff", "Family-friendly"] },
      { tag: "Program 2", title: "Youth Mentorship & Skills", description: "After-school tutoring, creative workshops, and career shadowing with local volunteers.", priceHint: "180 students", highlights: ["Small mentor ratios", "Laptop lending", "Summer camp"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} believes strong communities are built through steady, respectful partnership. ${desc}`,
      "With audited transparency and deep local roots, 92 cents of every dollar contributed flows straight into community programs and neighborhood support.",
    ],
    aboutHighlights: [
      { label: "Program ratio", value: "92% direct" },
      { label: "Active volunteers", value: "380+" },
      { label: "People reached", value: "4,200 / yr" },
      { label: "Transparency", value: "Platinum rated" },
    ],
    stats: [
      { value: "92%", label: "Direct to programs", detail: "Independently audited annually" },
      { value: "4,200+", label: "Residents supported", detail: "In the past 12 months" },
      { value: "380", label: "Volunteers", detail: "Giving 14,000+ hours yearly" },
    ],
    testimonials: [
      { quote: "The mentorship program gave my daughter confidence and a community that genuinely celebrates her curiosity.", author: "Denise Alvarez", role: "Parent & Volunteer", company: "Eastside Chapter" },
    ],
    pricing: [
      { name: "Monthly Supporter", price: "$25", period: "/ month", description: "Provides consistent resources for weekly neighborhood programs.", features: ["Annual impact letter", "Quarterly field updates", "Cancel anytime"], ctaLabel: "Support monthly" },
      { name: "Family Sponsor", price: "$100", period: "/ month", description: "Funds tutoring supplies, laptops, and seasonal essentials.", features: ["Named program updates", "Open house invitations", "Tax-deductible receipt"], ctaLabel: "Become a sponsor", highlighted: true },
    ],
    portfolio: [
      { category: "Impact Story", title: "Expanded Saturday Food & Study Hub", summary: "Opened a third community location serving 160 families each week.", outcome: "+45% reach", tone: "accent" },
      { category: "Education", title: "Summer Reading & Coding Camp", summary: "Six-week tuition-free enrichment connecting local youth with mentors.", outcome: "180 graduates", tone: "primary" },
    ],
    team: [
      { name: "Grace Mensah", role: "Executive Director", bio: "Community organizer dedicated to accessible education and dignified family support.", initials: "GM" },
      { name: "Robert Chen", role: "Director of Programs", bio: "Oversees neighborhood hubs, volunteer training, and annual impact audits.", initials: "RC" },
    ],
    faqs: [
      { question: "Are donations tax-deductible?", answer: "Yes, every contribution receives an immediate itemized receipt for your records." },
      { question: "How can I volunteer with my team?", answer: "Message our coordinator to schedule a half-day group volunteer shift on a weekday or Saturday." },
    ],
    ctaHeading: "Lend a hand or partner with our team.",
    ctaDescription: "Reach out to volunteer, organize a community drive, or request our latest annual impact report.",
    contactAddress: "620 Community Way, Suite 100, Minneapolis, MN",
    contactHours: "Tue–Sat, 9:00 AM – 5:00 PM",
    inquiryTopics: ["Volunteer", "Donations & grants", "Partner inquiry", "Annual report"],
    productsLabel: "Services",
  },
  other: {
    industry: "Modern Business",
    tone: "Clear, trustworthy, approachable",
    tagline: "Reliable expertise delivered with care and transparency.",
    eyebrow: "Crafted around your goals",
    heroHeadline: "Practical solutions designed to help you move forward with confidence.",
    primaryCta: { label: "Get in touch", href: "/contact" },
    secondaryCta: { label: "Explore services", href: "/services" },
    defaultPages: ["home", "about", "services", "contact"],
    highlightStats: [
      { value: "100%", label: "Transparent process" },
      { value: "4.9/5", label: "Client rating" },
      { value: "24 hr", label: "Response time" },
    ],
    features: [
      { icon: "sparkles", title: "Tailored to your needs", description: "Every engagement adapts around your real priorities and timeline." },
      { icon: "shield", title: "Clear communication", description: "Straightforward milestones and honest expectations from day one." },
      { icon: "clock", title: "Reliable delivery", description: "Responsive service focused on dependable results you can count on." },
    ],
    services: [
      { tag: "Core", title: "Essential Service Package", description: "A focused starting engagement built to deliver clear, immediate value.", priceHint: "Custom quote", highlights: ["Initial discovery", "Guided delivery", "Follow-up support"] },
      { tag: "Full", title: "Comprehensive Partnership", description: "End-to-end execution with dedicated support and ongoing optimization.", priceHint: "Monthly or fixed", highlights: ["Priority scheduling", "Regular reviews", "Direct access"] },
    ],
    aboutParagraphs: (name, desc) => [
      `${name} is built around straightforward quality and attentive service. ${desc}`,
      "We focus on the fundamentals—listening carefully, communicating clearly, and delivering work that genuinely makes life easier for the people we serve.",
    ],
    aboutHighlights: [
      { label: "Response time", value: "< 24 hours" },
      { label: "Satisfaction", value: "4.9 / 5" },
      { label: "Approach", value: "Transparent" },
      { label: "Consultation", value: "Complimentary" },
    ],
    stats: [
      { value: "250+", label: "Projects completed", detail: "With repeat partners" },
      { value: "4.9/5", label: "Customer rating", detail: "Verified feedback" },
      { value: "24 hr", label: "Average reply", detail: "Direct human support" },
    ],
    testimonials: [
      { quote: "Responsive, thoughtful, and genuinely easy to work with from the very first conversation.", author: "Jordan Taylor", role: "Client", company: "Local Partner" },
    ],
    pricing: [
      { name: "Starter", price: "$450", period: "project", description: "Ideal for focused needs and quick turnaround.", features: ["Discovery call", "Core deliverables", "1 round of revisions"], ctaLabel: "Get started" },
      { name: "Standard", price: "$1,200", period: "project", description: "Complete support with tailored guidance and follow-through.", features: ["Dedicated lead", "Expanded scope", "Priority support"], ctaLabel: "Choose Standard", highlighted: true },
    ],
    portfolio: [
      { category: "Featured", title: "Recent Client Engagement", summary: "Delivered a clear, dependable outcome ahead of the target launch window.", outcome: "5-star feedback", tone: "primary" },
      { category: "Highlight", title: "Ongoing Team Support", summary: "Consistent quality across quarterly priorities and new initiatives.", outcome: "Multi-year partner", tone: "accent" },
    ],
    team: [
      { name: "Alex Morgan", role: "Founder", bio: "Leads strategy, client care, and quality standards across every project.", initials: "AM" },
      { name: "Taylor Reed", role: "Operations Lead", bio: "Ensures smooth timelines, crisp communication, and reliable delivery.", initials: "TR" },
    ],
    faqs: [
      { question: "How do we get started?", answer: "Send a short note through the contact form and we will follow up within one business day." },
      { question: "Do you offer custom packages?", answer: "Yes, we gladly adjust scope and timelines to fit your exact goals." },
    ],
    ctaHeading: "Let's talk through what you need.",
    ctaDescription: "Send a brief message and receive a thoughtful response within one business day.",
    contactAddress: "400 Main Street, Suite 200",
    contactHours: "Mon–Fri, 9:00 AM – 5:30 PM",
    inquiryTopics: ["General inquiry", "Request a quote", "Schedule a call", "Partnership"],
    productsLabel: "Services",
  },
};

export function generateDemoDesign(brief: Brief, plan?: PlannerOutput): DesignSystem {
  const style: VisualStyle = brief.visualStyle || "modern-tech";

  const baseTokens: Record<VisualStyle, Omit<DesignSystem, "visualDirection">> = {
    "modern-tech": {
      styleName: "Modern Tech",
      themeMode: "light",
      colors: {
        background: "#ffffff",
        surface: "#ffffff",
        surfaceMuted: "#f4f6fb",
        text: "#0f172a",
        textMuted: "#475569",
        primary: "#4f46e5",
        primaryForeground: "#ffffff",
        accent: "#0ea5e9",
        border: "#e2e8f0",
      },
      typography: { headingFont: "sans", bodyFont: "sans", headingTracking: "tight", scale: "balanced" },
      spacing: { density: "balanced", radius: "soft" },
      buttonStyle: "solid",
    },
    "editorial-minimal": {
      styleName: "Editorial Minimal",
      themeMode: "light",
      colors: {
        background: "#faf9f6",
        surface: "#ffffff",
        surfaceMuted: "#f2efe9",
        text: "#1c1917",
        textMuted: "#57534e",
        primary: "#1c1917",
        primaryForeground: "#faf9f6",
        accent: "#b45309",
        border: "#e5e0d8",
      },
      typography: { headingFont: "serif", bodyFont: "sans", headingTracking: "tight", scale: "editorial" },
      spacing: { density: "airy", radius: "sharp" },
      buttonStyle: "solid",
    },
    "warm-artisan": {
      styleName: "Warm Artisan",
      themeMode: "light",
      colors: {
        background: "#fdf8f3",
        surface: "#fffdf9",
        surfaceMuted: "#f6ece1",
        text: "#292524",
        textMuted: "#57534e",
        primary: "#c2410c",
        primaryForeground: "#ffffff",
        accent: "#166534",
        border: "#e7d8c9",
      },
      typography: { headingFont: "serif", bodyFont: "sans", headingTracking: "normal", scale: "editorial" },
      spacing: { density: "airy", radius: "soft" },
      buttonStyle: "pill",
    },
    "bold-studio": {
      styleName: "Bold Studio",
      themeMode: "light",
      colors: {
        background: "#f8fafc",
        surface: "#ffffff",
        surfaceMuted: "#e2e8f0",
        text: "#09090b",
        textMuted: "#3f3f46",
        primary: "#0d9488",
        primaryForeground: "#ffffff",
        accent: "#09090b",
        border: "#cbd5e1",
      },
      typography: { headingFont: "display", bodyFont: "sans", headingTracking: "tight", scale: "editorial" },
      spacing: { density: "balanced", radius: "sharp" },
      buttonStyle: "solid",
    },
    "luxury-dark": {
      styleName: "Luxury Dark",
      themeMode: "dark",
      colors: {
        background: "#0b0f14",
        surface: "#121821",
        surfaceMuted: "#1a2230",
        text: "#f8fafc",
        textMuted: "#a8b3c4",
        primary: "#d4a359",
        primaryForeground: "#0b0f14",
        accent: "#94a3b8",
        border: "#243041",
      },
      typography: { headingFont: "serif", bodyFont: "sans", headingTracking: "wide", scale: "editorial" },
      spacing: { density: "airy", radius: "sharp" },
      buttonStyle: "outline",
    },
    "clean-corporate": {
      styleName: "Clean Corporate",
      themeMode: "light",
      colors: {
        background: "#ffffff",
        surface: "#ffffff",
        surfaceMuted: "#f1f5f9",
        text: "#0f172a",
        textMuted: "#475569",
        primary: "#1d4ed8",
        primaryForeground: "#ffffff",
        accent: "#0f766e",
        border: "#e2e8f0",
      },
      typography: { headingFont: "sans", bodyFont: "sans", headingTracking: "tight", scale: "balanced" },
      spacing: { density: "balanced", radius: "soft" },
      buttonStyle: "solid",
    },
  };

  const token = structuredClone(baseTokens[style]);

  if (brief.primaryColor) {
    token.colors.primary = brief.primaryColor;
    token.colors.primaryForeground = pickReadableForeground(brief.primaryColor);
    if (token.themeMode === "light") {
      token.colors.surfaceMuted = mixHex(token.colors.background, brief.primaryColor, 0.05);
    }
  }
  if (brief.accentColor) {
    token.colors.accent = brief.accentColor;
  }

  return {
    ...token,
    visualDirection: `A ${token.styleName.toLowerCase()} system pairing ${token.typography.headingFont} headings with ${token.spacing.density} spacing and WCAG-verified contrast tailored to ${plan?.brandName || "your brand"}.`,
  };
}

export function generateDemoPlan(brief: Brief): PlannerOutput {
  const type = inferWebsiteType(brief);
  const copy = DOMAIN_COPY[type];
  const brandName = inferBrandName(brief, type);
  const chosenPages =
    brief.requiredPages && brief.requiredPages.length > 0
      ? Array.from(new Set(["home", ...brief.requiredPages] as PageOption[]))
      : copy.defaultPages;

  const pageTitleMap: Record<PageOption, string> = {
    home: "Home",
    about: "About",
    services: "Services",
    products: "Products",
    pricing: "Pricing",
    portfolio: "Work",
    faq: "FAQ",
    contact: "Contact",
  };

  const pages: PlannerOutput["pages"] = chosenPages.slice(0, 7).map((slug) => {
    if (slug === "home") {
      const featureHeading =
        type === "restaurant"
          ? `What makes ${brandName} special`
          : type === "ecommerce"
            ? `Why shoppers love ${brandName}`
            : type === "wellness"
              ? `Thoughtful care at ${brandName}`
              : type === "education"
                ? `Why learners choose ${brandName}`
                : type === "nonprofit"
                  ? `How ${brandName} creates impact`
                  : `Why people choose ${brandName}`;
      const homeSections: PlannerOutput["pages"][number]["sections"] = [
        { type: "hero", heading: copy.heroHeadline, goal: "Establish value proposition and primary action" },
        { type: "stats", heading: "At a glance", goal: "Reinforce credibility with illustrative highlights" },
        { type: "features", heading: featureHeading, goal: "Highlight core differentiators" },
        {
          type: "testimonials",
          heading:
            type === "restaurant"
              ? "From neighborhood guests"
              : type === "ecommerce"
                ? "Customer notes"
                : "Trusted feedback",
          goal: "Share illustrative social proof",
        },
        { type: "cta", heading: copy.ctaHeading, goal: "Drive conversion to contact or offering" },
      ];
      return {
        slug: "home",
        title: "Home",
        purpose: "Introduce the brand clearly and guide visitors toward key offerings.",
        sections: homeSections,
      };
    }
    if (slug === "about") {
      return {
        slug: "about",
        title: "About",
        purpose: "Share the story, values, and people behind the organization.",
        sections: [
          { type: "about", heading: `Built with intention at ${brandName}`, goal: "Communicate mission and background" },
          { type: "team", heading: "People behind the work", goal: "Humanize the brand with grounded bios" },
          { type: "cta", heading: copy.ctaHeading, goal: "Invite next steps" },
        ],
      };
    }
    if (slug === "services" || slug === "products") {
      return {
        slug,
        title: pageTitleMap[slug],
        purpose: `Present core ${slug} with transparent outcomes and details.`,
        sections: [
          { type: "services", heading: slug === "products" ? "Signature Collection" : "What we offer", goal: "Detail offerings clearly" },
          { type: "features", heading: "Included in every engagement", goal: "Outline quality standards" },
          { type: "cta", heading: copy.ctaHeading, goal: "Encourage inquiries" },
        ],
      };
    }
    if (slug === "pricing") {
      return {
        slug: "pricing",
        title: "Pricing",
        purpose: "Clarify transparent options and common questions.",
        sections: [
          { type: "pricing", heading: "Clear, predictable options", goal: "Compare tiers cleanly" },
          { type: "faq", heading: "Common questions", goal: "Resolve hesitation before reaching out" },
        ],
      };
    }
    if (slug === "portfolio") {
      return {
        slug: "portfolio",
        title: "Work",
        purpose: "Showcase representative projects and measurable outcomes.",
        sections: [
          { type: "portfolio", heading: "Selected work & highlights", goal: "Demonstrate craft and impact" },
          { type: "testimonials", heading: "What partners say", goal: "Pair results with voices" },
          { type: "cta", heading: copy.ctaHeading, goal: "Convert interest into a conversation" },
        ],
      };
    }
    if (slug === "faq") {
      return {
        slug: "faq",
        title: "FAQ",
        purpose: "Answer practical questions clearly and concisely.",
        sections: [
          { type: "faq", heading: "Frequently asked questions", goal: "Remove common friction points" },
          { type: "cta", heading: "Still have a question?", goal: "Route visitors to contact" },
        ],
      };
    }
    return {
      slug: "contact",
      title: "Contact",
      purpose: "Make it effortless to get in touch, request details, or visit.",
      sections: [
        { type: "contact", heading: `Connect with ${brandName}`, goal: "Provide validated form and direct contact info" },
      ],
    };
  });

  // Ensure Contact is always available if user didn't exclude everything
  if (!pages.some((p) => p.slug === "contact") && pages.length < 8) {
    pages.push({
      slug: "contact",
      title: "Contact",
      purpose: "Offer a clear channel for inquiries.",
      sections: [{ type: "contact", heading: `Connect with ${brandName}`, goal: "Collect visitor inquiries" }],
    });
  }

  const primaryCta = pages.some((p) => p.slug === copy.primaryCta.href.replace("/", ""))
    ? copy.primaryCta
    : { label: copy.primaryCta.label, href: "/contact" };

  return {
    brandName,
    tagline: copy.tagline,
    industry: copy.industry,
    tone: copy.tone,
    targetAudience:
      brief.targetAudience?.trim() || "Prospective customers seeking a clear, trustworthy partner",
    primaryCta,
    pages,
    rationale: `Proposed a ${pages.length}-page ${copy.industry.toLowerCase()} architecture emphasizing clear navigation, social proof, and a direct path to ${primaryCta.href === "/contact" ? "contacting the team" : primaryCta.label.toLowerCase()}.`,
  };
}

export function generateDemoSite(
  brief: Brief,
  plan: PlannerOutput,
  design: DesignSystem
): SiteDocument {
  const type = inferWebsiteType(brief);
  const copy = DOMAIN_COPY[type];
  const brandName = plan.brandName;
  const domainHint = getDomainHint(brandName);
  const validSlugs = new Set(plan.pages.map((p) => p.slug));

  const resolveSafeHref = (href: string, fallback = "/contact") => {
    if (href === "/") return "/";
    const slug = href.replace(/^\/+/, "");
    return validSlugs.has(slug) ? `/${slug}` : validSlugs.has(fallback.replace("/", "")) ? fallback : "/";
  };

  const buildSection = (pageSlug: string, sectionType: Section["type"], idx: number): Section => {
    const id = `${pageSlug}-${sectionType}-${idx + 1}`;
    const shortDesc = summarizeSentence(brief.businessDescription, 185);
    switch (sectionType) {
      case "hero":
        return {
          id,
          type: "hero",
          eyebrow: copy.eyebrow,
          headline: copy.heroHeadline,
          subheadline: shortDesc,
          primaryCta: {
            label: plan.primaryCta.label,
            href: resolveSafeHref(plan.primaryCta.href),
          },
          secondaryCta: {
            label: copy.secondaryCta.label,
            href: resolveSafeHref(copy.secondaryCta.href, validSlugs.has("about") ? "/about" : "/contact"),
          },
          layout:
            brief.visualStyle === "editorial-minimal"
              ? "editorial"
              : brief.visualStyle === "luxury-dark"
                ? "centered"
                : "split",
          visualStyle:
            type === "saas"
              ? "metrics"
              : type === "portfolio" || type === "agency"
                ? "editorial-frame"
                : "cards",
          highlightStats: copy.highlightStats,
        };
      case "stats":
        return {
          id,
          type: "stats",
          items: copy.stats,
        };
      case "features":
        return {
          id,
          type: "features",
          eyebrow: type === "restaurant" ? "Our craft" : type === "wellness" ? "Our approach" : "Why choose us",
          heading:
            type === "restaurant"
              ? `Fresh, unhurried quality at ${brandName}`
              : type === "ecommerce"
                ? `Crafted with care at ${brandName}`
                : type === "wellness"
                  ? `Supportive care at ${brandName}`
                  : `Built around clarity at ${brandName}`,
          description: `Designed specifically for ${plan.targetAudience.toLowerCase()}.`,
          columns: "3",
          items: copy.features,
        };
      case "services":
        return {
          id,
          type: "services",
          eyebrow: pageSlug === "products" ? (type === "restaurant" ? "Daily Menu" : "Collection") : "Offerings",
          heading:
            pageSlug === "products"
              ? type === "restaurant"
                ? `Fresh from the ${brandName} kitchen`
                : `Signature ${copy.productsLabel.toLowerCase()}`
              : "How we can help",
          description: shortDesc,
          items: copy.services,
        };
      case "about":
        return {
          id,
          type: "about",
          eyebrow: "Our story",
          heading: `Thoughtful craft behind ${brandName}`,
          paragraphs: copy.aboutParagraphs(brandName, shortDesc),
          highlights: copy.aboutHighlights,
          cta: { label: "Get in touch", href: resolveSafeHref("/contact") },
        };
      case "testimonials":
        return {
          id,
          type: "testimonials",
          eyebrow: type === "restaurant" ? "Guest notes" : "Kind words",
          heading:
            type === "restaurant"
              ? "What our neighborhood guests say"
              : type === "ecommerce"
                ? "What customers are saying"
                : "What people say about working with us",
          items: copy.testimonials,
        };
      case "pricing":
        return {
          id,
          type: "pricing",
          eyebrow: type === "restaurant" ? "Boxes & Catering" : "Transparent options",
          heading:
            type === "restaurant"
              ? "Weekly boxes & catering options"
              : "Straightforward pricing with no surprises",
          description:
            type === "restaurant"
              ? "Reserve fresh weekly pickups or request custom platters for your next gathering."
              : "Choose the option that fits your needs, and adjust anytime.",
          plans: copy.pricing.map((p) => ({
            ...p,
            ctaHref: resolveSafeHref("/contact"),
          })),
        };
      case "portfolio":
        return {
          id,
          type: "portfolio",
          eyebrow: "Selected work",
          heading: "Recent projects & highlights",
          description: `Representative work showing how ${brandName} delivers dependable results.`,
          items: copy.portfolio,
        };
      case "team":
        return {
          id,
          type: "team",
          eyebrow: "Team",
          heading: "Meet the people behind the work",
          description: "Experienced specialists committed to responsive, thoughtful delivery.",
          members: copy.team,
        };
      case "faq":
        return {
          id,
          type: "faq",
          eyebrow: "Details",
          heading: "Frequently asked questions",
          items: copy.faqs,
        };
      case "cta":
        return {
          id,
          type: "cta",
          eyebrow: "Next step",
          heading: copy.ctaHeading,
          description: copy.ctaDescription,
          primaryCta: { label: plan.primaryCta.label, href: resolveSafeHref("/contact") },
          secondaryCta: validSlugs.has("about")
            ? { label: "Learn more about us", href: "/about" }
            : undefined,
        };
      case "contact": {
        const inferredCity = inferCityFromDescription(brief.businessDescription);
        const address = inferredCity
          ? `${copy.contactAddress.split(",")[0]}, ${inferredCity} (illustrative)`
          : copy.contactAddress;
        return {
          id,
          type: "contact",
          eyebrow: type === "restaurant" ? "Visit & Contact" : "Contact",
          heading:
            type === "restaurant" ? `Visit or write to ${brandName}` : `Get in touch with ${brandName}`,
          description:
            type === "restaurant"
              ? "Stop by our counter, ask about pre-orders, or inquire about workshops and catering."
              : "Have a question or ready to start? Send a note below and our team will respond promptly.",
          email: `hello@${domainHint}`,
          phone: "+1 (555) 014-2890",
          address,
          hours: copy.contactHours,
          formHeading: type === "restaurant" ? "Send an order or event inquiry" : "Send us a message",
          formSubmitLabel: "Send message",
          inquiryTopics: copy.inquiryTopics,
        };
      }
    }
  };

  const pages: SitePage[] = plan.pages.map((p) => ({
    id: `page-${slugify(p.slug)}`,
    slug: p.slug,
    title: p.title,
    description: p.purpose,
    showInNav: true,
    sections: p.sections.map((s, idx) => buildSection(p.slug, s.type, idx)),
  }));

  const navLinks = pages.map((p) => ({
    label: p.title,
    href: p.slug === "home" ? "/" : `/${p.slug}`,
  }));

  const footerPrimary = navLinks.slice(0, 4);
  const footerSecondary = navLinks.slice(4);

  return {
    siteName: brandName,
    tagline: plan.tagline,
    logoInitials: getInitials(brandName),
    description: summarizeSentence(brief.businessDescription, 180),
    domainHint,
    theme: design,
    navLinks,
    navCta: {
      label: plan.primaryCta.label,
      href: resolveSafeHref(plan.primaryCta.href),
    },
    footer: {
      summary: plan.tagline,
      columns: [
        { heading: "Explore", links: footerPrimary },
        {
          heading: footerSecondary.length > 0 ? "More" : "Connect",
          links:
            footerSecondary.length > 0
              ? footerSecondary
              : [{ label: "Contact", href: resolveSafeHref("/contact") }],
        },
      ],
      copyright: `© ${new Date().getFullYear()} ${brandName}. All rights reserved.`,
      socialLabels: ["LinkedIn", "Instagram", "X"],
    },
    pages,
    meta: {
      mode: "demo",
      updatedAt: new Date().toISOString(),
    },
  };
}
