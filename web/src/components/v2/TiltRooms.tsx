import { useRef, type PointerEvent } from "react";
import Link from "@/components/ui/Link";
import { formatPrice, rooms, type Room } from "@/content/site";

/** A room in an arch that leans toward the pointer, with a glint that follows it. */
function TiltCard({ room }: { room: Room }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ref.current.style.transform = `rotateY(${(px - 0.5) * 16}deg) rotateX(${(0.5 - py) * 12}deg) translateZ(0)`;
    ref.current.style.setProperty("--gx", `${px * 100}%`);
    ref.current.style.setProperty("--gy", `${py * 100}%`);
  };
  const leave = () => {
    if (ref.current) ref.current.style.transform = "";
  };
  return (
    <li className="w-[78vw] max-w-[300px] shrink-0 snap-center [perspective:900px] sm:w-[300px] lg:w-[260px]">
      <Link href={`/rooms/${room.slug}`} className="group block" onPointerMove={move} onPointerLeave={leave}>
        <div
          ref={ref}
          className="arch relative aspect-[3/4] overflow-hidden bg-seaglass shadow-[0_30px_60px_-30px_rgba(16,22,69,0.55)] transition-transform duration-300 ease-out [--gx:50%] [--gy:30%] [transform-style:preserve-3d] motion-reduce:transition-none"
        >
          <img src={room.image} alt={`${room.name} interior`} loading="lazy" draggable={false} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: "radial-gradient(circle at var(--gx) var(--gy), rgba(255,255,255,0.35), rgba(255,255,255,0) 45%)" }}
            aria-hidden
          />
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-ink/75 to-transparent" aria-hidden />
          <div className="absolute inset-x-5 bottom-5 text-white">
            <h3 className="font-display text-2xl leading-tight">{room.name}</h3>
            <p className="mt-1 text-sm text-white/85">From {formatPrice(room.priceFrom)} a night</p>
          </div>
        </div>
        <p className="mt-4 text-stone">{room.short}</p>
      </Link>
    </li>
  );
}

export function TiltRooms() {
  return (
    <ul className="-mx-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-6 pt-2 [scrollbar-width:none] sm:gap-8 lg:mx-0 lg:justify-center lg:px-0">
      {rooms.map((r) => (
        <TiltCard key={r.slug} room={r} />
      ))}
    </ul>
  );
}
