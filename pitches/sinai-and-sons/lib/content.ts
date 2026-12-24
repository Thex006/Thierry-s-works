export const shop = {
  name: "Sinai and Sons",
  email: "mail@sinaiandsons.com",
  phone: ["020 7221 1199", "tel:+442072211199"] as const,
  address: "170 Kensington Church Street, London W8 4BN",
  map: "https://www.google.com/maps/search/?api=1&query=170+Kensington+Church+Street+London+W8+4BN",
};

export const stops = [
  { title: "Bronzes sign the base", text: "Run a light along the edge. The sculptor's name is often cut there, with the foundry's stamp close by." },
  { title: "Clocks sign inside", text: "The name on the dial is often the shop that sold it. For the maker, open the back and look at the movement." },
  { title: "Vases sign the foot", text: "Turn it over. Factory marks, model numbers and painters' initials are usually hidden underneath." },
  { title: "Marbles sign the back", text: "Look behind the shoulder. Many sculptors cut their name and the year where a visitor would never see it." },
];

type Kind = { id: string; name: string; shots: string[] };
export const kinds: Kind[] = [
  { id: "bronze", name: "Bronze", shots: ["The whole piece from the front", "The back", "Any name along the edge of the base", "The foundry stamp, close up", "The underside, with its bolts"] },
  { id: "ceramic", name: "Ceramics", shots: ["The whole piece from the front", "The other side", "Every mark under the foot", "The rim, lit from the side", "Any chip, crack or repair"] },
  { id: "glass", name: "Glass", shots: ["The whole piece against a window", "The same view in the dark, with a torch inside", "Any signature, often near the foot", "The base from below", "The rim, close up"] },
  { id: "clock", name: "Clock", shots: ["The whole clock from the front", "The dial, close up", "The back, with its door open", "Any name or number on the movement", "The pendulum and key, if you have them"] },
  { id: "furniture", name: "Furniture", shots: ["The whole piece from the front", "The back, pulled away from the wall", "A drawer, out and turned over", "Any stamp, label or lock plate", "A corner where the veneer has worn"] },
  { id: "enamel", name: "Enamel", shots: ["The whole piece from the front", "The other side", "The base and any mark", "The finest detail, close up", "Any chip, lit from the side"] },
  { id: "silver", name: "Silver", shots: ["The whole piece from the front", "All the hallmarks, in one sharp photo", "Any crest or engraving", "The underside", "Any dent, split or repair"] },
];

export const mailto = (subject: string, body: string) => `mailto:${shop.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
