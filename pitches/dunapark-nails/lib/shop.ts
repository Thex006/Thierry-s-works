export const TEL = "+36 30 551 2923", ring = `tel:${TEL.replace(/ /g, "")}`, MAIL = "info@dunaparknails.hu", MAP = "https://www.google.com/maps/search/?api=1&query=1132+Budapest+Csan%C3%A1dy+utca+15";
export const ft = (n: number) => `${n.toLocaleString("hu-HU").replace(/\s/g, "\u00a0")}\u00a0Ft`;

/** Weekdays 9 to 15, Budapest time. */
export function now() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Budapest" }).formatToParts(new Date()).map((x) => [x.type, x.value])), t = +p.hour * 60 + +p.minute, work = !/Sat|Sun/.test(p.weekday), open = work && t >= 540 && t < 900;
  return { open, text: open ? "Most nyitva, 15 óráig" : work && t < 540 ? "Zárva, ma 9-kor nyit" : /Fri|Sat/.test(p.weekday) ? "Zárva, hétfőn 9-kor nyit" : "Zárva, holnap 9-kor nyit" };
}

/** The gels a design can use, with the shop's own prices for a 4 ml bottle. */
export const GELS = [
  { id: "sima", name: "Sima", gel: "One Step CrystaLac", price: 2409 },
  { id: "csillam", name: "Csillámos", gel: "Brill CrystaLac", price: 2505 },
  { id: "tigris", name: "Tigrisszem", gel: "Tiger Eye CrystaLac", price: 2378 },
  { id: "thermo", name: "Hőre változó", gel: "Chameleon Thermo CrystaLac", price: 2505 },
  { id: "neon", name: "Neon", gel: "Neon CrystaLac", price: 2505 },
  { id: "krom", name: "Króm", gel: "CHRO°ME TOP", price: 2973 },
] as const;
export type Gel = (typeof GELS)[number]["id"];
export const COLOURS: [string, string][] = [["Nude", "#e3b7a0"], ["Púder", "#f0b9c0"], ["Korall", "#ff6f59"], ["Lakkvörös", "#c8102e"], ["Bor", "#5d0a24"], ["Pink", "#e6257f"], ["Lila", "#7a3bd1"], ["Királykék", "#0b39d6"], ["Türkiz", "#0aa5b5"], ["Menta", "#8fdcc0"], ["Smaragd", "#0b6b46"], ["Napsárga", "#ffc526"], ["Mandarin", "#ff8a1f"], ["Csoki", "#4b2a1e"], ["Fekete", "#15131a"], ["Fehér", "#f6f3f0"]];
export const SHAPES = [["mandula", "Mandula"], ["kerek", "Kerek"], ["kocka", "Kocka"], ["balerina", "Balerina"]] as const;
export const FINGERS = ["Hüvelyk", "Mutató", "Középső", "Gyűrűs", "Kisujj"];
