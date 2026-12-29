"use client";

import { useState } from "react";
import { mail, ROOFS } from "@/lib/house";

/** One house, four roofs: the visitor changes it. */
export default function Roofs() {
  const [on, setOn] = useState(0), r = ROOFS[on];
  return (
    <section id="roofs" className="part roofs">
      <div className="head"><h2>Try a roof on</h2><p className="lead">Same house, same light. Pick what goes on top.</p></div>
      <div className="fit">
        <div className="look">{ROOFS.map((x, i) => <img key={x.name} src={`/flat/roof-${i}.webp`} width={1600} height={800} loading="lazy" alt={i === on ? x.alt : ""} data-on={i === on || undefined} />)}</div>
        <fieldset className="tabs"><legend className="sr-only">Kind of roof</legend>{ROOFS.map((x, i) => <label key={x.name} className="pick"><input type="radio" name="roof" checked={i === on} onChange={() => setOn(i)} /><span>{x.name}</span></label>)}</fieldset>
        <div className="gable" aria-live="polite"><h3>{r.fact}</h3><p>{r.more}</p><a className="link" href={mail(`A ${r.name.toLowerCase()} roof for our house`, `Hi,\n\nWe are thinking about a ${r.name.toLowerCase()} roof. Could one of you come and look at our house?\n\nAddress:\n\nHow old the roof is now:\n\nThank you`)}>Ask what it costs on your house</a></div>
      </div>
      <p className="more">We also do synthetic roofs, and flat ones. A lot of flat ones.</p>
    </section>
  );
}
