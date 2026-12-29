"use client";

import { useMemo, useState } from "react";
import { GAS, mail } from "@/lib/house";
import { LETTERS } from "@/lib/letters";

/** The visitor's own word, bent from single line letters. A line of corners becomes one smooth tube. */
const tube = (q: number[], x: number) => { const n = q.length / 2, X = (i: number) => (q[i * 2] + x).toFixed(1), Y = (i: number) => (100 - q[i * 2 + 1]).toFixed(1); if (n < 3) return `M${X(0)} ${Y(0)}L${X(n - 1)} ${Y(n - 1)}`; let s = `M${X(0)} ${Y(0)}`; for (let i = 1; i < n - 1; i++) s += `Q${X(i)} ${Y(i)} ${((q[i * 2] + q[i * 2 + 2]) / 2 + x).toFixed(1)} ${(100 - (q[i * 2 + 1] + q[i * 2 + 3]) / 2).toFixed(1)}`; return `${s}L${X(n - 1)} ${Y(n - 1)}`; };

export default function Write() {
  const [word, setWord] = useState("Your name"), [kind, setKind] = useState("script"), [gas, setGas] = useState(0), [tall, setTall] = useState(18), [mph, setMph] = useState(45), [on, setOn] = useState(true);
  const { path, wide, long } = useMemo(() => { let x = 0, path = "", long = 0; for (const c of word) { const g = LETTERS[kind][c]; if (!g) { x += 34; continue; } for (const q of g[1]) { path += tube(q, x); for (let i = 2; i < q.length; i += 2) long += Math.hypot(q[i] - q[i - 2], q[i + 1] - q[i - 1]); } x += g[0]; } return { path, wide: Math.max(x, 60), long }; }, [word, kind]);
  const feet = (long / 72) * tall / 12, read = Math.round((tall * 24) / 10) * 10, sec = read / (mph * 1.467), hue = GAS[gas][1], name = word.trim() || "your word";
  return (
    <section id="write" className="part write">
      <div className="wall" data-on={on || undefined} style={{ "--gas": hue } as React.CSSProperties}>
        <svg viewBox={`-22 -26 ${wide + 44} 152`} role="img" aria-label={`${name} as a neon sign, ${on ? "on" : "off"}`}><path d={path} className="t5" /><path d={path} className="t4" /><path d={path} className="t3" /><path d={path} className="t2" /><path d={path} className="t1" /></svg>
        <button type="button" className="switch" role="switch" aria-checked={on} onClick={() => setOn(!on)}><i /><span>{on ? "On" : "Off"}</span></button>
      </div>
      <div className="set">
        <h2>Write yours</h2>
        <label className="word"><span>What should it say?</span><input type="text" value={word} maxLength={16} autoComplete="off" spellCheck={false} onChange={(e) => setWord(e.target.value.replace(/[^A-Za-z0-9&!'.\-?+$ ]/g, ""))} /></label>
        <fieldset className="kinds"><legend className="sr-only">Letters</legend>{[["script", "Handwriting"], ["block", "Block letters"]].map(([k, n]) => <label key={k} className="pick"><input type="radio" name="kind" checked={kind === k} onChange={() => setKind(k)} /><span>{n}</span></label>)}</fieldset>
        <fieldset className="gases"><legend>Color: {GAS[gas][0]}</legend>{GAS.map(([n, c], i) => <label key={n} className="pick"><input type="radio" name="gas" checked={gas === i} onChange={() => setGas(i)} aria-label={n} /><span style={{ "--gas": c } as React.CSSProperties} /></label>)}</fieldset>
        <label className="slide"><span>Letters <output>{tall} inches tall</output></span><input type="range" min={6} max={60} value={tall} onChange={(e) => setTall(+e.target.value)} /></label>
        <label className="slide"><span>Cars go by at <output>{mph} mph</output></span><input type="range" min={20} max={75} step={5} value={mph} onChange={(e) => setMph(+e.target.value)} /></label>
        <p className="sum" aria-live="polite"><b>A driver can read it for {sec.toFixed(1)} seconds.</b> {sec < 3 ? "That’s short. Go bigger." : sec < 6 ? "Enough for a name and an arrow." : "Plenty of time to slow down and turn in."} You see it from about {read} feet, and it takes around {Math.max(1, Math.round(feet))} feet of glass.</p>
        <p className="acts"><a className="btn" href={mail(`A sign that says ${name}`, `Hi,\n\nI wrote a sign on your website and would like a price.\n\nIt says: ${name}\nLetters: ${kind === "script" ? "handwriting" : "block letters"}, ${tall} inches tall\nColor: ${GAS[gas][0]}\nRoad: about ${mph} mph\n\nWhere it goes:\n\nMy phone number:\n\nThank you`)}>Ask what it costs</a></p>
      </div>
    </section>
  );
}
