import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { BookingSearch } from "@/components/BookingSearch";
import { chapter, homeV2 } from "@/content/homeV2";
import { LivingEye } from "./LivingEye";

// a sky of stars, placed by hand so every visit looks the same
const stars = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 61) % 100,
  y: (i * 37 + (i % 7) * 11) % 100,
  s: 1 + (i % 3),
  d: 2 + (i % 5),
  delay: -((i * 0.7) % 5),
}));

/** 02:00. The day ends where it began: the eye slowly closes as you scroll down to book. */
export function Goodnight() {
  const { line, title, lede } = homeV2.goodnight;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const closing = useTransform(p, [0.15, 0.7], [0, 1]);
  const words = useTransform(p, [0.55, 0.8], [0, 1]);
  const eyeY = useTransform(p, [0.7, 1], ["0svh", "-8svh"]);

  return (
    <div data-chapter="goodnight" className="relative bg-ink">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {stars.map((st, i) => (
          <span
            key={i}
            className="v2-anim absolute rounded-full bg-white"
            style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, animation: `twinkle ${st.d}s ease-in-out ${st.delay}s infinite` }}
          />
        ))}
      </div>

      <section ref={ref} aria-label={chapter("goodnight").title} className="relative h-[200svh]">
        <div className="sticky top-0 flex h-svh flex-col items-center justify-center px-6">
          <motion.div className="relative size-[min(44vmin,300px)]" style={{ y: eyeY }}>
            <span className="absolute -inset-16 rounded-full bg-[radial-gradient(circle,rgba(39,169,225,0.3),rgba(39,169,225,0)_65%)]" aria-hidden />
            <LivingEye closing={closing} className="relative size-full" />
          </motion.div>
          <motion.p className="mt-10 text-center font-display text-3xl text-white sm:text-5xl" style={{ opacity: words }}>
            <span className="mb-3 block text-xl text-iris sm:text-2xl">{chapter("goodnight").time}</span>
            {line}
          </motion.p>
        </div>
      </section>

      <section id="book" className="relative px-4 pb-28 sm:px-6">
        <div className="mx-auto max-w-4xl rounded-[32px] bg-white p-6 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.7)] sm:p-10">
          <h2 className="t-h1 text-navy">{title}</h2>
          <p className="mt-3 max-w-md text-lg text-stone">{lede}</p>
          <div className="mt-8">
            <BookingSearch />
          </div>
        </div>
      </section>
    </div>
  );
}
