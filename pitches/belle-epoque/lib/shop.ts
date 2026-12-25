export const MAIL = "info@belleepoque.co.uk", MAP = "https://www.google.com/maps/search/?api=1&query=";
/** Upper Street, Monday to Sunday: opens, closes. */
export const HOURS = [[8, 18], [8, 18], [8, 18], [8, 19], [8, 19], [9, 19], [9, 18]] as const;
export const SHOPS = [
  { id: "upper", name: "Upper Street", address: "267 Upper Street, Islington, London N1 2UQ", phone: "020 3621 1570", tel: "tel:+442036211570" },
  { id: "green", name: "Newington Green", address: "37 Newington Green, London N16 9PR", phone: "020 7249 2222", tel: "tel:+442072492222" },
] as const;

/* What each thing contains, from the shop's own website. Wheat is in all of them.
   d dairy, e eggs, s soya, n nuts, m sesame, g beef gelatine or an animal colour */
export const AVOID = [["d", "Dairy"], ["e", "Eggs"], ["s", "Soya"], ["n", "Nuts"], ["m", "Sesame"], ["g", "Not vegetarian"]] as const;
export type Flag = (typeof AVOID)[number][0];
export const RANGE: { id: string; name: string; photo: string; alt: string; items: [string, string][] }[] = [
  { id: "viennoiserie", name: "Viennoiserie", photo: "croissant", alt: "Fresh croissants on a marble counter in morning light", items: [["Croissant", "de"], ["Croissant aux amandes", "den"], ["Pain au chocolat", "des"], ["Almond pain au chocolat", "desn"], ["Pain aux raisins", "de"], ["Cinnamon bun", "de"], ["Brioche", "de"], ["Big brioche", "de"], ["Chouquettes", "de"]] },
  { id: "bread", name: "Bread", photo: "bread", alt: "A round country loaf dusted with flour", items: [["Baguette des champs", ""], ["Pain de campagne", ""], ["Multigrain", "m"], ["Rye sourdough", ""]] },
  { id: "tarts", name: "Tarts", photo: "tart", alt: "A tart covered in raspberries, blackberries and sliced fruit", items: [["Strawberry tart", "des"], ["Mixed berry tart", "des"], ["Baked mixed berry tart", "den"], ["Pear and raspberry tart", "den"], ["Apple and blackberry crumble", "den"], ["Chocolate tart", "desng"], ["Flan custard tart", "de"], ["Lemon meringue tart", "des"]] },
  { id: "cakes", name: "Cakes", photo: "cake", alt: "A chocolate cake covered in sliced strawberries", items: [["Chocolate éclair", "des"], ["Pistachio éclair", "desng"], ["Paris-Brest", "desn"], ["Fraisier", "des"], ["Black Forest gâteau", "desg"], ["Belle Époque gâteau", "desng"], ["Chocoframboise", "desg"], ["Mont Blanc", "desg"], ["Coffee and walnut gâteau", "desng"], ["Salted caramel and spiced apple", "desg"], ["Winter berry cheesecake", "desng"]] },
];
