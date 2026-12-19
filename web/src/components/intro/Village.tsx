// Procedural Cycladic village drawn in SVG. Deterministic (seeded), so server and client match.
// All coordinates live in a 1600 x 900 viewBox; the horizon sits at y = 560.

export const VB = { w: 1600, h: 900, horizon: 560 };

function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Palette = { wall: string; shade: string; dome: string; shutter: string; door: string; ground: string };

export const palettes: Record<"front" | "mid" | "far", Palette> = {
  front: { wall: "#fbfdfe", shade: "#d6e1e8", dome: "#2756a8", shutter: "#2e7fc1", door: "#1e4f9c", ground: "#efe6d6" },
  mid: { wall: "#eef4f7", shade: "#cbd9e2", dome: "#3d6fb8", shutter: "#4c8fc8", door: "#3b6aae", ground: "#e4ddd0" },
  far: { wall: "#dde8ee", shade: "#c3d4df", dome: "#6b93c7", shutter: "#7da9d3", door: "#7097c8", ground: "#c9d8e2" },
};

type HouseSpec = { x: number; w: number; h: number; base: number; dome: boolean; tower: boolean; flowers: boolean; door: boolean; rand: number[] };

function House({ s, p }: { s: HouseSpec; p: Palette }) {
  // read pre-generated randomness so renders are pure (server === client, StrictMode-safe)
  let i = 0;
  const r = () => s.rand[i++ % s.rand.length];
  const top = s.base - s.h;
  const side = s.w * 0.16;
  const winCount = s.w > 150 ? 2 : 1;
  const windows = Array.from({ length: winCount }, (_, i) => {
    const ww = Math.min(26, s.w * 0.16);
    const wh = ww * 1.25;
    const wx = s.x + (s.w / (winCount + 1)) * (i + 1) - ww / 2;
    const wy = top + s.h * (0.22 + r() * 0.12);
    return (
      <g key={i}>
        <rect x={wx} y={wy} width={ww} height={wh} fill={p.shutter} rx={2} />
        <line x1={wx + ww / 2} y1={wy} x2={wx + ww / 2} y2={wy + wh} stroke={p.wall} strokeWidth={1.5} opacity={0.7} />
      </g>
    );
  });
  const doorW = Math.min(46, s.w * 0.26);
  const doorH = Math.min(s.h * 0.42, doorW * 1.9);
  const dx = s.x + s.w * (0.18 + r() * 0.4);
  const domeR = s.w * 0.28;
  const cx = s.x + s.w / 2;

  return (
    <g>
      {/* side face for depth */}
      <rect x={s.x + s.w} y={top + 6} width={side} height={s.h - 6} fill={p.shade} />
      {/* body */}
      <rect x={s.x} y={top} width={s.w} height={s.h + 40} fill={p.wall} />
      {/* parapet */}
      <rect x={s.x - 3} y={top - 5} width={s.w + 6} height={7} fill={p.wall} rx={2} />
      {s.dome && (
        <>
          <rect x={cx - domeR * 0.8} y={top - domeR * 0.35} width={domeR * 1.6} height={domeR * 0.4} fill={p.wall} />
          <path d={`M ${cx - domeR} ${top - domeR * 0.3} A ${domeR} ${domeR} 0 0 1 ${cx + domeR} ${top - domeR * 0.3} Z`} fill={p.dome} />
        </>
      )}
      {s.tower && !s.dome && (
        <g>
          <rect x={cx - 16} y={top - 70} width={32} height={70} fill={p.wall} />
          <path d={`M ${cx - 9} ${top - 30} v -22 a 9 9 0 0 1 18 0 v 22 Z`} fill={p.shutter} opacity={0.85} />
          <path d={`M ${cx - 18} ${top - 70} A 18 18 0 0 1 ${cx + 18} ${top - 70} Z`} fill={p.dome} />
        </g>
      )}
      {windows}
      {s.door && (
        <path
          d={`M ${dx} ${s.base} v ${-doorH + doorW / 2} a ${doorW / 2} ${doorW / 2} 0 0 1 ${doorW} 0 v ${doorH - doorW / 2} Z`}
          fill={p.door}
        />
      )}
      {s.flowers && (
        <g>
          {Array.from({ length: 14 }, (_, i) => (
            <circle
              key={i}
              cx={s.x + s.w * (0.55 + r() * 0.5)}
              cy={top + s.h * (0.05 + r() * 0.35)}
              r={6 + r() * 11}
              fill={i % 3 === 0 ? "#d9578c" : i % 3 === 1 ? "#b8336a" : "#c94a7c"}
              opacity={0.92}
            />
          ))}
          {Array.from({ length: 5 }, (_, i) => (
            <circle key={"l" + i} cx={s.x + s.w * (0.6 + r() * 0.4)} cy={top + s.h * (0.1 + r() * 0.3)} r={5 + r() * 5} fill="#4f7a4a" opacity={0.8} />
          ))}
        </g>
      )}
    </g>
  );
}

type Row = { from: number; to: number; base: (x: number) => number; minW: number; maxW: number; minH: number; maxH: number; seed: number; domeChance: number; flowerChance?: number };

function buildRow(row: Row): HouseSpec[] {
  const r = rng(row.seed);
  const out: HouseSpec[] = [];
  let x = row.from;
  while (x < row.to) {
    const w = row.minW + r() * (row.maxW - row.minW);
    const h = row.minH + r() * (row.maxH - row.minH);
    out.push({
      x,
      w,
      h,
      base: row.base(x + w / 2) + r() * 14,
      dome: r() < row.domeChance,
      tower: r() < 0.12,
      flowers: r() < (row.flowerChance ?? 0),
      door: r() < 0.8,
      rand: Array.from({ length: 64 }, r),
    });
    x += w * (0.78 + r() * 0.3);
  }
  // draw back-to-front: higher bases (further up the hill) first
  return out.sort((a, b) => a.base - b.base);
}

function Houses({ rows, palette }: { rows: Row[]; palette: Palette; seed?: number }) {
  return (
    <>
      {rows.flatMap((row) => buildRow(row)).map((s, i) => (
        <House key={i} s={s} p={palette} />
      ))}
    </>
  );
}

/* ---------- layers ---------- */

export function FarLayer({ par = "xMidYMax slice" }: { par?: string }) {
  const p = palettes.far;
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio={par} className="absolute inset-0 h-full w-full" aria-hidden>
      <path d="M0 520 Q 140 470 300 505 T 520 560 L 0 560 Z" fill={p.ground} />
      <path d="M1600 515 Q 1450 465 1300 500 T 1060 560 L 1600 560 Z" fill={p.ground} />
      <Houses
        palette={p}
        seed={11}
        rows={[
          { from: 20, to: 420, base: (x) => 540 - Math.max(0, 25 - Math.abs(x - 200) / 10), minW: 18, maxW: 30, minH: 14, maxH: 24, seed: 3, domeChance: 0.15 },
          { from: 1150, to: 1580, base: (x) => 540 - Math.max(0, 25 - Math.abs(x - 1400) / 10), minW: 18, maxW: 30, minH: 14, maxH: 24, seed: 4, domeChance: 0.15 },
        ]}
      />
    </svg>
  );
}

export function SeaLayer({ par = "xMidYMax slice" }: { par?: string }) {
  const wave = (y: number, amp: number) => {
    let d = `M -200 ${y}`;
    for (let x = -200; x <= 2000; x += 100) d += ` q 50 ${-amp} 100 0`;
    return d + ` L 2000 900 L -200 900 Z`;
  };
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio={par} className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5fc0e8" />
          <stop offset="0.35" stopColor="#2a9fd6" />
          <stop offset="1" stopColor="#1b5fa8" />
        </linearGradient>
      </defs>
      <rect x="0" y={VB.horizon} width={VB.w} height={VB.h - VB.horizon} fill="url(#sea)" />
      <g className="swell-slow" opacity="0.25">
        <path d={wave(600, 4)} fill="#ffffff" opacity="0.35" />
      </g>
      <g className="swell" opacity="0.22">
        <path d={wave(660, 7)} fill="#ffffff" opacity="0.4" />
      </g>
      <g className="swell-slow" opacity="0.18">
        <path d={wave(740, 10)} fill="#ffffff" opacity="0.5" />
      </g>
    </svg>
  );
}

export function MidLayer({ par = "xMidYMax slice" }: { par?: string }) {
  const p = palettes.mid;
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio={par} className="absolute inset-0 h-full w-full" aria-hidden>
      <path d="M0 640 C 200 640 420 690 650 900 L 0 900 Z" fill={p.ground} />
      <path d="M1600 630 C 1400 630 1180 690 950 900 L 1600 900 Z" fill={p.ground} />
      <Houses
        palette={p}
        seed={21}
        rows={[
          { from: -20, to: 560, base: (x) => 660 + (x / 560) ** 2 * 200, minW: 60, maxW: 110, minH: 50, maxH: 110, seed: 7, domeChance: 0.22, flowerChance: 0.1 },
          { from: 1030, to: 1620, base: (x) => 650 + ((1600 - x) / 570) ** 2 * 200, minW: 60, maxW: 110, minH: 50, maxH: 110, seed: 8, domeChance: 0.22, flowerChance: 0.1 },
        ]}
      />
    </svg>
  );
}

export function FrontLeft({ par = "xMidYMax slice" }: { par?: string }) {
  const p = palettes.front;
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio={par} className="absolute inset-0 h-full w-full" aria-hidden>
      <path d="M-40 760 C 180 760 360 820 520 900 L -40 900 Z" fill={p.ground} />
      <Houses
        palette={p}
        seed={31}
        rows={[{ from: -60, to: 430, base: (x) => 800 + (x / 430) * 110, minW: 150, maxW: 230, minH: 170, maxH: 300, seed: 12, domeChance: 0.3, flowerChance: 0.35 }]}
      />
    </svg>
  );
}

export function FrontRight({ par = "xMidYMax slice" }: { par?: string }) {
  const p = palettes.front;
  return (
    <svg viewBox={`0 0 ${VB.w} ${VB.h}`} preserveAspectRatio={par} className="absolute inset-0 h-full w-full" aria-hidden>
      <path d="M1640 750 C 1420 750 1240 820 1080 900 L 1640 900 Z" fill={p.ground} />
      <Houses
        palette={p}
        seed={41}
        rows={[{ from: 1150, to: 1660, base: (x) => 790 + ((1600 - x) / 450) * 120, minW: 150, maxW: 230, minH: 170, maxH: 320, seed: 13, domeChance: 0.35, flowerChance: 0.35 }]}
      />
    </svg>
  );
}

export function Sailboat() {
  return (
    <svg viewBox="0 0 60 50" className="h-full w-full" aria-hidden>
      <path d="M30 2 L30 38 L8 38 Z" fill="#fff" />
      <path d="M33 10 L33 38 L50 38 Z" fill="#f3f6f7" />
      <path d="M4 40 L56 40 L48 48 L12 48 Z" fill="#1e2a78" />
    </svg>
  );
}
