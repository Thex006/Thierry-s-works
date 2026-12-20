import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { getTemplate } from "@/lib/templates";

// Used by scripts/shots.mjs to photograph each template inside a browser frame.
export default async function Shot({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = getTemplate(id);
  if (!t) notFound();
  const host = t.name.toLowerCase().replace(/[^a-z]+/g, "-");
  return (
    <div className="bg-white">
      <div className="flex h-11 items-center gap-3 border-b border-[#e6e7ee] bg-[#f6f7fa] px-4" data-chrome>
        <span className="flex gap-1.5"><i className="h-3 w-3 rounded-full bg-[#dcdde4]" /><i className="h-3 w-3 rounded-full bg-[#dcdde4]" /><i className="h-3 w-3 rounded-full bg-[#dcdde4]" /></span>
        <span className="mx-auto rounded-full bg-white px-6 py-1 text-xs text-[#6b6e80] ring-1 ring-[#e6e7ee]">{host}.plinth.site</span>
      </div>
      <SiteRenderer doc={t.doc} />
    </div>
  );
}
