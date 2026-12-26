"use client";

import { Check, Copy, EnvelopeSimple, Phone } from "@phosphor-icons/react";
import { useState } from "react";
import { call, MAIL, MAKES, SIGNS, TEL } from "@/lib/shop";

const FUEL = ["Benzin", "Dízel", "E85"], A0 = -120, turn = (bar: number) => A0 + bar * 48;
const at = (r: number, deg: number) => { const a = (deg - 90) * Math.PI / 180; return `${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`; };

function Gauge({ bar }: { bar: number }) {
  return (
    <svg className="gauge" viewBox="0 0 200 168" role="img" aria-label={`Az üzemanyag nyomása körülbelül ${bar.toLocaleString("hu-HU")} bar`}>
      <circle cx="100" cy="100" r="96" className="rim" /><circle cx="100" cy="100" r="88" className="face" />
      <path d={`M ${at(74, turn(2.5))} A 74 74 0 0 1 ${at(74, turn(3.8))}`} className="good" /><path d={`M ${at(74, turn(0))} A 74 74 0 0 1 ${at(74, turn(1.5))}`} className="bad" />
      {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M ${at(80, turn(i / 5))} L ${at(i % 5 ? 74 : 68, turn(i / 5))}`} className={i % 5 ? "tick" : "tick big"} />)}
      {[0, 1, 2, 3, 4, 5].map((n) => { const [x, y] = at(56, turn(n)).split(" "); return <text key={n} x={x} y={+y + 5}>{n}</text>; })}
      <text x="100" y="142" className="unit">bar</text>
      <g className="hand" style={{ transform: `rotate(${turn(bar)}deg)` }}><path d="M 97 112 L 99 34 L 101 34 L 103 112 Z" /></g><circle cx="100" cy="100" r="9" className="hub" />
    </svg>
  );
}

/** What the car does, what it may be, and a message to the shop. */
export default function Finder() {
  const [k, setK] = useState(0), [make, setMake] = useState(""), [year, setYear] = useState(""), [cc, setCc] = useState(""), [fuel, setFuel] = useState(0), [done, setDone] = useState(false), s = SIGNS[k];
  const car = [make || "(márka, típus)", year || "(évjárat)", cc ? `${cc} cm³` : "(köbcenti)", FUEL[fuel].toLowerCase()].join(", "), text = `Jó napot!\n\nAz autóm: ${car}.\nA baj: ${s.what.toLowerCase()}.\nA honlap szerint ez lehet: ${s.part.toLowerCase()}.\n\nVan hozzá alkatrész, és mennyibe kerül?\n\nKöszönöm!`;
  const copy = async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 2500); } catch { /* the letter button still works */ } };
  return (
    <section id="baj" className="part find">
      <h2>Mit csinál az autó?</h2>
      <fieldset className="signs"><legend className="sr-only">Válassza ki a tünetet</legend>{SIGNS.map((x, i) => <label key={x.id} className="pick"><input type="radio" name="jel" checked={k === i} onChange={() => setK(i)} /><span>{x.what}</span></label>)}</fieldset>
      <div className="answer">
        <Gauge bar={s.bar} />
        <div aria-live="polite"><p className="small">Valószínűleg</p><h3>{s.part}</h3><p>{s.note}</p><p className="cost">{s.cost}</p></div>
      </div>
      <form className="car" onSubmit={(e) => e.preventDefault()}>
        <h3>Melyik autó?</h3>
        <label>Márka<select value={make} onChange={(e) => setMake(e.target.value)}><option value="">Válasszon</option>{MAKES.map((m) => <option key={m}>{m}</option>)}<option>Más</option></select></label>
        <label>Évjárat<input inputMode="numeric" maxLength={4} placeholder="2009" value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, ""))} /></label>
        <label>Köbcenti<input inputMode="numeric" maxLength={4} placeholder="1398" value={cc} onChange={(e) => setCc(e.target.value.replace(/\D/g, ""))} /></label>
        <fieldset className="fuel"><legend>Üzemanyag</legend>{FUEL.map((f, i) => <label key={f} className="pick"><input type="radio" name="uzem" checked={fuel === i} onChange={() => setFuel(i)} /><span>{f}</span></label>)}</fieldset>
        <p className="acts"><a className="btn" href={`mailto:${MAIL}?subject=${encodeURIComponent(`${make || "Alkatrész"} ${year}: ${s.part}`)}&body=${encodeURIComponent(text)}`}><EnvelopeSimple weight="bold" size={20} /> Kérdezek levélben</a><button type="button" className="btn line" onClick={copy}>{done ? <Check weight="bold" size={20} /> : <Copy weight="bold" size={20} />} {done ? "Kimásolva" : "Szöveg másolása"}</button><a className="btn line" href={call(TEL)}><Phone weight="fill" size={20} /> 1/278-0198</a></p>
        <p className="small">Ez csak tipp a leggyakoribb okokról. A pontos hibát a mérés mutatja meg.</p>
      </form>
    </section>
  );
}
