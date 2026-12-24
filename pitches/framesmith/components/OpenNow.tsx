"use client";

import { useEffect, useState } from "react";

/** Reads the clock in London, so the line is right wherever the visitor is. */
function status(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "2-digit", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now).map((x) => [x.type, x.value]));
  const day = `${p.year}-${p.month}-${p.day}`, h = Number(p.hour), works = !["Sun", "Mon"].includes(p.weekday);
  if (day >= "2026-12-23" && day <= "2027-01-04") return { open: false, text: "Closed for Christmas until Monday 4 January" };
  if (works && h >= 10 && h < 17) return { open: true, text: "Open now, until 5pm" };
  if (works && h < 10) return { open: false, text: "Closed now, opens at 10am" };
  return { open: false, text: ["Sat", "Sun", "Mon"].includes(p.weekday) ? "Closed now, opens Tuesday at 10am" : "Closed now, opens tomorrow at 10am" };
}
export default function OpenNow() {
  const [s, set] = useState<ReturnType<typeof status> | null>(null);
  useEffect(() => { set(status()); const t = setInterval(() => set(status()), 60000); return () => clearInterval(t); }, []);
  return <p className="title-3 min-h-6">{s && <span className={s.open ? "text-blue" : ""}>{s.text}</span>}</p>;
}
