"use client";

import { DownloadSimple, UploadSimple } from "@phosphor-icons/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { arts, finishes, mounts, shop, walls } from "@/lib/content";
import { outside, paint, type Kit, type Look } from "@/lib/draw";

type Pic = { id: string; name: string; src: string; ratio: number };
const load = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const cm = (n: number) => (Math.round(n * 2) / 2).toString(), inch = (n: number) => Math.round(n / 2.54);

/** Frame one of the paintings, or a photo of your own, in any moulding, mount and wall colour. */
export default function Framer() {
  const canvas = useRef<HTMLCanvasElement>(null), tex = useRef<Kit["tex"] | null>(null), cache = useRef(new Map<string, HTMLImageElement>());
  const [pic, setPic] = useState<Pic>(arts[0]), [own, setOwn] = useState<Pic | null>(null), [size, setSize] = useState(arts[0].w), [fin, setFin] = useState("oak"), [mnt, setMnt] = useState("white"), [mw, setMw] = useState(6), [wl, setWl] = useState("plaster"), [bad, setBad] = useState(false);
  const f = finishes.find((x) => x.id === fin)!, mount = mounts.find((x) => x.id === mnt)!, w = pic.ratio >= 1 ? size : size * pic.ratio, h = pic.ratio >= 1 ? size / pic.ratio : size;
  const look: Look = useMemo(() => ({ finish: f, mount: mount.color, mountCm: mw, wall: walls.find((x) => x.id === wl)!.color, w, h }), [f, mount, mw, wl, w, h]);
  const out = outside(look);

  useEffect(() => {
    let live = true;
    const el = canvas.current!;
    const draw = async () => {
      tex.current ??= Object.fromEntries(await Promise.all([["wall", "wall"], ["grain", "grain"], ["oak", "oak"], ["walnut", "walnut"], ["mahogany", "mahogany"], ["gold", "gold"]].map(async ([k, n]) => [k, await load(`/tex/${n}.webp`)])));
      const art = cache.current.get(pic.src) ?? (await load(pic.src)); cache.current.set(pic.src, art);
      if (!live) return;
      const r = el.getBoundingClientRect(), d = Math.min(2, devicePixelRatio), W = Math.round(r.width * d), H = Math.round(r.height * d);
      if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
      paint(el.getContext("2d")!, W, H, look, { art, tex: tex.current! });
    };
    let near = false;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !near) { near = true; void draw(); } }, { rootMargin: "600px" }), ro = new ResizeObserver(() => { if (near) void draw(); });
    io.observe(el); ro.observe(el);
    return () => { live = false; io.disconnect(); ro.disconnect(); };
  }, [look, pic]);

  const upload = async (file?: File) => {
    if (!file) return;
    try { const src = URL.createObjectURL(file), i = await load(src); cache.current.set(src, i); const p = { id: "own", name: "My picture", src, ratio: i.naturalWidth / i.naturalHeight }; setOwn(p); setPic(p); setBad(false); } catch { setBad(true); }
  };
  const save = () => canvas.current!.toBlob((b) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "my-frame.jpg"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }, "image/jpeg", 0.92);
  const words = `${f.name} moulding${mount.color ? `, ${cm(mw)} cm ${mount.name.toLowerCase()} mount` : ", no mount"}`;
  const mail = `mailto:${shop.email}?subject=${encodeURIComponent("A frame quote, please")}&body=${encodeURIComponent(`Hello,\n\nI'd like a quote for a frame.\n\nPicture: ${cm(w)} x ${cm(h)} cm${pic.id === "own" ? "" : ` (${pic.name})`}\nFrame: ${words}\nOutside size: about ${cm(out.w)} x ${cm(out.h)} cm\n\nThank you`)}`;

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1.75fr_1fr]">
      <div>
        <canvas ref={canvas} role="img" aria-label={`${pic.name} in a frame: ${words}`} className="aspect-square w-full sm:aspect-[4/3]" />
        <div className="mt-6 flex flex-wrap items-end justify-between gap-6" aria-live="polite">
          <div><p className="heading-3">{cm(out.w)} × {cm(out.h)} cm</p><p className="body-3 mt-2 text-mute">Outside size, about {inch(out.w)} × {inch(out.h)} inches. {words}.</p></div>
          <div className="flex flex-wrap gap-3"><a className="btn button-md" href={mail}>Ask for a quote</a><button type="button" className="btn line button-md" onClick={save}><DownloadSimple size={20} weight="bold" />Save picture</button></div>
        </div>
      </div>
      <div className="space-y-9">
        <fieldset><legend className="title-3">Picture</legend>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {arts.map((a) => <button key={a.id} type="button" className="thumb" aria-pressed={pic.id === a.id} aria-label={`${a.name}, ${a.by}`} onClick={() => { setPic(a); setSize(a.w > 40 && a.ratio < 1 ? 40 : a.w); }}><img src={a.src} alt="" loading="lazy" /></button>)}
            <label className="thumb own" data-on={pic.id === "own"}>{own ? <img src={own.src} alt="" /> : <UploadSimple size={24} weight="bold" />}<span className="sr-only">Use my own picture</span><input type="file" accept="image/*" className="sr-only" onChange={(e) => void upload(e.target.files?.[0])} /></label>
          </div>
          <p className="body-6 mt-3 text-mute" role="status">{bad ? "That file didn't open. Try a JPG or PNG." : "Add your own with the last box. It stays on your device."}</p>
        </fieldset>
        <Slide label="Longest side" unit="cm" min={15} max={100} v={Math.round(size)} set={setSize} />
        <fieldset><legend className="title-3">Moulding</legend><div className="mt-3 grid grid-cols-3 gap-2">{finishes.map((x) => <button key={x.id} type="button" className="wood button-sm" aria-pressed={fin === x.id} onClick={() => setFin(x.id)}><i style={x.tex ? { backgroundImage: `url(/tex/${x.tex}.webp)` } : { background: x.color }} />{x.name}</button>)}</div></fieldset>
        <fieldset><legend className="title-3">Mount</legend><div className="mt-3 flex flex-wrap gap-2">{mounts.map((x) => <Dot key={x.id} on={mnt === x.id} name={x.name} color={x.color} pick={() => setMnt(x.id)} />)}</div></fieldset>
        {mount.color && <Slide label="Mount width" unit="cm" min={2} max={12} v={mw} set={setMw} />}
        <fieldset><legend className="title-3">Your wall</legend><div className="mt-3 flex flex-wrap gap-2">{walls.map((x) => <Dot key={x.id} on={wl === x.id} name={x.name} color={x.color} pick={() => setWl(x.id)} />)}</div></fieldset>
      </div>
    </div>
  );
}
function Dot({ on, name, color, pick }: { on: boolean; name: string; color: string; pick: () => void }) {
  return <button type="button" className="dot button-sm" aria-pressed={on} onClick={pick}><i style={{ background: color || "linear-gradient(135deg,#fff 46%,#b23 46%,#b23 54%,#fff 54%)" }} />{name}</button>;
}
function Slide({ label, unit, min, max, v, set }: { label: string; unit: string; min: number; max: number; v: number; set: (n: number) => void }) {
  return <label className="block"><span className="flex items-baseline justify-between"><span className="title-3">{label}</span><span className="heading-5 tabular-nums">{v} {unit}</span></span><input type="range" className="slider mt-2" min={min} max={max} value={v} onChange={(e) => set(Number(e.target.value))} style={{ "--v": `${((v - min) / (max - min)) * 100}%` } as React.CSSProperties} /></label>;
}
