import { redirect } from "next/navigation";
import { Checkout } from "@/components/app/Checkout";
import { currentUser } from "@/lib/auth";
import { getPlan } from "@/lib/plans";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ plan?: string; interval?: string; next?: string }> }) {
  const sp = await searchParams;
  const user = await currentUser();
  const here = `/checkout?plan=${sp.plan ?? "studio"}&interval=${sp.interval ?? "year"}${sp.next ? `&next=${encodeURIComponent(sp.next)}` : ""}`;
  if (!user) redirect(`/signup?next=${encodeURIComponent(here)}`);
  const plan = getPlan(sp.plan);
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/app";
  return <Checkout planId={plan.id === "free" ? "studio" : plan.id} initialInterval={sp.interval === "month" ? "month" : "year"} next={next} email={user.email} />;
}
