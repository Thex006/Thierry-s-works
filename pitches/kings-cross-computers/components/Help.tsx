"use client";

import { EnvelopeSimple, Phone, Play, Stop } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { DEVICES, FAULTS, MAIL, ring, TEL, type Device } from "@/lib/shop";
import { play, SOUNDS } from "@/lib/sound";

/** Say what is wrong, get what to do now, what they do, and the published price. */
export function Fault() {
  const [on, setOn] = useState<Device>("Laptop"), [name, setName] = useState(FAULTS[0].name), list = FAULTS.filter((f) => f.on.includes(on)), f = list.find((x) => x.name === name) ?? list[0];
  const mail = `mailto:${MAIL}?subject=${encodeURIComponent(`${on}: ${f.name}`)}&body=${encodeURIComponent(`Hello,\n\nI need some help.\n\nWhat: ${on}\nMake and model: \nProblem: ${f.name}\nSince: \n\nCan you tell me the price and when I can bring it in?\n\nMy phone number: \n\nThank you`)}`;
  return (
    <section id="fault" className="part fault">
      <h2>What&rsquo;s wrong with it?</h2>
      <div className="bench">
        <div className="picks">
          <fieldset><legend>What is it?</legend>{DEVICES.map((d) => <label key={d} className="pick"><input type="radio" name="on" checked={on === d} onChange={() => setOn(d)} /><span>{d}</span></label>)}</fieldset>
          <fieldset><legend>What happened?</legend>{list.map((x) => <label key={x.name} className="pick"><input type="radio" name="fault" checked={f === x} onChange={() => setName(x.name)} /><span>{x.name}</span></label>)}</fieldset>
        </div>
        <div className="card" aria-live="polite">
          <h3>Do this now</h3><p className="lead">{f.first}</p>
          <h3>What they do</h3><p>{f.then}</p>
          <p className="price"><b>{f.price}</b><span>{f.small}</span></p>
          <p className="acts"><a className="btn" href={ring}><Phone weight="fill" size={20} /> {TEL}</a><a className="btn line" href={mail}><EnvelopeSimple weight="bold" size={20} /> Write it for me</a></p>
        </div>
      </div>
    </section>
  );
}

/** Four sounds a hard drive makes, and what each one means. */
export function Listen() {
  const [on, setOn] = useState(-1), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => { clearTimeout(timer.current); play(-1); }, []);
  const press = (n: number) => { clearTimeout(timer.current); const to = n === on ? -1 : n, long = play(to); setOn(to); if (long) timer.current = setTimeout(() => setOn(-1), long * 1000); };
  return (
    <section id="listen" className="part listen">
      <div className="top"><h2>What do you hear from the drive?</h2><p className="lead">Hold your ear close to yours, then play these. They play out loud, so check your volume first.</p></div>
      <ul>{SOUNDS.map((s, i) => (
        <li key={s.name} data-on={on === i || undefined}>
          <button className="play" onClick={() => press(i)} aria-label={`${on === i ? "Stop" : "Play"}: ${s.name}`}>{on === i ? <Stop weight="fill" size={34} /> : <Play weight="fill" size={34} />}</button>
          <div><h3>{s.name}</h3><i className={`wave w${i}`} aria-hidden /></div>
          <p><b>{s.says}.</b> {s.text}</p>
        </li>
      ))}</ul>
    </section>
  );
}
