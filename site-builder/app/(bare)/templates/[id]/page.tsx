import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { getTemplate, TEMPLATES } from "@/lib/templates";
import { currentUser } from "@/lib/auth";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const t = getTemplate((await params).id);
  return { title: t ? `${t.name} template` : "Template" };
}

export default async function TemplatePreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = getTemplate(id);
  if (!t) notFound();
  const user = await currentUser();
  const use = user ? `/app/new?template=${t.id}` : `/signup?next=${encodeURIComponent(`/app/new?template=${t.id}`)}`;
  return (
    <>
      <div className="sticky top-0 z-50 flex h-16 items-center justify-between gap-4 border-b border-line bg-porcelain/90 px-4 backdrop-blur-xl md:px-6">
        <Link href="/templates" className="btn btn-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} /> Templates</Link>
        <p className="hidden text-sm md:block"><span className="font-semibold">{t.name}</span> <span className="text-ink-3">· {t.niche}</span></p>
        <Link href={use} className="btn btn-primary btn-sm">Use this template</Link>
      </div>
      <SiteRenderer doc={t.doc} />
    </>
  );
}
