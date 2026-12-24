"use client";

import { Minus, Plus } from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import { byId, hu, places, plan, shop, type BreadId } from "@/lib/content";

const days = ["vasárnap", "hétfő", "kedd", "szerda", "csütörtök", "péntek", "szombat"];

export default function Planner() {
  const [place, setPlace] = useState(places[0].id);
  const [people, setPeople] = useState(places[0].start);
  const [extra, setExtra] = useState<Partial<Record<BreadId, number>>>({});
  const [by, setBy] = useState("");
  useEffect(() => {
    const tick = () => { const d = new Date(Date.now() + 864e5); setBy(`holnap, ${days[d.getDay()]} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`); };
    tick(); const t = setInterval(tick, 20000);
    return () => clearInterval(t);
  }, []);
  const now = places.find((p) => p.id === place)!;
  const list = useMemo(() => plan(place, people).map(([b, n]) => [b, Math.max(0, n + (extra[b] ?? 0))] as [BreadId, number]), [place, people, extra]);
  const kg = list.reduce((a, [b, n]) => a + n * byId[b].g, 0) / 1000, count = list.reduce((a, [, n]) => a + n, 0);
  const body = `Jó napot kívánok!\n\nEzt szeretném rendelni (${now.name}, ${people} fő):\n\n${list.filter(([, n]) => n).map(([b, n]) => `- ${byId[b].name}, ${byId[b].g} g: ${n} db`).join("\n")}\n\nSzállítási cím:\nMikorra:\nTelefonszám:\n\nKöszönöm!`;
  const pick = (id: string) => { setPlace(id); setPeople(places.find((p) => p.id === id)!.start); setExtra({}); };
  const v = ((people - 10) / 390) * 100;
  return (
    <div className="wall lg:grid-cols-[1fr_1.15fr]">
      <div className="cell flex flex-col justify-between gap-10 px-6 py-10 sm:px-14 lg:py-14 xl:pl-20">
        <div role="group" aria-label="Hova lesz a pékáru?" className="flex flex-wrap gap-2">
          {places.map((p) => <button key={p.id} type="button" className="chip body-1" aria-pressed={place === p.id} onClick={() => pick(p.id)}>{p.name}</button>)}
        </div>
        <label className="block">
          <span className="flex items-baseline gap-4"><span className="number tabular-nums">{people}</span><span className="heading-5">{now.who}</span></span>
          <input type="range" min={10} max={400} step={5} value={people} onChange={(e) => { setPeople(+e.target.value); setExtra({}); }} className="slider mt-6" style={{ "--v": `${v}%` } as React.CSSProperties} aria-label={`Hány ${now.who} lesz?`} />
        </label>
        <p className="body-3 max-w-[420px] text-mute">Átlagos étvággyal számoltunk. Ha Önöknél többet vagy kevesebbet esznek, írja át a darabszámot.</p>
      </div>
      <div className="flex flex-col bg-red px-6 py-10 text-white sm:px-14 lg:py-14 xl:pr-20">
        <p className="title-3">Ennyi kell</p>
        <p className="number mt-1 tabular-nums" aria-live="polite">{hu(Math.round(kg * 10) / 10)} kg</p>
        <p className="title-2">{hu(count)} darab, {list.filter(([, n]) => n).length} féle</p>
        <ul className="mt-8 grid gap-1">
          {list.map(([b, n]) => (
            <li key={b} className="flex items-center gap-4 bg-white py-2 pl-3 pr-2 text-ink">
              <img src={`/pekaru/${b}.webp`} alt="" width={96} height={72} className="h-14 w-[74px] shrink-0 object-contain" />
              <span className="min-w-0 flex-1"><span className="body-1 block leading-tight">{byId[b].name}</span><span className="body-6 text-mute">{byId[b].g} g</span></span>
              <span className="flex items-center">
                <button type="button" className="step" aria-label={`Kevesebb: ${byId[b].name}`} disabled={!n} onClick={() => setExtra((e) => ({ ...e, [b]: (e[b] ?? 0) - 1 }))}><Minus size={18} weight="bold" /></button>
                <span className="heading-5 w-12 text-center tabular-nums">{n}</span>
                <button type="button" className="step" aria-label={`Több: ${byId[b].name}`} onClick={() => setExtra((e) => ({ ...e, [b]: (e[b] ?? 0) + 1 }))}><Plus size={18} weight="bold" /></button>
              </span>
            </li>
          ))}
        </ul>
        <p className="title-2 mt-8">Ha most megrendeli, legkésőbb <b className="font-extrabold">{by || "holnap ilyenkor"}</b>-ig megérkezik.</p>
        <a className="btn white button-lg mt-6 self-start" href={`mailto:${shop.email}?subject=${encodeURIComponent("Pékáru rendelés")}&body=${encodeURIComponent(body)}`}>Elküldöm e-mailben</a>
      </div>
    </div>
  );
}
