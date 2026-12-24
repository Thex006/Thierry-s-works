"use client";

import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { clock, joints, mailto, plan } from "@/lib/content";

function Slide({ label, value, min, max, step, now, set }: { label: string; value: string; min: number; max: number; step: number; now: number; set: (n: number) => void }) {
  return (
    <label className="block">
      <span className="heading-5 flex justify-between"><span>{label}</span><span className="tabular-nums">{value}</span></span>
      <input type="range" min={min} max={max} step={step} value={now} aria-valuetext={value} className="slider mt-2" style={{ ["--v" as string]: `${((now - min) / (max - min)) * 100}%` }} onChange={(e) => set(Number(e.target.value))} />
    </label>
  );
}

export default function Planner() {
  const [j, setJ] = useState(joints[0]), [people, setPeople] = useState(6), [eat, setEat] = useState(900), [more, setMore] = useState(true);
  const p = plan(j, people, more, eat), kg = p.kg.toFixed(1), what = p.n > 1 ? `${p.n} ${j.many}, ${kg} kg each` : `${j.name}, ${kg} kg`;
  const spuds = (people * 0.25).toFixed(1), veg = (people * 0.15).toFixed(1);
  const h = Math.floor(p.cook / 60), m = p.cook % 60, long = [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(" ");
  const body = `Hello Husseys,\n\nPlease can you put this by for me?\n\n${what}\n${spuds} kg potatoes for roasting\n${veg} kg carrots\n\nDay I'd like to collect:\nMy name:\nMy phone number:\n`;
  return (
    <div className="grid lg:grid-cols-[1fr_1.1fr]">
      <div className="space-y-9 bg-white p-6 sm:p-10">
        <fieldset>
          <legend className="heading-5 mb-4">What are you roasting?</legend>
          <div className="flex flex-wrap gap-2">{joints.map((o) => <button key={o.id} type="button" className="chip button-md" aria-pressed={o.id === j.id} onClick={() => setJ(o)}>{o.name}</button>)}</div>
        </fieldset>
        <Slide label="How many are eating?" value={String(people)} min={2} max={16} step={1} now={people} set={setPeople} />
        <Slide label="When do you want to eat?" value={clock(eat)} min={720} max={1260} step={15} now={eat} set={setEat} />
        <label className="tick body-1"><input type="checkbox" checked={more} onChange={(e) => setMore(e.target.checked)} /> Add extra for sandwiches the next day</label>
      </div>
      <div className="answer p-6 sm:p-10" aria-live="polite">
        <p className="heading-5">{p.n > 1 ? `Ask for ${p.n} ${j.many}, each` : `Ask for a ${j.name.toLowerCase()}, about`}</p>
        <p className="big tabular-nums">{kg} kg</p>
        <dl className="steps">
          <div><dt>Oven on, 190°C or 170°C fan</dt><dd>{clock(p.on)}</dd></div>
          <div><dt>In it goes, for {long}</dt><dd>{clock(p.into)}</dd></div>
          <div><dt>Out to rest for 30 min</dt><dd>{clock(p.out)}</dd></div>
          <div><dt>Carve and eat</dt><dd>{clock(eat)}</dd></div>
        </dl>
        <p className="body-3 mt-6">{j.tip} You&apos;ll also want {spuds} kg of potatoes and {veg} kg of carrots.</p>
        <a className="btn pink button-lg mt-7" href={mailto(`Order: ${what}`, body)}><EnvelopeSimple size={24} weight="bold" aria-hidden /> Ask Husseys to put it by</a>
      </div>
    </div>
  );
}
