export const shop = {
  name: "Moshi Moshi",
  phone: ["020 7247 3227", "tel:+442072473227"],
  book: "liverpoolstreet@moshimoshi.co.uk",
  address: "Unit 24, Liverpool Street Station, London EC2M 7PY",
  map: "https://www.google.com/maps/search/?api=1&query=Moshi+Moshi+Liverpool+Street+Station+EC2M+7PY",
};

/** Plate prices from the 2025 dine in menu. Which food rides on which colour is our own guess. */
export type Plate = { key: string; name: string; price: number; clay: string; rim: string; metal: boolean; food: string; what: string; w: number; ratio: number };
export const plates: Plate[] = [
  { key: "orange", name: "Orange", price: 2.5, clay: "#dd5f0c", rim: "#fff1dc", metal: false, food: "hoso", what: "Hosomaki rolls", w: 0.86, ratio: 0.742 },
  { key: "blue", name: "Blue", price: 3, clay: "#2d62ab", rim: "#eef4fa", metal: false, food: "salmon", what: "Salmon nigiri", w: 1.14, ratio: 0.5 },
  { key: "cream", name: "Cream", price: 3.85, clay: "#eadbb6", rim: "#b98d4a", metal: false, food: "ura", what: "Uramaki with roe", w: 1.0, ratio: 0.688 },
  { key: "red", name: "Red", price: 4.4, clay: "#a80f12", rim: "#ffe9e0", metal: false, food: "prawn", what: "Prawn nigiri", w: 1.12, ratio: 0.523 },
  { key: "black", name: "Black Gold", price: 5.2, clay: "#17130f", rim: "#d9a441", metal: true, food: "tuna", what: "Tuna and salmon nigiri", w: 0.88, ratio: 0.827 },
  { key: "pink", name: "Silver Pink", price: 6.05, clay: "#e08f9d", rim: "#d7dade", metal: true, food: "sear", what: "Seared nigiri", w: 0.76, ratio: 1.007 },
];
/** The order they come round in. */
export const ORDER = [3, 0, 5, 2, 1, 4, 0, 3, 2, 5, 1, 0, 4, 3, 1, 2];
export const money = (v: number) => `£${v.toFixed(2)}`;

export const sections = [
  { id: "belt", label: "The belt" },
  { id: "plates", label: "Plate prices" },
  { id: "fish", label: "The fish" },
  { id: "seat", label: "Book a seat" },
  { id: "find", label: "Find us" },
];

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Bank holidays in England on weekdays, plus the days between Christmas and New Year when they close. */
const SHUT = new Set(["2026-12-24", "2026-12-25", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-03-26", "2027-03-29", "2027-05-03", "2027-05-31", "2027-08-30", "2027-12-27", "2027-12-28", "2027-12-29", "2027-12-30", "2027-12-31"]);

/** The next days a table can be booked, from tomorrow. */
export function days(now: Date, count = 15) {
  const out: { value: string; label: string; short: string; monday: boolean }[] = [];
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12);
  for (let i = 0; i < 60 && out.length < count; i++, d.setDate(d.getDate() + 1)) {
    if (d.getDay() === 0 || d.getDay() === 6 || SHUT.has(iso(d))) continue;
    out.push({ value: iso(d), label: d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }), short: d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" }), monday: d.getDay() === 1 });
  }
  return out;
}
/** Bookings are taken before 12.15 and after 2pm. Mondays close at 3pm. */
export function times(monday: boolean) {
  const t = ["11.30am", "11.45am", "12 noon", "2pm"];
  if (!monday) t.push("2.30pm", "3pm", "3.30pm", "4pm", "4.30pm", "5pm", "5.30pm", "6pm", "6.30pm", "7pm", "7.30pm", "8pm", "8.30pm");
  return t;
}

export type Tray = number[];
export const total = (t: Tray) => t.reduce((s, i) => s + plates[i].price, 0);
export const counts = (t: Tray) => plates.map((p, i) => ({ ...p, i, n: t.filter((x) => x === i).length })).filter((p) => p.n);

export function mailto(people: number, day: string, time: string, tray: Tray) {
  const list = counts(tray).map((c) => `${c.n} ${c.name} (${money(c.price)} each)`).join("\n");
  const body = `Hello Moshi Moshi,\n\nPlease can we book a table?\n\nPeople: ${people}\nDay: ${day}\nTime: ${time}\n${list ? `\nPlates we liked on the website:\n${list}\n` : ""}\nMy name:\nMy phone number:\n`;
  return `mailto:${shop.book}?subject=${encodeURIComponent(`Table for ${people}, ${day}, ${time}`)}&body=${encodeURIComponent(body)}`;
}
