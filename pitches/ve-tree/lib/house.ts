export const TEL = "tel:+17149970903", NUM = "714-997-0903", ED = "Ed@vetreeservice.com", VIC = "Vic@vetreeservice.com", JOHN = "John@vetreeservice.com", MAP = "https://www.google.com/maps/search/?api=1&query=V%26E+Tree+Service+2425+N+Batavia+St+Orange+CA+92865";
export const mail = (to: string, subject: string, body = "") => `mailto:${to}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
/** What they do, in their own order of size: name, what it means. */
export const WORK: [string, string][] = [
  ["Trimming and pruning", "One tree in the yard, or every tree on the street."],
  ["Crown cleaning", "Dead, broken and crossing branches come out."],
  ["Crown raising", "Lower branches go, so people, cars and light get under."],
  ["Crown thinning", "Wind passes through instead of pushing the tree over."],
  ["Crown restoration", "For trees that were cut badly, or beaten up by a storm."],
  ["Tree removal", "Brought down in pieces, and hauled away."],
  ["Stump grinding", "Below the grass, so you can plant there again."],
  ["Planting and landscaping", "The next tree, plus clean up around it."],
  ["Yearly trimming", "We keep the calendar. Your trees stay in shape."],
  ["Health checks and arborist reports", "In writing, from certified arborists on our own staff."],
];
/** How many years a tree needs for each inch of thickness. */
export const KINDS: [string, number][] = [["Sycamore", 4], ["Liquidambar (sweetgum)", 4], ["American elm", 4], ["Silver maple", 3], ["White ash", 5], ["Red oak", 4], ["White oak", 5], ["Cottonwood", 2], ["Ginkgo", 2.5], ["Ornamental pear", 3]];
