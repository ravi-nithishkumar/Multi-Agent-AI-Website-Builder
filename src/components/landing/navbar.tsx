"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LogOut } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { ModeBadge, useAIStatus } from "@/components/ui/mode-badge";
import { useAuth } from "@/components/auth/auth-provider";

export function AppNavbar() {
  const router = useRouter();
  const { status, loading } = useAIStatus();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    router.replace("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 sm:gap-4 px-4 sm:px-8">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <Link href="/" className="hover:opacity-90 transition-opacity shrink-0">
            <BrandLogo />
          </Link>
          <div className="hidden sm:block">
            <ModeBadge status={status} loading={loading} />
          </div>
          <div className="sm:hidden">
            <ModeBadge status={status} loading={loading} compact className="px-2 py-0.5 text-[10px]" />
          </div>
        </div>

        <nav className="flex items-center gap-1.5 sm:gap-5 shrink-0" aria-label="Primary navigation">
          <Link
            href="/#workflow"
            className="hidden md:inline-block text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
          >
            Agents
          </Link>
          <Link
            href="/studio"
            className="text-xs sm:text-sm font-medium text-indigo-600 hover:text-indigo-700 transition-colors px-2 py-1 whitespace-nowrap"
          >
            Studio
          </Link>
          <Link
            href="/workspace"
            className="text-xs sm:text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors px-2 py-1 whitespace-nowrap"
          >
            Projects
          </Link>
          {user ? (
            <button
              type="button"
              onClick={() => void handleSignOut()}
              title={user.email || "Sign out"}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 sm:px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="text-xs sm:text-sm font-medium text-zinc-600 hover:text-zinc-950 transition-colors px-2 py-1 whitespace-nowrap"
            >
              Sign in
            </Link>
          )}
          <Link
            href="/create"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-950 px-3 sm:px-3.5 text-xs sm:text-sm font-medium text-white hover:bg-zinc-800 transition-colors shadow-sm whitespace-nowrap"
          >
            <span className="sm:hidden">Create</span>
            <span className="hidden sm:inline">Create a website</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
