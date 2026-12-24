"use client";

import { Minus, Plus } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { counts, days, mailto, money, shop, times, total } from "@/lib/content";
import { putBack, useTray } from "@/lib/tray";

export default function Seat() {
  const [people, setPeople] = useState(2);
  const [open, setOpen] = useState<ReturnType<typeof days>>([]);
  const [day, setDay] = useState("");
  const [time, setTime] = useState("6pm");
  const tray = useTray(), bill = counts(tray);
  useEffect(() => { const d = days(new Date()); setOpen(d); setDay(d[0].value); }, []);
  const picked = open.find((d) => d.value === day), slots = times(!!picked?.monday), at = slots.includes(time) ? time : slots[slots.length - 1];
  return (
    <>
      <div className="flex flex-wrap items-stretch gap-3">
        <div className="slip" role="group" aria-label="People">
          <span className="caption-4">People</span>
          <span className="flex items-center gap-3">
            <button type="button" className="step" aria-label="One person fewer" disabled={people <= 1} onClick={() => setPeople(people - 1)}><Minus weight="bold" /></button>
            <output className="heading-5 w-7 text-center" aria-live="polite">{people}</output>
            <button type="button" className="step" aria-label="One person more" disabled={people >= 40} onClick={() => setPeople(people + 1)}><Plus weight="bold" /></button>
          </span>
        </div>
        <label className="slip grow sm:grow-0"><span className="caption-4">Day</span>
          <select className="body-2" value={day} onChange={(e) => setDay(e.target.value)}>{open.map((d) => <option key={d.value} value={d.value}>{d.short}</option>)}</select></label>
        <label className="slip"><span className="caption-4">Time</span>
          <select className="body-2" value={at} onChange={(e) => setTime(e.target.value)}>{slots.map((t) => <option key={t}>{t}</option>)}</select></label>
        <a className="btn button-lg max-sm:grow max-sm:justify-center" href={mailto(people, picked?.label ?? "", at, tray)}>Write the email</a>
      </div>
      {bill.length ? (
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2" aria-label="Your plates">
          {bill.map((b) => (
            <button key={b.key} type="button" className="kept body-2" onClick={() => putBack(b.i)} aria-label={`Put one ${b.name} plate back. You have ${b.n}.`}><i className={`disc ${b.key}`} />{b.n}</button>
          ))}
          <strong className="heading-5">{money(total(tray))}</strong><span className="body-6">goes in the email. Tap a plate to put it back.</span>
        </div>
      ) : <p className="body-6 mt-4">Take a few plates off the belt and they&apos;ll go in the email too.</p>}
      <p className="seat-note body-6 mt-2 max-w-[620px] max-sm:hidden">Between 12.15pm and 2pm it&apos;s first come, first served. Six or more for lunch? Call <a className="plain" href={shop.phone[1]}>{shop.phone[0]}</a>.</p>
    </>
  );
}
