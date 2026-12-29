export const TEL = "tel:+16509697663", NUM = "650-969-7663", BOX = "info@cosmosroofing.com", MAP = "https://www.google.com/maps/search/?api=1&query=Cosmos+Roofing+2541+Leghorn+St+Mountain+View+CA+94043";
export const mail = (subject: string, body = "") => `mailto:${BOX}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
/** The roofs you can try on the house: name, how long, what to know, what it looks like. */
export const ROOFS: { name: string; fact: string; more: string; alt: string }[] = [
  { name: "Tile", fact: "50 to 100 years, or more", more: "Clay or concrete. There are light versions too, for houses that were not built to carry the heavy ones.", alt: "The house with a red clay tile roof" },
  { name: "Cedar shake", fact: "Class A fire retardant", more: "Real split cedar, treated so fire has a hard time with it. No two pieces are the same.", alt: "The house with a brown cedar shake roof" },
  { name: "Composition shingle", fact: "Maker’s guarantee from 30 years to lifetime", more: "The one most houses wear. Ask us about cool roof shingles, they send the sun’s heat back.", alt: "The house with a dark grey shingle roof" },
  { name: "Stone coated steel", fact: "Light, and you can walk on it", more: "Steel with crushed stone on top. It can look like tile, shake or shingle.", alt: "The house with a green stone coated steel roof" },
];
export const TOWNS = ["Atherton", "Belmont", "Burlingame", "Campbell", "Cupertino", "Hillsborough", "Los Altos", "Los Gatos", "Menlo Park", "Monte Sereno", "Mountain View", "Palo Alto", "Portola Valley", "San Carlos", "San Jose", "San Mateo", "Santa Clara", "Saratoga", "Sunnyvale", "Woodside"];
