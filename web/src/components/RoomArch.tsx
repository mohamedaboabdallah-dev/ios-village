import Image from "@/components/ui/Image";
import Link from "@/components/ui/Link";
import { formatPrice, type Room } from "@/content/site";

/** A room shown through a Cycladic doorway. */
export function RoomArch({ room, priority = false }: { room: Room; priority?: boolean }) {
  return (
    <Link href={`/rooms/${room.slug}`} className="group block">
      <div className="arch relative aspect-[3/4] bg-seaglass ring-1 ring-navy/10">
        <Image
          src={room.image}
          alt={`${room.name} interior`}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 80vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/55 to-transparent" aria-hidden />
        <p className="absolute bottom-4 left-5 text-sm text-white">From {formatPrice(room.priceFrom)} a night</p>
      </div>
      <h3 className="t-h3 mt-5 group-hover:text-dome">{room.name}</h3>
      <p className="mt-2 text-stone">{room.short}</p>
    </Link>
  );
}
