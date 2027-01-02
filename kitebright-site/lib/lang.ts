export const LANGS = ["en", "hu", "ro", "pl", "de", "fr", "es", "it", "pt"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (value: string): value is Lang => (LANGS as readonly string[]).includes(value);

export const LANG_NAMES: Record<Lang, string> = {
  en: "English", hu: "Magyar", ro: "Română", pl: "Polski", de: "Deutsch", fr: "Français", es: "Español", it: "Italiano", pt: "Português",
};
export const LOCALES: Record<Lang, string> = {
  en: "en_GB", hu: "hu_HU", ro: "ro_RO", pl: "pl_PL", de: "de_DE", fr: "fr_FR", es: "es_ES", it: "it_IT", pt: "pt_PT",
};

/** hreflang addresses of a page, for search engines. */
export const alternates = (path = "") => ({
  ...Object.fromEntries(LANGS.map((lang) => [lang, `/${lang}${path}`])),
  "x-default": `/en${path}`,
});

/** The language of the page an address belongs to. */
export const langOf = (pathname: string): Lang => LANGS.find((lang) => pathname === `/${lang}` || pathname.startsWith(`/${lang}/`)) ?? "en";

/** Countries with one clear language. Others, such as Belgium or Switzerland, follow the browser. */
const COUNTRIES: Partial<Record<Lang, string>> = {
  hu: "HU", ro: "RO", pl: "PL", de: "DE AT LI", fr: "FR MC", it: "IT SM", pt: "PT BR",
  es: "ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY",
};
const BY_COUNTRY = Object.fromEntries(Object.entries(COUNTRIES).flatMap(([lang, list]) => list.split(" ").map((code) => [code, lang]))) as Record<string, Lang>;

/** The visitor's country decides. Elsewhere the first browser language we have wins, then English. */
export function chooseLang(country: string | null, accept: string | null): Lang {
  const local = BY_COUNTRY[country?.toUpperCase() ?? ""];
  if (local) return local;
  return (accept ?? "").split(",").map((part) => part.trim().slice(0, 2).toLowerCase()).find(isLang) ?? "en";
}

/**
 * Where a visitor should be sent, or null to stay. Addresses without a language always get one.
 * The English home page is where ads abroad land, so someone from a country in the list goes on
 * to their own language, unless they picked English here (?lang=en, or a link on this site).
 */
export function redirectFor(address: string, country: string | null, accept: string | null, referer: string | null): string | null {
  const url = new URL(address);
  const path = url.pathname.replace(/\/$/, "");
  if (path === "/en") {
    const local = BY_COUNTRY[country?.toUpperCase() ?? ""];
    const fromHere = referer !== null && URL.canParse(referer) && new URL(referer).host === url.host;
    return local && !fromHere && url.searchParams.get("lang") !== "en" ? `/${local}${url.search}` : null;
  }
  if (LANGS.some((lang) => path === `/${lang}` || path.startsWith(`/${lang}/`))) return null;
  return `/${chooseLang(country, accept)}${path}${url.search}`;
}
