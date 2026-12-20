export type PlanId = "free" | "starter" | "studio" | "agency";
export type Interval = "month" | "year";

export type Plan = {
  id: PlanId;
  name: string;
  blurb: string;
  monthly: number; // euros per month, billed monthly
  yearly: number; // euros per month, billed yearly
  sites: number; // published sites allowed (Infinity for agency)
  drafts: number;
  badge: boolean; // "Made with Plinth" badge on published sites
  features: string[];
};

export const PLANS: Plan[] = [
  {
    id: "free",
    name: "Sketch",
    blurb: "Build and preview as much as you like",
    monthly: 0,
    yearly: 0,
    sites: 0,
    drafts: 2,
    badge: true,
    features: ["2 draft sites", "Every template", "Full editor and phone preview", "Shareable preview link"],
  },
  {
    id: "starter",
    name: "Starter",
    blurb: "One business, live on the web",
    monthly: 9,
    yearly: 7,
    sites: 1,
    drafts: 5,
    badge: true,
    features: ["1 published site", "Contact form inbox", "Visitor count", "Free plinth.site address"],
  },
  {
    id: "studio",
    name: "Studio",
    blurb: "For owners who want the full kit",
    monthly: 24,
    yearly: 19,
    sites: 5,
    drafts: 20,
    badge: false,
    features: ["5 published sites", "No Plinth badge", "Connect your own domain", "Priority support by email"],
  },
  {
    id: "agency",
    name: "Agency",
    blurb: "Build sites for your clients",
    monthly: 59,
    yearly: 49,
    sites: 1000,
    drafts: 1000,
    badge: false,
    features: ["Unlimited published sites", "Hand a site over to a client", "No Plinth badge", "Everything in Studio"],
  },
];

export function getPlan(id: string | null | undefined): Plan {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

export function priceCents(plan: Plan, interval: Interval): number {
  return interval === "year" ? plan.yearly * 12 * 100 : plan.monthly * 100;
}

export function euro(cents: number): string {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);
}
