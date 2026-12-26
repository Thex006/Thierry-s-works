"use client";

import { PaperPlaneTilt } from "@phosphor-icons/react";
import { useState } from "react";

const WANT = [["part", "Alkatrész"], ["fix", "Javítás"], ["new", "Új gép"]] as const, KINDS = ["Fűnyíró", "Fűkasza", "Áramfejlesztő", "Szivattyú", "Kapálógép", "Hómaró", "Traktor", "Motor"];

/** The four things the workshop needs to know, written into a letter while the visitor fills them in. */
export function Letter({ mail }: { mail: string }) {
  const [want, setWant] = useState<string>("part"), [f, setF] = useState({ kind: "Áramfejlesztő", type: "", year: "", serial: "", what: "" }), put = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const gap = "…", open = want === "part" ? "Alkatrészt keresek ehhez a géphez:" : want === "fix" ? "Javításra vinném be ezt a gépet:" : "Új gépet szeretnék venni:";
  const lines = want === "new" ? [`Milyen gép: ${f.kind}`, `Mire kell: ${f.what || gap}`] : [`Milyen gép: ${f.kind}`, `Pontos típus: ${f.type || gap}`, `Gyártás éve: ${f.year || gap}`, `Gyári szám: ${f.serial || gap}`, `${want === "part" ? "Melyik alkatrész" : "Mi a baja"}: ${f.what || gap}`];
  const body = `Jó napot kívánok!\n\n${open}\n${lines.join("\n")}\n\nKérem, írják meg, mikor és mennyiért megoldható.\n\nKöszönöm!`;
  const box = (k: keyof typeof f, label: string, hint: string) => <label className="field"><span>{label}</span><input value={f[k]} onChange={put(k)} placeholder={hint} maxLength={80} /></label>;
  return (
    <section id="alkatresz" className="part alkatresz">
      <h2>Négy adat, és jó alkatrész jön</h2>
      <div className="two">
        <form className="ask" onSubmit={(e) => e.preventDefault()}>
          <fieldset className="tabs"><legend className="sr-only">Miben segítsenek?</legend>{WANT.map(([id, t]) => <label key={id} className="pick" data-on={want === id || undefined}><input type="radio" name="want" checked={want === id} onChange={() => setWant(id)} />{t}</label>)}</fieldset>
          <label className="field"><span>Milyen gép?</span><select value={f.kind} onChange={put("kind")}>{KINDS.map((k) => <option key={k}>{k}</option>)}</select></label>
          {want !== "new" && <>{box("type", "Pontos típus", "például EU22i")}<div className="pair">{box("year", "Gyártás éve", "például 2016")}{box("serial", "Gyári szám", "a gép adattábláján")}</div></>}
          {box("what", want === "part" ? "Melyik alkatrész?" : want === "fix" ? "Mi a baja?" : "Mire kell?", want === "part" ? "név vagy cikkszám" : want === "fix" ? "például nem indul" : "például nagy kertre, lejtőre")}
        </form>
        <div className="paper"><p className="small">Ezt a levelet kapja a műhely</p><div className="written">{body.split("\n").map((l, i) => <p key={i}>{l || "\u00a0"}</p>)}</div>
          <a className="btn" href={`mailto:${mail}?subject=${encodeURIComponent(want === "part" ? "Alkatrészt keresek" : want === "fix" ? "Javítás" : "Új gépet keresek")}&body=${encodeURIComponent(body)}`}><PaperPlaneTilt weight="fill" size={20} /> Elküldöm</a></div>
      </div>
      <p className="lead why">Tévesen megrendelt alkatrészt nem tudnak kicserélni, ezért kérik mind a négyet. Hogy hol van a gyári szám, azt <a href="http://www.hondakisgepszerviz.hu/hu/kapcsolat">fényképen mutatják</a>.</p>
    </section>
  );
}
