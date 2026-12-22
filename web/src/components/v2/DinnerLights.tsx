import { useRef, useState } from "react";
import { useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { chapter, homeV2 } from "@/content/homeV2";
import { ChapterTitle } from "./Chapter";
import { FlyPhoto } from "./fly";

const BULBS = 11;
// the string sags between the posts: points along a gentle double curve
const bulbAt = (i: number) => {
  const t = i / (BULBS - 1);
  return { x: 3 + t * 94, y: 10 + Math.sin(t * Math.PI * 2) ** 2 * 26 };
};

/**
 * 21:00. A string of lights across the top of the section switches on bulb by bulb as you
 * scroll, and each bulb lights up the plate beneath it.
 */
export function DinnerLights() {
  const { body, plates } = homeV2.dinner;
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [lit, setLit] = useState(reduced ? BULBS : 0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.9"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => !reduced && setLit(Math.round(Math.min(v * 1.25, 1) * BULBS)));

  const path = Array.from({ length: BULBS }, (_, i) => bulbAt(i))
    .map((b, i) => `${i ? "L" : "M"}${b.x} ${b.y - 4}`)
    .join(" ");

  return (
    <section ref={ref} data-chapter="dinner" aria-label={chapter("dinner").title} className="relative bg-ink pb-24 sm:pb-32">
      <svg viewBox="0 0 100 44" preserveAspectRatio="none" className="h-28 w-full sm:h-36" aria-hidden>
        <path d={`M0 4 ${path} L100 4`} fill="none" stroke="#5b6386" strokeWidth="0.25" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* bulbs drawn as HTML so they stay round on any screen */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 sm:h-36" aria-hidden>
        {Array.from({ length: BULBS }, (_, i) => {
          const b = bulbAt(i);
          const on = i < lit;
          return (
            <span
              key={i}
              className="absolute size-3.5 -translate-x-1/2 rounded-full transition-[background-color,box-shadow] duration-500 sm:size-4"
              style={{
                left: `${b.x}%`,
                top: `${(b.y / 44) * 100}%`,
                backgroundColor: on ? "#ffd58a" : "#3a3f63",
                boxShadow: on ? "0 0 12px 4px rgba(255,200,110,0.75), 0 0 60px 18px rgba(255,190,90,0.25)" : "none",
              }}
            />
          );
        })}
      </div>

      <div className="mx-auto max-w-6xl px-6">
        <ChapterTitle chapter={chapter("dinner")} body={body} className="mt-8" />
        <ul className="mt-14 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
          {plates.map((s, i) => {
            // plate i lights with the bulb above its column, a little after the one before
            const on = lit > 2 + i * 1.4 || reduced;
            return (
              <li key={s.id} className={i % 3 === 1 ? "md:translate-y-10" : ""}>
                <FlyPhoto
                  shot={s}
                  className="aspect-[4/5] rounded-3xl"
                  imgClassName={`!transition-[transform,filter] !duration-1000 ${on ? "brightness-100 saturate-100" : "brightness-[0.18] saturate-[0.4]"}`}
                >
                  <span className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-4 pt-12 text-sm text-white transition-opacity duration-700 ${on ? "opacity-100" : "opacity-0"}`}>
                    {s.caption}
                  </span>
                </FlyPhoto>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
