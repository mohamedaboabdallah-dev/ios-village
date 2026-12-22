import { photo } from "./media";

/**
 * A gallery photo, served from the sharpened copy that scripts/build-intro.py makes for the intro.
 * `extended`: there are also 16:9 (wide screens) and 9:16 (phones) versions of it, extended with
 * Gemini into ios-image/extended; the intro picks the one that fits the screen.
 */
const sharp = (id: string, name: string, extended = false) => ({
  ...photo(id),
  src: `/media/intro/${name}.webp`,
  wide: extended ? `/media/intro/${name}-wide.webp` : undefined,
  tall: extended ? `/media/intro/${name}-tall.webp` : undefined,
});

// What the home page opens with.
//  - "story": the IOS eye opens onto a scroll-driven photo story (stills only, no video):
//             through the front arch into the lanes, the shutters open on a room, dinner, the
//             boutiques, then the lights come on. Every shot below is edited here.
//  - "scene": the illustrated Cycladic village (no media needed).
export const intro = {
  mode: "story" as "story" | "scene",
  story: {
    arrive: {
      photo: sharp("i52", "arched-entrance", true),
      title: "IOS Village & Hotel",
      caption: "A Greek village on Egypt's North Coast",
    },
    lanes: {
      photo: sharp("i01", "bougainvillea-lane", true),
      caption: "Whitewashed lanes, blue doors and bougainvillea",
    },
    handmade: {
      photos: [
        { src: "/media/intro/blue-stairs.webp", alt: "Blue-carpeted stairs between whitewashed walls" },
        { src: "/media/intro/wooden-balconies.webp", alt: "Wooden balconies and bougainvillea" },
        { src: "/media/intro/terrace-bar-stools.webp", alt: photo("i42").alt },
      ],
      caption: "Stairs, balconies and terraces, all built by hand",
    },
    room: {
      photo: sharp("i84", "avenue-suite", true),
      inset: sharp("i72", "private-terrace"),
      caption: "Open the shutters on your own room",
      note: "Suites and rooms in the Avenue and the Gardens",
    },
    dinner: {
      photo: sharp("i60", "greek-salad", true),
      inset: sharp("i58", "white-wine"),
      caption: "Greek, Korean, wood-fired: dinner is a short walk away",
    },
    shops: {
      photos: [
        sharp("i48", "jewellery"),
        sharp("i46", "hats-and-prints"),
        sharp("i49", "silk-prints"),
        sharp("i47", "striped-dress"),
        sharp("i45", "summer-dresses"),
      ],
      caption: "Boutiques and little finds along the lanes",
    },
    dusk: { photo: sharp("i55", "blue-hour", true), caption: "Then the lights come on" },
    night: {
      photo: sharp("i08", "garden-at-night", true),
      caption: "Stay in the village",
      lede: "Kilo 129 on the North Coast road, before Diplo's entrance.",
    },
  },
};

export type IntroStoryContent = typeof intro.story;
