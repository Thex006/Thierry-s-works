"use client";

import { useRef, useState } from "react";
import { Plus, Trash, UploadSimple, X } from "@phosphor-icons/react";
import { FONTS, setIn, type FontId, type Section, type SiteDoc, type Theme } from "@/lib/site";

type SetDoc = (fn: (d: SiteDoc) => SiteDoc) => void;

const label = "text-xs font-semibold uppercase tracking-[0.12em] text-ink-3";
const input = "w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-cobalt focus:outline-none focus:ring-4 focus:ring-cobalt-tint";

export function Inspector({ section, index, photos, setDoc }: { section: Section; index: number; photos: string[]; setDoc: SetDoc }) {
  const base: (string | number)[] = ["sections", index];
  const set = (path: (string | number)[], v: unknown) => setDoc((d) => setIn(d, [...base, ...path], v));
  const [picking, setPicking] = useState<(string | number)[] | null>(null);

  const Img = ({ path, src, small }: { path: (string | number)[]; src: string; small?: boolean }) => (
    <button onClick={() => setPicking(path)} className={`group relative overflow-hidden rounded-xl ring-1 ring-line ${small ? "aspect-square" : "aspect-[16/10] w-full"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="h-full w-full object-cover" />
      <span className="absolute inset-0 grid place-items-center bg-ink/50 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100">Change</span>
    </button>
  );

  return (
    <div className="space-y-5">
      {section.type === "hero" && (
        <>
          <Field title="Layout">
            <Segments value={section.variant} options={[["split", "Split"], ["full", "Full photo"], ["stacked", "Stacked"]]} onChange={(v) => set(["variant"], v)} />
          </Field>
          <Field title="Photo"><Img path={["image"]} src={section.image} /></Field>
          <Text title="Small line above" value={section.eyebrow} onChange={(v) => set(["eyebrow"], v)} />
          <Text title="Headline" value={section.title} onChange={(v) => set(["title"], v)} area />
          <Text title="Text" value={section.body} onChange={(v) => set(["body"], v)} area />
          <Text title="Button" value={section.cta} onChange={(v) => set(["cta"], v)} />
        </>
      )}
      {section.type === "intro" && (
        <>
          <Field title="Photo"><Img path={["image"]} src={section.image} /></Field>
          <Field title="Photo side">
            <Segments value={section.flip ? "right" : "left"} options={[["left", "Left"], ["right", "Right"]]} onChange={(v) => set(["flip"], v === "right")} />
          </Field>
          <Text title="Heading" value={section.title} onChange={(v) => set(["title"], v)} />
          <Text title="Text" value={section.body} onChange={(v) => set(["body"], v)} area />
        </>
      )}
      {section.type === "services" && (
        <>
          <Text title="Heading" value={section.title} onChange={(v) => set(["title"], v)} />
          <List
            title="Items"
            items={section.items}
            onAdd={() => set(["items"], [...section.items, { name: "New item", detail: "Describe it", price: "€0" }])}
            onRemove={(j) => set(["items"], section.items.filter((_, k) => k !== j))}
            render={(it, j) => (
              <>
                <input className={input} value={it.name} onChange={(e) => set(["items", j, "name"], e.target.value)} aria-label="Name" />
                <div className="mt-2 grid grid-cols-[1fr_88px] gap-2">
                  <input className={input} value={it.detail} onChange={(e) => set(["items", j, "detail"], e.target.value)} aria-label="Detail" />
                  <input className={input} value={it.price} onChange={(e) => set(["items", j, "price"], e.target.value)} aria-label="Price" />
                </div>
              </>
            )}
          />
        </>
      )}
      {section.type === "gallery" && (
        <>
          <Text title="Heading" value={section.title} onChange={(v) => set(["title"], v)} />
          <Field title="Photos">
            <div className="grid grid-cols-2 gap-2">
              {section.images.map((src, j) => (
                <div key={j} className="relative">
                  <Img path={["images", j]} src={src} small />
                  {section.images.length > 1 && (
                    <button aria-label="Remove photo" onClick={() => set(["images"], section.images.filter((_, k) => k !== j))} className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white text-ink shadow"><X size={12} /></button>
                  )}
                </div>
              ))}
              {section.images.length < 8 && (
                <button onClick={() => setPicking(["images", section.images.length])} className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-line text-ink-3 hover:border-cobalt hover:text-cobalt"><Plus size={20} /></button>
              )}
            </div>
          </Field>
        </>
      )}
      {section.type === "quote" && (
        <>
          <Text title="Quote" value={section.text} onChange={(v) => set(["text"], v)} area />
          <Text title="Who said it" value={section.author} onChange={(v) => set(["author"], v)} />
        </>
      )}
      {section.type === "stats" && (
        <List
          title="Numbers"
          items={section.items}
          onAdd={() => set(["items"], [...section.items, { value: "1", label: "Label" }])}
          onRemove={(j) => set(["items"], section.items.filter((_, k) => k !== j))}
          render={(it, j) => (
            <div className="grid grid-cols-[72px_1fr] gap-2">
              <input className={input} value={it.value} onChange={(e) => set(["items", j, "value"], e.target.value)} aria-label="Number" />
              <input className={input} value={it.label} onChange={(e) => set(["items", j, "label"], e.target.value)} aria-label="Label" />
            </div>
          )}
        />
      )}
      {section.type === "visit" && (
        <>
          <Field title="Photo"><Img path={["image"]} src={section.image} /></Field>
          <Text title="Heading" value={section.title} onChange={(v) => set(["title"], v)} />
          <Text title="Street and district" value={section.address} onChange={(v) => set(["address"], v)} />
          <Text title="Email" value={section.email} onChange={(v) => set(["email"], v)} />
          <List
            title="Opening hours"
            items={section.hours}
            onAdd={() => set(["hours"], [...section.hours, { days: "Sun", time: "Closed" }])}
            onRemove={(j) => set(["hours"], section.hours.filter((_, k) => k !== j))}
            render={(it, j) => (
              <div className="grid grid-cols-2 gap-2">
                <input className={input} value={it.days} onChange={(e) => set(["hours", j, "days"], e.target.value)} aria-label="Days" />
                <input className={input} value={it.time} onChange={(e) => set(["hours", j, "time"], e.target.value)} aria-label="Time" />
              </div>
            )}
          />
        </>
      )}
      {(section.type === "contact" || section.type === "cta") && (
        <>
          <Text title="Heading" value={section.title} onChange={(v) => set(["title"], v)} />
          <Text title="Text" value={section.body} onChange={(v) => set(["body"], v)} area />
          {section.type === "cta" && <Text title="Button" value={section.cta} onChange={(v) => set(["cta"], v)} />}
          {section.type === "contact" && <p className="rounded-xl bg-porcelain p-3 text-xs text-ink-2">On your live site this form sends messages to your Plinth inbox.</p>}
        </>
      )}

      {picking && (
        <ImagePicker
          photos={photos}
          onClose={() => setPicking(null)}
          onPick={(src) => {
            set(picking, src);
            setPicking(null);
          }}
        />
      )}
    </div>
  );
}

function ImagePicker({ photos, onPick, onClose }: { photos: string[]; onPick: (src: string) => void; onClose: () => void }) {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="fixed inset-0 z-[75] grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Choose a photo" data-enter className="flex max-h-[86svh] w-full max-w-[860px] flex-col rounded-[28px] bg-white" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 p-6 pb-4">
          <h2 className="text-2xl font-semibold tracking-tight">Choose a photo</h2>
          <div className="flex items-center gap-2">
            <input
              ref={file}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                setBusy(true);
                setErr(null);
                const fd = new FormData();
                fd.append("file", f);
                const res = await fetch("/api/media", { method: "POST", body: fd });
                const j = await res.json();
                setBusy(false);
                if (res.ok) onPick(j.url);
                else setErr(j.error);
              }}
            />
            <button onClick={() => file.current?.click()} disabled={busy} className="btn btn-primary btn-sm"><UploadSimple size={16} /> {busy ? "Uploading" : "Upload your own"}</button>
            <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-porcelain"><X size={18} /></button>
          </div>
        </div>
        {err && <p className="mx-6 mb-2 rounded-xl bg-[#fff0ef] px-4 py-2 text-sm text-[#b42318]">{err}</p>}
        <div className="grid grid-cols-3 gap-2 overflow-y-auto p-6 pt-0 sm:grid-cols-4 md:grid-cols-5" data-lenis-prevent>
          {photos.map((p) => (
            <button key={p} onClick={() => onPick(p)} className="zoom-img aspect-square overflow-hidden rounded-xl ring-1 ring-line hover:ring-2 hover:ring-cobalt">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const PRESETS: { name: string; t: Partial<Theme> }[] = [
  { name: "Porcelain", t: { bg: "#FAFAF8", surface: "#EFEEEA", text: "#161616", muted: "#6E6C66", accent: "#161616", onAccent: "#FAFAF8" } },
  { name: "Crust", t: { bg: "#F6EFE4", surface: "#EADFCC", text: "#2A1E14", muted: "#7A6652", accent: "#B4532A", onAccent: "#FFF8EE" } },
  { name: "Clay", t: { bg: "#EFE8E1", surface: "#E3D8CD", text: "#33291F", muted: "#86776A", accent: "#8C6A55", onAccent: "#FBF6F1" } },
  { name: "Petal", t: { bg: "#FFF4F1", surface: "#FBE1DA", text: "#2B1A1C", muted: "#8E6E70", accent: "#E0485F", onAccent: "#FFFFFF" } },
  { name: "Sage", t: { bg: "#EEF1EA", surface: "#DDE4D5", text: "#1D2A1E", muted: "#5F6E5F", accent: "#3F6B45", onAccent: "#F4F8F1" } },
  { name: "Lagoon", t: { bg: "#F3F8F8", surface: "#E1EEEE", text: "#0F2A2E", muted: "#5B7477", accent: "#0F7C80", onAccent: "#FFFFFF" } },
  { name: "Cobalt", t: { bg: "#F4F5FB", surface: "#E3E6F7", text: "#0E1030", muted: "#5B5F82", accent: "#2F3DFF", onAccent: "#FFFFFF" } },
  { name: "Brass", t: { bg: "#121212", surface: "#1E1E1E", text: "#F2EEE8", muted: "#9C958C", accent: "#D9A441", onAccent: "#121212" } },
  { name: "Ember", t: { bg: "#17120E", surface: "#231B15", text: "#F3E9DC", muted: "#A8988A", accent: "#E8A25C", onAccent: "#17120E" } },
];

export function ThemePanel({ doc, setDoc }: { doc: SiteDoc; setDoc: SetDoc }) {
  const t = doc.theme;
  const setT = (patch: Partial<Theme>) => setDoc((d) => ({ ...d, theme: { ...d.theme, ...patch } }));
  return (
    <div className="space-y-6 pt-1">
      <Field title="Colour sets">
        <div className="grid grid-cols-3 gap-2">
          {PRESETS.map((p) => {
            const on = t.bg === p.t.bg && t.accent === p.t.accent;
            return (
              <button key={p.name} onClick={() => setT(p.t)} className={`rounded-xl p-1.5 text-left text-xs transition-shadow ${on ? "shadow-[inset_0_0_0_2px_var(--color-cobalt)]" : "shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1px_var(--color-ink-3)]"}`}>
                <span className="flex h-8 overflow-hidden rounded-lg">
                  {[p.t.bg, p.t.surface, p.t.accent, p.t.text].map((c, i) => <span key={i} className="flex-1" style={{ background: c }} />)}
                </span>
                <span className="mt-1 block px-0.5 font-medium">{p.name}</span>
              </button>
            );
          })}
        </div>
      </Field>
      <Field title="Fine tune">
        <div className="grid grid-cols-2 gap-2">
          {([["accent", "Accent"], ["bg", "Background"], ["surface", "Panels"], ["text", "Text"]] as const).map(([k, l]) => (
            <label key={k} className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm shadow-[inset_0_0_0_1px_var(--color-line)]">
              <input type="color" value={t[k]} onChange={(e) => setT({ [k]: e.target.value })} className="h-7 w-7 cursor-pointer rounded-md border-0 bg-transparent p-0" />
              {l}
            </label>
          ))}
        </div>
      </Field>
      <Field title="Heading font">
        <FontSelect value={t.display} onChange={(v) => setT({ display: v })} />
      </Field>
      <Field title="Body font">
        <FontSelect value={t.body} onChange={(v) => setT({ body: v })} />
      </Field>
      <Field title="Corners">
        <Segments value={t.radius} options={[["square", "Square"], ["soft", "Soft"], ["round", "Round"]]} onChange={(v) => setT({ radius: v as Theme["radius"] })} />
      </Field>
      <Text title="Business name" value={doc.brand} onChange={(v) => setDoc((d) => ({ ...d, brand: v }))} />
      <Text title="Top button" value={doc.navCta} onChange={(v) => setDoc((d) => ({ ...d, navCta: v }))} />
      <Text title="Footer line" value={doc.footer} onChange={(v) => setDoc((d) => ({ ...d, footer: v }))} />
    </div>
  );
}

function FontSelect({ value, onChange }: { value: FontId; onChange: (v: FontId) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {FONTS.map((f) => (
        <button key={f.id} onClick={() => onChange(f.id)} className={`rounded-xl px-3 py-2 text-left transition-shadow ${value === f.id ? "bg-cobalt-tint shadow-[inset_0_0_0_2px_var(--color-cobalt)]" : "shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_1px_var(--color-ink-3)]"}`}>
          <span className="block text-xl leading-tight" style={{ fontFamily: f.cssVar }}>Aa</span>
          <span className="block truncate text-xs text-ink-3">{f.label}</span>
        </button>
      ))}
    </div>
  );
}

function Field({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className={`${label} mb-2`}>{title}</p>
      {children}
    </div>
  );
}

function Text({ title, value, onChange, area }: { title: string; value: string; onChange: (v: string) => void; area?: boolean }) {
  return (
    <label className="block">
      <span className={`${label} mb-2 block`}>{title}</span>
      {area ? (
        <textarea className={`${input} min-h-[84px] resize-y leading-relaxed`} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={input} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function Segments({ value, options, onChange }: { value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="flex gap-1 rounded-xl bg-porcelain p-1">
      {options.map(([v, l]) => (
        <button key={v} onClick={() => onChange(v)} aria-pressed={value === v} className={`flex-1 rounded-lg py-1.5 text-sm transition-colors ${value === v ? "bg-white font-semibold shadow-sm" : "text-ink-2 hover:text-ink"}`}>{l}</button>
      ))}
    </div>
  );
}

function List<T>({ title, items, onAdd, onRemove, render }: { title: string; items: T[]; onAdd: () => void; onRemove: (j: number) => void; render: (it: T, j: number) => React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <p className={label}>{title}</p>
        <button onClick={onAdd} className="flex items-center gap-1 text-xs font-semibold text-cobalt hover:underline"><Plus size={12} weight="bold" /> Add</button>
      </div>
      <div className="space-y-2">
        {items.map((it, j) => (
          <div key={j} className="relative rounded-xl bg-porcelain p-2 pr-9">
            {render(it, j)}
            <button aria-label="Remove" onClick={() => onRemove(j)} className="absolute right-1.5 top-2 grid h-7 w-7 place-items-center rounded-lg text-ink-3 hover:bg-white hover:text-[#b42318]"><Trash size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}
