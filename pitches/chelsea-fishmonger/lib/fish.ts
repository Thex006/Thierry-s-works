/** What the shop's kind of counter holds. `on` is one digit a month, January first. `each` is a rough amount for one person. */
export type Fish = { id: string; name: string; pic: string; w: number; h: number; span: number; on: string; unit: string; each: number; say: (n: number) => string; tip: string };
const count = (one: string, many: string) => (n: number) => `${n} ${n === 1 ? one : many}`;
const grams = (what: string) => (g: number) => `${g >= 1000 ? `${(g / 1000).toLocaleString("en-GB", { maximumFractionDigits: 2 })} kg` : `${g} g`} of ${what}`;
export const FISH: Fish[] = [
  { id: "mackerel", name: "Mackerel", pic: "mackerel", w: 700, h: 225, span: 3, on: "111000111111", unit: "fish", each: 1, say: count("whole mackerel", "whole mackerel"), tip: "One each. Hot grill, a few minutes a side." },
  { id: "bass", name: "Sea bass", pic: "bass", w: 1069, h: 391, span: 4, on: "000001111110", unit: "g", each: 400, say: grams("whole sea bass"), tip: "One big fish feeds two. Roast it whole." },
  { id: "dory", name: "John Dory", pic: "dory", w: 700, h: 344, span: 3, on: "100111111111", unit: "g", each: 180, say: grams("John Dory fillets"), tip: "The dark spot is said to be St Peter's thumbprint." },
  { id: "turbot", name: "Turbot", pic: "plaice", w: 700, h: 391, span: 3, on: "000000001111", unit: "g", each: 250, say: grams("turbot on the bone"), tip: "Rex's favourite, with a glass of Sancerre or Chablis." },
  { id: "bream", name: "Bream", pic: "bream", w: 700, h: 305, span: 3, on: "000111111100", unit: "fish", each: 1, say: count("whole bream", "whole bream"), tip: "One small fish each, baked with lemon." },
  { id: "sole", name: "Dover sole", pic: "sole", w: 700, h: 209, span: 3, on: "000000011111", unit: "fish", each: 1, say: count("Dover sole, skinned", "Dover sole, skinned"), tip: "One each. Ask them to skin it for you." },
  { id: "sardines", name: "Cornish sardines", pic: "sardine", w: 700, h: 216, span: 2, on: "110000111111", unit: "fish", each: 4, say: count("sardine", "sardines"), tip: "Four each, straight on the barbecue." },
  { id: "monkfish", name: "Monkfish", pic: "monk", w: 701, h: 252, span: 3, on: "111111111111", unit: "g", each: 180, say: grams("monkfish tail"), tip: "Firm enough for curries and skewers." },
  { id: "scallops", name: "Scallops", pic: "scallop", w: 701, h: 684, span: 2, on: "111111111111", unit: "pieces", each: 4, say: count("scallop", "scallops"), tip: "Four each. A minute a side, no more." },
  { id: "oysters", name: "Oysters", pic: "oyster", w: 700, h: 367, span: 2, on: "111100001111", unit: "pieces", each: 6, say: count("oyster", "oysters"), tip: "Half a dozen each. Ask them to open them." },
  { id: "squid", name: "Squid", pic: "squid", w: 700, h: 189, span: 3, on: "000000111100", unit: "g", each: 200, say: grams("squid"), tip: "Very fast or very slow, nothing in between." },
  { id: "cuttlefish", name: "Cuttlefish", pic: "cuttle", w: 700, h: 302, span: 2, on: "110011111111", unit: "g", each: 200, say: grams("cuttlefish"), tip: "Ask for the ink, it makes a black risotto." },
  { id: "lobster", name: "Lobster", pic: "lobster", w: 701, h: 367, span: 3, on: "000111100000", unit: "halves", each: 0.5, say: (n) => (n === 0.5 ? "half a lobster" : `${Math.ceil(n)} ${Math.ceil(n) === 1 ? "lobster" : "lobsters"}`), tip: "Half a lobster each, with butter and chips." },
];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const DAYS = ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const TEL = "tel:+442075899432", PHONE = "020 7589 9432";
