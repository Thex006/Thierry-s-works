import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { COPY } from "@/lib/copy";
import { isLang } from "@/lib/lang";
import { PRIVACY } from "@/lib/privacy";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: `${PRIVACY[lang].title} | ${SITE.name}`,
    robots: { index: false },
    alternates: { canonical: `/${lang}/privacy`, languages: { hu: "/hu/privacy", en: "/en/privacy" } },
  };
}

export default async function Privacy({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const notice = PRIVACY[lang];
  return (
    <>
      <div className="relative bg-white text-night">
        <Header copy={COPY[lang]} lang={lang} home={false} />
        <main id="main" className="wrap pb-24 pt-32">
          <h1 className="heading-2">{notice.title}</h1>
          <p className="body-3 mt-3">{notice.updated}</p>
          {notice.sections.map((section) => (
            <section key={section.h2} className="mt-12 max-w-[680px]">
              <h2 className="heading-6">{section.h2}</h2>
              {section.body.map((text) => <p key={text} className="body-3 mt-3">{text}</p>)}
            </section>
          ))}
          <a href={`/${lang}`} className="btn btn-night button-md mt-12">{notice.back}</a>
        </main>
      </div>
      <Footer copy={COPY[lang]} lang={lang} />
    </>
  );
}
