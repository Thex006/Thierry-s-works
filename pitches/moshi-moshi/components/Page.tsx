"use client";

import { Plus } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { counts, money, plates, sections, shop, total } from "@/lib/content";
import { ModeSwitch, useMode } from "@/lib/mode";
import { stage, step } from "@/lib/stage";
import { useTray, wish } from "@/lib/tray";
import { SmoothScroll } from "./Motion";
import Seat from "./Seat";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

function Header() {
  const tray = useTray();
  return (
    <header className="bar">
      <a href="#belt" className="logo">Moshi Moshi</a>
      <nav aria-label="Main">{sections.map((s) => <a key={s.id} href={`#${s.id}`} className="body-3">{s.label}</a>)}</nav>
      <div className="bar-end">
        <ModeSwitch />
        <a href="#seat" className="btn button-md">{tray.length ? <>Book, {money(total(tray))}</> : "Book a seat"}</a>
      </div>
    </header>
  );
}

function Prices() {
  const tray = useTray(), have = counts(tray);
  return (
    <ul className="prices">
      {plates.map((p, i) => {
        const n = have.find((h) => h.key === p.key)?.n ?? 0;
        return (
          <li key={p.key}>
            <img src={`/pics/${p.key}.webp`} alt={`${p.what} on a ${p.name.toLowerCase()} plate`} width={960} height={592} loading="lazy" />
            <h3 className="heading-4">{p.name}</h3>
            <p className="body-3">{p.what}</p>
            <p className="price-row"><strong className="heading-4">{money(p.price)}</strong>
              <button type="button" className="add button-md" onClick={() => wish(i)}><Plus weight="bold" />{n ? `${n} added` : "Add"}<span className="sr-only"> {p.name}</span></button></p>
          </li>
        );
      })}
    </ul>
  );
}

export default function Page() {
  const hero = useRef<HTMLElement>(null), [ready, setReady] = useState(false), [seen, setSeen] = useState(true), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  useEffect(() => {
    const el = hero.current!, drift = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    const move = (e: PointerEvent) => { stage.mx = (e.clientX / innerWidth) * 2 - 1; stage.my = 1 - (e.clientY / innerHeight) * 2; };
    let inside = true, last = performance.now();
    const shown = () => setSeen(inside && !document.hidden);
    // The belt only runs while someone can see it.
    const watch = new IntersectionObserver(([e]) => { inside = e.isIntersecting; shown(); }); watch.observe(el);
    addEventListener("pointermove", move, { passive: true }); document.addEventListener("visibilitychange", shown);
    let raf = requestAnimationFrame(function tick(t) { if (inside) step((t - last) / 1000, drift); last = t; raf = requestAnimationFrame(tick); });
    return () => { cancelAnimationFrame(raf); watch.disconnect(); removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", shown); };
  }, []);
  return (
    <>
      <SmoothScroll />
      <Header />
      <main id="main" tabIndex={-1}>
        <section id="belt" ref={hero} className="hero" aria-label="Welcome">
          {mode === "3d" && <div className={`scene ${ready ? "is-on" : ""}`} aria-hidden><Scene active={seen} onReady={onReady} onSlow={fallback} /></div>}
          {mode === "2d" && <Flat active={seen} />}
          <div className="hero-words">
            <h1 className="display">Dinner is coming round.</h1>
            <p className="title-2">London&apos;s first conveyor belt sushi, above platform 1 at Liverpool Street since 1994.</p>
            <p className="flex flex-wrap gap-3"><a href="#seat" className="btn button-lg">Book a seat</a><a href="#plates" className="btn line button-lg">See the plates</a></p>
          </div>
          <p className="notice caption-4">Unofficial demo by Kitebright Studio</p>
        </section>

        <section id="plates" className="band wood">
          <h2 className="heading-1">Every colour is a price</h2>
          <p className="title-2 lead">Add the plates you fancy. They come off the belt and go in your booking email.</p>
          <Prices />
        </section>

        <section id="fish" className="band sea">
          <div>
            <h2 className="heading-1">Yesterday it was in Cornwall</h2>
            <p className="title-2 lead">Small Cornish boats, using lines and static nets. The fish reaches Moshi Moshi the day after it lands.</p>
            <p className="title-2 lead">In 1998 they took bluefin tuna off the menu. It never came back.</p>
          </div>
          <img src="/pics/boats.webp" alt="Small blue and red fishing boats at Port Isaac, Cornwall" width={1280} height={853} loading="lazy" />
        </section>

        <section id="seat" className="band">
          <h2 className="heading-1 mb-6">Save a seat</h2>
          <Seat />
        </section>

        <section id="find" className="band find">
          <div>
            <h2 className="heading-1">Above platform&nbsp;1, behind M&amp;S</h2>
            <address className="title-2 lead not-italic"><a className="plain" href={shop.map}>{shop.address}</a><br /><a className="plain" href={shop.phone[1]}>{shop.phone[0]}</a><br /><a className="plain" href={`mailto:${shop.book}`}>{shop.book}</a></address>
          </div>
          <dl className="hours title-2"><div><dt>Monday</dt><dd>11.30am to 3pm</dd></div><div><dt>Tuesday to Friday</dt><dd>11.30am to 10pm</dd></div><div><dt>Saturday and Sunday</dt><dd>Private hire</dd></div></dl>
        </section>
      </main>
      <footer className="foot body-6">Unofficial demo by Kitebright Studio, a Punctum company. Moshi Moshi did not commission it. The photos are free stock photos. <a className="plain" href="/about-this-demo/">About this demo and your data</a></footer>
    </>
  );
}
