"use client";

import { useState } from "react";
import { DRAWINGS, GLASS, mail } from "@/lib/house";

/** The visitor colors a window, pane by pane. Its light falls on the floor below. */
export default function Draw() {
  const [which, setWhich] = useState(0), [ink, setInk] = useState(6), [own, setOwn] = useState<Record<string, number>>({}), [w, setW] = useState(24), [h, setH] = useState(36);
  const d = DRAWINGS[which], of = (i: number) => own[`${which}-${i}`] ?? d.panes[i].c, paint = (i: number) => setOwn((o) => ({ ...o, [`${which}-${i}`]: ink })), feet = (w * h) / 144;
  const count = new Map<number, number>(); d.panes.forEach((_, i) => count.set(of(i), (count.get(of(i)) ?? 0) + 1)); const glass = [...count].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${GLASS[c][0].toLowerCase()} ${n}`).join(", ");
  const path = (p: [number, number][]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
  return (
    <section id="draw" className="part draw">
      <div className="stand">
        <svg className="own" viewBox="-6 -6 212 312" role="group" aria-label={`Your window: ${d.name}`}>
          <rect x="-6" y="-6" width="212" height="312" className="frame" />
          {d.panes.map((q, i) => <path key={`${which}-${i}`} d={path(q.p)} fill={GLASS[of(i)][1]} className="pane" role="button" tabIndex={0} aria-label={`Pane ${i + 1}, ${GLASS[of(i)][0]}`} onPointerDown={() => paint(i)} onPointerEnter={(e) => { if (e.buttons === 1) paint(i); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); paint(i); } }} />)}
          <rect x="-6" y="-6" width="212" height="312" className="shine" />
        </svg>
        <svg className="floor" viewBox="0 0 200 300" aria-hidden="true">{d.panes.map((q, i) => <path key={i} d={path(q.p)} fill={GLASS[of(i)][1]} />)}</svg>
      </div>
      <div className="desk">
        <h2>Color your own window</h2>
        <p className="lead">Take a piece of glass from the drawer, then press a pane.</p>
        <fieldset className="kinds"><legend className="sr-only">Drawing</legend>{DRAWINGS.map((x, i) => <label key={x.name} className="pick"><input type="radio" name="drawing" checked={i === which} onChange={() => setWhich(i)} /><span>{x.name}</span></label>)}</fieldset>
        <fieldset className="drawer"><legend>Glass: {GLASS[ink][0]}</legend>{GLASS.map(([n, c], i) => <label key={n} className="pick"><input type="radio" name="glass" checked={i === ink} onChange={() => setInk(i)} aria-label={n} /><span style={{ background: c }} /></label>)}</fieldset>
        <div className="size"><label><span>Width <output>{w} in</output></span><input type="range" min={8} max={72} value={w} onChange={(e) => setW(+e.target.value)} /></label><label><span>Height <output>{h} in</output></span><input type="range" min={8} max={96} value={h} onChange={(e) => setH(+e.target.value)} /></label></div>
        <p className="sum" aria-live="polite"><b>{feet.toFixed(1)} square feet, {d.panes.length} pieces</b> Those two numbers make the price. We send you a scale drawing and a firm price, both free.</p>
        <p className="acts"><a className="btn" href={mail("A price for my window", `Hi,\n\nI colored a window on your website and would like a drawing and a price.\n\nDrawing: ${d.name}, ${d.panes.length} pieces\nSize: ${w} by ${h} inches (${feet.toFixed(1)} square feet)\nGlass: ${glass}\n\nWhere it goes:\n\nMy town:\n\nThank you`)}>Send this to the studio</a><button type="button" className="btn line" onClick={() => setOwn({})}>Start again</button></p>
      </div>
    </section>
  );
}
