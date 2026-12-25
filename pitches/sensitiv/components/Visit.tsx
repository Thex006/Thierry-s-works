"use client";

import { EnvelopeSimple, Phone } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { DAYS, MAIL, OPEN, PHONE, TEL } from "@/lib/shop";
import { Foot } from "./Foot";

/** What someone comes for, the shop's own name for that appointment, and what happens. */
const WHY = [
  ["Nem tudom, mi kell nekem", "Vizsgálat", "Podoszkóp és számítógépes talpnyomás-mérés."],
  ["Talpbetétet szeretnék", "Betét", "Helyben készül, megvárható."],
  ["Egyedi cipőt szeretnék", "Cipő méretvétel", "A kész cipőig 2⁠–⁠3 hónap telik el."],
  ["Készül a cipőm", "Próba", "Felpróbálja, mielőtt elkészül."],
  ["Kész a cipőm", "Átadás", "Átveszi, és már ebben megy haza."],
] as const;
type Day = { key: string; week: number; name: string; short: string; long: string };
/** The next ten days the shop is open, starting tomorrow. */
function next(): Day[] {
  const out: Day[] = [];
  for (let i = 1; out.length < 10 && i < 40; i++) {
    const d = new Date(Date.now() + i * 864e5), say = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("hu-HU", { timeZone: "Europe/Budapest", ...o }).format(d), week = DAYS.indexOf(say({ weekday: "long" })), key = say({ month: "2-digit", day: "2-digit" });
    if (week < 0 || !OPEN[week] || ["12. 25.", "12. 26.", "01. 01.", "03. 15.", "05. 01.", "08. 20.", "10. 23.", "11. 01."].includes(key)) continue;
    out.push({ key, week, name: DAYS[week], short: say({ month: "short", day: "numeric" }), long: say({ month: "long", day: "numeric" }) });
  }
  return out;
}
const clock = (h: number) => `${Math.floor(h)}:${h % 1 ? "30" : "00"}`;

export function Visit() {
  const [why, setWhy] = useState(0), [days, setDays] = useState<Day[]>([]), [day, setDay] = useState(0), [time, setTime] = useState(10);
  useEffect(() => setDays(next()), []);
  const d = days[day], [from, to] = (d && OPEN[d.week]) || [10, 17], slots = Array.from({ length: (to - from) * 2 }, (_, i) => from + i / 2), at = slots.includes(time) ? time : slots[0], kind = WHY[why][1];
  const when = d ? `${d.long.replace(/\.?$/, ".")} (${d.name}), ${clock(at)}` : "";
  const mail = `mailto:${MAIL}?subject=${encodeURIComponent(`Időpontkérés: ${kind}, ${when}`)}&body=${encodeURIComponent(`Jó napot kívánok!\n\nIdőpontot szeretnék kérni.\nMire: ${kind}\nMikor: ${when}\n\nNevem: \nTelefonszámom: \n\nKöszönöm!`)}`;
  return (
    <div className="visit-form">
      <fieldset className="why"><legend>Miért jön?</legend>{WHY.map(([q, k, note], i) => <label key={k}><input type="radio" name="why" checked={why === i} onChange={() => setWhy(i)} /><span><strong>{q}</strong><em>{k}. {note}</em></span></label>)}</fieldset>
      <div className="when">
        <fieldset className="days"><legend>Melyik nap?</legend>{days.map((x, i) => <label key={x.key}><input type="radio" name="day" checked={day === i} onChange={() => setDay(i)} /><span><Foot right={i % 2 > 0} /><b>{x.name}</b><i>{x.short}</i></span></label>)}</fieldset>
        <fieldset className="slots"><legend>Hány órakor?</legend>{slots.map((s) => <label key={s}><input type="radio" name="slot" checked={at === s} onChange={() => setTime(s)} /><span>{clock(s)}</span></label>)}</fieldset>
        <div className="ask" aria-live="polite"><p><strong>{kind}</strong>{when}</p><a className="btn dark" href={mail}><EnvelopeSimple weight="fill" size={22} /> <span>Megírom e-mailben</span></a><a className="btn line" href={TEL}><Phone weight="fill" size={22} /> <span>{PHONE}</span></a></div>
        <p className="small">A gomb a saját levelezőjét nyitja meg, kész szöveggel. Az időpont akkor él, ha a bolt visszaigazolta. Ha van vénye, hozza magával.</p>
      </div>
    </div>
  );
}
