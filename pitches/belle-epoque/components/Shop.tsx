"use client";

import { Check, Minus, PaperPlaneTilt, Phone, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { AVOID, MAIL, RANGE, SHOPS, type Flag } from "@/lib/shop";

const WORD: Record<Flag, string> = { d: "dairy", e: "eggs", s: "soya", n: "nuts", m: "sesame", g: "beef gelatine or animal colour" };

/** The bow on the box: two loops, two ends and a knot. */
const Bow = () => <svg className="bow" viewBox="0 0 200 120" aria-hidden="true"><path d="M100 52C74 6 22-4 14 26c-7 27 46 38 86 26Z" /><path d="M100 52c26-46 78-56 86-26 7 27-46 38-86 26Z" /><path className="end" d="M94 54 46 116l30-8 12 12 18-60Z" /><path className="end" d="m106 54 48 62-30-8-12 12-18-60Z" /><rect x="84" y="36" width="32" height="32" rx="9" /></svg>;

/** Everything they bake, what you can eat of it, and a box to put it in. */
export function Shop() {
  const [avoid, setAvoid] = useState<Flag[]>([]), [box, setBox] = useState<Record<string, number>>({}), [at, setAt] = useState(0), [when, setWhen] = useState(""), [who, setWho] = useState("");
  const add = (n: string, k: number) => setBox((b) => { const c = Math.max(0, Math.min(99, (b[n] ?? 0) + k)), o = { ...b }; if (c) o[n] = c; else delete o[n]; return o; });
  const picked = Object.entries(box), sum = picked.reduce((a, [, n]) => a + n, 0), shop = SHOPS[at], bad = (f: string) => avoid.filter((a) => f.includes(a));
  const clash = picked.filter(([n]) => bad(RANGE.flatMap((r) => r.items).find((i) => i[0] === n)?.[1] ?? "").length);
  const letter = `Hello,\n\nI would like to collect this box from ${shop.name}${when ? `, ${when}` : ""}:\n\n${picked.map(([n, c]) => `${c} x ${n}`).join("\n")}\n${avoid.length ? `\nNo ${avoid.map((a) => WORD[a]).join(", no ")} please.\n` : ""}\nCould you tell me if that is possible, and what it costs?\n\n${who || "(name and phone number)"}`;
  return (
    <section id="box" className="part bake">
      <div className="bake-head">
        <h2>Fill a box</h2>
        <fieldset className="avoid"><legend>Leave out anything with</legend>{AVOID.map(([f, name]) => <label key={f}><input type="checkbox" checked={avoid.includes(f)} onChange={() => setAvoid((a) => (a.includes(f) ? a.filter((x) => x !== f) : [...a, f]))} /><span>{f === "g" ? "Meat gelatine" : name}</span></label>)}</fieldset>
      </div>
      <div className="range">{RANGE.map((r) => (
        <div key={r.id} className="kind"><img src={`/flat/${r.photo}.webp`} width={640} height={800} loading="lazy" alt={r.alt} /><div><h3>{r.name}</h3>
          <ul>{r.items.map(([n, f]) => { const no = bad(f), c = box[n] ?? 0; return (
            <li key={n} data-no={no.length > 0 || undefined}><span className="what">{n}{no.length > 0 && <small>has {no.map((a) => WORD[a]).join(", ")}</small>}</span>
              {c > 0 ? <span className="count"><button type="button" onClick={() => add(n, -1)} aria-label={`One less: ${n}`}><Minus weight="bold" size={16} /></button><b>{c}</b><button type="button" onClick={() => add(n, 1)} aria-label={`One more: ${n}`}><Plus weight="bold" size={16} /></button></span> : <button type="button" className="plus" onClick={() => add(n, 1)} aria-label={`Put in the box: ${n}`}><Plus weight="bold" size={16} /></button>}</li>); })}</ul></div></div>
      ))}
        <p className="small note">Everything is made with wheat flour, so nothing here is gluten free. The allergens come from the shop&rsquo;s own website, read on 25 December 2026. Please check with the shop before you order.</p>
      </div>
      <aside className="carton" data-tied={sum > 0 || undefined} aria-label="Your box">
        <Bow />
        <div className="label" aria-live="polite">
          <h3>{sum ? `${sum} ${sum === 1 ? "thing" : "things"} in your box` : "Your box is empty"}</h3>
          {sum ? <ul>{picked.map(([n, c]) => <li key={n}>{c} × {n}</li>)}</ul> : <p>Press a plus to put something in. A plain croissant is a good start.</p>}
          {clash.length > 0 && <p className="clash">Not for you: {clash.map(([n]) => n).join(", ")}</p>}
        </div>
        <fieldset className="where"><legend>Collect from</legend>{SHOPS.map((s, i) => <label key={s.id}><input type="radio" name="shop" checked={at === i} onChange={() => setAt(i)} /><span>{s.name}</span></label>)}</fieldset>
        {sum > 0 && <><label className="field">Day and time<input value={when} onChange={(e) => setWhen(e.target.value)} maxLength={60} placeholder="Saturday, 10am" /></label><label className="field">Name and phone number<input value={who} onChange={(e) => setWho(e.target.value)} maxLength={120} autoComplete="name" /></label></>}
        <p className="acts">{sum > 0 && <a className="btn" href={`mailto:${MAIL}?subject=${encodeURIComponent(`A box from ${shop.name}`)}&body=${encodeURIComponent(letter)}`}><span>Email my order</span> <PaperPlaneTilt weight="fill" size={20} /></a>}{sum === 0 && <a className="btn" href={shop.tel}><Phone weight="fill" size={20} /> <span>{shop.phone}</span></a>}</p>
        {sum > 0 && <p className="small"><Check weight="bold" size={15} /> Opens in your own email. The shop answers with a price. Or ring <a href={shop.tel}>{shop.phone}</a>.</p>}
      </aside>
    </section>
  );
}
