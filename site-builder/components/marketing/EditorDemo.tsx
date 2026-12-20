"use client";

import { useState } from "react";
import { ArrowCounterClockwise, Desktop, DeviceMobile, Rows, PaintBrush, TextAa } from "@phosphor-icons/react";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { Scaled } from "@/components/site/Scaled";
import { SECTION_LABELS, setIn, type FontId, type SiteDoc, type Theme } from "@/lib/site";
import { getTemplate } from "@/lib/templates";

const PALETTES: { name: string; t: Partial<Theme> }[] = [
  { name: "Crust", t: { bg: "#F6EFE4", surface: "#EADFCC", text: "#2A1E14", muted: "#7A6652", accent: "#B4532A", onAccent: "#FFF8EE" } },
  { name: "Night oven", t: { bg: "#17120E", surface: "#231B15", text: "#F3E9DC", muted: "#A8988A", accent: "#E8A25C", onAccent: "#17120E" } },
  { name: "Sage", t: { bg: "#EEF1EA", surface: "#DDE4D5", text: "#1D2A1E", muted: "#5F6E5F", accent: "#3F6B45", onAccent: "#F4F8F1" } },
  { name: "Cobalt", t: { bg: "#F4F5FB", surface: "#E3E6F7", text: "#0E1030", muted: "#5B5F82", accent: "#2F3DFF", onAccent: "#FFFFFF" } },
];
const PAIRS: { name: string; display: FontId; body: FontId }[] = [
  { name: "Fraunces", display: "fraunces", body: "manrope" },
  { name: "DM Serif", display: "dmserif", body: "manrope" },
  { name: "Syne", display: "syne", body: "spacegrotesk" },
  { name: "Bricolage", display: "bricolage", body: "manrope" },
];

export function EditorDemo() {
  const start = getTemplate("crumb")!.doc;
  const [doc, setDoc] = useState<SiteDoc>(start);
  const [sel, setSel] = useState<string | null>("h1");
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");
  const [tab, setTab] = useState<"theme" | "type">("theme");

  return (
    <div className="overflow-hidden rounded-[28px] bg-white shadow-[0_40px_120px_-40px_rgba(11,12,20,0.35),inset_0_0_0_1px_var(--color-line)]">
      <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
        <div className="flex items-center gap-3 text-sm">
          <span className="rounded-full bg-porcelain px-3 py-1 font-semibold">Crumb and Rye</span>
          <span className="hidden text-ink-3 sm:inline">Saved just now</span>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-porcelain p-1">
          {(["desktop", "phone"] as const).map((d) => (
            <button key={d} onClick={() => setDevice(d)} aria-pressed={device === d} aria-label={d === "desktop" ? "Desktop preview" : "Phone preview"} className={`grid h-8 w-10 place-items-center rounded-full transition-colors ${device === d ? "bg-white shadow-sm" : "text-ink-3 hover:text-ink"}`}>
              {d === "desktop" ? <Desktop size={18} /> : <DeviceMobile size={18} />}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setDoc(start)} className="hidden h-9 items-center gap-1 rounded-full px-3 text-sm text-ink-2 hover:bg-porcelain sm:flex"><ArrowCounterClockwise size={16} /> Reset</button>
          <span className="inline-flex h-9 items-center rounded-full bg-cobalt px-4 text-sm font-semibold text-white">Publish</span>
        </div>
      </div>
      <div className="grid h-[560px] md:grid-cols-[200px_1fr_240px]">
        <aside className="hidden border-r border-line p-3 md:block">
          <p className="flex items-center gap-2 px-2 pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ink-3"><Rows size={14} /> Sections</p>
          <ul className="space-y-1">
            {doc.sections.map((s) => (
              <li key={s.id}>
                <button
                  onClick={() => {
                    setSel(s.id);
                    document.querySelector(`[data-demo] [data-section="${s.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${sel === s.id ? "bg-cobalt-tint font-semibold text-cobalt" : "text-ink-2 hover:bg-porcelain"}`}
                >
                  {SECTION_LABELS[s.type]}
                </button>
              </li>
            ))}
          </ul>
        </aside>
        <div className="relative bg-porcelain p-3 md:p-4" data-demo>
          <div className={`mx-auto h-full overflow-hidden bg-white shadow-sm transition-all duration-500 ease-[var(--ease-out-soft)] ${device === "phone" ? "max-w-[300px] rounded-[28px] ring-8 ring-ink" : "max-w-full rounded-xl"}`}>
            <Scaled width={device === "phone" ? 390 : 1200} className="h-full">
              <SiteRenderer doc={doc} edit={{ selected: sel, onSelect: setSel, onText: (p, v) => setDoc((d) => setIn(d, p, v)) }} />
            </Scaled>
          </div>
          <p className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-xs font-medium text-white shadow-lg">Click any text on the page and type</p>
        </div>
        <aside className="hidden border-l border-line p-4 md:block">
          <div className="flex gap-1 rounded-full bg-porcelain p-1 text-sm">
            <button onClick={() => setTab("theme")} className={`flex flex-1 items-center justify-center gap-1 rounded-full py-1.5 ${tab === "theme" ? "bg-white font-semibold shadow-sm" : "text-ink-3"}`}><PaintBrush size={15} /> Colour</button>
            <button onClick={() => setTab("type")} className={`flex flex-1 items-center justify-center gap-1 rounded-full py-1.5 ${tab === "type" ? "bg-white font-semibold shadow-sm" : "text-ink-3"}`}><TextAa size={15} /> Type</button>
          </div>
          {tab === "theme" ? (
            <div className="mt-4 space-y-2">
              {PALETTES.map((p) => {
                const on = doc.theme.accent === p.t.accent;
                return (
                  <button key={p.name} onClick={() => setDoc((d) => ({ ...d, theme: { ...d.theme, ...p.t } }))} className={`flex w-full items-center gap-3 rounded-xl p-2 text-left text-sm transition-colors ${on ? "bg-cobalt-tint" : "hover:bg-porcelain"}`}>
                    <span className="flex overflow-hidden rounded-lg ring-1 ring-line">
                      {[p.t.bg, p.t.surface, p.t.accent, p.t.text].map((c, i) => (
                        <span key={i} className="h-8 w-5" style={{ background: c }} />
                      ))}
                    </span>
                    <span className={on ? "font-semibold text-cobalt" : ""}>{p.name}</span>
                  </button>
                );
              })}
              <p className="pt-3 text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">Corners</p>
              <div className="flex gap-2">
                {(["square", "soft", "round"] as const).map((r) => (
                  <button key={r} onClick={() => setDoc((d) => ({ ...d, theme: { ...d.theme, radius: r } }))} className={`flex-1 rounded-lg py-2 text-xs capitalize ring-1 transition-colors ${doc.theme.radius === r ? "bg-ink text-white ring-ink" : "ring-line hover:ring-ink-3"}`}>{r}</button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-2">
              {PAIRS.map((p) => {
                const on = doc.theme.display === p.display;
                return (
                  <button key={p.name} onClick={() => setDoc((d) => ({ ...d, theme: { ...d.theme, display: p.display, body: p.body } }))} className={`w-full rounded-xl p-3 text-left transition-colors ${on ? "bg-cobalt-tint" : "hover:bg-porcelain"}`}>
                    <span className="block text-2xl" style={{ fontFamily: `var(--f-${p.display})` }}>Aa Bread</span>
                    <span className="text-xs text-ink-3">{p.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
