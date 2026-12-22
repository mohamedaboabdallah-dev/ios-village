import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useMediaQuery } from "@/lib/hooks";
import { homeV2 } from "@/content/homeV2";

const SLATS = 9;
const STAGGER = 0.07; // each slat starts this much (of one turn) after the one above

type Shot = (typeof homeV2.louvres)[number];

/** One horizontal strip of the photo pair, turning over like a louvre. */
function Slat({ i, turn, front, back, portrait }: { i: number; turn: MotionValue<number>; front: Shot; back: Shot; portrait: boolean }) {
  const span = 1 - STAGGER * (SLATS - 1);
  const rotateX = useTransform(turn, (t) => {
    const local = Math.min(Math.max((t - i * STAGGER) / span, 0), 1);
    return local * 180;
  });
  const face = (shot: Shot, flipped: boolean) => (
    <div className="absolute inset-0 overflow-hidden [backface-visibility:hidden]" style={flipped ? { transform: "rotateX(180deg)" } : undefined}>
      <img
        src={portrait ? shot.tall : shot.wide}
        alt=""
        draggable={false}
        className="absolute left-0 w-full max-w-none object-cover"
        style={{ height: `${SLATS * 100}%`, top: `${-i * 100}%` }}
      />
    </div>
  );
  return (
    <motion.div className="relative w-full [transform-style:preserve-3d]" style={{ height: `${100 / SLATS}%`, rotateX }}>
      {face(front, false)}
      {face(back, true)}
    </motion.div>
  );
}

/**
 * A sticky full-screen photo cut into louvre slats. Scrolling turns the slats over, one after
 * another, to show the next photo behind them.
 */
export function LouvreReveal() {
  const shots = homeV2.louvres;
  const ref = useRef<HTMLElement>(null);
  const portrait = useMediaQuery("(orientation: portrait)");
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // hold on each photo for a while, turn the slats in between
  const n = shots.length - 1;
  const stops = Array.from({ length: n }, (_, k) => [(k + 0.25) / n, (k + 0.85) / n]).flat();
  const values = Array.from({ length: n }, (_, k) => [k, k + 1]).flat();
  const progress = useTransform(scrollYProgress, stops, values);
  const [pair, setPair] = useState(0);
  const turn = useTransform(progress, (p) => p - Math.min(Math.floor(p), n - 1));
  const [caption, setCaption] = useState(0);
  useMotionValueEvent(progress, "change", (p) => {
    setPair(Math.min(Math.floor(p), n - 1));
    setCaption(Math.round(p));
  });

  if (reduced) {
    return (
      <section aria-label="Evenings at IOS">
        {shots.map((s) => (
          <figure key={s.wide} className="relative h-[80svh]">
            <img src={portrait ? s.tall : s.wide} alt={s.alt} className="absolute inset-0 h-full w-full object-cover" />
            <figcaption className="absolute bottom-10 left-6 font-display text-3xl text-white drop-shadow sm:left-12 sm:text-5xl">{s.caption}</figcaption>
          </figure>
        ))}
      </section>
    );
  }

  return (
    <section ref={ref} aria-label="Evenings at IOS" className="relative bg-ink" style={{ height: `${(shots.length + 0.6) * 100}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden [perspective:1400px]">
        {/* behind the turning slats, the next photo in shadow */}
        <img src={portrait ? shots[pair + 1].tall : shots[pair + 1].wide} alt="" className="absolute inset-0 h-full w-full object-cover brightness-[0.35]" aria-hidden />
        <div className="absolute inset-0 flex flex-col">
          {Array.from({ length: SLATS }, (_, i) => (
            <Slat key={i} i={i} turn={turn} front={shots[pair]} back={shots[pair + 1]} portrait={portrait} />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink/75 to-transparent" aria-hidden />
        <div className="absolute inset-x-0 bottom-0 px-6 pb-14 sm:px-12 sm:pb-20">
          {shots.map((s, k) => (
            <motion.p
              key={s.caption}
              className="absolute bottom-14 max-w-xl font-display text-4xl leading-tight text-white sm:bottom-20 sm:text-6xl"
              initial={false}
              animate={{ opacity: caption === k ? 1 : 0, y: caption === k ? 0 : 24 }}
              transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
              aria-hidden={caption !== k}
            >
              {s.caption}
            </motion.p>
          ))}
          <ol className="absolute bottom-6 right-6 flex gap-2 sm:right-12" aria-hidden>
            {shots.map((s, k) => (
              <li key={s.wide} className={`h-1.5 rounded-full bg-white transition-all duration-500 ${caption === k ? "w-8" : "w-1.5 opacity-50"}`} />
            ))}
          </ol>
        </div>
        <span className="sr-only">{shots.map((s) => s.alt).join(". ")}</span>
      </div>
    </section>
  );
}
