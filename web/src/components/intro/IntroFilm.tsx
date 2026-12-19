"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion, useMotionValueEvent, useTransform, type MotionValue } from "motion/react";
import { useMounted } from "@/lib/hooks";

export type FilmChapter = { key: string; start: number; end: number; caption: string };
export type Film = {
  landscape: { src: string; poster: string };
  portrait: { src: string; poster: string };
  duration: number;
  chapters: FilmChapter[];
};

/** While the eye opens (scroll 0 -> EYE_END) only the first EYE_SECONDS of film play. */
const EYE_END = 0.3;
const EYE_SECONDS = 2.5;
const LAST = 0.97;

export function filmTime(p: number, D: number) {
  if (p <= EYE_END) return (Math.max(0, p) / EYE_END) * EYE_SECONDS;
  return EYE_SECONDS + Math.min(1, (p - EYE_END) / (LAST - EYE_END)) * (D - EYE_SECONDS);
}
function progressAt(t: number, D: number) {
  if (t <= EYE_SECONDS) return (t / EYE_SECONDS) * EYE_END;
  return EYE_END + ((t - EYE_SECONDS) / (D - EYE_SECONDS)) * (LAST - EYE_END);
}

/** The storytelling film, scrubbed by scroll, with chapter captions laid over it. */
export function IntroFilm({ p, film, portrait }: { p: MotionValue<number>; film: Film; portrait: boolean }) {
  const mounted = useMounted();
  const video = useRef<HTMLVideoElement>(null);
  const target = useRef(0);
  const cut = portrait ? film.portrait : film.landscape;

  useMotionValueEvent(p, "change", (v) => {
    target.current = filmTime(v, film.duration);
  });

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    target.current = filmTime(p.get(), film.duration);
    let raf = 0;
    let current = target.current;
    const tick = () => {
      if (v.readyState >= 1) {
        current += (target.current - current) * 0.18;
        const t = Math.min(current, (v.duration || film.duration) - 0.05);
        if (Math.abs(v.currentTime - t) > 1 / 48) v.currentTime = t;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [cut.src, film.duration, p]);

  const chapters = film.chapters;
  const finale = chapters[chapters.length - 1];

  return (
    <>
      {mounted && (
        <video
          key={cut.src}
          ref={video}
          src={cut.src}
          poster={cut.poster}
          className="absolute inset-0 h-full w-full object-cover"
          muted
          playsInline
          preload="auto"
          aria-hidden
          // iOS only allows seeking after the video has "played" once
          onLoadedMetadata={(e) => e.currentTarget.play().then(() => e.currentTarget.pause()).catch(() => {})}
        />
      )}
      {!mounted && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={film.landscape.poster} alt="" className="absolute inset-0 h-full w-full object-cover" aria-hidden />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/5 to-ink/40" aria-hidden />

      {chapters.slice(0, -1).map((c, i) => (
        <Caption key={c.key} p={p} from={i === 0 ? EYE_END - 0.08 : progressAt(c.start + 0.15, film.duration)} to={progressAt(c.end - 0.25, film.duration)}>
          {i === 0 ? (
            <>
              <h1 className="t-hero">IOS Village &amp; Hotel</h1>
              <p className="t-lede mt-3 text-white/90">{c.caption}</p>
            </>
          ) : (
            <p className="t-h1 font-display mx-auto max-w-3xl">{c.caption}</p>
          )}
        </Caption>
      ))}

      <Caption p={p} from={progressAt(finale.start + 0.1, film.duration)} interactive>
        <p className="t-h1 font-display">{finale.caption}</p>
        <p className="t-lede mx-auto mt-4 max-w-md text-white/85">Kilo 129 on the North Coast road, before Diplo&apos;s entrance.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/booking" className="btn btn-light">
            Check availability
          </Link>
          <Link href="/gallery" className="btn btn-ghost text-white">
            See the gallery
          </Link>
        </div>
      </Caption>
    </>
  );
}

function Caption({ p, from, to, interactive, children }: { p: MotionValue<number>; from: number; to?: number; interactive?: boolean; children: React.ReactNode }) {
  const fade = to === undefined ? 0.012 : Math.min(0.012, (to - from) / 3);
  const at = to === undefined ? [from, from + fade * 2] : [from, from + fade, to - fade, to];
  const opacity = useTransform(p, at, to === undefined ? [0, 1] : [0, 1, 1, 0]);
  const y = useTransform(p, at, to === undefined ? [24, 0] : [24, 0, 0, -16]);
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  return (
    <motion.div
      style={{ opacity, y, visibility }}
      className={`absolute inset-x-0 top-[15%] px-6 text-center text-white drop-shadow-[0_2px_18px_rgba(16,22,69,0.55)] ${interactive ? "" : "pointer-events-none"}`}
    >
      {children}
    </motion.div>
  );
}
