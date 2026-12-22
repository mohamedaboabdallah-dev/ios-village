import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import type { Scene } from "@/content/homeV2";
import { FlyPhoto } from "./fly";
import { LivingEye } from "./LivingEye";
import { Swing } from "./Swing";

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);

/** How far through its own hour scene `k` is: 0 as it lands, 1 as the next one takes over. */
const useSceneProgress = (pos: MotionValue<number>, k: number) => useTransform(pos, (v) => clamp01(v - k));

/** 07:30: a band of morning sun crossing the room. */
function Sun({ prog }: { prog: MotionValue<number> }) {
  const x = useTransform(prog, [0, 1], ["-60%", "90%"]);
  return (
    <motion.div
      className="pointer-events-none absolute -inset-y-20 left-0 w-[70%] will-change-transform"
      style={{ x, background: "linear-gradient(105deg, rgba(255,240,215,0) 20%, rgba(255,240,215,0.3) 48%, rgba(255,248,232,0.4) 52%, rgba(255,240,215,0) 80%)" }}
    />
  );
}

// bougainvillea petals, placed by hand so every visit looks the same
const petals = Array.from({ length: 20 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 10 + ((i * 7) % 9),
  dur: 8 + ((i * 5) % 7),
  delay: -((i * 1.7) % 12),
  drift: ((i % 5) - 2) * 6,
  pink: i % 3 !== 0,
}));

/** 10:00: petals drifting down over the lane. */
function Petals() {
  return (
    <>
      {petals.map((pt, i) => (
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
        />
      ))}
    </>
  );
}

type Ring = { id: number; x: number; y: number };

/** 13:00: sunlight on the water, and rings wherever the pointer goes (or by themselves on touch). */
function Ripples() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [rings, setRings] = useState<Ring[]>([]);
  const next = useRef(0);
  const last = useRef(0);
  const drop = (x: number, y: number) => {
    const id = ++next.current;
    setRings((r) => [...r.slice(-8), { id, x, y }]);
    window.setTimeout(() => setRings((r) => r.filter((k) => k.id !== id)), 1500);
  };
  useEffect(() => {
    if (reduced || window.matchMedia("(hover: hover)").matches) return;
    const t = window.setInterval(() => {
      const el = ref.current;
      if (el) drop(Math.random() * el.offsetWidth, Math.random() * el.offsetHeight);
    }, 1000);
    return () => window.clearInterval(t);
  }, [reduced]);

  return (
    <div
      ref={ref}
      className="absolute inset-0 overflow-hidden"
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const now = performance.now();
        if (now - last.current < 110) return;
        last.current = now;
        const r = e.currentTarget.getBoundingClientRect();
        drop(e.clientX - r.left, e.clientY - r.top);
      }}
    >
      <div
        className="v2-anim pointer-events-none absolute -bottom-[320px] -right-[240px] left-0 top-0 opacity-25 will-change-transform"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60px 26px at 30% 40%, #fff 0%, transparent 70%), radial-gradient(ellipse 90px 30px at 70% 60%, #fff 0%, transparent 70%)",
          backgroundSize: "240px 160px, 240px 320px",
          animation: "dapple 22s linear infinite",
        }}
      />
      <AnimatePresence>
        {rings.map((r) => (
          <motion.span
            key={r.id}
            className="pointer-events-none absolute size-48 rounded-full border-2 border-white/70"
            style={{ left: r.x - 96, top: r.y - 96 }}
            initial={{ scale: 0.1, opacity: 0.8 }}
            animate={{ scale: 1.4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

/** A wooden coat hanger with its hook. */
function Hanger() {
  return (
    <svg viewBox="0 0 120 54" className="mx-auto -mb-1 block h-[40px] w-[90px] sm:h-[54px] sm:w-[120px]" aria-hidden>
      <path d="M60 22 C60 14 66 12 66 7 C66 2 61 0 58 2" fill="none" stroke="#9aa1bd" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M60 22 L8 48 Q4 52 10 52 L110 52 Q116 52 112 48 Z" fill="#b98a5e" stroke="#8a6040" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/** 16:00: the shop photos on a clothes rail, swinging as you brush past. */
function Rail({ scene }: { scene: Scene }) {
  return (
    <div className="absolute inset-x-0 top-[16svh] px-4 sm:left-auto sm:right-[4vw] sm:top-[14svh] sm:w-[58vw] sm:px-0">
      <div className="absolute inset-x-0 top-1 h-2.5 rounded-full bg-gradient-to-b from-[#e3e6ef] via-[#9aa1bd] to-[#6b7194] shadow-[0_6px_12px_-4px_rgba(16,22,69,0.4)]" />
      <ul className="relative flex justify-center gap-2 sm:gap-4">
        {scene.shots.map((s, i) => (
          <motion.li
            key={s.id}
            className={i > 3 ? "hidden sm:block" : ""}
            initial={{ opacity: 0, y: -30, rotate: -12 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ type: "spring", stiffness: 120, damping: 9, delay: 0.1 + i * 0.07 }}
          >
            <Swing pivot="50% 3px" className="w-[21vw] sm:w-[8.6vw] sm:min-w-[110px]">
              <Hanger />
              <FlyPhoto shot={s} radius="8px 8px 18px 18px" className="aspect-[3/4] rounded-b-[18px] rounded-t-[8px] shadow-[0_24px_36px_-22px_rgba(16,22,69,0.7)]">
                <span className="absolute inset-x-1.5 bottom-1.5 rounded-md bg-white/90 px-1.5 py-0.5 text-center text-[10px] text-navy sm:text-xs">{s.caption}</span>
              </FlyPhoto>
            </Swing>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

const BULBS = 11;
const bulbAt = (i: number) => {
  const t = i / (BULBS - 1);
  return { x: 3 + t * 94, y: 14 + Math.sin(t * Math.PI * 2) ** 2 * 40 };
};

/** 21:00: string lights across the top that come on bulb by bulb, brightening the table. */
function Bulbs({ prog }: { prog: MotionValue<number> }) {
  const [lit, setLit] = useState(0);
  useMotionValueEvent(prog, "change", (v) => setLit(Math.round(clamp01(v * 1.6) * BULBS)));
  return (
    <>
      <div className="pointer-events-none absolute inset-0 bg-ink transition-opacity duration-500" style={{ opacity: 0.55 * (1 - lit / BULBS) }} />
      <svg viewBox="0 0 100 70" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 top-0 h-28 w-full sm:h-36">
        <path
          d={`M0 6 ${Array.from({ length: BULBS }, (_, i) => bulbAt(i))
            .map((b) => `L${b.x} ${b.y - 6}`)
            .join(" ")} L100 6`}
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 sm:h-36">
        {Array.from({ length: BULBS }, (_, i) => {
          const b = bulbAt(i);
          const on = i < lit;
          return (
            <span
              key={i}
              className="absolute size-3.5 -translate-x-1/2 rounded-full transition-[background-color,box-shadow] duration-500 sm:size-4"
              style={{
                left: `${b.x}%`,
                top: `${(b.y / 70) * 100}%`,
                backgroundColor: on ? "#ffd58a" : "#3a3f63",
                boxShadow: on ? "0 0 12px 4px rgba(255,200,110,0.75), 0 0 60px 18px rgba(255,190,90,0.25)" : "none",
              }}
            />
          );
        })}
      </div>
    </>
  );
}

/** 23:00: the garden is dark except where the lantern (the pointer) is. */
function Lantern() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const place = (x: number, y: number) => {
      el.style.setProperty("--lx", `${x}px`);
      el.style.setProperty("--ly", `${y}px`);
    };
    place(el.offsetWidth * 0.62, el.offsetHeight * 0.5);
    let frame = 0;
    let pending: [number, number] | null = null;
    const wanders = window.matchMedia("(hover: none)").matches;
    const tick = (t: number) => {
      frame = requestAnimationFrame(tick);
      if (pending) {
        place(...pending);
        pending = null;
      } else if (wanders) {
        const s = t / 1000;
        place(el.offsetWidth * (0.5 + 0.32 * Math.sin(s * 0.42)), el.offsetHeight * (0.5 + 0.22 * Math.sin(s * 0.67 + 1)));
      }
    };
    frame = requestAnimationFrame(tick);
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      pending = [e.clientX - r.left, e.clientY - r.top];
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, [reduced]);
  if (reduced) return null;
  const hole = "radial-gradient(circle min(34vmax,320px) at var(--lx) var(--ly), transparent 0%, rgba(0,0,0,0.25) 35%, #000 100%)";
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 [--lx:60%] [--ly:50%]">
      <div className="absolute inset-0 bg-ink/85" style={{ maskImage: hole, WebkitMaskImage: hole }} />
      <div
        className="absolute size-28 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ left: "var(--lx)", top: "var(--ly)", background: "radial-gradient(circle, rgba(255,214,150,0.4), rgba(255,180,90,0) 70%)" }}
      />
    </div>
  );
}

const stars = Array.from({ length: 46 }, (_, i) => ({ x: (i * 61) % 100, y: (i * 37 + (i % 7) * 11) % 100, s: 1 + (i % 3), d: 2 + (i % 5), delay: -((i * 0.7) % 5) }));

/** 02:00: stars come out and the eye slowly closes. */
function Stars({ prog }: { prog: MotionValue<number> }) {
  const closing = useTransform(prog, [0, 0.7], [0, 1]);
  return (
    <>
      {stars.map((st, i) => (
        <span
          key={i}
          className="v2-anim pointer-events-none absolute rounded-full bg-white"
          style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s, animation: `twinkle ${st.d}s ease-in-out ${st.delay}s infinite` }}
        />
      ))}
      <div className="absolute left-1/2 top-[38%] size-[min(40vmin,280px)] -translate-x-1/2 -translate-y-1/2 sm:left-[66%]">
        <span className="absolute -inset-16 rounded-full bg-[radial-gradient(circle,rgba(39,169,225,0.3),rgba(39,169,225,0)_65%)]" />
        <LivingEye closing={closing} className="relative size-full" />
      </div>
    </>
  );
}

/** The scene's own moment, laid over its photo. */
export function SceneEffect({ scene, k, pos }: { scene: Scene; k: number; pos: MotionValue<number> }) {
  const prog = useSceneProgress(pos, k);
  const e = scene.effect;
  return (
    <motion.div
      className={`absolute inset-0 ${e === "ripples" ? "" : "pointer-events-none"} ${e === "rail" ? "!pointer-events-auto" : ""}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      {e === "sun" && <Sun prog={prog} />}
      {e === "petals" && <Petals />}
      {e === "ripples" && <Ripples />}
      {e === "bulbs" && <Bulbs prog={prog} />}
      {e === "lantern" && <Lantern />}
      {e === "stars" && <Stars prog={prog} />}
      {e === "rail" && <Rail scene={scene} />}
    </motion.div>
  );
}
