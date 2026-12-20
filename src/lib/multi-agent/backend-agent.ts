import type { Brief, PlannerOutput } from "../schema";
import { slugify } from "../utils";
import {
  STUDIO_AGENT_META,
  type AgentStageSummary,
  type BackendAgentOutput,
  type BackendApiRouteSpec,
  type BackendDataModelSpec,
  type StudioExportFile,
} from "./types";

function inferDomainProfile(brief: Brief, plan: PlannerOutput): string {
  const hay = `${brief.websiteType} ${plan.industry} ${brief.businessDescription}`.toLowerCase();
  if (/bak(ery|er|ing)|cafe|coffee|restaurant|bistro|pastry|food|catering/.test(hay)) {
    return "food-ordering";
  }
  if (/saas|software|analytics|platform|crm|api|b2b|startup/.test(hay)) {
    return "saas-app";
  }
  if (/store|shop|ecommerce|product|retail|apparel|merch/.test(hay)) {
    return "ecommerce";
  }
  if (/wellness|clinic|yoga|fitness|studio|spa|health|dental/.test(hay)) {
    return "booking";
  }
  return "lead-capture";
}

/**
 * Agent 4: Backend Development Agent
 * Generates a domain-matched backend blueprint (API route specs, SQL schema,
 * TypeScript handler stubs, env variable template, and security checklist).
 */
export function runBackendAgent(
  brief: Brief,
  plan: PlannerOutput,
  includeBackend = true
): AgentStageSummary<BackendAgentOutput> {
  const started = Date.now();
  const domainProfile = inferDomainProfile(brief, plan);
  const slug = slugify(plan.brandName) || "siteforge-project";

  let apiRoutes: BackendApiRouteSpec[];
  let dataModels: BackendDataModelSpec[];

  if (domainProfile === "food-ordering") {
    apiRoutes = [
      {
        method: "GET",
        path: "/api/menu",
        purpose: "Return daily menu items, categories, pricing & allergen tags",
        validation: "Optional category query enum",
        auth: "public",
      },
      {
        method: "POST",
        path: "/api/orders",
        purpose: "Create pickup or local delivery pre-order and compute totals server-side",
        validation: "Zod schema: items[], fulfillment, pickupSlot, customerEmail",
        auth: "public",
      },
      {
        method: "POST",
        path: "/api/contact",
        purpose: "Accept catering, custom cake, and allergen inquiries",
        validation: "Zod schema: name, email, topic, message (max 1000 chars)",
        auth: "public",
      },
      {
        method: "GET",
        path: "/api/health",
        purpose: "Service readiness check for hosting monitors",
        validation: "None",
        auth: "public",
      },
    ];
    dataModels = [
      {
        name: "menu_items",
        fields: ["id", "name", "category", "price_cents", "allergens", "available"],
        notes: "Store prices in integer cents to avoid floating-point rounding drift.",
      },
      {
        name: "orders",
        fields: ["id", "order_ref", "customer_name", "customer_email", "fulfillment", "pickup_slot", "total_cents", "status", "created_at"],
        notes: "Server recomputes totals from menu_items before saving.",
      },
      {
        name: "inquiries",
        fields: ["id", "name", "email", "topic", "message", "created_at"],
        notes: "Stores contact form submissions with rate-limit metadata.",
      },
    ];
  } else if (domainProfile === "saas-app") {
    apiRoutes = [
      {
        method: "GET",
        path: "/api/plans",
        purpose: "Serve pricing tiers and feature limits",
        validation: "Optional billing interval query (monthly|annual)",
        auth: "public",
      },
      {
        method: "POST",
        path: "/api/leads",
        purpose: "Capture demo requests and trial signups",
        validation: "Zod schema: name, workEmail, company, teamSize",
        auth: "public",
      },
      {
        method: "GET",
        path: "/api/workspace/summary",
        purpose: "Return authenticated tenant workspace summary",
        validation: "Requires verified HTTP-only session cookie",
        auth: "session",
      },
      {
        method: "GET",
        path: "/api/health",
        purpose: "Service health probe",
        validation: "None",
        auth: "public",
      },
    ];
    dataModels = [
      {
        name: "users",
        fields: ["id", "email", "name", "role", "created_at"],
        notes: "Passwords hashed with Argon2/bcrypt or delegated to OAuth provider.",
      },
      {
        name: "leads",
        fields: ["id", "name", "work_email", "company", "message", "source", "created_at"],
        notes: "Rate-limited contact & demo signup pipeline.",
      },
      {
        name: "subscriptions",
        fields: ["id", "user_id", "plan_slug", "status", "current_period_end"],
        notes: "Synced from payment provider webhooks after signature verification.",
      },
    ];
  } else if (domainProfile === "ecommerce") {
    apiRoutes = [
      {
        method: "GET",
        path: "/api/products",
        purpose: "List catalog products with filtering & stock flags",
        validation: "Query params: category, search, limit",
        auth: "public",
      },
      {
        method: "POST",
        path: "/api/checkout/session",
        purpose: "Validate cart items and initialize checkout session",
        validation: "Zod schema: items[{ productId, qty }] (server-side pricing)",
        auth: "public",
      },
      {
        method: "POST",
        path: "/api/contact",
        purpose: "Handle customer support and wholesale questions",
        validation: "Zod schema: name, email, message",
        auth: "public",
      },
    ];
    dataModels = [
      {
        name: "products",
        fields: ["id", "slug", "title", "price_cents", "inventory_qty", "active"],
        notes: "Supports soft-delete via active boolean.",
      },
      {
        name: "orders",
        fields: ["id", "customer_email", "subtotal_cents", "tax_cents", "status", "created_at"],
        notes: "Totals calculated server-side from catalog rows.",
      },
    ];
  } else {
    apiRoutes = [
      {
        method: "POST",
        path: "/api/contact",
        purpose: `Validate and store incoming client inquiries for ${plan.brandName}`,
        validation: "Zod schema: name, email, subject, message",
        auth: "public",
      },
      {
        method: "POST",
        path: "/api/bookings",
        purpose:
          domainProfile === "booking"
            ? "Schedule appointments or studio sessions"
            : "Request discovery call or consultation slot",
        validation: "Zod schema: name, email, preferredDate, service",
        auth: "public",
      },
      {
        method: "POST",
        path: "/api/newsletter",
        purpose: "Double opt-in newsletter subscription",
        validation: "Email format check + rate limit",
        auth: "public",
      },
      {
        method: "GET",
        path: "/api/health",
        purpose: "Service readiness check",
        validation: "None",
        auth: "public",
      },
    ];
    dataModels = [
      {
        name: "inquiries",
        fields: ["id", "name", "email", "subject", "message", "created_at"],
        notes: "Primary contact form storage.",
      },
      {
        name: "bookings",
        fields: ["id", "name", "email", "service", "requested_for", "status", "created_at"],
        notes: "Appointment or consultation requests.",
      },
    ];
  }

  const envVariables = [
    { name: "DATABASE_URL", required: true, purpose: "PostgreSQL / SQLite connection string (keep server-side only)" },
    { name: "RESEND_API_KEY", required: false, purpose: "Optional transactional email key for contact notifications" },
    { name: "ALLOWED_ORIGIN", required: true, purpose: "Canonical site URL for CORS / CSRF checks" },
  ];

  const securityControls = [
    "Server-side Zod validation with bounded request body sizes (prevents payload abuse).",
    "Zero client exposure of DATABASE_URL or email provider keys.",
    "Parameterized SQL queries only (no raw string concatenation).",
    "Rate-limiting and spam protection recommended on public POST routes before production.",
  ];

  const sqlSchema = `-- Generated by SiteForge AI Backend Development Agent (Demo Mode)
-- Project: ${plan.brandName} (${domainProfile})
-- Note: Review column types for your target database (PostgreSQL / SQLite).

${dataModels
  .map((model) => {
    const cols = model.fields.map((f) => {
      if (f === "id") return "  id TEXT PRIMARY KEY";
      if (f.endsWith("_cents") || f.endsWith("_qty")) return `  ${f} INTEGER NOT NULL DEFAULT 0`;
      if (f === "available" || f === "active") return `  ${f} BOOLEAN NOT NULL DEFAULT TRUE`;
      if (f === "created_at") return `  ${f} TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP`;
      return `  ${f} TEXT NOT NULL`;
    });
    return `-- ${model.notes}\nCREATE TABLE IF NOT EXISTS ${model.name} (\n${cols.join(",\n")}\n);`;
  })
  .join("\n\n")}
`;

  const handlerStub = `/**
 * Starter API route handlers generated by SiteForge AI (Backend Development Agent).
 * Runtime: Next.js App Router / Node.js 20+ (Demo Mode scaffold — wire to your DB before production).
 * Project: ${plan.brandName}
 */

export async function handleHealthCheck(): Promise<Response> {
  return Response.json({
    ok: true,
    service: "${slug}",
    timestamp: new Date().toISOString(),
  });
}

export async function handleContactSubmission(request: Request): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email) || message.length < 5) {
    return Response.json(
      { error: "Please provide a valid name, email, and message (min 5 characters)." },
      { status: 400 }
    );
  }

  // TODO: Persist via parameterized DB query and/or send email via RESEND_API_KEY.
  return Response.json(
    { ok: true, message: "Inquiry validated (connect database/email provider to persist)." },
    { status: 201 }
  );
}
`;

  const files: StudioExportFile[] = includeBackend
    ? [
        {
          path: "backend/api-spec.json",
          language: "json",
          description: "REST API endpoint contract & validation rules",
          content: JSON.stringify(
            {
              project: plan.brandName,
              domainProfile,
              generatedMode: "demo",
              routes: apiRoutes,
              securityControls,
            },
            null,
            2
          ),
        },
        {
          path: "backend/schema.sql",
          language: "sql",
          description: "Relational SQL table definitions for core entities",
          content: sqlSchema,
        },
        {
          path: "backend/route-handlers.ts",
          language: "ts",
          description: "Safe, typed starter API handler stubs (Next.js / Node 20)",
          content: handlerStub,
        },
      ]
    : [];

  const output: BackendAgentOutput = {
    domainProfile,
    runtime: "Next.js App Router API Routes (Node.js 20+)",
    apiRoutes,
    dataModels,
    envVariables,
    securityControls,
    files,
  };

  const durationMs = Math.max(12, Date.now() - started);

  return {
    id: "backend",
    ...STUDIO_AGENT_META.backend,
    status: "completed",
    durationMs,
    summary: `Designed ${apiRoutes.length} API endpoint(s), ${dataModels.length} SQL model(s), and ${files.length} scaffold file(s) for ${domainProfile}.`,
    tasks: [
      {
        id: "be-routes",
        label: "Define domain-matched REST API routes",
        status: "completed",
        detail: apiRoutes.map((r) => `${r.method} ${r.path}`).join(", "),
      },
      {
        id: "be-models",
        label: "Generate relational SQL schema",
        status: "completed",
        detail: `Tables: ${dataModels.map((m) => m.name).join(", ")}.`,
      },
      {
        id: "be-security",
        label: "Attach validation & env security contract",
        status: "completed",
        detail: `${envVariables.length} documented env vars (no secrets embedded).`,
      },
    ],
    output,
    logs: [
      `[Backend] Matched domain profile: "${domainProfile}".`,
      `[Backend] Specified ${apiRoutes.length} API route(s) and ${dataModels.length} data model(s).`,
      `[Backend] Emitted ${files.length} starter backend file(s) into export bundle.`,
      `[Backend] Handing off full stack artifacts to Testing & Bug Fixing Agent.`,
    ],
  };
}
