"use client";

import { ArrowsClockwise, Copy } from "@phosphor-icons/react";
import { useState } from "react";
import { SHOTS, TASTES } from "@/lib/shots";

const HOLES = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3; return [200 + 112 * Math.sin(a), 200 - 112 * Math.cos(a)].map((v) => +v.toFixed(2)); });

/** Load a six-shooter: a revolver's cylinder with a shot glass in each chamber. */
export default function Six() {
  const [six, setSix] = useState<(number | null)[]>([1, null, null, null, null, null]), [turn, setTurn] = useState(-1), [taste, setTaste] = useState(-1), [told, setTold] = useState("");
  const fits = (t: string) => taste < 0 || t.includes(String(taste)), full = six.filter(Boolean).length;
  const load = (no: number) => {
    const has = six.indexOf(no); setTold("");
    if (has >= 0) return setSix(six.map((s) => (s === no ? null : s)));
    const free = six.indexOf(null), at = free < 0 ? ((-turn % 6) + 6) % 6 : free; setSix(six.map((s, i) => (i === at ? no : s)));
    setTurn((t) => { let n = -(at + 1); while (n > t) n -= 6; while (n <= t - 6) n += 6; return n; });
  };
  const spin = () => { const pool = SHOTS.filter((s) => fits(s.taste)).map((s) => s.no); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; } setSix([0, 1, 2, 3, 4, 5].map((i) => pool[i])); setTurn((t) => t - 12 - Math.floor(Math.random() * 6)); setTold(""); };
  const copy = async () => { const text = `Six-shooter, please:\n${six.filter((s) => s !== null).map((s) => `No ${s} ${SHOTS[s - 1].name}`).join("\n")}`; try { await navigator.clipboard.writeText(text); setTold("Copied. Paste it to your friends, or show it at the bar."); } catch { setTold("Your browser doesn’t allow copying. Show this screen at the bar."); } };
  return (
    <section id="shots" className="part six">
      <div className="head"><h2>Load a six&#8209;shooter</h2><p className="lead">Every number is a shot on the card. Tap six of them, or let the cylinder decide.</p></div>
      <div className="range">
        <div className="gun">
          <svg viewBox="0 0 400 400" role="img" aria-label={`${full} of 6 chambers loaded`}>
            <defs>
              <radialGradient id="steel" cx=".38" cy=".30" r=".85"><stop offset="0" stopColor="#8c8d90" /><stop offset=".45" stopColor="#4b4c50" /><stop offset="1" stopColor="#17171a" /></radialGradient>
              <linearGradient id="bore" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#050505" /><stop offset="1" stopColor="#6d6e72" /></linearGradient>
              <radialGradient id="wet" cx=".36" cy=".28" r=".8"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".22" stopColor="#fff" stopOpacity=".08" /><stop offset=".75" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".45" /></radialGradient>
            </defs>
            <g className="wheel" style={{ transform: `rotate(${turn * 60}deg)` }}>
              <path d={`M200 6 ${[0, 1, 2, 3, 4, 5].map((i) => { const p = (deg: number, r: number) => { const a = ((i * 60 + deg) * Math.PI) / 180; return `${(200 + r * Math.sin(a)).toFixed(1)} ${(200 - r * Math.cos(a)).toFixed(1)}`; }; return `A194 194 0 0 1 ${p(20, 194)} Q${p(30, 158)} ${p(40, 194)} A194 194 0 0 1 ${p(60, 194)}`; }).join(" ")} Z`} fill="url(#steel)" stroke="#a5a6aa" strokeWidth="1.5" />
              {HOLES.map(([x, y], i) => { const s = six[i]; return <g key={i}><circle cx={x} cy={y} r="47" fill="url(#bore)" /><circle cx={x} cy={y} r="42" fill="#0a0a0b" />{s && <><circle cx={x} cy={y} r="40" fill={SHOTS[s - 1].hex} /><circle cx={x} cy={y} r="40" fill="url(#wet)" /><circle cx={x} cy={y} r="41" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2.5" /></>}{s && <text x={x} y={y} dy=".36em" textAnchor="middle" style={{ transform: `rotate(${-turn * 60}deg)`, transformOrigin: `${x}px ${y}px` }}>{s}</text>}</g>; })}
              <circle cx="200" cy="200" r="34" fill="url(#bore)" /><circle cx="200" cy="200" r="24" fill="#1b1b1e" stroke="#77787c" strokeWidth="2" />
            </g>
          </svg>
          <p className="acts"><button type="button" className="btn" onClick={spin}><ArrowsClockwise weight="bold" size={20} /> Spin it</button><button type="button" className="btn line" onClick={() => { setSix(six.map(() => null)); setTold(""); }}>Empty it</button></p>
        </div>
        <div className="order" aria-live="polite">
          <h3>{full === 6 ? "Loaded." : full ? `${6 - full} to go.` : "Empty. Pick a number."}</h3>
          <ol>{six.map((s, i) => <li key={i} className={s ? "" : "none"}>{s ? <><i style={{ background: SHOTS[s - 1].hex }} /><div><b>{SHOTS[s - 1].name}</b><span>{SHOTS[s - 1].what}</span></div></> : <><i /><div><span>Free chamber</span></div></>}</li>)}</ol>
          <p className="acts"><button type="button" className="btn cream" disabled={!full} onClick={copy}><Copy weight="bold" size={20} /> Copy the order</button></p>
          <p className="small">{told || "Six shots, six friends. Over 18s only, and please drink responsibly."}</p>
        </div>
      </div>
      <fieldset className="tastes"><legend>Show me something</legend>{["anything", ...TASTES].map((t, i) => <label key={t} className="pick"><input type="radio" name="taste" checked={taste === i - 1} onChange={() => setTaste(i - 1)} /><span>{t}</span></label>)}</fieldset>
      <ul className="card101">{SHOTS.map((s) => <li key={s.no}><button type="button" aria-pressed={six.includes(s.no)} data-out={!fits(s.taste) || undefined} style={{ "--c": s.hex } as React.CSSProperties} aria-label={`Number ${s.no}, ${s.name}: ${s.what}`} title={`${s.name}: ${s.what}`} onClick={() => load(s.no)}>{s.no}</button></li>)}</ul>
    </section>
  );
}
