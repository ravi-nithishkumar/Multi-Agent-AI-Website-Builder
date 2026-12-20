# SiteForge AI

**SiteForge AI** is a responsive, multi-agent AI website builder built with Next.js (App Router), TypeScript, Tailwind CSS v4, and Supabase Auth. Describe a business in plain language, pick a visual style and pages, run coordinated server-side agents (**Planner**, **Design**, **Developer**, **Reviewer** — plus the 5-agent Phase 1 **Studio**), edit in plain language, and export a clean ZIP archive.

## Live Preview

- **Temporary Preview URL:** [https://louise-reviews-too-aspects.trycloudflare.com/](https://louise-reviews-too-aspects.trycloudflare.com/) *(Cloudflare quick tunnel — active while local `pnpm dev` and `cloudflared` stay running)*

## Quick Start (Local)

### 1. Install dependencies
```bash
pnpm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

### 3. Configure Authentication (Supabase Auth)
SiteForge AI uses **Supabase Auth** (`@supabase/supabase-js` + `@supabase/ssr`) for real email/password sign-up, sign-in, session persistence, sign-out, password reset, and protecting builder/project pages (`/create`, `/studio`, `/workspace`, `/workspace/[id]`). **SiteForge AI never fakes login or stores plain-text passwords.**

If Supabase variables are missing, auth pages and protected routes display an **Auth Setup Required** notice listing the exact variables needed:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-public-key
# Optional (recommended for email verification & password reset links):
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Complete these steps in your Supabase dashboard:
1. Create a free project at https://supabase.com.
2. Copy **Project URL** and **anon public key** (Project Settings → API) into `.env.local`.
3. Under **Authentication → URL Configuration**, add these Redirect URLs:
   - `http://localhost:3000/auth/callback`
   - `http://localhost:3000/reset-password`
4. Open **SQL Editor → New Query** and run [`supabase/migrations/001_user_projects.sql`](supabase/migrations/001_user_projects.sql) to create the RLS-protected `public.projects` table (`auth.uid() = user_id` on SELECT/INSERT/UPDATE/DELETE).
5. Restart `pnpm dev`.

> **Per-user isolation:** Client project storage is strictly namespaced per authenticated Supabase user ID (`siteforge_ai_projects_v1:<userId>`), so each user sees only their own saved projects. The public homepage (`/`) and Golden Crumb Bakery showcase (`/bakery`) remain publicly viewable.

### 4. Demo Mode vs Live AI
- **Demo Mode (Free — no API credits required):**
  - Works out of the box even without OpenAI billing credits (`requestedMode: "demo"`).
  - Generates domain-matched copy across 12 business categories (bakery briefs produce bakery headlines, menu items, hours, and ordering CTAs — never SaaS analytics content).
  - Every Demo Mode screen, agent badge, preview banner, and export clearly labels illustrative demo content.
- **Live AI (Optional — server-side only):**
  - Add `OPENAI_API_KEY=sk-...` (optional `OPENAI_MODEL=gpt-4o-mini`) to `.env.local` and restart the server.
  - Keys are read strictly on the server and redacted from error responses/logs.
  - If your OpenAI account has exhausted billing credits (`HTTP 429 · insufficient_quota`), SiteForge AI stops loudly with a clear billing message, **Retry Live AI** button, and explicit labeled Demo Mode fallback option — it never silently presents Demo output as Live AI.

### 5. Run the app
```bash
pnpm dev
```
Open [http://localhost:3000](http://localhost:3000).

## Key Routes
| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Product landing page, `#workflow` overview, and interactive preview |
| `/bakery` | Public | Independent Golden Crumb Bakery showcase |
| `/login` | Public | Email & password sign-in (with show/hide toggle & Forgot password link) |
| `/signup` | Public | Email & password registration with password confirmation |
| `/forgot-password` | Public | Password reset email request flow |
| `/reset-password` | Recovery session | Choose a new password after opening reset email link |
| `/auth/callback` | Public | Supabase PKCE code-exchange callback handler |
| `/create` | Protected | Business brief form & generation launcher |
| `/studio` | Protected | Phase 1 5-agent SaaS dashboard (Free Demo Mode) |
| `/workspace` | Protected | User's saved projects dashboard |
| `/workspace/[id]` | Protected | Live preview, editing, agents, review & ZIP export |

## Security Notes
- `.env` and `.env.*` (except `.env.example`), `*.pem`, `*.key`, credentials files, `node_modules`, and build outputs are excluded in `.gitignore`.
- Passwords are handled exclusively by Supabase Auth — never stored, logged, or echoed by this app.
- Open-redirect protection validates all `?next=` redirect targets to same-origin relative paths.
- AI API keys stay strictly server-side; generated websites render safe escaped content with zero arbitrary browser JavaScript.

## Available Scripts
- `pnpm dev` — Start development server
- `pnpm typecheck` — TypeScript check (`tsc --noEmit`)
- `pnpm lint` — ESLint check
- `pnpm build` — Production build
- `pnpm start` — Start production server
