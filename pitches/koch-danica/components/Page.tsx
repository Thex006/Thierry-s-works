"use client";

import { MapPin, PaperPlaneTilt, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { CARD } from "@/lib/menu";
import { ModeSwitch, useMode } from "@/lib/mode";
import { who } from "@/lib/name";
import Order from "./Order";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const TEL = "tel:+3612421731", NUM = "06 1 242 1731", MAIL = "kapcsolat@cukraszda.net", MAP = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Koch-Danica Cukrászda, 1035 Budapest, Vörösvári út 41");
const STREET = [["Krémes", "620 Ft"], ["Meggyes pite", "620 Ft"], ["Almás pite", "550 Ft"], ["Rákóczi túrós", "850 Ft"], ["Francia krémes", "750 Ft"]];
const SHAPES = ["sárkány", "óra", "pókháló", "zsíros kenyér", "kívánság", "munkás fiú"];

export default function Page() {
  const [ready, setReady] = useState(false), [name, setName] = useState(""), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Koch-Danica</a>
        <nav aria-label="Főmenü"><a href="#torta">Torta</a><a href="#kinalat">Kínálat</a><a href="#forma">Formatorta</a><a href="#kapcsolat">Kapcsolat</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={TEL} aria-label={`Hívás: ${NUM}`}><Phone weight="fill" size={20} /> <span>{NUM}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="Esti utca süteményekből: krémes, zserbó és pite házak világító ablakokkal, gyertyákkal, porcukorral" />}
            </div>
            <div className="words">
              <h1>Óbuda, süteményből</h1>
              <p className="lead">Krémes, zserbó, torta és fagylalt a Vörösvári úton. Családi cukrászda a harmadik kerületben.</p>
              <p className="acts"><a className="btn" href="#torta">Mennyi torta kell?</a><a className="btn line" href="#kinalat">Kínálat és árak</a></p>
              <p className="demo">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <p className="hint">Görgessen, sétálunk egyet</p>
                <div className="say" data-at="1"><h2>Minden ház egy sütemény</h2><dl className="tags">{STREET.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div>
                <div className="say" data-at="2"><h2>A téren: Millennium torta</h2><p>Diós, tojáshabos lapok, köztük főzött kávékrém. A receptje a Monarchiából való.</p><p><b>16 szelet, 15 840 Ft</b></p></div>
                <div className="say" data-at="3"><h2>És az egész elfér a pulton</h2><p>Keddtől vasárnapig reggel kilenctől.</p></div>
                <div className="say end" data-at="4"><h2>Elviszi a sarki házat?</h2><label className="field"><span>Kinek a neve kerüljön az ajtó fölé?</span><input value={name} maxLength={14} placeholder="Anna" autoComplete="given-name" onChange={(e) => { setName(e.target.value); who.set(e.target.value); }} /></label><p className="acts"><a className="btn" href="#torta">Inkább tortát rendelek</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Séta a süteményvárosban">
            <figure><img src="/flat/street.webp" width={1200} height={900} loading="lazy" alt="Pite és zserbó házak az utcán, közelről" /><figcaption><h2>Minden ház egy sütemény</h2><p>Krémes, meggyes pite, Rákóczi túrós.</p></figcaption></figure>
            <figure><img src="/flat/torte.webp" width={1200} height={900} loading="lazy" alt="A Millennium torta rétegei egymás fölött lebegnek" /><figcaption><h2>A téren: Millennium torta</h2><p>Diós, tojáshabos lapok, köztük főzött kávékrém.</p></figcaption></figure>
            <figure className="wide"><img src="/flat/stand.webp" width={1600} height={900} loading="lazy" alt="Az egész város egy tortatálon áll a kávézó pultján" /><figcaption><h2>És az egész elfér a pulton</h2><p>Keddtől vasárnapig reggel kilenctől.</p></figcaption></figure>
          </section>
        )}

        <Order mail={MAIL} />

        <section id="kinalat" className="part kinalat">
          <h2>Kínálat és árak</h2>
          <div className="cards">{CARD.map(([a, b, l]) => <section key={a}><h3>{a}</h3><p className="unit">{b}</p><dl>{l.map(([x, y]) => <div key={x}><dt>{x}</dt><dd>{y}</dd></div>)}</dl></section>)}</div>
          <p className="lead">Fonott beigli egész évben kapható, mákkal és dióval. Lisztérzékenyeknek rendelésre készül Millennium torta citrom-, párizsi vagy vaníliakrémmel. A részleteket kérdezze meg telefonon.</p>
        </section>

        <section id="forma" className="part forma">
          <h2>Kérhet formatortát is:</h2>
          <ul>{SHAPES.map((s) => <li key={s}>{s}</li>)}</ul>
          <p className="lead">Mondja el, mit szeretne, és kérdezze meg az árát. <a href={TEL}>{NUM}</a></p>
        </section>

        <section id="kapcsolat" className="part kapcsolat">
          <h2>Vörösvári út 41.</h2>
          <div className="two">
            <address className="lead">1035 Budapest, Óbuda<br />Mobil: <a href="tel:+36309428175">06 30 942 8175</a><br />{MAIL}</address>
            <div className="reach"><dl className="hours"><div><dt>Nyáron, kedd–vasárnap</dt><dd>9–19</dd></div><div><dt>Télen, kedd–vasárnap</dt><dd>9–18</dd></div><div><dt>Hétfő</dt><dd>zárva</dd></div></dl>
              <p className="acts"><a className="btn" href={TEL}><Phone weight="fill" size={20} /> {NUM}</a><a className="btn line" href={`mailto:${MAIL}`}><PaperPlaneTilt weight="fill" size={20} /> Levél</a><a className="btn line" href={MAP}><MapPin weight="fill" size={20} /> Útvonal</a></p></div>
          </div>
          <p className="foot"><span className="small">Nem hivatalos bemutató, a Kitebright Studio készítette. A Koch-Danica Cukrászda nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">A bemutatóról</a></span></p>
        </section>
      </main>
    </>
  );
}
