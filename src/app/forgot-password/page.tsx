"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { KeyRound, AlertCircle, CheckCircle2, ArrowLeft } from "lucide-react";
import { AppNavbar } from "@/components/landing/navbar";
import { AppFooter } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { SupabaseSetupCard } from "@/components/auth/setup-required-card";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default function ForgotPasswordPage() {
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase Auth is not configured. Check .env.local and restart the server.");
      return;
    }

    setSubmitting(true);
    try {
      const origin =
        (process.env.NEXT_PUBLIC_SITE_URL || "").trim().replace(/\/+$/, "") ||
        window.location.origin;

      const { error: resetError } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${origin}/auth/callback?next=/reset-password`,
      });
      if (resetError) {
        setError(resetError.message || "Could not send password reset email.");
        return;
      }
      setSent(true);
    } catch {
      setError("Could not reach the authentication service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa]">
      <AppNavbar />
      <main className="flex flex-1 items-center justify-center px-5 py-12">
        {!configured ? (
          <SupabaseSetupCard context="password reset" />
        ) : sent ? (
          <div className="mx-auto w-full max-w-md rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm text-center space-y-4">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
            <h1 className="text-xl font-semibold text-zinc-950">Reset link sent</h1>
            <p className="text-sm leading-relaxed text-zinc-600">
              If an account exists for <strong>{email.trim()}</strong>, you will receive an email
              with a link to choose a new password.
            </p>
            <Link
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800"
            >
              Back to Sign in
            </Link>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div className="space-y-1.5 text-center">
              <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                Reset your password
              </h1>
              <p className="text-sm text-zinc-600">
                Enter your email address and we&apos;ll send you a secure reset link.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-semibold text-zinc-900">
                  Email address
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 text-sm text-zinc-950 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <Button type="submit" size="lg" loading={submitting} className="w-full">
                <span>Send reset link</span>
              </Button>
            </form>

            <div className="text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-950"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Sign in
              </Link>
            </div>
          </div>
        )}
      </main>
      <AppFooter />
    </div>
  );
}
