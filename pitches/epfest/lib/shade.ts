/* The visitor's colour. It is kept in the address, so the page can be sent to someone with the colour in it. */
export type Shade = { name: string; hex: string };
export const SHADES: Shade[] = [
  { name: "Napsárga okker", hex: "#e2a037" }, { name: "Tojáshéj", hex: "#f0e2c4" }, { name: "Homok", hex: "#d9bf94" }, { name: "Barack", hex: "#eeb088" },
  { name: "Terrakotta", hex: "#c4613a" }, { name: "Téglavörös", hex: "#a23b2a" }, { name: "Rózsakő", hex: "#d99a96" }, { name: "Bordó", hex: "#74273a" },
  { name: "Levendula", hex: "#a99cc9" }, { name: "Galambszürke", hex: "#a9b2b8" }, { name: "Jégkék", hex: "#b4d3df" }, { name: "Dunakék", hex: "#3f7c9e" },
  { name: "Éjkék", hex: "#27405f" }, { name: "Türkiz", hex: "#3c9c96" }, { name: "Zsálya", hex: "#a9b893" }, { name: "Pisztácia", hex: "#c3d08a" },
  { name: "Fenyőzöld", hex: "#33594a" }, { name: "Kávé", hex: "#6b4a37" }, { name: "Grafit", hex: "#4a4d50" }, { name: "Törtfehér", hex: "#f2eee4" },
];
let hex = SHADES[0].hex; const ears = new Set<() => void>();
export const now = () => hex;
export const watch = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
export const pick = (h: string) => { if (h === hex) return; hex = h; dress(); ears.forEach((f) => f()); };
export const linear = (h: string) => [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
const light = (h: string) => { const [r, g, b] = linear(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** Black or white words, whichever reads better on the colour. */
export const ink = (h: string) => (light(h) > 0.24 ? "#1c1b19" : "#ffffff");
/** The colour, made dark enough to be read as words on the pale page. */
export const deep = (h: string) => { let k = 1; const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); while (k > 0.1) { const d = `#${c.map((v) => Math.round(v * k).toString(16).padStart(2, "0")).join("")}`; if (light(d) < 0.13) return d; k -= 0.04; } return "#1c1b19"; };
export function dress() { const s = document.documentElement.style; s.setProperty("--shade", hex); s.setProperty("--on", ink(hex)); s.setProperty("--deep", deep(hex)); }
/** Reads the colour from the address once, when the page opens. */
export function start() { const h = new URLSearchParams(location.search).get("szin"); if (h && /^[0-9a-f]{6}$/i.test(h)) hex = `#${h.toLowerCase()}`; dress(); ears.forEach((f) => f()); }
