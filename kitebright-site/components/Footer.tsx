import type { Copy } from "@/lib/copy";
import type { Lang } from "@/lib/lang";
import { SITE } from "@/lib/site";
import { Wordmark } from "./Logo";

export function Footer({ copy, lang }: { copy: Copy; lang: Lang }) {
  return (
    <footer className="bg-night pb-24 lg:pb-0">
      <div className="wrap flex flex-col gap-6 py-12 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Wordmark />
          <a href={SITE.parentUrl} target="_blank" rel="noopener" className="link body-3 mt-2 py-2 text-mist">{copy.footer.parent}</a>
        </div>
        <div className="body-3 flex flex-col gap-2 lg:items-end">
          {SITE.emails.map((email) => <a key={email} className="link py-2" href={`mailto:${email}`}>{email}</a>)}
          <a className="link py-2" href={`/${lang}/privacy`}>{copy.footer.privacy}</a>
          <p className="body-6 text-mist">{copy.footer.credit}</p>
        </div>
      </div>
    </footer>
  );
}
