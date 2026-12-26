/** The colours a visitor can have the car painted in. css for the page, rgb (linear) for the car. */
export const PAINTS = [
  { id: "tangerine", name: "Tangerine", css: "#e4571b", rgb: [0.76, 0.088, 0.008] },
  { id: "red", name: "Pillar box", css: "#b3121a", rgb: [0.46, 0.006, 0.009] },
  { id: "mustard", name: "Mustard", css: "#e0a21a", rgb: [0.72, 0.34, 0.008] },
  { id: "green", name: "Dark green", css: "#12442c", rgb: [0.006, 0.058, 0.024] },
  { id: "blue", name: "Sea blue", css: "#1c5f93", rgb: [0.012, 0.115, 0.29] },
  { id: "cream", name: "Cream", css: "#e9dfc3", rgb: [0.72, 0.64, 0.45] },
];
/** What the page tells the film: the paint and the letters on the number plate. */
export const wish = { paint: 0, plate: "HAREFIELD" };
export const EVENT = "wish";
export function setPaint(i: number) { wish.paint = i; const r = document.documentElement.style; r.setProperty("--paint", PAINTS[i].css); r.setProperty("--on-paint", i === 2 || i === 5 ? "#17191b" : "#fff"); dispatchEvent(new Event(EVENT)); }
export function setPlate(s: string) { wish.plate = s.toUpperCase().replace(/[^A-Z0-9 ]/g, "").slice(0, 9); dispatchEvent(new Event(EVENT)); }
