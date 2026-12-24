"use client";

import { useEffect, useState } from "react";
import { holiday, normal, now, span, status } from "@/lib/content";

export function OpenNow() {
  const [s, set] = useState<ReturnType<typeof status> | null>(null);
  useEffect(() => { const go = () => set(status()); go(); const t = setInterval(go, 30000); return () => clearInterval(t); }, []);
  return <p className="open body-1" data-open={s?.open}>{s?.text ?? "64 Wapping Lane"}</p>;
}

export function Hours() {
  const [today, set] = useState("");
  useEffect(() => set(now().key), []);
  const left = holiday.filter((d) => !today || d[0] >= today);
  return (
    <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
      {left.length > 0 && (
        <div>
          <h3 className="heading-4 mb-4">Christmas and New Year</h3>
          <dl className="times">{left.map(([k, name, d]) => <div key={k} data-today={k === today} data-shut={!d}><dt>{name}</dt><dd>{span(d)}</dd></div>)}</dl>
        </div>
      )}
      <div>
        <h3 className="heading-4 mb-4">Normal hours</h3>
        <dl className="times">{normal.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
        <h3 className="heading-4 mb-4 mt-10">Breakfast to take away</h3>
        <dl className="times"><div><dt>Monday to Saturday</dt><dd>6.30am to 11am</dd></div><div><dt>Sunday</dt><dd>9am to 11am</dd></div></dl>
      </div>
    </div>
  );
}
