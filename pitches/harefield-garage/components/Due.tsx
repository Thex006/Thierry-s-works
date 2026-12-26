"use client";

import { useEffect, useState } from "react";

const DAY = 864e5, say = (t: number, o: Intl.DateTimeFormatOptions = {}) => new Date(t).toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric", ...o }).replace(",", "");
/** The same day some months on. A day that is not there (31 June) becomes the last one of that month. */
const months = (t: number, n: number) => { const d = new Date(t), m = d.getUTCMonth() + n, last = new Date(Date.UTC(d.getUTCFullYear(), m + 1, 0)).getUTCDate(); return Date.UTC(d.getUTCFullYear(), m, Math.min(d.getUTCDate(), last)); };

/* The rules are the ones on gov.uk: first test by the third anniversary of registration, then every year. You can go up to a month,
   less a day, before it runs out and keep the date. */
export function Due({ onDue }: { onDue: (s: string) => void }) {
  const [now, setNow] = useState(0), [first, setFirst] = useState(false), [day, setDay] = useState("");
  useEffect(() => { const d = new Date(); setNow(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); }, []);
  const given = day ? Date.parse(day + "T00:00:00Z") : NaN, known = Number.isFinite(given) && given > Date.UTC(1950, 0, 1) && given < Date.UTC(2060, 0, 1), due = known ? (first ? months(given, 36) : given) : 0, from = due ? months(due, -1) + DAY : 0, left = Math.round((due - now) / DAY);
  const state = !known || !now ? "" : left < 0 ? "late" : now >= from ? "now" : "wait", text = !state ? "" : state === "late" ? `It ran out on ${say(due)}.` : `It runs out on ${say(due)}.`;
  useEffect(() => { onDue(state ? `${state === "late" ? "My MOT ran out on" : "My MOT runs out on"} ${say(due, { weekday: undefined })}.` : ""); }, [due, state, onDue]);
  /* the strip shows two months before the date to half a month after it */
  const a = due - 62 * DAY, z = due + 16 * DAY, at = (t: number) => Math.min(100, Math.max(0, ((t - a) / (z - a)) * 100));
  return (
    <section id="mot" className="part mot">
      <div className="ask">
        <h2>When&rsquo;s your MOT due?</h2>
        <div className="toggle" role="radiogroup" aria-label="Has it had an MOT before?">
          <label className="pick"><input type="radio" name="had" checked={!first} onChange={() => setFirst(false)} /><span>It&rsquo;s had one before</span></label>
          <label className="pick"><input type="radio" name="had" checked={first} onChange={() => setFirst(true)} /><span>This is its first</span></label>
        </div>
        <label className="field">{first ? "Day it was first registered" : "Day the MOT runs out"}<input type="date" value={day} onChange={(e) => setDay(e.target.value)} /></label>
        <p className="small">You can look up the date on <a href="https://www.gov.uk/check-mot-status">gov.uk</a> with your number plate.</p>
      </div>
      <div className="answer" data-state={state || undefined} aria-live="polite">
        {state ? (
          <>
            <p className="lead">{text}</p>
            <h3>{state === "wait" ? `Book it from ${say(from, { weekday: undefined, year: undefined })}` : state === "now" ? "You can have it tested now" : "It needs a test before it goes back on the road"}</h3>
            <div className="strip" aria-hidden><i className="ok" style={{ left: `${at(from)}%`, width: `${at(due) - at(from)}%` }} /><i className="over" style={{ left: `${at(due)}%` }} />{now > a && now < z && <b style={{ left: `${at(now)}%` }}>Today</b>}</div>
            <p>{state === "wait" ? "From that day you keep the same date next year, so you don't lose anything by coming early." : state === "now" ? `${left === 0 ? "Today is the last day." : left === 1 ? "One day left." : `${left} days left.`} The date stays the same next year.` : "Without an MOT you can only drive it to a test you've booked, or to be repaired. Or we collect it."}</p>
            <p className="acts"><a className="btn" href="#book">Put it on a job card</a></p>
          </>
        ) : <p className="lead">Pick a date and you&rsquo;ll see the first day you can come and still keep the same date next year.</p>}
      </div>
    </section>
  );
}
