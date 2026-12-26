"use client";

import { CookingPot, Desktop, Drop, Fire, Lightbulb, PaperPlaneTilt, Snowflake, Television, Thermometer, Wrench, Coffee, type Icon } from "@phosphor-icons/react";
import { useState } from "react";

/* What runs in a house. Watts while it runs, and while it starts. Usual values, not measured ones. */
const THINGS: { id: string; name: string; on: number; start: number; icon: Icon }[] = [
  { id: "light", name: "Világítás, 10 LED-izzó", on: 100, start: 100, icon: Lightbulb },
  { id: "fridge", name: "Hűtőszekrény", on: 150, start: 700, icon: Thermometer },
  { id: "freezer", name: "Fagyasztóláda", on: 150, start: 800, icon: Snowflake },
  { id: "boiler", name: "Gázkazán és keringetés", on: 160, start: 300, icon: Fire },
  { id: "net", name: "Router, laptop, telefon", on: 120, start: 120, icon: Desktop },
  { id: "tv", name: "Tévé", on: 120, start: 120, icon: Television },
  { id: "micro", name: "Mikrohullámú sütő", on: 1300, start: 1300, icon: CookingPot },
  { id: "kettle", name: "Vízforraló", on: 2000, start: 2000, icon: Coffee },
  { id: "well", name: "Kerti szivattyú", on: 800, start: 2000, icon: Drop },
  { id: "saw", name: "Körfűrész", on: 1200, start: 2600, icon: Wrench },
];
/* From the company's own product pages: steady and highest power, weight. */
const GENS = [
  { id: "EU10", run: 900, max: 1000, kg: "13 kg" },
  { id: "EU22i", run: 1800, max: 2200, kg: "" },
  { id: "EM2300", run: 2000, max: 2300, kg: "40 kg" },
  { id: "EU30", run: 2800, max: 3000, kg: "61 kg" },
  { id: "EM4500", run: 4000, max: 4500, kg: "106,5 kg" },
  { id: "EM5500", run: 5000, max: 5500, kg: "108,8 kg" },
];
const TOP = 5600, W = (n: number) => n.toLocaleString("hu-HU");

/** Switch things on: the section gets light, the bar fills up, and the smallest machine that carries it is named. */
export function Load({ mail }: { mail: string }) {
  const [on, setOn] = useState<string[]>([]), flip = (id: string) => setOn((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const used = THINGS.filter((t) => on.includes(t.id)), run = used.reduce((a, t) => a + t.on, 0), peak = run + Math.max(0, ...used.map((t) => t.start - t.on));
  const fit = used.length ? GENS.find((g) => g.run >= run && g.max >= peak) : undefined, light = on.includes("light");
  const body = `Jó napot kívánok!\n\nÁramfejlesztőt keresek. Ezeket szeretném egyszerre használni:\n${used.map((t) => `- ${t.name}`).join("\n")}\n\nA honlap szerint ez kb. ${W(run)} watt, induláskor ${W(peak)} watt${fit ? `, és az ${fit.id} elbírja` : ""}.\nKérem, írják meg, jó lesz-e, és mennyibe kerül.\n\nKöszönöm!`;
  return (
    <section id="mekkora" className="part mekkora" data-light={light || undefined}>
      <div className="two top"><h2>Mekkora áramfejlesztő kell?</h2><p className="lead">Kapcsolja be, amit áramszünetben is használna. {light ? "Így már látunk is." : "A világítással érdemes kezdeni."}</p></div>
      <ul className="things">
        {THINGS.map(({ id, name, on: w, icon: I }) => <li key={id}><label className="pick"><input type="checkbox" checked={on.includes(id)} onChange={() => flip(id)} /><I size={30} weight={on.includes(id) ? "fill" : "regular"} aria-hidden /><b>{name}</b><span>{W(w)} W</span></label></li>)}
      </ul>
      <div className="meter"><div className="gauge" aria-hidden>
        <div className="fill-bar" style={{ width: `${Math.min(100, (peak / TOP) * 100)}%` }} /><div className="run-bar" style={{ width: `${Math.min(100, (run / TOP) * 100)}%` }} />
        <ol>{GENS.map((g) => <li key={g.id} style={{ left: `${(g.max / TOP) * 100}%` }} data-fit={fit?.id === g.id || undefined} data-low={used.length > 0 && (g.run < run || g.max < peak) ? true : undefined}><span>{g.id}</span></li>)}</ol>
      </div>
      <div className="answer" aria-live="polite">
        {!used.length ? <p className="verdict">Még minden sötét.</p> : fit ? <p className="verdict"><strong>{fit.id}</strong> <span>elbírja. Folyamatosan {W(fit.run)}, legfeljebb {W(fit.max)} watt{fit.kg && `, ${fit.kg}`}.</span></p> : <p className="verdict"><strong>Ez már sok egyszerre.</strong> <span>Kapcsoljon ki valamit, vagy kérdezze meg a műhelyt a nagyobb gépekről.</span></p>}
        {used.length > 0 && <a className="btn" href={`mailto:${mail}?subject=${encodeURIComponent("Áramfejlesztőt keresek")}&body=${encodeURIComponent(body)}`}><PaperPlaneTilt weight="fill" size={20} /> Megkérdezem a műhelyt</a>}
      </div></div>
      <p className="small note">{used.length > 0 && <>Együtt {W(run)} watt, induláskor {W(peak)} watt. </>}A fogyasztások szokásos értékek, a gépek adatai a cég oldaláról valók. Áramfejlesztő csak a szabadban járhat, a kipufogógáz mérgező. A ház hálózatára csak villanyszerelő kötheti rá.</p>
    </section>
  );
}
