import { useRef } from "react";
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useMediaQuery } from "@/lib/hooks";
import { chapter, homeV2 } from "@/content/homeV2";
import { LivingEye } from "./LivingEye";

/**
 * 19:30. The page itself turns blue: the background darkens from whitewash to the colour of the
 * doors, the eye sets like the sun behind an arch, and the arch opens up to the lawn at blue hour.
 */
export function BlueHour() {
  const { line, body, photo, before } = homeV2.dusk;
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const portrait = useMediaQuery("(orientation: portrait)");
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const bg = useTransform(p, [0, 0.45, 1], ["#f3f6f7", "#2756a8", "#101645"]);
  const ink = useTransform(p, [0.1, 0.3], ["#1e2a78", "#ffffff"]);
  const accent = useTransform(p, [0.1, 0.3], ["#2756a8", "#27a9e1"]);

  // the arch grows into the full screen
  const e = useTransform(p, [0.35, 0.85], [0, 1], { clamp: true });
  const side = useTransform(e, (v) => (portrait ? 18 : 34) * (1 - v));
  const top = useTransform(e, (v) => 30 * (1 - v));
  const bottom = useTransform(e, (v) => 8 * (1 - v));
  const round = useTransform(e, (v) => (50 - (portrait ? 18 : 34) * (1 - v)) * (1 - v));
  const clip = useMotionTemplate`inset(${top}svh ${side}vw ${bottom}svh ${side}vw round ${round}vw ${round}vw 0 0)`;
  const lawn = useTransform(p, [0.3, 0.6], [0, 1]);

  // the eye goes down behind the arch like the sun
  const sunY = useTransform(p, [0, 0.45], ["16svh", "52svh"]);
  const sunScale = useTransform(p, [0, 0.45], [1, 0.8]);
  const words = useTransform(p, [0.05, 0.2, 0.62, 0.72], [0, 1, 1, 0]);
  const after = useTransform(p, [0.82, 0.95], [0, 1]);

  if (reduced) {
    return (
      <section data-chapter="dusk" aria-label={chapter("dusk").title} className="relative h-svh bg-navy">
        <img src={portrait ? photo.tall : photo.wide} alt={photo.alt} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-8 pt-32 text-white">
          <p className="font-display text-6xl text-iris">{chapter("dusk").time}</p>
          <h2 className="t-h1 mt-2">{line}</h2>
          <p className="mt-3 max-w-lg text-white/80">{body}</p>
        </div>
      </section>
    );
  }

  return (
    <section ref={ref} data-chapter="dusk" aria-label={chapter("dusk").title} className="relative h-[260svh] bg-ink">
      <motion.div className="sticky top-0 h-svh overflow-hidden" style={{ backgroundColor: bg }}>
        <motion.div className="absolute left-1/2 top-0 size-24 -translate-x-1/2 will-change-transform sm:size-28" style={{ y: sunY, scale: sunScale }} aria-hidden>
          <span className="absolute -inset-8 rounded-full bg-[radial-gradient(circle,rgba(255,214,150,0.55),rgba(255,214,150,0)_70%)]" />
          <LivingEye className="relative size-full" />
        </motion.div>

        <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
          <img src={before.src} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
          <motion.img src={portrait ? photo.tall : photo.wide} alt={photo.alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: lawn }} />
        </motion.div>

        <motion.div className="absolute inset-x-0 top-[13svh] px-6 text-center" style={{ opacity: words }}>
          <motion.p className="font-display text-5xl leading-none sm:text-7xl" style={{ color: accent }}>
            {chapter("dusk").time}
          </motion.p>
          <motion.h2 className="t-h1 mx-auto mt-2 max-w-3xl" style={{ color: ink }}>
            {line}
          </motion.h2>
        </motion.div>

        <motion.div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent px-6 pb-20 pt-32 sm:px-12" style={{ opacity: after }}>
          <p className="max-w-lg text-xl text-white">{body}</p>
        </motion.div>
      </motion.div>
    </section>
  );
}
