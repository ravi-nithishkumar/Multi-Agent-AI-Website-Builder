import Link from "next/link";
import { ShieldAlert, ArrowLeft, Terminal, Database } from "lucide-react";

export function SupabaseSetupCard({ context = "this page" }: { context?: string }) {
  return (
    <div className="mx-auto w-full max-w-2xl rounded-2xl border border-amber-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-amber-700">
          <ShieldAlert className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
            Auth Setup Required
          </span>
          <h1 className="mt-2 text-xl font-semibold tracking-tight text-zinc-950">
            Connect Supabase Auth to access {context}
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-zinc-600">
            SiteForge AI does <strong>not</strong> fake authentication. To enable real email/password
            sign-up, sign-in, password reset, and per-user project protection, add your Supabase
            project credentials to <code className="font-mono text-zinc-900">.env.local</code> and
            restart the server.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-zinc-100 space-y-2">
        <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-400">
          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
          Required environment variables in .env.local
        </div>
        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-emerald-300">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-public-key
# Optional (recommended for password reset links):
# NEXT_PUBLIC_SITE_URL=http://localhost:3000`}
        </pre>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-700 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-zinc-900">
          <Database className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
          Quick Setup Checklist
        </div>
        <ol className="list-decimal list-inside space-y-1">
          <li>Create a free project at <strong>supabase.com</strong>.</li>
          <li>Under <strong>Project Settings → API</strong>, copy Project URL &amp; anon public key into <code className="font-mono">.env.local</code>.</li>
          <li>Under <strong>Authentication → URL Configuration</strong>, add <code className="font-mono">http://localhost:3000/auth/callback</code> and <code className="font-mono">http://localhost:3000/reset-password</code> to Redirect URLs.</li>
          <li>Run <code className="font-mono">supabase/migrations/001_user_projects.sql</code> in the SQL Editor for RLS-protected per-user projects.</li>
          <li>Restart <code className="font-mono">pnpm dev</code>.</li>
        </ol>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Link
          href="/"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-sm font-medium text-white hover:bg-zinc-800 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Homepage
        </Link>
        <Link
          href="/bakery"
          className="inline-flex h-10 items-center rounded-xl border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
        >
          View public Golden Crumb Bakery
        </Link>
      </div>
    </div>
  );
}
