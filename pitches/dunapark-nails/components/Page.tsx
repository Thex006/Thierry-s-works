"use client";

import { ArrowUpRight, Phone } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { MAIL, MAP, now, ring, TEL } from "@/lib/shop";
import Design from "./Design";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });
const SHELF: [string, number, string, string][] = [
  ["Körömdíszek", 936, "#e6257f", "strassz, gyöngy, fólia, matrica, szárított virág"],
  ["Zselék", 929, "#c8102e", "783 színes, a többi építő, fedő és fény"],
  ["Gél lakkok", 695, "#0b39d6", "One Step, 3 Step, tigrisszem, thermo, króm"],
  ["Kellékek, eszközök", 615, "#15131a", "ecset, reszelő, tip, sablon, csipesz"],
  ["Porcelán", 423, "#e3a58c", "építő, színes, csillámos porok"],
  ["Körömdíszítés", 338, "#ff8a1f", "akrilfesték, akvarell, körömlakk"],
  ["Kéz- és lábápolás", 141, "#0aa5b5", "krém, olaj, japán manikűr, spange"],
  ["Műszempilla", 111, "#7a3bd1", "LuxLash tálcák, ragasztók, kellékek"],
  ["Gépek, lámpák", 79, "#5b6478", "UV lámpa, csiszológép, porelszívó"],
];
const STEPS = [["Előkészítés", "Lejön a régi lakk és a felesleges bőr."], ["Mattítás", "A köröm felülete matt lesz, jöhet a forma."], ["Alap", "Tapadást segítő folyadék minden körömre."], ["Két réteg szín", "Mindkettő külön köt meg a lámpa alatt."], ["Fényzselé", "Öt perc lámpa, fertőtlenítés, egy csepp olaj."]];

function Sign() {
  const [s, set] = useState<ReturnType<typeof now>>();
  useEffect(() => { const f = () => set(now()); f(); const t = setInterval(f, 30000); return () => clearInterval(t); }, []);
  return <p className="sign" data-open={s?.open}><i aria-hidden />{s?.text ?? "Hétfőtől péntekig 9-től 15 óráig"}</p>;
}

function Points() {
  const [x, setX] = useState(18000), num = (n: number) => n.toLocaleString("hu-HU");
  return (
    <section id="pontok" className="part points">
      <div><h2>A sok színért pont jár</h2><p className="lead">Az üzletben és a webáruházban is gyűlnek a hűségpontok. A pontokért ingyen vihetsz kellékeket a szalonodba.</p></div>
      <div className="count">
        <label htmlFor="ft">Ha ennyit költesz: <b>{num(x)} Ft</b></label><input id="ft" type="range" min={3000} max={120000} step={1000} value={x} style={{ "--at": `${(x - 3000) / 1170}%` } as React.CSSProperties} onChange={(e) => setX(+e.target.value)} />
        <dl><div><dd>{num(Math.floor(x / 3000))}</dd><dt>Crystal Nails hűségpont<br />minden 3000 Ft után egy</dt></div><div><dd>{num(Math.ceil(x / 100) * 3)}</dd><dt>online hűségpont<br />minden 100 Ft után három</dt></div></dl>
      </div>
    </section>
  );
}

export default function Page() {
  const [ready, setReady] = useState(false), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">Dunapark Nails</a>
        <nav aria-label="Főmenü"><a href="#szett">Színek</a><a href="#polc">Termékek</a><a href="#lepesek">Gél lakk</a><a href="#pontok">Pontok</a><a href="#uzlet">Üzlet</a></nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href={ring} aria-label={`Hívás: ${TEL}`}><Phone weight="fill" size={20} /> <span>{TEL}</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} alt="Több száz színes műköröm virág alakban egy márvány asztalon, fölötte ecset kék zselével, mögötte lakkos üvegek" />}
            </div>
            <div className="words">
              <h1>783 szín. <em>Melyik a tiéd?</em></h1>
              <p className="lead">Műköröm alapanyagok a XIII. kerületben: Crystal Nails, BrillBird, EzFlow, ibd és LuxLash egy üzletben és online.</p>
              <p className="acts"><a className="btn" href="#szett">Összerakom a színeimet</a><a className="btn line" href="#uzlet">Hol az üzlet?</a></p>
              <p className="demo tag">Nem hivatalos bemutató weboldal</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="say" data-at="1"><h2>Egy csepp, és kész a szín</h2><p>Ez volt az utolsó csupasz köröm. Kapott egy réteg királykéket.</p></div>
                <div className="say" data-at="2"><h2>Lámpa alatt színt vált</h2><p>27 chameleon, 16 hőre és 5 fényre változó zselé van a kínálatban.</p></div>
                <div className="say" data-at="3"><h2>783 köröm, egy ecset</h2><p>Pont ennyi színes zselét tart a webáruház. Ennyiből lett a két szárny.</p></div>
                <div className="say" data-at="4"><h2>Vidd ki a napra</h2><p>Neon, pasztell, metál vagy gyöngyház. A nyári szett itt kezdődik.</p></div>
                <div className="say end" data-at="5"><h2>Gyere be érte</h2><p>Csanády utca 15., hétfőtől péntekig 9-től 15 óráig.</p><p className="acts"><a className="btn" href="#szett">Összerakom a színeimet</a><a className="btn line" href={ring}><Phone weight="fill" size={20} /> Hívás</a></p></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Egy csepptől a pillangóig">
            <figure><img src="/flat/csepp.webp" width={1200} height={900} loading="lazy" alt="Kék zselé folyik szét egy körmön, fölötte az ecset" /><figcaption><h2>Egy csepp, és kész a szín</h2><p>Az utolsó csupasz köröm is kapott egy réteg királykéket.</p></figcaption></figure>
            <figure><img src="/flat/pillango.webp" width={1200} height={900} loading="lazy" alt="Pillangó, a szárnya több száz festett köröm, a teste egy lakkecset" /><figcaption><h2>783 köröm, egy ecset</h2><p>Pont ennyi színes zselét tart a webáruház.</p></figcaption></figure>
            <figure className="wide"><img src="/flat/ret.webp" width={1600} height={900} loading="lazy" alt="A körmökből álló pillangó egy nyári rét fölött" /><figcaption><h2>Vidd ki a napra</h2><p>Neon, pasztell, metál vagy gyöngyház. A nyári szett itt kezdődik.</p></figcaption></figure>
          </section>
        )}

        <Design />

        <section id="polc" className="part shelf">
          <h2>Mi van a polcon?</h2>
          <ul>{SHELF.map(([n, k, c, t]) => <li key={n} style={{ "--c": c, "--w": k / 936 } as React.CSSProperties}><i aria-hidden /><b>{k}</b><h3>{n}</h3><p>{t}</p></li>)}</ul>
        </section>

        <section id="lepesek" className="part steps">
          <div className="top"><h2>Három-négy hétig tart, ha így csinálod</h2><p className="lead">A gél lakkozás öt lépése. Mindegyikhez megvan az anyag a boltban.</p></div>
          <ol>{STEPS.map(([a, b], i) => <li key={a} data-step={i}><i aria-hidden /><h3>{a}</h3><p>{b}</p></li>)}</ol>
        </section>

        <Points />

        <section id="uzlet" className="part visit">
          <div className="door">
            <h2>Csanády utca 15.</h2>
            <Sign />
            <p className="lead">1132 Budapest, XIII. kerület<br />Hétfőtől péntekig 9.00–15.00</p>
            <p>Nézd meg élőben a színeket, mielőtt választasz. Ha nem tudod, melyik anyag való hozzád, kérdezz bátran.</p>
            <p className="acts"><a className="btn" href={ring}><Phone weight="fill" size={20} /> {TEL}</a><a className="btn line" href={MAP}>Térkép <ArrowUpRight weight="bold" size={20} /></a></p>
            <p><a className="under" href={`mailto:${MAIL}`}>{MAIL}</a></p>
          </div>
          <p className="foot"><span className="small">Nem hivatalos bemutató, a Kitebright Studio készítette. A Dunapark Nails nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">A bemutatóról</a></span></p>
        </section>
      </main>
    </>
  );
}
