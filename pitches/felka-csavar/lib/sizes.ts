/** Metric sizes: spanner, Allen key, hole to pass through, hole to tap a thread, head height, thread step (mm). */
export const METRIC = {
  M3: { d: 3, key: 5.5, allen: 2.5, pass: 3.4, tap: 2.5, k: 2, p: 0.5 }, M4: { d: 4, key: 7, allen: 3, pass: 4.5, tap: 3.3, k: 2.8, p: 0.7 }, M5: { d: 5, key: 8, allen: 4, pass: 5.5, tap: 4.2, k: 3.5, p: 0.8 },
  M6: { d: 6, key: 10, allen: 5, pass: 6.6, tap: 5, k: 4, p: 1 }, M8: { d: 8, key: 13, allen: 6, pass: 9, tap: 6.8, k: 5.3, p: 1.25 }, M10: { d: 10, key: 17, allen: 8, pass: 11, tap: 8.5, k: 6.4, p: 1.5 },
  M12: { d: 12, key: 19, allen: 10, pass: 13.5, tap: 10.2, k: 7.5, p: 1.75 }, M16: { d: 16, key: 24, allen: 14, pass: 17.5, tap: 14, k: 10, p: 2 },
} as const;
/** Chipboard screws: head, bit, rough hole to start in soft wood. */
export const WOOD = {
  "3": { d: 3, head: 6, bit: "PZ1", start: 2, p: 1.35 }, "3,5": { d: 3.5, head: 7, bit: "PZ2", start: 2, p: 1.6 }, "4": { d: 4, head: 8, bit: "PZ2", start: 2.5, p: 1.8 }, "4,5": { d: 4.5, head: 9, bit: "PZ2", start: 3, p: 2 }, "5": { d: 5, head: 10, bit: "PZ2", start: 3, p: 2.2 }, "6": { d: 6, head: 12, bit: "PZ3", start: 4, p: 2.6 },
} as const;
export type Kind = "hex" | "allen" | "wood";
export const KINDS: Record<Kind, { name: string; list: string }> = { hex: { name: "Hatlapfejű", list: "Hatlapfejű csavar" }, allen: { name: "Imbusz", list: "Imbuszcsavar" }, wood: { name: "Pozdorjacsavar", list: "Pozdorjacsavar" } };
export const LENGTHS = [10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100];
export const hu = (n: number) => String(n).replace(".", ",");

export const GOODS: [string, string, string][] = [
  ["hatlapu", "Hatlapfejű csavar", "Normál, horganyzott"], ["inox", "Rozsdamentes csavar", "Kültérre, nedves helyre"], ["pozdorja", "Pozdorjacsavar", "Fához, bútorlaphoz"], ["imbusz", "Imbuszcsavar", "Belső hatszögű fejjel"],
  ["htl", "Nagy szilárdságú csavar", "Htl. acél, nagy terhelésre"], ["tocsavar", "Fa-fémmenetű csavar", "Egyik vége fába, a másik anyába"], ["anya", "Anya", "Metrikus menettel"], ["alatet", "Alátét", "Hogy a fej ne nyomódjon be"],
  ["tipli", "Műanyag tipli", "Falba, csavar alá"], ["dubel", "Acéldübel", "Betonba, nehéz dologhoz"], ["furo", "Acélfúró", "Fémhez, hengeres szárral"], ["sds", "Betonfúró", "Normál és SDS szárral"],
];
