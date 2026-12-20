import { notFound } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { euro, getPlan } from "@/lib/plans";
import { Logo } from "@/components/marketing/Logo";
import { PrintButton } from "@/components/app/PrintButton";

export default async function Invoice({ params }: { params: Promise<{ number: string }> }) {
  const user = (await currentUser())!;
  const { number } = await params;
  const i = await one<{ number: string; plan: string; billing_interval: string; amount_cents: number; created_at: string }>(
    "select number, plan, billing_interval, amount_cents, created_at from invoices where number = $1 and user_id = $2",
    [number, user.id],
  );
  if (!i) notFound();
  const net = Math.round(i.amount_cents / 1.27);
  return (
    <div className="mx-auto max-w-[760px]">
      <div className="mb-4 flex justify-end print:hidden"><PrintButton /></div>
      <div className="rounded-[24px] bg-white p-8 shadow-[inset_0_0_0_1px_var(--color-line)] md:p-12">
        <div className="flex items-start justify-between">
          <Logo />
          <div className="text-right">
            <p className="text-2xl font-semibold">Invoice</p>
            <p className="text-ink-3">{i.number}</p>
          </div>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-6 text-[15px]">
          <div><p className="text-ink-3">Billed to</p><p className="mt-1 font-semibold">{user.name}</p><p>{user.email}</p></div>
          <div className="text-right"><p className="text-ink-3">Date</p><p className="mt-1 font-semibold">{new Date(i.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p></div>
        </div>
        <table className="mt-10 w-full text-[15px]">
          <tbody>
            <tr className="border-y border-line"><td className="py-4">Plinth {getPlan(i.plan).name}, {i.billing_interval === "year" ? "12 months" : "1 month"}</td><td className="py-4 text-right">{euro(net)}</td></tr>
            <tr><td className="py-2 text-ink-3">VAT 27%</td><td className="py-2 text-right text-ink-3">{euro(i.amount_cents - net)}</td></tr>
            <tr className="border-t border-line text-lg font-semibold"><td className="py-4">Total paid</td><td className="py-4 text-right">{euro(i.amount_cents)}</td></tr>
          </tbody>
        </table>
        <p className="mt-10 text-sm text-ink-3">Demo invoice from a test mode checkout. No money was taken.</p>
      </div>
    </div>
  );
}
