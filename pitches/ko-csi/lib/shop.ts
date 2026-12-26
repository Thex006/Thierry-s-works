export const TEL = "+36 1 278 0198", MOB = "+36 20 942 7220", call = (t: string) => `tel:${t.replace(/ /g, "")}`, MAIL = "ko-csi@ko-csi.hu";
const map = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
export const ft = (n: number) => n.toLocaleString("hu-HU").replace(/\s/g, "\u00a0");

type Shop = { name: string; where: string; street: string; map: string; tel: string; mail: string; hours: [string, string][]; open: (day: number) => [number, number] | null };
export const SHOPS: Shop[] = [
  { name: "Csepel", where: "1213 Budapest", street: "Szent István út 171.", map: map("1213 Budapest Szent István út 171"), tel: TEL, mail: MAIL, hours: [["Hétfő–péntek", "8–17"], ["Szombat", "8–13"]], open: (d) => (d === 0 ? null : d === 6 ? [8, 13] : [8, 17]) },
  { name: "Angyalföld", where: "1135 Budapest", street: "Dévényi út 4/A", map: map("1135 Budapest Dévényi út 4/A"), tel: "+36 1 787 6049", mail: "kocsi2kft@gmail.com", hours: [["Hétfő–csütörtök", "8–16"], ["Péntek", "8–15"]], open: (d) => (d === 0 || d === 6 ? null : d === 5 ? [8, 15] : [8, 16]) },
];
const DAYS = ["vasárnap", "hétfőn", "kedden", "szerdán", "csütörtökön", "pénteken", "szombaton"];
/** Is it open now, Budapest time, and if not, when next? */
export function now(s: Shop) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Budapest" }).formatToParts(new Date()).map((x) => [x.type, x.value])), day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), t = +p.hour + +p.minute / 60, h = s.open(day);
  if (h && t >= h[0] && t < h[1]) return { open: true, text: `Most nyitva, ${h[1]} óráig` };
  if (h && t < h[0]) return { open: false, text: `Zárva, ma ${h[0]}-kor nyit` };
  for (let k = 1; k < 8; k++) { const d = (day + k) % 7, n = s.open(d); if (n) return { open: false, text: `Zárva, ${k === 1 ? "holnap" : DAYS[d]} ${n[0]}-kor nyit` }; }
  return { open: false, text: "Zárva" };
}

/** What the car does, the likeliest part, the pressure the gauge shows, and what the shop asks for it. */
export const SIGNS = [
  { id: "csend", what: "Nem indul, és a tank sem zúg", part: "Megállt az AC-pumpa", bar: 0, note: "Gyújtásra két másodpercig halkan zúgnia kellene. Ha csend van, a pumpa, a reléje vagy a biztosíték hibás.", cost: "Felújított pumpa raktárról 13 000–21 000 Ft" },
  { id: "teker", what: "Zúg, teker, de nem indul", part: "Gyenge az AC-pumpa", bar: 0.9, note: "Forog, de nem nyom eleget. Sokszor csak eldugult, ilyenkor a tisztítás is segít.", cost: "Új vagy felújított pumpa 14 000–18 000 Ft" },
  { id: "bug", what: "Hangosan búg a tank", part: "Kopik az AC-pumpa", bar: 2.3, note: "A kopott pumpa vagy a tele szűrő hangos. Még megy, de érdemes cserélni, mielőtt megáll.", cost: "Új vagy felújított pumpa 14 000–18 000 Ft" },
  { id: "rangat", what: "Gázadásra rángat", part: "Kevés a nyomás", bar: 1.7, note: "Terhelésre nem jut elég benzin. Előbb a szűrő, utána a pumpa a gyanús.", cost: "A tankon belüli főszűrőt is tisztítjuk" },
  { id: "meleg", what: "Melegen leáll, hidegen megy", part: "Melegszik az AC-pumpa", bar: 1.2, note: "Ha kihűlve újraindul, a pumpa motorja fáradt.", cost: "Felújított pumpa raktárról 13 000–21 000 Ft" },
  { id: "alap", what: "Alapjáraton lefullad", part: "Alapjárati léptetőmotor", bar: 3, note: "A nyomás jó, a levegő szabályzása akad.", cost: "Kérjen rá árat típus szerint" },
  { id: "lomha", what: "Lomha, és sokat fogyaszt", part: "Légtömegmérő", bar: 3, note: "Rosszul méri a levegőt, ezért rossz a keverék.", cost: "Kérjen rá árat típus szerint" },
  { id: "hangos", what: "Hangos lett", part: "Kipufogó", bar: 3, note: "Lyukas dob vagy szakadt flexibilis cső. Szinte minden típushoz van.", cost: "Flexibilis cső 4 000 Ft-tól" },
  { id: "kormany", what: "Nehéz tekerni a kormányt", part: "Szervószivattyú", bar: 3, note: "A szivattyút és a szervókormányt is felújítjuk.", cost: "Felújítás 17 000–25 000 Ft" },
] as const;
export const MAKES = "Alfa Romeo, Audi, Austin, Autobianchi, BMW, Chrysler, Citroën, Daewoo, Daihatsu, Ferrari, Fiat, Ford, FSO, Honda, Hyundai, Innocenti, Kia, Lada, Lancia, Mazda, Mercedes-Benz, MG, Mitsubishi, Nissan, Opel, Peugeot, Porsche, Renault, Rover, Saab, Seat, Škoda, Smart, Steyr, Subaru, Suzuki, Toyota, Trabant, Vauxhall, Volga, Volkswagen, Volvo, Wartburg".split(", ");
/** Prices on ko-csi.hu, in forints, from and to. */
export const PRICES: [string, number, number | null, string][] = [
  ["Felújított AC-pumpa raktárról", 13000, 21000, "13 000–21 000 Ft"],
  ["Új és felújított AC-pumpa", 14000, 18000, "14 000–18 000 Ft"],
  ["Szervószivattyú, szervókormány felújítás", 17000, 25000, "17 000–25 000 Ft"],
  ["Tuning kipufogóvég", 16900, 19000, "16 900–19 000 Ft"],
  ["Walbro GSS 342, 255 l/h, versenyre", 28500, null, "28 500 Ft"],
  ["Sportlégszűrő", 4000, 10000, "4 000–10 000 Ft"],
  ["Tolatóradar", 9000, null, "9 000 Ft"],
  ["Flexibilis cső", 4000, null, "4 000 Ft-tól"],
  ["Ablaktörlő lapát, 300–610 mm", 1100, null, "1 100 Ft-tól"],
];
