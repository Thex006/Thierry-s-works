"use client";

import { ArrowUpRight, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { call, MAKES, now, PRICES, SHOPS, TEL } from "@/lib/shop";
import Finder from "./Finder";
import Keys from "./Keys";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const TOP = 30000;

/** A bent exhaust pipe that runs from one part of the page to the next. */
function Run({ flip, id }: { flip?: boolean; id: string }) {
  const skin = [["s0", 40], ["s1", 35], ["s2", 24], ["s3", 9]] as const;
  return (
    <svg className={`run${flip ? " flip" : ""}`} aria-hidden>
      <svg x="0" width="50%" height="100%"><defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="96%" y1="0" y2="0"><stop offset="0" stopColor="#5fa6c4" stopOpacity=".5" /><stop offset=".18" stopColor="#2546a8" stopOpacity=".9" /><stop offset=".38" stopColor="#6b2a78" stopOpacity=".85" /><stop offset=".58" stopColor="#b5532a" stopOpacity=".8" /><stop offset=".8" stopColor="#d9a13b" stopOpacity=".6" /><stop offset="1" stopColor="#d9a13b" stopOpacity="0" /></linearGradient></defs>{skin.map(([c, w]) => <rect key={c} className={c} x="9%" y="80" width="200%" height="600" rx="56" strokeWidth={w} />)}<rect x="9%" y="80" width="200%" height="600" rx="56" strokeWidth="35" stroke={`url(#${id})`} className="hot" /></svg>
      <svg x="50%" width="50%" height="100%">{skin.map(([c, w]) => <rect key={c} className={c} x="-200%" y="-520" width="291%" height="600" rx="56" strokeWidth={w} />)}</svg>
    </svg>
  );
}

function Shops() {
  const [t, set] = useState<ReturnType<typeof now>[]>([]);
  useEffect(() => { const f = () => set(SHOPS.map(now)); f(); const i = setInterval(f, 30000); return () => clearInterval(i); }, []);
  return <>{SHOPS.map((s, i) => (
    <article key={s.name}>
      <p className="sign" data-open={t[i]?.open}><i aria-hidden />{t[i]?.text ?? "Nyitvatartás"}</p>
      <h3>{s.name}</h3><p className="lead">{s.where}<br />{s.street}</p>
      <dl>{s.hours.map(([d, h]) => <div key={d}><dt>{d}</dt><dd>{h}</dd></div>)}</dl>
      <p className="acts"><a className="btn" href={call(s.tel)}><Phone weight="fill" size={20} /> {s.tel.replace("+36 1 ", "1/").replace(/(\d{3}) (\d{4})$/, "$1-$2")}</a><a className="btn line" href={s.map}>Térkép <ArrowUpRight weight="bold" size={20} /></a></p>
      <p><a className="under" href={`mailto:${s.mail}`}>{s.mail}</a></p>
    </article>
  ))}</>;
}

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Ko-Csi</a>
        <nav aria-label="Főmenü"><a href="#baj">Hibakereső</a><a href="#arak">Árak</a><a href="#autok">Autók</a><a href="#boltok">Boltok</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={call(TEL)} aria-label="Hívás: 1/278-0198"><Phone weight="fill" size={20} /> <span>1/278-0198</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="Üzemanyagpumpa lóg a borostyánszínű benzinben, fölötte fény szűrődik be a tankba" />}
            </div>
            <div className="words">
              <h1>Nem indul?</h1>
              <p className="lead">Lehet, hogy csak az AC-pumpa. Szinte minden autóhoz van raktáron, új is, felújított is.</p>
              <p className="acts"><a className="btn" href="#baj">Megkeresem a hibát</a><a className="btn line" href="#boltok">Két bolt Budapesten</a></p>
              <p className="demo">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="say" data-at="1"><h2>Megállt? Kitisztítjuk.</h2><p>A ritka pumpát is felújítjuk, rövid határidővel és garanciával.</p></div>
                <div className="say" data-at="2"><h2>Tűzön át</h2><p>Katalizátor fémből vagy kerámiából, benzines és dízel autókhoz.</p></div>
                <div className="say" data-at="3"><h2>Itt csendesül el</h2><p>A hangtompító belső csövén át szökik el a robbanás zaja. Ha a dob kilyukad, hallani fogja.</p></div>
                <div className="say" data-at="4"><h2>Kipufogó szinte minden típushoz</h2><p>A milánói CISAM gyár magyarországi importőre vagyunk.</p></div>
                <div className="say end" data-at="5"><h2>Szólaltassa meg</h2><p>Kipufogó-orgona, nyolc hangra.</p><Keys /></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="A tanktól a kipufogóig">
            <figure><img src="/flat/pumpa.webp" width={1200} height={900} loading="lazy" alt="Szétszedett üzemanyagpumpa: szűrő, lapátkerék, réz tekercs, mágnesek, ház" /><figcaption><h2>Megállt? Kitisztítjuk.</h2><p>A ritka pumpát is felújítjuk, rövid határidővel és garanciával.</p></figcaption></figure>
            <figure><img src="/flat/kat.webp" width={1200} height={900} loading="lazy" alt="Izzó katalizátor, több száz négyzet alakú csatornával" /><figcaption><h2>Tűzön át</h2><p>Katalizátor fémből vagy kerámiából, benzines és dízel autókhoz.</p></figcaption></figure>
            <figure className="wide"><img src="/flat/orgona.webp" width={1600} height={900} loading="lazy" alt="Orgona krómozott kipufogócsövekből egy régi díszteremben" /><figcaption><h2>Szólaltassa meg</h2><p>Kipufogó szinte minden típushoz van. Ezekből orgona lett.</p><Keys /></figcaption></figure>
          </section>
        )}

        <Finder />
        <Run id="r1" />

        <section id="arak" className="part prices">
          <div className="top"><h2>Mennyibe kerül?</h2><p className="lead">Hivatkozzon a honlapra: az akkumulátor 10, a legtöbb más alkatrész 15 százalékkal olcsóbb.</p></div>
          <ul style={{ "--n": TOP } as React.CSSProperties}>{PRICES.map(([n, a, b, t]) => <li key={n}><h3>{n}</h3><b>{t}</b><i aria-hidden className={b ? "" : "from"} style={{ "--a": a / TOP, "--b": (b ?? a + 900) / TOP } as React.CSSProperties} /></li>)}</ul>
          <p className="small">Az árak a cég mostani honlapján szerepelnek. Rendelés előtt kérdezzen rá.</p>
        </section>
        <Run flip id="r2" />

        <section id="autok" className="part cars">
          <h2>A Trabanttól a Ferrariig</h2>
          <p className="makes">{MAKES.map((m) => <span key={m}>{m}</span>)}</p>
          <ol><li><b>1988</b><p>Az első bolt, főleg keleti autókhoz.</p></li><li><b>1996</b><p>Jönnek a nyugati és a távol-keleti típusok.</p></li><li><b>Ma</b><p>Pumpák E85-höz, versenyre és munkagépbe is. A csomagot kiszállítjuk vagy postázzuk.</p></li></ol>
        </section>

        <section id="boltok" className="part shops">
          <h2>Két bolt Budapesten</h2>
          <div className="two"><Shops /></div>
          <p className="foot"><span className="small">Nem hivatalos bemutató, a Kitebright Studio készítette. A Ko-Csi Kft. nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">A bemutatóról</a></span></p>
        </section>
      </main>
    </>
  );
}
