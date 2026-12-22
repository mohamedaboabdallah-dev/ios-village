// Highlights (Instagram-style stories) shown over the intro.
// Built from the hotel's own photos and reels: see src/content/media.ts.
import { photo, reel } from "./media";

export type StoryItem =
  | { type: "image"; src: string; alt: string; fit?: "cover" | "contain"; caption?: string; cta?: StoryCta; duration?: number }
  | { type: "video"; src: string; poster?: string; caption?: string; cta?: StoryCta }
  | { type: "text"; title: string; body?: string; tone?: "navy" | "iris" | "bougainvillea"; cta?: StoryCta; duration?: number };

export type StoryCta = { label: string; href: string; external?: boolean };

export type StoryGroup = { id: string; title: string; cover: string; items: StoryItem[] };

const img = (id: string, caption?: string, cta?: StoryCta): StoryItem => {
  const p = photo(id);
  return { type: "image", src: p.src, alt: p.alt, caption, cta };
};
const vid = (id: string, caption?: string, cta?: StoryCta): StoryItem => {
  const r = reel(id);
  return { type: "video", src: r.src, poster: r.poster, caption, cta };
};

const book: StoryCta = { label: "Check availability", href: "/booking" };

export const stories: StoryGroup[] = [
  {
    id: "welcome",
    title: "Welcome",
    cover: photo("i68").src,
    items: [
      vid("v11"),
      img("i68", "The Gardens building, wrapped in bougainvillea."),
      img("i52", "Through the arch and into the lobby."),
      img("i41", "Blue doors, open all day."),
    ],
  },
  {
    id: "rooms",
    title: "Rooms",
    cover: photo("i84").src,
    items: [
      vid("v13", "Inside IOS Avenue."),
      img("i84", "Soft linen, rattan and quiet mornings."),
      img("i81"),
      img("i78", "Suites with their own lounge."),
      vid("v15", "Apartments with a full kitchen."),
      img("i69"),
      img("i72", "A terrace of your own."),
      vid("v02", undefined, book),
    ],
  },
  {
    id: "pool",
    title: "Pool",
    cover: reel("v05").poster,
    items: [vid("v05", "Something orange, something cold."), img("i16", "Think less, swim more."), img("i62", undefined, book)],
  },
  {
    id: "dining",
    title: "Dining",
    cover: photo("i60").src,
    items: [
      vid("v04", "Mila: Greek-inspired, on the North Coast."),
      img("i57"),
      vid("v14", "Korean barbecue at Han Garam."),
      vid("v08", "Wood-fired pizza at 3al7atab."),
      img("i74"),
      img("i31"),
      img("i59", "Wine, poured at the table."),
    ],
  },
  {
    id: "nights",
    title: "Nights",
    cover: photo("i22").src,
    items: [
      vid("v12", "Saxophone, percussion and a full dance floor."),
      img("i18", "Le Petit Bar, open 24/7."),
      img("i24", "Mandy Bar."),
      vid("v06"),
      img("i22", "The garden after dark."),
      img("i09"),
    ],
  },
  {
    id: "shops",
    title: "Shops",
    cover: photo("i48").src,
    items: [
      vid("v07", "All your shopping, in one lane."),
      img("i44", "Les 4 Saisons, women's fashion."),
      img("i46"),
      img("i48"),
      vid("v10", "Boutiques stay open late.", { label: "Walk the village", href: "/village" }),
    ],
  },
  {
    id: "glam",
    title: "Glam",
    cover: reel("v18").poster,
    items: [vid("v18", "Hair and nails, a few steps from your room.")],
  },
  {
    id: "lanes",
    title: "The lanes",
    cover: photo("i01").src,
    items: [img("i01"), img("i40"), img("i05"), img("i28", "Walk the lines."), img("i43"), img("i55", "Blue hour on the lawn."), vid("v16", "Switch off for the weekend.")],
  },
  {
    id: "events",
    title: "Events",
    cover: reel("v01").poster,
    items: [
      vid("v01", "A night with NBK."),
      img("i32", "New Year's Eve in the garden."),
      img("i06", undefined, { label: "Ask about events", href: "/contact?subject=Events" }),
    ],
  },
  {
    id: "find-us",
    title: "Find us",
    cover: "/images/brand/ios-logo.webp",
    items: [
      vid("v17", "Exit 3 at Bridge 120, then follow the signs."),
      {
        type: "text",
        title: "Kilo 129, North Coast",
        body: "Alex–Matrouh Desert Road, just before Diplo's entrance. Sidi Abdel Rahman, Egypt.",
        tone: "navy",
        cta: {
          label: "Get directions",
          href: "https://www.google.com/maps/dir/?api=1&destination=Hacienda%20Bay%2C%20Sidi%20Abdel%20Rahman%2C%20Egypt",
          external: true,
        },
      },
      { type: "text", title: "Stay in the village", body: "Request your dates online and we'll confirm by email.", tone: "bougainvillea", cta: { label: "Book a stay", href: "/booking" } },
    ],
  },
];
