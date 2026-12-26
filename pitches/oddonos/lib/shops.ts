/* From oddonos.com/shops.htm. All six keep the same hours. */
export const SHOPS = [["South Kensington", "14 Bute Street", "SW7 3EX"], ["Battersea", "69 Northcote Road", "SW11 1NP"], ["Hampstead", "8 Flask Walk", "NW3 1HE"], ["East Dulwich", "147 Lordship Lane", "SE22 8HX"], ["Chiswick", "159 Chiswick High Road", "W4 2DT"], ["Wimbledon", "52 The Broadway", "SW19 1RQ"]].map(([name, road, code]) => ({ name, road, code, map: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`Oddono's, ${road}, London ${code}`) }));
/** Opening and closing hour, from Sunday to Saturday. */
const HOURS = [[11, 22], [12, 22], [12, 22], [12, 22], [12, 22], [12, 23], [11, 23]];
const say = (h: number) => `${h > 12 ? h - 12 : h}${h < 12 ? "am" : "pm"}`;
/** Open or not, by the clock in London. */
export function now() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value])), d = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), h = +p.hour, [a, b] = HOURS[d];
  return h >= a && h < b ? `Open now, until ${say(b)}` : h < a ? `Opens today at ${say(a)}` : `Opens tomorrow at ${say(HOURS[(d + 1) % 7][0])}`;
}
