import data from "./scene.json";

/** The five cards on the mantelpiece. Any picture can stand here later. */
const about: Record<string, [string, string, string]> = {
  monet: ["Woman with a Parasol", "Claude Monet", "1875"],
  durer: ["Hare", "Albrecht Dürer", "1502"],
  vermeer: ["Girl with a Pearl Earring", "Johannes Vermeer", "about 1665"],
  gogh: ["Almond Blossom", "Vincent van Gogh", "1890"],
  bruegel: ["Hunters in the Snow", "Pieter Bruegel the Elder", "1565"],
};
export const scene = data;
export const cards = data.cards.map((c) => ({ ...c, title: about[c.id][0], by: about[c.id][1], year: about[c.id][2] }));
export type Card = (typeof cards)[number];
export const byId = (id: string | null) => cards.find((c) => c.id === id) ?? null;

/** Camera: always the same distance, so the 3D view and the 2D picture match. */
export const DIST = 13, TILT = 0.17, AIM = [0.2, -1.4, 0.9] as const;
export type Frame = { u: number; x: number; y: number };
/** Where the middle of the shelf lands in a box of w by h pixels. u is pixels for one unit (10 cm). */
export function fit(w: number, h: number): Frame {
  if (w > 860 || w > h * 1.05) { const u = Math.min(h * 0.226, w * (w > 860 ? 0.1 : 0.086)); return { u, x: w - u * 3.45, y: h - u * 1.95 }; }
  const u = Math.min(w / 6.5, h * 0.12);
  return { u, x: w / 2 + u * 0.05, y: h - u * 1.95 };
}
