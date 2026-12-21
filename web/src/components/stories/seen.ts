import { useSyncExternalStore } from "react";

// Which story groups this visitor has already watched (localStorage, per browser).
const KEY = "ios-stories-seen";
const listeners = new Set<() => void>();
let cache: string | null = null;

function read() {
  if (cache === null) {
    try {
      cache = localStorage.getItem(KEY) ?? "";
    } catch {
      cache = "";
    }
  }
  return cache;
}

export function markSeen(id: string) {
  const ids = new Set(read().split(",").filter(Boolean));
  if (ids.has(id)) return;
  ids.add(id);
  cache = [...ids].join(",");
  try {
    localStorage.setItem(KEY, cache);
  } catch {
    // private mode or storage full: the seen state just lasts for this visit
  }
  listeners.forEach((l) => l());
}

export function useSeen(): Set<string> {
  const raw = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "",
  );
  return new Set(raw.split(",").filter(Boolean));
}
