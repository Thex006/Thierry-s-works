"use client";

import { useEffect, useMemo, useState } from "react";
import { DRIVER, EDGE, LEN, OUT, PINS, TIP, TOP, clamp01, edge, pinY } from "@/lib/lock";

const L = 2.3;
/** The same lock as a flat drawing, worked by a slider. */
export default function LockDrawing() {
  const [v, setV] = useState(35);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    const go = (t: number) => { const k = clamp01((t - t0 - 500) / 2600); setV(35 + (100 - 35) * (1 - Math.pow(1 - k, 3))); if (k < 1) raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go);
    return () => cancelAnimationFrame(raf);
  }, [touched]);
  const d = OUT * (1 - v / 100);
  const open = v > 99;
  const key = useMemo(() => {
    const x0 = -L - 0.25;
    let p = `M${x0} .62L${TIP - 0.22} .62L${TIP} .42`;
    for (let x = TIP; x >= -2; x -= 0.03) p += `L${x.toFixed(2)} ${(-edge(x)).toFixed(3)}`;
    return `${p}L${x0} ${-EDGE}L${x0} -.52L${x0 - 0.35} -.52A1.12 1.12 0 1 0 ${x0 - 0.35} .82L${x0} .82Z`;
  }, []);
  return (
    <div>
      <svg viewBox="-5.6 -3 8.4 4.7" className="w-full overflow-visible" role="img" aria-label={open ? "Lock drawing: all five pins line up and the barrel can turn" : "Lock drawing: the pins block the barrel"}>
        <rect x={-L} y={-TOP - 0.35} width={L * 2} height={TOP + 1.8} rx=".12" fill="#93a3aa" />
        <rect x={-L} y="-1" width={L * 2} height="2" fill={open ? "#e0b04c" : "#c99a43"} style={{ transition: "fill .3s" }} />
        <rect x={-L} y={-EDGE - 0.05} width={L * 2} height="1" fill="#6e4f1d" />
        {PINS.map((x) => <rect key={x} x={x - 0.2} y={-TOP} width=".4" height={TOP + 0.4} fill="#12232e" opacity=".55" />)}
        <g transform={`translate(${d.toFixed(3)} 0)`}>
          <path d={key} fill="#eef2f2" stroke="#12232e" strokeWidth=".04" />
          <circle cx={-L - 2.02} cy=".15" r=".34" fill="#d9e1e3" stroke="#12232e" strokeWidth=".04" />
        </g>
        {PINS.map((x, i) => {
          const y = pinY(i, d), top = y + LEN[i], s = top + DRIVER, n = 6;
          const z = Array.from({ length: n * 2 + 1 }, (_, k) => `${x + (k % 2 ? 0.12 : -0.12)},${-(s + ((TOP - s) * k) / (n * 2))}`).join(" ");
          return (
            <g key={x}>
              <path d={`M${x} ${-y}L${x + 0.17} ${-y - 0.13}V${-top}H${x - 0.17}V${-y - 0.13}Z`} fill="#c4673a" />
              <rect x={x - 0.17} y={-s} width=".34" height={DRIVER} fill="#eef2f2" />
              <polyline points={z} fill="none" stroke="#eef2f2" strokeWidth=".045" />
            </g>
          );
        })}
        <path d={`M${-L - 0.3} -1H${L + 0.3}`} stroke={open ? "#12232e" : "#d8391b"} strokeWidth=".05" strokeDasharray={open ? "0" : ".12 .08"} />
      </svg>
      <label className="mt-6 block">
        <span className="body-1 flex justify-between"><span>Slide the key in</span><span aria-live="polite">{open ? "Pins aligned. It turns." : "Blocked"}</span></span>
        <input type="range" min={0} max={100} step={0.5} value={v} onChange={(e) => { setTouched(true); setV(Number(e.target.value)); }} className="slider mt-3" />
      </label>
    </div>
  );
}
