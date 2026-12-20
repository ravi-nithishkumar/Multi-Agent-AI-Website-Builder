"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Sparkles,
  Shield,
  Zap,
  Layers,
  Compass,
  Globe,
  Clock,
  Award,
  Users,
  Heart,
  TrendingUp,
  Check,
  Palette,
  Code2,
  Star,
  MapPin,
  Leaf,
  BookOpen,
  Briefcase,
  MessageSquare,
  ChevronDown,
  ArrowRight,
  Mail,
  Phone,
  CheckCircle2,
} from "lucide-react";
import type { DesignSystem, IconName, SafeLink, Section } from "@/lib/schema";
import { cn, safeUrl } from "@/lib/utils";

export type ViewportMode = "desktop" | "tablet" | "mobile";

const ICONS: Record<IconName, typeof Sparkles> = {
  sparkles: Sparkles,
  shield: Shield,
  zap: Zap,
  layers: Layers,
  compass: Compass,
  globe: Globe,
  clock: Clock,
  award: Award,
  users: Users,
  heart: Heart,
  trending: TrendingUp,
  check: Check,
  palette: Palette,
  code: Code2,
  star: Star,
  "map-pin": MapPin,
  leaf: Leaf,
  book: BookOpen,
  briefcase: Briefcase,
  message: MessageSquare,
};

interface SectionProps {
  section: Section;
  theme: DesignSystem;
  viewport: ViewportMode;
  onNavigate: (href: string) => void;
  selected?: boolean;
  onSelect?: () => void;
  isDemo?: boolean;
}

function getRadius(theme: DesignSystem): string {
  if (theme.spacing.radius === "sharp") return "6px";
  if (theme.spacing.radius === "pill") return "20px";
  return "12px";
}

function getButtonRadius(theme: DesignSystem): string {
  if (theme.buttonStyle === "pill") return "9999px";
  if (theme.spacing.radius === "sharp") return "6px";
  return "10px";
}

function getHeadingFont(theme: DesignSystem): string {
  if (theme.typography.headingFont === "serif") return "var(--font-newsreader), Georgia, serif";
  if (theme.typography.headingFont === "display")
    return "var(--font-space-grotesk), var(--font-inter), system-ui, sans-serif";
  if (theme.typography.headingFont === "mono") return "var(--font-mono), monospace";
  return "var(--font-inter), system-ui, sans-serif";
}

function getTracking(theme: DesignSystem): string {
  if (theme.typography.headingTracking === "tight") return "-0.03em";
  if (theme.typography.headingTracking === "wide") return "0.02em";
  return "-0.015em";
}

function getSectionPadding(theme: DesignSystem, viewport: ViewportMode): string {
  if (viewport === "mobile") return "40px 20px";
  if (viewport === "tablet") return "52px 28px";
  if (theme.spacing.density === "compact") return "52px 40px";
  if (theme.spacing.density === "airy") return "84px 48px";
  return "68px 44px";
}

function ActionButton({
  link,
  theme,
  variant = "primary",
  onNavigate,
  inverted = false,
  fullWidth = false,
}: {
  link: SafeLink;
  theme: DesignSystem;
  variant?: "primary" | "secondary";
  onNavigate: (href: string) => void;
  inverted?: boolean;
  fullWidth?: boolean;
}) {
  const isOutline = theme.buttonStyle === "outline" && variant === "primary" && !inverted;
  const href = safeUrl(link.href);
  const style = inverted
    ? variant === "primary"
      ? {
          backgroundColor: theme.colors.primaryForeground,
          color: theme.colors.primary,
          borderColor: theme.colors.primaryForeground,
          borderRadius: getButtonRadius(theme),
        }
      : {
          backgroundColor: "transparent",
          color: theme.colors.primaryForeground,
          borderColor: "rgba(255,255,255,0.45)",
          borderRadius: getButtonRadius(theme),
        }
    : variant === "primary"
      ? {
          backgroundColor: isOutline ? "transparent" : theme.colors.primary,
          color: isOutline ? theme.colors.primary : theme.colors.primaryForeground,
          borderColor: theme.colors.primary,
          borderRadius: getButtonRadius(theme),
        }
      : {
          backgroundColor: theme.colors.surface,
          color: theme.colors.text,
          borderColor: theme.colors.border,
          borderRadius: getButtonRadius(theme),
        };

  const sharedClass = cn(
    "inline-flex items-center justify-center gap-2 border px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-90 cursor-pointer",
    fullWidth && "w-full"
  );

  // Use a button for in-preview page/section navigation so middle-click or link
  // crawlers never hit 404 routes on the host SiteForge AI app.
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <button
        type="button"
        onClick={() => onNavigate(href)}
        style={style}
        className={sharedClass}
      >
        <span>{link.label}</span>
        {variant === "primary" && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
    );
  }

  return (
    <a
      href={href}
      rel="noopener noreferrer"
      style={style}
      className={sharedClass}
    >
      <span>{link.label}</span>
      {variant === "primary" && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
    </a>
  );
}

function FaqAccordion({
  items,
  theme,
}: {
  items: { question: string; answer: string }[];
  theme: DesignSystem;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const radius = getRadius(theme);

  return (
    <div className="flex flex-col gap-3 max-w-3xl">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={`${item.question}-${idx}`}
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: radius,
            }}
            className="border overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold cursor-pointer"
              style={{ color: theme.colors.text }}
            >
              <span>{item.question}</span>
              <ChevronDown
                className={cn("h-4 w-4 shrink-0 transition-transform", isOpen && "rotate-180")}
                style={{ color: theme.colors.textMuted }}
                aria-hidden="true"
              />
            </button>
            {isOpen && (
              <div
                className="px-5 pb-4 text-sm leading-relaxed"
                style={{ color: theme.colors.textMuted }}
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ContactFormView({
  section,
  theme,
}: {
  section: Extract<Section, { type: "contact" }>;
  theme: DesignSystem;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState(section.inquiryTopics?.[0] || "");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formUid = useId();
  const nameId = `${formUid}-name`;
  const emailId = `${formUid}-email`;
  const topicId = `${formUid}-topic`;
  const messageId = `${formUid}-message`;

  const radius = getRadius(theme);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill out your name, email address, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setError(null);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div
        className="border p-6 text-center"
        style={{
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: radius,
        }}
      >
        <CheckCircle2
          className="mx-auto h-9 w-9"
          style={{ color: theme.colors.primary }}
          aria-hidden="true"
        />
        <h3 className="mt-3 text-lg font-semibold" style={{ color: theme.colors.text }}>
          Preview message captured
        </h3>
        <p className="mt-1.5 text-sm" style={{ color: theme.colors.textMuted }}>
          Thanks, {name}. This is a live preview simulation — connect a form endpoint after exporting to send real emails to {section.email}.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setName("");
            setEmail("");
            setMessage("");
          }}
          className="mt-4 border px-4 py-2 text-xs font-semibold cursor-pointer"
          style={{
            borderColor: theme.colors.border,
            borderRadius: getButtonRadius(theme),
            color: theme.colors.text,
          }}
        >
          Send another preview message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="border p-6 space-y-4"
      style={{
        backgroundColor: theme.colors.surface,
        borderColor: theme.colors.border,
        borderRadius: radius,
      }}
      noValidate
    >
      <h3
        className="text-lg font-semibold"
        style={{ color: theme.colors.text, fontFamily: getHeadingFont(theme) }}
      >
        {section.formHeading}
      </h3>
      {error && (
        <div
          className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800"
          role="alert"
        >
          {error}
        </div>
      )}
      <div>
        <label htmlFor={nameId} className="mb-1 block text-xs font-semibold" style={{ color: theme.colors.text }}>
          Full name
        </label>
        <input
          id={nameId}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          className="w-full border px-3 py-2 text-sm outline-none"
          style={{
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
            color: theme.colors.text,
            borderRadius: "8px",
          }}
        />
      </div>
      <div>
        <label htmlFor={emailId} className="mb-1 block text-xs font-semibold" style={{ color: theme.colors.text }}>
          Email address
        </label>
        <input
          id={emailId}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@domain.com"
          className="w-full border px-3 py-2 text-sm outline-none"
          style={{
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
            color: theme.colors.text,
            borderRadius: "8px",
          }}
        />
      </div>
      {section.inquiryTopics && section.inquiryTopics.length > 0 && (
        <div>
          <label htmlFor={topicId} className="mb-1 block text-xs font-semibold" style={{ color: theme.colors.text }}>
            Topic
          </label>
          <select
            id={topicId}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="w-full border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: theme.colors.background,
              borderColor: theme.colors.border,
              color: theme.colors.text,
              borderRadius: "8px",
            }}
          >
            {section.inquiryTopics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor={messageId} className="mb-1 block text-xs font-semibold" style={{ color: theme.colors.text }}>
          Message
        </label>
        <textarea
          id={messageId}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your needs or timeline"
          className="w-full border px-3 py-2 text-sm outline-none resize-none"
          style={{
            backgroundColor: theme.colors.background,
            borderColor: theme.colors.border,
            color: theme.colors.text,
            borderRadius: "8px",
          }}
        />
      </div>
      <button
        type="submit"
        className="w-full border px-4 py-2.5 text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90"
        style={{
          backgroundColor: theme.colors.primary,
          color: theme.colors.primaryForeground,
          borderColor: theme.colors.primary,
          borderRadius: getButtonRadius(theme),
        }}
      >
        {section.formSubmitLabel}
      </button>
      <p className="text-[11px]" style={{ color: theme.colors.textMuted }}>
        Interactive preview form — no email is sent until exported and wired to a backend.
      </p>
    </form>
  );
}

function DemoSamplePill({ theme, label = "Demo Sample" }: { theme: DesignSystem; label?: string }) {
  const isDark = theme.themeMode === "dark";
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
      style={{
        backgroundColor: isDark ? "#29210c" : "#fffbeb",
        borderColor: isDark ? "#6b5317" : "#fcd34d",
        color: isDark ? "#fcd34d" : "#92400e",
      }}
    >
      {label}
    </span>
  );
}

export function SectionView({
  section,
  theme,
  viewport,
  onNavigate,
  selected,
  onSelect,
  isDemo = false,
}: SectionProps) {
  if (section.hidden) return null;

  const isMobile = viewport === "mobile";
  const isTablet = viewport === "tablet";
  const radius = getRadius(theme);
  const headingFont = getHeadingFont(theme);
  const tracking = getTracking(theme);
  const isMutedBg = section.type === "stats" || section.type === "testimonials";

  const wrapperClass = cn(
    "relative transition-all border-b",
    selected && "ring-2 ring-inset ring-indigo-500"
  );

  const innerStyle = {
    padding: getSectionPadding(theme, viewport),
    maxWidth: "1120px",
    margin: "0 auto",
  };

  const handleSelectClick = () => {
    if (onSelect) onSelect();
  };

  return (
    <section
      id={section.id}
      onClick={handleSelectClick}
      className={wrapperClass}
      style={{
        backgroundColor: isMutedBg ? theme.colors.surfaceMuted : theme.colors.background,
        borderColor: theme.colors.border,
        color: theme.colors.text,
      }}
    >
      {selected && (
        <span className="absolute right-3 top-2 z-10 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm">
          {section.type}
        </span>
      )}
      <div style={innerStyle}>
        {section.type === "hero" && (
          <div
            className={cn(
              section.layout === "centered"
                ? "mx-auto max-w-2xl text-center"
                : isMobile || isTablet
                  ? "grid grid-cols-1 gap-8"
                  : "grid grid-cols-12 gap-10 items-center"
            )}
          >
            <div
              className={cn(
                section.layout !== "centered" && !isMobile && !isTablet && "col-span-7"
              )}
            >
              {section.eyebrow && (
                <span
                  className="mb-3 inline-block text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{ color: theme.colors.accent }}
                >
                  {section.eyebrow}
                </span>
              )}
              <h1
                className={cn(
                  "font-semibold leading-[1.08]",
                  isMobile
                    ? "text-3xl"
                    : isTablet
                      ? "text-4xl"
                      : theme.typography.scale === "editorial"
                        ? "text-5xl"
                        : "text-[46px]"
                )}
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.headline}
              </h1>
              <p
                className={cn(
                  "mt-4 leading-relaxed",
                  isMobile ? "text-sm" : "text-base",
                  section.layout === "centered" && "mx-auto max-w-xl"
                )}
                style={{ color: theme.colors.textMuted }}
              >
                {section.subheadline}
              </p>
              <div
                className={cn(
                  "mt-7 flex flex-wrap gap-3",
                  section.layout === "centered" && "justify-center"
                )}
              >
                <ActionButton
                  link={section.primaryCta}
                  theme={theme}
                  variant="primary"
                  onNavigate={onNavigate}
                />
                {section.secondaryCta && (
                  <ActionButton
                    link={section.secondaryCta}
                    theme={theme}
                    variant="secondary"
                    onNavigate={onNavigate}
                  />
                )}
              </div>
              {section.layout === "centered" &&
                section.highlightStats &&
                section.highlightStats.length > 0 && (
                  <div
                    className={cn(
                      "mt-10 grid gap-3",
                      isMobile ? "grid-cols-1" : "grid-cols-3"
                    )}
                  >
                    {section.highlightStats.map((st) => (
                      <div
                        key={st.label}
                        className="border p-4"
                        style={{
                          backgroundColor: theme.colors.surface,
                          borderColor: theme.colors.border,
                          borderRadius: radius,
                        }}
                      >
                        <div
                          className="text-xl font-bold"
                          style={{ color: theme.colors.primary, fontFamily: headingFont }}
                        >
                          {st.value}
                        </div>
                        <div className="mt-0.5 text-xs" style={{ color: theme.colors.textMuted }}>
                          {st.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
            </div>

            {section.layout !== "centered" && (
              <div className={cn(!isMobile && !isTablet && "col-span-5")}>
                <div
                  className="border p-6 shadow-sm"
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: radius,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 pb-4 border-b" style={{ borderColor: theme.colors.border }}>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor: theme.colors.surfaceMuted,
                        borderColor: theme.colors.border,
                        color: theme.colors.accent,
                      }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: theme.colors.primary }}
                      />
                      {section.visualStyle === "metrics"
                        ? "Live snapshot"
                        : section.visualStyle === "editorial-frame"
                          ? "Featured direction"
                          : "Key highlights"}
                    </span>
                    <div className="flex gap-1" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: theme.colors.border }} />
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: theme.colors.border }} />
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: theme.colors.primary }} />
                    </div>
                  </div>
                  <div
                    className="mt-4 h-28 w-full p-4 flex flex-col justify-end"
                    style={{
                      borderRadius: `calc(${radius} * 0.75)`,
                      background: `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.accent})`,
                      color: "#ffffff",
                    }}
                  >
                    <span className="text-[11px] uppercase tracking-wider opacity-80">
                      {section.eyebrow || "Highlight"}
                    </span>
                    <span className="mt-1 text-base font-semibold leading-snug line-clamp-2">
                      {section.primaryCta.label}
                    </span>
                  </div>
                  {section.highlightStats && section.highlightStats.length > 0 && (
                    <div
                      className={cn(
                        "mt-4 grid gap-2.5",
                        isMobile ? "grid-cols-2" : "grid-cols-3"
                      )}
                    >
                      {section.highlightStats.map((st) => (
                        <div
                          key={st.label}
                          className="border p-3"
                          style={{
                            backgroundColor: theme.colors.surfaceMuted,
                            borderColor: theme.colors.border,
                            borderRadius: `calc(${radius} * 0.7)`,
                          }}
                        >
                          <div
                            className="text-base font-bold leading-tight"
                            style={{ color: theme.colors.primary, fontFamily: headingFont }}
                          >
                            {st.value}
                          </div>
                          <div
                            className="mt-0.5 text-[11px] leading-tight"
                            style={{ color: theme.colors.textMuted }}
                          >
                            {st.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {isDemo && section.highlightStats && section.highlightStats.length > 0 && (
                    <div className="mt-2.5 flex items-center gap-2">
                      <DemoSamplePill theme={theme} label="Sample Metrics" />
                      <span className="text-[10px]" style={{ color: theme.colors.textMuted }}>
                        Illustrative only
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {section.type === "stats" && (
          <div>
            {section.heading && (
              <h2
                className="mb-6 text-2xl font-semibold"
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.heading}
              </h2>
            )}
            <div
              className={cn(
                "grid gap-4",
                isMobile
                  ? "grid-cols-1"
                  : isTablet
                    ? "grid-cols-2"
                    : section.items.length === 4
                      ? "grid-cols-4"
                      : "grid-cols-3"
              )}
            >
              {section.items.map((item, idx) => (
                <div
                  key={`${item.label}-${idx}`}
                  className="border p-5"
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: radius,
                  }}
                >
                  <div
                    className="text-3xl font-bold"
                    style={{ color: theme.colors.primary, fontFamily: headingFont }}
                  >
                    {item.value}
                  </div>
                  <div className="mt-1 text-sm font-semibold">{item.label}</div>
                  {item.detail && (
                    <div className="mt-0.5 text-xs" style={{ color: theme.colors.textMuted }}>
                      {item.detail}
                    </div>
                  )}
                </div>
              ))}
            </div>
            {isDemo && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <DemoSamplePill theme={theme} label="Sample Metrics" />
                <span className="text-[11px]" style={{ color: theme.colors.textMuted }}>
                  Illustrative Demo Mode figures — replace with verified numbers before publishing.
                </span>
              </div>
            )}
          </div>
        )}

        {section.type === "features" && (
          <div>
            <div className="max-w-2xl mb-9">
              {section.eyebrow && (
                <span
                  className="mb-2 inline-block text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{ color: theme.colors.accent }}
                >
                  {section.eyebrow}
                </span>
              )}
              <h2
                className={cn("font-semibold leading-tight", isMobile ? "text-2xl" : "text-3xl")}
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.heading}
              </h2>
              {section.description && (
                <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.colors.textMuted }}>
                  {section.description}
                </p>
              )}
            </div>
            <div
              className={cn(
                "grid gap-5",
                isMobile
                  ? "grid-cols-1"
                  : isTablet
                    ? "grid-cols-2"
                    : section.columns === "2"
                      ? "grid-cols-2"
                      : "grid-cols-3"
              )}
            >
              {section.items.map((item, idx) => {
                const Icon = ICONS[item.icon] || Sparkles;
                return (
                  <article
                    key={`${item.title}-${idx}`}
                    className="border p-6"
                    style={{
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      borderRadius: radius,
                    }}
                  >
                    <span
                      className="inline-flex h-9 w-9 items-center justify-center border"
                      style={{
                        backgroundColor: theme.colors.surfaceMuted,
                        borderColor: theme.colors.border,
                        borderRadius: `calc(${radius} * 0.7)`,
                        color: theme.colors.primary,
                      }}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold" style={{ fontFamily: headingFont }}>
                      {item.title}
                    </h3>
                    <p
                      className="mt-1.5 text-sm leading-relaxed"
                      style={{ color: theme.colors.textMuted }}
                    >
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {section.type === "services" && (
          <div>
            <div className="max-w-2xl mb-9">
              {section.eyebrow && (
                <span
                  className="mb-2 inline-block text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{ color: theme.colors.accent }}
                >
                  {section.eyebrow}
                </span>
              )}
              <h2
                className={cn("font-semibold leading-tight", isMobile ? "text-2xl" : "text-3xl")}
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.heading}
              </h2>
              {section.description && (
                <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.colors.textMuted }}>
                  {section.description}
                </p>
              )}
            </div>
            <div className={cn("grid gap-5", isMobile ? "grid-cols-1" : "grid-cols-2")}>
              {section.items.map((item, idx) => (
                <article
                  key={`${item.title}-${idx}`}
                  className="border p-6 flex flex-col"
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: radius,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    {item.tag ? (
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: theme.colors.surfaceMuted,
                          borderColor: theme.colors.border,
                          color: theme.colors.accent,
                        }}
                      >
                        {item.tag}
                      </span>
                    ) : (
                      <span />
                    )}
                    {item.priceHint && (
                      <span className="text-xs font-semibold" style={{ color: theme.colors.primary }}>
                        {item.priceHint}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-lg font-semibold" style={{ fontFamily: headingFont }}>
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed" style={{ color: theme.colors.textMuted }}>
                    {item.description}
                  </p>
                  {item.highlights && item.highlights.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t pt-4" style={{ borderColor: theme.colors.border }}>
                      {item.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-2 text-xs" style={{ color: theme.colors.textMuted }}>
                          <Check className="h-3.5 w-3.5 shrink-0" style={{ color: theme.colors.primary }} />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {section.type === "about" && (
          <div className={cn("grid gap-8 items-start", isMobile || isTablet ? "grid-cols-1" : "grid-cols-12")}>
            <div className={cn(!isMobile && !isTablet && "col-span-7")}>
              {section.eyebrow && (
                <span
                  className="mb-2 inline-block text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{ color: theme.colors.accent }}
                >
                  {section.eyebrow}
                </span>
              )}
              <h2
                className={cn("font-semibold leading-tight", isMobile ? "text-2xl" : "text-3xl")}
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.heading}
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-relaxed" style={{ color: theme.colors.textMuted }}>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
              {section.cta && (
                <div className="mt-6">
                  <ActionButton link={section.cta} theme={theme} variant="primary" onNavigate={onNavigate} />
                </div>
              )}
            </div>
            {section.highlights && section.highlights.length > 0 && (
              <div className={cn("grid grid-cols-2 gap-3.5", !isMobile && !isTablet && "col-span-5")}>
                {section.highlights.map((h) => (
                  <div
                    key={h.label}
                    className="border p-4"
                    style={{
                      backgroundColor: theme.colors.surfaceMuted,
                      borderColor: theme.colors.border,
                      borderRadius: radius,
                    }}
                  >
                    <div className="text-[11px] font-medium uppercase tracking-wide" style={{ color: theme.colors.textMuted }}>
                      {h.label}
                    </div>
                    <div className="mt-1.5 text-lg font-bold" style={{ color: theme.colors.primary, fontFamily: headingFont }}>
                      {h.value}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {section.type === "testimonials" && (
          <div>
            <div className="max-w-2xl mb-8">
              {section.eyebrow && (
                <span
                  className="mb-2 inline-block text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{ color: theme.colors.accent }}
                >
                  {section.eyebrow}
                </span>
              )}
              <h2
                className={cn("font-semibold leading-tight", isMobile ? "text-2xl" : "text-3xl")}
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.heading}
              </h2>
            </div>
            <div
              className={cn(
                "grid gap-5",
                isMobile || section.items.length === 1 ? "grid-cols-1" : "grid-cols-2"
              )}
            >
              {section.items.map((item, idx) => (
                <blockquote
                  key={`${item.author}-${idx}`}
                  className="border p-6"
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: radius,
                  }}
                >
                  <p className="text-base leading-relaxed font-medium">&ldquo;{item.quote}&rdquo;</p>
                  <footer className="mt-4 text-xs" style={{ color: theme.colors.textMuted }}>
                    <strong className="font-semibold" style={{ color: theme.colors.text }}>
                      {item.author}
                    </strong>{" "}
                    · {item.role}
                    {item.company ? `, ${item.company}` : ""}
                  </footer>
                </blockquote>
              ))}
            </div>
            {isDemo && (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <DemoSamplePill theme={theme} label="Sample Testimonials" />
                <span className="text-[11px]" style={{ color: theme.colors.textMuted }}>
                  Illustrative Demo Mode quotes — replace with verified customer feedback before publishing.
                </span>
              </div>
            )}
          </div>
        )}

        {section.type === "pricing" && (
          <div>
            <div className="max-w-2xl mb-9">
              {section.eyebrow && (
                <span
                  className="mb-2 inline-block text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{ color: theme.colors.accent }}
                >
                  {section.eyebrow}
                </span>
              )}
              <h2
                className={cn("font-semibold leading-tight", isMobile ? "text-2xl" : "text-3xl")}
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.heading}
              </h2>
              {section.description && (
                <p className="mt-3 text-sm" style={{ color: theme.colors.textMuted }}>
                  {section.description}
                </p>
              )}
            </div>
            <div
              className={cn(
                "grid gap-5",
                isMobile
                  ? "grid-cols-1"
                  : isTablet
                    ? "grid-cols-2"
                    : section.plans.length === 2
                      ? "grid-cols-2"
                      : "grid-cols-3"
              )}
            >
              {section.plans.map((plan) => (
                <article
                  key={plan.name}
                  className="border p-6 flex flex-col"
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderColor: plan.highlighted ? theme.colors.primary : theme.colors.border,
                    borderRadius: radius,
                    boxShadow: plan.highlighted
                      ? `0 12px 28px -18px ${theme.colors.primary}`
                      : undefined,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold" style={{ fontFamily: headingFont }}>
                      {plan.name}
                    </h3>
                    {plan.highlighted && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                        style={{
                          backgroundColor: theme.colors.primary,
                          color: theme.colors.primaryForeground,
                        }}
                      >
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold" style={{ fontFamily: headingFont }}>
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="text-xs" style={{ color: theme.colors.textMuted }}>
                        {plan.period}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: theme.colors.textMuted }}>
                    {plan.description}
                  </p>
                  <ul className="my-5 space-y-2 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs" style={{ color: theme.colors.textMuted }}>
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: theme.colors.primary }} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <ActionButton
                    link={{ label: plan.ctaLabel, href: plan.ctaHref }}
                    theme={theme}
                    variant={plan.highlighted ? "primary" : "secondary"}
                    onNavigate={onNavigate}
                    fullWidth
                  />
                </article>
              ))}
            </div>
          </div>
        )}

        {section.type === "portfolio" && (
          <div>
            <div className="max-w-2xl mb-9">
              {section.eyebrow && (
                <span
                  className="mb-2 inline-block text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{ color: theme.colors.accent }}
                >
                  {section.eyebrow}
                </span>
              )}
              <h2
                className={cn("font-semibold leading-tight", isMobile ? "text-2xl" : "text-3xl")}
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.heading}
              </h2>
              {section.description && (
                <p className="mt-3 text-sm" style={{ color: theme.colors.textMuted }}>
                  {section.description}
                </p>
              )}
            </div>
            <div
              className={cn(
                "grid gap-5",
                isMobile
                  ? "grid-cols-1"
                  : isTablet || section.items.length === 2
                    ? "grid-cols-2"
                    : "grid-cols-3"
              )}
            >
              {section.items.map((item, idx) => {
                const gradient =
                  item.tone === "accent"
                    ? `linear-gradient(135deg, ${theme.colors.accent}, ${theme.colors.primary})`
                    : item.tone === "warm"
                      ? `linear-gradient(135deg, #c2410c, ${theme.colors.primary})`
                      : item.tone === "neutral"
                        ? `linear-gradient(135deg, #18181b, #3f3f46)`
                        : `linear-gradient(135deg, ${theme.colors.primary}, ${theme.colors.accent})`;

                return (
                  <article
                    key={`${item.title}-${idx}`}
                    className="border overflow-hidden flex flex-col"
                    style={{
                      backgroundColor: theme.colors.surface,
                      borderColor: theme.colors.border,
                      borderRadius: radius,
                    }}
                  >
                    <div
                      className="h-32 p-4 flex items-end justify-between text-white"
                      style={{ background: gradient }}
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-wider opacity-90">
                        {item.category}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="text-base font-semibold" style={{ fontFamily: headingFont }}>
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed flex-1" style={{ color: theme.colors.textMuted }}>
                        {item.summary}
                      </p>
                      {item.outcome && (
                        <span
                          className="mt-4 inline-flex self-start rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                          style={{
                            backgroundColor: theme.colors.surfaceMuted,
                            borderColor: theme.colors.border,
                            color: theme.colors.primary,
                          }}
                        >
                          {item.outcome}
                        </span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {section.type === "team" && (
          <div>
            <div className="max-w-2xl mb-8">
              {section.eyebrow && (
                <span
                  className="mb-2 inline-block text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{ color: theme.colors.accent }}
                >
                  {section.eyebrow}
                </span>
              )}
              <h2
                className={cn("font-semibold leading-tight", isMobile ? "text-2xl" : "text-3xl")}
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.heading}
              </h2>
              {section.description && (
                <p className="mt-3 text-sm" style={{ color: theme.colors.textMuted }}>
                  {section.description}
                </p>
              )}
            </div>
            <div
              className={cn(
                "grid gap-5",
                isMobile
                  ? "grid-cols-1"
                  : isTablet || section.members.length === 2
                    ? "grid-cols-2"
                    : "grid-cols-3"
              )}
            >
              {section.members.map((m) => (
                <article
                  key={m.name}
                  className="border p-5"
                  style={{
                    backgroundColor: theme.colors.surface,
                    borderColor: theme.colors.border,
                    borderRadius: radius,
                  }}
                >
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-full border text-sm font-bold"
                    style={{
                      backgroundColor: theme.colors.surfaceMuted,
                      borderColor: theme.colors.border,
                      color: theme.colors.primary,
                    }}
                  >
                    {m.initials}
                  </div>
                  <h3 className="mt-4 text-base font-semibold" style={{ fontFamily: headingFont }}>
                    {m.name}
                  </h3>
                  <div className="text-xs font-semibold" style={{ color: theme.colors.accent }}>
                    {m.role}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: theme.colors.textMuted }}>
                    {m.bio}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {section.type === "faq" && (
          <div>
            <div className="max-w-2xl mb-7">
              {section.eyebrow && (
                <span
                  className="mb-2 inline-block text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{ color: theme.colors.accent }}
                >
                  {section.eyebrow}
                </span>
              )}
              <h2
                className={cn("font-semibold leading-tight", isMobile ? "text-2xl" : "text-3xl")}
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.heading}
              </h2>
            </div>
            <FaqAccordion items={section.items} theme={theme} />
          </div>
        )}

        {section.type === "cta" && (
          <div
            className={cn("text-center", isMobile ? "px-6 py-10" : "px-10 py-14")}
            style={{
              backgroundColor: theme.colors.primary,
              color: theme.colors.primaryForeground,
              borderRadius: `calc(${radius} * 1.3)`,
            }}
          >
            {section.eyebrow && (
              <span className="mb-2 inline-block text-xs font-semibold uppercase tracking-[0.12em] opacity-80">
                {section.eyebrow}
              </span>
            )}
            <h2
              className={cn("font-semibold leading-tight", isMobile ? "text-2xl" : "text-3xl")}
              style={{ fontFamily: headingFont, letterSpacing: tracking }}
            >
              {section.heading}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm opacity-90">{section.description}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ActionButton
                link={section.primaryCta}
                theme={theme}
                variant="primary"
                onNavigate={onNavigate}
                inverted
              />
              {section.secondaryCta && (
                <ActionButton
                  link={section.secondaryCta}
                  theme={theme}
                  variant="secondary"
                  onNavigate={onNavigate}
                  inverted
                />
              )}
            </div>
          </div>
        )}

        {section.type === "contact" && (
          <div
            className={cn(
              "grid gap-8 items-start",
              isMobile || isTablet ? "grid-cols-1" : "grid-cols-12"
            )}
          >
            <div className={cn(!isMobile && !isTablet && "col-span-5")}>
              {section.eyebrow && (
                <span
                  className="mb-2 inline-block text-xs font-semibold uppercase tracking-[0.12em]"
                  style={{ color: theme.colors.accent }}
                >
                  {section.eyebrow}
                </span>
              )}
              <h2
                className={cn("font-semibold leading-tight", isMobile ? "text-2xl" : "text-3xl")}
                style={{ fontFamily: headingFont, letterSpacing: tracking }}
              >
                {section.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: theme.colors.textMuted }}>
                {section.description}
              </p>
              <div
                className="mt-6 border p-5 space-y-3 text-xs"
                style={{
                  backgroundColor: theme.colors.surfaceMuted,
                  borderColor: theme.colors.border,
                  borderRadius: radius,
                }}
              >
                <div className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0" style={{ color: theme.colors.primary }} />
                  <a href={`mailto:${section.email}`} className="font-medium hover:underline">
                    {section.email}
                  </a>
                </div>
                {section.phone && (
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0" style={{ color: theme.colors.primary }} />
                    <span>{section.phone}</span>
                  </div>
                )}
                {section.address && (
                  <div className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: theme.colors.primary }} />
                    <span>{section.address}</span>
                  </div>
                )}
                {section.hours && (
                  <div className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0" style={{ color: theme.colors.primary }} />
                    <span>{section.hours}</span>
                  </div>
                )}
              </div>
              {isDemo && (
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <DemoSamplePill theme={theme} label="Sample Contact" />
                  <span className="text-[11px]" style={{ color: theme.colors.textMuted }}>
                    Replace email, phone, address, and hours with your real business details before publishing.
                  </span>
                </div>
              )}
            </div>
            <div className={cn(!isMobile && !isTablet && "col-span-7")}>
              <ContactFormView section={section} theme={theme} />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
