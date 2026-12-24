import frames from "./frames.json";

/** Every fact here comes from lacygallery.co.uk or the owner's published interview with TAT London. */
export type FrameId = keyof typeof frames;
export const FRAMES = frames as Record<FrameId, { w: number; h: number; hole: number[] }>;

export const shop = {
  phone: "020 7229 6340",
  tel: "tel:+442072296340",
  address: "203 Westbourne Grove, London W11 2SB",
  map: "https://www.google.com/maps/search/?api=1&query=Lacy+Gallery+203+Westbourne+Grove+London+W11+2SB",
  hours: [
    ["Thursday", "10am to 5pm"],
    ["Friday", "10am to 5pm"],
    ["Saturday", "10am to 4pm"],
  ],
};

export const stops = [
  { title: "Around 1,000 frames in stock", text: "Antique, vintage and second hand. Turnover is rapid, so the walls are never the same twice." },
  { title: "Found across three regions", text: "The stock comes from all over the UK, Europe and America." },
  { title: "Bought by people who look closely", text: "Artists, museums, dealers and collectors all buy their frames here." },
  { title: "Seen on set", text: "Frames go out on hire for fashion shoots and shows, and have been props in adverts and many films." },
];

export const story = [
  { when: "1960", text: "Colin Lacy starts with half a market stall on Golborne Road." },
  { when: "Late 1960s", text: "A whole stall on Portobello Road, then a shared shop." },
  { when: "1974", text: "A 21 year lease on a shop in Ledbury Road." },
  { when: "Today", text: "Colin's son David Lacy runs the yellow shop on Westbourne Grove." },
];

export const services = [
  { title: "Adjust", text: "Found the right frame in the wrong size? It can be altered to fit your picture." },
  { title: "Restore", text: "Frames that have had a hard life can be repaired." },
  { title: "Gild", text: "Gilding can be renewed where it has worn away." },
  { title: "Mount and fit", text: "Your picture mounted, fitted and ready to hang." },
];

export const art = [
  { id: "moon", alt: "Framed painting of a crescent moon over a deep blue field" },
  { id: "dance", alt: "Framed painting of dancers in blue and white" },
  { id: "swan", alt: "Framed picture of a blue swan with a patterned border" },
  { id: "apples", alt: "Framed still life of red apples on white cloth" },
  { id: "musicians", alt: "Framed painting of three musicians with a double bass" },
  { id: "clouds", alt: "Framed painting of white clouds in a pale sky" },
  { id: "interior", alt: "Framed painting of a seated woman in a bright interior" },
  { id: "umbrella", alt: "Framed print of a figure with an umbrella" },
  { id: "sun", alt: "Framed painting of a low sun over dark water" },
  { id: "lobster", alt: "Framed drawing of a lobster" },
];

export const press = ["The New York Times", "Financial Times", "The Spectator", "Evening Standard", "House & Garden", "Homes and Gardens", "Antiques Trade Gazette", "Time Out London"];

export const faqs = [
  { q: "Do you make frames?", a: "No. The gallery sells antique, vintage and second hand frames, and can adjust one to fit your picture." },
  { q: "Can I bring my picture with me?", a: "Yes. Seeing the picture inside a real frame is the quickest way to choose. Bring it in while the shop is open." },
  { q: "Can I hire frames for a shoot?", a: "Yes. Frames have been hired for fashion shoots, shows, adverts and films. Call to talk through dates and pieces." },
  { q: "Do you sell paintings too?", a: "Yes. The gallery also shows paintings and works on paper by artists from St Petersburg and Siberia, from the 1950s onward." },
  { q: "When are you open?", a: "Thursday and Friday from 10am to 5pm, and Saturday from 10am to 4pm. Artists' work can be seen by appointment." },
  { q: "Which station is closest?", a: "Notting Hill Gate or Westbourne Park. Buses 7, 23, 27, 28, 31, 70 and 328 stop nearby." },
];
