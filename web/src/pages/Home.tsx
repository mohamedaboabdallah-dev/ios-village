import Image from "@/components/ui/Image";
import Link from "@/components/ui/Link";
import { intro } from "@/content/intro";
import { dayInTheVillage, instagram, roomAmenities, rooms, site, testimonials, venues, villagePhotos } from "@/content/site";
import { photo, photos, reels } from "@/content/media";
import { ScrollIntro } from "@/components/intro/ScrollIntro";
import { BookingSearch } from "@/components/BookingSearch";
import { RoomArch } from "@/components/RoomArch";
import { EyeMark } from "@/components/EyeMark";
import { MapEmbed, directionsHref } from "@/components/MapEmbed";
import { usePageMeta } from "@/lib/meta";

export default function Home() {
  usePageMeta();
  const eat = venues.filter((v) => v.kind === "eat");
  const shop = venues.filter((v) => v.kind === "shop");

  return (
    <>
      <ScrollIntro story={intro.mode === "story" ? intro.story : undefined} />

      {/* ---------- availability ---------- */}
      <section id="book" className="relative z-10 -mt-px bg-limewash px-4 pt-16 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-[28px] bg-white p-6 shadow-[0_30px_80px_-40px_rgba(16,22,69,0.45)] sm:p-8">
          <h2 className="font-display text-2xl text-navy">Find your dates</h2>
          <div className="mt-5">
            <BookingSearch />
          </div>
        </div>
      </section>

      {/* ---------- story ---------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-28 md:grid-cols-[1.1fr_0.9fr] md:gap-20">
        <div>
          <h2 className="t-h2 text-navy">Built as a village, run like a home</h2>
          <div className="mt-6 max-w-xl space-y-5 text-lg text-ink/85">
            <p>
              In {site.founded} the founders set out to do more than open a hotel. They built an entire Greek-style village from the ground up —
              whitewashed lanes, blue doors, little squares — using eco-friendly materials throughout.
            </p>
            <p>
              The result is one of the finest small hotels in Sidi Abdel Rahman: the charm of a private house with the comfort of a five-star stay,
              run by friends and professionals from around the world.
            </p>
          </div>
          <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-8 gap-y-6 border-t border-navy/15 pt-8">
            <div>
              <dt className="text-sm text-stone">Where</dt>
              <dd className="mt-1">Kilo 129, just before Diplo&apos;s entrance</dd>
            </div>
            <div>
              <dt className="text-sm text-stone">Since</dt>
              <dd className="mt-1">{site.founded}, North Coast, Egypt</dd>
            </div>
          </dl>
        </div>
        <div className="relative mx-auto w-full max-w-sm">
          <div className="arch relative aspect-[3/4] shadow-[0_40px_80px_-40px_rgba(16,22,69,0.6)]">
            <Image src={photo("i52").src} alt={photo("i52").alt} fill sizes="(min-width: 768px) 380px, 90vw" className="object-cover" />
          </div>
          <EyeMark className="absolute -bottom-8 -left-8 size-24 drop-shadow-xl" />
        </div>
      </section>

      {/* ---------- rooms ---------- */}
      <section className="bg-white py-28">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="t-h2 text-navy">Rooms and suites</h2>
              <p className="mt-4 max-w-lg text-lg text-stone">Two suites and two classic rooms, each for up to two adults. Every one has a door that opens onto the village.</p>
            </div>
            <Link href="/rooms" className="btn btn-ghost text-navy">
              Compare all rooms
            </Link>
          </div>
          <div className="-mx-6 mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
            {rooms.map((r, i) => (
              <div key={r.slug} className={`w-[76vw] shrink-0 snap-start sm:w-[44vw] lg:w-auto ${i % 2 ? "lg:mt-16" : ""}`}>
                <RoomArch room={r} />
              </div>
            ))}
          </div>

          <div className="mt-24 grid gap-10 border-t border-navy/10 pt-14 md:grid-cols-[0.8fr_1.2fr]">
            <h3 className="t-h3 text-navy">In every room</h3>
            <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2">
              {roomAmenities.map((a) => (
                <li key={a} className="flex items-baseline gap-3">
                  <span className="size-2 shrink-0 translate-y-[-2px] rounded-full bg-iris ring-[3px] ring-iris/20" aria-hidden />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- the village ---------- */}
      <section className="relative overflow-hidden bg-navy py-28 text-white">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <h2 className="t-h2">Inside the village</h2>
            <p className="mt-5 text-lg text-white/80">
              Step out of your room and you&apos;re in the lanes: Greek and Korean kitchens, a wood-fired oven, bars that stay open late and a row of
              independent boutiques, all inside the village walls.
            </p>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-[1.3fr_1fr]">
            {villagePhotos.map((ph, i) => (
              <figure key={ph.src} className={`relative overflow-hidden ${i === 0 ? "arch aspect-[4/3]" : "aspect-[4/3] rounded-3xl md:mt-24"}`}>
                <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
              </figure>
            ))}
          </div>

          <h3 className="mt-20 font-display text-2xl">Eat and drink</h3>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
            {eat.map((v) => (
              <li key={v.name}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-t-[999px] rounded-b-2xl bg-white/10">
                  <Image src={v.photo} alt={`${v.name}: ${v.note}`} fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover" />
                </div>
                <p className="mt-3 font-display text-xl">{v.name}</p>
                <p className="text-sm text-white/70">{v.note}</p>
              </li>
            ))}
          </ul>

          <h3 className="mt-16 font-display text-2xl">Shops and boutiques</h3>
          <ul className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
            {shop.map((v) => (
              <li key={v.name} className="relative aspect-square overflow-hidden rounded-2xl bg-white" title={`${v.name}: ${v.note}`}>
                <Image src={v.logo ?? v.photo} alt={v.name} fill sizes="160px" className={v.logo ? "object-contain p-3" : "object-cover"} />
              </li>
            ))}
          </ul>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/village" className="btn btn-light">
              Walk the village
            </Link>
            <a href={instagram.href} target="_blank" rel="noreferrer" className="btn btn-ghost text-white">
              Follow {instagram.handle}
            </a>
          </div>
        </div>
      </section>

      {/* ---------- a day in the village (mosaic -> gallery) ---------- */}
      <section className="mx-auto max-w-6xl px-6 pt-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="t-h2 text-navy">A day in the village</h2>
            <p className="mt-4 max-w-lg text-lg text-stone">Breakfast in the garden, an afternoon at the pool, dinner in the lanes and music after dark.</p>
          </div>
          <Link href="/gallery" className="btn btn-ghost text-navy">
            See all {photos.length + reels.length} photos and films
          </Link>
        </div>
        <ul className="mt-12 grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] sm:gap-4 md:grid-cols-4">
          {dayInTheVillage.map((ph, i) => (
            <li key={ph.id} className={["md:col-span-2 md:row-span-2", "", "row-span-2", "", "md:col-span-2", "", ""][i] ?? ""}>
              <Link href="/gallery" className="group relative block h-full overflow-hidden rounded-2xl bg-seaglass">
                <Image src={ph.src} alt={ph.alt} fill sizes="(min-width: 768px) 50vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- guests ---------- */}
      <section className="mx-auto max-w-6xl px-6 py-28">
        <h2 className="t-h2 text-navy">Kind words</h2>
        <div className="mt-12 grid gap-12 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="border-l-2 border-iris pl-6">
              <blockquote className="font-display text-2xl leading-snug text-ink">“{t.quote}”</blockquote>
              <figcaption className="mt-5 text-stone">{t.name}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ---------- location ---------- */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-0 md:grid-cols-2">
          <div className="px-6 py-24 md:pr-16">
            <h2 className="t-h2 text-navy">Find us on the coast</h2>
            <address className="mt-6 text-lg not-italic leading-relaxed">
              {site.contact.addressLines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
            <p className="mt-6 text-lg">
              <a href={site.contact.phoneHref} className="underline decoration-iris decoration-2 underline-offset-4 hover:text-dome">
                {site.contact.phone}
              </a>
              <br />
              <a href={`mailto:${site.contact.email}`} className="underline decoration-iris decoration-2 underline-offset-4 hover:text-dome">
                {site.contact.email}
              </a>
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href={directionsHref} target="_blank" rel="noreferrer" className="btn btn-primary">
                Get directions
              </a>
              <a href={site.contact.whatsappHref} target="_blank" rel="noreferrer" className="btn btn-ghost text-navy">
                Message us on WhatsApp
              </a>
            </div>
          </div>
          <div className="relative min-h-[420px]">
            <MapEmbed className="absolute inset-0" />
          </div>
        </div>
      </section>
    </>
  );
}
