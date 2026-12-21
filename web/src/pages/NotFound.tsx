import Link from "@/components/ui/Link";
import { EyeMark } from "@/components/EyeMark";
import { usePageMeta } from "@/lib/meta";

export default function NotFound() {
  usePageMeta("Page not found");
  return (
    <section className="flex min-h-svh flex-col items-center justify-center bg-navy px-6 text-center text-white">
      <EyeMark className="size-20" />
      <h1 className="t-h1 mt-8">This lane doesn&apos;t lead anywhere</h1>
      <p className="t-lede mt-4 max-w-md text-white/80">The page you were looking for has moved or never existed.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-light">
          Back to the village
        </Link>
        <Link href="/booking" className="btn btn-ghost text-white">
          Book a stay
        </Link>
      </div>
    </section>
  );
}
