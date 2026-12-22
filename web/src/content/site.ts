import { photo, reel } from "./media";

// Single source of truth for site content.
// Copy was carried over from iosvillage.com/hotel-v2 and lightly edited (typos fixed).
// Prices are the "start from" nightly rates published on the old site — confirm before launch.

export const site = {
  name: "IOS Village & Hotel",
  shortName: "IOS",
  tagline: "A Greek village on Egypt's North Coast",
  description:
    "A boutique hotel inside an authentic Greek-style village between Diplomatic Beach 3 and Hacienda Bay, Sidi Abdel Rahman, North Coast, Egypt.",
  founded: 2016,
  currency: "EGP",
  contact: {
    phone: "+20 155 555 2016",
    phoneHref: "tel:+201555552016",
    whatsappHref: "https://wa.me/201555552016",
    email: "info@iosvillage.com",
    addressLines: ["Kilo 129, Alex–Matrouh Desert Road", "Just before Diplo's entrance", "Sidi Abdel Rahman, Matruh, Egypt"],
    mapQuery: "Hacienda Bay, Sidi Abdel Rahman, Egypt",
  },
  social: [
    { label: "Instagram", href: "https://www.instagram.com/iosvillage/" },
    { label: "Facebook", href: "https://www.facebook.com/P-S-Enterprise-445224532313546/" },
  ],
  operator: "P & S Enterprise",
};

export const nav = [
  { label: "Rooms", href: "/rooms" },
  { label: "Gallery", href: "/gallery" },
  { label: "The village", href: "/village" },
  { label: "Contact", href: "/contact" },
];

export type Room = {
  slug: string;
  name: string;
  short: string;
  description: string;
  view: string;
  beds: string;
  maxAdults: number;
  priceFrom: number;
  image: string;
  gallery: string[];
  features: string[];
  inventory: number; // number of physical rooms of this type (used by the local booking provider)
};

export const rooms: Room[] = [
  {
    slug: "zeus-suite",
    name: "Zeus Suite",
    short: "A suite with its own living area and a kitchenette with bar.",
    description:
      "Our largest suite pairs a double bedroom with a private living area and a small kitchenette with its own bar — room to cook a late breakfast, pour a drink and stay in when the village is busy.",
    view: "Village view",
    beds: "Double bed",
    maxAdults: 2,
    priceFrom: 2500,
    image: "/images/rooms/zeus.webp",
    gallery: ["/images/rooms/zeus.webp"],
    features: ["Private living area", "Kitchenette with bar"],
    inventory: 2,
  },
  {
    slug: "athena-suite",
    name: "Athena Suite",
    short: "A suite with its own living area and a small garden-view balcony.",
    description:
      "A double-bedded suite with a private living area that opens onto a small balcony over the garden. Whitewashed walls, blue shutters and patterned floors in the island style.",
    view: "Garden view",
    beds: "Double bed",
    maxAdults: 2,
    priceFrom: 2500,
    image: "/images/rooms/athena.webp",
    gallery: ["/images/rooms/athena.webp"],
    features: ["Private living area", "Garden-view balcony"],
    inventory: 2,
  },
  {
    slug: "classic-garden-balcony",
    name: "Classic Garden View",
    short: "Double or twin, on the upper floor, with a balcony over the garden.",
    description:
      "Double or twin rooms with solid wood furnishings and modern décor. Found only on the second floor, each with its own balcony looking over the garden.",
    view: "Garden view, balcony",
    beds: "Double or twin",
    maxAdults: 2,
    priceFrom: 2000,
    image: "/images/rooms/garden.webp",
    gallery: ["/images/rooms/garden.webp"],
    features: ["Private balcony", "Second floor"],
    inventory: 6,
  },
  {
    slug: "classic-inland",
    name: "Classic Inland View",
    short: "Double or twin, solid wood and calm colours, no balcony.",
    description:
      "Double or twin rooms with solid wood furnishings and modern décor, on both floors. A quiet, well-priced base for days spent on the beach and evenings in the village.",
    view: "Inland view",
    beds: "Double or twin",
    maxAdults: 2,
    priceFrom: 1500,
    image: "/images/rooms/inland.webp",
    gallery: ["/images/rooms/inland.webp", "/images/rooms/inland-2.webp", "/images/rooms/inland-3.webp"],
    features: ["Both floors", "Best value"],
    inventory: 8,
  },
];

export const roomAmenities = [
  "Spacious bathroom with branded toiletries",
  '32" HD smart TV with international channels',
  "Free tea and coffee",
  "Mini fridge",
  "Air conditioning",
  "24-hour room service",
  "Free Wi-Fi",
  "In-room electronic safe",
  "Free parking",
];

export type Venue = { name: string; kind: "eat" | "shop"; note: string; photo: string; logo?: string };

export const venues: Venue[] = [
  { name: "Mila", kind: "eat", note: "Greek-inspired restaurant", photo: photo("i57").src },
  { name: "Han Garam", kind: "eat", note: "Korean barbecue", photo: reel("v14").poster },
  { name: "3al7atab", kind: "eat", note: "Wood-fired pizza & comfort food", photo: reel("v08").poster, logo: "/images/village/3al7atab.webp" },
  { name: "Le Petit Bar", kind: "eat", note: "Open 24/7: cocktails, juices, music", photo: photo("i18").src, logo: "/images/village/le-petit-bar.webp" },
  { name: "Mandy Bar", kind: "eat", note: "Bar & terrace", photo: photo("i24").src },
  { name: "Nikita's", kind: "eat", note: "Bar & lounge", photo: "/images/village/nikitas-bar.webp", logo: "/images/village/nikitas.webp" },
  { name: "Les 4 Saisons", kind: "shop", note: "Women's fashion", photo: photo("i44").src },
  { name: "Hair & nails salon", kind: "shop", note: "Glam up between swims", photo: reel("v18").poster },
  { name: "Coquette", kind: "shop", note: "Boutique", photo: "/images/village/coquette.webp", logo: "/images/village/coquette.webp" },
  { name: "Elite Fashion", kind: "shop", note: "Fashion", photo: "/images/village/elite-fashion.webp", logo: "/images/village/elite-fashion.webp" },
  { name: "MODA", kind: "shop", note: "Wear the world", photo: "/images/village/moda.webp", logo: "/images/village/moda.webp" },
  { name: "Marwa Hamed", kind: "shop", note: "Designer", photo: "/images/village/marwa-hamed.webp", logo: "/images/village/marwa-hamed.webp" },
  { name: "Tollie", kind: "shop", note: "Boutique", photo: "/images/village/tollie.webp", logo: "/images/village/tollie.webp" },
  { name: "RB", kind: "shop", note: "Boutique", photo: "/images/village/rb.webp", logo: "/images/village/rb.webp" },
  { name: "Laila", kind: "shop", note: "Boutique", photo: "/images/village/laila.webp", logo: "/images/village/laila.webp" },
];

// Big photos for the home page's village section.
export const villagePhotos = [photo("i01"), photo("i08")];

// A day in the village: home page mosaic (all link to the gallery).
export const dayInTheVillage = ["i60", "i04", "i40", "i84", "i48", "i55", "i18"].map(photo);

export const instagram = { handle: "@iosvillage", href: "https://www.instagram.com/iosvillage/" };

// TODO(content): these paraphrase the three messages on the old site. Replace with the
// guests' exact words (or fresh, consented reviews) before going live.
export const testimonials = [
  { name: "Jina Amiry", quote: "This place fills a real gap on the coast. Nothing else here feels like it." },
  { name: "Nevine Hanafi", quote: "It feels like a little Mykonos, right here on our own North Coast." },
  { name: "Donia Gomaa", quote: "Wishing the whole team the very best — we'll be back every summer." },
];

export function getRoom(slug: string) {
  return rooms.find((r) => r.slug === slug);
}

export function formatPrice(n: number) {
  return new Intl.NumberFormat("en-EG", { maximumFractionDigits: 0 }).format(n) + " EGP";
}
