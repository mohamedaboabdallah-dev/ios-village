import { photo } from "./media";

// Home v2, "Open the shutters". Every photo and line on that page is set here.
// Window photos are the 9:16 shots, resized for the hero by scripts/build-intro.py.

const window_ = (name: string) => `/media/v2/${name}-window.jpg`;
const wide = (name: string) => `/media/intro/${name}-wide.jpg`;
const tall = (name: string) => `/media/intro/${name}-tall.jpg`;

export const homeV2 = {
  hero: {
    lede: "A hand-built Greek village on Egypt's North Coast. Open a window.",
    // `photo` is the same shot in the gallery: clicking a window flies into it and lands there
    windows: [
      { label: "The lanes", name: "bougainvillea-lane", photo: "i01" },
      { label: "Your room", name: "avenue-suite", photo: "i84" },
      { label: "The lobby", name: "arched-entrance", photo: "i52" },
      { label: "Dinner", name: "greek-salad", photo: "i60" },
      { label: "After dark", name: "garden-at-night", photo: "i08" },
    ].map((w) => {
      const p = photo(w.photo);
      return { ...w, src: window_(w.name), wide: wide(w.name), tall: tall(w.name), alt: p.alt, href: `/gallery?section=${p.category}&photo=${p.id}` };
    }),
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
