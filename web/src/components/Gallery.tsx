import Image from "@/components/ui/Image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLenis } from "lenis/react";
import { AnimatePresence, motion } from "motion/react";
import type { MediaCategory, Photo, Reel } from "@/content/media";

type Item = ({ kind: "photo" } & Photo) | ({ kind: "reel" } & Reel);

export function Gallery({
  photos,
  reels,
  categories,
  section,
  focus,
}: {
  photos: Photo[];
  reels: Reel[];
  categories: { key: MediaCategory; label: string }[];
  /** open on this section instead of everything */
  section?: MediaCategory;
  /** centre and highlight this photo; `from` is the full-screen image to shrink into it */
  focus?: { id: string; from?: string };
}) {
  const [filter, setFilter] = useState<MediaCategory | "all">(section ?? "all");
  const [open, setOpen] = useState<number | null>(null);
  const lenis = useLenis();
  const [glow, setGlow] = useState<string | null>(focus?.id ?? null);
  const [landing, setLanding] = useState<"full" | DOMRect | "done">(focus?.from ? "full" : "done");

  // bring the focused photo to the middle of the screen, then let the flown-in photo settle onto it
  useEffect(() => {
    if (!focus) return;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>(`[data-id="${focus.id}"]`);
        if (!el) return setLanding("done");
        const r = el.getBoundingClientRect();
        const y = window.scrollY + r.top - (window.innerHeight - r.height) / 2;
        if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo(0, y);
        if (focus.from) requestAnimationFrame(() => setLanding(el.getBoundingClientRect()));
      });
    });
    const t = window.setTimeout(() => setGlow(null), 4200);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
    // once, on arrival
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // clean photos first; posts with text overlays after, so the grid reads as photography
  const all = useMemo<Item[]>(() => {
    const list: Item[] = [];
    for (const c of categories) {
      const rs = reels.filter((r) => r.category === c.key).map((r) => ({ kind: "reel" as const, ...r }));
      const ps = photos.filter((p) => p.category === c.key).sort((a, b) => Number(a.hasText) - Number(b.hasText)).map((p) => ({ kind: "photo" as const, ...p }));
      // interleave a reel every few photos
      const merged: Item[] = [];
      let r = 0;
      ps.forEach((p, i) => {
        if (i % 4 === 1 && r < rs.length) merged.push(rs[r++]);
        merged.push(p);
      });
      merged.push(...rs.slice(r));
      list.push(...merged);
    }
    return list;
  }, [photos, reels, categories]);

  const items = filter === "all" ? all : all.filter((m) => m.category === filter);
  const counts = useMemo(() => Object.fromEntries(categories.map((c) => [c.key, all.filter((m) => m.category === c.key).length])), [all, categories]);

  return (
    <>
      <div role="group" aria-label="Filter the gallery" className="sticky top-20 z-30 -mx-6 mb-10 flex gap-2 overflow-x-auto bg-limewash/90 px-6 py-3 backdrop-blur [scrollbar-width:none]">
        <Chip active={filter === "all"} onClick={() => setFilter("all")}>
          Everything <span className="opacity-60">{all.length}</span>
        </Chip>
        {categories
          .filter((c) => counts[c.key])
          .map((c) => (
            <Chip key={c.key} active={filter === c.key} onClick={() => setFilter(c.key)}>
              {c.label} <span className="opacity-60">{counts[c.key]}</span>
            </Chip>
          ))}
      </div>

      <ul className="columns-2 gap-3 sm:columns-3 sm:gap-4 lg:columns-4">
        {items.map((m, i) => (
          <li key={m.id} data-id={m.id} className={`mb-3 break-inside-avoid rounded-2xl sm:mb-4 ${glow === m.id ? "gallery-glow" : ""}`}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              className="group relative block w-full overflow-hidden rounded-2xl bg-seaglass"
              aria-label={m.kind === "reel" ? `Play video: ${m.title}` : `Open photo: ${m.alt}`}
            >
              <Image
                src={m.kind === "reel" ? m.poster : m.src}
                alt=""
                width={m.w}
                height={m.h}
                loading={i < 4 ? "eager" : "lazy"}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.04]"
              />
              {m.kind === "reel" && (
                <span className="absolute inset-x-0 bottom-0 flex items-center gap-2 bg-gradient-to-t from-ink/80 to-transparent p-3 pt-10 text-left text-sm text-white">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/90 text-navy">
                    <svg viewBox="0 0 24 24" className="ml-0.5 size-4" fill="currentColor" aria-hidden>
                      <path d="M8 5v14l11-7L8 5Z" />
                    </svg>
                  </span>
                  <span className="leading-tight">
                    {m.title}
                    <span className="block text-xs text-white/70">{Math.round(m.duration)}s</span>
                  </span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <AnimatePresence>
        {focus?.from && landing !== "done" && (
          <motion.div
            key="landing"
            className="pointer-events-none fixed z-[95] overflow-hidden bg-ink"
            initial={{ left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, borderRadius: 0 }}
            animate={
              landing === "full"
                ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, borderRadius: 0 }
                : { left: landing.left, top: landing.top, width: landing.width, height: landing.height, borderRadius: 16 }
            }
            exit={{ opacity: 0 }}
            transition={{ duration: landing === "full" ? 0 : 0.95, ease: [0.76, 0, 0.18, 1], opacity: { duration: 0.35 } }}
            onAnimationComplete={() => landing !== "full" && setLanding("done")}
            aria-hidden
          >
            <img src={focus.from} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </motion.div>
        )}
      </AnimatePresence>

      {open !== null && <Lightbox items={items} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors ${active ? "border-navy bg-navy text-white" : "border-navy/20 bg-white text-navy hover:border-navy/50"}`}
    >
      {children}
    </button>
  );
}

function Lightbox({ items, start, onClose }: { items: Item[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const lenis = useLenis();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const m = items[i];
  const go = useCallback((d: number) => setI((k) => (k + d + items.length) % items.length), [items.length]);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    lenis?.stop();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [lenis, onClose, go]);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={m.kind === "reel" ? m.title : m.alt}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/95 p-4 backdrop-blur-md sm:p-10"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        const s = touch.current;
        if (!s) return;
        const dx = e.changedTouches[0].clientX - s.x;
        const dy = e.changedTouches[0].clientY - s.y;
        if (dy > 90 && Math.abs(dy) > Math.abs(dx)) onClose();
        else if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <figure className="relative flex max-h-full max-w-full flex-col items-center">
        {m.kind === "reel" ? (
          <video key={m.src} src={m.src} poster={m.poster} controls autoPlay playsInline className="max-h-[80vh] w-auto rounded-2xl bg-black" />
        ) : (
          <Image key={m.src} src={m.src} alt={m.alt} width={m.w} height={m.h} sizes="90vw" className="max-h-[80vh] w-auto rounded-2xl object-contain" priority />
        )}
        <figcaption className="mt-4 max-w-xl text-center text-white/80">
          {m.kind === "reel" ? m.title : m.alt}
          <span className="ml-3 text-white/50">
            {i + 1} / {items.length}
          </span>
        </figcaption>
      </figure>

      <button ref={closeBtn} type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      <button type="button" onClick={() => go(-1)} aria-label="Previous" className="absolute left-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:grid">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button type="button" onClick={() => go(1)} aria-label="Next" className="absolute right-3 top-1/2 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:grid">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>,
    document.body,
  );
}
