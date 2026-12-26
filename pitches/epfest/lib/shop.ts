export const TEL = "+36 1 333 4587", CELL = "+36 20 479 7753", MAIL = "rendeles@lacenter.hu", PLACE = "1089 Budapest, Orczy út 33–37.";
export const call = (n: string) => `tel:${n.replace(/ /g, "")}`;
export const ft = (n: number) => `${n.toLocaleString("hu-HU").replace(/\s/g, "\u00a0")}\u00a0Ft`;
/** Delivery prices from lacenter.hu, by district, gross. */
const Z = (price: number, ...d: string[]) => d.map((name) => ({ name, price }));
const ORDER = ["I.", "II.", "III.", "IV.", "V.", "VI.", "VII.", "VIII. belső", "VIII. külső", "IX.", "X.", "XI.", "XII.", "XIII.", "XIV.", "XV.", "XVI.", "XVII.", "XVIII.", "XIX.", "XX.", "XXI.", "XXII.", "XXIII."];
export const DISTRICTS = [...Z(5300, "VIII. belső"), ...Z(7500, "VIII. külső"), ...Z(9600, "IX."), ...Z(10700, "V.", "VI.", "VII.", "X.", "XIII.", "XIV.", "XIX."), ...Z(12800, "I.", "XI.", "XX.", "XXI.", "XXIII."), ...Z(13900, "II.", "III.", "IV.", "XII.", "XV.", "XVI.", "XVII.", "XVIII.", "XXII.")].sort((a, b) => ORDER.indexOf(a.name) - ORDER.indexOf(b.name));
export const FAR = [{ name: "Hegyre fel", price: 19000 }, { name: "Budapesten kívül", price: 30700 }];
/** Usual spread of wall paint: about 8 square metres a litre and coat, less on new, thirsty plaster. */
export const litres = (m2: number, coats: number, fresh: boolean) => Math.ceil((m2 * coats * (fresh ? 1.2 : 1)) / 8);
export const LAYERS = [
  { id: "tegla", name: "Tégla", sells: "Tégla, áthidaló, falazóhabarcs, cement, mész, sóder" },
  { id: "vakolat", name: "Vakolat", sells: "Alapvakolat, vastag és vékony vakolat, simítóvakolat" },
  { id: "halo", name: "Szigetelés", sells: "Polisztirol, kőzetgyapot, ragasztó, háló, vízszigetelés" },
  { id: "glett", name: "Glett", sells: "Glettanyag, gipsz, gipszkarton, aljzatkiegyenlítő" },
  { id: "festek", name: "Festék", sells: "Beltéri és homlokzatfesték, alapozó, zománc, lazúr" },
];
/** Open now? In Budapest time. */
const HOURS: Record<string, [number, number]> = { Mon: [7, 16], Tue: [7, 16], Wed: [7, 16], Thu: [7, 16], Fri: [7, 16], Sat: [7, 12] };
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], SAY: Record<string, string> = { Mon: "hétfőn", Tue: "kedden", Wed: "szerdán", Thu: "csütörtökön", Fri: "pénteken", Sat: "szombaton" };
export function open() {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date()), g = (t: string) => f.find((x) => x.type === t)!.value;
  const day = g("weekday"), t = (+g("hour") % 24) + +g("minute") / 60, h = HOURS[day];
  if (h && t >= h[0] && t < h[1]) return { open: true, text: `Most nyitva, ${h[1]} óráig` };
  if (h && t < h[0]) return { open: false, text: "Ma 7 órakor nyitunk" };
  let i = DAYS.indexOf(day); do i = (i + 1) % 7; while (!HOURS[DAYS[i]]);
  return { open: false, text: `Zárva, ${SAY[DAYS[i]]} 7 órakor nyitunk` };
}
