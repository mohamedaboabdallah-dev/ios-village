import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { useMediaQuery } from "@/lib/hooks";
import { homeV2 } from "@/content/homeV2";

/**
 * The garden at night, in the dark: the pointer is a lantern that lights it up. Without a mouse,
 * the lantern drifts around the garden on its own while the section is on screen.
 */
export function LanternNight() {
  const { wide, tall, alt, title, hint } = homeV2.night;
  const ref = useRef<HTMLElement>(null);
  const touch = useMediaQuery("(hover: none)");
  const portrait = useMediaQuery("(orientation: portrait)");
  const reduced = useReducedMotion();
  const src = portrait ? tall : wide;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const place = (x: number, y: number) => {
      el.style.setProperty("--lx", `${x}px`);
      el.style.setProperty("--ly", `${y}px`);
    };
    const r0 = el.getBoundingClientRect();
    place(r0.width * 0.5, r0.height * 0.55);
    if (reduced) return;

    let frame = 0;
    let visible = false;
    let manual = 0;
    const drift = (t: number) => {
      frame = requestAnimationFrame(drift);
      if (!visible || performance.now() - manual < 2500) return;
      const r = el.getBoundingClientRect();
      const s = t / 1000;
      place(r.width * (0.5 + 0.34 * Math.sin(s * 0.42)), r.height * (0.55 + 0.25 * Math.sin(s * 0.67 + 1)));
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    frame = requestAnimationFrame(drift);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      manual = performance.now();
      const r = el.getBoundingClientRect();
      place(e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
    };
  }, [reduced]);

  const mask = "radial-gradient(circle var(--lr) at var(--lx) var(--ly), #000 0%, rgba(0,0,0,0.85) 35%, rgba(0,0,0,0) 100%)";

  return (
    <section
      ref={ref}
      aria-label={title}
      className="relative h-[92svh] min-h-[560px] cursor-none overflow-hidden bg-ink [--lr:min(34vmax,320px)] [--lx:50%] [--ly:55%]"
    >
      <img src={src} alt={alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover brightness-[0.13] saturate-[0.5]" />
      <img
        src={src}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover saturate-[1.1]"
        style={{ maskImage: reduced ? undefined : mask, WebkitMaskImage: reduced ? undefined : mask }}
      />
      {/* the lantern's warm glow */}
      {!reduced && (
        <div
          className="pointer-events-none absolute size-28 -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
          style={{ left: "var(--lx)", top: "var(--ly)", background: "radial-gradient(circle, rgba(255,214,150,0.55), rgba(255,180,90,0) 70%)" }}
          aria-hidden
        />
      )}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-ink to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 top-0 px-6 pt-16 text-center sm:pt-20">
        <h2 className="t-h1 text-white">{title}</h2>
        {!reduced && <p className="mt-3 text-white/70">{touch ? "The lantern is finding its way around the garden" : hint}</p>}
      </div>
    </section>
  );
}
