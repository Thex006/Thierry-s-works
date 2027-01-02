import type { Metadata } from "next";
import { PlusIcon } from "@phosphor-icons/react/dist/ssr";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { COPY } from "@/lib/copy";
import { alternates, isLang } from "@/lib/lang";
import { PRIVACY } from "@/lib/privacy";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: `${PRIVACY[lang].title} | ${SITE.name}`,
    robots: { index: false },
    alternates: { canonical: `/${lang}/privacy`, languages: alternates("/privacy") },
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
          <div className="mt-10 max-w-[680px] border-t-2 border-night">
            {notice.sections.map((section) => (
              <details key={section.h2} className="border-b-2 border-night">
                <summary className="flex min-h-14 items-center justify-between gap-6 py-3 font-semibold">
                  <h2>{section.h2}</h2>
                  <PlusIcon size={20} weight="bold" className="plus shrink-0" aria-hidden="true" />
                </summary>
                <div className="pb-5">
                  {section.body.map((text) => <p key={text} className="body-3 mb-3">{text}</p>)}
                </div>
              </details>
            ))}
          </div>
          <a href={`/${lang}`} className="btn btn-night button-md mt-12">{notice.back}</a>
        </main>
      </div>
      <Footer copy={COPY[lang]} lang={lang} />
    </>
  );
}
