"use client";

import { useEffect, useState } from "react";
import { EVENT, PAINTS, setPaint, setPlate, wish } from "@/lib/paint";

/** Keeps a part of the page in step with the wish for the car. */
export function useWish() { const [, go] = useState(0); useEffect(() => { const f = () => go((n) => n + 1); addEventListener(EVENT, f); return () => removeEventListener(EVENT, f); }, []); return wish; }

export function Swatches({ name }: { name: string }) {
  const { paint } = useWish();
  return (
    <div className="swatches" role="radiogroup" aria-label="Colour of the car">
      {PAINTS.map((p, i) => <label key={p.id} className="pick chip" style={{ background: p.css }}><input type="radio" name={name} checked={i === paint} onChange={() => setPaint(i)} aria-label={p.name} /><span /></label>)}
      <b aria-live="polite">{PAINTS[paint].name}</b>
    </div>
  );
}

export function Plate({ label }: { label: string }) {
  const { plate } = useWish(), blank = plate === "HAREFIELD" ? "" : plate;
  return <label className="field">{label}<input className="plate" value={blank} maxLength={9} autoComplete="off" spellCheck={false} placeholder="YOUR REG" onChange={(e) => setPlate(e.target.value || "HAREFIELD")} /></label>;
}
