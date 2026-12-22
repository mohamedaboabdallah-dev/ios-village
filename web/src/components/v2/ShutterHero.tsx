import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import Link from "@/components/ui/Link";
import { StoryRail } from "@/components/stories/StoryRail";
import { useMediaQuery } from "@/lib/hooks";
import { homeV2 } from "@/content/homeV2";
import { LivingEye } from "./LivingEye";

type Win = (typeof homeV2.hero.windows)[number];
type State = "closed" | "ajar" | "open";

const ANGLE: Record<State, number> = { closed: 0, ajar: 46, open: 116 };

/** Blue louvred shutters drawn in CSS: slats, a frame, and a hinge-side shadow. */
const louvres: CSSProperties = {
  backgroundColor: "#2756a8",
  backgroundImage: [
    "repeating-linear-gradient(180deg, rgba(255,255,255,0.22) 0 1.5px, rgba(255,255,255,0) 1.5px 7px, rgba(16,22,69,0.35) 7px 9px, rgba(16,22,69,0) 9px 10px)",
    "linear-gradient(90deg, rgba(16,22,69,0.25), rgba(255,255,255,0.08) 50%, rgba(16,22,69,0.25))",
  ].join(","),
  backgroundSize: "100% 10px, 100% 100%",
  backgroundOrigin: "content-box",
  backgroundClip: "content-box",
  padding: "10px 7px",
  backfaceVisibility: "visible",
};

// the window is 10:17, so the arch's radius (half its width) is 29.4% of its height
const archTop = "100% 29.4%";

type Flight = { win: Win; rect: DOMRect };

function ShutterWindow({
  win,
  state,
  index,
  intro,
  onEnter,
  onLeave,
  onGo,
}: {
  win: Win;
  state: State;
  index: number;
  intro: boolean;
  onEnter: () => void;
  onLeave: () => void;
  onGo: (rect: DOMRect) => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const angle = ANGLE[state];
  const click = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !frame.current) return;
    e.preventDefault();
    onGo(frame.current.getBoundingClientRect());
  };
  const panel = (side: "left" | "right"): CSSProperties => ({
    ...louvres,
    transformOrigin: side,
    transform: `rotateY(${side === "left" ? -angle : angle}deg)`,
    transition: "transform 0.95s cubic-bezier(0.2, 0.9, 0.25, 1.08)",
    transitionDelay: intro ? `${0.5 + index * 0.12 + (side === "right" ? 0.05 : 0)}s` : "0s",
    [side === "left" ? "borderTopLeftRadius" : "borderTopRightRadius"]: archTop,
    boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.18), inset 0 0 0 4px #1e2a78",
  });
  const open = state === "open";

  return (
    <Link
      href={win.href}
      onPointerEnter={(e) => e.pointerType === "mouse" && onEnter()}
      onPointerLeave={(e) => e.pointerType === "mouse" && onLeave()}
      onFocus={onEnter}
      onBlur={onLeave}
      onClick={click}
      className={`group relative block outline-none ${open ? "z-10" : ""} ${index > 2 ? "hidden sm:block" : ""}`}
      aria-label={`${win.label}: ${win.alt}`}
    >
      <div className="relative aspect-[10/17] [perspective:900px]">
        {/* the recess and the photo behind the shutters */}
        <div ref={frame} className="arch absolute inset-0 overflow-hidden bg-ink shadow-[inset_0_10px_24px_rgba(16,22,69,0.6)] ring-[5px] ring-white group-focus-visible:ring-iris">
          <img
            src={win.src}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover transition-[transform,filter] duration-[1100ms] ease-out"
            style={{ transform: `scale(${open ? 1.02 : 1.2})`, filter: open ? "none" : "brightness(0.72) saturate(0.85)" }}
          />
        </div>
        {/* the two shutters, hinged on the outside edges */}
        <div className="absolute inset-0 flex [transform-style:preserve-3d]" aria-hidden>
          <div className="h-full w-1/2" style={panel("left")} />
          <div className="h-full w-1/2" style={panel("right")} />
        </div>
      </div>
      {/* sill */}
      <div className="mx-[-8%] h-2.5 rounded-sm bg-white shadow-[0_6px_14px_-6px_rgba(16,22,69,0.45)]" aria-hidden />
      <p
        className="mt-3 text-center font-display text-lg text-navy transition-[opacity,transform] duration-500 sm:text-xl"
        style={{ opacity: open ? 1 : 0.55, transform: `translateY(${open ? 0 : 4}px)` }}
      >
        {win.label}
      </p>
    </Link>
  );
}

/**
 * Through the window: the photo grows from its arch to fill the screen while the wall around it
 * rushes past, then the gallery opens on that same photo.
 */
function FlyIn({ flight, onDone }: { flight: Flight; onDone: () => void }) {
  const { win, rect } = flight;
  const portrait = window.matchMedia("(orientation: portrait)").matches;
  const full = portrait ? win.tall : win.wide;
  const [sharp, setSharp] = useState(false);
  const r = rect.width / 2;
  return createPortal(
    <div className="fixed inset-0 z-[95]" aria-hidden>
      <motion.div className="absolute inset-0 bg-ink" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.9, ease: "easeIn" }} />
      <motion.div
        className="absolute overflow-hidden bg-ink"
        initial={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height, borderTopLeftRadius: r, borderTopRightRadius: r }}
        animate={{ left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, borderTopLeftRadius: 0, borderTopRightRadius: 0 }}
        transition={{ duration: 1.05, ease: [0.76, 0, 0.18, 1] }}
        onAnimationComplete={onDone}
      >
        <img src={win.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <motion.img
          src={full}
          alt=""
          onLoad={() => setSharp(true)}
          className="absolute inset-0 h-full w-full object-cover"
          initial={{ opacity: 0, scale: 1.15 }}
          animate={{ opacity: sharp ? 1 : 0, scale: 1 }}
          transition={{ opacity: { duration: 0.4 }, scale: { duration: 1.4, ease: [0.2, 0.8, 0.2, 1] } }}
        />
      </motion.div>
    </div>,
    document.body,
  );
}

/** Home v2's opening: the living-eye wordmark above a wall of shuttered windows. */
export function ShutterHero() {
  const { windows, lede } = homeV2.hero;
  const touch = useMediaQuery("(hover: none)");
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(true);
  const [hovered, setHovered] = useState<number | null>(null);
  const [cycle, setCycle] = useState(0);
  const [flight, setFlight] = useState<Flight | null>(null);
  const reduced = useReducedMotion();
  const navigate = useNavigate();
  const lenis = useLenis();

  const go = (win: Win, rect: DOMRect) => {
    if (reduced) return navigate(win.href);
    lenis?.stop();
    setFlight({ win, rect });
  };
  const land = () => {
    if (!flight) return;
    lenis?.start();
    const portrait = window.matchMedia("(orientation: portrait)").matches;
    navigate(flight.win.href, { state: { flyFrom: portrait ? flight.win.tall : flight.win.wide } });
  };

  useEffect(() => {
    const a = window.setTimeout(() => setReady(true), 60);
    const b = window.setTimeout(() => setIntro(false), 2400);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, []);

  // without a mouse, the windows take turns opening by themselves
  useEffect(() => {
    if (!touch) return;
    const t = window.setInterval(() => setCycle((c) => c + 1), 2600);
    return () => window.clearInterval(t);
  }, [touch]);

  const wide = useMediaQuery("(min-width: 640px)");
  const visible = wide ? windows.length : 3;
  const active = hovered ?? (touch && !intro ? cycle % visible : null);
  const stateOf = (i: number): State => (!ready ? "closed" : i === active ? "open" : "ajar");

  return (
    <section
      className="relative overflow-hidden px-4 pb-16 pt-28 sm:px-6 sm:pt-32"
      style={{
        background:
          "radial-gradient(120% 70% at 50% 0%, #ffffff 0%, rgba(255,255,255,0) 60%), radial-gradient(90% 60% at 50% 110%, #d3e7ee 0%, rgba(211,231,238,0) 70%), #f3f6f7",
      }}
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center text-center">
        <h1 className="flex items-center font-display leading-none text-navy" style={{ fontSize: "clamp(5.5rem, min(19vw, 19svh), 11rem)" }}>
          <span className="sr-only">IOS Village &amp; Hotel</span>
          <span aria-hidden>I</span>
          <LivingEye photo={active !== null ? windows[active].src : null} className="mx-[0.06em] size-[0.82em] drop-shadow-[0_18px_30px_rgba(16,22,69,0.25)]" />
          <span aria-hidden>S</span>
        </h1>
        <p className="mt-1 font-display text-xl text-stone sm:text-2xl">Village &amp; Hotel, North Coast of Egypt</p>
        <p className="mt-3 max-w-xl text-lg text-ink/80">{lede}</p>
      </div>

      <div className="mx-auto mt-10 grid max-w-4xl grid-cols-3 gap-5 sm:grid-cols-5 sm:gap-7 lg:gap-10">
        {windows.map((w, i) => (
          <ShutterWindow
            key={w.label}
            win={w}
            index={i}
            intro={intro}
            state={stateOf(i)}
            onEnter={() => setHovered(i)}
            onLeave={() => setHovered((h) => (h === i ? null : h))}
            onGo={(rect) => go(w, rect)}
          />
        ))}
      </div>

      <StoryRail className="mx-auto mt-12 flex max-w-full justify-center" />
      {flight && <FlyIn flight={flight} onDone={land} />}
    </section>
  );
}
