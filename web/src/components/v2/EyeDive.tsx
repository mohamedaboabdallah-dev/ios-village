import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { homeV2 } from "@/content/homeV2";
import { LivingEye } from "./LivingEye";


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
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setAsleep(false), reduced ? 0 : 900);
    return () => window.clearTimeout(t);
  }, [reduced]);

  useMotionValueEvent(p, "change", (v) => {
    setDiving(v > 0.02);
    setDone(v >= 0.999);
  });

  // where the pupil is (the eye's centre) and how big, measured from the layout so the hole
  // always lines up with the eye, whatever the window's shape
  const pupil = useMotionValue(50);
  const cx = useMotionValue(0);
  const cy = useMotionValue(0);
  useEffect(() => {
    const measure = () => {
      const el = eye.current;
      const box = layer.current;
      if (!el || !box) return;
      pupil.set(el.offsetWidth * 0.12);
      // offsetLeft/Top ignore the scale, so this is the resting centre even mid-dive
      let x = el.offsetWidth / 2;
      let y = el.offsetHeight / 2;
      for (let n: HTMLElement | null = el; n && n !== box; n = n.offsetParent as HTMLElement | null) {
        x += n.offsetLeft;
        y += n.offsetTop;
      }
      cx.set(x);
      cy.set(y);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (layer.current) ro.observe(layer.current);
    if (eye.current) ro.observe(eye.current);
    return () => ro.disconnect();
  }, [pupil, cx, cy]);

  const scale = useTransform(p, [0, 1], [1, 18], { ease: (t) => t * t * 0.75 + t * 0.25 });
  // the pupil, cut out of this layer, so the real first scene shows through it
  const hole = useTransform<number, string>([scale, pupil, p, cx, cy], ([s, r, v, x, y]) =>
    v <= 0.005 ? "none" : `radial-gradient(circle at ${x}px ${y}px, transparent ${s * r}px, #000 ${s * r + 1}px)`,
  );
  const textOut = useTransform(p, [0, 0.18], [1, 0]);
  const textY = useTransform(p, [0, 0.18], [0, -30]);

  // stays mounted once the dive is over (just hidden), so scrolling back finds the eye as it was
  return (
    <motion.div
      ref={layer}
      className="absolute inset-0 z-40 flex flex-col items-center pt-[calc(5.5rem+2svh)] sm:pt-[calc(6.5rem+2svh)]"
      aria-hidden={done || undefined}
      style={{
        visibility: done ? "hidden" : "visible",
        maskImage: hole,
        WebkitMaskImage: hole,
        background: "radial-gradient(80% 60% at 50% 45%, #ffffff 0%, rgba(255,255,255,0) 70%), linear-gradient(180deg, #dbe9f0 0%, #f3f6f7 55%, #e9eef6 100%)",
      }}
    >
      <h1 className="sr-only">IOS Village &amp; Hotel: a day under the eye</h1>

      <motion.div style={{ opacity: textOut, y: textY }} className="relative w-full shrink-0 px-6 text-center">
        <p className="font-display text-xl text-stone sm:text-2xl">IOS Village &amp; Hotel</p>
        <div className="mx-auto mt-2 grid max-w-2xl">
          {[asleepLine, awakeLine].map((line, i) => (
            <motion.p
              key={line}
              className="col-start-1 row-start-1 font-display text-2xl leading-snug text-balance text-navy sm:text-3xl"
              initial={false}
              animate={{ opacity: (i === 0) === asleep ? 1 : 0, y: (i === 0) === asleep ? 0 : i === 0 ? -14 : 14 }}
              transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
            >
              {line}
            </motion.p>
          ))}
        </div>
      </motion.div>

      {/* the eye takes whatever room the words and the cue leave, up to 420px */}
      <div className="relative grid min-h-0 w-full flex-1 place-items-center py-[3svh]">
        <div className="relative aspect-square h-full max-h-[min(56vmin,420px)]">
          {/* a soft shadow under the eye, drawn once rather than filtered on every frame of the dive */}
          <motion.div className="absolute inset-0 translate-y-[12%] rounded-full bg-navy/25 blur-2xl" style={{ opacity: textOut }} aria-hidden />
          <motion.div ref={eye} className="absolute inset-0 will-change-transform" style={{ scale: reduced ? 1 : scale }}>
            <LivingEye asleep={asleep} still={diving || done} className="size-full" />
          </motion.div>
        </div>
      </div>

      <motion.p style={{ opacity: textOut }} className="flex shrink-0 flex-col items-center gap-2 pb-8 text-sm text-stone">
        {cue}
        <span className="block h-10 w-px overflow-hidden bg-navy/15">
          <span className="block h-1/2 w-full animate-[cue_1.8s_ease-in-out_infinite] bg-navy" />
        </span>
      </motion.p>
    </motion.div>
  );
}
