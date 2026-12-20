import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";

export function AppFooter() {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="space-y-1.5">
          <BrandLogo size="sm" />
          <p className="text-xs text-zinc-500">
            Multi-agent website builder with safe schema rendering, live editing, and clean ZIP exports.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-zinc-600">
          <Link href="/studio" className="hover:text-zinc-950 transition-colors">
            Multi-Agent Studio
          </Link>
          <Link href="/create" className="hover:text-zinc-950 transition-colors">
            Create a website
          </Link>
          <Link href="/workspace/sample-northbeam" className="hover:text-zinc-950 transition-colors">
            Sample workspace
          </Link>
          <Link href="/workspace" className="hover:text-zinc-950 transition-colors">
            Recent projects
          </Link>
          <Link href="/bakery" className="hover:text-zinc-950 transition-colors">
            Golden Crumb Bakery
          </Link>
        </div>
      </div>
    </footer>
  );
}
