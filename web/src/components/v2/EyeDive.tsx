import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { homeV2 } from "@/content/homeV2";
import { LivingEye } from "./LivingEye";

// the eye sits a little below centre (10% of its size); its pupil is 12% of its width
const CENTRE = "50% calc(50% + min(5.6vmin, 42px))";

/**
 * The opening, laid over the first scene of the day: the eye is asleep, wakes and follows you
 * around. Scrolling (`p` from 0 to 1) dives through its pupil: the pupil is a hole in this layer
 * that grows until the morning underneath fills the screen, and the day begins right there.
 */
export function EyeDive({ p }: { p: MotionValue<number> }) {
  const { asleep: asleepLine, awake: awakeLine, cue } = homeV2.hero;
  const eye = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [asleep, setAsleep] = useState(true);
  const [diving, setDiving] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setAsleep(false), reduced ? 0 : 900);
    return () => window.clearTimeout(t);
  }, [reduced]);

  useMotionValueEvent(p, "change", (v) => {
    setDiving(v > 0.02);
    setDone(v >= 0.999);
  });

  const pupil = useMotionValue(50);
  useEffect(() => {
    const measure = () => eye.current && pupil.set(eye.current.offsetWidth * 0.12);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [pupil, done]);

  const scale = useTransform(p, [0, 1], [1, 18], { ease: (t) => t * t * 0.75 + t * 0.25 });
  // the pupil, cut out of this layer, so the real first scene shows through it
  const hole = useTransform<number, string>([scale, pupil, p], ([s, r, v]) =>
    v <= 0.005 ? "none" : `radial-gradient(circle at ${CENTRE}, transparent ${s * r}px, #000 ${s * r + 1}px)`,
  );
  const textOut = useTransform(p, [0, 0.18], [1, 0]);
  const textY = useTransform(p, [0, 0.18], [0, -30]);

  if (done) return null;

  return (
    <motion.div
      className="absolute inset-0 z-40"
      style={{
        maskImage: hole,
        WebkitMaskImage: hole,
        background: "radial-gradient(80% 60% at 50% 45%, #ffffff 0%, rgba(255,255,255,0) 70%), linear-gradient(180deg, #dbe9f0 0%, #f3f6f7 55%, #e9eef6 100%)",
      }}
    >
      <h1 className="sr-only">IOS Village &amp; Hotel: a day under the eye</h1>

      <motion.div style={{ opacity: textOut, y: textY }} className="absolute inset-x-0 top-[13svh] px-6 text-center sm:top-[15svh]">
        <p className="font-display text-xl text-stone sm:text-2xl">IOS Village &amp; Hotel</p>
        <div className="relative mx-auto mt-3 h-20 max-w-xl sm:h-16">
          {[asleepLine, awakeLine].map((line, i) => (
            <motion.p
              key={line}
              className="absolute inset-0 font-display text-2xl leading-snug text-navy sm:text-3xl"
              initial={false}
              animate={{ opacity: (i === 0) === asleep ? 1 : 0, y: (i === 0) === asleep ? 0 : i === 0 ? -14 : 14 }}
              transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {line}
            </motion.p>
          ))}
        </div>
      </motion.div>

      {/* a soft shadow under the eye, drawn once rather than filtered on every frame of the dive */}
      <motion.div
        className="absolute left-1/2 top-1/2 size-[min(56vmin,420px)] -translate-x-1/2 translate-y-[2%] rounded-full bg-navy/25 blur-2xl"
        style={{ opacity: textOut }}
        aria-hidden
      />
      <motion.div
        ref={eye}
        className="absolute left-1/2 top-1/2 size-[min(56vmin,420px)] -translate-x-1/2 -translate-y-[40%] will-change-transform"
        style={{ scale: reduced ? 1 : scale }}
      >
        <LivingEye asleep={asleep} still={diving} className="size-full" />
      </motion.div>

      <motion.p style={{ opacity: textOut }} className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 text-sm text-stone">
        {cue}
        <span className="block h-10 w-px overflow-hidden bg-navy/15">
          <span className="block h-1/2 w-full animate-[cue_1.8s_ease-in-out_infinite] bg-navy" />
        </span>
      </motion.p>
    </motion.div>
  );
}
