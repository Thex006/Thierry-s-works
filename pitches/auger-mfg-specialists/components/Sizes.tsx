"use client";

import { useState } from "react";
import { SIZES } from "@/lib/data";
import { inch, mail } from "@/lib/house";
import Screw from "./Screw";

/** All 21 standard sizes next to each other, drawn to one scale. */
export default function Sizes() {
  const [i, setI] = useState(10), [no, d, p, s, v] = SIZES[i];
  return (
    <section id="sizes" className="sizes">
      <div className="top"><h2>All 21 standard sizes, to scale</h2><p className="lead">In stainless steel, polished like a mirror. The number is the width in sixteenths of an inch.</p></div>
      <div className="rack" tabIndex={0} role="group" aria-label="Sizes, scroll sideways"><fieldset>{SIZES.map(([n, w, q, st], k) => <label key={n} className="pick" style={{ flexGrow: w + 0.34 }}><input type="radio" name="size" checked={i === k} onChange={() => setI(k)} aria-label={`No. ${n}`} /><span><Screw d={w} p={q} s={st} l={Math.max(1, Math.round(9 / q)) * q} /><b>{n}</b></span></label>)}</fieldset></div>
      <dl aria-live="polite"><div><dt>Number</dt><dd>{no}</dd></div><div><dt>Outer</dt><dd>{inch(d)}</dd></div><div><dt>Pitch</dt><dd>{inch(p)}</dd></div><div><dt>Stem</dt><dd>{no === 4 ? ".160″" : inch(s)}</dd></div><div className="big"><dt>One turn moves</dt><dd>{v < 1 ? v.toFixed(3).replace(/^0/, "") : v.toFixed(2)} cu in</dd></div><a className="btn" href={mail(`Price for a No. ${no} auger`, `Hi,\n\nPlease quote a No. ${no} auger: ${inch(d)} outer, ${inch(p)} pitch, ${no === 4 ? ".160″" : inch(s)} stem.\n\nOverall length:\nFlighted length:\nFilling machine:\nHow many:\n\nMy phone number:\n\nThank you`)}>Ask for a price</a></dl>
    </section>
  );
}
