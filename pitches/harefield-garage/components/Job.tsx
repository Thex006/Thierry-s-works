"use client";

import { PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import { useState } from "react";
import { Plate, useWish } from "./Wish";

const JOBS = ["MOT", "Full service", "Brakes", "Tyres", "Puncture", "Exhaust", "Clutch", "Battery", "Tracking", "Suspension", "Diagnostics", "Air conditioning", "Timing belt", "Welding", "Windscreen", "Dent or paint"];
const NOTE: Record<string, string> = { Exhaust: "Up to 3 years' guarantee", Battery: "Up to 5 years' guarantee" };
const OFF = ["Not one of these", "Hospital staff", "Local school", "British Legion member", "Senior citizen"];

export function Job({ mail, tel, num, due }: { mail: string; tel: string; num: string; due: string }) {
  const [want, setWant] = useState<string[]>(["MOT"]), [fetch_, setFetch] = useState(false), [off, setOff] = useState(OFF[0]), [note, setNote] = useState(""), { plate } = useWish(), reg = plate === "HAREFIELD" ? "" : plate;
  const letter = ["Hello,", "", "I'd like to book my car in.", "", `Registration: ${reg || "(registration)"}`, `What it needs: ${want.length ? want.join(", ") : "(not sure, please have a look)"}`, ...(want.includes("MOT") && due ? [due] : []), ...(note.trim() ? [`Also: ${note.trim()}`] : []), `Collection: ${fetch_ ? "yes please, from (your address)" : "no, I'll bring it"}`, ...(off !== OFF[0] ? [`Discount: ${off.toLowerCase()}`] : []), "", "When could you do it, and what would it cost?", "", "(name and phone number)"].join("\n");
  return (
    <section id="book" className="part book">
      <div className="head"><h2>What does it need?</h2><p className="lead">Tick what you know. If you don&rsquo;t know, tell us what it&rsquo;s doing and we&rsquo;ll find out.</p></div>
      <div className="card">
        <div className="jobs">{JOBS.map((j) => <label key={j} className="tick"><input type="checkbox" checked={want.includes(j)} onChange={(e) => setWant((w) => (e.target.checked ? [...w, j] : w.filter((x) => x !== j)))} /><span>{j}{NOTE[j] && <em>{NOTE[j]}</em>}</span></label>)}</div>
        <div className="side">
          <Plate label="Number plate" />
          <label className="field">What&rsquo;s it doing?<textarea rows={3} value={note} placeholder="It squeaks when I brake" onChange={(e) => setNote(e.target.value)} /></label>
          <label className="field">Are you one of these? You get a discount<select value={off} onChange={(e) => setOff(e.target.value)}>{OFF.map((o) => <option key={o}>{o}</option>)}</select></label>
          <label className="tick big"><input type="checkbox" checked={fetch_} onChange={(e) => setFetch(e.target.checked)} /><span>Please collect it<em>Free, if you&rsquo;re local</em></span></label>
          <p className="acts"><a className="btn" href={`mailto:${mail}?subject=${encodeURIComponent("Booking my car in" + (reg ? ` (${reg})` : ""))}&body=${encodeURIComponent(letter)}`}><PaperPlaneTilt weight="fill" size={20} /> Email the job card</a><a className="btn line" href={tel}><Phone weight="fill" size={20} /> {num}</a></p>
          <p className="small">The email opens in your own mail app. Nothing is sent before you press send.</p>
        </div>
      </div>
    </section>
  );
}
