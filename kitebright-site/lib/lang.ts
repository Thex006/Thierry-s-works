export const LANGS = ["hu", "ro", "pl", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (value: string): value is Lang => (LANGS as readonly string[]).includes(value);

export const LANG_NAMES: Record<Lang, string> = { hu: "Magyar", ro: "Română", pl: "Polski", en: "English" };
export const LOCALES: Record<Lang, string> = { hu: "hu_HU", ro: "ro_RO", pl: "pl_PL", en: "en_GB" };

/** hreflang addresses of a page, for search engines. */
export const alternates = (path = "") => ({
  ...Object.fromEntries(LANGS.map((lang) => [lang, `/${lang}${path}`])),
  "x-default": `/en${path}`,
});

/** The language of the page an address belongs to. */
export const langOf = (pathname: string): Lang => LANGS.find((lang) => pathname === `/${lang}` || pathname.startsWith(`/${lang}/`)) ?? "en";

const BY_COUNTRY: Record<string, Lang> = { HU: "hu", RO: "ro", PL: "pl" };

/** The visitor's country decides. Elsewhere the first browser language we have wins, then English. */
export function chooseLang(country: string | null, accept: string | null): Lang {
  const local = BY_COUNTRY[country?.toUpperCase() ?? ""];
  if (local) return local;
  return (accept ?? "").split(",").map((part) => part.trim().slice(0, 2).toLowerCase()).find(isLang) ?? "en";
}

/**
 * Where a visitor should be sent, or null to stay. Addresses without a language always get one.
 * The English home page is where ads abroad land, so someone from Hungary, Romania or Poland goes on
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
