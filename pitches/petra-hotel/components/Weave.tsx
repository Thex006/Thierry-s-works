/** A woven band pattern drawn thread by thread. Every seed gives a different cloth, none repeats. */
const COLORS = ["#a5162a", "#33191f", "#f0e2cc", "#6f8f7e", "#d4683f", "#c98a2c"];
const W = 36;

type Band = { h: number; a: number; b: number; f: (x: number, y: number, h: number) => boolean };
function bands(seed: number): Band[] {
  let n = seed * 7919 + 13;
  const r = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  const out: Band[] = [];
  const kinds: [number, (p: number) => Band["f"]][] = [
    [6, (p) => (x, y, h) => Math.abs((x % p) - p / 2 + 0.5) <= (y / h) * (p / 2)], // teeth
    [11, (p) => (x, y, h) => Math.abs((x % p) - p / 2 + 0.5) + Math.abs(y - h / 2 + 0.5) < p / 2 - 0.4], // diamonds
    [9, (p) => (x, y, h) => { const d = Math.abs((x % p) - p / 2 + 0.5) + Math.abs(y - h / 2 + 0.5); return d < p / 2 - 0.4 && !(d > 1 && d < 3); }], // ringed diamonds
    [7, (p) => (x, y) => { const z = Math.abs((x % p) - p / 2 + 0.5); return y - z >= 0 && y - z < 3; }], // zigzag
    [9, (p) => (x, y, h) => Math.abs((x % p) - p / 2 + 0.5) <= Math.abs(y - h / 2 + 0.5)], // hourglass
  ];
  let y = 0, last = -1, ground = r() < 0.62 ? 0 : 1 + Math.floor(r() * 3);
  while (y < 90) {
    let k = Math.floor(r() * kinds.length); if (k === last) k = (k + 1) % kinds.length; last = k;
    const p = [9, 12, 6, 18][Math.floor(r() * 4)];
    let b = Math.floor(r() * COLORS.length); if (b === ground) b = (b + 2) % COLORS.length;
    const h = k === 1 || k === 2 ? Math.min(p, 13) : kinds[k][0];
    out.push({ h, a: ground, b, f: kinds[k][1](p) });
    for (let s = 0, m = 1 + Math.floor(r() * 3); s < m; s++) { const c = Math.floor(r() * COLORS.length); out.push({ h: 1 + Math.floor(r() * 2), a: c, b: c, f: () => false }); }
    y += h + 4;
    if (r() < 0.3) ground = [0, 0, 1, 2, 3][Math.floor(r() * 5)];
  }
  return out;
}

export default function Weave({ seed, rows = 80, className = "" }: { seed: number; rows?: number; className?: string }) {
  const d = COLORS.map(() => "");
  let y = 0;
  for (const b of bands(seed)) {
    for (let j = 0; j < b.h && y < rows; j++, y++) {
      let from = 0, cur = b.f(0, j, b.h) ? b.b : b.a;
      for (let x = 1; x <= W; x++) {
        const c = x === W ? -1 : b.f(x, j, b.h) ? b.b : b.a;
        if (c !== cur) { d[cur] += `M${from} ${y}h${x - from}v1.02h${from - x}z`; from = x; cur = c; }
      }
    }
  }
  return (
    <svg viewBox={`0 0 ${W} ${rows}`} preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      {d.map((p, i) => p && <path key={i} d={p} fill={COLORS[i]} />)}
    </svg>
  );
}
