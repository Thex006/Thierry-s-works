"use client";

import { ArrowRight, Check, EnvelopeSimple, MapPin, Phone, X } from "@phosphor-icons/react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { ModeSwitch, useMode } from "@/lib/mode";
import { play, STRINGS } from "@/lib/sound";

const Scene = dynamic(() => import("./Scene"), { ssr: false });
const Flat = dynamic(() => import("./Flat"), { ssr: false });

const mail = "robertoviolins@gmail.com", map = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const letter = (subject: string, body: string) => `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const links = [["#javitas", "Javítás"], ["#hang", "Hangolás"], ["#hangszerek", "Hangszerek"], ["#muhely", "Műhely"], ["#kapcsolat", "Kapcsolat"]] as const;

/** Where it can hurt: [name, what the owner notices, what the workshop does, x and y on the picture in percent]. */
const PARTS = [
  ["Kulcsok", "Csúszik vagy szorul, nem tartja a hangolást", 39.5, 16.5],
  ["Fogólap", "Kopott, zörög rajta a húr", 39.5, 45],
  ["Repedés", "Megrepedt vagy szétnyílt a test", 18, 50],
  ["Lélek", "Megváltozott vagy elhalkult a hang", 55, 66],
  ["Láb", "Meggörbült, eldőlt vagy túl magas", 39.5, 68.5],
  ["Húrok", "Régiek, vagy elszakadt egy", 39.5, 77],
  ["Vonó", "Kopott a szőr, nem fogja a húrt", 91.5, 42],
] as const;

const GOODS = [
  ["Hegedűk", "Mester- és manufaktúra hegedűk, újak és használtak"],
  ["Brácsák", "Mester- és manufaktúra hangszerek"],
  ["Egyedi hangszerek", "Megrendelésre is, például koboz vagy citera"],
  ["Vonók", "Újak és használtak, szőrözéssel"],
  ["Kiegészítők", "Hangolók, húrok, tokok"],
] as const;

/** Hungarian public holidays, with the ones that move with Easter. */
function holiday(y: number, m: number, d: number) {
  if (["1-1", "3-15", "5-1", "8-20", "10-23", "11-1", "12-24", "12-25", "12-26"].includes(`${m}-${d}`)) return true;
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, k = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  const off = (Date.UTC(y, m - 1, d) - Date.UTC(y, Math.floor(k / 31) - 1, (k % 31) + 1)) / 864e5;
  return off === -2 || off === 1 || off === 50;
}
/** Open or closed, by the clock in Budapest: weekdays 9 to 17. */
function openAt(now: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Budapest", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, Number(x.value)])), h = p.hour + p.minute / 60;
  const works = (i: number) => { const t = new Date(Date.UTC(p.year, p.month - 1, p.day + i)); return t.getUTCDay() % 6 !== 0 && !holiday(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); };
  if (works(0) && h >= 9 && h < 17) return "Most nyitva, 17:00-ig";
  let i = h < 9 ? 0 : 1; while (!works(i)) i++;
  const day = i === 0 ? "ma" : i === 1 ? "holnap" : ["vasárnap", "hétfőn", "kedden", "szerdán", "csütörtökön", "pénteken", "szombaton"][new Date(Date.UTC(p.year, p.month - 1, p.day + i)).getUTCDay()];
  return `Most zárva, ${day} 9:00-kor nyit`;
}

function Repair() {
  const [on, setOn] = useState<string[]>([]), [note, setNote] = useState(""), flip = (n: string) => setOn((l) => (l.includes(n) ? l.filter((x) => x !== n) : [...l, n]));
  const chosen = PARTS.filter(([n]) => on.includes(n)), text = `Tisztelt B&K Violins!\n\nA hangszeremet szeretném megjavíttatni.\n\n${chosen.map(([n, s]) => `- ${n}: ${s.toLowerCase()}`).join("\n")}${note ? `\n\n${note}` : ""}\n\nMikor vihetem be?\n\nNév:\nTelefon:`;
  return (
    <div className="clinic">
      <figure className="patient">
        <img src="/flat/violin.webp" width={616} height={1650} loading="lazy" alt="Hegedű és vonó szemből" />
        {PARTS.map(([n, , x, y]) => <button key={n} type="button" className="spot" style={{ left: `${x}%`, top: `${y}%` }} aria-pressed={on.includes(n)} aria-label={n} title={n} onClick={() => flip(n)}><i /></button>)}
      </figure>
      <form className="sheet" onSubmit={(e) => { e.preventDefault(); location.href = letter("Hangszerjavítás", text); }}>
        <div className="head"><h2>Hol fáj a hegedűnek?</h2><p>Kisebb beállítást, alkatrészcserét, vonószőrözést és teljes restaurálást is vállalunk. Más vonós hangszert is behozhat.</p></div>
        <ul>{PARTS.map(([n, s]) => <li key={n}><button type="button" aria-pressed={on.includes(n)} onClick={() => flip(n)}><b>{n}</b><span>{s}</span><i>{on.includes(n) ? <Check weight="bold" size={18} /> : null}</i></button></li>)}</ul>
        <label>Mit tudnunk kell még róla?<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Például: háromnegyedes gyerekhegedű, tegnap esett le" /></label>
        <p className="acts"><button type="submit" className="btn" disabled={!chosen.length}>Levél a műhelynek <EnvelopeSimple weight="bold" size={20} /></button>{chosen.length > 0 && <button type="button" className="btn ghost" onClick={() => setOn([])}>Törlés <X weight="bold" size={18} /></button>}</p>
        <p className="small" role="status">{chosen.length ? "A saját levelezője nyílik meg, kész levéllel." : "Jelölje be a képen vagy a listán, mi a baj."}</p>
      </form>
    </div>
  );
}

function Tune() {
  const [bowed, setBowed] = useState(false), [now, setNow] = useState(""), cv = useRef<HTMLCanvasElement>(null), hit = useRef([0, 0, 0, 0]), bow = useRef(false), run = useRef(0);
  const draw = useCallback(() => {
    const c = cv.current; if (!c) return;
    const x = c.getContext("2d")!, d = Math.min(devicePixelRatio, 2), w = c.clientWidth, h = c.clientHeight, t = performance.now() / 1000; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); let busy = false;
    for (let i = 0; i < 4; i++) {
      const y = (h * (i + 0.5)) / 4, age = t - hit.current[i], long = bow.current ? 3.4 : 2.6, a = !hit.current[i] || age > long || matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : bow.current ? Math.min(1, age * 5, (long - age) * 2) * 9 : 17 * Math.exp(-age * 2.3), thick = [4.6, 3.8, 3.1, 1.7][i]; if (a > 0.1) busy = true;
      x.fillStyle = "rgba(0,0,0,.5)"; x.fillRect(0, y + 9, w, thick + 1);
      const metal = x.createLinearGradient(0, y - thick / 2, 0, y + thick / 2); metal.addColorStop(0, "#fff8ea"); metal.addColorStop(0.45, "#cfc6b8"); metal.addColorStop(1, "#5d534a");
      if (a > 0.4) { x.beginPath(); for (let s = 0; s <= 60; s++) x.lineTo((w * s) / 60, y - a * Math.sin((Math.PI * s) / 60)); for (let s = 60; s >= 0; s--) x.lineTo((w * s) / 60, y + a * Math.sin((Math.PI * s) / 60)); x.fillStyle = "rgba(255,240,214,.2)"; x.fill(); }
      x.beginPath(); for (let s = 0; s <= 60; s++) x.lineTo((w * s) / 60, y + a * Math.sin((Math.PI * s) / 60) * Math.sin(t * (58 + i * 13))); x.lineWidth = thick; x.strokeStyle = a > 0.4 ? "#efe6d6" : metal; x.stroke();
    }
    run.current = busy ? requestAnimationFrame(draw) : 0;
  }, []);
  useEffect(() => { draw(); const o = new ResizeObserver(draw); if (cv.current) o.observe(cv.current); return () => { o.disconnect(); cancelAnimationFrame(run.current); }; }, [draw]);
  const ring = (i: number) => { play(STRINGS[i][1], bowed); bow.current = bowed; hit.current = hit.current.map((v, k) => (k === i ? performance.now() / 1000 : 0)); setNow(`${STRINGS[i][0]}, ${STRINGS[i][1].toLocaleString("hu-HU")} Hz`); if (!run.current) draw(); };
  return (
    <>
      <div className="board">
        <canvas ref={cv} aria-hidden="true" />
        {STRINGS.map(([n, hz], i) => <button key={n} type="button" onClick={() => ring(i)} aria-label={`${n} húr, ${hz.toLocaleString("hu-HU")} hertz`}><b>{n}</b></button>)}
      </div>
      <div className="under"><fieldset className="chips"><legend className="sr-only">Hogyan szóljon</legend>{["Pengetve", "Vonóval"].map((n, i) => <label key={n} className="chip"><input type="radio" name="how" className="sr-only" checked={bowed === !!i} onChange={() => setBowed(!!i)} />{n}</label>)}</fieldset><p role="status">{now || "Kapcsolja be a hangot."}</p></div>
    </>
  );
}

export default function Page() {
  const [ready, setReady] = useState(false), [open, setOpen] = useState(""), { mode, fallback } = useMode(), onReady = useCallback(() => setReady(true), []);
  useEffect(() => { const tick = () => setOpen(openAt(new Date())); tick(); const t = setInterval(tick, 30000); return () => clearInterval(t); }, []);
  return (
    <>
      <header className="bar">
        <a className="logo" href="#main">B&amp;K <em>Violins</em></a>
        <nav aria-label="Főmenü">{links.map(([to, name]) => <a key={to} href={to}>{name}</a>)}</nav>
        <div className="bar-end"><ModeSwitch /><a className="btn" href="tel:+3613143526" aria-label="Hívás: 06 1 314 3526"><Phone weight="bold" size={20} /> <span>06 1 314 3526</span></a></div>
      </header>
      <main id="main">
        <div className="track">
          <section className="hero">
            <div className="room" data-ready={ready || undefined} aria-hidden={mode === "3d" || undefined}>
              {mode === "3d" && <Scene onReady={onReady} onSlow={fallback} />}
              {mode === "2d" && <Flat onReady={onReady} />}
            </div>
            <div className="words">
              <h1><span>Kézzel készült</span> <em>hegedűk</em></h1>
              <p className="lead">Vonós hangszereket készítünk, javítunk, adunk és veszünk. Budapesten, a Luther utcában, 1993 óta.</p>
              <p className="acts"><a className="btn" href="#javitas">Javítást kérek <ArrowRight weight="bold" size={20} /></a><a className="btn ghost" href="#hangszerek">Hangszert keresek</a></p>
              {mode === "3d" && <p className="hint">Görgessen, és bemegyünk a hegedűbe.</p>}
              <p className="demo">Nem hivatalos bemutató oldal</p>
            </div>
            {mode === "3d" && (
              <>
                <div className="sign" data-at="1"><h2>Egy vonás, és megszólal</h2><p>A húr magában alig hallatszik. A hangot a fa adja, ezért odabent kezdődik a munka.</p></div>
                <div className="sign" data-at="2"><h2>Belül egy koncertterem</h2><p>A fény a két f-nyíláson esik be. Ezt rendszerint csak a készítője látja.</p></div>
                <div className="sign" data-at="3"><h2>Ez a pálca a <em>lélek</em></h2><p>Így hívják. Nincs beragasztva, a tető és a hát közé szorul. Ha elmozdul, megváltozik a hang.</p></div>
                <div className="sign" data-at="4"><h2>Két hónap munka</h2><p>A tető mindig lucfenyő. A hát, az oldala és a csiga habos jávor, a fogólap ében.</p></div>
                <div className="sign" data-at="5"><h2>Végül a lakk</h2><p>Masztixból, a mester maga keveri. Ettől lesz ilyen mély a színe.</p></div>
                <div className="sign" data-at="6"><h2>És mehet a <em>színpadra</em></h2><p>A Fesztiválzenekarból, a Rádióból és az Operából is jönnek hozzánk hangszerért.</p><a className="btn" href="#hangszerek">Hangszert keresek <ArrowRight weight="bold" size={20} /></a></div>
              </>
            )}
          </section>
        </div>

        {mode === "2d" && (
          <section className="tale" aria-label="Egy hegedű belülről">
            <figure className="full"><img src="/flat/hall.webp" width={1600} height={800} loading="lazy" alt="A hegedű belseje, mint egy koncertterem: a fény az f-nyílásokon esik be a parányi székekre" /><figcaption><h2>Belül egy koncertterem</h2><p>A fény a két f-nyíláson esik be. Ezt rendszerint csak a készítője látja.</p></figcaption></figure>
            <figure><img src="/flat/open.webp" width={1100} height={800} loading="lazy" alt="A lakkozatlan hegedű részei egymás fölött" /><figcaption><h2>Két hónap munka</h2><p>A tető mindig lucfenyő. A hát, az oldala és a csiga habos jávor, a fogólap ében.</p></figcaption></figure>
            <figure><img src="/flat/stage.webp" width={1100} height={800} loading="lazy" alt="A kész hegedű a színház vörös függönye előtt" /><figcaption><h2>És mehet a <em>színpadra</em></h2><p>A Fesztiválzenekarból, a Rádióból és az Operából is jönnek hozzánk hangszerért.</p></figcaption></figure>
          </section>
        )}

        <section id="javitas" className="part">
          <Repair />
        </section>

        <section id="hang" className="part ebony">
          <div className="head"><h2>Hangoljon <em>velünk</em></h2><p>Nyomjon meg egy húrt, és hangolja hozzá a sajátját.</p></div>
          <Tune />
        </section>

        <section id="hangszerek" className="part pale">
          <div className="goods">
            <div className="head"><h2>Hangszerek</h2><p>Eladunk, és veszünk is. Tanácsot, szakvéleményt és eredetigazolást is adunk.</p></div>
            <ul>{GOODS.map(([n, s]) => <li key={n}><a href={letter(n, `Tisztelt B&K Violins!\n\nEz érdekelne: ${n.toLowerCase()}.\n\nKinek lesz, és milyen méret kell:\nKörülbelül mennyit szánok rá:\n\nNév:\nTelefon:`)}><b>{n}</b><span>{s}</span><ArrowRight weight="bold" size={22} /></a></li>)}</ul>
            <p className="acts"><a className="btn" href={letter("Eladó hangszer", "Tisztelt B&K Violins!\n\nEladnám a hangszeremet.\n\nMilyen hangszer, és mit tudok róla:\nMit ír a cédula a belsejében:\n\nPár képet mellékelek.\n\nNév:\nTelefon:")}>Eladnám a hangszeremet</a></p>
          </div>
          <figure><img src="/flat/maple.webp" width={900} height={1300} loading="lazy" alt="Habos jávor hegedűhát közelről" /></figure>
        </section>

        <section id="muhely" className="part velvet">
          <h2>„Mesterhegedűk a Luther utcából”</h2>
          <div className="shop">
            <p className="lead">Baki Róbert műhelyében három fiatal is dolgozik. A műhely 1993-ban indult, a B&amp;K Violins nevet 2007 óta viseli.</p>
            <dl>
              <div><dt>Minta</dt><dd>A mostani hangszerek Nemessányi modelljére épülnek.</dd></div>
              <div><dt>Fa</dt><dd>Lucfenyő tető, habos jávor hát, ébenfa fogólap.</dd></div>
              <div><dt>Lakk</dt><dd>Masztixból, a műhelyben keverve.</dd></div>
              <div><dt>Idő</dt><dd>Egy hegedű nagyjából két hónapig készül.</dd></div>
            </dl>
          </div>
          <p className="small">A cím és a részletek a <a href="https://jozsefvarosujsag.hu/mesterhegeduk-a-luther-utcabol/">Józsefváros újság 2026. márciusi cikkéből</a> valók.</p>
        </section>

        <section id="kapcsolat" className="part visit">
          <div className="head"><h2>Hozza be, <em>megnézzük</em></h2><p className="open" role="status">{open}</p></div>
          <address>
            <div><h3>Budapest</h3><p>1087 Luther utca 1/c</p><p>Hétfőtől péntekig <b>9:00–17:00</b></p><p className="tel"><a href="tel:+3613143526">06 1 314 3526</a><a href="tel:+36208233323">06 20 823 3323</a></p><p><a href={`mailto:${mail}`}>{mail}</a></p><p><a className="btn" href={map("1087 Budapest, Luther utca 1/c")}>Útvonal <MapPin weight="bold" size={20} /></a></p></div>
            <div><h3>Győr</h3><p>Kisfaludy utca 32.</p><p>Érdemes előbb telefonálni.</p><p className="tel"><a href="tel:+36208233320">06 20 823 3320</a></p><p><a href="mailto:violins@chello.hu">violins@chello.hu</a></p><p><a className="btn ghost" href={map("Győr, Kisfaludy utca 32")}>Útvonal <MapPin weight="bold" size={20} /></a></p></div>
          </address>
          <p className="small foot">A Kitebright Studio nem hivatalos bemutató oldala. A B&amp;K Violins Bt. nem rendelte meg és nem hagyta jóvá. <a href="/about-this-demo/">Erről a bemutatóról</a></p>
        </section>
      </main>
    </>
  );
}
