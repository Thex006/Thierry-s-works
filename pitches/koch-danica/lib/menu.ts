/* What they sell and what it costs, from cukraszda.net. */
export type Torte = { id: string; name: string; what: string; slices: number; price: number; color: string };
export const TORTES: Torte[] = [
  { id: "millennium", name: "Millennium", what: "dió, tojáshab, kávékrém", slices: 16, price: 15840, color: "#b98a56" },
  { id: "szatmari", name: "Szatmári szilva", what: "aszalt szilva, dió, csokis krém", slices: 12, price: 11400, color: "#6d2f52" },
  { id: "csoki", name: "Különleges csokoládé", what: "saját recept", slices: 16, price: 19200, color: "#4a2113" },
  { id: "eper", name: "Tejszínes eper", what: "eper és tejszín", slices: 12, price: 10560, color: "#d8323f" },
  { id: "malna", name: "Málnás joghurt", what: "málna, joghurt, tejszín", slices: 12, price: 11400, color: "#ef8fa3" },
  { id: "turo", name: "Túrókrém gyümölccsel", what: "könnyű, gyümölcs a tetején", slices: 20, price: 19000, color: "#f3e2b8" },
  { id: "sacher", name: "Sacher", what: "kakaó, baracklekvár, marcipán", slices: 16, price: 13600, color: "#7a3a1c" },
  { id: "inyenc", name: "Ínyenc mester", what: "gesztenye, csoki, konyakmeggy", slices: 12, price: 11400, color: "#94592e" },
];
export const ft = (n: number) => `${n.toLocaleString("hu-HU")} Ft`;

/** Enough whole tortes for everyone: takes from the chosen ones in turn, and at the end the one that leaves the least over. */
export function enough(guests: number, ids: string[]) {
  const t = TORTES.filter((x) => ids.includes(x.id)); const n: Record<string, number> = {}; let sum = 0;
  if (!t.length) return { n, slices: 0, price: 0 };
  for (let i = 0; sum < guests; i++) { const left = guests - sum, fits = t.filter((x) => x.slices >= left).sort((a, b) => (n[a.id] ?? 0) - (n[b.id] ?? 0) || a.slices - b.slices); const x = i >= t.length && fits.length ? fits[0] : t[i % t.length]; n[x.id] = (n[x.id] ?? 0) + 1; sum += x.slices; }
  return { n, slices: sum, price: t.reduce((s, x) => s + (n[x.id] ?? 0) * x.price, 0) };
}

export const CARD: [string, string, [string, string][]][] = [
  ["Sütemények", "darabja", [["Krémes", "620 Ft"], ["Óbudai krémes", "750 Ft"], ["Francia krémes", "750 Ft"], ["Meggyes pite", "620 Ft"], ["Almás pite", "550 Ft"], ["Rákóczi túrós", "850 Ft"], ["Eredeti Rigó Jancsi", "990 Ft"], ["Isler-linzer karika", "800 Ft"], ["Kesudiós arany tallér", "520 Ft"]]],
  ["Teasütemény", "kilója", [["Mandulás makron", "9500 Ft"], ["Párizsi tea sütemény", "9300 Ft"], ["Zserbó", "8800 Ft"], ["Néró", "8800 Ft"], ["Barackos papucs", "7400 Ft"], ["Kis linzer", "6500 Ft"]]],
  ["Pogácsa", "kilója", [["Túrós", "7400 Ft"], ["Burgonyás", "7400 Ft"], ["Tepertős", "7400 Ft"], ["Dupla sajtos", "7400 Ft"], ["Sajtos stangli", "8800 Ft"], ["Töltött sajtos", "9900 Ft"]]],
  ["Fagylalt", "gombóca 520 Ft", [["Óbudai Álom", "fehércsoki, őszibarack, málna"], ["Millennium", "kávé, pirított dió"], ["Magyar Fantázia", "marcipán, csoki, karamell"], ["Citrom", ""]]],
];
