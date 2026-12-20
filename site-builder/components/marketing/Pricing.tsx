"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "@phosphor-icons/react";
import { PLANS, type Interval } from "@/lib/plans";

export function Pricing({ signedIn, currentPlan }: { signedIn: boolean; currentPlan?: string }) {
  const [interval, setInterval] = useState<Interval>("year");
  return (
    <div>
      <div className="flex justify-center">
        <div className="relative inline-flex rounded-full bg-white p-1 shadow-[inset_0_0_0_1px_var(--color-line)]" role="group" aria-label="Billing period">
          <span className="absolute bottom-1 top-1 rounded-full bg-ink transition-all duration-300 ease-[var(--ease-out-soft)]" style={{ left: interval === "month" ? 4 : "50%", width: "calc(50% - 4px)" }} />
          {(["month", "year"] as const).map((i) => (
            <button key={i} onClick={() => setInterval(i)} aria-pressed={interval === i} className={`relative z-10 h-10 w-36 rounded-full text-sm font-semibold transition-colors ${interval === i ? "text-white" : "text-ink-2"}`}>
              {i === "month" ? "Monthly" : "Yearly, 2 months off"}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PLANS.map((p, i) => {
          const hot = p.id === "studio";
          const price = interval === "year" ? p.yearly : p.monthly;
          const target = p.id === "free" ? "/signup" : `/checkout?plan=${p.id}&interval=${interval}`;
          const href = signedIn ? (p.id === "free" ? "/app" : target) : `/signup?next=${encodeURIComponent(target)}`;
          const isCurrent = currentPlan === p.id;
          return (
            <div key={p.id} data-reveal style={{ ["--d" as string]: `${i * 80}ms` }} className={`relative flex flex-col rounded-[24px] p-6 ${hot ? "bg-ink text-white" : "bg-white shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
              {hot && <span className="absolute right-6 top-6 rounded-full bg-cobalt px-3 py-1 text-xs font-semibold">Most picked</span>}
              <h3 className="text-xl font-semibold">{p.name}</h3>
              <p className={`mt-1 text-sm ${hot ? "text-white/60" : "text-ink-3"}`}>{p.blurb}</p>
              <p className="mt-8 flex items-baseline gap-1">
                <span className="text-5xl font-semibold tracking-tight">€{price}</span>
                <span className={`text-sm ${hot ? "text-white/60" : "text-ink-3"}`}>{p.id === "free" ? "forever" : "per month"}</span>
              </p>
              <p className={`mt-1 h-5 text-xs ${hot ? "text-white/50" : "text-ink-3"}`}>{p.id !== "free" && interval === "year" ? `€${p.yearly * 12} billed once a year` : p.id !== "free" ? "Billed monthly, cancel any time" : ""}</p>
              <ul className="mt-6 flex-1 space-y-3 text-[15px]">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check size={18} weight="bold" className={`mt-0.5 shrink-0 ${hot ? "text-[#8f98ff]" : "text-cobalt"}`} />
                    {f}
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <span className={`btn mt-8 w-full ${hot ? "bg-white/10" : "bg-porcelain"}`}>Your current plan</span>
              ) : (
                <Link href={href} className={`btn mt-8 w-full ${hot ? "btn-primary" : p.id === "free" ? "btn-ghost" : "btn-ink"}`}>
                  {p.id === "free" ? "Start free" : `Choose ${p.name}`}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
