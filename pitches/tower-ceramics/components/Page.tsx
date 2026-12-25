"use client";

import { ArrowRight, MapPin, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { MAIL, PHONE, REST, SHOWROOM, STYLES, TEL, WAREHOUSE } from "@/lib/shop";
import { Match } from "./Match";
import { Planner } from "./Planner";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const map = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const links = [["#styles", "Styles"], ["#planner", "Floor planner"], ["#match", "Match a tile"], ["#materials", "Materials"], ["#visit", "Visit"]] as const;
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const clock = (m: number) => `${Math.floor(m / 60) % 12 || 12}${m % 60 ? `:${String(m % 60).padStart(2, "0")}` : ""} ${m < 720 ? "am" : "pm"}`;

/** Day, minute and date in London, wherever the visitor is. Empty until the page runs in the browser. */
function useLondon() {
  const [now, set] = useState<{ day: number; min: number; date: string } | null>(null);
  useEffect(() => {
    const read = () => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "long", hour: "2-digit", minute: "2-digit", year: "numeric", month: "2-digit", day: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value])); set({ day: DAYS.indexOf(p.weekday), min: +p.hour * 60 + +p.minute, date: `${p.year}-${p.month}-${p.day}` }); };
    read(); const t = setInterval(read, 30000); return () => clearInterval(t);
  }, []);
  return now;
}

function Hours({ week }: { week: typeof SHOWROOM }) {
  const now = useLondon(), today = now && week[now.day], rest = now && now.date >= REST[0] && now.date < REST[1], open = !!(now && today && !rest && now.min >= today[0] && now.min < today[1]);
  return (
    <>
      <p className="now" data-open={open || undefined}>{!now ? "Opening hours" : rest ? "Closed for Christmas until 4 January" : open ? `Open now, until ${clock(today![1])}` : today && now.min < today[0] ? `Opens at ${clock(today[0])} today` : "Closed now"}</p>
      <dl className="hours">{DAYS.map((d, i) => <div key={d} data-today={i === now?.day || undefined}><dt>{d}</dt><dd>{week[i] ? `${clock(week[i][0])} to ${clock(week[i][1])}` : "Closed"}</dd></div>)}</dl>
    </>
  );
}

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Tower Ceramics</a>
        <nav aria-label="Main menu">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Call ${PHONE}`}><Phone weight="fill" size={20} /> <span>Call us</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1>One tile missing?<br />We have 600&nbsp;tonnes.</h1>
              <p className="lead">Wall and floor tiles from Camden Town, since 1973.</p>
              <p className="acts"><a className="btn" href="#match"><span>Match my tile</span> <ArrowRight weight="bold" size={20} /></a><a className="btn pale" href="#planner"><span>Plan a new floor</span></a></p>
              <p className="demo">Unofficial demo website</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Scroll through the gap</p>
                <div className="say" data-at="1"><h2>Victorian floors, laid again</h2><p>Chequerboards, borders and path mosaics from ranges like Topcer and Victoriana.</p></div>
                <div className="say" data-at="2"><h2>Glass mosaic that likes water</h2><p>Aquastyle is for pools, wet rooms and splashbacks.</p></div>
                <div className="say" data-at="3"><h2>1,500 square metres, full of tiles</h2><p>Our warehouse is on Wenlock Road. Small orders from stock can usually be at the showroom after 4&nbsp;pm the same day.</p></div>
                <div className="say end" data-at="4"><h2>That&apos;s the one.</h2><p>Bring the tile you have to 89⁠–⁠95&nbsp;Parkway.</p><p><a className="btn" href="#match"><span>Match my tile</span> <ArrowRight weight="bold" size={20} /></a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Two of our worlds, in pictures">
            <figure><img src="/flat/hall.webp" width={1100} height={760} loading="lazy" alt="Sunlight on a Victorian patterned tile floor in a pink hall" /><figcaption><h2>Victorian floors, laid again</h2><p>Chequerboards, borders and path mosaics from ranges like Topcer and Victoriana.</p></figcaption></figure>
            <figure><img src="/flat/fish.webp" width={1100} height={760} loading="lazy" alt="A sea bass made of small mosaic stones swims in a sunlit pool" /><figcaption><h2>Glass mosaic that likes water</h2><p>Aquastyle is for pools, wet rooms and splashbacks.</p></figcaption></figure>
          </section>
        )}

        <section id="styles" className="part styles">
          <div className="head"><h2>Thirteen styles, one address</h2><p>Press one to lay it in the planner. The names are ranges we carry.</p></div>
          <ul className="board">{STYLES.map((s) => (
            <li key={s.id} data-s={s.id}><a href={s.id === "brick" ? "#match" : "#planner"} onClick={() => window.dispatchEvent(new CustomEvent("tile", { detail: s.id === "brick" ? "victorian" : s.id }))}><img src={`/flat/s-${s.id}.webp`} width={760} height={560} loading="lazy" alt="" /><span><b>{s.name}</b> {s.ranges}</span></a></li>
          ))}</ul>
        </section>

        <section id="planner" className="part planner">
          <Planner />
        </section>

        <section id="match" className="part match">
          <Match />
        </section>

        <section id="materials" className="part goods">
          <img src="/flat/shed.webp" width={2000} height={1000} loading="lazy" alt="A long warehouse aisle between tall pallets of boxed tiles, daylight at the far end" />
          <div className="list">
            <h2>And what goes under and between them</h2>
            <dl>
              <div><dt>Grout</dt><dd>Mapei in 40 colours, Kerakoll in 50</dd></div>
              <div><dt>Adhesive</dt><dd>Mapei, Kerakoll and Ardex</dd></div>
              <div><dt>Cleaners and sealers</dt><dd>Fila and Lithofin</dd></div>
              <div><dt>Trims</dt><dd>Schluter</dd></div>
              <div><dt>Under the floor</dt><dd>Heating and backer boards</dd></div>
            </dl>
            <p>We supply tilers, builders, developers, housebuilders and architects.</p>
          </div>
        </section>

        <section id="visit" className="part visit">
          <h2 className="frieze"><span>89–95 Parkway</span></h2>
          <div className="ways">
            <div><h3>Showroom</h3><p>89–95 Parkway, Camden Town, London NW1 7PP</p><Hours week={SHOWROOM} /><p className="small">Closed on the Saturday before a bank holiday Monday.</p><p><a className="btn" href={map("Tower Ceramics, 89-95 Parkway, London NW1 7PP")}><span>Way to the showroom</span> <MapPin weight="fill" size={20} /></a></p></div>
            <div><h3>Warehouse</h3><p>9–15 Wenlock Road, London N1 7SL</p><Hours week={WAREHOUSE} /><p><a className="btn" href={map("9-15 Wenlock Road, London N1 7SL")}><span>Way to the warehouse</span> <MapPin weight="fill" size={20} /></a></p></div>
            <div><h3>Call or write</h3><p className="big"><a href={TEL}>{PHONE}</a></p><p>Four lines, in showroom hours.</p><p><a href={`mailto:${MAIL}`}>{MAIL}</a></p></div>
          </div>
          <p className="small foot">Unofficial demo, made by Kitebright Studio. Tower Ceramics hasn&apos;t ordered or approved it. <a href="/about-this-demo/">About this demo</a></p>
        </section>
      </main>
    </>
  );
}
