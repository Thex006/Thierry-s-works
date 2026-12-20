"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, Lock, Flask } from "@phosphor-icons/react";
import { formatCard } from "@/lib/card";
import { euro, getPlan, PLANS, priceCents, type Interval, type PlanId } from "@/lib/plans";
import { Logo } from "@/components/marketing/Logo";

export function Checkout({ planId, initialInterval, next, email }: { planId: PlanId; initialInterval: Interval; next: string; email: string }) {
  const router = useRouter();
  const [pid, setPid] = useState<PlanId>(planId);
  const [interval, setInterval] = useState<Interval>(initialInterval);
  const [card, setCard] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [holder, setHolder] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ msg: string; field?: string } | null>(null);
  const plan = getPlan(pid);
  const total = priceCents(plan, interval);
  const vat = total - Math.round(total / 1.27);

  const fill = () => {
    setCard("4242 4242 4242 4242");
    setExpiry("12 / 29");
    setCvc("123");
    if (!holder) setHolder("Demo Customer");
  };

  return (
    <div className="grid min-h-[100svh] lg:grid-cols-[1fr_1.1fr]">
      <div className="bg-ink px-6 py-8 text-white md:px-16">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Plinth home"><Logo light /></Link>
          <Link href={next} className="flex items-center gap-1 text-sm text-white/60 hover:text-white"><ArrowLeft size={16} /> Back</Link>
        </div>
        <div className="mx-auto max-w-[440px] py-16">
          <p className="text-white/60">Subscribe to Plinth</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {PLANS.filter((p) => p.id !== "free").map((p) => (
              <button key={p.id} onClick={() => setPid(p.id)} aria-pressed={pid === p.id} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${pid === p.id ? "bg-white text-ink" : "bg-white/10 text-white/80 hover:bg-white/15"}`}>{p.name}</button>
            ))}
          </div>
          <p className="mt-8 flex items-baseline gap-2">
            <span className="text-6xl font-semibold tracking-tight">{euro(total)}</span>
            <span className="text-white/60">per {interval}</span>
          </p>
          <div className="mt-6 inline-flex rounded-full bg-white/10 p-1 text-sm">
            {(["month", "year"] as const).map((i) => (
              <button key={i} onClick={() => setInterval(i)} aria-pressed={interval === i} className={`rounded-full px-4 py-1.5 font-semibold transition-colors ${interval === i ? "bg-white text-ink" : "text-white/70"}`}>{i === "month" ? "Monthly" : `Yearly, save ${euro((plan.monthly - plan.yearly) * 1200)}`}</button>
            ))}
          </div>
          <ul className="mt-10 space-y-3 text-[15px]">
            {plan.features.map((f) => (
              <li key={f} className="flex gap-2"><Check size={18} weight="bold" className="mt-0.5 text-[#8f98ff]" /> {f}</li>
            ))}
          </ul>
          <dl className="mt-10 space-y-2 border-t border-white/10 pt-6 text-[15px]">
            <div className="flex justify-between text-white/60"><dt>Includes VAT 27%</dt><dd>{euro(vat)}</dd></div>
            <div className="flex justify-between text-lg font-semibold"><dt>Due today</dt><dd>{euro(total)}</dd></div>
          </dl>
        </div>
      </div>

      <div className="px-6 py-8 md:px-16">
        <form
          className="mx-auto max-w-[440px] py-8 lg:py-24"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setErr(null);
            const res = await fetch("/api/checkout", { method: "POST", body: JSON.stringify({ plan: pid, interval, card, expiry, cvc, holder }), headers: { "content-type": "application/json" } });
            const j = await res.json();
            if (res.ok) {
              const sep = next.includes("?") ? "&" : "?";
              router.push(`${next}${sep}upgraded=1`);
              router.refresh();
            } else {
              setErr({ msg: j.error, field: j.field });
              setBusy(false);
            }
          }}
        >
          <div className="flex items-start gap-3 rounded-2xl bg-[#fff6e0] p-4 text-[#7a5300]">
            <Flask size={22} className="shrink-0" />
            <div className="text-sm">
              <p className="font-semibold">Test mode, no money moves</p>
              <p className="mt-0.5">Use card 4242 4242 4242 4242 with any future date. Card 4000 0000 0000 0002 shows a decline.</p>
              <button type="button" onClick={fill} className="mt-2 font-semibold underline underline-offset-4">Fill in the test card</button>
            </div>
          </div>
          <h1 className="mt-8 text-2xl font-semibold tracking-tight">Payment details</h1>
          <div className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold">Email<input value={email} readOnly className="field bg-porcelain font-normal text-ink-2" /></label>
            <label className="grid gap-2 text-sm font-semibold">
              Card number
              <input inputMode="numeric" autoComplete="off" value={card} onChange={(e) => setCard(formatCard(e.target.value))} placeholder="1234 1234 1234 1234" className={`field font-normal tabular-nums ${err?.field === "card" ? "border-[#b42318]" : ""}`} required />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="grid gap-2 text-sm font-semibold">
                Expiry
                <input inputMode="numeric" autoComplete="off" value={expiry} onChange={(e) => {
                  const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                  setExpiry(d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d);
                }} placeholder="MM / YY" className={`field font-normal tabular-nums ${err?.field === "expiry" ? "border-[#b42318]" : ""}`} required />
              </label>
              <label className="grid gap-2 text-sm font-semibold">
                Security code
                <input inputMode="numeric" autoComplete="off" value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="CVC" className={`field font-normal tabular-nums ${err?.field === "cvc" ? "border-[#b42318]" : ""}`} required />
              </label>
            </div>
            <label className="grid gap-2 text-sm font-semibold">
              Name on card
              <input value={holder} onChange={(e) => setHolder(e.target.value)} autoComplete="off" className={`field font-normal ${err?.field === "holder" ? "border-[#b42318]" : ""}`} required />
            </label>
          </div>
          {err && <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] px-4 py-3 text-sm text-[#b42318]">{err.msg}</p>}
          <button disabled={busy} className="btn btn-primary mt-6 w-full disabled:opacity-70">
            {busy ? (
              <span className="flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> Processing</span>
            ) : (
              <><Lock size={16} weight="bold" /> Pay {euro(total)} and subscribe</>
            )}
          </button>
          <p className="mt-4 text-center text-xs text-ink-3">Renews every {interval} until you cancel. Cancel any time from Plan and billing.</p>
        </form>
      </div>
    </div>
  );
}
