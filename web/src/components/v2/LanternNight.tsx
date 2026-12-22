import { useEffect, useRef } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { useMediaQuery } from "@/lib/hooks";
import { chapter, homeV2 } from "@/content/homeV2";
import { ChapterTitle } from "./Chapter";
import { FlyPhoto } from "./fly";

/**
 * 23:00. The garden at night, in the dark: the pointer is a lantern that lights it up. Without a
 * mouse, the lantern drifts around the garden on its own. Then the bar that never closes.
 */
export function LanternNight() {
  const { wide, tall, alt, hint, body, bar, lamp, reel } = homeV2.night;
  const ref = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const touch = useMediaQuery("(hover: none)");
  const portrait = useMediaQuery("(orientation: portrait)");
  const reduced = useReducedMotion();
  const reelInView = useInView(video, { amount: 0.4 });
  const src = portrait ? tall : wide;

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (reelInView && !reduced) v.play().catch(() => {});
    else v.pause();
  }, [reelInView, reduced]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const place = (x: number, y: number) => {
      el.style.setProperty("--lx", `${x}px`);
      el.style.setProperty("--ly", `${y}px`);
    };
    const r0 = el.getBoundingClientRect();
    place(r0.width * 0.5, r0.height * 0.58);
    if (reduced) return;

    let frame = 0;
    let visible = false;
    let pending: [number, number] | null = null;
    // with a mouse the lantern simply follows it; on touch screens it wanders by itself
    const wanders = window.matchMedia("(hover: none)").matches;
    const drift = (t: number) => {
      frame = requestAnimationFrame(drift);
      if (pending) {
        place(...pending);
        pending = null;
      }
      if (!visible || !wanders) return;
      const r = el.getBoundingClientRect();
      const s = t / 1000;
      place(r.width * (0.5 + 0.34 * Math.sin(s * 0.42)), r.height * (0.6 + 0.22 * Math.sin(s * 0.67 + 1)));
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(drift);
    });
    io.observe(el);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      pending = [e.clientX - r.left, e.clientY - r.top];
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
    <section data-chapter="night" aria-label={chapter("night").title} className="bg-ink">
      <div ref={ref} className="relative h-[100svh] min-h-[560px] overflow-hidden [--lr:min(34vmax,320px)] [--lx:50%] [--ly:58%] md:cursor-none">
        <img src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover brightness-[0.12] saturate-[0.5]" />
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover saturate-[1.1]"
          style={{ maskImage: reduced ? undefined : mask, WebkitMaskImage: reduced ? undefined : mask }}
        />
        {!reduced && (
          <div
            className="pointer-events-none absolute size-28 -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
            style={{ left: "var(--lx)", top: "var(--ly)", background: "radial-gradient(circle, rgba(255,214,150,0.55), rgba(255,180,90,0) 70%)" }}
            aria-hidden
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-ink to-transparent" aria-hidden />
        <div className="pointer-events-none absolute inset-x-0 top-0 mx-auto max-w-6xl px-6 pt-16 sm:pt-20">
          <ChapterTitle chapter={chapter("night")} />
          {!reduced && <p className="mt-3 text-white/60">{touch ? "A lantern is finding its way around the garden" : hint}</p>}
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-24 sm:grid-cols-3 sm:py-32">
        <div className="sm:col-span-3">
          <p className="max-w-xl text-xl text-white/80">{body}</p>
        </div>
        <FlyPhoto shot={bar} className="aspect-square rounded-3xl ring-1 ring-white/10">
          <span className="absolute left-4 top-4 rounded-full bg-bougainvillea px-3 py-1 text-sm text-white shadow-[0_0_24px_rgba(184,51,106,0.8)]">Open 24/7</span>
        </FlyPhoto>
        <div className="aspect-square overflow-hidden rounded-full ring-1 ring-white/10 sm:-mt-16">
          <video ref={video} src={reel.src} poster={reel.poster} muted loop playsInline preload="none" className="h-full w-full object-cover" aria-label={reel.title} />
        </div>
        <FlyPhoto shot={lamp} radius="9999px 9999px 0 0" className="arch aspect-[3/4] sm:mt-16" />
      </div>
    </section>
  );
}
