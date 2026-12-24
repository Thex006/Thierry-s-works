"use client";

import { useEffect, useRef, useState } from "react";
import { fit, parts, type Hurts } from "@/lib/set";
import spots from "@/lib/flat.json";

/** The 2D page: one picture of the same table, laid so the bear lands in the same place, with a button on each part of its body. */
export default function Flat({ hurts, onPress, onReady }: { hurts: Hurts; onPress: (id: string) => void; onReady: () => void }) {
  const box = useRef<HTMLDivElement>(null), [f, set] = useState({ u: 0, x: 0, y: 0 });
  useEffect(() => {
    const o = new ResizeObserver(([e]) => set(fit(e.contentRect.width, e.contentRect.height)));
    if (box.current) o.observe(box.current);
    return () => o.disconnect();
  }, []);
  const k = f.u / spots.u;
  return (
    <div ref={box} className="fill flat" style={{ visibility: f.u ? "visible" : "hidden" }}>
      <div style={{ position: "absolute", left: f.x - spots.x * k, top: f.y - spots.y * k, width: spots.w * k, height: spots.h * k }}>
        <img src="/flat/table.webp" alt="" onLoad={onReady} ref={(i) => { if (i?.complete) onReady(); }} />
        {parts.map((p) => {
          const at = (spots.at as Record<string, number[]>)[p.id];
          return p.spot && at && (
            <button key={p.id} type="button" aria-pressed={hurts.includes(p.id)} aria-label={`Fáj a macinak: ${p.name}`} style={{ left: `${at[0]}%`, top: `${at[1]}%` }} onClick={() => onPress(p.id)}>
              {hurts.includes(p.id) && <img src="/set/plaster.webp" alt="" style={{ rotate: `${-p.spot.turn - 0.12}rad` }} />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
