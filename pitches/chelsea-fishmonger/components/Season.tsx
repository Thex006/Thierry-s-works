"use client";

import { Check, Copy, Minus, Phone, Plus, X } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { DAYS, FISH, MONTHS, PHONE, TEL } from "@/lib/fish";

/** What is good each month, and a list for the phone call that counts the amounts for you. */
export function Season() {
  const [month, setMonth] = useState(11), [now, setNow] = useState(-1), [n, setN] = useState(2), [day, setDay] = useState("Friday"), [list, setList] = useState<string[]>([]), [done, setDone] = useState(false);
  useEffect(() => { const m = new Date().getMonth(); setNow(m); setMonth(m); }, []);
  const good = FISH.filter((f) => f.on[month] === "1"), mine = FISH.filter((f) => list.includes(f.id)), lines = mine.map((f) => f.say(f.each * n));
  const text = `Hello, I'd like to reserve some fish for ${day}, please. For ${n} ${n === 1 ? "person" : "people"}: ${lines.join(", ")}.`;
  const flip = (id: string) => { setDone(false); setList((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])); };
  const copy = async () => { try { await navigator.clipboard.writeText(text); setDone(true); } catch { setDone(false); } };
  return (
    <div className="season">
      <fieldset className="months"><legend className="sr-only">Month</legend>
        {MONTHS.map((m, i) => <label key={m}><input type="radio" name="month" checked={i === month} onChange={() => setMonth(i)} /><span><abbr title={m}>{m.slice(0, 3)}</abbr>{i === now && <i>now</i>}</span></label>)}
      </fieldset>
      <div className="slab">
        <ul className="catch" aria-label={`Good in ${MONTHS[month]}`}>
          {good.map((f) => {
            const on = list.includes(f.id);
            return (
              <li key={f.id} style={{ "--span": f.span } as React.CSSProperties} data-on={on || undefined}>
                <button type="button" aria-pressed={on} onClick={() => flip(f.id)}>
                  <img src={`/fish/${f.pic}.webp`} width={f.w} height={f.h} alt="" loading="lazy" />
                  <span className="row"><strong>{f.name}</strong><em>{on ? <><Check weight="bold" size={18} /> On your list</> : <><Plus weight="bold" size={18} /> Add</>}</em></span>
                  <span className="tip">{f.tip}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <aside className="ticket" aria-label="Your list">
          <h3>Your list</h3>
          <div className="who"><span id="who">For how many?</span><div className="step" role="group" aria-labelledby="who"><button type="button" aria-label="One fewer" disabled={n < 2} onClick={() => setN(n - 1)}><Minus weight="bold" size={18} /></button><output aria-live="polite">{n}</output><button type="button" aria-label="One more" disabled={n > 19} onClick={() => setN(n + 1)}><Plus weight="bold" size={18} /></button></div></div>
          <label className="who">Pick up on<select value={day} onChange={(e) => { setDay(e.target.value); setDone(false); }}>{DAYS.map((d) => <option key={d}>{d}</option>)}</select></label>
          {mine.length ? <ul>{mine.map((f, i) => <li key={f.id}><span>{lines[i]}</span><button type="button" aria-label={`Take ${f.name} off the list`} onClick={() => flip(f.id)}><X weight="bold" size={16} /></button></li>)}</ul> : <p className="empty">Tap a fish and we work out how much you need.</p>}
          <a className="btn" href={TEL}><Phone weight="fill" size={20} /> <span>Call {PHONE}</span></a>
          {mine.length > 0 && <button type="button" className="btn line" onClick={copy}>{done ? <Check weight="bold" size={20} /> : <Copy weight="bold" size={20} />} <span>{done ? "Copied" : "Copy the list"}</span></button>}
          <p className="small">{mine.length ? "Read it out and they'll put it aside for you. Amounts are a rough guide." : "They take reservations by phone."}</p>
        </aside>
      </div>
    </div>
  );
}
