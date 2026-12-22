import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { chapters, type Chapter } from "@/content/homeV2";

const ease = [0.2, 0.8, 0.2, 1] as const;

/** A chapter's hour, set large, its digits rolling up into place when it scrolls into view. */
export function ChapterTitle({
  chapter,
  body,
  dark = chapter.dark,
  className = "",
  timeClass,
}: {
  chapter: Chapter;
  body?: ReactNode;
  dark?: boolean;
  className?: string;
  /** colour of the hour, where the default would not stand out from the background */
  timeClass?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  return (
    <div ref={ref} className={className}>
      <p className={`flex font-display leading-none ${timeClass ?? (dark ? "text-iris" : "text-dome")}`} style={{ fontSize: "clamp(4.5rem, 12vw, 9.5rem)" }} aria-label={chapter.time}>
        {chapter.time.split("").map((c, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.06em]" aria-hidden>
            <motion.span className="inline-block" initial={{ y: "105%" }} animate={{ y: seen ? "0%" : "105%" }} transition={{ duration: 0.9, delay: i * 0.07, ease }}>
              {c}
            </motion.span>
          </span>
        ))}
      </p>
      <motion.h2
        className={`t-h1 mt-3 ${dark ? "text-white" : "text-navy"}`}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: seen ? 1 : 0, y: seen ? 0 : 18 }}
        transition={{ duration: 0.8, delay: 0.35, ease }}
      >
        {chapter.title}
      </motion.h2>
      {body && (
        <motion.p
          className={`mt-5 max-w-lg text-lg ${dark ? "text-white/75" : "text-ink/75"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: seen ? 1 : 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
        >
          {body}
        </motion.p>
      )}
    </div>
  );
}

/**
 * The day's clock: a small pill at the bottom of the screen with the hour of the chapter in view,
 * and the eye travelling along the day like the sun.
 */
export function DayClock() {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const els = chapters.map((c) => document.querySelector<HTMLElement>(`[data-chapter="${c.id}"]`));
    const inView = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = els.indexOf(e.target as HTMLElement);
          if (e.isIntersecting) inView.add(i);
          else inView.delete(i);
        }
        setActive(inView.size ? Math.max(...inView) : null);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    els.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const c = active === null ? null : chapters[active];
  const at = active === null ? 0 : active / (chapters.length - 1);

  return (
    <AnimatePresence>
      {c && (
        <motion.div
          className={`fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full py-2 pl-2 pr-5 shadow-[0_14px_40px_-16px_rgba(16,22,69,0.6)] backdrop-blur-md transition-colors duration-700 ${
            c.dark ? "bg-ink/80 text-white" : "bg-white/85 text-navy"
          }`}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ duration: 0.4, ease }}
          aria-hidden
        >
          {/* the day as an arc, with the eye as the sun */}
          <svg viewBox="0 0 64 32" className="h-8 w-16 shrink-0 overflow-visible">
            <path d="M4 30 A28 28 0 0 1 60 30" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="2 3" />
            <motion.g animate={{ x: 32 - 28 * Math.cos(Math.PI * at), y: 30 - 28 * Math.sin(Math.PI * at) }} transition={{ type: "spring", stiffness: 90, damping: 16 }}>
              <circle r="6" fill="#1e2a78" stroke="#fff" strokeWidth="1" />
              <circle r="4.4" fill="#fff" />
              <circle r="3.1" fill="#27a9e1" />
              <circle r="1.4" fill="#101645" />
            </motion.g>
          </svg>
          <span className="relative h-7 w-[4.6rem] overflow-hidden font-display text-2xl leading-7">
            <AnimatePresence initial={false}>
              <motion.span key={c.time} className="absolute inset-0" initial={{ y: "100%" }} animate={{ y: "0%" }} exit={{ y: "-100%" }} transition={{ duration: 0.45, ease }}>
                {c.time}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="hidden text-sm opacity-75 sm:inline">{c.title}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
