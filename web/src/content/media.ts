import { photos, reels, type MediaCategory, type Photo, type Reel } from "./media.generated";

export { photos, reels };
export type { MediaCategory, Photo, Reel };

const byId = new Map<string, Photo | Reel>([...photos, ...reels].map((m) => [m.id, m]));

export function photo(id: string): Photo {
  const p = byId.get(id);
  if (!p || !("alt" in p)) throw new Error(`Unknown photo ${id}`);
  return p;
}

export function reel(id: string): Reel {
  const r = byId.get(id);
  if (!r || !("title" in r)) throw new Error(`Unknown reel ${id}`);
  return r;
}

/** Gallery sections, in the order a guest experiences the place. */
export const galleryCategories: { key: MediaCategory; label: string }[] = [
  { key: "village", label: "The village" },
  { key: "lobby", label: "Lobby" },
  { key: "rooms", label: "Rooms & apartments" },
  { key: "pool", label: "Pool" },
  { key: "gardens", label: "Gardens" },
  { key: "dining", label: "Food & drink" },
  { key: "shops", label: "Shops" },
  { key: "nights", label: "Nights" },
  { key: "events", label: "Events" },
  { key: "find-us", label: "Getting here" },
];
