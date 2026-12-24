"use client";

import { useEffect, useRef, useState } from "react";
import { byId, cards, fit } from "@/lib/cards";
import spots from "@/lib/flat.json";
import Spread from "./Spread";

/** The 2D page: one picture of the same mantelpiece, with a button on each card. */
export default function Flat({ open, message, onPick, onReady }: { open: string | null; message: string; onPick: (id: string | null) => void; onReady: () => void }) {
  const box = useRef<HTMLDivElement>(null), [f, set] = useState({ u: 0, x: 0, y: 0 }), k = f.u / spots.u, card = byId(open);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => set(fit(e.contentRect.width, e.contentRect.height)));
    if (box.current) o.observe(box.current);
    return () => o.disconnect();
  }, []);
  return (
    <div ref={box} className="fill flat" style={{ visibility: f.u ? "visible" : "hidden" }}>
      <div style={{ position: "absolute", left: f.x - spots.x * k, top: f.y - spots.y * k, width: spots.w * k, height: spots.h * k }}>
        <img src="/flat/mantel.webp" alt="" onLoad={onReady} ref={(i) => { if (i?.complete) onReady(); }} />
        {cards.map((c) => {
          const [left, top, width, height] = (spots.at as Record<string, number[]>)[c.id];
          return <button key={c.id} type="button" aria-label={`Open ${c.title} by ${c.by}`} style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }} onClick={() => onPick(c.id)} />;
        })}
      </div>
      {card && <button type="button" className="shown" aria-label="Close the card" onClick={() => onPick(null)} style={{ left: f.x, top: f.y - f.u * 0.55 }}><Spread card={card} message={message} /></button>}
    </div>
  );
}
