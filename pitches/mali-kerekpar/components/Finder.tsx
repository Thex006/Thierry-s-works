"use client";

import { EnvelopeSimple } from "@phosphor-icons/react";
import { useState } from "react";
import { bikes, shop, sizeText, src, type Bike } from "@/lib/content";

type Road = "terep" | "ho" | "orszagut" | "varos";
const roads: [Road, string][] = [["terep", "Terepen"], ["orszagut", "Országúton"], ["varos", "Városban"], ["ho", "Hóban, homokban"]];
const get = (id: string) => bikes.find((b) => b.id === id)!;
const near = (list: Bike[], want: number) => list.reduce((a, b) => (gap(b, want) < gap(a, want) ? b : a));
const gap = (b: Bike, want: number) => Math.min(...(b.sizes ?? [99]).map((s) => Math.abs(s - want)));

/** Rule of thumb: inside leg is 47% of height, and each kind of frame takes its own share of that. */
function match(kid: boolean, age: number, height: number, road: Road): { bike: Bike; size: string; ok: boolean } {
  if (kid) {
    const id = age <= 3 ? "140" : age <= 5 ? "160" : age <= 8 ? "master" : age <= 10 ? "challenge" : "pitonjr";
    return { bike: get(id), size: `${id === "140" ? 14 : id === "160" ? 16 : id === "master" ? 20 : id === "challenge" ? 24 : 26}″ kerék`, ok: true };
  }
  const leg = height * 0.47, inch = road === "terep" || road === "ho", want = leg * (inch ? 0.225 : road === "orszagut" ? 0.65 : 0.63);
  const list = road === "ho" ? [get("mamut")] : road === "terep" ? [get("piton"), get("viper")] : road === "orszagut" ? [get("sparrow")] : [get("sky"), get("pure"), get("purew")];
  const bike = near(list, want), n = Math.round(want * (inch ? 2 : 1)) / (inch ? 2 : 1);
  return { bike, size: `${String(n).replace(".", ",")}${inch ? "″" : " cm"} váz`, ok: gap(bike, want) <= (inch ? 1.6 : 3) };
}

export default function Finder() {
  const [kid, setKid] = useState(false), [age, setAge] = useState(7), [height, setHeight] = useState(176), [road, setRoad] = useState<Road>("terep");
  const r = match(kid, age, height, road), min = kid ? 3 : 150, max = kid ? 13 : 200, v = kid ? age : height;
  const text = `Sziasztok!\n\nA(z) ${r.bike.name} érdekelne.\n${kid ? `A gyerek ${age} éves.` : `${height} cm magas vagyok, nagyjából ${r.size} kellene.`}\n\nMelyik méret van most, és mennyibe kerül?\n\nKöszönöm!`;
  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_1.25fr]">
      <div className="card flex flex-col gap-10 p-6 sm:p-8 lg:justify-evenly">
        <fieldset>
          <legend className="title-3 mb-3">Kié lesz?</legend>
          <div className="seg">{[["Az enyém", false], ["A gyereké", true]].map(([l, k]) => <button key={String(l)} type="button" aria-pressed={kid === k} onClick={() => setKid(k as boolean)} className="button-md">{l}</button>)}</div>
        </fieldset>
        <div>
          <label htmlFor="meret" className="flex items-baseline justify-between"><span className="title-3">{kid ? "Hány éves?" : "Milyen magas vagy?"}</span><span className="heading-3 tabular-nums">{v}<span className="title-3"> {kid ? "éves" : "cm"}</span></span></label>
          <input id="meret" type="range" min={min} max={max} value={v} onChange={(e) => (kid ? setAge : setHeight)(+e.target.value)} className="slider mt-3" style={{ "--v": `${((v - min) / (max - min)) * 100}%` } as React.CSSProperties} />
        </div>
        <fieldset disabled={kid} className={`transition-opacity duration-500 ${kid ? "opacity-30" : ""}`}>
          <legend className="title-3 mb-3">Merre mész vele?</legend>
          <div className="grid grid-cols-2 gap-2">{roads.map(([id, l]) => <button key={id} type="button" aria-pressed={road === id} onClick={() => setRoad(id)} className="pick button-md">{l}</button>)}</div>
        </fieldset>
      </div>
      <div className="flex flex-col overflow-hidden rounded-2xl bg-neon text-ink" aria-live="polite">
        <div className="bg-tile"><img key={r.bike.id} src={src(r.bike)} alt={`Mali ${r.bike.name}`} className={`pop mx-auto h-[240px] w-full sm:h-[340px] ${r.bike.photo ? "object-cover" : "object-contain p-6"}`} /></div>
        <div className="flex grow flex-col justify-between gap-8 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div><h3 className="heading-3">{r.bike.name.startsWith("Mali") ? r.bike.name : `Mali ${r.bike.name}`}</h3><p className="title-2 mt-2">{r.bike.line}. {r.bike.spec}.</p></div>
            <p className="heading-3 shrink-0">{r.size}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="body-3 max-w-[320px]">{kid ? "A kor csak támpont, az számít, hogy leérjen a lába." : r.ok ? `Gyári méret: ${sizeText(r.bike)}. Próbáld ki az üzletben.` : `Gyári méret: ${sizeText(r.bike)}. Neked más való, kérdezd meg, mit ajánlanak.`}</p>
            <a className="btn ink button-md" href={`mailto:${shop.email}?subject=${encodeURIComponent(`Érdeklődés: ${r.bike.name}`)}&body=${encodeURIComponent(text)}`}><EnvelopeSimple size={20} weight="fill" />Megkérdezem az árát</a>
          </div>
        </div>
      </div>
    </div>
  );
}
