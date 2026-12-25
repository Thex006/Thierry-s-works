/** Example pieces for the hire list. Scans from Poly Haven, not the shop's own stock. */
export const PROPS = [
  ["pot2", "Brass pot", "kitchen"], ["pan", "Brass pan", "kitchen"], ["jug", "Flowered jug", "kitchen"], ["bowl", "Wooden bowl", "kitchen"], ["board", "Bread board", "kitchen"], ["basket2", "Laundry basket", "kitchen"],
  ["lantern", "Storm lantern", "ship"], ["compass", "Ship’s compass", "ship"], ["glasses", "Binoculars", "ship"], ["chest", "Sea chest", "ship"], ["ship", "Model ship", "ship"], ["case", "Two old cases", "ship"],
  ["candelabra", "Candelabra", "study"], ["bust", "Marble bust", "study"], ["mantel", "Mantel clock", "study"], ["books", "Row of old books", "study"], ["lamp", "Oil lamp", "study"], ["camera", "Film camera", "study"],
] as const;
export type Prop = (typeof PROPS)[number][0];
export const SETS = [["kitchen", "A kitchen"], ["ship", "A ship"], ["study", "A study"]] as const;
