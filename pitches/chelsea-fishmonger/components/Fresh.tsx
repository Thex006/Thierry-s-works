"use client";

import { useState } from "react";

const SIGNS = [
  { t: "Bright eyes", d: "Clear, dark and rounded. If they've gone cloudy or sunk, walk on.", x: 9.8, y: 51 },
  { t: "Deep red gills", d: "Lift the cover and look. Red is good, brown is old.", x: 24.5, y: 58 },
  { t: "Glossy skin", d: "It should shine as if it just left the water.", x: 48, y: 40 },
  { t: "Firm flesh", d: "Press it. It should spring straight back.", x: 62, y: 60 },
];
/** One real fish with four places to look at. */
export function Fresh() {
  const [i, setI] = useState(0);
  return (
    <div className="signs">
      <div className="fish"><img src="/fish/bass.webp" width={1069} height={391} alt="A whole sea bass, seen from the side" loading="lazy" />
        {SIGNS.map((s, k) => <button key={s.t} type="button" aria-label={s.t} aria-pressed={k === i} style={{ left: `${s.x}%`, top: `${s.y}%` }} onClick={() => setI(k)}><i /></button>)}
      </div>
      <ol>{SIGNS.map((s, k) => <li key={s.t} data-on={k === i || undefined}><button type="button" onClick={() => setI(k)}><strong>{s.t}</strong><span>{s.d}</span></button></li>)}</ol>
    </div>
  );
}
