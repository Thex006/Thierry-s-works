/** Biggest sizes in cm: under the seat, and the larger cabin bag. From Which?, 9 December 2026. */
export const airlines = [
  { name: "Ryanair", small: [40, 30, 20], big: [55, 40, 20], pays: true },
  { name: "Wizz Air", small: [40, 30, 20], big: [55, 40, 23], pays: true },
  { name: "easyJet", small: [45, 36, 20], big: [56, 45, 25], pays: true },
  { name: "British Airways", small: [40, 30, 15], big: [56, 45, 25], pays: false },
] as const;
export const presets = [["Viandi alapméret", [55, 40, 20]], ["Viandi kinyitva", [55, 40, 23]], ["Kis hátizsák", [40, 30, 20]]] as const;

/** How many cm the bag is over the limit, however it is turned. 0 means it fits. */
export function over(bag: readonly number[], max: readonly number[]) {
  const a = [...bag].sort((x, y) => y - x), b = [...max].sort((x, y) => y - x);
  return Math.max(0, ...a.map((v, i) => v - b[i]));
}
export const colours = [["Sárga", "#ecaa00"], ["Piros", "#a5161a"], ["Kék", "#16477f"], ["Zöld", "#1f5b47"], ["Fekete", "#1b1c20"]] as const;
