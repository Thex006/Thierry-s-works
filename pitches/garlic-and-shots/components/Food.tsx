"use client";

import { Minus, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { MENU, NO } from "@/lib/house";

export const Clove = () => <svg viewBox="0 0 20 28" width="15" height="21" aria-hidden="true"><path d="M14 1c0 6 5 10 4 17-1 6-5 9-9 9s-8-4-7-10C4 10 11 9 14 1Z" fill="currentColor" /></svg>;

/** The menu, with a garlic button that only goes one way. */
export default function Food() {
  const [more, setMore] = useState(0), [no, setNo] = useState(-1);
  const says = no >= 0 ? NO[no % NO.length] : ["The normal amount.", "Extra garlic. Good.", "A lot of extra garlic.", "You sleep alone tonight."][more];
  return (
    <section id="food" className="part food">
      <div className="head"><h2>No dish without garlic</h2><p className="lead">You can always order extra garlic, but never less. Go on, try.</p></div>
      <div className="dial" role="group" aria-label="How much garlic">
        <button type="button" aria-label="Less garlic" data-no={no >= 0 ? no % 2 : undefined} onClick={() => setNo(no + 1)}><Minus weight="bold" size={30} /></button>
        <p aria-live="polite">{says}</p>
        <button type="button" aria-label="More garlic" disabled={more === 3} onClick={() => { setMore(more + 1); setNo(-1); }}><Plus weight="bold" size={30} /></button>
      </div>
      <div className="menu">{MENU.map((g) => <div key={g.name}><h3>{g.name}</h3><ul>{g.dishes.map(([d, t, k]) => <li key={d}><b>{d}</b><span>{t}</span><i aria-label={`Garlic ${k + more * 2}`} role="img">{Array.from({ length: k + more * 2 }, (_, i) => <Clove key={i} />)}</i></li>)}</ul></div>)}</div>
    </section>
  );
}
