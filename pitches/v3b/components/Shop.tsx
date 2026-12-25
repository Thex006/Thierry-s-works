"use client";

import { Check, Minus, PaperPlaneTilt, Plus, Trash } from "@phosphor-icons/react";
import { useState } from "react";
import { MAIL, PHONE, TEL } from "@/lib/shop";

type Field = { key: string; name: string; unit: string; from: number; to: number; step: number; start: number };
type Kind = { id: string; name: string; colour: string; fields: Field[]; sum: (v: Record<string, number>) => { kg: number; what: string; more?: string }; how: string };
const cm = (key: string, name: string, from: number, to: number, start: number, step = 1): Field => ({ key, name, unit: "cm", from, to, step, start });
const hu = (n: number) => n.toLocaleString("hu-HU", { maximumFractionDigits: n < 10 ? 1 : 0 });
/** Rough amounts for the three things people build. The shop gives the exact mix. */
const KINDS: Kind[] = [
  { id: "ontes", name: "Folyóasztal, öntvény", colour: "#0c7fc2", fields: [cm("h", "A folyó hossza", 20, 300, 160, 5), cm("w", "Átlagos szélessége", 2, 80, 22), cm("d", "Mélysége", 0.5, 8, 4, 0.5)], sum: (v) => { const l = (v.h * v.w * v.d) / 1000; return { kg: l * 1.1 * 1.05, what: "öntőgyanta", more: `${hu(l)} liter a folyó` }; }, how: "Literenként 1,1 kilóval és 5% ráhagyással számoltunk." },
  { id: "hajo", name: "Hajó, lemez, javítás", colour: "#ee9a2e", fields: [{ key: "a", name: "Felület", unit: "m²", from: 0.5, to: 30, step: 0.5, start: 9 }, { key: "n", name: "Rétegek száma", unit: "réteg", from: 1, to: 8, step: 1, start: 3 }, { key: "g", name: "Az üvegszövet súlya", unit: "g/m²", from: 100, to: 800, step: 50, start: 300 }], sum: (v) => ({ kg: (v.a * v.n * v.g * 1.2) / 1000, what: "lamináló gyanta", more: `${hu(v.a * v.n * 1.1)} m² üvegszövet` }), how: "Egy kiló szövethez 1,2 kiló gyantát, a szabáshoz 10% ráhagyást vettünk." },
  { id: "forma", name: "Szilikonforma", colour: "#e86f8b", fields: [cm("h", "A minta hossza", 2, 60, 14), cm("w", "Szélessége", 2, 40, 9), cm("d", "Magassága", 1, 40, 7)], sum: (v) => ({ kg: (((v.h + 2) * (v.w + 2) * (v.d + 1) - v.h * v.w * v.d * 0.5) / 1000) * 1.15, what: "önthető szilikon" }), how: "1 centis fallal és olyan mintával számoltunk, amely a dobozának a felét tölti ki." },
];
const SHELF = [
  { id: "gyanta", name: "Műgyanta", say: "Öntéshez, lamináláshoz, javításhoz." },
  { id: "szovet", name: "Üvegszövet", say: "Gyantával átitatva eltűnik, és erős héj marad belőle." },
  { id: "szilikon", name: "Önthető szilikon", say: "Formához, amely a legkisebb karcot is lemásolja." },
  { id: "uretan", name: "Uretán műanyag", say: "Önthető, ha sok egyforma darab kell." },
  { id: "festek", name: "Hajófesték", say: "Kétkomponensű festék üvegszálas poliészterre." },
  { id: "szerszam", name: "Szerszám és felszerelés", say: "A keveréstől az utolsó simításig." },
] as const;
const CUPS = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500];

function Cup({ kg, colour }: { kg: number; colour: string }) {
  const size = CUPS.find((c) => c >= kg * 1.12) ?? 1000, y = 420 - (kg / size) * 340;
  return (
    <svg className="cup" viewBox="0 0 380 470" role="img" aria-label={`Keverőpohár ${hu(size)} kilós jelig, benne ${hu(kg)} kiló`}>
      <defs><clipPath id="cup"><path d="M42 40 L74 414 Q77 440 104 440 L276 440 Q303 440 306 414 L338 40 Z" /></clipPath></defs>
      <g clipPath="url(#cup)">
        <rect width="380" height="470" fill="#ffffff" opacity=".14" />
        <g className="fill-level" style={{ transform: `translateY(${y}px)`, color: colour }}>
          <path className="wave back" d="M-380 0 q47 -12 95 0 t95 0 t95 0 t95 0 t95 0 t95 0 t95 0 t95 0 V480 H-380 Z" fill="currentColor" opacity=".55" />
          <path className="wave" d="M-380 5 q47 12 95 0 t95 0 t95 0 t95 0 t95 0 t95 0 t95 0 t95 0 V480 H-380 Z" fill="currentColor" />
        </g>
        <path d="M62 40 L92 420 L112 420 L86 40 Z" fill="#fff" opacity=".34" /><path d="M300 40 L276 430 L284 430 L312 40 Z" fill="#fff" opacity=".2" />
      </g>
      <path d="M42 40 L74 414 Q77 440 104 440 L276 440 Q303 440 306 414 L338 40" fill="none" stroke="#fff" strokeWidth="4" /><path d="M26 34 H354" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      {[1, 2, 3, 4, 5].map((i) => <g key={i} transform={`translate(0 ${420 - i * 68})`}><path d="M196 0 H250" stroke="#fff" strokeWidth="3" /><text x="186" y="8" textAnchor="end" fill="#fff" fontSize="23" fontWeight="700">{hu((size * i) / 5)}{i === 5 ? " kg" : ""}</text></g>)}
    </svg>
  );
}

/** The calculator, the shelf and the list they both write on. */
export function Shop() {
  const [at, setAt] = useState(0), [vals, setVals] = useState(() => KINDS.map((k) => Object.fromEntries(k.fields.map((f) => [f.key, f.start])))), [list, setList] = useState<{ id: string; text: string }[]>([]), [who, setWho] = useState("");
  const kind = KINDS[at], v = vals[at], out = kind.sum(v), set = (f: Field, x: number) => setVals((a) => a.map((o, i) => (i === at ? { ...o, [f.key]: Math.min(f.to, Math.max(f.from, Math.round(x / f.step) * f.step)) } : o)));
  const line = `${kind.name}: ${hu(out.kg)} kg ${out.what}${out.more && kind.id === "hajo" ? `, ${out.more}` : ""} (${kind.id === "hajo" ? kind.fields.map((f) => `${hu(v[f.key])} ${f.unit}`).join(", ") : `${kind.fields.map((f) => hu(v[f.key])).join(" × ")} cm`})`, put = (id: string, text: string) => setList((l) => [...l.filter((i) => i.id !== id), { id, text }]), drop = (id: string) => setList((l) => l.filter((i) => i.id !== id)), has = (id: string) => list.some((i) => i.id === id);
  const letter = `Jó napot kívánok!\n\nEzekre lenne szükségem:\n${list.map((i) => `- ${i.text}`).join("\n")}\n\nKérem, írják meg, mi van készleten és mennyibe kerül.\n\n${who || "(név, telefonszám)"}`;
  return (
    <>
      <section id="mennyi" className="part mix">
        <div className="mix-head">
          <h2>Mennyi anyag kell hozzá?</h2>
          <fieldset className="kinds"><legend className="sr-only">Mit készít?</legend>{KINDS.map((k, i) => <label key={k.id}><input type="radio" name="kind" checked={at === i} onChange={() => setAt(i)} /><span>{k.name}</span></label>)}</fieldset>
        </div>
        <div className="dials">{kind.fields.map((f) => (
          <div key={kind.id + f.key}><label htmlFor={`f-${f.key}`}>{f.name}</label><output>{hu(v[f.key])} {f.unit}</output>
              <button type="button" onClick={() => set(f, v[f.key] - f.step)} aria-label={`${f.name}: kevesebb`}><Minus weight="bold" size={18} /></button>
              <input id={`f-${f.key}`} type="range" min={f.from} max={f.to} step={f.step} value={v[f.key]} onChange={(e) => set(f, +e.target.value)} style={{ "--at": `${((v[f.key] - f.from) / (f.to - f.from)) * 100}%` } as React.CSSProperties} />
              <button type="button" onClick={() => set(f, v[f.key] + f.step)} aria-label={`${f.name}: több`}><Plus weight="bold" size={18} /></button></div>
        ))}</div>
        <div className="mix-out">
          <Cup kg={out.kg} colour={kind.colour} />
          <div aria-live="polite"><p className="sum">{hu(out.kg)} kg</p><p className="lead">{out.what}{out.more && <><br />{out.more}</>}</p><p className="small">{kind.how} A pontos keverési arány a dobozon van.</p>
            <p><button type="button" className="btn" onClick={() => put(kind.id, line)}>{has(kind.id) ? <Check weight="bold" size={20} /> : <Plus weight="bold" size={20} />} <span>{has(kind.id) ? "Listán, frissítem" : "Felírom a listára"}</span></button></p></div>
        </div>
      </section>

      <section id="kinalat" className="part goods">
        <h2>Ami a polcon várja</h2>
        <ul className="shelf">{SHELF.map((s) => (
          <li key={s.id}><img src={`/flat/${s.id}.webp`} width={1000} height={700} loading="lazy" alt="" /><h3>{s.name}</h3><p>{s.say}</p><button type="button" className="btn pale" aria-pressed={has(s.id)} onClick={() => (has(s.id) ? drop(s.id) : put(s.id, s.name))} aria-label={`${s.name}: ${has(s.id) ? "levétel a listáról" : "felírás a listára"}`}>{has(s.id) ? <Check weight="bold" size={18} /> : <Plus weight="bold" size={18} />} <span>{has(s.id) ? "Listán" : "Listára"}</span></button></li>
        ))}</ul>
      </section>

      <section id="lista" className="part order">
        <div><h2>{list.length ? "Kész a lista" : "Írja össze, mi kell"}</h2><p className="lead">{list.length ? "Írja alá a nevét, és küldje el. A levél a saját levelezőjében nyílik meg." : "A számolóból és a polcról is ide kerül, amit kiválaszt. Nem tudja, melyik gyanta jó? Írja meg, mit készít, és segítünk."}</p></div>
        <div className="slip" aria-live="polite">
          {list.length > 0 && <ul>{list.map((i) => <li key={i.id}><span>{i.text}</span><button type="button" onClick={() => drop(i.id)} aria-label={`${i.text} törlése`}><Trash weight="bold" size={20} /></button></li>)}</ul>}
          {list.length > 0 && <label>Név és telefonszám<input value={who} onChange={(e) => setWho(e.target.value)} maxLength={120} autoComplete="name" /></label>}
          <p className="acts"><a className="btn" href={`mailto:${MAIL}?subject=${encodeURIComponent("Anyagrendelés, kérdés")}&body=${encodeURIComponent(list.length ? letter : "Jó napot kívánok!\n\nEzt szeretném elkészíteni:\n\n")}`}><span>{list.length ? "Lista elküldése" : "Megírom, mit készítek"}</span> <PaperPlaneTilt weight="fill" size={20} /></a><a href={TEL}>{PHONE}</a></p>
        </div>
      </section>
    </>
  );
}
