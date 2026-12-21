import { site } from "@/content/site";

export function MapEmbed({ className = "" }: { className?: string }) {
  const q = encodeURIComponent(site.contact.mapQuery);
  return (
    <iframe
      title="Map showing IOS Village between Diplo 3 and Hacienda Bay"
      src={`https://maps.google.com/maps?q=${q}&z=12&output=embed`}
      className={`block h-full w-full border-0 grayscale-[35%] ${className}`}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  );
}

export const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(site.contact.mapQuery)}`;
