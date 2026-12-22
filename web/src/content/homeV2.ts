import { photo, reel } from "./media";

// Home v2, "A day under the eye". In Greek (and Egyptian) houses the blue eye keeps watch;
// this page follows one day at IOS as the eye sees it, in the hotel's own photos. The day plays
// as one film: a clock in the corner sweeps from hour to hour, and each new hour's photo is
// revealed by the sweep of its hand. Every word and picture on the page is set here.

const wide = (name: string) => `/media/intro/${name}-wide.webp`;
const tall = (name: string) => `/media/intro/${name}-tall.webp`;
const full = (name: string, alt: string) => ({ wide: wide(name), tall: tall(name), alt });

/** A gallery photo, with the caption shown in the story. Clicking it flies into the gallery. */
const shot = (id: string, caption?: string) => {
  const p = photo(id);
  return { id: p.id, src: p.src, alt: p.alt, caption: caption ?? p.alt, href: `/gallery?section=${p.category}&photo=${p.id}` };
};
export type Shot = ReturnType<typeof shot>;

/** What plays over a scene's photo while it is on screen. */
export type Effect = "sun" | "petals" | "ripples" | "rail" | "bulbs" | "lantern" | "stars";

export type Scene = {
  id: string;
  /** minutes after midnight (past 24:00 for the small hours), so the clock always runs forward */
  at: number;
  title: string;
  body: string;
  /** a full-screen photo (16:9 on computers, 9:16 on phones), or a plain backdrop */
  photo?: { wide: string; tall: string; alt: string };
  backdrop?: string;
  /** light scenes get dark text */
  light?: boolean;
  effect?: Effect;
  shots: Shot[];
  video?: { src: string; poster: string; title: string };
};

const h = (hh: number, mm = 0) => hh * 60 + mm;

const scenes: Scene[] = [
  {
    id: "wake",
    at: h(7, 30),
    title: "Wake up slow",
    body: "Soft light through the curtains, a rattan lamp by the bed, linen with the eye stitched into it. Hang the sign on the door; nobody will knock.",
    photo: full("avenue-suite", "Soft morning light over an IOS Avenue suite"),
    effect: "sun",
    shots: [shot("i02", "Do not disturb"), shot("i81", "A rattan lamp by the bed"), shot("i70", "IOS linen")],
  },
  {
    id: "lanes",
    at: h(10),
    title: "Get lost on purpose",
    body: "The village was built by hand, lane by lane. There is no wrong turn: every one ends in bougainvillea, a blue door or a little square.",
    photo: full("bougainvillea-lane", "A whitewashed lane under pink and white bougainvillea"),
    effect: "petals",
    shots: [shot("i40", "Blue stairs between white walls"), shot("i21", "The fountain square"), shot("i05", "Wooden balconies")],
  },
  {
    id: "pool",
    at: h(13),
    title: "Think less, swim more",
    body: "Their words, not ours. Find a sunbed, order something orange from the pool bar and let the afternoon go by.",
    backdrop: "linear-gradient(170deg, #7fd0ee 0%, #27a9e1 45%, #2756a8 100%)",
    effect: "ripples",
    shots: [shot("i72", "A private terrace for later"), shot("i42", "Bar stools on the terrace")],
    video: reel("v05"),
  },
  {
    id: "shops",
    at: h(16),
    title: "Window shopping",
    body: "Boutiques line the lanes: summer dresses, straw hats, printed silks and gold. Run your hand along the rail.",
    backdrop: "linear-gradient(180deg, #eef5f7 0%, #d3e7ee 100%)",
    light: true,
    effect: "rail",
    shots: [shot("i45", "Summer dresses"), shot("i46", "Straw hats"), shot("i48", "Gold jewellery"), shot("i47", "Beachwear"), shot("i49", "Printed silks"), shot("i44", "Les 4 Saisons")],
  },
  {
    id: "dusk",
    at: h(19, 30),
    title: "The sky turns the colour of the doors",
    body: "For half an hour after sunset the whole village goes blue, and the string lights come on over the lawn.",
    photo: full("blue-hour", "String lights over the lawn at blue hour"),
    shots: [shot("i56", "Blue doors at dusk"), shot("i43", "White arcades and blue balconies")],
  },
  {
    id: "dinner",
    at: h(21),
    title: "Dinner under the lights",
    body: "Greek mezze at Mila, wood-fired pizza at 3al7atab, Korean barbecue at Han Garam. One by one, the lights come on over the tables.",
    photo: full("greek-salad", "Olive oil poured over a Greek salad"),
    effect: "bulbs",
    shots: [shot("i57", "Mezze and wine at Mila"), shot("i58", "A toast in the garden"), shot("i59", "A bottle presented at Mila")],
  },
  {
    id: "night",
    at: h(23),
    title: "The night is young",
    body: "Live music on the lawn, and Le Petit Bar never closes. Move your cursor to light the garden.",
    photo: full("garden-at-night", "The garden restaurant at night, under bougainvillea and string lights"),
    effect: "lantern",
    shots: [shot("i18", "Le Petit Bar, open 24/7"), shot("i09", "A rattan lamp after dark")],
    video: reel("v12"),
  },
  {
    id: "goodnight",
    at: h(26),
    title: "Goodnight. The eye keeps watch.",
    body: "Tomorrow starts slowly again.",
    backdrop: "radial-gradient(120% 80% at 50% 40%, #1e2a78 0%, #101645 70%)",
    effect: "stars",
    shots: [],
  },
];

export const homeV2 = {
  hero: {
    asleep: "Shh. The village is still asleep.",
    awake: "Every house here has a blue eye keeping watch. Spend a day the way it sees it.",
    cue: "Scroll to look through its eye",
    // what the dive through the pupil lands on: the first scene's photo
    morning: scenes[0].photo!,
  },
  scenes,
  after: {
    title: "Spend a day like this one",
    lede: "Pick your dates. We confirm every request by phone or email.",
    roomsTitle: "Where you'll wake up",
  },
};
