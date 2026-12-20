"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useAuth } from "./auth-provider";
import { SupabaseSetupCard } from "./setup-required-card";
import { AppNavbar } from "@/components/landing/navbar";
import { AppFooter } from "@/components/landing/footer";

export function AuthGuard({
  children,
  pageLabel = "the builder",
}: {
  children: ReactNode;
  pageLabel?: string;
}) {
  const { user, loading, configured } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (configured && !loading && !user) {
      const next = encodeURIComponent(pathname || "/workspace");
      router.replace(`/login?next=${next}`);
    }
  }, [configured, loading, user, pathname, router]);

  if (!configured) {
    return (
      <div className="min-h-screen flex flex-col bg-[#fafafa]">
        <AppNavbar />
        <main className="flex flex-1 items-center justify-center px-5 py-12">
          <SupabaseSetupCard context={pageLabel} />
        </main>
        <AppFooter />
      </div>
    );
  }

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fafafa]">
        <div className="flex items-center gap-2.5 text-sm text-zinc-500">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-600" aria-hidden="true" />
          <span>{loading ? "Checking session…" : "Redirecting to sign in…"}</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
