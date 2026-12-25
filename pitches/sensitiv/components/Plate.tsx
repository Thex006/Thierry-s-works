"use client";

import { Pause, Play } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";

const W = 52, H = 112, CELL = 9, GAP = 40;
const phase = (t: number) => (t < 0.2 ? "Sarokra érkezik" : t < 0.42 ? "Átgördül a talpon" : t < 0.62 ? "Elrugaszkodik" : "A levegőben van");
/** Blue hardly touches, red presses: the same colours as on the shop's own pressure maps. */
function colour(v: number) {
  const stop = [[24, 20, 70], [70, 38, 160], [34, 96, 230], [10, 180, 210], [48, 200, 90], [240, 220, 40], [255, 140, 20], [230, 36, 38]], x = Math.min(0.999, Math.max(0, v)) * (stop.length - 1), i = Math.floor(x), f = x - i;
  return `rgb(${stop[i].map((a, k) => Math.round(a + (stop[i + 1][k] - a) * f)).join(" ")})`;
}

/** A sensor plate under two feet: the slider walks one step across it. */
export function Plate() {
  const canvas = useRef<HTMLCanvasElement>(null), map = useRef<Float32Array | null>(null), at = useRef(0.46), [step, setStep] = useState(0.46), [runs, setRuns] = useState(false);
  const draw = (t: number) => {
    const c = canvas.current?.getContext("2d"), m = map.current;
    if (!c || !m) return;
    c.fillStyle = "#0e0c2b"; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    for (const side of [0, 1]) {
      const u = (t + side * 0.5) % 1, on = u < 0.62 ? Math.min(1, u / 0.05, (0.62 - u) / 0.06) : 0, centre = 0.86 - 0.78 * Math.min(1, u / 0.6);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const d = (y / H - centre) / 0.24, v = m[y * W + (side ? W - 1 - x : x)] * on * (0.10 + 1.02 * Math.exp(-d * d));
        c.fillStyle = v > 0.035 ? colour(v) : "#1b1845";
        c.fillRect(((side ? 0 : W + GAP / CELL) + (side ? x : x)) * CELL, y * CELL, CELL - 1.6, CELL - 1.6);
      }
    }
  };
  useEffect(() => {
    const i = new Image();
    i.onload = () => { const c = Object.assign(document.createElement("canvas"), { width: W, height: H }).getContext("2d")!; c.drawImage(i, 0, 0, W, H); const d = c.getImageData(0, 0, W, H).data; map.current = Float32Array.from({ length: W * H }, (_, k) => d[k * 4] / 255); draw(at.current); };
    i.src = "/set/plate.webp";
  }, []);
  useEffect(() => { at.current = step; draw(step); }, [step]);
  useEffect(() => {
    if (!runs) return;
    let id = 0, last = performance.now();
    const go = (now: number) => { const t = (at.current + (now - last) / 2600) % 1; last = now; setStep(t); id = requestAnimationFrame(go); };
    id = requestAnimationFrame(go);
    return () => cancelAnimationFrame(id);
  }, [runs]);
  return (
    <div className="plate">
      <canvas ref={canvas} width={(W * 2) * CELL + GAP} height={H * CELL} role="img" aria-label="Két talp nyomástérképe egy lépés közben" />
      <div className="roll">
        <p><span>Bal láb</span><strong>{phase((step + 0.5) % 1)}</strong></p><p><span>Jobb láb</span><strong>{phase(step)}</strong></p>
        <button type="button" className="btn" onClick={() => setRuns(!runs)}>{runs ? <Pause weight="fill" size={20} /> : <Play weight="fill" size={20} />}<span>{runs ? "Állj" : "Séta"}</span></button>
        <label><span>Egy lépés, lassan</span><input type="range" min={0} max={0.999} step={0.005} value={step} onChange={(e) => { setRuns(false); setStep(+e.target.value); }} /></label>
      </div>
    </div>
  );
}
