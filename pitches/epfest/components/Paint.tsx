"use client";

import { PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import { useState } from "react";
import { call, DISTRICTS, FAR, ft, litres, MAIL, TEL } from "@/lib/shop";
import { Tinted } from "./Flat";
import Swatches, { useShade } from "./Swatches";

/** Colour, amount and delivery in one place. Writes the order as an email. */
export default function Paint() {
  const { hex, name } = useShade(), [m2, setM2] = useState(80), [coats, setCoats] = useState(2), [fresh, setFresh] = useState(false), [to, setTo] = useState("VIII. belső");
  const need = litres(m2, coats, fresh), pails = Math.ceil(need / 15), place = [...DISTRICTS, ...FAR].find((d) => d.name === to)!, where = FAR.includes(place) ? place.name : `${place.name} kerület`;
  const text = `Tisztelt Épfest!\n\nÁrajánlatot szeretnék kérni:\n\nSzín: ${name} (${hex})\nFelület: ${m2} m², ${coats} réteg, ${fresh ? "új vakolat" : "már festett fal"}\nFesték: körülbelül ${need} liter\nSzállítás: ${where}, a honlap szerint ${ft(place.price)}\n\nCím és időpont:\nTelefonszámom:\n\nKöszönöm!`;
  return (
    <>
      <section id="szin" className="part mix">
        <div className="head"><h2>Válasszon színt</h2><p className="lead">Több ezer árnyalatot keverünk ki, bel- és kültérre. Itt húszat talál, a többit az üzletben mutatjuk meg.</p></div>
        <div className="look">
          <div className="front"><Tinted name="udvar" w={1600} h={1000} alt={`Budapesti belső udvar, a falak színe: ${name}`} /></div>
          <p className="card" aria-live="polite"><b>{name}</b><span>{hex.toUpperCase()}</span></p>
        </div>
        <Swatches own id="nagy" />
      </section>

      <section id="mennyi" className="part need">
        <div className="ask">
          <h2>Mennyi festék kell?</h2>
          <label className="slide" htmlFor="m2"><span>A falak együtt</span><output>{m2} m²</output></label>
          <input id="m2" type="range" min={10} max={400} step={5} value={m2} onChange={(e) => setM2(+e.target.value)} style={{ "--at": `${((m2 - 10) / 390) * 100}%` } as React.CSSProperties} />
          <fieldset><legend>Hány réteg?</legend>{[1, 2, 3].map((n) => <label key={n} className="pick"><input type="radio" name="reteg" checked={coats === n} onChange={() => setCoats(n)} /><span>{n}</span></label>)}</fieldset>
          <fieldset><legend>Milyen a fal?</legend>{[["Már festett", false], ["Új vakolat", true]].map(([t, v]) => <label key={String(t)} className="pick"><input type="radio" name="fal" checked={fresh === v} onChange={() => setFresh(v as boolean)} /><span>{t}</span></label>)}</fieldset>
        </div>
        <div className="answer" aria-live="polite">
          <p className="much"><b>{need}</b> liter</p>
          <ul className="pails" aria-label={`${pails} darab 15 literes vödör`}>{Array.from({ length: Math.min(pails, 12) }, (_, i) => <li key={i} style={{ "--f": Math.min(1, (need - i * 15) / 15) } as React.CSSProperties} />)}{pails > 12 && <li className="more">+{pails - 12}</li>}</ul>
          <p>{pails} darab 15 literes vödör. Ez hozzávetőleges, a pontos mennyiséget az üzletben mondjuk meg.</p>
        </div>
      </section>

      <section id="szallitas" className="part send">
        <div className="head"><h2>Hová vigyük?</h2><p className="lead">Saját teherautóval, pontos időpontra. A szűk belvárosi utcákba is, akár 2 méter széles kapun át.</p></div>
        <fieldset className="where"><legend className="sr-only">Kerület</legend>{[...DISTRICTS, ...FAR].map((d) => <label key={d.name} className="pick"><input type="radio" name="hova" checked={to === d.name} onChange={() => setTo(d.name)} /><span>{d.name}</span></label>)}</fieldset>
        <div className="bill">
          <p className="much"><b>{ft(place.price)}</b> {where}</p>
          <p>40 kilóig futárral is küldjük, {ft(1100)}. {ft(19900)} feletti rendelésnél ez ingyenes.</p>
          <p className="acts"><a className="btn" href={`mailto:${MAIL}?subject=${encodeURIComponent(`Árajánlat: ${need} liter festék, ${name}`)}&body=${encodeURIComponent(text)}`}><PaperPlaneTilt weight="fill" size={20} /> Ajánlatot kérek</a><a className="btn line" href={call(TEL)}><Phone weight="fill" size={20} /> {TEL}</a></p>
          <p className="small">Az Ön levelezője nyílik meg, benne a szín, a mennyiség és a kerület.</p>
        </div>
      </section>
    </>
  );
}
