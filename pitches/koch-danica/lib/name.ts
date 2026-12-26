/* The name the visitor writes over the door of the cream slice house. */
let name = "";
const tell = new Set<() => void>();
export const who = {
  get: () => name,
  set: (n: string) => { name = n.replace(/\s+/g, " ").trimStart().slice(0, 14); tell.forEach((f) => f()); },
  on: (f: () => void) => { tell.add(f); return () => { tell.delete(f); }; },
};
