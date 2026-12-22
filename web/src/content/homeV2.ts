import { photo, reel } from "./media";

// Home v2, "A day under the eye". In Greek (and Egyptian) houses the blue eye keeps watch;
// this page follows one day at IOS as the eye sees it, hour by hour, in the hotel's own photos.
// Every word and picture on the page is set here.

const wide = (name: string) => `/media/intro/${name}-wide.webp`;
const tall = (name: string) => `/media/intro/${name}-tall.webp`;

/** A gallery photo, with the caption shown in the story. Clicking it flies into the gallery. */
const shot = (id: string, caption?: string) => {
  const p = photo(id);
  return { id: p.id, src: p.src, alt: p.alt, caption: caption ?? p.alt, href: `/gallery?section=${p.category}&photo=${p.id}` };
};
export type Shot = ReturnType<typeof shot>;

export type Chapter = { id: string; time: string; title: string; dark?: boolean };

/** The hours of the day, in order. The clock at the bottom of the screen follows these. */
export const chapters: Chapter[] = [
  { id: "wake", time: "07:30", title: "Wake up slow" },
  { id: "lanes", time: "10:00", title: "Get lost on purpose" },
  { id: "pool", time: "13:00", title: "Think less, swim more" },
  { id: "shops", time: "16:00", title: "Window shopping" },
  { id: "dusk", time: "19:30", title: "Blue hour", dark: true },
  { id: "dinner", time: "21:00", title: "Dinner under the lights", dark: true },
  { id: "night", time: "23:00", title: "The night is young", dark: true },
  { id: "goodnight", time: "02:00", title: "Goodnight", dark: true },
];

export const chapter = (id: string) => chapters.find((c) => c.id === id)!;

export const homeV2 = {
  hero: {
    asleep: "Shh. The village is still asleep.",
    awake: "Every house here has a blue eye keeping watch. Spend a day the way it sees it.",
    cue: "Scroll to look through its eye",
    // what the eye is looking at as you start to scroll, and where the dive lands
    morning: { wide: wide("avenue-suite"), tall: tall("avenue-suite"), alt: "Soft morning light over an IOS Avenue suite" },
  },

  wake: {
    body: "Soft light through the curtains, a rattan lamp by the bed, linen with the eye stitched into it. Hang the sign on the door and nobody will knock.",
    sign: shot("i02", "Do not disturb"),
    details: [shot("i81", "A rattan lamp beside the bed"), shot("i70", "IOS linen"), shot("i79", "Flowers on the sideboard")],
    roomsTitle: "Where you'll wake up",
  },

  lanes: {
    body: "The village was built by hand, lane by lane. There is no wrong turn: every one ends in bougainvillea, a blue door or a little square.",
    walk: [
      shot("i01", "The main lane, under pink and white bougainvillea"),
      shot("i05", "Blue shutters and wooden balconies"),
      shot("i40", "Blue stairs between white walls"),
      shot("i04", "Coffee under the pergola"),
      shot("i21", "The fountain square beneath the blue dome"),
      shot("i43", "White arcades and blue balconies"),
      shot("i14", "Blue chairs in the garden"),
      shot("i68", "The Gardens building, wrapped in bougainvillea"),
    ],
  },

  pool: {
    body: "Their words, not ours. Find a sunbed, order something orange from the pool bar and let the afternoon go by.",
    reel: reel("v05"),
    side: [shot("i72", "A private terrace for later"), shot("i42", "White bar stools on the terrace")],
  },

  shops: {
    body: "Boutiques line the lanes: summer dresses, straw hats, printed silks and gold. Run your hand along the rail.",
    rail: [
      shot("i45", "Summer dresses"),
      shot("i46", "Straw hats and prints"),
      shot("i48", "Gold jewellery"),
      shot("i47", "Beachwear"),
      shot("i49", "Printed silks"),
      shot("i44", "Les 4 Saisons"),
      shot("i07", "The market lane"),
      shot("i10", "Evening shoppers"),
    ],
  },

  dusk: {
    line: "The sky turns the colour of the doors",
    body: "For half an hour after sunset the whole village goes blue, and the string lights come on over the lawn.",
    photo: { wide: wide("blue-hour"), tall: tall("blue-hour"), alt: "String lights over the lawn at blue hour" },
    before: shot("i56", "A white facade with blue doors at dusk"),
  },

  dinner: {
    body: "Greek mezze at Mila, wood-fired pizza at 3al7atab, Korean barbecue at Han Garam. One by one, the lights come on over the tables.",
    plates: [
      shot("i57", "Mezze and wine at Mila"),
      shot("i60", "Olive oil over a Greek salad"),
      shot("i58", "A toast in the garden"),
      shot("i59", "A bottle presented at Mila"),
      shot("i61", "Sesame-crusted cheese"),
      shot("i12", "Candlelight"),
    ],
  },

  night: {
    wide: wide("garden-at-night"),
    tall: tall("garden-at-night"),
    alt: "The garden restaurant at night, under bougainvillea and string lights",
    hint: "Move your cursor to light the garden",
    body: "Live music on the lawn, and Le Petit Bar never closes: it is open around the clock.",
    bar: shot("i18", "Le Petit Bar, open 24/7"),
    lamp: shot("i09", "A rattan lamp after dark"),
    reel: reel("v12"),
  },

  goodnight: {
    line: "Goodnight. The eye keeps watch.",
    title: "Spend a day like this one",
    lede: "Pick your dates. We confirm every request by phone or email.",
  },
};
