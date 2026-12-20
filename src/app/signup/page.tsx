"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, UserPlus, AlertCircle, CheckCircle2 } from "lucide-react";
import { AppNavbar } from "@/components/landing/navbar";
import { AppFooter } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { SupabaseSetupCard } from "@/components/auth/setup-required-card";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured, sanitizeNextPath } from "@/lib/supabase/config";

function SignupFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = sanitizeNextPath(searchParams.get("next"), "/workspace");

  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);

  if (!configured) {
    return <SupabaseSetupCard context="sign up" />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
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

      const { data, error: authError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (authError) {
        setError(authError.message || "Could not create account.");
        return;
      }

      if (data.session) {
        router.replace(nextPath);
        router.refresh();
        return;
      }

      setEmailSentTo(trimmedEmail);
    } catch {
      setError("Could not reach the authentication service. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (emailSentTo) {
    return (
      <div className="mx-auto w-full max-w-md rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm text-center space-y-4">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
        <h1 className="text-xl font-semibold text-zinc-950">Check your email</h1>
        <p className="text-sm leading-relaxed text-zinc-600">
          We sent a verification link to <strong>{emailSentTo}</strong>. Open the link to confirm
          your account and sign in.
        </p>
        <Link
          href="/login"
          className="inline-flex h-10 items-center justify-center rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Back to Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="space-y-1.5 text-center">
        <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-indigo-600">
          <UserPlus className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
          Create your account
        </h1>
        <p className="text-sm text-zinc-600">
          Save and manage your own websites securely with Supabase Auth.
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
          <label htmlFor="signup-email" className="mb-1.5 block text-xs font-semibold text-zinc-900">
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 text-sm text-zinc-950 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="signup-password" className="mb-1.5 block text-xs font-semibold text-zinc-900">
            Password <span className="font-normal text-zinc-400">(min 8 characters)</span>
          </label>
          <div className="relative">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-3.5 pr-11 text-sm text-zinc-950 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="signup-confirm" className="mb-1.5 block text-xs font-semibold text-zinc-900">
            Confirm password
          </label>
          <div className="relative">
            <input
              id="signup-confirm"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 pl-3.5 pr-11 text-sm text-zinc-950 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <Button type="submit" size="lg" loading={submitting} className="w-full">
          <span>Create account</span>
        </Button>
      </form>

      <p className="text-center text-xs text-zinc-600">
        Already have an account?{" "}
        <Link
          href={`/login${nextPath !== "/workspace" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
          className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa]">
      <AppNavbar />
      <main className="flex flex-1 items-center justify-center px-5 py-12">
        <Suspense fallback={<Loader2 className="h-6 w-6 animate-spin text-zinc-400" />}>
          <SignupFormInner />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  );
}
