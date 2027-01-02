"use client";

import { CaretDownIcon } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { LANG_NAMES, LANGS, type Lang } from "@/lib/lang";

/** A small panel under the button. Keeps the page and the ad parameters, so the enquiry still names its campaign. */
export function LangMenu({ lang, label }: { lang: Lang; label: string }) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => { if (!root.current!.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); button.current!.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const address = (next: Lang) => {
    const search = new URLSearchParams(window.location.search);
    search.delete("lang");
    // Says that English was a choice, so the country no longer overrules it.
    if (next === "en") search.set("lang", "en");
    const query = search.toString();
    return window.location.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${next}`) + (query && `?${query}`);
  };

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="languages"
        aria-label={`${label}: ${LANG_NAMES[lang]}`}
        onClick={() => setOpen(!open)}
        className="title-4 flex h-11 items-center gap-1.5 rounded-xl border-2 border-current px-3 uppercase transition-colors duration-300 hover:bg-night hover:text-white"
      >
        {lang}
        <CaretDownIcon size={14} weight="bold" aria-hidden="true" className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <ul id="languages" hidden={!open} className="absolute right-0 top-full z-30 mt-2 grid border-2 border-white w-[280px] grid-cols-3 gap-1 rounded-2xl bg-night p-2 text-white shadow-xl [&[hidden]]:hidden">
        {LANGS.map((code) => (
          <li key={code}>
            <a
              href={`/${code}`}
              hrefLang={code}
              lang={code}
              aria-current={code === lang ? "true" : undefined}
              onClick={(event) => { event.currentTarget.href = address(code); }}
              className={`title-4 flex h-11 items-center justify-center rounded-lg transition-colors duration-200 ${code === lang ? "bg-straw text-night" : "hover:bg-white/15"}`}
            >
              {LANG_NAMES[code]}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
