"use client";

import { EnvelopeSimple } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { WALL, WALLS } from "@/lib/looks";
import { quad, type Quad } from "@/lib/quad";
import { GLAZES, mail, rgb } from "@/lib/shop";

const FINISH = ["Glossy", "Satin", "Matt"], THICK = ["I don't know", "5 mm", "6 mm", "7 mm", "8 mm", "9 mm", "10 mm", "12 mm"];
const lin = (hex: string) => rgb(hex).map((v) => Math.max(0.004, v * v * 0.95));

/** Describe a missing tile: the wall turns into it, and the email writes itself. */
export function Match() {
  const canvas = useRef<HTMLCanvasElement>(null), wall = useRef<Quad | null>(null);
  const [w, setW] = useState(150), [h, setH] = useState(75), [thick, setThick] = useState(THICK[0]), [glaze, setGlaze] = useState(0), [own, setOwn] = useState("#8c5a7a"), [finish, setFinish] = useState(0), [many, setMany] = useState("1");
  const other = glaze === GLAZES.length, hex = other ? own : GLAZES[glaze][1], name = other ? `my own colour (${own})` : GLAZES[glaze][0].toLowerCase(), n = Math.max(1, Math.round(+many || 1));
  const set = { ...WALLS, HALF: [w / 2000, h / 2000], uGlaze: lin(hex), uDull: [0, 0.35, 1][finish] }, latest = useRef(set);
  useEffect(() => { latest.current = set; wall.current?.draw(set); });
  useEffect(() => {
    const el = canvas.current!, seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; seen.disconnect(); wall.current = quad(el, WALL); wall.current?.draw(latest.current); }, { rootMargin: "400px" });
    seen.observe(el); return () => { seen.disconnect(); wall.current?.stop(); wall.current = null; };
  }, []);
  const text = `Hello,\n\nI'm trying to match a tile.\n\nSize: ${w} x ${h} mm\nThickness: ${thick}\nColour: ${name}\nFinish: ${FINISH[finish].toLowerCase()}\nHow many: ${n}\n\nI'm adding a photo of it next to a ruler, in daylight.\n\nMy name:\nMy phone number:\n`;
  const side = (label: string, v: number, to: (n: number) => void) => <label className="area"><span>{label} <b>{v} mm</b></span><input type="range" min={20} max={300} step={5} value={v} onChange={(e) => to(+e.target.value)} /></label>;

  return (
    <div className="match-grid">
      <div className="view"><canvas ref={canvas} role="img" aria-label={`A wall of ${name} ${FINISH[finish].toLowerCase()} tiles, ${w} by ${h} millimetres, with one missing`} /></div>
      <form className="picks" onSubmit={(e) => e.preventDefault()}>
        <h2>Describe the one that&apos;s missing</h2>
        <p>Measure what&apos;s left of it, and this wall turns into yours.</p>
        {side("Width", w, setW)}{side("Height", h, setH)}
        <fieldset className="dots"><legend>Colour: <b>{other ? "My own" : GLAZES[glaze][0]}</b></legend>{GLAZES.map(([c, x], i) => <label key={c} title={c}><input type="radio" name="glaze" checked={i === glaze} onChange={() => setGlaze(i)} /><span style={{ background: x }}><i className="sr-only">{c}</i></span></label>)}<label className="own" title="Pick your own colour"><input type="color" aria-label="My own colour" value={own} onChange={(e) => { setOwn(e.target.value); setGlaze(GLAZES.length); }} onClick={() => setGlaze(GLAZES.length)} /><span data-on={other || undefined}>Other</span></label></fieldset>
        <fieldset className="row"><legend>Finish</legend>{FINISH.map((f, i) => <label key={f}><input type="radio" name="finish" checked={i === finish} onChange={() => setFinish(i)} /><span>{f}</span></label>)}</fieldset>
        <div className="pair">
          <label>Thickness<select value={thick} onChange={(e) => setThick(e.target.value)}>{THICK.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>How many?<input type="number" inputMode="numeric" min={1} max={9999} value={many} onChange={(e) => setMany(e.target.value)} onBlur={() => setMany(String(n))} /></label>
        </div>
        <div className="sum"><p>Add a photo of the tile next to a ruler. Your email opens with the rest filled in.</p><a className="btn" href={mail(`Can you match this tile? ${w} x ${h} mm, ${other ? own : GLAZES[glaze][0].toLowerCase()}`, text)}><span>Email my tile</span> <EnvelopeSimple weight="fill" size={20} /></a></div>
      </form>
    </div>
  );
}
