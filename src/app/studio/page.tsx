import type { Metadata } from "next";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import { AuthGuard } from "@/components/auth/auth-guard";

export const metadata: Metadata = {
  title: "Multi-Agent Builder Studio — SiteForge AI",
  description:
    "Phase 1 Multi-Agent AI Website Builder SaaS dashboard with Orchestrator, UI/UX Design, Frontend, Backend, and Testing & Bug Fixing agents in free Demo Mode.",
};

export default function StudioPage() {
  return (
    <AuthGuard pageLabel="Multi-Agent Studio">
      <StudioWorkspace />
    </AuthGuard>
  );
}
