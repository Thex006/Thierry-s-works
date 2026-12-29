"use client";

import { useState } from "react";
import { mail } from "@/lib/house";

/** An old church window. The visitor washes it. */
export default function Wash() {
  const [x, setX] = useState(46);
  return (
    <section id="repair" className="part wash">
      <div className="head"><h2>Old glass isn’t brown. It’s dirty.</h2><p className="lead">Many of the old church windows in this country are close to a hundred years old, and nobody has touched them since the day they went in. Pull the line across.</p></div>
      <div className="both" style={{ "--x": `${x}%` } as React.CSSProperties}>
        <img src="/flat/old-dirty.webp" width={1600} height={900} loading="lazy" alt="An old church window, brown with soot" /><img className="clean" src="/flat/old-clean.webp" width={1600} height={900} loading="lazy" alt="The same window after washing, bright red, blue and gold" />
        <input type="range" min={0} max={100} value={x} onChange={(e) => setX(+e.target.value)} aria-label="How much of the window is washed" aria-valuetext={`${x} percent washed`} />
      </div>
      <ul className="fixes">
        <li><b>Broken and bowed windows</b> We flatten them, change the broken pieces and lead them again.</li>
        <li><b>Frames and covers</b> Wood frames, steel frames and protective glass outside.</li>
        <li><b>Doors, sidelights, Tiffany style lamps</b> Also custom bevels, and old leaded glass made to fit new windows.</li>
        <li><b>Whole churches</b> We come and look at every window, then plan the work. The visit and the estimate are free.</li>
      </ul>
      <p className="acts"><a className="btn" href={mail("A window that needs repair", "Hi,\n\nWe have a stained glass window that needs help. Photos are attached.\n\nHow big it is, about:\n\nWhere it is:\n\nWhat is broken:\n\nThank you")}>Send photos of the damage</a><span>A few photos, the size, your town. That’s all we need to start.</span></p>
    </section>
  );
}
