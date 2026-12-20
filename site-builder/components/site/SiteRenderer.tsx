"use client";

import { createContext, useContext, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { fontVar, type Section, type SiteDoc } from "@/lib/site";

// Renders a customer's site from its document. The same component draws the
// template previews, the live editor canvas and the published site, so what
// the owner edits is exactly what visitors get. Layout uses container queries,
// so the phone preview in the editor is a real phone layout.

type EditCtx = {
  selected: string | null;
  onSelect: (id: string) => void;
  onText: (path: (string | number)[], value: string) => void;
} | null;

const Edit = createContext<EditCtx>(null);

type Props = {
  doc: SiteDoc;
  edit?: EditCtx;
  formAction?: string; // published sites post the contact form here
  badge?: boolean;
};

export function SiteRenderer({ doc, edit = null, formAction, badge }: Props) {
  const t = doc.theme;
  const r = t.radius === "square" ? "0px" : t.radius === "soft" ? "12px" : "28px";
  const style = {
    "--s-bg": t.bg,
    "--s-surface": t.surface,
    "--s-text": t.text,
    "--s-muted": t.muted,
    "--s-accent": t.accent,
    "--s-on-accent": t.onAccent,
    "--s-display": fontVar(t.display),
    "--s-body": fontVar(t.body),
    "--s-r": r,
    background: t.bg,
    color: t.text,
    fontFamily: fontVar(t.body),
  } as CSSProperties;

  return (
    <Edit.Provider value={edit}>
      <div className="@container relative min-h-full" style={style}>
        <SiteNav doc={doc} />
        {doc.sections.map((s, i) => (
          <SectionShell key={s.id} id={s.id}>
            <SectionView s={s} i={i} formAction={formAction} />
          </SectionShell>
        ))}
        <footer className="px-6 py-10 @3xl:px-16" style={{ borderTop: `1px solid color-mix(in srgb, ${t.text} 12%, transparent)` }}>
          <div className="mx-auto flex max-w-[1200px] flex-col gap-4 text-sm @3xl:flex-row @3xl:items-center @3xl:justify-between" style={{ color: t.muted }}>
            <T path={["footer"]} value={doc.footer} as="p" />
            <p>© {new Date().getFullYear()} {doc.brand}</p>
          </div>
        </footer>
        {badge && (
          <a href="/" className="fixed bottom-4 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-[#0b0c14] px-4 py-2 text-xs font-semibold text-white shadow-lg" style={{ fontFamily: "var(--f-bricolage)" }}>
            <span className="inline-block h-2 w-2 rounded-sm bg-[#2f3dff]" /> Made with Plinth
          </a>
        )}
      </div>
    </Edit.Provider>
  );
}

function SectionShell({ id, children }: { id: string; children: ReactNode }) {
  const edit = useContext(Edit);
  if (!edit) return <>{children}</>;
  const on = edit.selected === id;
  return (
    <div
      data-section={id}
      onClickCapture={() => edit.onSelect(id)}
      className="relative"
      style={{ boxShadow: on ? "inset 0 0 0 2px #2f3dff" : undefined }}
    >
      {children}
    </div>
  );
}

// Editable text. In the editor it is contentEditable and commits on blur.
function T({
  path,
  value,
  as = "span",
  className,
  style,
}: {
  path: (string | number)[];
  value: string;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "div";
  className?: string;
  style?: CSSProperties;
}) {
  const edit = useContext(Edit);
  const Tag = as;
  if (!edit) return <Tag className={className} style={style}>{value}</Tag>;
  return (
    <Tag
      data-editable
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      className={className}
      style={style}
      onKeyDown={(e) => {
        if (e.key === "Enter" && as !== "p") {
          e.preventDefault();
          (e.target as HTMLElement).blur();
        }
      }}
      onBlur={(e) => {
        const v = (e.target as HTMLElement).innerText.replace(/\n{3,}/g, "\n\n").trim();
        if (v !== value) edit.onText(path, v);
      }}
    >
      {value}
    </Tag>
  );
}

const display: CSSProperties = { fontFamily: "var(--s-display)", letterSpacing: "-0.02em", lineHeight: 1.02 };

function SiteNav({ doc }: { doc: SiteDoc }) {
  return (
    <header className="relative z-10 px-6 py-5 @3xl:px-16">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4">
        <T path={["brand"]} value={doc.brand} className="text-xl font-semibold" style={{ fontFamily: "var(--s-display)" }} />
        <nav className="hidden items-center gap-8 text-sm @3xl:flex" style={{ color: "var(--s-muted)" }}>
          {doc.sections
            .filter((s) => ["services", "gallery", "visit", "contact", "intro"].includes(s.type))
            .slice(0, 4)
            .map((s) => (
              <a key={s.id} href={s.type === "contact" ? "#contact" : `#${s.id}`} className="transition-colors hover:text-[var(--s-text)]">
                {navLabel(s)}
              </a>
            ))}
        </nav>
        <a href="#contact" className="inline-flex h-10 items-center px-4 text-sm font-semibold transition-transform hover:-translate-y-0.5" style={{ background: "var(--s-accent)", color: "var(--s-on-accent)", borderRadius: "var(--s-r)" }}>
          <T path={["navCta"]} value={doc.navCta} />
        </a>
      </div>
    </header>
  );
}

function navLabel(s: Section): string {
  switch (s.type) {
    case "services":
      return s.title.split(" ").length <= 3 ? s.title : "Prices";
    case "gallery":
      return "Gallery";
    case "visit":
      return "Visit";
    case "contact":
      return "Contact";
    case "intro":
      return "About";
    default:
      return "";
  }
}

function Img({ src, className, alt = "" }: { src: string; className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={`h-full w-full object-cover ${className ?? ""}`} loading="lazy" draggable={false} />;
}

function SectionView({ s, i, formAction }: { s: Section; i: number; formAction?: string }) {
  const base = ["sections", i];
  const pad = "px-6 @3xl:px-16";
  switch (s.type) {
    case "hero": {
      if (s.variant === "full") {
        return (
          <section id={s.id} className="relative -mt-[80px] flex min-h-[640px] items-end overflow-hidden @3xl:min-h-[760px]">
            <div className="absolute inset-0">
              <Img src={s.image} />
              <div className="absolute inset-0" style={{ background: "color-mix(in srgb, var(--s-bg) 55%, transparent)" }} />
            </div>
            <div className={`relative mx-auto w-full max-w-[1200px] ${pad} pb-16 pt-40`}>
              <T path={[...base, "eyebrow"]} value={s.eyebrow} as="p" className="mb-4 text-sm font-semibold uppercase tracking-[0.18em]" style={{ color: "var(--s-accent)" }} />
              <T path={[...base, "title"]} value={s.title} as="h1" className="max-w-[16ch] text-5xl font-bold @3xl:text-8xl" style={display} />
              <T path={[...base, "body"]} value={s.body} as="p" className="mt-6 max-w-[48ch] text-lg" style={{ color: "var(--s-text)", opacity: 0.85 }} />
              <Cta label={s.cta} path={[...base, "cta"]} />
            </div>
          </section>
        );
      }
      if (s.variant === "stacked") {
        return (
          <section id={s.id} className={`${pad} pb-16 pt-10`}>
            <div className="mx-auto max-w-[1200px]">
              <T path={[...base, "eyebrow"]} value={s.eyebrow} as="p" className="mb-6 text-sm" style={{ color: "var(--s-muted)" }} />
              <div className="grid gap-8 @3xl:grid-cols-[1.4fr_1fr] @3xl:items-end">
                <T path={[...base, "title"]} value={s.title} as="h1" className="text-5xl font-medium @3xl:text-8xl" style={display} />
                <div>
                  <T path={[...base, "body"]} value={s.body} as="p" className="max-w-[40ch] text-lg" style={{ color: "var(--s-muted)" }} />
                  <Cta label={s.cta} path={[...base, "cta"]} />
                </div>
              </div>
              <div className="mt-12 aspect-[16/8] overflow-hidden" style={{ borderRadius: "var(--s-r)" }}>
                <Img src={s.image} />
              </div>
            </div>
          </section>
        );
      }
      return (
        <section id={s.id} className={`${pad} pb-16 pt-6 @3xl:pb-24`}>
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 @3xl:grid-cols-2 @3xl:gap-16">
            <div>
              <T path={[...base, "eyebrow"]} value={s.eyebrow} as="p" className="mb-5 inline-block px-3 py-1 text-sm font-semibold" style={{ background: "var(--s-surface)", borderRadius: "999px", color: "var(--s-accent)" }} />
              <T path={[...base, "title"]} value={s.title} as="h1" className="text-5xl font-semibold @3xl:text-7xl" style={display} />
              <T path={[...base, "body"]} value={s.body} as="p" className="mt-6 max-w-[44ch] text-lg" style={{ color: "var(--s-muted)" }} />
              <Cta label={s.cta} path={[...base, "cta"]} />
            </div>
            <div className="aspect-[4/5] overflow-hidden" style={{ borderRadius: "var(--s-r)" }}>
              <Img src={s.image} />
            </div>
          </div>
        </section>
      );
    }
    case "intro":
      return (
        <section id={s.id} className={`${pad} py-16 @3xl:py-28`}>
          <div className={`mx-auto grid max-w-[1200px] items-center gap-10 @3xl:grid-cols-2 @3xl:gap-20`}>
            <div className={`aspect-[5/4] overflow-hidden ${s.flip ? "@3xl:order-2" : ""}`} style={{ borderRadius: "var(--s-r)" }}>
              <Img src={s.image} />
            </div>
            <div>
              <T path={[...base, "title"]} value={s.title} as="h2" className="text-4xl font-semibold @3xl:text-5xl" style={display} />
              <T path={[...base, "body"]} value={s.body} as="p" className="mt-6 text-lg leading-relaxed" style={{ color: "var(--s-muted)" }} />
            </div>
          </div>
        </section>
      );
    case "services":
      return (
        <section id={s.id} className={`${pad} py-16 @3xl:py-24`} style={{ background: "var(--s-surface)" }}>
          <div className="mx-auto max-w-[1200px]">
            <T path={[...base, "title"]} value={s.title} as="h2" className="text-4xl font-semibold @3xl:text-6xl" style={display} />
            <div className="mt-10 grid gap-px @3xl:grid-cols-2" style={{ background: "color-mix(in srgb, var(--s-text) 12%, transparent)" }}>
              {s.items.map((it, j) => (
                <div key={j} className="flex items-start justify-between gap-6 p-6" style={{ background: "var(--s-surface)" }}>
                  <div>
                    <T path={[...base, "items", j, "name"]} value={it.name} as="h3" className="text-xl font-semibold" />
                    <T path={[...base, "items", j, "detail"]} value={it.detail} as="p" className="mt-1 text-sm" style={{ color: "var(--s-muted)" }} />
                  </div>
                  <T path={[...base, "items", j, "price"]} value={it.price} className="shrink-0 text-xl font-semibold" style={{ color: "var(--s-accent)", fontFamily: "var(--s-display)" }} />
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    case "gallery":
      return (
        <section id={s.id} className={`${pad} py-16 @3xl:py-24`}>
          <div className="mx-auto max-w-[1200px]">
            <T path={[...base, "title"]} value={s.title} as="h2" className="text-4xl font-semibold @3xl:text-6xl" style={display} />
            <div className="mt-10 grid grid-cols-2 gap-3 @3xl:grid-cols-4 @3xl:gap-4">
              {s.images.map((src, j) => (
                <div key={j} className={`overflow-hidden ${j === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}`} style={{ borderRadius: "var(--s-r)" }}>
                  <Img src={src} />
                </div>
              ))}
            </div>
          </div>
        </section>
      );
    case "quote":
      return (
        <section id={s.id} className={`${pad} py-20 @3xl:py-32`} style={{ background: "var(--s-accent)", color: "var(--s-on-accent)" }}>
          <div className="mx-auto max-w-[1000px] text-center">
            <T path={[...base, "text"]} value={s.text} as="p" className="text-4xl font-semibold @3xl:text-6xl" style={display} />
            <T path={[...base, "author"]} value={s.author} as="p" className="mt-8 text-sm uppercase tracking-[0.2em] opacity-80" />
          </div>
        </section>
      );
    case "stats":
      return (
        <section id={s.id} className={`${pad} py-14`}>
          <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 @xl:grid-cols-3">
            {s.items.map((it, j) => (
              <div key={j} className="pt-6" style={{ borderTop: "2px solid var(--s-text)" }}>
                <T path={[...base, "items", j, "value"]} value={it.value} as="p" className="text-6xl font-semibold @3xl:text-7xl" style={{ ...display, color: "var(--s-accent)" }} />
                <T path={[...base, "items", j, "label"]} value={it.label} as="p" className="mt-2 text-base" style={{ color: "var(--s-muted)" }} />
              </div>
            ))}
          </div>
        </section>
      );
    case "visit":
      return (
        <section id={s.id} className={`${pad} py-16 @3xl:py-24`}>
          <div className="mx-auto grid max-w-[1200px] gap-10 @3xl:grid-cols-2 @3xl:gap-16">
            <div>
              <T path={[...base, "title"]} value={s.title} as="h2" className="text-4xl font-semibold @3xl:text-6xl" style={display} />
              <T path={[...base, "address"]} value={s.address} as="p" className="mt-6 text-2xl" />
              <T path={[...base, "email"]} value={s.email} as="p" className="mt-2" style={{ color: "var(--s-accent)" }} />
              <dl className="mt-8">
                {s.hours.map((h, j) => (
                  <div key={j} className="flex justify-between gap-6 py-3" style={{ borderBottom: "1px solid color-mix(in srgb, var(--s-text) 14%, transparent)" }}>
                    <T path={[...base, "hours", j, "days"]} value={h.days} as="span" />
                    <T path={[...base, "hours", j, "time"]} value={h.time} as="span" className="font-semibold" />
                  </div>
                ))}
              </dl>
            </div>
            <div className="aspect-[4/3] overflow-hidden @3xl:aspect-auto" style={{ borderRadius: "var(--s-r)" }}>
              <Img src={s.image} />
            </div>
          </div>
        </section>
      );
    case "contact":
      return (
        <section id="contact" className={`${pad} py-16 @3xl:py-24`} style={{ background: "var(--s-surface)" }}>
          <div className="mx-auto grid max-w-[1200px] gap-10 @3xl:grid-cols-2 @3xl:gap-16">
            <div>
              <T path={[...base, "title"]} value={s.title} as="h2" className="text-4xl font-semibold @3xl:text-6xl" style={display} />
              <T path={[...base, "body"]} value={s.body} as="p" className="mt-6 max-w-[40ch] text-lg" style={{ color: "var(--s-muted)" }} />
            </div>
            <ContactForm action={formAction} />
          </div>
        </section>
      );
    case "cta":
      return (
        <section id={s.id} className={`${pad} py-16 @3xl:py-24`}>
          <div className="mx-auto max-w-[1200px] p-10 text-center @3xl:p-20" style={{ background: "var(--s-text)", color: "var(--s-bg)", borderRadius: "var(--s-r)" }}>
            <T path={[...base, "title"]} value={s.title} as="h2" className="text-4xl font-semibold @3xl:text-6xl" style={display} />
            <T path={[...base, "body"]} value={s.body} as="p" className="mx-auto mt-4 max-w-[40ch] text-lg opacity-75" />
            <Cta label={s.cta} path={[...base, "cta"]} center />
          </div>
        </section>
      );
  }
}

function Cta({ label, path, center }: { label: string; path: (string | number)[]; center?: boolean }) {
  return (
    <div className={`mt-8 flex ${center ? "justify-center" : ""}`}>
      <a href="#contact" className="inline-flex h-12 items-center px-6 font-semibold transition-transform hover:-translate-y-0.5 active:scale-[0.98]" style={{ background: "var(--s-accent)", color: "var(--s-on-accent)", borderRadius: "var(--s-r)" }}>
        <T path={path} value={label} />
      </a>
    </div>
  );
}

function ContactForm({ action }: { action?: string }) {
  const edit = useContext(Edit);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const ref = useRef<HTMLFormElement>(null);
  const field = "w-full h-12 px-4 text-base outline-none transition-shadow focus:shadow-[0_0_0_2px_var(--s-accent)]";
  const fs: CSSProperties = { background: "var(--s-bg)", borderRadius: "var(--s-r)", color: "var(--s-text)" };
  if (state === "sent") {
    return (
      <div className="flex items-center p-8 text-xl font-semibold" style={{ ...fs }} role="status">
        Thanks, your message is in. We will be in touch soon.
      </div>
    );
  }
  return (
    <form
      ref={ref}
      className="grid gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        if (edit || !action) {
          setState("sent");
          return;
        }
        setState("sending");
        const fd = new FormData(e.currentTarget);
        const res = await fetch(action, { method: "POST", body: JSON.stringify(Object.fromEntries(fd)), headers: { "content-type": "application/json" } });
        setState(res.ok ? "sent" : "error");
      }}
    >
      <label className="sr-only" htmlFor="cf-name">Name</label>
      <input id="cf-name" name="name" required placeholder="Your name" className={field} style={fs} />
      <label className="sr-only" htmlFor="cf-email">Email</label>
      <input id="cf-email" name="email" type="email" required placeholder="Email address" className={field} style={fs} />
      <label className="sr-only" htmlFor="cf-msg">Message</label>
      <textarea id="cf-msg" name="message" required rows={4} placeholder="How can we help" className={`${field} h-auto py-3`} style={fs} />
      <button type="submit" disabled={state === "sending"} className="h-12 font-semibold transition-transform hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60" style={{ background: "var(--s-accent)", color: "var(--s-on-accent)", borderRadius: "var(--s-r)" }}>
        {state === "sending" ? "Sending" : "Send message"}
      </button>
      {state === "error" && <p className="text-sm" role="alert">That did not go through. Please try again.</p>}
    </form>
  );
}
