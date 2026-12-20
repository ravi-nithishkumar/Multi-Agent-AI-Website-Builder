import { AppNavbar } from "@/components/landing/navbar";
import { AppFooter } from "@/components/landing/footer";
import { BriefForm } from "@/components/brief/brief-form";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata = {
  title: "Create a Website — SiteForge AI",
  description: "Describe your business, choose a visual style, and launch the multi-agent build workflow.",
};

export default function CreatePage() {
  return (
    <AuthGuard pageLabel="the website builder">
      <div className="min-h-screen flex flex-col bg-[#fafafa]">
        <AppNavbar />
        <main className="mx-auto w-full max-w-4xl flex-1 px-5 py-12 sm:px-8 sm:py-16">
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-indigo-600">
              New website brief
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
              Tell our agents what you&apos;re building.
            </h1>
            <p className="mt-2 text-sm text-zinc-600 sm:text-base">
              Share a short description and optional preferences. You can edit any page, color, or
              section right after generation.
            </p>
          </div>
          <BriefForm />
        </main>
        <AppFooter />
      </div>
    </AuthGuard>
  );
}
