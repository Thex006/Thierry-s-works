"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUUpLeft,
  ArrowUUpRight,
  ArrowUp,
  ArrowDown,
  Copy,
  Desktop,
  DeviceMobile,
  DeviceTablet,
  DotsSixVertical,
  Eye,
  PaintBrush,
  Plus,
  Trash,
  X,
  CheckCircle,
  Globe,
  SlidersHorizontal,
} from "@phosphor-icons/react";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { Scaled } from "@/components/site/Scaled";
import { blankSection, SECTION_LABELS, setIn, uid, type Section, type SectionType, type SiteDoc } from "@/lib/site";
import { Inspector, ThemePanel } from "./Panels";
import { PLANS } from "@/lib/plans";

type Props = {
  site: { id: string; name: string; slug: string; published: boolean; doc: SiteDoc };
  photos: string[];
  planName: string;
  canPublish: boolean;
  upgraded: boolean;
};

type Device = "desktop" | "tablet" | "phone";
const WIDTH: Record<Device, number> = { desktop: 1280, tablet: 820, phone: 390 };

export function Editor({ site, photos, planName, canPublish, upgraded }: Props) {
  const [h, setH] = useState<{ doc: SiteDoc; past: SiteDoc[]; future: SiteDoc[] }>({ doc: site.doc, past: [], future: [] });
  const doc = h.doc;
  const past = h.past;
  const future = h.future;
  const [name, setName] = useState(site.name);
  const [sel, setSel] = useState<string | null>(site.doc.sections[0]?.id ?? null);
  const [device, setDevice] = useState<Device>("desktop");
  const [tab, setTab] = useState<"section" | "theme">("section");
  const [save, setSave] = useState<"saved" | "saving" | "error">("saved");
  const [published, setPublished] = useState(site.published);
  const [dirtySincePublish, setDirtySincePublish] = useState(false);
  const [modal, setModal] = useState<null | "upgrade" | "live">(null);
  const [toast, setToast] = useState<string | null>(upgraded ? `You are on ${planName} now. Press Publish to go live.` : null);
  const [adding, setAdding] = useState(false);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);
  const first = useRef(true);

  // Every change goes through here so undo has a full history.
  const setDoc = useCallback((fn: (d: SiteDoc) => SiteDoc) => {
    setH((cur) => {
      const n = fn(cur.doc);
      if (n === cur.doc) return cur;
      return { doc: n, past: [...cur.past.slice(-80), cur.doc], future: [] };
    });
  }, []);
  const undo = useCallback(() => {
    setH((cur) => (cur.past.length ? { doc: cur.past[cur.past.length - 1], past: cur.past.slice(0, -1), future: [cur.doc, ...cur.future] } : cur));
  }, []);
  const redo = useCallback(() => {
    setH((cur) => (cur.future.length ? { doc: cur.future[0], past: [...cur.past, cur.doc], future: cur.future.slice(1) } : cur));
  }, []);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [undo, redo]);

  // Autosave, debounced.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSave("saving");
    setDirtySincePublish(true);
    const t = setTimeout(async () => {
      const res = await fetch(`/api/sites/${site.id}`, { method: "PATCH", body: JSON.stringify({ doc, name }), headers: { "content-type": "application/json" } });
      setSave(res.ok ? "saved" : "error");
    }, 700);
    return () => clearTimeout(t);
  }, [doc, name, site.id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  const idx = doc.sections.findIndex((s) => s.id === sel);
  const selected = idx >= 0 ? doc.sections[idx] : null;

  const move = (from: number, to: number) => {
    if (to < 0 || to >= doc.sections.length || from === to) return;
    setDoc((d) => {
      const s = [...d.sections];
      const [x] = s.splice(from, 1);
      s.splice(to, 0, x);
      return { ...d, sections: s };
    });
  };
  const remove = (i: number) => {
    const id = doc.sections[i].id;
    setDoc((d) => ({ ...d, sections: d.sections.filter((_, j) => j !== i) }));
    if (sel === id) setSel(null);
  };
  const duplicate = (i: number) => {
    const copy = { ...structuredClone(doc.sections[i]), id: uid() } as Section;
    setDoc((d) => {
      const s = [...d.sections];
      s.splice(i + 1, 0, copy);
      return { ...d, sections: s };
    });
    setSel(copy.id);
  };
  const add = (type: SectionType) => {
    const s = blankSection(type, photos);
    const at = idx >= 0 ? idx + 1 : doc.sections.length;
    setDoc((d) => {
      const arr = [...d.sections];
      arr.splice(at, 0, s);
      return { ...d, sections: arr };
    });
    setSel(s.id);
    setTab("section");
    setAdding(false);
    setTimeout(() => document.querySelector(`[data-canvas] [data-section="${s.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const publish = async () => {
    if (!canPublish) {
      setModal("upgrade");
      return;
    }
    setBusy(true);
    // make sure the latest draft is saved before going live
    await fetch(`/api/sites/${site.id}`, { method: "PATCH", body: JSON.stringify({ doc, name }), headers: { "content-type": "application/json" } });
    const res = await fetch(`/api/sites/${site.id}/publish`, { method: "POST", body: JSON.stringify({ publish: true }), headers: { "content-type": "application/json" } });
    const j = await res.json();
    setBusy(false);
    if (res.ok) {
      setPublished(true);
      setDirtySincePublish(false);
      setModal("live");
    } else if (j.upgrade) setModal("upgrade");
    else setToast(j.error);
  };
  const unpublish = async () => {
    await fetch(`/api/sites/${site.id}/publish`, { method: "POST", body: JSON.stringify({ publish: false }), headers: { "content-type": "application/json" } });
    setPublished(false);
    setToast("Your site is offline and back in draft.");
  };

  const edit = preview
    ? null
    : {
        selected: sel,
        onSelect: (id: string) => {
          setSel(id);
          setTab("section");
        },
        onText: (path: (string | number)[], v: string) => setDoc((d) => setIn(d, path, v)),
      };

  return (
    <div className="flex h-[100svh] flex-col bg-porcelain">
      {/* Top bar */}
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-white px-3 md:px-4">
        <Link href="/app" className="grid h-10 w-10 place-items-center rounded-full hover:bg-porcelain" aria-label="Back to your sites"><ArrowLeft size={18} /></Link>
        <div className="min-w-0">
          <label htmlFor="site-title" className="sr-only">Site name</label>
          <input id="site-title" value={name} onChange={(e) => setName(e.target.value)} className="w-[140px] truncate rounded-lg px-2 py-1 font-semibold hover:bg-porcelain focus:bg-porcelain focus:outline-none md:w-[220px]" />
          <p className="px-2 text-xs text-ink-3" aria-live="polite">
            {save === "saving" ? "Saving" : save === "error" ? "Could not save, retrying on next change" : "All changes saved"}
          </p>
        </div>
        <div className="ml-2 hidden items-center gap-1 md:flex">
          <IconBtn label="Undo" onClick={undo} disabled={!past.length}><ArrowUUpLeft size={18} /></IconBtn>
          <IconBtn label="Redo" onClick={redo} disabled={!future.length}><ArrowUUpRight size={18} /></IconBtn>
        </div>
        <div className="mx-auto flex items-center gap-1 rounded-full bg-porcelain p-1">
          {(["desktop", "tablet", "phone"] as const).map((d) => (
            <button key={d} onClick={() => setDevice(d)} aria-pressed={device === d} aria-label={`${d} view`} className={`grid h-8 w-10 place-items-center rounded-full transition-colors ${device === d ? "bg-white shadow-sm" : "text-ink-3 hover:text-ink"}`}>
              {d === "desktop" ? <Desktop size={18} /> : d === "tablet" ? <DeviceTablet size={18} /> : <DeviceMobile size={18} />}
            </button>
          ))}
        </div>
        <button onClick={() => setPreview((p) => !p)} aria-pressed={preview} className={`btn btn-sm hidden md:inline-flex ${preview ? "btn-ink" : "btn-ghost"}`}><Eye size={16} /> {preview ? "Back to editing" : "Preview"}</button>
        {published && (
          <Link href={`/s/${site.slug}`} target="_blank" className="btn btn-ghost btn-sm hidden lg:inline-flex"><Globe size={16} /> Live site</Link>
        )}
        <button onClick={publish} disabled={busy} className="btn btn-primary btn-sm disabled:opacity-60">
          {busy ? "Publishing" : published ? (dirtySincePublish ? "Update live site" : "Published") : "Publish"}
        </button>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* Sections */}
        {!preview && (
          <aside className="hidden w-[248px] shrink-0 flex-col border-r border-line bg-white lg:flex">
            <div className="flex items-center justify-between px-4 pb-2 pt-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">Sections</p>
              <button onClick={() => setAdding(true)} className="flex items-center gap-1 rounded-full bg-cobalt-tint px-3 py-1 text-xs font-semibold text-cobalt hover:bg-cobalt hover:text-white"><Plus size={12} weight="bold" /> Add</button>
            </div>
            <ul className="flex-1 space-y-1 overflow-y-auto px-2 pb-4">
              {doc.sections.map((s, i) => (
                <li
                  key={s.id}
                  draggable
                  onDragStart={() => setDrag(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (drag !== null) move(drag, i);
                    setDrag(null);
                  }}
                  className={`group flex items-center gap-1 rounded-xl pr-1 transition-colors ${sel === s.id ? "bg-cobalt-tint" : "hover:bg-porcelain"} ${drag === i ? "opacity-40" : ""}`}
                >
                  <span className="cursor-grab px-1 text-ink-3" aria-hidden><DotsSixVertical size={16} /></span>
                  <button
                    onClick={() => {
                      setSel(s.id);
                      setTab("section");
                      document.querySelector(`[data-canvas] [data-section="${s.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`min-w-0 flex-1 truncate py-2 text-left text-sm ${sel === s.id ? "font-semibold text-cobalt" : "text-ink-2"}`}
                  >
                    {SECTION_LABELS[s.type]}
                  </button>
                  <span className="hidden items-center group-hover:flex">
                    <MiniBtn label="Move up" onClick={() => move(i, i - 1)}><ArrowUp size={13} /></MiniBtn>
                    <MiniBtn label="Move down" onClick={() => move(i, i + 1)}><ArrowDown size={13} /></MiniBtn>
                  </span>
                </li>
              ))}
            </ul>
            <div className="border-t border-line p-4 text-xs text-ink-3">
              Drag to reorder. Click any text on the page to edit it.
            </div>
          </aside>
        )}

        {/* Canvas */}
        <div className="relative min-w-0 flex-1 p-3 md:p-6" data-canvas>
          <div
            className={`mx-auto h-full overflow-hidden bg-white shadow-[0_24px_80px_-32px_rgba(11,12,20,0.35)] transition-[max-width] duration-500 ease-[var(--ease-out-soft)] ${device === "phone" ? "rounded-[36px] ring-[10px] ring-ink" : device === "tablet" ? "rounded-[24px] ring-[8px] ring-ink" : "rounded-xl"}`}
            style={{ maxWidth: device === "desktop" ? "100%" : device === "tablet" ? 640 : 340 }}
          >
            <Scaled width={WIDTH[device]} className="h-full">
              <SiteRenderer doc={doc} edit={edit} />
            </Scaled>
          </div>
          {!preview && (
            <button onClick={() => setAdding(true)} className="btn btn-ink btn-sm absolute bottom-6 left-1/2 -translate-x-1/2 shadow-xl lg:hidden"><Plus size={16} weight="bold" /> Add section</button>
          )}
        </div>

        {/* Inspector */}
        {!preview && (
          <aside className="hidden w-[320px] shrink-0 flex-col border-l border-line bg-white md:flex">
            <div className="flex gap-1 p-3">
              <TabBtn on={tab === "section"} onClick={() => setTab("section")}><SlidersHorizontal size={15} /> Section</TabBtn>
              <TabBtn on={tab === "theme"} onClick={() => setTab("theme")}><PaintBrush size={15} /> Look</TabBtn>
            </div>
            <div className="flex-1 overflow-y-auto px-4 pb-6">
              {tab === "theme" ? (
                <ThemePanel doc={doc} setDoc={setDoc} />
              ) : selected ? (
                <>
                  <div className="flex items-center justify-between pb-3 pt-1">
                    <p className="font-semibold">{SECTION_LABELS[selected.type]}</p>
                    <div className="flex gap-1">
                      <MiniBtn label="Duplicate section" onClick={() => duplicate(idx)}><Copy size={15} /></MiniBtn>
                      <MiniBtn label="Delete section" onClick={() => remove(idx)}><Trash size={15} /></MiniBtn>
                    </div>
                  </div>
                  <Inspector section={selected} index={idx} photos={photos} setDoc={setDoc} />
                </>
              ) : (
                <p className="pt-6 text-sm text-ink-3">Click a section on the page to change it, or open Look to change colours and fonts.</p>
              )}
            </div>
            <div className="border-t border-line p-4 text-xs text-ink-3">
              Plan: <span className="font-semibold text-ink">{planName}</span>
              {published && (
                <button onClick={unpublish} className="float-right font-semibold text-ink-2 hover:text-[#b42318]">Unpublish</button>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Add section */}
      {adding && (
        <Overlay onClose={() => setAdding(false)} title="Add a section">
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(SECTION_LABELS) as SectionType[]).map((t) => (
              <button key={t} onClick={() => add(t)} className="lift rounded-2xl p-4 text-left shadow-[inset_0_0_0_1px_var(--color-line)] hover:shadow-[inset_0_0_0_2px_var(--color-cobalt)]">
                <p className="font-semibold">{SECTION_LABELS[t]}</p>
                <p className="mt-1 text-sm text-ink-3">{ADD_HINT[t]}</p>
              </button>
            ))}
          </div>
        </Overlay>
      )}

      {modal === "upgrade" && (
        <Overlay onClose={() => setModal(null)} title="Pick a plan to go live">
          <p className="-mt-2 text-ink-2">Your site is ready. Publishing puts it online at plinth.site/{site.slug} with a working contact form.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {PLANS.filter((p) => p.id !== "free").map((p) => (
              <Link key={p.id} href={`/checkout?plan=${p.id}&interval=year&next=${encodeURIComponent(`/editor/${site.id}`)}`} className={`lift rounded-2xl p-4 ${p.id === "studio" ? "bg-ink text-white" : "shadow-[inset_0_0_0_1px_var(--color-line)]"}`}>
                <p className="font-semibold">{p.name}</p>
                <p className="mt-2 text-3xl font-semibold tracking-tight">€{p.yearly}<span className={`text-sm font-normal ${p.id === "studio" ? "text-white/60" : "text-ink-3"}`}> /mo</span></p>
                <p className={`mt-2 text-sm ${p.id === "studio" ? "text-white/60" : "text-ink-3"}`}>{p.features[0]}</p>
              </Link>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-ink-3">Billed yearly. Monthly billing is on the next screen. Your draft is saved.</p>
        </Overlay>
      )}

      {modal === "live" && (
        <Overlay onClose={() => setModal(null)} title="">
          <div className="text-center">
            <CheckCircle size={56} weight="fill" className="mx-auto text-[#21c26b]" />
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">{name} is live</h2>
            <p className="mt-2 text-ink-2">Anyone with the link can visit it now. Messages from the contact form land in your inbox.</p>
            <div className="mt-6 flex items-center gap-2 rounded-full bg-porcelain p-1 pl-4 text-left text-sm">
              <Globe size={16} className="text-ink-3" />
              <span className="flex-1 truncate">plinth.site/<span className="font-semibold">{site.slug}</span></span>
              <Link href={`/s/${site.slug}`} target="_blank" className="btn btn-primary btn-sm">Open site</Link>
            </div>
          </div>
        </Overlay>
      )}

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-2xl" data-enter>
          {toast}
        </div>
      )}
    </div>
  );
}

const ADD_HINT: Record<SectionType, string> = {
  hero: "Big opening with a photo and button",
  intro: "A paragraph next to a photo",
  services: "A list with prices",
  gallery: "Four photos in a grid",
  quote: "One line, set large",
  stats: "Three numbers worth knowing",
  visit: "Address, email and opening hours",
  contact: "A form that sends to your inbox",
  cta: "A closing push with a button",
};

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} title={label} className="grid h-9 w-9 place-items-center rounded-full text-ink-2 hover:bg-porcelain disabled:opacity-30">
      {children}
    </button>
  );
}
function MiniBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className="grid h-7 w-7 place-items-center rounded-lg text-ink-2 hover:bg-white hover:text-ink">
      {children}
    </button>
  );
}
function TabBtn({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-sm transition-colors ${on ? "bg-ink font-semibold text-white" : "bg-porcelain text-ink-2 hover:text-ink"}`}>
      {children}
    </button>
  );
}
function Overlay({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/40 p-4 backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title || "Dialog"} data-enter className="relative max-h-[90svh] w-full max-w-[640px] overflow-y-auto rounded-[28px] bg-white p-6 md:p-8" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full hover:bg-porcelain"><X size={18} /></button>
        {title && <h2 className="mb-6 pr-10 text-2xl font-semibold tracking-tight">{title}</h2>}
        {children}
      </div>
    </div>
  );
}
