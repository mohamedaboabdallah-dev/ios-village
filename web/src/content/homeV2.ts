import { photo } from "./media";

// Home v2, "Open the shutters". Every photo and line on that page is set here.
// Window photos are the 9:16 shots, resized for the hero by scripts/build-intro.py.

const window_ = (name: string) => `/media/v2/${name}-window.jpg`;
const wide = (name: string) => `/media/intro/${name}-wide.jpg`;
const tall = (name: string) => `/media/intro/${name}-tall.jpg`;

export const homeV2 = {
  hero: {
    lede: "A hand-built Greek village on Egypt's North Coast. Open a window.",
    windows: [
      { label: "The lanes", href: "/village", src: window_("bougainvillea-lane"), alt: "A whitewashed lane under pink and white bougainvillea" },
      { label: "Your room", href: "/rooms", src: window_("avenue-suite"), alt: "A suite with a rattan headboard and white bedding" },
      { label: "The lobby", href: "/gallery", src: window_("arched-entrance"), alt: "The arched glass entrance of the lobby" },
      { label: "Dinner", href: "/village", src: window_("greek-salad"), alt: "A Greek salad with olive oil being poured" },
      { label: "After dark", href: "/gallery", src: window_("garden-at-night"), alt: "The garden restaurant at night under string lights" },
    ],
  },

  /** Full-screen photos that flip over, slat by slat, as you scroll. */
  louvres: [
    { wide: wide("blue-hour"), tall: tall("blue-hour"), alt: "The courtyard at blue hour", caption: "Evenings start in the courtyard" },
    { wide: wide("avenue-suite"), tall: tall("avenue-suite"), alt: "A calm suite with white bedding", caption: "and end in a quiet room" },
    { wide: wide("bougainvillea-lane"), tall: tall("bougainvillea-lane"), alt: "A lane under bougainvillea", caption: "with the lanes right outside the door" },
  ],

  night: {
    wide: wide("garden-at-night"),
    tall: tall("garden-at-night"),
    alt: "The garden restaurant at night, under bougainvillea and string lights",
    title: "After dark, follow the lights",
    hint: "Move your cursor to light the garden",
  },

  marquee: {
    shops: [
      { src: "/media/intro/jewellery.jpg", label: "Jewellery" },
      { src: "/media/intro/hats-and-prints.jpg", label: "Hats and prints" },
      { src: "/media/intro/silk-prints.jpg", label: "Silk prints" },
      { src: "/media/intro/striped-dress.jpg", label: "Beachwear" },
      { src: "/media/intro/summer-dresses.jpg", label: "Summer dresses" },
      { src: photo("i44").src, label: "Les 4 Saisons" },
    ],
    tables: [
      { src: photo("i57").src, label: "Mila mezze" },
      { src: "/media/intro/white-wine.jpg", label: "A glass in the garden" },
      { src: photo("i54").src, label: "The bar stools" },
      { src: photo("i50").src, label: "Garden dining" },
      { src: photo("i53").src, label: "The lawn terrace" },
      { src: photo("i18").src, label: "Le Petit Bar" },
    ],
  },

  door: {
    wide: wide("arched-entrance"),
    tall: tall("arched-entrance"),
    title: "Your door to the village",
    lede: "Pick your dates. We confirm every request by phone or email.",
  },
};
