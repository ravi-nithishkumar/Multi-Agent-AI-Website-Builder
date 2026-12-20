"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  X,
  Menu,
  Star,
  Clock,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Wheat,
  Flame,
  Coffee,
  ArrowLeft,
  Gift,
} from "lucide-react";
import {
  BAKERY_BRAND,
  BAKERY_CATEGORIES,
  BAKERY_COLLECTIONS,
  BAKERY_GIFT_BOXES,
  BAKERY_MENU_ITEMS,
  BAKERY_OVEN_SCHEDULE,
  BAKERY_PICKUP_SLOTS,
  BAKERY_TESTIMONIALS,
  type BakeryCategory,
} from "@/lib/bakery-data";
import { cn } from "@/lib/utils";

interface CartMap {
  [itemId: string]: number;
}

export function BakerySite() {
  const [activeCategory, setActiveCategory] = useState<BakeryCategory>("All");
  const [cart, setCart] = useState<CartMap>({
    "country-sourdough": 1,
    "butter-croissant": 2,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Order checkout state
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [pickupSlot, setPickupSlot] = useState(BAKERY_PICKUP_SLOTS[0]);
  const [orderName, setOrderName] = useState("");
  const [orderEmail, setOrderEmail] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState<{
    ref: string;
    total: number;
    name: string;
    slot: string;
    fulfillment: "pickup" | "delivery";
    count: number;
  } | null>(null);

  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactTopic, setContactTopic] = useState("Pre-order & Custom Cakes");
  const [contactMessage, setContactMessage] = useState("");
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSuccess, setContactSuccess] = useState(false);

  // Allow Escape key to dismiss overlays
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const visibleMenu = useMemo(() => {
    if (activeCategory === "All") return BAKERY_MENU_ITEMS;
    return BAKERY_MENU_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = BAKERY_MENU_ITEMS.find((m) => m.id === id);
        return item ? { item, qty } : null;
      })
      .filter((x): x is { item: (typeof BAKERY_MENU_ITEMS)[number]; qty: number } => x !== null);
  }, [cart]);

  const itemCount = cartEntries.reduce((sum, entry) => sum + entry.qty, 0);
  const subtotal = cartEntries.reduce((sum, entry) => sum + entry.item.price * entry.qty, 0);
  const deliveryFee = fulfillment === "delivery" && itemCount > 0 ? 5.0 : 0;
  const tax = (subtotal + deliveryFee) * 0.08;
  const total = subtotal + deliveryFee + tax;

  const updateQty = (id: string, delta: number) => {
    setOrderConfirmed(null);
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[id] || 0) + delta);
      const copy = { ...prev };
      if (nextQty === 0) delete copy[id];
      else copy[id] = nextQty;
      return copy;
    });
  };

  const addBundleToBag = (items: Record<string, number>) => {
    setOrderConfirmed(null);
    setCart((prev) => {
      const next = { ...prev };
      for (const [id, qty] of Object.entries(items)) {
        next[id] = (next[id] || 0) + qty;
      }
      return next;
    });
    setDrawerOpen(true);
  };

  const jumpToCategory = (category: BakeryCategory) => {
    setActiveCategory(category);
    const el = document.getElementById("menu");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    setOrderError(null);
    if (itemCount === 0) {
      setOrderError("Add at least one item from the menu before placing an order.");
      return;
    }
    if (!orderName.trim()) {
      setOrderError("Please enter your name for the order.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(orderEmail.trim())) {
      setOrderError("Please enter a valid email address for your confirmation receipt.");
      return;
    }

    const ref = `GC-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderConfirmed({
      ref,
      total,
      name: orderName.trim(),
      slot: pickupSlot,
      fulfillment,
      count: itemCount,
    });
    setCart({});
    setOrderNotes("");
  };

  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    setContactError(null);
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError("Please complete your name, email address, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setContactError("Please enter a valid email address.");
      return;
    }
    setContactSuccess(true);
  };

  const navItems = [
    { href: "#home", label: "Home" },
    { href: "#collections", label: "Collections" },
    { href: "#menu", label: "Menu" },
    { href: "#about", label: "Our Story" },
    { href: "#testimonials", label: "Testimonials" },
    { href: "#contact", label: "Contact" },
  ];

  return (
    <div
      className="min-h-screen scroll-smooth bg-[#faf6f0] text-[#2c1d14] selection:bg-[#e8d5b5] selection:text-[#2c1d14]"
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif" }}
    >
      {/* Subtle Demo Disclosure Bar */}
      <div className="border-b border-[#e4d6c4] bg-[#f2e9dc] px-4 py-1.5 text-center text-[11px] font-medium text-[#6b5142]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="inline-flex items-center rounded-full border border-[#d6b984] bg-[#faf3e6] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8c6423]">
            Demo Preview
          </span>
          <span>
            Independent {BAKERY_BRAND.fullName} showcase — sample menu prices, testimonials, contact info &amp; simulated checkout.
          </span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-semibold text-[#5c3824] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8893f] rounded"
          >
            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            Back to SiteForge AI
          </Link>
        </div>
      </div>

      {/* Sticky Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#e4d6c4]/90 bg-[#faf6f0]/95 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <a
            href="#home"
            className="group flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b8893f]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d6b984]/80 bg-[#5c3824] text-[#e8c98e] font-serif text-xs font-semibold tracking-wider shadow-sm transition-transform group-hover:scale-105">
              GC
            </span>
            <div className="leading-tight">
              <div
                className="text-lg font-semibold tracking-tight text-[#2c1d14]"
                style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
              >
                {BAKERY_BRAND.name}
              </div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-[#9b7230]">
                {BAKERY_BRAND.subtitle}
              </div>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Bakery primary navigation">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded text-sm font-medium text-[#6b5142] hover:text-[#2c1d14] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b8893f]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#5c3824] px-4 sm:px-5 text-xs sm:text-sm font-medium text-[#faf6f0] shadow-sm hover:bg-[#462a1a] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8893f]"
              aria-label={`Order Now (${itemCount} items in bag)`}
            >
              <ShoppingBag className="h-4 w-4 text-[#e0bd7d]" aria-hidden="true" />
              <span>Order Now</span>
              {itemCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#b8893f] px-1.5 text-[11px] font-semibold text-[#2c1d14]">
                  {itemCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[#dcccb7] bg-[#fffdf9] text-[#2c1d14] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8893f]"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileNavOpen && (
          <nav
            aria-label="Mobile bakery navigation"
            className="lg:hidden border-t border-[#e4d6c4] bg-[#faf6f0] px-5 py-4 flex flex-col gap-2.5"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg px-2 py-1.5 text-sm font-medium text-[#5c3824] hover:bg-[#f2e9dc]"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main>
        {/* HERO SECTION */}
        <section id="home" className="relative overflow-hidden border-b border-[#e4d6c4]">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-6 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d9c198] bg-[#fffdf9] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8f6724]">
                <Sparkles className="h-3.5 w-3.5 text-[#b8893f]" aria-hidden="true" />
                Small-Batch Artisan Baking · Open 7 AM
              </div>
              <h1
                className="text-4xl font-semibold leading-[1.06] tracking-tight text-[#2c1d14] sm:text-5xl lg:text-[58px]"
                style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
              >
                Golden crusts, warm butter, <span className="italic text-[#8f6724]">honest grain.</span>
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-[#6b5142] sm:text-[17px]">
                Welcome to {BAKERY_BRAND.fullName} — where 36-hour naturally leavened sourdough,
                flaky cultured-butter viennoiserie, orchard fruit tarts, and direct-trade espresso
                are prepared fresh every morning.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#5c3824] px-7 text-sm font-semibold text-[#faf6f0] shadow-md shadow-[#5c3824]/15 hover:bg-[#462a1a] hover:-translate-y-0.5 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8893f]"
                >
                  <span>Order Online</span>
                  <ArrowRight className="h-4 w-4 text-[#e0bd7d]" aria-hidden="true" />
                </button>
                <a
                  href="#menu"
                  className="inline-flex h-12 items-center rounded-full border border-[#cbb497] bg-[#fffdf9] px-7 text-sm font-semibold text-[#5c3824] hover:border-[#5c3824] hover:bg-[#f6eee2] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8893f]"
                >
                  Explore Menu
                </a>
              </div>
              <div className="grid grid-cols-3 gap-4 border-t border-[#e4d6c4] pt-6">
                <div>
                  <div
                    className="text-2xl font-semibold text-[#5c3824]"
                    style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  >
                    36 hr
                  </div>
                  <div className="text-[11px] text-[#6b5142]">Cold fermentation</div>
                </div>
                <div>
                  <div
                    className="text-2xl font-semibold text-[#5c3824]"
                    style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  >
                    84%
                  </div>
                  <div className="text-[11px] text-[#6b5142]">Cultured butterfat</div>
                </div>
                <div>
                  <div
                    className="text-2xl font-semibold text-[#5c3824]"
                    style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  >
                    4×
                  </div>
                  <div className="text-[11px] text-[#6b5142]">Warm oven pulls daily</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[#dcccb7] bg-[#f2e9dc] p-2.5 shadow-xl shadow-[#2c1d14]/8">
                <div className="relative h-[340px] sm:h-[440px] overflow-hidden rounded-[20px]">
                  <Image
                    src="/images/bakery/hero-bakery.jpg"
                    alt="Sunlit Golden Crumb Bakery table with rustic sourdough loaves, golden croissants on a brass tray, and cream linen"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-700 hover:scale-[1.02]"
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e4d6c4] bg-[#fffdf9] px-4 py-3">
                  <div>
                    <div className="text-xs font-semibold text-[#2c1d14]">Weekend Pre-Orders Open</div>
                    <div className="text-[11px] text-[#6b5142]">Same-day pickup slots from 8:30 AM</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="rounded-full border border-[#b8893f]/60 bg-[#faf3e6] px-3.5 py-1.5 text-[11px] font-semibold text-[#8c6423] hover:bg-[#f2e4cb] transition-colors cursor-pointer"
                  >
                    Reserve Bag
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SIGNATURE COLLECTIONS */}
        <section id="collections" className="border-b border-[#e4d6c4] bg-[#fffdf9] py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9b7230]">
                Signature Bakery Sections
              </p>
              <h2
                className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1d14] sm:text-4xl"
                style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
              >
                Crafted across four daily tables.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#6b5142]">
                Select any collection below to jump straight to those warm bakes and prices on our menu.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {BAKERY_COLLECTIONS.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => jumpToCategory(col.category)}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4d6c4] bg-[#faf6f0] text-left shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#b8893f] hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8893f]"
                >
                  <div className="relative h-44 w-full overflow-hidden bg-[#f2e9dc]">
                    <Image
                      src={col.image}
                      alt={col.imageAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className="text-lg font-semibold text-[#2c1d14]"
                        style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                      >
                        {col.title}
                      </h3>
                      <span className="text-[11px] font-semibold text-[#8f6724]">
                        {col.startingPrice}
                      </span>
                    </div>
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#6b5142]">
                      {col.subtitle}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#5c3824] group-hover:text-[#8f6724]">
                      Browse {col.category}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* DAILY MENU SECTION */}
        <section id="menu" className="border-b border-[#e4d6c4] bg-[#faf6f0] py-20 sm:py-24 scroll-mt-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9b7230]">
                    Daily Menu
                  </p>
                  <span className="rounded-full border border-[#d6b984] bg-[#faf3e6] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8c6423]">
                    Sample Prices
                  </span>
                </div>
                <h2
                  className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1d14] sm:text-4xl"
                  style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                >
                  Fresh from the ovens &amp; espresso bar.
                </h2>
              </div>

              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
                {BAKERY_CATEGORIES.map((category) => {
                  const active = activeCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveCategory(category)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#b8893f]",
                        active
                          ? "border-[#5c3824] bg-[#5c3824] text-[#faf6f0]"
                          : "border-[#dcccb7] bg-[#fffdf9] text-[#6b5142] hover:border-[#b8893f] hover:text-[#2c1d14]"
                      )}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visibleMenu.map((item) => {
                const qty = cart[item.id] || 0;
                return (
                  <article
                    key={item.id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#e4d6c4] bg-[#fffdf9] shadow-2xs hover:shadow-md hover:border-[#cbb497] transition-all"
                  >
                    <div className="relative h-48 overflow-hidden bg-[#f2e9dc]">
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      {item.tag && (
                        <span className="absolute left-3 top-3 rounded-full border border-[#d6b984]/80 bg-[#fffdf9]/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8c6423] shadow-sm">
                          {item.tag}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          className="text-base font-semibold leading-snug text-[#2c1d14]"
                          style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                        >
                          {item.name}
                        </h3>
                        <span className="shrink-0 text-sm font-semibold text-[#8f6724]">
                          ${item.price.toFixed(2)}
                        </span>
                      </div>
                      <p className="mt-1 text-[10px] uppercase tracking-wider text-[#9b7230]">
                        {item.unit} · {item.allergens}
                      </p>
                      <p className="mt-2.5 flex-1 text-xs leading-relaxed text-[#6b5142]">
                        {item.description}
                      </p>

                      <div className="mt-4 pt-3 border-t border-[#efe5d7]">
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full border border-[#5c3824] bg-[#5c3824] text-xs font-semibold text-[#faf6f0] hover:bg-[#462a1a] transition-colors cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5 text-[#e0bd7d]" aria-hidden="true" />
                            Add to Order
                          </button>
                        ) : (
                          <div className="flex h-9 items-center justify-between rounded-full border border-[#b8893f] bg-[#faf3e6] px-1">
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, -1)}
                              aria-label={`Remove one ${item.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#5c3824] shadow-2xs hover:bg-[#f2e9dc] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="text-xs font-semibold text-[#2c1d14]">{qty} in bag</span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, 1)}
                              aria-label={`Add one more ${item.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#5c3824] text-[#faf6f0] shadow-2xs hover:bg-[#462a1a] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* CURATED GIFT BOXES — DARK ESPRESSO & GOLD BAND */}
        <section className="border-b border-[#3f2a1d] bg-[#2c1d14] py-16 sm:py-20 text-[#faf6f0]">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5 space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b8893f]/50 bg-[#3a261a] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#e0bd7d]">
                  <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                  Curated Boxes · Sample Bundles
                </span>
                <h2
                  className="text-3xl font-semibold tracking-tight text-[#faf6f0] sm:text-4xl"
                  style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                >
                  Bring the whole morning table home.
                </h2>
                <p className="text-sm leading-relaxed text-[#d4bfa9]">
                  Hosting weekend brunch or surprising the office? Add one of our baker-selected boxes
                  straight to your pickup bag in a single click.
                </p>
              </div>
              <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
                {BAKERY_GIFT_BOXES.map((box) => (
                  <div
                    key={box.id}
                    className="flex flex-col rounded-2xl border border-[#5b3f2d] bg-[#362419] p-5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h3
                        className="text-xl font-semibold text-[#faf6f0]"
                        style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                      >
                        {box.title}
                      </h3>
                      <span className="text-sm font-semibold text-[#e0bd7d]">{box.priceLabel}</span>
                    </div>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-[#d4bfa9]">
                      {box.subtitle}
                    </p>
                    <button
                      type="button"
                      onClick={() => addBundleToBag(box.items)}
                      className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#b8893f] text-xs font-semibold text-[#2c1d14] hover:bg-[#cfa156] transition-colors cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Add Box to Order
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT US & OVEN SCHEDULE */}
        <section id="about" className="border-b border-[#e4d6c4] bg-[#fffdf9] py-20 sm:py-24 scroll-mt-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 space-y-16">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <div className="relative h-[360px] overflow-hidden rounded-3xl border border-[#e4d6c4] bg-[#f2e9dc] shadow-sm">
                  <Image
                    src="/images/bakery/croissants.jpg"
                    alt="Laminated butter croissants resting on parchment inside Golden Crumb Bakery"
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9b7230]">
                    Our Story
                  </p>
                  <h2
                    className="mt-2.5 text-3xl font-semibold tracking-tight text-[#2c1d14] sm:text-4xl"
                    style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  >
                    Patient fermentation, regional harvests, timeless warmth.
                  </h2>
                </div>
                <p className="text-sm sm:text-base leading-relaxed text-[#6b5142]">
                  {BAKERY_BRAND.fullName} began with a single wild starter, a stone-deck oven, and a
                  belief that neighborhood bread should smell like roasted grain and butter. Every
                  dough is mixed by hand, rested slowly overnight for character, and baked until its
                  crust turns deeply amber and golden.
                </p>
                <div className="grid gap-4 sm:grid-cols-3 pt-1">
                  {[
                    {
                      icon: Wheat,
                      title: "Stone-Milled Grain",
                      detail: "Regional organic wheat and whole rye milled for aroma.",
                    },
                    {
                      icon: Flame,
                      title: "Hearth Deck Ovens",
                      detail: "Multiple steam-injected small batches all morning long.",
                    },
                    {
                      icon: Coffee,
                      title: "Direct-Trade Coffee",
                      detail: "Balanced espresso roasts chosen to complement butter pastry.",
                    },
                  ].map((pillar) => {
                    const Icon = pillar.icon;
                    return (
                      <div
                        key={pillar.title}
                        className="rounded-2xl border border-[#e4d6c4] bg-[#faf6f0] p-4"
                      >
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#5c3824] text-[#e0bd7d]">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <h3 className="mt-3 text-sm font-semibold text-[#2c1d14]">{pillar.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#6b5142]">{pillar.detail}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Daily Oven Schedule Strip */}
            <div className="rounded-3xl border border-[#e4d6c4] bg-[#faf6f0] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[#e4d6c4]">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9b7230]">
                    Fresh Oven Schedule
                  </p>
                  <h3
                    className="mt-1 text-2xl font-semibold text-[#2c1d14]"
                    style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  >
                    When to catch your favorites warm.
                  </h3>
                </div>
                <span className="text-xs font-medium text-[#6b5142]">Tue – Sun (Illustrative schedule)</span>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {BAKERY_OVEN_SCHEDULE.map((entry) => (
                  <div key={entry.time} className="space-y-1.5">
                    <div className="inline-flex items-center rounded-full border border-[#d6b984] bg-[#fffdf9] px-2.5 py-0.5 text-[11px] font-semibold text-[#8c6423]">
                      {entry.time}
                    </div>
                    <div className="text-sm font-semibold text-[#2c1d14]">{entry.batch}</div>
                    <p className="text-xs leading-relaxed text-[#6b5142]">{entry.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section id="testimonials" className="border-b border-[#e4d6c4] bg-[#f2e9dc] py-20 sm:py-24 scroll-mt-16">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9b7230]">
                  Kind Words
                </p>
                <h2
                  className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1d14] sm:text-4xl"
                  style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                >
                  Loved by our neighborhood.
                </h2>
              </div>
              <span className="rounded-full border border-[#d6b984] bg-[#faf3e6] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8c6423]">
                Sample Testimonials
              </span>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {BAKERY_TESTIMONIALS.map((t) => (
                <blockquote
                  key={t.author}
                  className="flex flex-col rounded-2xl border border-[#e0cfba] bg-[#fffdf9] p-6 shadow-2xs"
                >
                  <div className="flex gap-1 text-[#b8893f]" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-[#2c1d14]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer className="mt-5 border-t border-[#efe5d7] pt-3 text-xs">
                    <div className="font-semibold text-[#5c3824]">{t.author}</div>
                    <div className="text-[#6b5142]">{t.role}</div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section id="contact" className="bg-[#faf6f0] py-20 sm:py-24 scroll-mt-16">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9b7230]">
                    Visit &amp; Contact
                  </p>
                  <span className="rounded-full border border-[#d6b984] bg-[#faf3e6] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8c6423]">
                    Sample Contact
                  </span>
                </div>
                <h2
                  className="mt-2 text-3xl font-semibold tracking-tight text-[#2c1d14] sm:text-4xl"
                  style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                >
                  Come say hello while the loaves are warm.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#6b5142]">
                  Questions about whole-tart pre-orders, dietary allergens, or weekend catering trays?
                  Send us a note and our bakers will respond within one business day.
                </p>
              </div>

              <div className="rounded-2xl border border-[#e4d6c4] bg-[#fffdf9] p-6 space-y-4 text-sm text-[#2c1d14]">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#b8893f]" aria-hidden="true" />
                  <div>
                    <div className="font-semibold">{BAKERY_BRAND.addressLine1}</div>
                    <div className="text-xs text-[#6b5142]">{BAKERY_BRAND.addressLine2}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#b8893f]" aria-hidden="true" />
                  <div>
                    <div className="font-semibold">{BAKERY_BRAND.hoursPrimary}</div>
                    <div className="text-xs text-[#6b5142]">{BAKERY_BRAND.hoursSecondary}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#b8893f]" aria-hidden="true" />
                  <span>{BAKERY_BRAND.phone}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#b8893f]" aria-hidden="true" />
                  <a href={`mailto:${BAKERY_BRAND.email}`} className="hover:underline">
                    {BAKERY_BRAND.email}
                  </a>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-[#e4d6c4] bg-[#fffdf9] p-6 sm:p-8 shadow-sm">
                {contactSuccess ? (
                  <div className="py-10 text-center space-y-3">
                    <CheckCircle2 className="mx-auto h-11 w-11 text-[#5c3824]" aria-hidden="true" />
                    <h3
                      className="text-2xl font-semibold text-[#2c1d14]"
                      style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                    >
                      Thank you, {contactName}.
                    </h3>
                    <p className="mx-auto max-w-md text-sm text-[#6b5142]">
                      Your preview inquiry about <strong>{contactTopic}</strong> passed validation.
                      Connect a mail or form backend before publishing to deliver live messages.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setContactSuccess(false);
                        setContactName("");
                        setContactEmail("");
                        setContactMessage("");
                      }}
                      className="mt-2 inline-flex h-10 items-center rounded-full border border-[#5c3824] px-5 text-xs font-semibold text-[#5c3824] hover:bg-[#f2e9dc] cursor-pointer"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4" noValidate>
                    <h3
                      className="text-2xl font-semibold text-[#2c1d14]"
                      style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                    >
                      Send a message
                    </h3>
                    {contactError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
                      >
                        {contactError}
                      </div>
                    )}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="bakery-name" className="mb-1 block text-xs font-semibold text-[#2c1d14]">
                          Full name
                        </label>
                        <input
                          id="bakery-name"
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="Your name"
                          className="h-11 w-full rounded-xl border border-[#dcccb7] bg-[#faf6f0] px-3.5 text-sm text-[#2c1d14] focus:border-[#b8893f] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="bakery-email" className="mb-1 block text-xs font-semibold text-[#2c1d14]">
                          Email address
                        </label>
                        <input
                          id="bakery-email"
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="you@domain.com"
                          className="h-11 w-full rounded-xl border border-[#dcccb7] bg-[#faf6f0] px-3.5 text-sm text-[#2c1d14] focus:border-[#b8893f] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="bakery-topic" className="mb-1 block text-xs font-semibold text-[#2c1d14]">
                        Topic
                      </label>
                      <select
                        id="bakery-topic"
                        value={contactTopic}
                        onChange={(e) => setContactTopic(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[#dcccb7] bg-[#faf6f0] px-3.5 text-sm text-[#2c1d14] focus:border-[#b8893f] focus:bg-white focus:outline-none"
                      >
                        <option>Pre-order &amp; Custom Cakes</option>
                        <option>Weekend Catering</option>
                        <option>Morning Pastry Boxes</option>
                        <option>Allergens &amp; Ingredients</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="bakery-msg" className="mb-1 block text-xs font-semibold text-[#2c1d14]">
                        Message
                      </label>
                      <textarea
                        id="bakery-msg"
                        rows={4}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Tell us what you are looking for or your preferred pickup date…"
                        className="w-full rounded-xl border border-[#dcccb7] bg-[#faf6f0] px-3.5 py-3 text-sm text-[#2c1d14] focus:border-[#b8893f] focus:bg-white focus:outline-none resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#5c3824] text-sm font-semibold text-[#faf6f0] hover:bg-[#462a1a] transition-colors cursor-pointer"
                    >
                      <span>Send Message</span>
                      <ArrowRight className="h-4 w-4 text-[#e0bd7d]" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#e4d6c4] bg-[#2c1d14] text-[#f2e9dc]">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:px-8 md:grid-cols-12 md:items-center">
          <div className="md:col-span-5">
            <div
              className="text-xl font-semibold text-[#faf6f0]"
              style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
            >
              {BAKERY_BRAND.fullName}
            </div>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#c7b09d]">
              Small-batch sourdough, laminated cultured-butter pastries, seasonal tarts, and
              direct-trade espresso baked fresh every morning.
            </p>
          </div>
          <div className="md:col-span-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-[#e0cfba] md:justify-end">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-white transition-colors">
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-full border border-[#b8893f] px-3.5 py-1.5 font-semibold text-[#e0bd7d] hover:bg-[#b8893f] hover:text-[#2c1d14] transition-colors cursor-pointer"
            >
              Order Now
            </button>
          </div>
        </div>
        <div className="border-t border-white/10 px-5 py-4 text-center text-[11px] text-[#b49b87]">
          © {new Date().getFullYear()} {BAKERY_BRAND.fullName} (Independently Built Demo Showcase in SiteForge AI)
        </div>
      </footer>

      {/* Online Order Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Online Order">
          <div
            className="fixed inset-0 bg-[#2c1d14]/45 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#faf6f0] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#e4d6c4] bg-[#fffdf9] px-5 py-4">
              <div>
                <h2
                  className="text-xl font-semibold text-[#2c1d14]"
                  style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                >
                  Your Bakery Order
                </h2>
                <p className="text-[11px] text-[#6b5142]">Simulated online order flow (no payment charged)</p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close order drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#dcccb7] text-[#5c3824] hover:bg-[#f2e9dc] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto sf-scroll p-5 space-y-5">
              {orderConfirmed ? (
                <div className="rounded-2xl border border-[#d6b984] bg-[#fffdf9] p-6 text-center space-y-3">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#5c3824]" aria-hidden="true" />
                  <span className="inline-flex rounded-full border border-[#d6b984] bg-[#faf3e6] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#8c6423]">
                    Order {orderConfirmed.ref}
                  </span>
                  <h3
                    className="text-2xl font-semibold text-[#2c1d14]"
                    style={{ fontFamily: "var(--font-newsreader), Georgia, serif" }}
                  >
                    Order confirmed!
                  </h3>
                  <p className="text-xs leading-relaxed text-[#6b5142]">
                    Thanks, <strong>{orderConfirmed.name}</strong>. Your simulated{" "}
                    <strong>{orderConfirmed.fulfillment}</strong> order ({orderConfirmed.count} items,{" "}
                    <strong>${orderConfirmed.total.toFixed(2)}</strong>) is scheduled for{" "}
                    <strong>{orderConfirmed.slot}</strong>.
                  </p>
                  <p className="text-[11px] italic text-[#8c6423]">
                    Demo simulation only — connect Stripe or a POS endpoint before taking live payments.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderConfirmed(null);
                      setDrawerOpen(false);
                    }}
                    className="mt-2 inline-flex h-10 items-center rounded-full bg-[#5c3824] px-6 text-xs font-semibold text-[#faf6f0] cursor-pointer"
                  >
                    Back to Bakery
                  </button>
                </div>
              ) : cartEntries.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#d6c2a8] bg-[#fffdf9] p-8 text-center">
                  <ShoppingBag className="mx-auto h-8 w-8 text-[#b8893f]" aria-hidden="true" />
                  <p className="mt-3 text-sm font-semibold text-[#2c1d14]">Your bag is empty</p>
                  <p className="mt-1 text-xs text-[#6b5142]">
                    Pick fresh loaves, pastries, or coffee from our daily menu.
                  </p>
                  <a
                    href="#menu"
                    onClick={() => setDrawerOpen(false)}
                    className="mt-4 inline-flex h-9 items-center rounded-full bg-[#5c3824] px-5 text-xs font-semibold text-[#faf6f0]"
                  >
                    Browse Menu
                  </a>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {cartEntries.map(({ item, qty }) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-3 rounded-2xl border border-[#e4d6c4] bg-[#fffdf9] p-3"
                      >
                        <div className="relative h-14 w-14 overflow-hidden rounded-xl shrink-0">
                          <Image
                            src={item.image}
                            alt={item.imageAlt}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold text-[#2c1d14]">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-[#8f6724]">
                            ${(item.price * qty).toFixed(2)}
                          </div>
                          <div className="mt-1.5 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, -1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#dcccb7] text-[#5c3824] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-5 text-center text-xs font-semibold">{qty}</span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#dcccb7] text-[#5c3824] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => updateQty(item.id, -qty)}
                              aria-label={`Remove ${item.name}`}
                              className="ml-auto rounded p-1 text-[#9b7f6b] hover:text-red-700 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <form
                    id="bakery-order-form"
                    onSubmit={handleCheckout}
                    className="space-y-4 border-t border-[#e4d6c4] pt-4"
                    noValidate
                  >
                    <div className="grid grid-cols-2 gap-2 rounded-full border border-[#e4d6c4] bg-[#fffdf9] p-1">
                      {(["pickup", "delivery"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setFulfillment(mode)}
                          className={cn(
                            "rounded-full py-1.5 text-xs font-semibold capitalize transition-colors cursor-pointer",
                            fulfillment === mode
                              ? "bg-[#5c3824] text-[#faf6f0]"
                              : "text-[#6b5142] hover:text-[#2c1d14]"
                          )}
                        >
                          {mode === "delivery" ? "Delivery (+$5)" : "Pickup (Free)"}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label htmlFor="order-slot" className="mb-1 block text-xs font-semibold text-[#2c1d14]">
                        {fulfillment === "pickup" ? "Pickup window" : "Delivery window"}
                      </label>
                      <select
                        id="order-slot"
                        value={pickupSlot}
                        onChange={(e) => setPickupSlot(e.target.value)}
                        className="h-10 w-full rounded-xl border border-[#dcccb7] bg-[#fffdf9] px-3 text-xs text-[#2c1d14]"
                      >
                        {BAKERY_PICKUP_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="order-name" className="mb-1 block text-xs font-semibold text-[#2c1d14]">
                          Name
                        </label>
                        <input
                          id="order-name"
                          type="text"
                          value={orderName}
                          onChange={(e) => setOrderName(e.target.value)}
                          placeholder="Your name"
                          className="h-10 w-full rounded-xl border border-[#dcccb7] bg-[#fffdf9] px-3 text-xs"
                        />
                      </div>
                      <div>
                        <label htmlFor="order-email" className="mb-1 block text-xs font-semibold text-[#2c1d14]">
                          Email
                        </label>
                        <input
                          id="order-email"
                          type="email"
                          value={orderEmail}
                          onChange={(e) => setOrderEmail(e.target.value)}
                          placeholder="you@domain.com"
                          className="h-10 w-full rounded-xl border border-[#dcccb7] bg-[#fffdf9] px-3 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="order-notes" className="mb-1 block text-xs font-semibold text-[#2c1d14]">
                        Order notes <span className="font-normal text-[#9b7f6b]">(optional)</span>
                      </label>
                      <input
                        id="order-notes"
                        type="text"
                        value={orderNotes}
                        onChange={(e) => setOrderNotes(e.target.value)}
                        placeholder="e.g. Slice sourdough, oat milk"
                        className="h-10 w-full rounded-xl border border-[#dcccb7] bg-[#fffdf9] px-3 text-xs"
                      />
                    </div>

                    {orderError && (
                      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                        {orderError}
                      </div>
                    )}
                  </form>
                </>
              )}
            </div>

            {!orderConfirmed && cartEntries.length > 0 && (
              <div className="border-t border-[#e4d6c4] bg-[#fffdf9] p-5 space-y-3">
                <div className="space-y-1 text-xs text-[#6b5142]">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  {deliveryFee > 0 && (
                    <div className="flex justify-between">
                      <span>Local delivery</span>
                      <span>${deliveryFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Estimated tax (8%)</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#efe5d7] pt-2 text-sm font-semibold text-[#2c1d14]">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
                <button
                  type="submit"
                  form="bakery-order-form"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#5c3824] text-sm font-semibold text-[#faf6f0] hover:bg-[#462a1a] transition-colors cursor-pointer"
                >
                  <span>Place Demo Order · ${total.toFixed(2)}</span>
                  <ArrowRight className="h-4 w-4 text-[#e0bd7d]" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
