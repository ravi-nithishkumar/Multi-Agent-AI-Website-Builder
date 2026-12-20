import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/toast";
import { AuthProvider } from "@/components/auth/auth-provider";

export const metadata: Metadata = {
  title: "SiteForge AI — Multi-Agent AI Website Builder",
  description:
    "Turn a plain-language business description into a polished, editable multi-page website using coordinated Planner, Design, Developer, and Reviewer agents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#fafafa] text-zinc-950 antialiased selection:bg-indigo-100 selection:text-indigo-900">
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
