/* The two stores. Hours are [opens, closes], Sunday first. */
const all = (o: number, c: number, so = o, sc = c) => [[so, sc], ...Array.from({ length: 6 }, () => [o, c])];
export const STORES = [
  { name: "Hackney Wick", place: "Atlas Wharf, Berkshire Road", code: "E9 5NB", tel: "020 8985 3335", mail: "atlaswharf@rahims.net", hours: all(9, 20, 10, 18), text: [["Monday to Saturday", "9am to 8pm"], ["Sunday", "10am to 6pm"]], note: "27,000 square feet by the Olympic Park, with over 100 free parking spaces. Shop and wholesale." },
  { name: "Mile End", place: "216–218 Mile End Road", code: "E1 4LJ", tel: "020 7790 6220", mail: "mileend@rahims.net", hours: all(9, 21), text: [["Every day", "9am to 9pm"]], note: "Our key shop for the home kitchen, with food service sales too." },
];
const clock = (h: number) => `${h > 12 ? h - 12 : h}${h < 12 ? "am" : "pm"}`;
/** Open or shut right now, in London time. */
export function now(hours: number[][], d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(d).map((x) => [x.type, x.value])), day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), h = (+p.hour % 24) + +p.minute / 60, [o, c] = hours[day];
  return h >= o && h < c ? { open: true, text: `Open now, until ${clock(c)}` } : { open: false, text: `Opens at ${clock(h < o ? o : hours[(day + 1) % 7][0])}${h < o ? " today" : " tomorrow"}` };
}
