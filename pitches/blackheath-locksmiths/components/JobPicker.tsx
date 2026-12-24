"use client";

import { useState } from "react";
import { Check, EnvelopeSimple, Phone } from "@phosphor-icons/react";
import { biz, groups } from "@/lib/content";

export default function JobPicker() {
  const [on, setOn] = useState<string[]>([]);
  const flip = (s: string) => setOn((v) => (v.includes(s) ? v.filter((x) => x !== s) : [...v, s]));
  const mail = `mailto:${biz.email}?subject=${encodeURIComponent(on.length ? `Quote: ${on.join(", ")}` : "Quote")}&body=${encodeURIComponent(`Hello,\n\nI would like a quote for: ${on.join(", ") || ""}\n\nAddress:\nBest time to call:\nPhone number:\n`)}`;
  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_360px] lg:gap-20">
      <div className="space-y-10">
        {groups.map((g) => (
          <fieldset key={g.title}>
            <legend className="heading-5">{g.title}</legend>
            <div className="mt-4 flex flex-wrap gap-3">
              {g.items.map((s) => (
                <button key={s} type="button" aria-pressed={on.includes(s)} onClick={() => flip(s)} className="job title-2">
                  <span className="job-hole">{on.includes(s) && <Check size={12} weight="bold" />}</span>{s}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <aside className="self-start rounded-3xl bg-steel p-8 text-ink lg:sticky lg:top-28">
        <h3 className="heading-5">{on.length ? `Your list, ${on.length} ${on.length === 1 ? "job" : "jobs"}` : "Tap what needs doing"}</h3>
        <p className="body-3 mt-3 min-h-12">{on.length ? on.join(", ") : "Pick as many as you like. We will turn it into an email, ready to send."}</p>
        <a href={mail} className="btn button-md mt-6 w-full justify-center"><EnvelopeSimple size={20} weight="fill" />Email for a quote</a>
        <a href={biz.tel} className="body-1 mt-5 flex items-center justify-center gap-2 underline underline-offset-4"><Phone size={18} weight="fill" />Or call {biz.phone}</a>
      </aside>
    </div>
  );
}
