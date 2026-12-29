/** A screw drawn from the side, in inches: outer, pitch, stem, how long. */
export default function Screw({ d, p, s, l }: { d: number; p: number; s: number; l: number }) {
  const n = Math.round(l / p), r = d / 2, half = (from: number) => { let a = ""; for (let k = 0; k < n; k++) for (let i = 0; i <= 10; i++) { const t = from + (i / 10) * Math.PI; a += `${i ? "L" : "M"}${(r * Math.cos(t)).toFixed(3)} ${(p * (k + t / (Math.PI * 2)) + 0.05 * p).toFixed(3)}`; } return a; };
  const w = Math.min(0.16 * p, 0.2);
  return <svg viewBox={`${-r - 0.12} -0.8 ${d + 0.24} ${l + 1.1}`} preserveAspectRatio="xMidYMin meet" aria-hidden="true"><path d={half(Math.PI)} fill="none" stroke="#8b8a86" strokeWidth={w} /><rect x={-s / 2} y={-0.7} width={s} height={l + 0.85} rx={0.04} fill="#b9b7b1" /><rect x={-s / 2} y={-0.7} width={s * 0.36} height={l + 0.85} fill="#e9e7e1" /><path d={half(0)} fill="none" stroke="#4d4c49" strokeWidth={w * 1.5} /><path d={half(0)} fill="none" stroke="#dedcd6" strokeWidth={w * 0.8} /></svg>;
}
