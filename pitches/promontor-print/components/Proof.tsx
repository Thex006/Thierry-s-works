"use client";

import { Minus, PaperPlaneTilt, Plus } from "@phosphor-icons/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ITEMS, printed, who, type Item } from "@/lib/name";

const useName = () => useSyncExternalStore(who.on, who.get, () => "Anna");

/** The visitor's name. Every printed thing on the page and in the film follows it. */
export function NameField({ label }: { label: string }) {
  const name = useName(), [own, setOwn] = useState("");
  return <label className="field"><span>{label}</span><input value={own} maxLength={14} placeholder={name} autoComplete="given-name" onChange={(e) => { setOwn(e.target.value); who.set(e.target.value); }} /></label>;
}

function Print({ item, fruit }: { item: Item; fruit: HTMLImageElement | null }) {
  const box = useRef<HTMLDivElement>(null), name = useName();
  useEffect(() => { const p = printed(item, fruit), b = box.current!; b.replaceChildren(p.c); return p.off; }, [item, fruit]);
  return <div className="cut" ref={box} role="img" aria-label={`${item.name}, rajta: ${name}`} />;
}

/** A proof sheet: four things with the visitor's name, how many of each, and the letter that asks for a price. */
export function Proof({ mail }: { mail: string }) {
  const name = useName(), [fruit, setFruit] = useState<HTMLImageElement | null>(null), [many, setMany] = useState<Record<string, number>>({ sign: 1 });
  useEffect(() => { const i = new Image(); i.src = "/flat/fruit.webp"; i.onload = () => setFruit(i); }, []);
  const picked = ITEMS.filter((i) => many[i.id]), add = (id: string, d: number) => setMany((m) => ({ ...m, [id]: Math.max(0, Math.min(999, (m[id] ?? 0) + d)) }));
  const body = `Jó napot kívánok!\n\nAjánlatot szeretnék kérni erre:\n${picked.map((i) => `- ${many[i.id]} darab ${i.what}`).join("\n")}\n\nEz a név kerüljön rá: ${name}\n\nKérem, írják meg, mennyibe kerül és mikorra készül el.\n\nKöszönöm!`;
  return (
    <section id="proba" className="part proba">
      <div className="ask"><h2>Próbanyomat az Ön nevével</h2><NameField label="Milyen név kerüljön rá?" /></div>
      <ul className="sheet">
        {ITEMS.map((i) => (
          <li key={i.id} data-on={many[i.id] ? true : undefined}>
            <Print item={i} fruit={fruit} />
            <p className="count"><b>{i.name}</b><button type="button" aria-label={`Kevesebb: ${i.name}`} onClick={() => add(i.id, -1)} disabled={!many[i.id]}><Minus weight="bold" size={18} /></button><output aria-label={`${i.name}, darab`}>{many[i.id] ?? 0}</output><button type="button" aria-label={`Több: ${i.name}`} onClick={() => add(i.id, 1)}><Plus weight="bold" size={18} /></button></p>
          </li>
        ))}
        <li className="bars" aria-hidden><i /><i /><i /><i /></li>
      </ul>
      <div className="send"><p>{picked.length ? `A levélbe kerül: ${picked.map((i) => `${many[i.id]} ${i.what}`).join(", ")}.` : "Állítsa be, miből hány darabot szeretne."}</p>
        {picked.length > 0 && <a className="btn" href={`mailto:${mail}?subject=${encodeURIComponent("Ajánlatkérés")}&body=${encodeURIComponent(body)}`}><PaperPlaneTilt weight="fill" size={20} /> Árajánlatot kérek</a>}</div>
    </section>
  );
}
