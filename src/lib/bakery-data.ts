export type BakeryCategory =
  | "All"
  | "Sourdough"
  | "Viennoiserie"
  | "Cakes & Tarts"
  | "Coffee Bar";

export interface BakeryCollection {
  id: string;
  category: Exclude<BakeryCategory, "All">;
  title: string;
  subtitle: string;
  startingPrice: string;
  image: string;
  imageAlt: string;
}

export interface BakeryMenuItem {
  id: string;
  name: string;
  category: Exclude<BakeryCategory, "All">;
  price: number;
  unit: string;
  description: string;
  image: string;
  imageAlt: string;
  tag?: string;
  allergens: string;
}

export interface BakeryOvenScheduleItem {
  time: string;
  batch: string;
  note: string;
}

export const BAKERY_BRAND = {
  name: "Golden Crumb",
  fullName: "Golden Crumb Bakery",
  subtitle: "Artisan Bakery & Espresso",
  email: "hello@goldencrumb-demo.com",
  phone: "+1 (555) 014-7820 (Sample)",
  addressLine1: "412 Maple Street (Illustrative)",
  addressLine2: "Portland, OR 97205",
  hoursPrimary: "Tue – Sun: 7:00 AM – 4:00 PM",
  hoursSecondary: "Closed Mondays for heritage grain milling",
} as const;

export const BAKERY_CATEGORIES: BakeryCategory[] = [
  "All",
  "Sourdough",
  "Viennoiserie",
  "Cakes & Tarts",
  "Coffee Bar",
];

export const BAKERY_COLLECTIONS: BakeryCollection[] = [
  {
    id: "col-sourdough",
    category: "Sourdough",
    title: "Hearth Sourdough",
    subtitle: "36-hour naturally leavened country loaves & seeded rye.",
    startingPrice: "From $9.00",
    image: "/images/bakery/sourdough-loaf.jpg",
    imageAlt: "Golden Crumb rustic country sourdough loaf dusted with stone-milled flour",
  },
  {
    id: "col-viennoiserie",
    category: "Viennoiserie",
    title: "Butter Viennoiserie",
    subtitle: "Three-day laminated croissants, morning buns & swirls.",
    startingPrice: "From $5.50",
    image: "/images/bakery/croissants.jpg",
    imageAlt: "Flaky laminated butter croissants arranged on parchment over warm oak",
  },
  {
    id: "col-tarts",
    category: "Cakes & Tarts",
    title: "Seasonal Tarts",
    subtitle: "Orchard fruit frangipane tarts & celebration slices.",
    startingPrice: "From $7.50",
    image: "/images/bakery/seasonal-tart.jpg",
    imageAlt: "Honey pear and toasted almond frangipane tart on a cream pedestal",
  },
  {
    id: "col-coffee",
    category: "Coffee Bar",
    title: "Espresso & Pairings",
    subtitle: "Direct-trade espresso drinks crafted to match warm bakes.",
    startingPrice: "From $5.25",
    image: "/images/bakery/espresso-pastry.jpg",
    imageAlt: "Single-origin cappuccino with rosetta latte art next to warm pastry",
  },
];

export const BAKERY_MENU_ITEMS: BakeryMenuItem[] = [
  {
    id: "country-sourdough",
    name: "Country Sourdough Boule",
    category: "Sourdough",
    price: 9.5,
    unit: "loaf",
    description:
      "Naturally leavened for 36 hours using stone-milled regional wheat. Deeply caramelized crust with an open, tangy crumb.",
    image: "/images/bakery/sourdough-loaf.jpg",
    imageAlt: "Sliced rustic country sourdough boule dusted with flour on a cream stoneware plate",
    tag: "House Signature",
    allergens: "Wheat",
  },
  {
    id: "seeded-rye",
    name: "Toasted Seeded Hearth Loaf",
    category: "Sourdough",
    price: 11.0,
    unit: "loaf",
    description:
      "Hearty dark rye and heritage wheat folded with roasted flax, pumpkin, sesame, and fennel seeds for nutty warmth.",
    image: "/images/bakery/sourdough-loaf.jpg",
    imageAlt: "Artisan seeded sourdough loaf on warm ceramic plate",
    tag: "Vegan",
    allergens: "Wheat, Sesame",
  },
  {
    id: "rosemary-olive-boule",
    name: "Rosemary & Olive Oil Miche",
    category: "Sourdough",
    price: 10.5,
    unit: "loaf",
    description:
      "Golden crusted sourdough enriched with cold-pressed olive oil, sea salt flakes, and fresh garden rosemary.",
    image: "/images/bakery/sourdough-loaf.jpg",
    imageAlt: "Crusty rosemary olive oil sourdough boule",
    tag: "Weekends",
    allergens: "Wheat",
  },
  {
    id: "butter-croissant",
    name: "Cultured Butter Croissant",
    category: "Viennoiserie",
    price: 5.5,
    unit: "each",
    description:
      "Three-day laminated dough crafted with 84% cultured butter. Shatteringly crisp exterior with a honeycombed center.",
    image: "/images/bakery/croissants.jpg",
    imageAlt: "Flaky golden butter croissants on parchment paper over dark oak",
    tag: "Bestseller",
    allergens: "Wheat, Dairy, Egg",
  },
  {
    id: "cardamom-bun",
    name: "Cardamom & Citrus Morning Bun",
    category: "Viennoiserie",
    price: 6.5,
    unit: "each",
    description:
      "Twisted laminated brioche dusted in freshly ground green cardamom sugar and finished with bright orange zest glaze.",
    image: "/images/bakery/croissants.jpg",
    imageAlt: "Warm cardamom morning buns alongside flaky pastries",
    tag: "Fresh 7 & 10 AM",
    allergens: "Wheat, Dairy, Egg",
  },
  {
    id: "pain-au-chocolat",
    name: "Dark Chocolate Croissant",
    category: "Viennoiserie",
    price: 6.0,
    unit: "each",
    description:
      "Two batons of 70% single-origin dark chocolate folded inside crisp golden pastry layers and finished with sea salt.",
    image: "/images/bakery/espresso-pastry.jpg",
    imageAlt: "Warm pain au chocolat resting beside a ceramic cappuccino cup",
    tag: "Popular",
    allergens: "Wheat, Dairy, Egg",
  },
  {
    id: "pear-frangipane-tart",
    name: "Honey Pear & Almond Tart",
    category: "Cakes & Tarts",
    price: 34.0,
    unit: 'whole 9" tart',
    description:
      "Poached orchard pears nestled in roasted almond frangipane inside a crisp brown-butter pastry shell with toasted almonds.",
    image: "/images/bakery/seasonal-tart.jpg",
    imageAlt: "Honey pear and almond frangipane tart on a cream ceramic pedestal",
    tag: "Seasonal",
    allergens: "Wheat, Dairy, Egg, Tree Nuts",
  },
  {
    id: "tart-slice",
    name: "Frangipane Tart (Slice)",
    category: "Cakes & Tarts",
    price: 7.5,
    unit: "slice",
    description:
      "An individual wedge of our daily seasonal tart served at room temperature with a light veil of raw wildflower honey.",
    image: "/images/bakery/seasonal-tart.jpg",
    imageAlt: "Individual slice of seasonal pear and almond tart",
    allergens: "Wheat, Dairy, Egg, Tree Nuts",
  },
  {
    id: "house-cappuccino",
    name: "Single-Origin Cappuccino",
    category: "Coffee Bar",
    price: 5.25,
    unit: "8 oz",
    description:
      "Velvety microfoam poured over a balanced double shot of direct-trade chocolate-and-hazelnut espresso.",
    image: "/images/bakery/espresso-pastry.jpg",
    imageAlt: "Ceramic cup of cappuccino with rosetta latte art beside pain au chocolat",
    tag: "Organic Milk",
    allergens: "Dairy (oat available)",
  },
  {
    id: "morning-pairing",
    name: "Morning Pairing Set",
    category: "Coffee Bar",
    price: 10.5,
    unit: "set",
    description:
      "One handcrafted espresso drink or pour-over paired with your choice of a warm butter croissant or morning bun.",
    image: "/images/bakery/espresso-pastry.jpg",
    imageAlt: "Morning cappuccino and warm pastry pairing on gold-rimmed saucer",
    tag: "Guest Favorite",
    allergens: "Wheat, Dairy, Egg",
  },
];

export const BAKERY_OVEN_SCHEDULE: BakeryOvenScheduleItem[] = [
  {
    time: "7:00 AM",
    batch: "First Croissant Pull",
    note: "Cultured butter & dark chocolate croissants warm from the deck.",
  },
  {
    time: "8:00 AM",
    batch: "Country Sourdough",
    note: "Crackling hearth boules and seeded rye loaves hit the cooling rack.",
  },
  {
    time: "10:00 AM",
    batch: "Morning Buns",
    note: "Second bake of cardamom citrus swirls and rosemary olive miche.",
  },
  {
    time: "12:00 PM",
    batch: "Seasonal Tarts",
    note: "Whole honey pear tarts glazed and boxed for afternoon pre-orders.",
  },
];

export const BAKERY_GIFT_BOXES = [
  {
    id: "box-morning",
    title: "Morning Pastry Box",
    subtitle: "2 butter croissants, 1 cardamom bun & 1 dark chocolate croissant",
    priceLabel: "$23.50",
    items: {
      "butter-croissant": 2,
      "cardamom-bun": 1,
      "pain-au-chocolat": 1,
    } as Record<string, number>,
  },
  {
    id: "box-weekend",
    title: "Weekend Brunch Table",
    subtitle: "1 country sourdough boule, 2 croissants & 2 morning pairings",
    priceLabel: "$41.50",
    items: {
      "country-sourdough": 1,
      "butter-croissant": 2,
      "morning-pairing": 2,
    } as Record<string, number>,
  },
];

export const BAKERY_TESTIMONIALS = [
  {
    quote:
      "The country sourdough crackles as it cools on Saturday morning. Easily the most thoughtful neighborhood bakery I have visited.",
    author: "Camille R.",
    role: "Weekend Regular",
    rating: 5,
  },
  {
    quote:
      "We pre-ordered the honey pear tart and a morning pastry box for family brunch—every single guest asked where they came from.",
    author: "David & Priya M.",
    role: "Celebration Pre-Order Guests",
    rating: 5,
  },
  {
    quote:
      "Delicate flaky lamination, balanced sweetness, and genuinely smooth espresso. Online pickup ordering saves our busy weekday mornings.",
    author: "Hannah L.",
    role: "Neighborhood Customer",
    rating: 5,
  },
];

export const BAKERY_PICKUP_SLOTS = [
  "Today · 8:30 AM – 9:30 AM",
  "Today · 10:00 AM – 11:00 AM",
  "Today · 12:30 PM – 1:30 PM",
  "Tomorrow · 7:30 AM – 8:30 AM",
];
