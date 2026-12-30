"use client";

import { ArrowsHorizontal } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useRef, useState } from "react";

/** Measurements of the kitchen in the picture, in the same 1200 by 800 space as the picture. */
const dims = [
  { a: [515.5, 720], b: [947.5, 595.4], ticks: [[467.4, 671.2], [875.1, 571.9]], text: "2700", at: [604, 688], turn: -16 },
  { a: [430.2, 680.3], b: [425.9, 474.2], ticks: [[467.4, 671.2], [464.1, 470.3]], text: "900", at: [418, 590], turn: -90 },
  { a: [-120, 134.3], b: [265, 172.5], ticks: [[-118, 158.4], [265.7, 191.8]], text: "1800", at: [226, 160], turn: 5.6 },
] as const;

function Dims() {
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden className="dims">
      {dims.map((d) => (
        <g key={d.text}>
          <line x1={d.a[0]} y1={d.a[1]} x2={d.b[0]} y2={d.b[1]} />
          {d.ticks.map((t, i) => { const e = i ? d.b : d.a; return <line key={i} className="thin" x1={t[0]} y1={t[1]} x2={e[0] + (e[0] - t[0]) * 0.25} y2={e[1] + (e[1] - t[1]) * 0.25} />; })}
          {[d.a, d.b].map((e, i) => <circle key={i} cx={e[0]} cy={e[1]} r={3.4} />)}
          <text transform={`translate(${d.at[0]} ${d.at[1]}) rotate(${d.turn})`} textAnchor="middle">{d.text}</text>
        </g>
      ))}
    </svg>
  );
}

/** The same kitchen twice, as a drawing and as a finished room, with a divide you can drag. */
export default function Wipe({ hide }: { hide?: React.RefObject<number> }) {
  const [v, setV] = useState(100);
  const [ready, setReady] = useState(false);
  const touched = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const val = useRef(100);
  val.current = v;

  useEffect(() => {
    const imgs = Array.from(box.current!.querySelectorAll("img"));
    let live = true;
    Promise.all(imgs.map((i) => i.decode().catch(() => {}))).then(() => { if (live) setReady(true); });
    return () => { live = false; };
  }, []);

  // Opens on the full drawing, then pulls the divide back to the middle.
  useEffect(() => {
    if (!ready) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(52); return; }
    let raf = 0;
    const t0 = performance.now() + 700;
    const tick = (now: number) => {
      if (touched.current) return;
      const k = Math.min(1, Math.max(0, (now - t0) / 1700));
      setV(100 - 48 * (1 - Math.pow(1 - k, 4)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  // While the 3D page scrolls away from the first view, the drawing slides out for good.
  useEffect(() => {
    if (!hide) return;
    let was = "";
    let raf = requestAnimationFrame(function tick() {
      const w = `${(val.current * (1 - hide.current)).toFixed(2)}%`;
      if (w !== was) { was = w; box.current?.style.setProperty("--w", w); }
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [hide]);

  return (
    <div ref={box} className={`wipe ${ready ? "is-ready" : ""}`} style={hide ? undefined : { ["--w" as string]: `${v}%` }}>
      <img src="/hero.webp" alt="A finished kitchen in oak and pale stone, with sun coming through a steel framed window" width={1920} height={1280} fetchPriority="high" />
      <div className="wipe-draw">
        <img src="/drawing.webp" alt="The same kitchen as a pencil drawing with its measurements in millimetres" width={1920} height={1280} fetchPriority="high" />
        <Dims />
      </div>
      <span aria-hidden className="wipe-line"><i><ArrowsHorizontal size={20} weight="bold" /></i></span>
      <input type="range" min={0} max={100} step={0.5} value={v} aria-label="Slide between the drawing and the finished kitchen" onPointerDown={() => { touched.current = true; }} onKeyDown={() => { touched.current = true; }} onChange={(e) => setV(Number(e.target.value))} />
    </div>
  );
}
