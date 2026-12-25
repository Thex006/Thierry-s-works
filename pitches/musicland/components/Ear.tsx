"use client";

import { Pause, Play } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { listen, play, stop, wear } from "@/lib/sound";

/** The Goldmine grades the shop works with, and what each is worth next to a near mint copy. */
const GRADES = [
  ["M", "Mint", "Bontatlan vagy olyan, mintha az lenne. Se hang, se karc.", "a legdrágább", 100],
  ["NM", "Near Mint", "Alig játszották. Csendes, legfeljebb egy halvány nyom látszik rajta.", "ehhez mérjük a többit", 100],
  ["VG+", "Very Good Plus", "Vigyáztak rá, de szólt. Pár finom hajszálkarc, néha egy pattanás.", "az NM ár fele", 50],
  ["VG", "Very Good", "Hallani, hogy élt. Halk szakaszoknál sercegés, a karcok jól látszanak.", "az NM ár negyede", 25],
  ["G", "Good", "Végig serceg, de még végigmegy. Annak, aki mindenáron ezt keresi.", "az NM ár 10–15%-a", 13],
  ["P", "Poor", "Ugrik, recseg, falra való. Vagy annak, akinek ez az egy hiányzik.", "az NM ár 0–5%-a", 4],
] as const;

export function Ear() {
  const [g, setG] = useState(2), [on, setOn] = useState(false), art = useRef<HTMLCanvasElement>(null);
  useEffect(() => listen(setOn), []);
  useEffect(() => {
    const c = art.current, x = c?.getContext("2d"); if (!c || !x) return; const S = c.width; x.clearRect(0, 0, S, S); x.save(); x.translate(S / 2, S / 2); x.beginPath(); x.arc(0, 0, S * 0.492, 0, 7); x.arc(0, 0, S * 0.172, 0, 7, true); x.clip();
    let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, n = [0, 3, 16, 60, 150, 320][g];
    for (let i = 0; i < n; i++) { const a = r() * 6.283, d = (0.2 + r() * 0.29) * S, long = S * (0.02 + r() ** 3 * 0.3), t = r() * 6.283, round = r() < 0.45; x.lineWidth = 0.6 + r() * (g > 3 ? 1.9 : 1.1); x.strokeStyle = `rgba(255,250,245,${0.12 + r() * (0.16 + g * 0.07)})`; x.beginPath(); if (round) x.arc(0, 0, d, a, a + long / d); else { const X = Math.cos(a) * d, Y = Math.sin(a) * d; x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(t) * long * 0.5 + (r() - 0.5) * 14, Y + Math.sin(t) * long * 0.5 + (r() - 0.5) * 14, X + Math.cos(t) * long, Y + Math.sin(t) * long); } x.stroke(); }
    for (let i = 0; i < n * 2.2; i++) { const a = r() * 6.283, d = (0.18 + r() * 0.31) * S; x.fillStyle = `rgba(255,250,245,${0.12 + r() * 0.3})`; x.beginPath(); x.arc(Math.cos(a) * d, Math.sin(a) * d, 0.5 + r() * 1.3, 0, 7); x.fill(); }
    x.restore();
  }, [g]);
  const [code, name, text, worth, part] = GRADES[g];
  return (
    <div className="ear">
      <div className="plate" data-on={on || undefined}><img src="/flat/record.webp" width={1000} height={1000} loading="lazy" alt="" /><canvas ref={art} width={1000} height={1000} aria-hidden="true" /></div>
      <div className="ask">
        <fieldset><legend className="sr-only">Állapot</legend><div className="steps">{GRADES.map(([c, n], i) => <label key={c}><input type="radio" name="grade" checked={i === g} onChange={() => { setG(i); wear(i); }} /><span>{c}<span className="sr-only">, {n}</span></span></label>)}</div></fieldset>
        <div className="verdict" aria-live="polite"><p className="code">{code}</p><p className="name">{name}</p><p>{text}</p></div>
        <div className="worth"><p>Ára: <b>{worth}</b></p><i style={{ "--part": part / 100 } as React.CSSProperties} aria-hidden="true" /></div>
        <p><button type="button" className="btn" onClick={() => (on ? stop() : play(g))}>{on ? <Pause weight="fill" size={20} /> : <Play weight="fill" size={20} />} <span>{on ? "Állítsd meg" : "Hallgasd meg"}</span></button></p>
        <p className="small">Ugyanaz az 1920-as felvétel szól végig. A sercegést mi tettük rá, hogy halld a különbséget. A bolt a Goldmine-skálát használja, a borítóra és a lemezre külön.</p>
      </div>
    </div>
  );
}
