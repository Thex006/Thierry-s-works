export const TEL = "tel:+14123440220", NUM = "412-344-0220", TEL2 = "tel:+13017220220", NUM2 = "301-722-0220", BOX = "wsg@williamsstainedglass.com";
export const MAP = "https://www.google.com/maps/search/?api=1&query=Williams+Stained+Glass+1115+Castle+Shannon+Blvd+Pittsburgh+PA+15234", MAP2 = "https://www.google.com/maps/search/?api=1&query=123+Baltimore+Street+Cumberland+MD+21502";
export const mail = (subject: string, body = "") => `mailto:${BOX}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
/** The glass in the drawer. */
export const GLASS: [string, string][] = [["Clear", "#eef3ec"], ["Honey", "#f3a81c"], ["Orange", "#e0641b"], ["Ruby", "#a81224"], ["Rose", "#d9788c"], ["Violet", "#5b2a86"], ["Cobalt", "#123a9e"], ["Sky", "#5fb0dd"], ["Sea", "#1d8f86"], ["Emerald", "#0f6b42"], ["Moss", "#93a83a"], ["Smoke", "#8d8579"]];
type P = [number, number][];
const box = (x: number, y: number, w: number, h: number): P => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** Three drawings, each in a frame of 200 by 300. Every pane: its corners and the glass it starts with. */
export const DRAWINGS: { name: string; panes: { p: P; c: number }[] }[] = [
  { name: "Sunrise", panes: (() => {
    const out: { p: P; c: number }[] = [], cx = 100, cy = 210, r = 40, n = 11, a = (i: number) => Math.PI + (Math.PI * i) / n, sun: P = Array.from({ length: 25 }, (_, i) => [cx + r * Math.cos(Math.PI + (Math.PI * i) / 24), cy + r * Math.sin(Math.PI + (Math.PI * i) / 24)]);
    const edge = (t: number, k: number): [number, number] => { const x = Math.cos(t), y = Math.sin(t), m = Math.min(Math.abs(x) > 1e-6 ? 100 / Math.abs(x) : 1e9, Math.abs(y) > 1e-6 ? 210 / Math.abs(y) : 1e9) * k; return [cx + x * m, cy + y * m]; };
    out.push({ p: sun, c: 1 });
    for (let i = 0; i < n; i++) { const t0 = a(i), t1 = a(i + 1), arc = (rr: number, f: number, t: number): P => Array.from({ length: 5 }, (_, k) => [cx + rr * Math.cos(f + ((t - f) * k) / 4), cy + rr * Math.sin(f + ((t - f) * k) / 4)]), corner = [[0, 0], [200, 0]].filter(([x, y]) => { const q = Math.atan2(y - cy, x - cx) + 2 * Math.PI; return q > t0 && q < t1; }) as P; out.push({ p: [...arc(r, t0, t1), ...arc(72, t1, t0)], c: i % 2 ? 1 : 2 }); out.push({ p: [...arc(72, t0, t1), edge(t1, 1), ...corner, edge(t0, 1)], c: [7, 6, 7, 4, 7, 5, 7, 4, 7, 6, 7][i] }); }
    [210, 232, 254, 277].forEach((y, j) => { const y1 = [232, 254, 277, 300][j], c = [[0, 66, 140, 200], [0, 40, 110, 164, 200], [0, 78, 128, 200], [0, 52, 118, 170, 200]][j]; for (let i = 0; i < c.length - 1; i++) out.push({ p: box(c[i], y, c[i + 1] - c[i], y1 - y), c: [8, 6, 9, 8, 7][(i + j * 2) % 5] }); });
    return out; })() },
  { name: "Prairie", panes: (() => {
    const out: { p: P; c: number }[] = [], xs = [0, 14, 30, 78, 122, 170, 186, 200], ys = [0, 14, 30, 96, 204, 270, 286, 300];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { const e = Math.min(i, 6 - i), f = Math.min(j, 6 - j), mid = i === 3 && j === 3; if (i === 3 && (j === 2 || j === 4)) continue; out.push({ p: box(xs[i], ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j]), c: mid ? 0 : e === 0 && f === 0 ? 3 : e + f === 1 ? 1 : e === 1 && f === 1 ? 9 : e === 0 || f === 0 ? 0 : e === 1 || f === 1 ? (e === 1 && f === 1 ? 9 : 10) : 0 }); }
    for (const [t, b, up] of [[30, 96, 1], [204, 270, 0]]) { const y = up ? b : t, z = up ? t : b; out.push({ p: [[78, y], [122, y], [100, (y + z) / 2]], c: 3 }, { p: [[78, z], [78, y], [100, (y + z) / 2]], c: 0 }, { p: [[122, z], [122, y], [100, (y + z) / 2]], c: 0 }, { p: [[78, z], [122, z], [100, (y + z) / 2]], c: 1 }); }
    return out; })() },
  { name: "Rose", panes: (() => {
    const out: { p: P; c: number }[] = [], cx = 100, cy = 122, ring = (r0: number, r1: number, n: number, off: number, cs: number[]) => { for (let i = 0; i < n; i++) { const a = ((i + off) / n) * 2 * Math.PI, b = ((i + 1 + off) / n) * 2 * Math.PI, k = 8, arc = (r: number, s: number, t: number): P => Array.from({ length: k + 1 }, (_, j) => [cx + r * Math.cos(s + ((t - s) * j) / k), cy + r * Math.sin(s + ((t - s) * j) / k)]); out.push({ p: r0 > 0 ? [...arc(r1, a, b), ...arc(r0, b, a)] : arc(r1, a, b), c: cs[i % cs.length] }); } };
    ring(0, 11, 1, 0, [1]); ring(11, 32, 6, 0, [3, 4]); ring(32, 56, 8, 0.5, [3, 2]); ring(56, 82, 12, 0, [6, 5]);
    const oct = [[0, 0], [100, 0], [200, 0], [200, 122], [200, 244], [100, 244], [0, 244], [0, 122]] as P, on = (i: number): [number, number] => { const [x, y] = oct[i % 8], d = Math.hypot(x - cx, y - cy); return [cx + ((x - cx) / d) * 82, cy + ((y - cy) / d) * 82]; };
    for (let i = 0; i < 8; i++) { const s = oct[i], t = oct[(i + 1) % 8], a = Math.atan2(s[1] - cy, s[0] - cx); let b = Math.atan2(t[1] - cy, t[0] - cx); if (b < a) b += 2 * Math.PI; out.push({ p: [s, t, on(i + 1), ...Array.from({ length: 7 }, (_, k) => [cx + 82 * Math.cos(b + ((a - b) * (k + 1)) / 8), cy + 82 * Math.sin(b + ((a - b) * (k + 1)) / 8)] as [number, number]), on(i)], c: i % 2 ? 0 : 10 }); }
    for (let i = 0; i < 5; i++) out.push({ p: box(i * 40, 244, 40, 28), c: i % 2 ? 9 : 10 }, { p: box(i * 40, 272, 40, 28), c: i % 2 ? 10 : 9 });
    return out; })() },
];
