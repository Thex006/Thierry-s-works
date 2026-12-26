"use client";

import { MusicNotes, Stop } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { BEAT, NOTES, sound, TUNE } from "@/lib/organ";

/** Eight pipes to press. Their sound is worked out in lib/organ.ts, the organ in the film answers with flames. */
export default function Keys() {
  const [lit, setLit] = useState<Record<number, number>>({}), [tune, setTune] = useState(false), stop = useRef(() => {});
  useEffect(() => { const f = (e: Event) => { const i = (e as CustomEvent<number>).detail; setLit((l) => ({ ...l, [i]: (l[i] ?? 0) + 1 })); }; addEventListener("pipe", f); return () => { removeEventListener("pipe", f); stop.current(); }; }, []);
  const play = () => {
    if (tune) { stop.current(); return; }
    let t = 0, live = true; const left: number[] = [], notes: AudioBufferSourceNode[] = []; setTune(true);
    for (const [n, l] of TUNE) { left.push(window.setTimeout(() => { notes.push(sound(n, l * BEAT * 0.86)); }, t * 1000)); t += l * BEAT; }
    left.push(window.setTimeout(() => live && setTune(false), t * 1000 + 300)); stop.current = () => { live = false; left.forEach(clearTimeout); notes.forEach((s) => { try { s.stop(); } catch { /* over already */ } }); setTune(false); stop.current = () => {}; };
  };
  return (
    <div className="keys">
      <div className="pipes" role="group" aria-label="Kipufogó-orgona, nyolc cső">{NOTES.map(([n], i) => <button key={i} type="button" style={{ "--h": 1 - i * 0.075 } as React.CSSProperties} onPointerDown={() => sound(i)} onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); sound(i); } }} aria-label={`${n}${i === 7 ? ", magas" : ""}`}>{lit[i] && <i key={lit[i]} aria-hidden />}<span>{n}</span></button>)}</div>
      <button type="button" className="btn" onClick={play}>{tune ? <Stop weight="fill" size={20} /> : <MusicNotes weight="fill" size={20} />} {tune ? "Állj" : "Boci, boci tarka"}</button>
    </div>
  );
}
