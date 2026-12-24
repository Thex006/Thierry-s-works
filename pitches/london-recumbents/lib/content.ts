export const biz = {
  email: "recumbents@aol.com",
  mail: "mailto:recumbents@aol.com?subject=Party%20booking",
};

export type ParkId = "dulwich" | "battersea";
export const parks: Record<ParkId, { name: string; phone: string; tel: string; address: string; lap: string; solo: number; duo: number; trains: string; img: string; alt: string }> = {
  dulwich: { name: "Dulwich Park", phone: "020 8299 6636", tel: "tel:+442082996636", address: "Rangers Yard, College Road, SE21 7BQ", lap: "Just over 1 mile", solo: 15, duo: 30, trains: "North Dulwich or West Dulwich", img: "/park/recumbent.webp", alt: "A rider lying back on a red recumbent trike beside a willow tree" },
  battersea: { name: "Battersea Park", phone: "020 7228 6843", tel: "tel:+442072286843", address: "Carriage Drive North, SW11 4NJ", lap: "1.8 miles", solo: 17, duo: 34, trains: "Battersea Park or Queenstown Road", img: "/park/avenue.webp", alt: "Yellow Banana bikes on the tree lined Carriage Drive in Battersea Park" },
};

export const stops = [
  { title: "Lie back", text: "The seat is slung low between two big wheels, so there is nothing to balance." },
  { title: "Feet out front", text: "The pedals sit ahead of the front wheel. Push, and off you go." },
  { title: "Hands by your sides", text: "One grip on each side, right where your hands fall." },
  { title: "Three sizes of Banana", text: "Green for about 4 to 6, yellow for about 6 to 12, and red from 11 upwards, grown ups included." },
];

export type BikeId = "mini" | "banana" | "adult" | "robin" | "tri1" | "nihola" | "tandem" | "bike" | "kids";
export const riders: { id: string; label: string; hint: string; img: BikeId; bike: string; duo: boolean; alt: string }[] = [
  { id: "little", label: "Child, about 4 to 6", hint: "Mini Banana bike", bike: "Mini Banana bike", img: "mini", duo: false, alt: "Green mini Banana bike with yellow wheels" },
  { id: "child", label: "Child, about 6 to 12", hint: "Banana bike", bike: "Banana bike", img: "banana", duo: false, alt: "Yellow Banana bike" },
  { id: "big", label: "Anyone, 11 upwards", hint: "Adult Banana bike", bike: "Adult Banana bike", img: "adult", duo: false, alt: "Red adult Banana bike" },
  { id: "classic", label: "Prefers a normal bike", hint: "All sizes", bike: "Bike in the right size", img: "bike", duo: false, alt: "Red step through bike" },
  { id: "tots", label: "Up to two under 7s and a driver", hint: "Nihola bucket bike", bike: "Nihola bucket bike", img: "nihola", duo: true, alt: "Bucket bike with a red box between the front wheels" },
  { id: "pair", label: "Two riders, one bike", hint: "Tandem, adult steering", bike: "Tandem", img: "tandem", duo: true, alt: "White tandem" },
];

export const everyone = [
  { img: "sidebyside", name: "Side by side", who: "Driver over 18", alt: "Red side by side trike with a padded seat" },
  { img: "duet", name: "Duet wheelchair bike", who: "Driver over 18", alt: "Bike with a wheelchair seat at the front" },
  { img: "tri1", name: "Tri 1 trike", who: "13 upwards", alt: "Red adult trike" },
  { img: "robin", name: "Robin trike", who: "Ages 3 to 11", alt: "Blue child's trike" },
];
