export type Dish = { key: string; name: string; short: string; price?: number; words: string; photo: string; veg?: boolean; tall: number; dome: number; pitch: number; size: number };
/** Facts from dreamxian.co.uk and its menu PDF, copied 24 December 2026. tall, dome, pitch and size only shape the plate. */
export const dishes: Dish[] = [
  { key: "biang", name: "Noodles pulled by hand, by the Tower of London", short: "BiangBiang noodles", price: 15.2, words: "Wide BiangBiang noodles with pork, tomato and egg sauce and chilli oil.", photo: "biangbiang noodles in a blue and white bowl", tall: 0.05, dome: 0.03, pitch: 54, size: 1.05 },
  { key: "liangpi", name: "Xi'an liangpi", short: "Liangpi noodles", price: 9.8, veg: true, words: "Traditional Xi'an noodles, served cold.", photo: "cold liangpi noodles with chilli oil and cucumber", tall: 0.05, dome: 0.09, pitch: 46, size: 1 },
  { key: "steam", name: "Xi'an steamed dumplings", short: "Steamed dumplings (3)", price: 6.5, words: "Three to a portion, filled with pork, green cabbage and spring onion.", photo: "steamed dumplings in a bamboo steamer", tall: 0.13, dome: 0.03, pitch: 56, size: 0.95 },
  { key: "dapanji", name: "Hand-pulled noodles, Xinjiang style", short: "Xinjiang style noodles", price: 15.2, words: "£15.20 for one person, or £24.80 for two to share.", photo: "Xinjiang chicken with chillies and potato", tall: 0.05, dome: 0.05, pitch: 50, size: 1.08 },
  { key: "ganmian", name: "Chef Guirong Wei", short: "Meet the chef", words: "Her grandmother taught her to pull noodles. She left home for Xi'an at 13, became a head chef there and came to London in 2008. You may know her from Chef's Table: Noodles on Netflix.", photo: "a plate of Shaanxi noodles with cucumber", tall: 0.05, dome: 0.1, pitch: 80, size: 0.98 },
  { key: "mapo", name: "Mapo tofu", short: "Mapo tofu", price: 11.8, veg: true, words: "Soft tofu in a hot red sauce. Steamed rice is £3.50.", photo: "mapo tofu in a white dish", tall: 0.05, dome: 0, pitch: 82, size: 1.05 },
  { key: "soup", name: "Hand-pulled noodles in beef broth", short: "Beef broth noodles", price: 13.8, words: "With sliced beef and fresh coriander.", photo: "hand-stretched noodles in broth with coriander", tall: 0.17, dome: 0, pitch: 48, size: 1 },
  { key: "kungpao", name: "Kung Pao chicken", short: "Kung Pao chicken", price: 15.8, words: "With peanuts. The king prawn version is £19.80.", photo: "Kung Pao chicken in a white bowl", tall: 0.18, dome: 0.05, pitch: 60, size: 0.9 },
  { key: "edamame", name: "Edamame beans", short: "Edamame", price: 6.4, veg: true, words: "Something to pick at while the noodles are pulled.", photo: "edamame on a blue plate", tall: 0.04, dome: 0.04, pitch: 78, size: 0.98 },
];
export const N = dishes.length;
export const CHEF = dishes.findIndex((d) => !d.price);
export const shop = {
  email: "info@dreamxian.co.uk",
  phone: ["020 8143 3966", "tel:+442081433966"] as const,
  address: "Unit 2A, Tower Place, EC3R 5BU",
  map: "https://www.google.com/maps/search/?api=1&query=Dream+Xi%27an+Tower+Place+London+EC3R+5BU",
};
export const money = (n: number) => `£${n.toFixed(2)}`;
export type Order = Record<string, number>;
export const total = (o: Order) => dishes.reduce((s, d) => s + (d.price ?? 0) * (o[d.key] ?? 0), 0);
export const count = (o: Order) => Object.values(o).reduce((a, b) => a + b, 0);
export function mailto(o: Order, people: number) {
  const list = dishes.filter((d) => o[d.key]).map((d) => `${o[d.key]} x ${d.short}, ${money(d.price! * o[d.key])}`);
  const body = [
    "Hello,", "", `Could we have a table for ${people}?`, "Day: ", "Time: ", "Name: ", "Phone: ",
    ...(list.length ? ["", "We'd like to order:", ...list, `Total ${money(total(o))}`] : []), "", "Thank you",
  ].join("\r\n");
  return `mailto:${shop.email}?subject=${encodeURIComponent(`Table for ${people}`)}&body=${encodeURIComponent(body)}`;
}
