import type { Metadata } from "next";
import { BakerySite } from "@/components/bakery/bakery-site";

export const metadata: Metadata = {
  title: "Golden Crumb Bakery — Artisan Sourdough, Pastries & Espresso",
  description:
    "Independent cream, warm brown, and gold bakery storefront built in SiteForge AI featuring hearth sourdough, laminated croissants, seasonal tarts, testimonials, contact form, and simulated online ordering.",
};

export default function BakeryPage() {
  return <BakerySite />;
}
