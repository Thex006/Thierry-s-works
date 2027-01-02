import type { Copy } from "@/lib/copy";
import { LANG_NAMES, LANGS, type Lang } from "@/lib/lang";
import { SITE } from "@/lib/site";
import { Wordmark } from "./Logo";

const quiet = "inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:underline";

export function Footer({ copy, lang }: { copy: Copy; lang: Lang }) {
  return (
    <footer className="bg-night">
      <div className="wrap pb-6 pt-10 lg:pt-12">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <Wordmark />
          <div className="body-3 flex flex-col items-start lg:flex-row lg:gap-8">
            {SITE.emails.map((email) => <a key={email} className={quiet} href={`mailto:${email}`}>{email}</a>)}
          </div>
        </div>
        <div className="body-6 mt-6 flex flex-col border-t border-white/15 pt-4 text-mist lg:flex-row lg:items-center lg:justify-between">
          <p>{copy.footer.credit}</p>
          <div className="flex flex-wrap gap-x-6">
            {LANGS.filter((code) => code !== lang).map((code) => <a key={code} className={quiet} href={`/${code}`} hrefLang={code} lang={code}>{LANG_NAMES[code]}</a>)}
            <a className={quiet} href={`/${lang}/privacy`}>{copy.footer.privacy}</a>
            <a className={quiet} href={SITE.parentUrl} target="_blank" rel="noopener">{copy.footer.parent}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
