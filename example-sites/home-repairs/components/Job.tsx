"use client";

import { EnvelopeSimple, Phone } from "@phosphor-icons/react";
import { useState } from "react";
import { JOBS, LANGS, MAIL, NUM, NUM2, SAYS, TEL, TEL2, WHEN, letter, type Lang } from "@/lib/job";

/** A board of key tags: take one off, and the message to the office writes itself, in the visitor's own language. */
export default function Job() {
  const [l, setL] = useState<Lang>("en"), [job, setJob] = useState(1), [sign, setSign] = useState(0), [when, setWhen] = useState(1), [far, setFar] = useState(0), [code, setCode] = useState("");
  const m = letter(l, job, sign, when, far ? "Out of town" : "In town", code), post = `mailto:${MAIL}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body)}`;
  return (
    <section id="job" className="part job" lang={l}>
      <div className="top">
        <div><h2>{SAYS.title[l]}</h2><p className="lead">{SAYS.lead[l]}</p></div>
        <fieldset className="langs" lang="en"><legend className="sr-only">Language</legend>{LANGS.map(([id, name]) => <label key={id} className="pick" lang={id}><input type="radio" name="lang" checked={l === id} onChange={() => setL(id)} /><span>{name}</span></label>)}</fieldset>
      </div>
      <fieldset className="hooks"><legend className="sr-only">{SAYS.ticket[l]}</legend>{JOBS.map((j, i) => <label key={j.id} className={`pick tag ${j.color}`}><input type="radio" name="job" checked={job === i} onChange={() => { setJob(i); setSign(0); }} /><span><i>{j.name[l]}</i></span></label>)}</fieldset>
      <div className="desk">
        <div className="set">
          <fieldset className="chips tallc"><legend>{SAYS.sign[l]}</legend>{JOBS[job].signs.map((s, i) => <label key={s.en} className="pick"><input type="radio" name="sign" checked={sign === i} onChange={() => setSign(i)} /><span>{s[l]}</span></label>)}</fieldset>
          <fieldset className="chips"><legend>{SAYS.when[l]}</legend>{WHEN.map((s, i) => <label key={s.en} className="pick"><input type="radio" name="when" checked={when === i} onChange={() => setWhen(i)} /><span>{s[l]}</span></label>)}</fieldset>
          <fieldset className="chips"><legend>{SAYS.where[l]}</legend>{["In town", "Out of town"].map((s, i) => <label key={s} className="pick"><input type="radio" name="far" checked={far === i} onChange={() => setFar(i)} /><span>{s}</span></label>)}<label className="code"><b>{SAYS.code[l]}</b><input type="text" value={code} maxLength={8} autoComplete="postal-code" placeholder={far ? "AB12" : "AB1"} onChange={(e) => setCode(e.target.value)} /></label></fieldset>
        </div>
        <div className={`ticket ${JOBS[job].color}`} aria-live="polite">
          <p className="to">{MAIL}</p>
          <h3>{m.subject}</h3>
          <p className="note">{m.body}</p>
          <p className="acts"><a className="btn" href={post}><EnvelopeSimple weight="fill" size={20} /> {SAYS.post[l]}</a><a className="btn dark" href={far ? TEL2 : TEL}><Phone weight="fill" size={20} /> {SAYS.ring[l]} {far ? NUM2 : NUM}</a></p>
        </div>
      </div>
    </section>
  );
}
