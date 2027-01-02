import type { Copy } from "@/lib/copy";
import type { Lang } from "@/lib/lang";
import { LangSelect } from "./LangSelect";
import { Wordmark } from "./Logo";

export function Header({ copy, lang, home = true }: { copy: Copy; lang: Lang; home?: boolean }) {
  return (
    <header className="absolute inset-x-0 top-0 z-20 text-night">
      <div className="wrap flex h-20 items-center justify-between gap-2 sm:gap-4">
        <a href={`/${lang}`} className="whitespace-nowrap" aria-label={copy.nav.home}><Wordmark dark /></a>
        <nav className="flex items-center gap-2 lg:gap-6" aria-label="Kitebright">
          {home && ([["#work", copy.nav.work], ["#how", copy.nav.how], ["#faq", copy.nav.faq]] as const).map(([href, label]) => (
            <a key={href} href={href} className="link title-4 hidden py-3 no-underline hover:underline lg:block">{label}</a>
          ))}
          <LangSelect lang={lang} label={copy.nav.language} />
        </nav>
      </div>
    </header>
  );
}
