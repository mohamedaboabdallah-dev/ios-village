import Link from "@/components/ui/Link";
import { useLocation } from "react-router";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { nav, site } from "@/content/site";
import { EyeMark } from "./EyeMark";

export function Header() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full bg-white/85 py-2 pl-3 pr-2 text-navy shadow-[0_8px_30px_-12px_rgba(16,22,69,0.35)] backdrop-blur-md">
        <Link href="/" className="flex items-center gap-2.5" aria-label={`${site.name} home`}>
          <EyeMark className="size-8" />
          <span className="font-display text-xl leading-none tracking-wide">
            IOS <span className="hidden text-base text-stone sm:inline">Village &amp; Hotel</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            <li>
              <HomePicker pathname={pathname} />
            </li>
            {nav.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`rounded-full px-4 py-2 transition-colors hover:bg-seaglass/70 ${active ? "bg-seaglass" : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/booking" className="btn btn-primary !px-5 !py-2.5">
            Book a stay
          </Link>
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full hover:bg-seaglass md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="mx-auto mt-2 max-w-6xl rounded-3xl bg-white p-3 text-navy shadow-xl md:hidden">
          <ul>
            {[...homes.map((h) => ({ label: h.label, href: h.href })), ...nav].map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOpen(false)} className="block rounded-2xl px-4 py-3 text-lg hover:bg-seaglass">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}

const homes = [
  { label: "Home v1", href: "/", note: "The scroll story", thumb: "/media/v2/bougainvillea-lane-window.jpg" },
  { label: "Home v2", href: "/v2", note: "Open the shutters", thumb: "/media/v2/avenue-suite-window.jpg" },
];

/** "Home" in the main nav: hover (or click) to choose between the two home pages. */
function HomePicker({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const closing = useRef(0);
  const wrap = useRef<HTMLDivElement>(null);
  const current = homes.find((h) => h.href === pathname);

  const show = () => {
    window.clearTimeout(closing.current);
    setOpen(true);
  };
  const hide = () => {
    window.clearTimeout(closing.current);
    closing.current = window.setTimeout(() => setOpen(false), 160);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative" onPointerEnter={(e) => e.pointerType === "mouse" && show()} onPointerLeave={(e) => e.pointerType === "mouse" && hide()}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="home-picker"
        onClick={() => setOpen((o) => !o)}
        className={`flex items-center gap-1.5 rounded-full px-4 py-2 transition-colors hover:bg-seaglass/70 ${current ? "bg-seaglass" : ""}`}
      >
        Home
        <svg viewBox="0 0 12 12" className={`size-3 transition-transform duration-300 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="home-picker"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
            className="absolute left-1/2 top-full mt-3 flex w-max -translate-x-1/2 gap-3 rounded-[28px] bg-white p-3 shadow-[0_24px_60px_-20px_rgba(16,22,69,0.45)]"
            style={{ transformOrigin: "top center" }}
          >
            {homes.map((h, i) => {
              const here = h.href === pathname;
              return (
                <motion.div key={h.href} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.06 }}>
                  <Link
                    href={h.href}
                    onClick={() => setOpen(false)}
                    aria-current={here ? "page" : undefined}
                    className={`group flex w-44 flex-col items-center rounded-[22px] p-3 text-center transition-colors hover:bg-limewash ${here ? "bg-seaglass/60" : ""}`}
                  >
                    <span className="arch relative block aspect-[10/13] w-24 overflow-hidden bg-ink ring-4 ring-white shadow-md [perspective:300px]">
                      <img src={h.thumb} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      {h.href === "/v2" && (
                        <span className="absolute inset-0 flex [transform-style:preserve-3d]" aria-hidden>
                          {(["left", "right"] as const).map((side) => (
                            <span
                              key={side}
                              className={`h-full w-1/2 bg-dome transition-transform duration-700 ease-[cubic-bezier(0.2,0.9,0.25,1.1)] ${
                                side === "left" ? "origin-left rounded-tl-[100%_38%] [transform:rotateY(-30deg)] group-hover:[transform:rotateY(-115deg)]" : "origin-right rounded-tr-[100%_38%] [transform:rotateY(30deg)] group-hover:[transform:rotateY(115deg)]"
                              }`}
                              style={{ backgroundImage: "repeating-linear-gradient(180deg, rgba(255,255,255,0.25) 0 1px, transparent 1px 4px, rgba(16,22,69,0.35) 4px 5px)" }}
                            />
                          ))}
                        </span>
                      )}
                    </span>
                    <span className="mt-3 font-display text-lg leading-tight">{h.label}</span>
                    <span className="text-sm text-stone">{h.note}</span>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
