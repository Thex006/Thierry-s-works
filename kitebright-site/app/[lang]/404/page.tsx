import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { KiteMark } from "@/components/Logo";
import { COPY } from "@/lib/copy";
import { isLang } from "@/lib/lang";

export const metadata: Metadata = { robots: { index: false } };

/** Exported as hu/404.html and en/404.html, which the host serves for unknown addresses in each language. */
export default async function Missing({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = COPY[lang].missing;
  return (
    <main id="main" className="wrap flex min-h-svh flex-col items-start justify-center py-24">
      <KiteMark className="lift h-56 w-auto text-mist" />
      <h1 className="heading-2 mt-8">{copy.h1}</h1>
      <p className="lead mt-3 text-mist">{copy.text}</p>
      <a href={`/${lang}`} className="btn btn-sun button-md mt-8">{copy.back}</a>
    </main>
  );
}
