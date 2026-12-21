import Image from "@/components/ui/Image";
import Link from "@/components/ui/Link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { useLenis } from "lenis/react";
import type { StoryGroup, StoryItem } from "@/content/stories";
import { markSeen } from "./seen";
import { EyeMark } from "../EyeMark";

const DEFAULT_MS = 5000;
const tones = { navy: "bg-navy", iris: "bg-iris", bougainvillea: "bg-bougainvillea" } as const;

export function StoryViewer({ groups, start, onClose }: { groups: StoryGroup[]; start: number; onClose: () => void }) {
  const [g, setG] = useState(start);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const lenis = useLenis();
  const fill = useRef<HTMLSpanElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const elapsed = useRef(0);
  const gesture = useRef<{ x: number; y: number; t: number; held: boolean; timer?: number } | null>(null);

  const group = groups[g];
  const item = group.items[i];

  const next = useCallback(() => {
    if (i < group.items.length - 1) setI(i + 1);
    else if (g < groups.length - 1) {
      setG(g + 1);
      setI(0);
    } else onClose();
  }, [g, i, group.items.length, groups.length, onClose]);

  const prev = useCallback(() => {
    if (i > 0) setI(i - 1);
    else if (g > 0) {
      setG(g - 1);
      setI(0);
    } else elapsed.current = 0;
  }, [g, i]);

  const jumpGroup = useCallback(
    (dir: 1 | -1) => {
      const ng = g + dir;
      if (ng < 0) return;
      if (ng >= groups.length) return onClose();
      setG(ng);
      setI(0);
    },
    [g, groups.length, onClose],
  );

  useEffect(() => markSeen(group.id), [group.id]);

  // lock page scroll, restore focus on close
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    lenis?.stop();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      lenis?.start();
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [lenis]);

  // timer for images and text (videos report their own progress)
  useEffect(() => {
    elapsed.current = 0;
    if (fill.current) fill.current.style.transform = "scaleX(0)";
  }, [g, i]);

  useEffect(() => {
    if (item.type === "video") return;
    const dur = item.duration ?? DEFAULT_MS;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const hidden = document.visibilityState === "hidden";
      if (!paused && !hidden) elapsed.current += now - last;
      last = now;
      const p = Math.min(1, elapsed.current / dur);
      if (fill.current) fill.current.style.transform = `scaleX(${p})`;
      if (p >= 1) next();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [item, paused, next]);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (paused) v.pause();
    else v.play().catch(() => {});
  }, [paused, item]);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, onClose]);

  /* ---- tap / hold / swipe on the media ---- */
  const onDown = (e: React.PointerEvent) => {
    const timer = window.setTimeout(() => {
      if (gesture.current) gesture.current.held = true;
      setPaused(true);
    }, 180);
    gesture.current = { x: e.clientX, y: e.clientY, t: Date.now(), held: false, timer };
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = gesture.current;
    gesture.current = null;
    if (!s) return;
    clearTimeout(s.timer);
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (s.held) setPaused(false);
    if (dy > 90 && Math.abs(dy) > Math.abs(dx)) return onClose();
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) return jumpGroup(dx < 0 ? 1 : -1);
    if (s.held) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (e.clientX - rect.left < rect.width * 0.35) prev();
    else next();
  };
  const onCancel = () => {
    if (gesture.current) clearTimeout(gesture.current.timer);
    gesture.current = null;
    setPaused(false);
  };

  const cta = item.cta;

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${group.title} stories`} className="fixed inset-0 z-[90] flex items-center justify-center bg-ink/92 backdrop-blur-md">
      <div className="flex h-full w-full items-center justify-center gap-6 sm:h-auto sm:w-auto">
      <button type="button" onClick={prev} aria-label="Previous story" className="hidden size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:grid">
        <Chevron dir="left" />
      </button>
      <motion.div
        key={group.id}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
        className="relative h-svh w-full overflow-hidden bg-ink sm:aspect-[9/16] sm:h-[min(88vh,820px)] sm:w-auto sm:rounded-[28px] sm:shadow-2xl"
      >
        {/* media */}
        <Media item={item} videoRef={video} muted={muted} onVideoProgress={(p) => fill.current && (fill.current.style.transform = `scaleX(${p})`)} onVideoEnd={next} />

        {/* tap layer */}
        <div className="absolute inset-0 z-10 touch-none select-none" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={onCancel} onContextMenu={(e) => e.preventDefault()} />

        {/* top: progress + header */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-ink/60 to-transparent px-3 pb-10 pt-3">
          <div className="flex gap-1" aria-hidden>
            {group.items.map((_, k) => (
              <span key={k} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/30">
                <span
                  ref={k === i ? fill : undefined}
                  className="block h-full origin-left bg-white"
                  style={{ transform: `scaleX(${k < i ? 1 : 0})` }}
                />
              </span>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="relative size-9 overflow-hidden rounded-full border-2 border-white/80 bg-white">
              <Image src={group.cover} alt="" fill sizes="36px" className="object-cover" />
            </span>
            <span className="text-sm font-medium text-white">{group.title}</span>
            <span className="text-sm text-white/60">
              {i + 1}/{group.items.length}
            </span>
            <span className="pointer-events-auto ml-auto flex items-center gap-1">
              {item.type === "video" && (
                <IconBtn label={muted ? "Turn sound on" : "Mute"} onClick={() => setMuted((m) => !m)}>
                  {muted ? <path d="M11 5 6 9H3v6h3l5 4V5Zm5 4 5 6m0-6-5 6" /> : <path d="M11 5 6 9H3v6h3l5 4V5Zm4.5 3.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" />}
                </IconBtn>
              )}
              <IconBtn label={paused ? "Play" : "Pause"} onClick={() => setPaused((p) => !p)}>
                {paused ? <path d="M8 5v14l11-7L8 5Z" /> : <path d="M8 5v14M16 5v14" />}
              </IconBtn>
              <IconBtn label="Close stories" onClick={onClose} btnRef={closeBtn}>
                <path d="M6 6l12 12M18 6 6 18" />
              </IconBtn>
            </span>
          </div>
        </div>

        {/* bottom: caption + CTA */}
        {(("caption" in item && item.caption) || cta) && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-ink/75 via-ink/35 to-transparent px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-24">
            {"caption" in item && item.caption && <p className="text-lg leading-snug text-white">{item.caption}</p>}
            {cta &&
              (cta.external ? (
                <a href={cta.href} target="_blank" rel="noreferrer" className="btn btn-light pointer-events-auto mt-4 w-full">
                  {cta.label}
                </a>
              ) : (
                <Link href={cta.href} onClick={onClose} className="btn btn-light pointer-events-auto mt-4 w-full">
                  {cta.label}
                </Link>
              ))}
          </div>
        )}

        {paused && (
          <span className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/50 px-4 py-2 text-sm text-white" aria-live="polite">
            Paused
          </span>
        )}
      </motion.div>
      <button type="button" onClick={next} aria-label="Next story" className="hidden size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:grid">
        <Chevron dir="right" />
      </button>
      </div>
    </div>,
    document.body,
  );
}

function Media({
  item,
  videoRef,
  muted,
  onVideoProgress,
  onVideoEnd,
}: {
  item: StoryItem;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  muted: boolean;
  onVideoProgress: (p: number) => void;
  onVideoEnd: () => void;
}) {
  if (item.type === "image") {
    const contain = item.fit === "contain";
    return (
      <div className={`absolute inset-0 ${contain ? "bg-white" : ""}`}>
        {!contain && <Image src={item.src} alt="" fill sizes="10px" className="scale-110 object-cover opacity-60 blur-2xl" aria-hidden />}
        <Image
          key={item.src}
          src={item.src}
          alt={item.alt}
          fill
          priority
          sizes="(min-width: 640px) 460px, 100vw"
          className={`story-kenburns ${contain ? "object-contain p-10" : "object-contain sm:object-cover"}`}
        />
      </div>
    );
  }
  if (item.type === "video") {
    return (
      <video
        key={item.src}
        ref={videoRef}
        src={item.src}
        poster={item.poster}
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted={muted}
        playsInline
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration) onVideoProgress(v.currentTime / v.duration);
        }}
        onEnded={onVideoEnd}
      />
    );
  }
  return (
    <div className={`absolute inset-0 flex flex-col justify-center px-8 text-white ${tones[item.tone ?? "navy"]}`}>
      <EyeMark className="mb-8 size-14" />
      <p className="font-display text-4xl leading-tight">{item.title}</p>
      {item.body && <p className="mt-5 text-lg text-white/85">{item.body}</p>}
    </div>
  );
}

function IconBtn({ label, onClick, children, btnRef }: { label: string; onClick: () => void; children: React.ReactNode; btnRef?: React.Ref<HTMLButtonElement> }) {
  return (
    <button ref={btnRef} type="button" aria-label={label} onClick={onClick} className="grid size-9 place-items-center rounded-full text-white hover:bg-white/15">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </button>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}
