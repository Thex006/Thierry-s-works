import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "../globals.css";
import { COPY } from "@/lib/copy";
import { isLang, LANGS } from "@/lib/lang";
import { SITE } from "@/lib/site";

type Props = { children: ReactNode; params: Promise<{ lang: string }> };

export const viewport: Viewport = { themeColor: "#ffe28a" };
export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const copy = COPY[lang];
  return {
    metadataBase: new URL(SITE.url),
    title: copy.title,
    description: copy.description,
    alternates: { canonical: `/${lang}`, languages: { hu: "/hu", en: "/en", "x-default": "/en" } },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: `/${lang}`,
      siteName: SITE.name,
      locale: lang === "hu" ? "hu_HU" : "en_GB",
      type: "website",
      images: [{ url: `/share-${lang}.png`, width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function Layout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <link rel="preload" href="/fonts/poppins-latin-600-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>
        <a href="#main" className="btn btn-night button-md absolute left-4 top-4 z-50 -translate-y-24 focus:translate-y-0">{COPY[lang].skip}</a>
        {children}
      </body>
    </html>
  );
}
