export const shop = {
  name: "Husseys of Wapping Lane",
  email: "husseyswappinglane@yahoo.com",
  phone: ["020 7488 3686", "tel:+442074883686"] as const,
  address: "64 Wapping Lane, London E1W 2RL",
  map: "https://www.google.com/maps/search/?api=1&query=Husseys+64+Wapping+Lane+London+E1W+2RL",
};

export const stops = [
  { title: "Hung first, cut second", text: "Scotch and English beef, matured on the bone for up to four weeks. Then a butcher cuts it exactly how you ask." },
  { title: "Burgers made right here", text: "Scotch beef, four or six ounces, made on the premises. So are the sausages, in more than ten kinds." },
  { title: "Get the veg while you\u2019re in", text: "Husseys is a greengrocer too. Fruit and salad comes in from Covent Garden every day." },
];

/** Usual UK guide times for a medium roast at 190\u00b0C, or 170\u00b0C in a fan oven. `max` is the biggest piece sold as one, in kg. */
export type Joint = { id: string; name: string; many: string; each: number; perKg: number; plus: number; max: number; tip: string };
export const joints: Joint[] = [
  { id: "rib", name: "Rib of beef", many: "ribs of beef", each: 0.4, perKg: 55, plus: 20, max: 6, tip: "Ask for it on the bone, and take it out of the fridge an hour before." },
  { id: "topside", name: "Topside", many: "topsides", each: 0.25, perKg: 55, plus: 20, max: 4, tip: "Ask for a layer of fat tied on top, so it bastes itself." },
  { id: "lamb", name: "Leg of lamb", many: "legs of lamb", each: 0.4, perKg: 55, plus: 30, max: 2.8, tip: "Small cuts in the skin hold garlic and rosemary." },
  { id: "pork", name: "Leg of pork", many: "legs of pork", each: 0.25, perKg: 70, plus: 35, max: 4, tip: "Ask for the skin scored, then dry it well for good crackling." },
  { id: "chicken", name: "Chicken", many: "chickens", each: 0.4, perKg: 45, plus: 20, max: 2.4, tip: "It is done at 75\u00b0C in the thickest part of the leg." },
];
export function plan(j: Joint, people: number, leftovers: boolean, eat: number) {
  const want = people * j.each * (leftovers ? 1.35 : 1), n = Math.ceil(want / j.max - 1e-6);
  const kg = Math.max(j.id === "chicken" ? 1.4 : 0.8, Math.ceil((want / n) * 10 - 1e-6) / 10);
  const cook = Math.round((kg * j.perKg + j.plus) / 5) * 5, out = eat - 30;
  return { n, kg, cook, out, into: out - cook, on: out - cook - 20 };
}
export const clock = (m: number) => { const t = ((m % 1440) + 1440) % 1440; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`; };

/** Opening hours as Husseys publish them. Minutes from midnight. */
type Day = [number, number] | null;
const week: Day[] = [[540, 840], [420, 1140], [420, 1140], [420, 1140], [420, 1140], [420, 1140], [420, 1020]];
export const holiday: [string, string, Day][] = [
  ["2026-12-24", "Thursday 24 December", [420, 840]],
  ["2026-12-25", "Christmas Day", null],
  ["2026-12-26", "Boxing Day", null],
  ["2026-12-27", "Sunday 27 December", null],
  ["2026-12-28", "Monday 28 December", [420, 780]],
  ["2026-12-29", "Tuesday 29 December", [420, 1080]],
  ["2026-12-30", "Wednesday 30 December", [420, 1080]],
  ["2026-12-31", "New Year\u2019s Eve", [420, 900]],
  ["2027-01-01", "New Year\u2019s Day", null],
  ["2027-01-02", "Saturday 2 January", [420, 1020]],
  ["2027-01-03", "Sunday 3 January", [510, 870]],
];
export const say = (m: number) => { const h = Math.floor(m / 60), r = m % 60; return `${h % 12 || 12}${r ? `.${String(r).padStart(2, "0")}` : ""}${h < 12 ? "am" : "pm"}`; };
export const span = (d: Day) => (d ? `${say(d[0])} to ${say(d[1])}` : "Closed");
export function now() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { key: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute) };
}
const hours = (key: string): Day => { const h = holiday.find((d) => d[0] === key); return h ? h[2] : week[new Date(`${key}T12:00:00Z`).getUTCDay()]; };
export function status() {
  const { key, min } = now(), d = hours(key);
  if (d && min >= d[0] && min < d[1]) return { open: true, text: `Open now, until ${say(d[1])}` };
  if (d && min < d[0]) return { open: false, text: `Opens today at ${say(d[0])}` };
  for (let i = 1; i < 9; i++) {
    const t = new Date(`${key}T12:00:00Z`); t.setUTCDate(t.getUTCDate() + i);
    const h = hours(t.toISOString().slice(0, 10));
    if (h) return { open: false, text: `Closed now. Opens ${i === 1 ? "tomorrow" : t.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" })} at ${say(h[0])}` };
  }
  return { open: false, text: "Closed now" };
}
export const normal: [string, string][] = [["Monday to Friday", span(week[1])], ["Saturday", span(week[6])], ["Sunday", span(week[0])]];

export const mailto = (subject: string, body: string) => `mailto:${shop.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
