import Link from "next/link";
import { CreditCard } from "@phosphor-icons/react/dist/ssr";
import { currentUser, userPlan } from "@/lib/auth";
import { q } from "@/lib/db";
import { euro, getPlan } from "@/lib/plans";
import { Pricing } from "@/components/marketing/Pricing";
import { CancelButton } from "@/components/app/CancelButton";

export const metadata = { title: "Plan and billing" };

type Inv = { number: string; plan: string; billing_interval: string; amount_cents: number; status: string; created_at: string };

export default async function Billing() {
  const user = (await currentUser())!;
  const { plan, sub } = await userPlan(user.id);
  const invoices = await q<Inv>("select number, plan, billing_interval, amount_cents, status, created_at from invoices where user_id = $1 order by created_at desc", [user.id]);
  const date = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="mx-auto max-w-[1200px]">
      <h1 className="text-[40px] font-semibold leading-none tracking-[-0.03em]">Plan and billing</h1>

      <div className="mt-8 grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[24px] bg-white p-6 shadow-[inset_0_0_0_1px_var(--color-line)]">
          <p className="text-sm text-ink-3">Current plan</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight">{plan.name}</p>
          {sub ? (
            <>
              <p className="mt-2 text-ink-2">
                {euro(sub.billing_interval === "year" ? plan.yearly * 1200 : plan.monthly * 100)} per {sub.billing_interval}.{" "}
                {sub.status === "canceling" ? <span className="font-semibold text-[#b42318]">Ends on {date(sub.current_period_end)}</span> : <>Renews on {date(sub.current_period_end)}</>}
              </p>
              <div className="mt-6"><CancelButton canceling={sub.status === "canceling"} /></div>
            </>
          ) : (
            <p className="mt-2 text-ink-2">Free while you build. Choose a plan below when you are ready to publish.</p>
          )}
        </div>
        <div className="rounded-[24px] bg-white p-6 shadow-[inset_0_0_0_1px_var(--color-line)]">
          <p className="text-sm text-ink-3">Payment method</p>
          {sub ? (
            <div className="mt-3 flex items-center gap-3">
              <span className="grid h-10 w-14 place-items-center rounded-lg bg-ink text-white"><CreditCard size={22} /></span>
              <div>
                <p className="font-semibold">{sub.card_brand} ending {sub.card_last4}</p>
                <p className="text-sm text-ink-3">Test card, no money moves</p>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-ink-2">No card on file.</p>
          )}
        </div>
      </div>

      <h2 className="mt-14 text-2xl font-semibold tracking-tight">{sub ? "Change plan" : "Choose a plan"}</h2>
      <div className="mt-6"><Pricing signedIn currentPlan={plan.id} /></div>

      <h2 className="mt-14 text-2xl font-semibold tracking-tight">Invoices</h2>
      {invoices.length === 0 ? (
        <p className="mt-4 text-ink-2">No invoices yet.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-[20px] bg-white shadow-[inset_0_0_0_1px_var(--color-line)]">
          <table className="w-full min-w-[560px] text-left text-[15px]">
            <thead className="text-sm text-ink-3">
              <tr>{["Number", "Date", "Plan", "Amount", "Status", ""].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.number} className="border-t border-line">
                  <td className="px-5 py-4 font-semibold">{i.number}</td>
                  <td className="px-5 py-4">{date(i.created_at)}</td>
                  <td className="px-5 py-4">{getPlan(i.plan).name}, {i.billing_interval === "year" ? "yearly" : "monthly"}</td>
                  <td className="px-5 py-4">{euro(i.amount_cents)}</td>
                  <td className="px-5 py-4"><span className="rounded-full bg-[#e8f7ef] px-2.5 py-1 text-xs font-semibold text-[#0d6b3a]">Paid</span></td>
                  <td className="px-5 py-4 text-right"><Link href={`/app/billing/invoice/${i.number}`} className="font-semibold text-cobalt hover:underline">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
