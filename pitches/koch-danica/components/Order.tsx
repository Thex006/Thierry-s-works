"use client";

import { PaperPlaneTilt } from "@phosphor-icons/react";
import { useState } from "react";
import { enough, ft, TORTES, type Torte } from "@/lib/menu";

const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const nice = (s: string) => new Date(`${s}T12:00`).toLocaleDateString("hu-HU", { month: "long", day: "numeric", weekday: "long" });

/** A torte from above, cut into its slices. The ones nobody needs are pale. */
function Round({ t, eaten }: { t: Torte; eaten: number }) {
  const R = 96, at = (i: number, r: number) => { const a = (i / t.slices) * Math.PI * 2 - Math.PI / 2; return `${(100 + Math.cos(a) * r).toFixed(2)} ${(100 + Math.sin(a) * r).toFixed(2)}`; };
  return (
    <svg viewBox="0 0 200 200" aria-hidden>
      {Array.from({ length: t.slices }, (_, i) => <path key={i} d={`M100 100L${at(i, R)}A${R} ${R} 0 0 1 ${at(i + 1, R)}Z`} fill={t.color} data-over={i >= eaten || undefined} style={{ transitionDelay: `${i * 18}ms` }} />)}
      {Array.from({ length: t.slices }, (_, i) => { const [x, y] = at(i + 0.5, 78).split(" "); return <circle key={i} cx={x} cy={y} r="6.5" className="puff" data-over={i >= eaten || undefined} />; })}
    </svg>
  );
}

export default function Order({ mail }: { mail: string }) {
  const [guests, setGuests] = useState(20), [ids, setIds] = useState(["millennium"]), [date, setDate] = useState(""), [text, setText] = useState("");
  const plan = enough(guests, ids), first = new Date(); first.setDate(first.getDate() + 4); if (first.getDay() === 1) first.setDate(first.getDate() + 1);
  const min = day(first), monday = !!date && new Date(`${date}T12:00`).getDay() === 1, soon = !!date && date < min, bad = monday ? "Hétfőn zárva vannak. Válasszon másik napot." : soon ? `Legalább négy nap kell hozzá. A legkorábbi nap: ${nice(min)}.` : "";
  const rows = TORTES.filter((t) => plan.n[t.id]); let left = guests; const cakes = rows.flatMap((t) => Array.from({ length: plan.n[t.id] }, (_, i) => { const eaten = Math.min(t.slices, Math.max(0, left)); left -= eaten; return <li key={t.id + i}><Round t={t} eaten={eaten} /></li>; }));
  const body = `Tisztelt Cukrászda!\n\nTortát szeretnék rendelni ${guests} főre:\n${rows.map((t) => `${plan.n[t.id]} db ${t.name} torta, ${t.slices} szeletes`).join("\n")}\n${date && !bad ? `\nÁtvétel: ${nice(date)}` : "\nÁtvétel: (nap)"}${text.trim() ? `\nFelirat: ${text.trim()}` : ""}\n\nA honlapon látott árak szerint ez ${ft(plan.price)}. Kérem, írják meg, hogy így rendben van-e.\n\n(név és telefonszám)`;
  return (
    <section id="torta" className="part torta">
      <div className="ask">
        <h2>Mennyi torta kell?</h2>
        <label className="guests"><span><output>{guests}</output> vendég</span><input type="range" min={4} max={120} value={guests} onChange={(e) => setGuests(+e.target.value)} aria-label="Vendégek száma" style={{ "--at": `${((guests - 4) / 116) * 100}%` } as React.CSSProperties} /></label>
        <fieldset className="tastes"><legend>Milyen legyen?</legend>
          {TORTES.map((t) => <label key={t.id} className="pick"><input type="checkbox" checked={ids.includes(t.id)} onChange={() => setIds((o) => (o.includes(t.id) ? (o.length > 1 ? o.filter((x) => x !== t.id) : o) : [...o, t.id]))} /><i style={{ background: t.color }} /><span><b>{t.name}</b><small>{t.what}</small></span></label>)}
        </fieldset>
      </div>
      <div className="table">
        <ul className="rounds" data-many={cakes.length > 4 || undefined}>{cakes}</ul>
        <div className="sum" aria-live="polite"><p className="big">{rows.map((t) => `${plan.n[t.id]} ${t.name}`).join(", ")}</p><p>{plan.slices} szelet, {plan.slices - guests ? `${plan.slices - guests} marad repetának` : "pont mindenkinek jut"}</p><p className="price">{ft(plan.price)}</p></div>
        <div className="when">
          <label className="field"><span>Mikorra?</span><input type="date" min={min} value={date} onChange={(e) => setDate(e.target.value)} aria-describedby="when-note" aria-invalid={!!bad} /></label>
          <label className="field"><span>Mit írjanak rá?</span><input value={text} maxLength={40} placeholder="Boldog születésnapot, Anna!" onChange={(e) => setText(e.target.value)} /></label>
          <p id="when-note" className={bad ? "warn" : "small"} role={bad ? "alert" : undefined}>{bad || "Négy nappal előre kell szólni. Hétfőn zárva vannak."}</p>
        </div>
        <p className="acts"><a className="btn" href={`mailto:${mail}?subject=${encodeURIComponent(`Tortarendelés ${guests} főre`)}&body=${encodeURIComponent(body)}`}><PaperPlaneTilt weight="fill" size={20} /> Megírom a rendelést</a><span className="small">A levelezője nyílik meg, kész szöveggel.</span></p>
      </div>
    </section>
  );
}
