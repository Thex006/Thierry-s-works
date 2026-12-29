"use client";

import { useState } from "react";
import { SIZES } from "@/lib/data";
import { FILLS, inch, mail } from "@/lib/house";

const STOPS = [1, 2, 3, 4, 6, 8, 10, 12, 16, 20, 24, 32, 48, 64, 80, 160], say = (oz: number) => (oz < 16 ? `${oz} oz` : oz % 16 ? `${Math.floor(oz / 16)} lb ${oz % 16} oz` : `${oz / 16} lb`);

/** Pick what goes in and how much: it shows which standard screw gets there in about six turns. */
export default function Fill() {
  const [k, setK] = useState(0), [w, setW] = useState(8), [name, color, lb, pours] = FILLS[k], oz = STOPS[w], vol = (oz / 16 / lb) * 1728;
  const size = SIZES.reduce((a, b) => (Math.abs(Math.log(vol / b[4] / 6)) < Math.abs(Math.log(vol / a[4] / 6)) ? b : a)), turns = vol / size[4], n = Math.min(14, Math.max(1, Math.round(turns)));
  const kind = pours ? "Straight auger, free flow set" : "Self feeding auger, non-free flow set", round = turns < 10 ? turns.toFixed(1) : Math.round(turns).toString();
  return (
    <section id="fill" className="fillit" style={{ "--dust": color } as React.CSSProperties}>
      <div className="jarside">
        <svg viewBox="0 0 300 400" role="img" aria-label={`A jar of ${name.toLowerCase()}, filled in ${n} layers, one for every turn`} key={`${k}-${w}`}>
          <defs><clipPath id="in"><path d="M58 92 Q52 104 52 124 V352 Q52 374 76 374 H224 Q248 374 248 352 V124 Q248 104 242 92 Z" /></clipPath></defs>
          <g clipPath="url(#in)"><rect width="300" height="400" fill="#fffdf8" />{Array.from({ length: n }, (_, i) => { const h = 250 / n, y = 374 - h * (i + 1); return <path key={i} className="layer" style={{ animationDelay: `${i * 0.09}s` }} d={`M40 ${y + h + 1} V${y} Q150 ${y - Math.min(16, h * 0.6)} 260 ${y} V${y + h + 1} Z`} fill={color} stroke="#1d1a16" strokeOpacity={i === n - 1 ? 0 : 0.28} strokeWidth="1.6" />; })}</g>
          <path d="M58 66 H242 V88 Q256 102 256 124 V352 Q256 382 224 382 H76 Q44 382 44 352 V124 Q44 102 58 88 Z" fill="rgb(255 255 255 / .1)" stroke="#1d1a16" strokeWidth="6" /><path d="M66 128 V330" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity=".75" /><rect x="50" y="46" width="200" height="22" rx="7" fill="#1d1a16" />
        </svg>
        <p><b>{round}</b> {Math.round(turns * 10) === 10 ? "turn" : "turns"}. Every stripe is one.</p>
      </div>
      <div className="ask">
        <h2>What do you fill?</h2>
        <fieldset className="dusts"><legend className="sr-only">Product</legend>{FILLS.map(([f, c], i) => <label key={f} className="pick"><input type="radio" name="dust" checked={k === i} onChange={() => setK(i)} /><span><i style={{ background: c }} />{f}</span></label>)}</fieldset>
        <label className="slide"><span>How much goes in? <output>{say(oz)}</output></span><input type="range" min={0} max={STOPS.length - 1} value={w} onChange={(e) => setW(+e.target.value)} aria-valuetext={say(oz)} /></label>
        <div className="sum" aria-live="polite"><h3>Try the No. {size[0]}</h3><p>{say(oz)} of {name.toLowerCase()} takes up about {vol < 10 ? vol.toFixed(1) : Math.round(vol)} cubic inches. This one is {inch(size[1])} wide and moves {size[4] < 1 ? size[4].toFixed(2) : size[4].toFixed(1)} of them a turn.</p><p className="kind">{kind}</p></div>
        <p className="acts"><a className="btn" href={mail(`Tooling for ${name.toLowerCase()}, ${say(oz)}`, `Hi,\n\nPlease quote tooling for this fill.\n\nProduct: ${name}\nFill weight: ${say(oz)}\nMy first guess: No. ${size[0]} (${inch(size[1])} outer, ${inch(size[2])} pitch, ${inch(size[3])} stem)\nType: ${kind.toLowerCase()}\n\nOur filling machine (make and model):\nContainer opening:\nHow many we need:\n\nMy phone number:\n\nThank you`)}>Get a quote for this</a></p>
        <p className="small">A first guess from average densities. The free fill test gives the real answer.</p>
      </div>
    </section>
  );
}
