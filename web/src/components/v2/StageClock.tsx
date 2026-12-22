import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";

const ticks = Array.from({ length: 12 }, (_, i) => i);
const fmt = (m: number) => {
  const r = Math.round(m / 5) * 5;
  const hh = Math.floor(r / 60) % 24;
  const mm = r % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
};

/**
 * The day's clock. `minutes` runs forward as you scroll: the hands sweep (the minute hand spins
 * whole turns between hours), the digits roll over, and a ring around the face fills with the day.
 * The pin in the middle is the eye.
 */
export function StageClock({ minutes, day, light }: { minutes: MotionValue<number>; day: MotionValue<number>; light: boolean }) {
  const hour = useTransform(minutes, (m) => m * 0.5);
  const minute = useTransform(minutes, (m) => m * 6);
  const ring = useTransform(day, (d) => 1 - d);
  const [text, setText] = useState(() => fmt(minutes.get()));
  useMotionValueEvent(minutes, "change", (m) => setText(fmt(m)));

  return (
    <div className="pointer-events-none absolute bottom-4 left-4 z-30 flex items-center gap-4 sm:bottom-10 sm:left-10" aria-hidden>
      <div className="relative size-24 rounded-full shadow-[0_20px_50px_-15px_rgba(0,0,0,0.55)] sm:size-36">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
          <circle cx="50" cy="50" r="48" fill="rgba(255,255,255,0.93)" />
          {ticks.map((i) => (
            <line
              key={i}
              x1="50"
              y1={i % 3 === 0 ? 8 : 9.5}
              x2="50"
              y2={i % 3 === 0 ? 16 : 13}
              stroke="#1e2a78"
              strokeWidth={i % 3 === 0 ? 2.4 : 1.2}
              strokeLinecap="round"
              transform={`rotate(${i * 30} 50 50)`}
            />
          ))}
          {/* the day so far, as a ring */}
          <motion.circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#27a9e1"
            strokeWidth="2.2"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1 1"
            style={{ strokeDashoffset: ring }}
            transform="rotate(-90 50 50)"
          />
        </svg>
        <motion.div className="absolute inset-0" style={{ rotate: hour }}>
          <svg viewBox="0 0 100 100" className="size-full">
            <line x1="50" y1="52" x2="50" y2="27" stroke="#101645" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </motion.div>
        <motion.div className="absolute inset-0" style={{ rotate: minute }}>
          <svg viewBox="0 0 100 100" className="size-full">
            <line x1="50" y1="55" x2="50" y2="15" stroke="#2756a8" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </motion.div>
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
          <circle cx="50" cy="50" r="8" fill="#1e2a78" />
          <circle cx="50" cy="50" r="6" fill="#fff" />
          <circle cx="50" cy="50" r="4.2" fill="#27a9e1" />
          <circle cx="50" cy="50" r="1.9" fill="#101645" />
        </svg>
      </div>

      <p className={`flex font-display text-3xl leading-none transition-colors duration-700 sm:text-5xl ${light ? "text-navy" : "text-white"}`}>
        {text.split("").map((c, i) => (
          <span key={i} className="relative inline-block h-[1.05em] overflow-hidden" style={{ width: c === ":" ? "0.32em" : "0.7em" }}>
            <AnimatePresence initial={false}>
              <motion.span
                key={c}
                className="absolute inset-x-0 top-0 text-center"
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                exit={{ y: "-100%" }}
                transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {c}
              </motion.span>
            </AnimatePresence>
          </span>
        ))}
      </p>
    </div>
  );
}
