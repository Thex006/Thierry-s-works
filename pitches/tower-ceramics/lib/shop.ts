export const PHONE = "020 7485 7192", TEL = "tel:+442074857192", MAIL = "info@towerceramics.co.uk";
export const mail = (subject: string, body: string) => `mailto:${MAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

type Hours = ([number, number] | null)[]; // Monday to Sunday, in minutes after midnight
const h = (a: string, b: string): [number, number] => [a, b].map((t) => { const [x, y] = t.split(":").map(Number); return x * 60 + y; }) as [number, number];
export const SHOWROOM: Hours = [...Array(5).fill(h("9:00", "17:30")), h("10:00", "17:00"), null];
export const WAREHOUSE: Hours = [h("8:30", "16:00"), ...Array(4).fill(h("8:30", "16:30")), h("9:00", "15:30"), null];
/** Closed from the evening of 18 December 2026 to 4 January 2027, as their site says. */
export const REST = ["2026-12-19", "2027-01-04"];

export type Style = { id: string; name: string; ranges: string; kind: 0 | 1 | 2 | 3 | 4; pic?: string; span?: number; gloss: number; sizes: [number, number][]; lays: number[]; joint: number; grout: number; colours?: string[] };
/** The shop's own 13 styles and the names of ranges in them. The pictures and sizes are examples. */
export const STYLES: Style[] = [
  { id: "victorian", name: "Victorian", ranges: "Topcer, Victoriana, Puro Metro", kind: 1, pic: "victorian", gloss: 0.45, sizes: [[200, 200], [150, 150], [100, 100]], lays: [0], joint: 1.5, grout: 2 },
  { id: "marble", name: "Marble", ranges: "Palazzo, Chapel, Fonte, Riviera", kind: 2, pic: "marble", span: 1.1, gloss: 1, sizes: [[600, 600], [300, 300]], lays: [0, 2], joint: 2, grout: 1 },
  { id: "mosaic", name: "Mosaic", ranges: "Aquastyle, Hex XL, Puro, Atlantis", kind: 3, gloss: 0.8, sizes: [[25, 25], [50, 50]], lays: [0, 2], joint: 2, grout: 0, colours: ["#7fc4bf", "#2f8f98", "#17606f", "#b9dcd2"] },
  { id: "wood", name: "Wood", ranges: "Acrewood, Cedar, Bosco, Epping", kind: 0, pic: "wood", span: 0.75, gloss: 0.3, sizes: [[900, 150], [1200, 200], [600, 100]], lays: [3, 4, 1], joint: 2, grout: 5 },
  { id: "terrazzo", name: "Terrazzo", ranges: "Gran Colori, Fame, Iseo, Veneto", kind: 0, pic: "terrazzo", span: 0.7, gloss: 0.75, sizes: [[600, 600], [900, 900], [300, 300]], lays: [0, 1, 2], joint: 2, grout: 1 },
  { id: "pattern", name: "Pattern", ranges: "Cuba, Sol, Provence, Brompton", kind: 1, pic: "pattern", gloss: 0.35, sizes: [[200, 200], [250, 250]], lays: [0, 2], joint: 2, grout: 1 },
  { id: "stone", name: "Stone", ranges: "Sassari, Calcario, Lulworth, Malvern", kind: 0, pic: "stone", span: 1.3, gloss: 0.4, sizes: [[600, 400], [900, 600], [600, 600]], lays: [1, 0, 2], joint: 3, grout: 1 },
  { id: "cement", name: "Cement", ranges: "Granello, Float, Nexus, District", kind: 0, pic: "cement", span: 1.6, gloss: 0.35, sizes: [[600, 600], [1200, 600], [900, 900]], lays: [0, 1], joint: 3, grout: 3 },
  { id: "onyx", name: "Onyx", ranges: "Geode, Florence, Gemstone", kind: 0, pic: "onyx", span: 1.5, gloss: 1, sizes: [[1200, 600], [600, 600]], lays: [0, 1], joint: 2, grout: 5 },
  { id: "brick", name: "Brick", ranges: "Tunnel, Vintage, Mahon, Polvo", kind: 3, gloss: 1, sizes: [[150, 75]], lays: [1], joint: 3, grout: 1 },
  { id: "small", name: "Small format", ranges: "Portobello, Trio, Ombre, Tunnel Square", kind: 3, gloss: 0.7, sizes: [[100, 100], [150, 150]], lays: [0, 2], joint: 2, grout: 1, colours: ["#8fa79a", "#e4dac2", "#c9b48a", "#5f7f78"] },
  { id: "mono", name: "Monochrome", ranges: "Topcer, Minimo, Puro, Motion", kind: 4, gloss: 0.6, sizes: [[150, 150], [300, 300], [100, 100]], lays: [2, 0], joint: 2, grout: 3, colours: ["#efece4", "#262729"] },
  { id: "metal", name: "Metallic", ranges: "Atom, Alloy", kind: 0, pic: "metal", span: 2.4, gloss: 0.85, sizes: [[1200, 600], [600, 600]], lays: [0, 1], joint: 2, grout: 4 },
];
export const LAYS = ["Straight", "Brick", "Diagonal", "Herringbone", "One third"];
export const GROUTS: [string, string][] = [["White", "#ece9e2"], ["Cream", "#d9cdb4"], ["Light grey", "#b9b6b0"], ["Mid grey", "#8b8985"], ["Brown", "#6a5140"], ["Charcoal", "#3a3a3c"], ["Terracotta", "#a4603f"], ["Black", "#19191b"]];
export const GLAZES: [string, string][] = [["Dark red", "#6b1216"], ["Bottle green", "#123f2e"], ["Navy", "#17254a"], ["Turquoise", "#1e8c8c"], ["Mustard", "#b77a1d"], ["Cream", "#dccfae"], ["White", "#e6e5e0"], ["Black", "#17171a"]];
/** "#rrggbb" as the square root of light, which the shaders square again. */
export const rgb = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 1.1);
