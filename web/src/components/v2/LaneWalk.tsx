import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { chapter, homeV2 } from "@/content/homeV2";
import { ChapterTitle } from "./Chapter";
import { FlyPhoto } from "./fly";

// how each photo sits on the walk: shape, height and how high it hangs
const layout = [
  { shape: "arch", h: "h-[64svh]", y: "self-end", radius: "9999px 9999px 0 0" },
  { shape: "rounded-[28px]", h: "h-[42svh]", y: "self-start mt-[12svh]", radius: "28px" },
  { shape: "rounded-[28px]", h: "h-[58svh]", y: "self-end", radius: "28px" },
  { shape: "rounded-full", h: "h-[36svh]", y: "self-center", radius: "9999px" },
  { shape: "arch", h: "h-[56svh]", y: "self-start mt-[8svh]", radius: "9999px 9999px 0 0" },
  { shape: "rounded-[28px]", h: "h-[44svh]", y: "self-end mb-[6svh]", radius: "28px" },
  { shape: "rounded-full", h: "h-[34svh]", y: "self-start mt-[14svh]", radius: "9999px" },
  { shape: "arch", h: "h-[62svh]", y: "self-end", radius: "9999px 9999px 0 0" },
];

// bougainvillea petals, placed by hand so every visit looks the same
const petals = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 10 + ((i * 7) % 9),
  dur: 9 + ((i * 5) % 8),
  delay: -((i * 1.7) % 14),
  drift: ((i % 5) - 2) * 6,
  pink: i % 3 !== 0,
}));

/** 10:00. A walk through the lanes: scrolling down walks you sideways, under falling petals. */
export function LaneWalk() {
  const { body, walk } = homeV2.lanes;
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [span, setSpan] = useState(0);

  useEffect(() => {
    const measure = () => track.current && setSpan(Math.max(track.current.scrollWidth - window.innerWidth, 0));
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(p, [0, 1], [0, -span]);
  const route = useTransform(p, [0, 1], [0.04, 1]);

  return (
    <section ref={ref} data-chapter="lanes" aria-label={chapter("lanes").title} className="relative bg-limewash" style={{ height: `calc(100svh + ${span}px)` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div ref={track} className="relative flex h-full w-max items-stretch will-change-transform gap-[6vw] py-[12svh] pl-6 pr-[12vw] sm:pl-12" style={{ x }}>
          <div className="flex w-[min(86vw,460px)] shrink-0 flex-col justify-center">
            <ChapterTitle chapter={chapter("lanes")} body={body} />
          </div>
          {walk.map((s, i) => {
            const l = layout[i % layout.length];
            return (
              <figure key={s.id} className={`flex shrink-0 flex-col ${l.y}`}>
                <FlyPhoto shot={s} radius={l.radius} className={`${l.shape} ${l.h} ${l.shape === "rounded-full" ? "aspect-square" : "aspect-[3/4]"} shadow-[0_30px_60px_-30px_rgba(16,22,69,0.5)]`} />
                <figcaption className="mt-3 max-w-[16rem] text-sm text-stone">{s.caption}</figcaption>
              </figure>
            );
          })}
          {/* the route you have walked, drawn as you go */}
          <svg className="pointer-events-none absolute inset-x-0 bottom-[5svh] h-16 w-full" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden>
            <motion.path
              d="M0 20 C 60 0, 120 40, 180 20 S 300 0, 360 20 S 480 40, 540 20 S 660 0, 720 20 S 840 40, 900 20 S 980 10, 1000 20"
              fill="none"
              stroke="#2756a8"
              strokeWidth="2"
              strokeDasharray="1 0"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength: reduced ? 1 : route }}
            />
          </svg>
        </motion.div>

        {!reduced &&
          petals.map((pt, i) => (
            <span
              key={i}
              className="v2-anim pointer-events-none absolute top-0 rounded-[60%_0_60%_0]"
              style={{
                left: `${pt.left}%`,
                width: pt.size,
                height: pt.size * 0.8,
                background: pt.pink ? "#d6338a" : "#f6d1e2",
                opacity: 0,
                animation: `petal-fall ${pt.dur}s linear ${pt.delay}s infinite`,
                ["--drift" as string]: `${pt.drift}vw`,
              }}
              aria-hidden
            />
          ))}
      </div>
    </section>
  );
}
