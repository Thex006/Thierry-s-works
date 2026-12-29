"use client";

import { useState } from "react";

const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
/** One arc for each year, like the trail of a star round the North Star. */
const arc = (i: number, n: number) => { const r = 44 + ((i + 0.5) / n) * 250, a = rnd(i, 1) * 6.283, b = a + 2.1 + rnd(i, 2) * 1.6, p = (t: number) => `${(320 + r * Math.cos(t)).toFixed(1)} ${(320 + r * Math.sin(t)).toFixed(1)}`; return `M${p(a)}A${r.toFixed(1)} ${r.toFixed(1)} 0 ${b - a > Math.PI ? 1 : 0} 1 ${p(b)}`; };

/** Their guarantee goes with the house. The visitor sees what is left for the next owner. */
export default function Promise20() {
  const [home, setHome] = useState(true), [year, setYear] = useState(7), all = home ? 20 : 10, at = Math.min(year, all), left = all - at;
  return (
    <section id="promise" className="part promise">
      <svg className="sky" viewBox="0 0 640 640" role="img" aria-label={`${at} years for you, ${left} for the next owner`}>
        {Array.from({ length: all }, (_, i) => <path key={`${all}-${i}`} d={arc(i, all)} className={i < at ? "mine" : "next"} strokeWidth={all === 20 ? 5 : 8} />)}
        <path className="pole" transform="translate(320 320) scale(.62)" d="M0-50Q3-3 32 0Q3 3 0 50Q-3 3-32 0Q-3-3 0-50Z" />
      </svg>
      <div className="ask">
        <h2>Sell the house. The guarantee stays.</h2>
        <p className="lead">Labor and materials, on top of what the maker of the roof gives you.</p>
        <fieldset className="two"><legend className="sr-only">Kind of building</legend>{["A home: 20 years", "A business: 10 years"].map((t, i) => <label key={t} className="pick"><input type="radio" name="use" checked={home === (i === 0)} onChange={() => setHome(i === 0)} /><span>{t}</span></label>)}</fieldset>
        <label className="when"><span>We might sell <output>{at === 0 ? "right away" : at === 1 ? "after 1 year" : `after ${at} years`}</output></span><input type="range" min={0} max={all} value={at} onChange={(e) => setYear(+e.target.value)} aria-valuetext={`after ${at} years`} /></label>
        <p className="left" aria-live="polite">{left > 0 ? <><b>{left} {left === 1 ? "year" : "years"}</b> <span>still on it for the person who buys from you. Worth a line in the ad.</span></> : <><b>All {all} years</b> <span>were yours. Call us, we’ll look at it again.</span></>}</p>
      </div>
    </section>
  );
}
