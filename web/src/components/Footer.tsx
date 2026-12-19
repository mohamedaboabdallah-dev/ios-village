import Link from "next/link";
import { nav, site } from "@/content/site";
import { EyeMark } from "./EyeMark";

export function Footer() {
  return (
    <footer className="bg-ink text-white/80">
      <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3 text-white">
            <EyeMark className="size-12" />
            <p className="font-display text-3xl">IOS Village &amp; Hotel</p>
          </div>
          <p className="mt-5 max-w-sm">
            A boutique hotel inside a hand-built Greek village on Egypt&apos;s North Coast, open since {site.founded}.
          </p>
          <Link href="/booking" className="btn btn-light mt-8">
            Book a stay
          </Link>
        </div>

        <div>
          <h2 className="font-display text-xl text-white">Visit</h2>
          <address className="mt-4 not-italic leading-relaxed">
            {site.contact.addressLines.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
          <p className="mt-4">
            <a className="hover:text-white" href={site.contact.phoneHref}>
              {site.contact.phone}
            </a>
            <br />
            <a className="hover:text-white" href={`mailto:${site.contact.email}`}>
              {site.contact.email}
            </a>
          </p>
        </div>

        <div>
          <h2 className="font-display text-xl text-white">Explore</h2>
          <ul className="mt-4 space-y-2">
            {nav.map((n) => (
              <li key={n.href}>
                <Link className="hover:text-white" href={n.href}>
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link className="hover:text-white" href="/booking">
                Reservations
              </Link>
            </li>
            {site.social.map((s) => (
              <li key={s.href}>
                <a className="hover:text-white" href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-6 py-6 text-sm text-white/50">
          © <Year /> {site.operator}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

async function Year() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}
