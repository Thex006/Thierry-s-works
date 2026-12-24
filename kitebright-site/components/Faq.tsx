import { PlusIcon } from "@phosphor-icons/react/dist/ssr";
import type { Copy } from "@/lib/copy";

export function Faq({ copy }: { copy: Copy["faq"] }) {
  return (
    <section id="faq" className="bg-white text-night">
      <div className="wrap grid gap-12 py-24 lg:min-h-svh lg:grid-cols-12 lg:py-32">
        <h2 className="heading-2 lg:col-span-4">{copy.h2}</h2>
        <div className="lg:col-span-8">
          {copy.items.map((item) => (
            <details key={item.q} className="border-b-2 border-night">
              <summary className="heading-6 flex min-h-16 items-center justify-between gap-6 py-4">
                {item.q}
                <PlusIcon size={24} weight="bold" className="plus shrink-0" aria-hidden="true" />
              </summary>
              <p className="lead max-w-[680px] pb-6">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
