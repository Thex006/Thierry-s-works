import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import type { Copy } from "@/lib/copy";
import { Rise } from "./Rise";

const SAILS = ["bg-sun sail-l", "bg-clay sail-r", "bg-sky sail-l"];

export function Work({ copy }: { copy: Copy["work"] }) {
  return (
    <section id="work" className="relative bg-night">
      <div className="wrap pb-24 pt-24 lg:pb-40">
        <Rise className="grid gap-6 lg:grid-cols-12">
          <h2 className="heading-2 lg:col-span-7">{copy.h2}</h2>
          <p className="lead text-mist lg:col-span-4 lg:col-start-9 lg:self-end">{copy.text}</p>
        </Rise>
      </div>
      {copy.items.map((item, i) => (
        <article key={item.id} className={`${SAILS[i]} text-night lg:sticky lg:top-0`}>
          <div className="wrap grid items-center gap-8 py-16 lg:min-h-svh lg:grid-cols-12 lg:gap-12">
            <div className={`lg:col-span-4 ${i === 1 ? "lg:order-2" : ""}`}>
              <h3 className="heading-3 lg:!text-5xl lg:!leading-[3.25rem]">{item.title}</h3>
              <p className="title-2 mt-3">{item.kind}</p>
              <p className="lead mt-6">{item.text}</p>
              <a href={item.url} target="_blank" rel="noopener" className="btn btn-night button-md mt-8" aria-label={`${copy.open}: ${item.title}`}>
                {copy.open} <ArrowUpRightIcon size={20} weight="bold" aria-hidden="true" />
              </a>
            </div>
            <a href={item.url} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true" className="group block overflow-hidden rounded-2xl bg-night lg:col-span-8">
              <img
                src={`/work/${item.id}.webp`}
                srcSet={`/work/${item.id}-1080.webp 1080w, /work/${item.id}.webp ${item.id === "handyman" ? 1440 : 2160}w`}
                sizes="(min-width: 1024px) 870px, 92vw"
                alt={item.alt}
                width={1440}
                height={900}
                loading="lazy"
                decoding="async"
                className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </a>
          </div>
        </article>
      ))}
    </section>
  );
}
