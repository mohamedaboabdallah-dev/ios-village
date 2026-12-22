import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import type { StoryGroup, StoryItem } from "@/content/stories";

const W = 156;
const H = Math.round((W * 16) / 9);
const STEP = 1800; // ms per slide in the preview

const tones = { navy: "#1e2a78", iris: "#27a9e1", bougainvillea: "#b8336a" } as const;

function Slide({ item }: { item: StoryItem }) {
  if (item.type === "video") {
    return <video src={item.src} poster={item.poster} muted autoPlay playsInline loop className="absolute inset-0 h-full w-full object-cover" />;
  }
  if (item.type === "image") {
    return <img src={item.src} alt="" className="absolute inset-0 h-full w-full object-cover" />;
  }
  return (
    <div className="absolute inset-0 grid place-items-center p-4 text-center text-white" style={{ background: tones[item.tone ?? "navy"] }}>
      <p className="font-display text-lg leading-tight">{item.title}</p>
    </div>
  );
}

/**
 * A small preview of a story, shown while the pointer rests on its bubble: it plays through the
 * slides on its own (videos muted), with the same progress bars as the full viewer.
 */
export function StoryPeek({ group, anchor }: { group: StoryGroup; anchor: DOMRect }) {
  const [i, setI] = useState(0);
  const items = group.items;

  useEffect(() => {
    const t = window.setInterval(() => setI((k) => (k + 1) % items.length), STEP);
    return () => window.clearInterval(t);
  }, [items.length]);

  const left = Math.min(Math.max(anchor.left + anchor.width / 2 - W / 2, 8), window.innerWidth - W - 8);
  const above = anchor.top - H - 14 > 70;
  const top = above ? anchor.top - H - 14 : anchor.bottom + 14;
  const item = items[i];
  const caption = item.type === "text" ? undefined : item.caption;

  return createPortal(
    <motion.div
      className="pointer-events-none fixed z-[80] overflow-hidden rounded-2xl bg-ink shadow-[0_24px_60px_-18px_rgba(16,22,69,0.7)] ring-2 ring-white"
      style={{ left, top, width: W, height: H, transformOrigin: above ? "50% 100%" : "50% 0%" }}
      initial={{ opacity: 0, scale: 0.6, y: above ? 16 : -16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.75, y: above ? 10 : -10, transition: { duration: 0.15 } }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
      aria-hidden
    >
      <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
        <Slide item={item} />
      </motion.div>
      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-ink/60 to-transparent" />
      <div className="absolute inset-x-2 top-2 flex gap-1">
        {items.map((_, k) => (
          <span key={k} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/35">
            <span
              key={k === i ? `on-${i}` : "off"}
              className="block h-full bg-white"
              style={k < i ? { width: "100%" } : k === i ? { animation: `peek-bar ${STEP}ms linear forwards` } : { width: 0 }}
            />
          </span>
        ))}
      </div>
      <p className="absolute left-2.5 top-4 text-xs font-medium text-white">{group.title}</p>
      {caption && (
        <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-2.5 pt-8 text-[11px] leading-snug text-white">{caption}</p>
      )}
    </motion.div>,
    document.body,
  );
}
