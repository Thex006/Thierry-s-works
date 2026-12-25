"use client";

import { Minus, PaperPlaneTilt, Plus, Trash } from "@phosphor-icons/react";
import { useState } from "react";
import { DISHES, JARS, MAIL, PHONE, TEL } from "@/lib/shop";

const STEP = 5, MOST = 500;

/** Twelve jars on a lit shelf. A dish switches on the lamps behind the jars that go with it, a press on a jar puts it on the order. */
export function Shelf() {
  const [dish, setDish] = useState(""), [list, set] = useState<Record<string, number>>({}), [who, setWho] = useState("");
  const fits = DISHES.find((d) => d.id === dish)?.fits, add = (id: string, by: number) => set((l) => { const n = Math.min(MOST, Math.max(0, (l[id] ?? 0) + by)), next = { ...l, [id]: n }; if (!n) delete next[id]; return next; });
  const picked = JARS.filter((j) => list[j.id]), total = picked.reduce((s, j) => s + list[j.id], 0);
  const text = `Tisztelt V.P. Savanyúság!\n\nÁrajánlatot kérek:\n${picked.map((j) => `- ${j.name}: ${list[j.id]} kg`).join("\n")}\n\nÖsszesen: ${total} kg${who.trim() ? `\nÜzlet, hely: ${who.trim()}` : ""}\n\nÜdvözlettel,\n`;
  return (
    <>
      <fieldset className="dishes">
        <legend>Mi lesz mellé?</legend>
        {[{ id: "", name: "Mindegy, mind jöhet" }, ...DISHES].map((d) => <label key={d.id}><input type="radio" name="dish" checked={dish === d.id} onChange={() => setDish(d.id)} /><span>{d.name}</span></label>)}
      </fieldset>
      <ul className="shelf">{JARS.map((j) => {
        const n = list[j.id] ?? 0;
        return (
          <li key={j.id} data-jar={j.id} data-off={(fits && !fits.includes(j.id)) || undefined}>
            <img src={`/flat/j-${j.id}.webp`} width={420} height={660} loading="lazy" alt="" />
            <h3>{j.name}{j.hot && <em> csípős</em>}</h3>
            <p>{j.how}</p>
            {n ? (
              <div className="count"><button type="button" onClick={() => add(j.id, -STEP)} aria-label={`${j.name}: ${STEP} kilóval kevesebb`}><Minus weight="bold" size={18} /></button><output>{n} kg</output><button type="button" onClick={() => add(j.id, STEP)} aria-label={`${j.name}: ${STEP} kilóval több`}><Plus weight="bold" size={18} /></button></div>
            ) : <button type="button" className="btn pale add" onClick={() => add(j.id, STEP)} aria-label={`${j.name} a listára`}><Plus weight="bold" size={18} /> <span>Listára</span></button>}
          </li>
        );
      })}</ul>
      <div className="order" id="rendeles">
        <div>
          <h2>{total ? `${total} kiló savanyúság` : "Kérjen ajánlatot"}</h2>
          <p>{total ? "Írja be az üzletét, és küldje el. A levél a saját levelezőjében nyílik meg." : "Tegyen üvegeket a listára, és mi megírjuk a levelet. Boltok, kifőzdék, zöldségesek és hentesüzletek is tőlünk vásárolnak."}</p>
        </div>
        <div className="slip" aria-live="polite">
          {picked.length > 0 && <ul>{picked.map((j) => <li key={j.id}><span>{j.name}</span><b>{list[j.id]} kg</b><button type="button" onClick={() => add(j.id, -MOST)} aria-label={`${j.name} törlése`}><Trash weight="bold" size={18} /></button></li>)}</ul>}
          {picked.length > 0 && <label>Üzlet neve és címe<input value={who} onChange={(e) => setWho(e.target.value)} maxLength={120} autoComplete="organization" /></label>}
          <p className="acts">{picked.length > 0 ? <a className="btn" href={`mailto:${MAIL}?subject=${encodeURIComponent("Árajánlatkérés savanyúságra")}&body=${encodeURIComponent(text)}`}><span>Ajánlatkérés elküldése</span> <PaperPlaneTilt weight="fill" size={20} /></a> : <a className="btn" href="#termekek"><span>Vissza az üvegekhez</span></a>}<a className="line" href={TEL}>vagy hívjon: {PHONE}</a></p>
        </div>
      </div>
    </>
  );
}
