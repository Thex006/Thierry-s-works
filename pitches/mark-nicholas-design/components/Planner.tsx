"use client";

import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { mailto } from "@/lib/content";
import { type Plan, RUN, WALK, plan } from "@/lib/plan";

const m = (v: number) => `${v.toFixed(1)} m`;

function Units({ x, y, l, flip }: { x: number; y: number; l: number; flip?: boolean }) {
  const n = Math.max(3, Math.round(l / 0.6)), w = l / n;
  const sink = Math.floor(n / 2), hob = Math.min(n - 1, sink + 2);
  return (
    <g transform={flip ? `translate(${x} ${y + RUN}) scale(1 -1)` : `translate(${x} ${y})`}>
      <rect className="fill" width={l} height={RUN} />
      {Array.from({ length: n - 1 }, (_, i) => <line key={i} className="thin" x1={(i + 1) * w} x2={(i + 1) * w} y1={0} y2={RUN} />)}
      {!flip && <><path className="thin" d={`M0 0L${w} ${RUN}M${w} 0L0 ${RUN}`} />
        <rect x={sink * w + 0.07} y={0.13} width={w - 0.14} height={0.36} rx={0.05} /><circle cx={(sink + 0.5) * w} cy={0.31} r={0.03} />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={hob * w + w * (i % 2 ? 0.7 : 0.3)} cy={i < 2 ? 0.2 : 0.45} r={0.075} />)}</>}
    </g>
  );
}

function Drawing({ l, w, p }: { l: number; w: number; p: Plan }) {
  const s = Math.min(8.2 / (l + 1.1), 5.6 / (w + 1.1)), T = 0.16;
  const ix = p.kind === "island" ? (l - p.w) / 2 : 0, iy = RUN + WALK;
  return (
    <svg viewBox="0 0 8.2 5.6" className="plan" role="img" aria-label={`Floor plan of a room ${m(l)} by ${m(w)}`}>
      <defs><pattern id="hatch" width="0.09" height="0.09" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line y2="0.09" /></pattern></defs>
      <g transform={`translate(${(8.2 - (l + 0.65) * s) / 2 + 0.65 * s} ${(5.6 - (w + 0.65) * s) / 2 + 0.65 * s}) scale(${s})`} style={{ ["--s" as string]: 1 / s }}>
        <path className="wall" fillRule="evenodd" d={`M${-T} ${-T}H${l + T}V${w + T}H${-T}ZM0 0H${l}V${w}H0Z`} />
        <path className="open" d={`M${l + T / 2} ${w * 0.3}V${w * 0.85}`} strokeWidth={T * 0.98} /><path d={`M${l} ${w * 0.3}V${w * 0.85}M${l + T} ${w * 0.3}V${w * 0.85}M${l + T / 2} ${w * 0.3}V${w * 0.85}`} className="thin" />
        <Units x={0} y={0} l={l} />
        {p.kind === "facing" && <Units x={0} y={w - RUN} l={l} flip />}
        {p.kind === "island" && (
          <g>
            <rect className="fill top" x={ix} y={iy} width={p.w} height={p.d} />
            {Array.from({ length: p.seats }, (_, i) => <circle key={i} className="fill" cx={ix + (p.w * (i + 0.5)) / p.seats} cy={iy + p.d + 0.08} r={0.17} />)}
            <text x={l / 2} y={iy + p.d / 2} dy=".35em">{m(p.w)} × {m(p.d)}</text>
            {[[l / 2, RUN, l / 2, iy], [0, iy + p.d / 2, ix, iy + p.d / 2], [ix + p.w, iy + p.d / 2, l, iy + p.d / 2]].map(([a, b, c, d], i) => <line key={i} className="walk" x1={a} y1={b} x2={c} y2={d} />)}
          </g>
        )}
        {[[0, -0.42, l, -0.42], [-0.42, 0, -0.42, w]].map(([a, b, c, d], i) => (
          <g key={i}><line x1={a} y1={b} x2={c} y2={d} />{[[a, b], [c, d]].map(([x, y], j) => <path key={j} d={`M${x - 0.06} ${y + 0.06}L${x + 0.06} ${y - 0.06}`} />)}
            <g transform={i ? `translate(-0.42 ${w / 2}) rotate(-90)` : `translate(${l / 2} -0.42)`}><rect className="paper" x={-0.5 / s} y={-0.2 / s} width={1 / s} height={0.4 / s} /><text dy=".35em">{Math.round((i ? w : l) * 1000)}</text></g></g>
        ))}
      </g>
    </svg>
  );
}

export default function Planner() {
  const [l, setL] = useState(5.2);
  const [w, setW] = useState(4);
  const p = plan(l, w);
  const head = p.kind === "island" ? `${m(p.w)} by ${m(p.d)}` : p.kind === "facing" ? "Not quite" : "Too tight";
  const text = p.kind === "island"
    ? `An island this size leaves ${m(WALK).replace(".0", "")} to walk all the way round${p.seats ? `, and seats ${p.seats}` : ", but no room for stools"}.`
    : p.kind === "facing"
      ? `An island needs the room to be ${p.short}. Units on both long walls work well here, with ${m(p.gap)} between them.`
      : `An island needs the room to be ${p.short}. One good run of units along the wall is the way to go.`;
  return (
    <div className="grid border border-blue lg:grid-cols-[1.5fr_1fr]">
      <div className="p-4 sm:p-8"><Drawing l={l} w={w} p={p} /></div>
      <div className="flex flex-col border-t border-blue lg:border-l lg:border-t-0">
        <div className="space-y-6 p-6 sm:p-8">
          {([["Room length", l, setL, 2.6, 8], ["Room depth", w, setW, 2, 6]] as const).map(([label, v, set, min, max]) => (
            <label key={label} className="block">
              <span className="body-1 flex justify-between"><span>{label}</span><span className="tabular-nums">{m(v)}</span></span>
              <input type="range" className="slider" min={min} max={max} step={0.1} value={v} style={{ ["--v" as string]: `${((v - min) / (max - min)) * 100}%` }} onChange={(e) => set(Number(e.target.value))} />
            </label>
          ))}
        </div>
        <div className="answer flex flex-1 flex-col justify-between gap-6 p-6 sm:p-8" aria-live="polite">
          <div><p className="body-1">{p.kind === "island" ? "Yes, an island fits" : "Does an island fit?"}</p><p className="heading-1 mt-2">{head}</p><p className="title-2 mt-4 max-w-[420px]">{text}</p></div>
          <a className="btn paper button-lg justify-center" href={mailto("My kitchen", `Hello Mark,\n\nMy room is about ${m(l)} by ${m(w)}. I tried the planner on the website and it said: ${head}. ${text}\n\nCan we book a first meeting at the showroom?\n\nMy name:\nMy phone number:\n`)}><EnvelopeSimple size={22} weight="bold" aria-hidden /> Ask a designer</a>
        </div>
      </div>
    </div>
  );
}
