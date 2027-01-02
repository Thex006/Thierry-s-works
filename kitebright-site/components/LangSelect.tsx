"use client";

import { CaretDownIcon } from "@phosphor-icons/react";
import { LANG_NAMES, LANGS, type Lang } from "@/lib/lang";

/** Keeps the page and the ad parameters when someone changes language, so the enquiry still names its campaign. */
export function LangSelect({ lang, label }: { lang: Lang; label: string }) {
  return (
    <div className="relative">
      <select
        aria-label={label}
        value={lang}
        onChange={(event) => {
          const next = event.currentTarget.value;
          const search = new URLSearchParams(window.location.search);
          search.delete("lang");
          // Says that English was a choice, so the country no longer overrules it.
          if (next === "en") search.set("lang", "en");
          const query = search.toString();
          window.location.assign(window.location.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, `/${next}`) + (query && `?${query}`));
        }}
        className="title-4 h-11 cursor-pointer appearance-none rounded-xl border-2 border-current bg-transparent pl-3 pr-9 max-[359px]:pl-2 max-[359px]:pr-7 text-base transition-colors duration-300 hover:bg-night hover:text-white"
      >
        {LANGS.map((code) => <option key={code} value={code} lang={code} className="bg-white text-night">{LANG_NAMES[code]}</option>)}
      </select>
      <CaretDownIcon size={16} weight="bold" aria-hidden="true" className="pointer-events-none absolute right-3 top-3.5 max-[359px]:right-2" />
    </div>
  );
}
