/* The cake the visitor puts together. The film and the order form show the same one. Sizes, prices and rules from oddonos.com/cakes.htm. */
export type Flavour = { id: string; name: string; rgb: number[]; bits?: [number, number, number, number]; free?: boolean };
export const FLAVOURS: Flavour[] = [
  { id: "pistachio", name: "Pistachio", rgb: [0.44, 0.40, 0.10], bits: [0.17, 0.14, 0.03, 0.5] },
  { id: "chocolate", name: "Chocolate", rgb: [0.052, 0.017, 0.007] },
  { id: "hazelnut", name: "Hazelnut", rgb: [0.50, 0.28, 0.125], bits: [0.2, 0.09, 0.03, 0.4] },
  { id: "strawberry", name: "Strawberry sorbet", rgb: [0.80, 0.085, 0.11], bits: [0.9, 0.42, 0.2, 0.35], free: true },
  { id: "vanilla", name: "Vanilla", rgb: [0.90, 0.74, 0.44], bits: [0.05, 0.03, 0.02, 0.5] },
  { id: "bacio", name: "Bacio", rgb: [0.15, 0.06, 0.027], bits: [0.55, 0.34, 0.18, 0.5] },
  { id: "stracciatella", name: "Stracciatella", rgb: [0.90, 0.84, 0.72], bits: [0.05, 0.02, 0.012, 1] },
  { id: "coffee", name: "Coffee", rgb: [0.36, 0.18, 0.075] },
  { id: "cookies", name: "Cookies & cream", rgb: [0.80, 0.76, 0.69], bits: [0.03, 0.025, 0.025, 1] },
  { id: "caramel", name: "Salted caramel", rgb: [0.70, 0.31, 0.07] },
  { id: "mango", name: "Mango sorbet", rgb: [0.98, 0.40, 0.03], free: true },
  { id: "banana", name: "Banana, no added sugar", rgb: [0.92, 0.72, 0.30], free: true },
];
export const flavour = (id: string) => FLAVOURS.find((f) => f.id === id)!;
/** The same colour for the page: from light to screen numbers. */
export const css = (id: string) => `rgb(${flavour(id).rgb.map((v) => Math.round(255 * Math.min(1, v * 1.12) ** 0.4545)).join(" ")})`;
export const dark = (id: string) => { const [r, g, b] = flavour(id).rgb; return r * 0.21 + g * 0.72 + b * 0.07 < 0.2; };
export const SIZES = [
  { id: "S", name: "Small", cm: 16, serves: "5 to 7", price: 39 }, { id: "M", name: "Medium", cm: 20, serves: "8 to 10", price: 44 }, { id: "L", name: "Large", cm: 24, serves: "12 to 14", price: 50 },
  { id: "XL", name: "Extra large", cm: 28, serves: "16 to 20", price: 65 }, { id: "XXL", name: "Extra extra large", cm: 32, serves: "22 to 25", price: 81 },
];
type Cake = { size: number; flavours: string[]; words: string };
let cake: Cake = { size: 1, flavours: ["pistachio", "chocolate"], words: "Happy birthday Nonna" }, mine = false;
const tell = new Set<() => void>();
export const box = {
  get: () => cake,
  set: (c: Partial<Cake>) => { if ("words" in c) mine = true; cake = { ...cake, ...c }; tell.forEach((f) => f()); },
  /** Ideas for the writing, until the visitor has their own. */
  hint: (words: string) => { if (mine) return; cake = { ...cake, words }; tell.forEach((f) => f()); },
  on: (f: () => void) => { tell.add(f); return () => { tell.delete(f); }; },
};
/** The writing as piped chocolate: how high it stands, from black (nothing) to white. */
export function pipe(x: CanvasRenderingContext2D, w: number, h: number, words: string) {
  x.globalCompositeOperation = "source-over"; x.fillStyle = "#000"; x.fillRect(0, 0, w, h); x.globalCompositeOperation = "lighten"; x.lineJoin = x.lineCap = "round"; x.textAlign = "center"; x.textBaseline = "middle";
  const face = getComputedStyle(document.documentElement).getPropertyValue("--font-pipe"), parts = words.trim().split(/\s+/), lines: string[] = []; const room = Math.max(9, Math.ceil(words.length / 3));
  for (const q of parts) { const l = lines[lines.length - 1]; if (l && (l + " " + q).length <= room) lines[lines.length - 1] = `${l} ${q}`; else lines.push(q); }
  let size = Math.min(h / (lines.length * 0.98), h * 0.46); x.font = `400 ${size}px ${face}`; size *= Math.min(1, (w * 0.93) / Math.max(1, ...lines.map((l) => x.measureText(l).width))); x.font = `400 ${size}px ${face}`;
  for (let k = 0; k <= 7; k++) { const t = k / 7, wide = h * 0.034 * Math.sqrt(1 - t * t) + 1; x.strokeStyle = x.fillStyle = `rgb(${Array(3).fill(Math.round(60 + 195 * t)).join(",")})`; x.lineWidth = wide; lines.forEach((l, i) => { x.strokeText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 0.93); }); }
}
