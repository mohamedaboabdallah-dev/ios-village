import Image from "@/components/ui/Image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence } from "motion/react";
import { stories, type StoryGroup } from "@/content/stories";
import { useSeen } from "./seen";
import { StoryViewer } from "./StoryViewer";
import { StoryPeek } from "./StoryPeek";

/** Row of story bubbles. Unwatched stories get the brand-coloured ring. */
export function StoryRail({ groups = stories, className = "" }: { groups?: StoryGroup[]; className?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const seen = useSeen();
  const [peek, setPeek] = useState<{ i: number; rect: DOMRect } | null>(null);
  const wait = useRef(0);

  // a preview after the pointer rests on a bubble for a moment (mouse only; a tap just opens it)
  const enter = (i: number) => (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = e.currentTarget;
    window.clearTimeout(wait.current);
    wait.current = window.setTimeout(() => setPeek({ i, rect: el.getBoundingClientRect() }), 220);
  };
  const leave = () => {
    window.clearTimeout(wait.current);
    setPeek(null);
  };

  useEffect(() => {
    if (!peek) return;
    const close = () => setPeek(null);
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("wheel", close, { passive: true });
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("wheel", close);
    };
  }, [peek]);
  useEffect(() => () => window.clearTimeout(wait.current), []);

  return (
    <>
      <nav aria-label="Stories" className={className}>
        <ul className="flex max-w-full snap-x gap-4 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:gap-5">
          {groups.map((g, i) => {
            const watched = seen.has(g.id);
            return (
              <li key={g.id} className="story-pop shrink-0 snap-start" style={{ animationDelay: `${1.1 + i * 0.08}s` }}>
                <button type="button" onClick={() => (leave(), setOpen(i))} onPointerEnter={enter(i)} onPointerLeave={leave} className="group flex w-[4.5rem] flex-col items-center gap-1.5 sm:w-20" aria-label={`Open ${g.title} story${watched ? " (watched)" : ""}`}>
                  <span
                    className={`grid size-16 place-items-center rounded-full p-[3px] transition-transform duration-300 group-hover:scale-105 group-active:scale-95 sm:size-[4.5rem] ${
                      watched ? "bg-white/45" : "bg-[conic-gradient(from_200deg,#27a9e1,#2756a8,#b8336a,#f1a98c,#27a9e1)]"
                    }`}
                  >
                    <span className="relative block size-full overflow-hidden rounded-full border-[3px] border-navy bg-white">
                      <Image src={g.cover} alt="" fill sizes="72px" className="object-cover" />
                    </span>
                  </span>
                  <span className="max-w-full truncate rounded-full bg-ink/55 px-2 py-0.5 text-xs text-white backdrop-blur-sm">{g.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <AnimatePresence>{peek && open === null && <StoryPeek key={peek.i} group={groups[peek.i]} anchor={peek.rect} />}</AnimatePresence>
      {open !== null && <StoryViewer groups={groups} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}
