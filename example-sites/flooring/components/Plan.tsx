"use client";

import { Check, Copy, Phone } from "@phosphor-icons/react";
import { useState } from "react";
import { KINDS, NUM, TEL } from "@/lib/floor";

const EXTRAS = ["Take up the old floor", "Move the furniture", "New skirting boards", "Ease the doors", "I have underfloor heating", "Blinds as well"], m = (x: number) => x.toFixed(1);

/** The best way to cut a room from a 4 or 5 metre roll: no join first, then the least carpet. */
function rolls(w: number, d: number) {
  return [4, 5].flatMap((r) => [[w, d, 0], [d, w, 1]].map(([a, b, turned]) => { const n = Math.ceil((a + 0.1) / r - 1e-9); return { r, n, long: n * (b + 0.1), turned, use: n * (b + 0.1) * r }; })).sort((x, y) => x.n - y.n || x.use - y.use)[0];
}

/** A plan of the visitor's room with the real floor in it, and how much of it to order. */
export default function Plan({ floor, pick }: { floor: number; pick: (i: number) => void }) {
  const [w, setW] = useState(5.2), [d, setD] = useState(3.8), [more, setMore] = useState<string[]>([EXTRAS[1]]), [copied, setCopied] = useState(false), k = KINDS[floor], area = w * d, roll = rolls(w, d), carpet = k.group === "Carpet", spare = k.id === "oak" || k.id === "slate" ? 0.15 : 0.1, need = area * (1 + spare);
  const order = carpet ? `${roll.r} m wide roll, ${m(roll.long)} m of it` : `${m(need)} m²`, note = carpet ? (roll.n === 1 ? "No join anywhere in the room." : `${roll.n - 1 === 1 ? "One join" : `${roll.n - 1} joins`}, shown on the plan.`) : k.id === "oak" ? `About ${Math.ceil(need / 0.072)} blocks of 60 by 12 cm, with 15% for the cuts.` : `With ${spare * 100}% for the cuts.`;
  const list = `Greyfold Flooring, ${NUM}\n\nRoom: ${m(w)} by ${m(d)} m (${m(area)} m²)\nFloor: ${k.name}\nTo order: ${order}. ${note}${more.length ? `\nAlso: ${more.join(", ").toLowerCase().replace("i have", "I have")}` : ""}\n\nCould you bring samples and measure up?`;
  const joins = carpet && roll.n > 1 ? Array.from({ length: roll.n - 1 }, (_, i) => (i + 1) * roll.r) : [], x0 = (8.2 - w) / 2, y0 = (6.2 - d) / 2;
  return (
    <section id="plan" className="part plan">
      <div className="top"><h2>Your room, to scale</h2><p className="lead">Set the size, try a floor, and take the list with you when you ring.</p></div>
      <div className="desk">
        <div className="sheet">
          <svg viewBox="0 0 8.2 6.2" role="img" aria-label={`Plan of a room ${m(w)} by ${m(d)} metres with ${k.name.toLowerCase()}`}>
            <defs><pattern id="fl" width="8" height="6" patternUnits="userSpaceOnUse" patternTransform={`translate(${x0} ${y0})`}><image href={`/flat/plan-${k.id}.webp`} width="8" height="6" preserveAspectRatio="none" /></pattern></defs>
            <rect x={x0} y={y0} width={w} height={d} fill="url(#fl)" />
            {k.id === "slate" && <g fill="none"><rect x={x0 + 0.36} y={y0 + 0.36} width={w - 0.72} height={d - 0.72} stroke="#1c1512" strokeWidth=".16" /><rect x={x0 + 0.36} y={y0 + 0.36} width={w - 0.72} height={d - 0.72} stroke="#c29358" strokeWidth=".1" strokeDasharray=".14 .06" /></g>}
            {joins.map((j) => roll.turned ? <line key={j} x1={x0} x2={x0 + w} y1={y0 + j} y2={y0 + j} className="join" /> : <line key={j} x1={x0 + j} x2={x0 + j} y1={y0} y2={y0 + d} className="join" />)}
            <g className="sofa" transform={`translate(${x0 + w / 2 - 1} ${y0 + 0.14})`}><rect width="2" height=".9" rx=".14" /><path d="M.2 .9V.32H1.800V.9M1 .32V.9" /></g>
            <rect x={x0 - 0.06} y={y0 - 0.06} width={w + 0.12} height={d + 0.12} fill="none" stroke="#191713" strokeWidth=".12" />
            <g transform={`translate(${x0 + w} ${y0 + d - 1.15})`}><rect x="-.03" y="0" width=".18" height=".84" fill="#f1f1ea" /><path d="M0 .84H-.84A.84 .84 0 0 1 0 0" fill="none" stroke="#191713" strokeWidth=".03" /></g>
            <rect x={x0 + w * 0.3} y={y0 - 0.13} width={w * 0.4} height=".14" fill="#cfe3f2" stroke="#191713" strokeWidth=".03" />
          </svg>
          <p className="size"><b>{m(w)} m</b> by <b>{m(d)} m</b></p>
        </div>
        <div className="set">
          <div className="slides">
            <label>Width <output>{m(w)} m</output><input type="range" min="2" max="8" step="0.1" value={w} onChange={(e) => setW(Number(e.target.value))} style={{ "--at": `${((w - 2) / 6) * 100}%` } as React.CSSProperties} /></label>
            <label>Depth <output>{m(d)} m</output><input type="range" min="2" max="6" step="0.1" value={d} onChange={(e) => setD(Number(e.target.value))} style={{ "--at": `${((d - 2) / 4) * 100}%` } as React.CSSProperties} /></label>
          </div>
          <fieldset className="kinds"><legend>Floor</legend>{KINDS.map((q, i) => <label key={q.id} className="pick"><input type="radio" name="kind" checked={floor === i} onChange={() => { pick(i); setCopied(false); }} /><img src={`/flat/s-${q.id}.webp`} width={160} height={120} alt="" /><span>{q.short}<small>{q.from}</small></span></label>)}</fieldset>
          <fieldset className="extras"><legend>And the rest</legend>{EXTRAS.map((q) => <label key={q} className="pick"><input type="checkbox" checked={more.includes(q)} onChange={() => { setMore(more.includes(q) ? more.filter((y) => y !== q) : [...more, q]); setCopied(false); }} /><span>{q}</span></label>)}</fieldset>
        </div>
      </div>
      <div className="order" aria-live="polite">
        <p><span>{k.name}</span><b>{order}</b><span>{note}</span></p>
        <p className="acts slot"><button className="btn" onClick={() => navigator.clipboard.writeText(list).then(() => setCopied(true), () => setCopied(false))}>{copied ? <Check weight="bold" size={20} /> : <Copy weight="bold" size={20} />} {copied ? "List copied" : "Copy the list"}</button><a className="btn pale" href={TEL}><Phone weight="fill" size={20} /> {NUM}</a></p>
      </div>
    </section>
  );
}
