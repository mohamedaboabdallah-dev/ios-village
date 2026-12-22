import { createContext, useContext, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { useLenis } from "lenis/react";
import Link from "@/components/ui/Link";
import type { Shot } from "@/content/homeV2";

type Flight = { shot: Shot; rect: DOMRect; radius: string };
const Fly = createContext<(f: Flight) => void>(() => {});

/**
 * Lets any photo in the story fly into the gallery: the photo grows from where it sits to fill
 * the screen, then the gallery opens on that photo and shrinks it back into its tile.
 */
export function FlyProvider({ children }: { children: ReactNode }) {
  const [flight, setFlight] = useState<Flight | null>(null);
  const navigate = useNavigate();
  const lenis = useLenis();
  const reduced = useReducedMotion();

  const go = (f: Flight) => {
    if (reduced) return navigate(f.shot.href);
    lenis?.stop();
    setFlight(f);
  };
  const land = () => {
    if (!flight) return;
    lenis?.start();
    navigate(flight.shot.href, { state: { flyFrom: flight.shot.src } });
  };

  return (
    <Fly.Provider value={go}>
      {children}
      {flight &&
        createPortal(
          <div className="fixed inset-0 z-[95]" aria-hidden>
            <motion.div className="absolute inset-0 bg-ink" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, ease: "easeIn" }} />
            <motion.div
              className="absolute overflow-hidden"
              initial={{ left: flight.rect.left, top: flight.rect.top, width: flight.rect.width, height: flight.rect.height, borderRadius: flight.radius }}
              animate={{ left: 0, top: 0, width: window.innerWidth, height: window.innerHeight, borderRadius: "0px" }}
              transition={{ duration: 0.95, ease: [0.76, 0, 0.18, 1] }}
              onAnimationComplete={land}
            >
              <img src={flight.shot.src} alt="" className="absolute inset-0 h-full w-full object-cover" />
            </motion.div>
          </div>,
          document.body,
        )}
    </Fly.Provider>
  );
}

/** A story photo that opens its place in the gallery, flying there. */
export function FlyPhoto({ shot, className = "", imgClassName = "", children, radius = "16px" }: { shot: Shot; className?: string; imgClassName?: string; children?: ReactNode; radius?: string }) {
  const go = useContext(Fly);
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go({ shot, rect: e.currentTarget.getBoundingClientRect(), radius });
  };
  return (
    <Link href={shot.href} onClick={click} className={`group relative block overflow-hidden ${className}`} aria-label={`${shot.caption}: open in the gallery`}>
      <img src={shot.src} alt={shot.alt} loading="lazy" decoding="async" draggable={false} className={`absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${imgClassName}`} />
      {children}
    </Link>
  );
}
