"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CheckCircle } from "@phosphor-icons/react";

type T = { id: string; name: string; niche: string; summary: string };

export function NewSite({ templates, initial }: { templates: T[]; initial?: string }) {
  const router = useRouter();
  const [pick, setPick] = useState(initial && templates.some((t) => t.id === initial) ? initial : templates[0].id);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ msg: string; upgrade?: boolean } | null>(null);

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr(null);
        const res = await fetch("/api/sites", { method: "POST", body: JSON.stringify({ template: pick, name }), headers: { "content-type": "application/json" } });
        const j = await res.json();
        if (res.ok) router.push(`/editor/${j.id}`);
        else {
          setErr({ msg: j.error, upgrade: j.upgrade });
          setBusy(false);
        }
      }}
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {templates.map((t) => {
          const on = pick === t.id;
          return (
            <button type="button" key={t.id} onClick={() => setPick(t.id)} aria-pressed={on} className={`lift rounded-[24px] bg-white p-3 text-left transition-shadow ${on ? "shadow-[inset_0_0_0_3px_var(--color-cobalt)]" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
              <div className="relative aspect-[16/10] overflow-hidden rounded-[16px] bg-porcelain">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/shots/${t.id}.jpg`} alt="" className="h-full w-full object-cover object-top" />
                {on && <CheckCircle size={32} weight="fill" className="absolute right-3 top-3 rounded-full bg-white text-cobalt" />}
              </div>
              <div className="px-2 pb-1 pt-4">
                <p className="text-lg font-semibold">{t.name}</p>
                <p className="text-sm text-ink-3">{t.niche}</p>
              </div>
            </button>
          );
        })}
      </div>
      <div className="sticky bottom-4 mt-8 flex flex-col gap-3 rounded-[24px] bg-ink p-3 text-white shadow-2xl md:flex-row md:items-center">
        <label htmlFor="site-name" className="sr-only">Business name</label>
        <input id="site-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your business name" className="h-12 flex-1 rounded-2xl bg-white/10 px-4 text-white placeholder:text-white/40 focus:bg-white/15 focus:outline-none" />
        <button disabled={busy} className="btn btn-primary disabled:opacity-60">{busy ? "Setting up" : "Create and open editor"} {!busy && <ArrowRight size={18} weight="bold" />}</button>
      </div>
      {err && (
        <p role="alert" className="mt-4 rounded-xl bg-[#fff0ef] px-4 py-3 text-sm text-[#b42318]">
          {err.msg} {err.upgrade && <Link href="/pricing" className="font-semibold underline">See plans</Link>}
        </p>
      )}
    </form>
  );
}
