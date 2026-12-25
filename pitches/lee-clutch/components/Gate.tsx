"use client";

import { PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import { useState } from "react";

/* The gear gate: put the lever where it hurts. Places are in a drawing 300 by 240. */
const GEARS = [
  { n: "1", x: 50, y: 45, name: "It slips", tell: "The engine revs up, but the car doesn’t go any faster.", why: "Most likely the lining on the clutch disc is worn thin. It needs a new clutch before it lets go completely." },
  { n: "2", x: 50, y: 195, name: "It judders", tell: "The car shakes when you pull away.", why: "Often oil or uneven wear on the lining, or marks on the flywheel. We take it apart and look at both." },
  { n: "3", x: 150, y: 45, name: "The pedal feels wrong", tell: "Heavy, spongy or stuck to the floor.", why: "It can be the cable or the hydraulics and not the clutch itself. Worth checking before you pay for a clutch." },
  { n: "4", x: 150, y: 195, name: "It makes a noise", tell: "A whine or a squeal with your foot on the pedal.", why: "Usually the release bearing. It sits behind the clutch, so both are changed in one go." },
  { n: "5", x: 250, y: 45, name: "It won’t go into gear", tell: "It grinds, or you have to push hard.", why: "The clutch may not be letting go all the way, or the fault is in the gearbox. We do both." },
  { n: "R", x: 250, y: 195, name: "No idea", tell: "Something’s not right, that’s all you know.", why: "That’s fine. Tell us what you hear or feel and we’ll find it." },
];
const MAKES = ["Audi", "BMW", "Citroën", "Fiat", "Ford", "Honda", "Hyundai", "Kia", "Land Rover", "Mercedes", "Nissan", "Peugeot", "Porsche", "Renault", "Saab", "Seat", "Skoda", "Toyota", "Vauxhall", "Volvo", "VW"];

export function Gate({ mail, tel }: { mail: string; tel: string }) {
  const [at, setAt] = useState(0), [path, setPath] = useState("M50 45"), [make, setMake] = useState(""), [reg, setReg] = useState(""), g = GEARS[at];
  /* the lever has to go through neutral */
  const shift = (i: number) => { const a = GEARS[at], b = GEARS[i]; setPath(`M${a.x} ${a.y} L${a.x} 120 L${b.x} 120 L${b.x} ${b.y}`); setAt(i); };
  const letter = `Hello,\n\nI'd like to book my car in.\n\nWhat's wrong: ${g.name.replace("’", "'").toLowerCase()}\nMake: ${make || "(make and model)"}\nRegistration: ${reg || "(registration)"}\n\nWhen could you look at it, and what would it cost?\n\n(name and phone number)`;
  return (
    <section id="gate" className="part gate">
      <div className="lever">
        <h2 id="gate-title">Put it in gear. What&rsquo;s wrong?</h2>
        <div className="shift" role="radiogroup" aria-labelledby="gate-title">
          <svg viewBox="0 0 300 240" aria-hidden><path className="slot" d="M50 45V195M150 45V195M250 45V195M50 120H250" /><circle key={path} className="knob" r="25" style={{ offsetPath: `path("${path}")` }} /></svg>
          {GEARS.map((o, i) => <label key={o.n} className="pick" style={{ left: `${o.x / 3}%`, top: `${o.y / 2.4}%` }}><input type="radio" name="gear" checked={i === at} onChange={() => shift(i)} /><span><b>{o.n}</b><i>{o.name}</i></span></label>)}
        </div>
      </div>
      <div className="verdict">
        <div aria-live="polite"><p className="route">{g.n}</p><h3>{g.name}</h3><p>{g.tell}</p><p className="lead">{g.why}</p></div>
        <div className="two"><label className="field">Make<select value={make} onChange={(e) => setMake(e.target.value)}><option value="">Pick your make</option>{MAKES.map((m) => <option key={m}>{m}</option>)}</select></label><label className="field">Registration<input className="reg" value={reg} maxLength={9} autoComplete="off" placeholder="AB12 CDE" onChange={(e) => setReg(e.target.value.toUpperCase())} /></label></div>
        <p className="acts"><a className="btn yellow" href={`mailto:${mail}?subject=${encodeURIComponent("Booking my car in" + (reg ? ` (${reg})` : ""))}&body=${encodeURIComponent(letter)}`}><PaperPlaneTilt weight="fill" size={20} /> <span>Email us about it</span></a><a className="btn pale" href={tel}><Phone weight="fill" size={20} /> <span>Or ring us</span></a></p>
        <p className="small">These are the usual causes. We only know for sure when we&rsquo;ve looked. The email opens in your own mail app and nothing is sent before you press send.</p>
      </div>
    </section>
  );
}
