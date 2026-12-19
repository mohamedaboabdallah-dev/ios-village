import type { Metadata } from "next";
import { Suspense } from "react";
import { site } from "@/content/site";
import { PageHero } from "@/components/PageHero";
import { ContactForm } from "@/components/ContactForm";
import { MapEmbed, directionsHref } from "@/components/MapEmbed";

export const metadata: Metadata = { title: "Contact", description: "Call, email or message IOS Village & Hotel." };

async function FormWithSubject({ searchParams }: { searchParams: PageProps<"/contact">["searchParams"] }) {
  const subject = (await searchParams).subject;
  return <ContactForm defaultSubject={typeof subject === "string" ? subject : ""} />;
}

export default function ContactPage({ searchParams }: PageProps<"/contact">) {
  return (
    <>
      <PageHero title="Get in touch" lede="Questions about rooms, events or shop space — we usually reply within a day. For same-day bookings, call." />
      <div className="mx-auto grid max-w-6xl gap-16 px-6 py-20 md:grid-cols-[1fr_1.2fr]">
        <div className="space-y-8 text-lg">
          <div>
            <h2 className="font-display text-xl text-navy">Call or WhatsApp</h2>
            <a href={site.contact.phoneHref} className="mt-1 block hover:text-dome">
              {site.contact.phone}
            </a>
          </div>
          <div>
            <h2 className="font-display text-xl text-navy">Email</h2>
            <a href={`mailto:${site.contact.email}`} className="mt-1 block hover:text-dome">
              {site.contact.email}
            </a>
          </div>
          <div>
            <h2 className="font-display text-xl text-navy">Address</h2>
            <address className="mt-1 not-italic">
              {site.contact.addressLines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </address>
            <a href={directionsHref} target="_blank" rel="noreferrer" className="mt-3 inline-block underline decoration-iris decoration-2 underline-offset-4">
              Get directions
            </a>
          </div>
          <div className="arch h-72 overflow-hidden">
            <MapEmbed />
          </div>
        </div>
        <div className="rounded-[28px] bg-white p-6 shadow-[0_30px_80px_-40px_rgba(16,22,69,0.45)] sm:p-10">
          <h2 className="t-h3 text-navy">Send a message</h2>
          <div className="mt-6">
            <Suspense fallback={<ContactForm />}>
              <FormWithSubject searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </div>
    </>
  );
}
