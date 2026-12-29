"use client";

import { useMemo, useState } from "react";
import { ED, KINDS, mail } from "@/lib/house";
import { rnd } from "@/lib/reel";

const NOW = 2026, START = 1972;
/** A slice of the visitor's own tree: one ring for every year, thick and thin like real ones. */
function rings(age: number, kind: number) {
  const w = Array.from({ length: age }, (_, i) => 0.55 + 0.9 * rnd(i + 1, kind + 2)), sum = w.reduce((a, b) => a + b, 0); let r = 0;
  return w.map((x, i) => { r += (x / sum) * 182; const p = Array.from({ length: 61 }, (_, s) => { const t = (s / 60) * Math.PI * 2, k = r * (1 + 0.035 * Math.sin(2 * t + kind) + 0.02 * Math.sin(3 * t + 4)) + 1.1 * Math.sin(7 * t + i * 0.3) * Math.min(1, r / 40); return `${(200 + k * Math.cos(t)).toFixed(1)} ${(200 + k * Math.sin(t)).toFixed(1)}`; }); return { year: NOW - age + 1 + i, d: `M${p.join("L")}Z`, r }; });
}

export default function Age() {
  const [round, setRound] = useState(62), [kind, setKind] = useState(0), [name, factor] = KINDS[kind], age = Math.max(3, Math.round((round / Math.PI) * factor)), born = NOW - age, list = useMemo(() => rings(Math.min(age, 220), kind), [age, kind]);
  const ours = list.find((l) => l.year === START), say = born < START - 1 ? `It was already ${START - born} years old when Vic and Ed started in 1972.` : born <= START + 1 ? "It started growing just when Vic and Ed did." : `Vic and Ed had been cutting trees for ${born - START} years when it started growing.`;
  return (
    <section id="age" className="part age">
      <div className="head"><h2>How old is your tree?</h2><p className="lead">No saw needed. Take a tape measure round the trunk, 4½ feet above the ground.</p></div>
      <div className="saw">
        <svg viewBox="0 0 400 400" role="img" aria-label={`A slice of wood with ${age} rings`}>
          <path className="bark" d={list[list.length - 1].d} /><path className="wood" d={list[list.length - 1].d} /><path className="heart" d={list[Math.floor(list.length * 0.62)].d} />
          {list.map((l, i) => <path key={l.year} className={l.year === START ? "ring ours" : "ring"} d={l.d} strokeWidth={l.year === START ? 4 : Math.min(2.2, (l.r - (list[i - 1]?.r ?? 0)) * 0.42)} />)}
          {ours && <g className="tag"><path d={`M${200 + ours.r * 0.74} ${200 - ours.r * 0.68}L330 34`} /><rect x="300" y="8" width="92" height="36" rx="18" /><text x="346" y="33">1972</text></g>}
        </svg>
        <div className="ask">
          <fieldset><legend>What kind is it?</legend>{KINDS.map(([k], i) => <label key={k} className="pick"><input type="radio" name="kind" checked={i === kind} onChange={() => setKind(i)} /><span>{k}</span></label>)}</fieldset>
          <label className="tape"><span>Round the trunk <output>{round} inches</output></span><input type="range" min={10} max={200} value={round} onChange={(e) => setRound(+e.target.value)} aria-valuetext={`${round} inches`} /></label>
          <p className="years" aria-live="polite"><b>About {age} years</b><span>{say}</span></p>
          <a className="btn" href={mail(ED, `Can you look at our ${name.toLowerCase()}?`, `Hi Ed,\n\nWe have a tree that measures ${round} inches round the trunk. We think it is a ${name.toLowerCase()}, about ${age} years old.\n\nCould one of your arborists take a look? Our address is:\n\nWhat worries us:\n\nThank you`)}>Ask Ed for an arborist</a>
          <p className="small">Thickness in inches times a growth number for each kind. It’s a good guess, not a birth certificate. Dry years make a tree older than it looks.</p>
        </div>
      </div>
    </section>
  );
}
