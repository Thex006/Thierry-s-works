/** Rules of thumb in metres. A designer still measures the real room. */
export const RUN = 0.63, WALK = 1;
const r1 = (v: number) => Math.round(v * 10) / 10;
export type Plan = { kind: "island"; w: number; d: number; seats: number } | { kind: "facing"; gap: number; short: string } | { kind: "single"; short: string };

/** What fits in a room of l by w metres with units along the long wall. */
export function plan(l: number, w: number): Plan {
  const d = Math.min(1.2, Math.floor((w - RUN - 2 * WALK + 1e-6) * 10) / 10), len = Math.min(3.2, r1(l - 2 * WALK));
  if (d >= 0.7 && len >= 1.2) return { kind: "island", w: len, d, seats: d >= 0.9 ? Math.min(5, Math.floor(len / 0.6)) : 0 };
  const cm = (v: number) => `${Math.max(5, Math.ceil((v * 100) / 5) * 5)} cm`;
  const need = 0.7 + RUN + 2 * WALK;
  const short = w < need && l < 3.2 ? `${cm(need - w)} deeper and ${cm(3.2 - l)} longer` : w < need ? `${cm(need - w)} deeper` : `${cm(3.2 - l)} longer`;
  const gap = r1(w - 2 * RUN);
  return gap >= WALK ? { kind: "facing", gap, short } : { kind: "single", short };
}
