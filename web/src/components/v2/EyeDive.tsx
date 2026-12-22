import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useMediaQuery } from "@/lib/hooks";
import { homeV2 } from "@/content/homeV2";
import { LivingEye } from "./LivingEye";

/**
 * The opening: the eye is asleep, wakes, and follows you around. Scrolling dives through its
 * pupil: the pupil grows until the morning on the other side fills the screen.
 */
export function EyeDive() {
  const { asleep: asleepLine, awake: awakeLine, cue, morning } = homeV2.hero;
  const ref = useRef<HTMLElement>(null);
  const eye = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const portrait = useMediaQuery("(orientation: portrait)");
  const [asleep, setAsleep] = useState(true);
  const [diving, setDiving] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setAsleep(false), reduced ? 0 : 900);
    return () => window.clearTimeout(t);
  }, [reduced]);

  // fetch the morning photo now, so it is ready inside the pupil the moment you scroll
  useEffect(() => {
    const img = new Image();
    img.src = portrait ? morning.tall : morning.wide;
  }, [portrait, morning]);

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(p, "change", (v) => setDiving(v > 0.02));

  // the eye sits a little below centre (10% of its size); the pupil is 12% of its width, and
  // the photo is drawn exactly inside the pupil as the eye grows
  const pupil = useMotionValue(50);
  useEffect(() => {
    const measure = () => eye.current && pupil.set(eye.current.offsetWidth * 0.12);
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [pupil]);

  // a short, quick dive: the pupil fills the screen by 70% of the way, then holds for a moment
  const scale = useTransform(p, [0, 0.7], [1, 18], { ease: (t) => t * t * 0.75 + t * 0.25 });
  const eyeGone = useTransform(p, [0.64, 0.7], [1, 0]);
  const clip = useTransform<number, string>([scale, pupil], ([s, r]) => `circle(${s * r + 0.5}px at 50% calc(50% + min(5.6vmin, 42px)))`);
  const photoIn = useTransform(p, [0.01, 0.06], [0, 1]);
  const textOut = useTransform(p, [0, 0.12], [1, 0]);
  const textY = useTransform(p, [0, 0.12], [0, -30]);

  return (
    <section ref={ref} aria-label="A day under the eye" className="relative" style={{ height: reduced ? "100svh" : "170svh" }}>
      <div
        className="sticky top-0 h-svh overflow-hidden"
        style={{ background: "radial-gradient(80% 60% at 50% 45%, #ffffff 0%, rgba(255,255,255,0) 70%), linear-gradient(180deg, #dbe9f0 0%, #f3f6f7 55%, #e9eef6 100%)" }}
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
          style={{ scale: reduced ? 1 : scale, opacity: reduced ? 1 : eyeGone }}
        >
          <LivingEye asleep={asleep} still={diving} className="size-full" />
        </motion.div>

        {/* the morning, seen through the pupil */}
        {!reduced && (
          <motion.div className="pointer-events-none absolute inset-0" style={{ clipPath: clip, opacity: photoIn }} aria-hidden>
            <img src={portrait ? morning.tall : morning.wide} alt="" className="absolute inset-0 h-full w-full object-cover" />
          </motion.div>
        )}

        <motion.p style={{ opacity: textOut }} className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 text-sm text-stone">
          {cue}
          <span className="block h-10 w-px overflow-hidden bg-navy/15">
            <span className="block h-1/2 w-full animate-[cue_1.8s_ease-in-out_infinite] bg-navy" />
          </span>
        </motion.p>
      </div>
    </section>
  );
}
