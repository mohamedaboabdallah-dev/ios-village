import { useRef, useState, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { BookingSearch } from "@/components/BookingSearch";
import { EyeMark } from "@/components/EyeMark";
import { useMediaQuery } from "@/lib/hooks";
import { homeV2 } from "@/content/homeV2";

/** Two raised panels per door leaf, in the island style. */
const leaf: CSSProperties = {
  backgroundColor: "#2756a8",
  backgroundImage: [
    "linear-gradient(90deg, rgba(16,22,69,0.18), rgba(255,255,255,0.06) 50%, rgba(16,22,69,0.18))",
    "repeating-linear-gradient(90deg, rgba(16,22,69,0) 0 22px, rgba(16,22,69,0.12) 22px 24px)",
  ].join(","),
  boxShadow: "inset 0 0 0 3px #1e2a78, inset 0 0 0 6px rgba(255,255,255,0.12)",
  backfaceVisibility: "visible",
};

/**
 * The booking search behind an arched blue double door, which swings open when it comes into
 * view (or as soon as someone tabs into the form).
 */
export function BlueDoor() {
  const { wide, tall, title, lede } = homeV2.door;
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { amount: 0.55, once: true });
  const reduced = useReducedMotion();
  const portrait = useMediaQuery("(orientation: portrait)");
  const [focused, setFocused] = useState(false);
  const open = seen || focused || !!reduced;

  const swing = (side: "left" | "right"): CSSProperties => ({
    ...leaf,
    transformOrigin: side,
    transform: open ? `rotateY(${side === "left" ? -100 : 100}deg)` : "none",
    transition: "transform 1.6s cubic-bezier(0.3, 0.9, 0.2, 1)",
    transitionDelay: side === "right" ? "0.12s" : "0s",
    [side === "left" ? "borderTopLeftRadius" : "borderTopRightRadius"]: "100% 18%",
  });

  return (
    <section id="book" className="relative overflow-hidden px-4 py-24 sm:px-6 sm:py-32">
      <img src={portrait ? tall : wide} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-ink/55" aria-hidden />

      <div ref={ref} className="relative mx-auto max-w-3xl [perspective:1600px]" onFocusCapture={() => setFocused(true)}>
        {/* doorway */}
        <div className="rounded-t-[999px] bg-white px-6 pb-10 pt-24 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.6)] ring-8 ring-white/70 sm:px-12 sm:pt-32">
          <EyeMark className="mx-auto size-12" />
          <h2 className="t-h1 mt-5 text-center text-navy">{title}</h2>
          <p className="mx-auto mt-3 max-w-md text-center text-lg text-stone">{lede}</p>
          <div className="mt-8 text-left">
            <BookingSearch />
          </div>
        </div>
        {/* the two leaves */}
        <div className="pointer-events-none absolute inset-0 flex [transform-style:preserve-3d]" aria-hidden>
          <div className="relative h-full w-1/2" style={swing("left")}>
            <span className="absolute right-4 top-1/2 size-3 rounded-full bg-[#c9a24a] shadow" />
          </div>
          <div className="relative h-full w-1/2" style={swing("right")}>
            <span className="absolute left-4 top-1/2 size-3 rounded-full bg-[#c9a24a] shadow" />
            <EyeMark className="absolute -left-6 top-[38%] size-12 drop-shadow-lg" />
          </div>
        </div>
      </div>
    </section>
  );
}
