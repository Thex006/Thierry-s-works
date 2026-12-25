"use client";

import { PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import { useState } from "react";

type Spot = [x: number, y: number, name: string, jobs: string[]];
/* Chalk drawings in a 300 by 340 field: solid lines are edges, dashed ones are seams. */
const WEAR: { id: string; name: string; edge: string; seam: string; spots: Spot[] }[] = [
  { id: "jacket", name: "Jacket", edge: "M118 40C104 50 84 54 70 62C56 72 50 104 44 160L34 262L66 268L84 150L88 300C108 308 132 310 146 306L154 306C168 310 192 308 212 300L216 150L234 268L266 262L256 160C250 104 244 72 230 62C216 54 196 50 182 40L150 168ZM118 40C128 32 172 32 182 40M118 40L102 82L122 88L112 96L150 168L188 96L178 88L198 82L182 40", seam: "M84 150C82 118 84 90 78 64M216 150C218 118 216 90 222 64M150 168L150 306M96 224L132 228M204 224L168 228M182 128L204 124M38 236L69 242M262 236L231 242", spots: [[76, 74, "Shoulders", ["Alter the shoulders"]], [48, 214, "Sleeves", ["Shorten the sleeves", "Lengthen the sleeves"]], [106, 188, "Waist", ["Take it in", "Let it out"]], [176, 74, "Lining", ["Put in a new lining"]], [150, 248, "Front", ["Mend a tear", "New buttons", "New zip"]]] },
  { id: "trousers", name: "Trousers", edge: "M92 34L208 34L212 60L228 306L164 310L152 128L148 128L136 310L72 306L88 60ZM88 60L212 60", seam: "M150 34L150 96C150 112 142 116 138 112M112 64L104 306M188 64L196 306M76 288L137 292M224 288L163 292M98 66L90 110M202 66L210 110", spots: [[150, 47, "Waist", ["Take the waist in", "Let the waist out"]], [148, 94, "Zip", ["New zip"]], [204, 176, "Leg", ["Taper the legs"]], [104, 296, "Hem", ["Shorten the hem", "Let the hem down"]], [98, 178, "Knee", ["Mend a tear"]]] },
  { id: "dress", name: "Dress", edge: "M112 28L126 28C130 66 170 66 174 28L188 28C190 60 196 76 206 84C198 112 192 128 192 144C212 196 230 258 240 306C190 322 110 322 60 306C70 258 88 196 108 144C108 128 102 112 94 84C104 76 110 60 112 28ZM108 144C130 150 170 150 192 144", seam: "M150 148L150 316M126 148C118 200 106 262 98 314M174 148C182 200 194 262 202 314M118 92C126 108 130 126 130 144M182 92C174 108 170 126 170 144", spots: [[119, 44, "Straps", ["Alter the shoulders"]], [196, 122, "Side", ["Take it in", "Let it out"]], [150, 108, "Back", ["New zip"]], [122, 216, "Lining", ["Put in a new lining"]], [212, 306, "Hem", ["Shorten the hem", "Let the hem down"]]] },
  { id: "shirt", name: "Shirt", edge: "M120 42C104 50 86 56 74 62C58 72 48 112 36 204L30 262L62 266L86 144L86 292C108 306 192 306 214 292L214 144L238 266L270 262L264 204C252 112 242 72 226 62C214 56 196 50 180 42C170 60 130 60 120 42ZM120 42C128 34 172 34 180 42L186 66L150 84L114 66Z", seam: "M145 84L145 302M155 84L155 302M86 144C84 112 84 88 80 62M214 144C216 112 216 88 220 62M32 246L65 250M268 246L235 250M176 118L204 118L204 146L190 152L176 146Z", spots: [[150, 56, "Collar", ["Mend the collar"]], [46, 214, "Sleeves", ["Shorten the sleeves"]], [92, 206, "Sides", ["Take it in", "Let it out"]], [150, 190, "Front", ["New buttons", "Mend a tear"]], [190, 298, "Hem", ["Shorten the hem"]]] },
];

/** Pin the clothes where something is wrong, and the pins become a letter to the shop. */
export function Pins({ mail, tel, num }: { mail: string; tel: string; num: string }) {
  const [on, setOn] = useState(0), [jobs, setJobs] = useState<string[]>([]), [day, setDay] = useState(""), wear = WEAR[on];
  const key = (j: string) => `${wear.name}: ${j.toLowerCase()}`, either = (s: Spot) => !/Mend|New/.test(s[3].join()), flip = (j: string, s: Spot) => setJobs((l) => (l.includes(key(j)) ? l.filter((x) => x !== key(j)) : [...(either(s) ? l.filter((x) => !s[3].some((o) => key(o) === x)) : l), key(j)])), clear = (s: Spot) => setJobs((l) => l.filter((x) => !s[3].some((j) => key(j) === x)));
  const pinned = (s: Spot) => s[3].some((j) => jobs.includes(key(j)));
  const letter = `mailto:${mail}?subject=${encodeURIComponent("Clothes to alter or repair")}&body=${encodeURIComponent(`Hello,\n\nI'd like to bring in:\n${jobs.map((j) => "- " + j).join("\n") || "- "}\n\nI need it by: ${day || "no hurry"}\n\nCould you tell me what it costs and when I can come in for a fitting?\n\nThank you,`)}`;
  return (
    <section id="pins" className="part pins">
      <div className="cloth">
        <div className="pins-top"><h2>Pin what needs doing</h2>
          <div className="tabs" role="group" aria-label="What is it?">{WEAR.map((x, i) => <button key={x.id} type="button" className="btn tab" aria-pressed={i === on} onClick={() => setOn(i)}><span>{x.name}</span></button>)}</div></div>
        <div className="drawing">
          <svg viewBox="0 0 300 340" aria-hidden><defs><filter id="chalk" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" result="d" /><feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -5.5 3.75" result="g" /><feComposite in="d" in2="g" operator="in" /></filter></defs><g key={wear.id} filter="url(#chalk)"><path className="edge" pathLength={1} d={wear.edge} /><path className="seam" d={wear.seam} /></g></svg>
          {wear.spots.map((s) => (
            <button key={wear.id + s[2]} type="button" className="pin" style={{ left: `${s[0] / 3}%`, top: `${s[1] / 3.4}%` }} aria-pressed={pinned(s)} onClick={() => (pinned(s) ? clear(s) : flip(s[3][0], s))}><i aria-hidden /><span>{s[2]}</span></button>
          ))}
        </div>
      </div>
      <div className="ticket">
        <h3>{jobs.length ? "Your repair ticket" : "Tap a spot on the drawing"}</h3>
        <div className="jobs" aria-live="polite">
          {wear.spots.filter(pinned).map((s) => s[3].length > 1 && <div key={s[2]} className="choice"><b>{s[2]}</b>{s[3].map((j) => <button key={j} type="button" className="btn chip" aria-pressed={jobs.includes(key(j))} onClick={() => flip(j, s)}><span>{j}</span></button>)}</div>)}
          {jobs.length ? <ul>{jobs.map((j) => <li key={j}>{j}</li>)}</ul> : <p>Each pin goes on your ticket. You can pin more than one piece of clothing.</p>}
        </div>
        <label className="field">When do you need it?<input value={day} onChange={(e) => setDay(e.target.value)} placeholder="A wedding on 20 March" /></label>
        <p className="acts"><a className="btn ink" href={letter}><PaperPlaneTilt weight="fill" size={20} /> <span>Send the ticket</span></a><a className="btn plain" href={tel}><Phone weight="fill" size={20} /> <span>{num}</span></a></p>
        <p className="small">This opens an email with your list in it.</p>
      </div>
    </section>
  );
}
