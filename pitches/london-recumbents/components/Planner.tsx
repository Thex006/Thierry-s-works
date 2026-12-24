"use client";

import { Minus, Phone, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { parks, riders, type ParkId } from "@/lib/content";

/** Tell it who is coming, it says which bikes to hire and what an hour costs. */
export default function Planner() {
  const [park, setPark] = useState<ParkId>("dulwich");
  const [hours, setHours] = useState(1);
  const [n, setN] = useState<Record<string, number>>({ child: 1, big: 1 });
  const p = parks[park];
  const rows = riders.filter((r) => n[r.id]);
  const total = rows.reduce((s, r) => s + n[r.id] * (r.duo ? p.duo : p.solo), 0) * hours;
  const add = (id: string, d: number) => setN((v) => ({ ...v, [id]: Math.min(9, Math.max(0, (v[id] ?? 0) + d)) }));
  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
      <ul className="grid content-start gap-3">
        {riders.map((r) => (
          <li key={r.id} className="rider">
            <img src={`/fleet/${r.img}.webp`} alt={r.alt} width={600} height={400} loading="lazy" className="hidden h-16 w-24 shrink-0 rounded-lg object-cover min-[480px]:block sm:h-20 sm:w-[120px]" />
            <div className="min-w-0 flex-1 py-2 pl-2 min-[480px]:pl-0"><h3 className="body-1">{r.label}</h3><p className="body-6 mt-1">{r.hint}</p></div>
            <div className="flex items-center gap-1 sm:gap-2" role="group" aria-label={r.label}>
              <button type="button" className="step" onClick={() => add(r.id, -1)} disabled={!n[r.id]} aria-label={`One fewer: ${r.label}`}><Minus size={18} weight="bold" /></button>
              <output className="heading-5 w-6 text-center tabular-nums">{n[r.id] ?? 0}</output>
              <button type="button" className="step" onClick={() => add(r.id, 1)} aria-label={`One more: ${r.label}`}><Plus size={18} weight="bold" /></button>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col rounded-3xl bg-deep p-6 text-white sm:p-8">
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Which park">
          {(Object.keys(parks) as ParkId[]).map((k) => <button key={k} type="button" role="radio" aria-checked={park === k} className="pick button-md" onClick={() => setPark(k)}>{parks[k].name}</button>)}
        </div>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="How long">
          {[1, 2, 3].map((h) => <button key={h} type="button" role="radio" aria-checked={hours === h} className="pick button-md" onClick={() => setHours(h)}>{h} {h === 1 ? "hour" : "hours"}</button>)}
        </div>
        <ul className="mt-8 space-y-3" aria-live="polite">
          {rows.length === 0 && <li className="title-2 text-mint">Add a rider and we will match the bike.</li>}
          {rows.map((r) => (
            <li key={r.id} className="title-2 flex justify-between gap-4"><span>{n[r.id]} × {r.bike}</span><span className="tabular-nums">£{n[r.id] * (r.duo ? p.duo : p.solo) * hours}</span></li>
          ))}
        </ul>
        <div className="mt-auto pt-10">
          <p className="bill">£{total}</p>
          <p className="body-3 mt-3 text-mint">For {hours} {hours === 1 ? "hour" : "hours"} in {p.name}. No booking needed for fewer than 10 people, just turn up.</p>
          <a href={p.tel} className="btn button-md mt-6"><Phone size={20} weight="fill" />{p.phone}</a>
        </div>
      </div>
    </div>
  );
}
