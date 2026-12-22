import { useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { chapter, homeV2 } from "@/content/homeV2";
import { ChapterTitle } from "./Chapter";
import { FlyPhoto } from "./fly";

type Ring = { id: number; x: number; y: number };

/** 13:00. The pool: sunlight dapples on the water, and the pointer leaves ripples behind it. */
export function PoolRipple() {
  const { body, reel, side } = homeV2.pool;
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.25 });
  const [rings, setRings] = useState<Ring[]>([]);
  const last = useRef(0);
  const next = useRef(0);

  const drop = (x: number, y: number) => {
    const id = ++next.current;
    setRings((r) => [...r.slice(-10), { id, x, y }]);
    window.setTimeout(() => setRings((r) => r.filter((k) => k.id !== id)), 1600);
  };

  const move = (e: PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const now = performance.now();
    if (now - last.current < 110) return;
    last.current = now;
    const r = e.currentTarget.getBoundingClientRect();
    drop(e.clientX - r.left, e.clientY - r.top);
  };

  // play the reel only while it can be seen; without a mouse, the water ripples by itself
  useEffect(() => {
    const v = video.current;
    if (v) {
      if (inView && !reduced) v.play().catch(() => {});
      else v.pause();
    }
    if (!inView || reduced || window.matchMedia("(hover: hover)").matches) return;
    const t = window.setInterval(() => {
      const el = ref.current;
      if (el) drop(Math.random() * el.offsetWidth, Math.random() * el.offsetHeight);
    }, 1100);
    return () => window.clearInterval(t);
  }, [inView, reduced]);

  return (
    <section
      ref={ref}
      data-chapter="pool"
      aria-label={chapter("pool").title}
      onPointerMove={move}
      onPointerDown={(e) => {
        if (reduced) return;
        const r = e.currentTarget.getBoundingClientRect();
        drop(e.clientX - r.left, e.clientY - r.top);
      }}
      className="relative overflow-hidden px-6 py-24 sm:py-32"
      style={{ background: "linear-gradient(170deg, #7fd0ee 0%, #27a9e1 40%, #2756a8 100%)" }}
    >
      {/* sunlight on the water */}
      <div
        className="v2-anim pointer-events-none absolute -bottom-[320px] -right-[240px] left-0 top-0 opacity-25 will-change-transform"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60px 26px at 30% 40%, #fff 0%, transparent 70%), radial-gradient(ellipse 90px 30px at 70% 60%, #fff 0%, transparent 70%)",
          backgroundSize: "240px 160px, 240px 320px",
          animation: "dapple 22s linear infinite",
        }}
        aria-hidden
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
            transition={{ duration: 1.5, ease: "easeOut" }}
            aria-hidden
          />
        ))}
      </AnimatePresence>

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 md:grid-cols-[1fr_auto]">
        <ChapterTitle chapter={chapter("pool")} body={body} dark timeClass="text-white/90" />
        <div className="relative mx-auto w-[min(72vw,320px)]">
          <div className="aspect-[9/16] overflow-hidden rounded-[36px] bg-dome shadow-[0_40px_80px_-30px_rgba(16,22,69,0.8)] ring-[6px] ring-white/80">
            <video ref={video} src={reel.src} poster={reel.poster} muted loop playsInline preload="none" className="h-full w-full object-cover" aria-label={reel.title} />
          </div>
          {/* two more photos, floating like rings in the pool */}
          <div className="v2-anim absolute -left-20 top-10 sm:-left-32" style={{ animation: "bob 5s ease-in-out infinite", ["--tilt" as string]: "-4deg" }}>
            <FlyPhoto shot={side[0]} radius="9999px" className="size-32 rounded-full ring-4 ring-white sm:size-40" />
          </div>
          <div className="v2-anim absolute -right-8 bottom-12 sm:-right-24" style={{ animation: "bob 6s ease-in-out -2s infinite", ["--tilt" as string]: "5deg" }}>
            <FlyPhoto shot={side[1]} radius="9999px" className="size-28 rounded-full ring-4 ring-white sm:size-36" />
          </div>
        </div>
      </div>
    </section>
  );
}
