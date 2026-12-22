import { site, testimonials } from "@/content/site";
import { MapEmbed, directionsHref } from "@/components/MapEmbed";

/** Guest quotes, shared by both home pages. */
export function KindWords() {
  return (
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
  );
}

/** Address, phone, directions and map, shared by both home pages. */
export function FindUs() {
  return (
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
  );
}
