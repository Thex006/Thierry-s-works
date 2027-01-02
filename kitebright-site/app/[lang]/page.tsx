import { notFound } from "next/navigation";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { KiteStage } from "@/components/KiteStage";
import { LeadForm } from "@/components/LeadForm";
import { Modes } from "@/components/Modes";
import { Steps } from "@/components/Steps";
import { TalkButton } from "@/components/TalkButton";
import { Work } from "@/components/Work";
import { COPY } from "@/lib/copy";
import { isLang } from "@/lib/lang";
import { SITE } from "@/lib/site";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const copy = COPY[lang];

  const hero = (
    <section data-form-area className="wrap grid min-h-svh items-center gap-8 pb-8 pt-24 text-night lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7">
        <h1 className="heading-1 max-w-[680px]">
          {copy.hero.h1.map((row, i) => (
            <span key={row} className="enter block" style={{ "--i": i } as React.CSSProperties}>{row}{" "}</span>
          ))}
        </h1>
        <p className="lead mt-6 max-w-[540px] font-medium">{copy.hero.sub}</p>
        {copy.hero.offer && <p className="lead mt-4 max-w-[540px] font-bold">{copy.hero.offer}</p>}
        {copy.hero.offerMore && <p className="lead mt-1 max-w-[540px]">{copy.hero.offerMore}</p>}
        <p data-fact className="lead mt-4 max-w-[540px]">{copy.hero.fact}</p>
      </div>
      <div className="enter relative lg:col-span-5" style={{ "--i": 3 } as React.CSSProperties}>
        <LeadForm copy={copy.form} lang={lang} />
      </div>
    </section>
  );

  return (
    <>
      <Header copy={copy} lang={lang} />
      <main id="main">
        <KiteStage hero={hero} tagline={copy.tagline} />
        <Work copy={copy.work} />
        <Modes copy={copy.modes} />
        <Steps copy={copy.steps} />
        <Faq copy={copy.faq} />
        <section id="talk" data-form-area className="relative bg-clay text-night">
          <div className="wrap grid items-center gap-12 py-24 lg:min-h-svh lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="heading-2">{copy.close.h2}</h2>
              <p className="lead mt-6 max-w-[540px]">{copy.close.text}</p>
              <div className="mt-2 flex flex-col items-start">
                {SITE.emails.map((email) => <a key={email} className="link title-2 py-2" href={`mailto:${email}`}>{email}</a>)}
              </div>
            </div>
            <div className="relative lg:col-span-5 lg:col-start-8"><LeadForm copy={copy.form} lang={lang} /></div>
          </div>
        </section>
      </main>
      <Footer copy={copy} lang={lang} />
      <TalkButton label={copy.nav.cta} />
    </>
  );
}
