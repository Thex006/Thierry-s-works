"use client";

import { ArrowUpRight } from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { HOURS, MAIL, MAP, NUM, TEL } from "@/lib/house";

export default function Find() {
  const [day, setDay] = useState(-1);
  useEffect(() => { const now = new Date(Date.now()); setDay(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "Europe/London" }).format(now).slice(0, 3))); }, []);
  return (
    <section id="find" className="part find">
      <h2>Follow your nose</h2>
      <div className="where">
        <div className="lines"><a href={MAP}>14 Frith Street <ArrowUpRight weight="bold" size={30} /></a><p>Soho, London W1D 4RD</p><a href={TEL}>{NUM}</a><a className="mail" href={`mailto:${MAIL}`}>{MAIL}</a><p>No reservations. Just turn up hungry.</p></div>
        <table><caption className="sr-only">Opening hours</caption><tbody>{[1, 2, 3, 4, 5, 6, 0].map((d) => <tr key={d} data-now={d === day || undefined}><th scope="row">{HOURS[d][0]}{d === day && <em> today</em>}</th><td>{HOURS[d][1]}</td></tr>)}</tbody></table>
      </div>
      <p className="foot"><span className="small">Unofficial demo made by Kitebright Studio. Garlic &amp; Shots did not order or approve it. <a href="/about-this-demo/">About this demo</a></span></p>
    </section>
  );
}
