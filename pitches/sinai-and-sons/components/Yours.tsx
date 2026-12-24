"use client";

import { Camera, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { useState } from "react";
import { kinds, mailto } from "@/lib/content";

export default function Yours() {
  const [k, setK] = useState(kinds[0]);
  const [h, setH] = useState(40);
  const [words, setWords] = useState("");
  const size = h >= 100 ? `${(h / 100).toFixed(2)} m` : `${h} cm`;
  const body = `Hello Raphael and Joshua,\n\nI have a piece I'd like you to look at.\n\nWhat it is: ${k.name}\nHeight: about ${size}\nNames or marks on it: ${words.trim() || "none that I can find"}\nWhere it came from:\n\nPhotos attached:\n${k.shots.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nMy name:\nMy phone number:\n`;
  return (
    <div className="grid lg:grid-cols-[1fr_1.15fr]">
      <div className="space-y-10 bg-white p-6 sm:p-10">
        <fieldset>
          <legend className="heading-5 mb-4">What is it?</legend>
          <div className="flex flex-wrap gap-2">{kinds.map((o) => <button key={o.id} type="button" className="chip button-md" aria-pressed={o.id === k.id} onClick={() => setK(o)}>{o.name}</button>)}</div>
        </fieldset>
        <label className="block">
          <span className="heading-5 flex justify-between"><span>How tall is it?</span><span className="tabular-nums">{size}</span></span>
          <input type="range" min={5} max={250} step={5} value={h} className="slider mt-2" style={{ ["--v" as string]: `${((h - 5) / 245) * 100}%` }} onChange={(e) => setH(Number(e.target.value))} />
        </label>
        <label className="block">
          <span className="heading-5">Any words or marks on it?</span>
          <input type="text" value={words} maxLength={140} className="field title-2 mt-3" onChange={(e) => setWords(e.target.value)} />
        </label>
      </div>
      <div className="answer p-6 sm:p-10" aria-live="polite">
        <h3 className="heading-2">Take these five photos</h3>
        <ol className="mt-6">{k.shots.map((s, i) => <li key={s} className="title-2"><span className="num tabular-nums">{i + 1}</span>{s}</li>)}</ol>
        <p className="body-3 mt-6 flex gap-3"><Camera size={24} weight="bold" aria-hidden className="shrink-0" /> Don&apos;t clean it first. Old dirt and polish can help to date a piece.</p>
        <a className="btn dark button-lg mt-8" href={mailto(`A piece to show you: ${k.name.toLowerCase()}, ${size}`, body)}><EnvelopeSimple size={24} weight="bold" aria-hidden /> Write the email</a>
      </div>
    </div>
  );
}
