/** Header band for inner pages: navy, with a row of arches cut into the bottom edge. */
export function PageHero({ title, lede }: { title: string; lede?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy pb-28 pt-40 text-white">
      <div className="mx-auto max-w-6xl px-6">
        <h1 className="t-h1 max-w-3xl">{title}</h1>
        {lede && <p className="t-lede mt-5 max-w-xl text-white/80">{lede}</p>}
      </div>
      <svg className="absolute inset-x-0 bottom-0 h-16 w-full text-limewash" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden>
        <path
          fill="currentColor"
          d={
            "M0 60 " +
            Array.from({ length: 12 }, (_, i) => {
              const x = i * 100;
              return `L${x + 10} 60 L${x + 10} 30 A40 30 0 0 1 ${x + 90} 30 L${x + 90} 60`;
            }).join(" ") +
            " L1200 60 Z"
          }
        />
      </svg>
    </section>
  );
}
