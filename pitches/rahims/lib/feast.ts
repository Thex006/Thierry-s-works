/* How much food a table needs, and which packs that is. Amounts a person are ordinary catering amounts, pack sizes are the ones on rahims.net. */
export type Dish = "rice" | "daal" | "roti";
export const DISHES: { id: Dish; name: string; note: string }[] = [{ id: "rice", name: "Rice", note: "75 g each, dry" }, { id: "daal", name: "Daal", note: "60 g of lentils each" }, { id: "roti", name: "Chapattis", note: "two each" }];
type Item = { name: string; unit: "kg" | "L"; each: Partial<Record<Dish, number>>; packs: number[]; look: string };
const ITEMS: Item[] = [
  { name: "Basmati rice", unit: "kg", each: { rice: 0.075 }, packs: [2, 5, 10, 20, 40], look: "green" },
  { name: "Red lentils", unit: "kg", each: { daal: 0.06 }, packs: [0.5, 2, 5, 20], look: "red" },
  { name: "Chapatti flour", unit: "kg", each: { roti: 0.08 }, packs: [1.5, 5, 10, 25], look: "blue" },
  { name: "Sunflower oil", unit: "L", each: { rice: 0.005, daal: 0.01, roti: 0.004 }, packs: [1, 2, 3, 5, 15], look: "oil" },
  { name: "Holdi powder", unit: "kg", each: { daal: 0.001 }, packs: [0.1, 0.4, 1, 5], look: "holdi" },
  { name: "Whole jeera", unit: "kg", each: { rice: 0.0007, daal: 0.001 }, packs: [0.1, 0.4, 1, 5], look: "jeera" },
  { name: "Chilli powder", unit: "kg", each: { daal: 0.0008 }, packs: [0.1, 0.4, 1, 5], look: "red" },
];
export const say = (n: number, unit: string) => unit === "kg" && n < 1 ? `${Math.round(n * 1000)} g` : `${+n.toFixed(n < 10 ? 1 : 0)} ${unit}`;
/** Big packs first, then the one or two small ones that waste least. */
export function pack(need: number, sizes: number[]) {
  const top = sizes[sizes.length - 1], n = Math.floor(need / top + 1e-6), rest = need - n * top, out = new Map<number, number>(); if (n) out.set(top, n); if (rest < top * 0.004) return out;
  const one = sizes.find((s) => s >= rest - 1e-6)!; let pair = [one]; for (const a of sizes) for (const b of sizes) if (a <= b && a + b >= rest && a + b < pair.reduce((x, y) => x + y) - rest * 0.2) pair = [a, b];
  for (const s of pair) out.set(s, (out.get(s) ?? 0) + 1); return out;
}
export const list = (guests: number, dishes: Dish[]) => ITEMS.map((i) => { const need = guests * dishes.reduce((s, d) => s + (i.each[d] ?? 0), 0); return { ...i, need, bags: need ? [...pack(need, i.packs)].sort((a, b) => b[0] - a[0]) : [] }; }).filter((i) => i.need > 0);
