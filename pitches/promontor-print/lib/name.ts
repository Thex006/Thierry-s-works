/* The visitor's own name, and what it looks like printed on things. The film and the page draw the same designs. */
let name = "Anna", mine = false;
const tell = new Set<() => void>();
export const who = {
  get: () => name,
  /** Set by the visitor (own) or by the page, which tries a few names until the visitor has written one. */
  set: (n: string, own = true) => { if (!own && mine) return; if (own) mine = !!n.trim(); name = n.replace(/\s+/g, " ").trimStart().slice(0, 14) || "Anna"; tell.forEach((f) => f()); },
  on: (f: () => void) => { tell.add(f); return () => { tell.delete(f); }; },
};
const C = "#009fe3", M = "#e5007d", Y = "#ffe500", K = "#161514";
type Ctx = CanvasRenderingContext2D;
const font = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
/** Writes one line as large as fits. */
function line(x: Ctx, s: string, cx: number, y: number, w: number, size: number, color: string, face = "--font-head", weight = 800, align: CanvasTextAlign = "center") {
  x.font = `${weight} ${size}px ${font(face)}`; const k = Math.min(1, w / x.measureText(s).width); x.font = `${weight} ${size * k}px ${font(face)}`; x.textAlign = align; x.textBaseline = "alphabetic"; x.fillStyle = color; x.fillText(s, cx, y); return size * k;
}
export type Item = { id: string; name: string; what: string; w: number; h: number; draw: (x: Ctx, n: string, fruit: CanvasImageSource | null) => void };
export const ITEMS: Item[] = [
  { id: "sign", name: "Utcatábla", what: "utcatábla", w: 1024, h: 512, draw: (x, n) => {
    x.fillStyle = C; x.fillRect(0, 0, 1024, 512); x.strokeStyle = "#fff"; x.lineWidth = 9; x.beginPath(); x.roundRect(28, 28, 968, 456, 26); x.stroke();
    line(x, "XXII. kerület, Budafok", 512, 118, 800, 46, "#fff", "--font-text", 700); line(x, n, 512, 298, 860, 196, "#fff"); line(x, "utca", 512, 424, 500, 112, "#fff");
    for (const [a, b] of [[64, 64], [960, 64], [64, 448], [960, 448]]) { x.fillStyle = "#c9ced2"; x.beginPath(); x.arc(a, b, 13, 0, 7); x.fill(); x.fillStyle = "#6d7478"; x.beginPath(); x.arc(a, b, 5, 0, 7); x.fill(); }
  } },
  { id: "label", name: "Borcímke", what: "névre szóló bor címkéje", w: 832, h: 1024, draw: (x, n, f) => {
    x.fillStyle = "#fffdf6"; x.fillRect(0, 0, 832, 1024); if (f) x.drawImage(f, 0, 0, 832, 700); x.fillStyle = M; x.fillRect(0, 700, 832, 26);
    line(x, n, 416, 866, 740, 150, K); line(x, "bora", 416, 968, 500, 92, M);
  } },
  { id: "mug", name: "Bögre", what: "bögre", w: 1280, h: 800, draw: (x, n) => {
    x.fillStyle = Y; x.fillRect(0, 0, 1280, 800); line(x, "Jó reggelt,", 640, 330, 760, 150, K); line(x, `${n}!`, 640, 560, 800, 220, K);
    for (let i = 0; i < 4; i++) { x.fillStyle = [C, M, "#fff", K][i]; x.beginPath(); x.arc(505 + i * 90, 672, 28, 0, 7); x.fill(); }
  } },
  { id: "card", name: "Névjegy", what: "névjegykártya", w: 900, h: 500, draw: (x, n) => {
    x.fillStyle = "#fff"; x.fillRect(0, 0, 900, 500); x.globalCompositeOperation = "multiply"; for (const [a, b, c] of [[640, 170, C], [760, 170, M], [700, 275, Y]] as const) { x.fillStyle = c; x.beginPath(); x.arc(a, b, 115, 0, 7); x.fill(); } x.globalCompositeOperation = "source-over";
    line(x, n, 60, 425, 760, 120, K, "--font-head", 800, "left");
  } },
];
/** A canvas that is drawn again whenever the name changes. */
export function printed(item: Item, fruit: CanvasImageSource | null, after?: () => void) {
  const c = document.createElement("canvas"); c.width = item.w; c.height = item.h; const x = c.getContext("2d")!;
  const go = () => { item.draw(x, name, fruit); after?.(); }; go(); document.fonts.ready.then(go); return { c, off: who.on(go), go };
}
