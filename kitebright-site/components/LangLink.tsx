"use client";

import type { ReactNode } from "react";
import type { Lang } from "@/lib/lang";

/** Keeps the ad parameters when someone changes language, so the enquiry still names its campaign. */
export function LangLink({ lang, label, children }: { lang: Lang; label: string; children: ReactNode }) {
  const other = lang === "hu" ? "en" : "hu";
  return (
    <a
      href={`/${other}`}
      hrefLang={other}
      aria-label={label}
      onClick={(event) => {
        const path = window.location.pathname.replace(/^\/(hu|en)/, `/${other}`);
        event.currentTarget.href = path + window.location.search;
      }}
      className="title-4 flex h-11 min-w-11 items-center justify-center rounded-xl border-2 border-current px-3 transition-colors duration-300 hover:bg-night hover:text-white"
    >
      {children}
    </a>
  );
}
