"use client";

import { useEffect, useState } from "react";

const hours: Record<string, [number, number]> = { Mon: [10, 18], Tue: [10, 18], Wed: [10, 18], Thu: [10, 18], Fri: [10, 18], Sat: [9, 13] };
/** Says whether the shop is open right now, by the clock in Budapest. */
export default function OpenNow() {
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const check = () => {
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", weekday: "short", hour: "2-digit", hour12: false }).formatToParts(new Date()).map((x) => [x.type, x.value]));
      const h = hours[p.weekday]; setOpen(!!h && +p.hour >= h[0] && +p.hour < h[1]);
    };
    check(); const t = setInterval(check, 60000); return () => clearInterval(t);
  }, []);
  return <p className="title-3 flex min-h-7 items-center gap-3" role="status">{open !== null && <><span className={`size-3 rounded-full ${open ? "bg-neon" : "bg-mute"}`} />{open ? "A rendes nyitvatartás szerint most nyitva" : "Most zárva"}</>}</p>;
}
