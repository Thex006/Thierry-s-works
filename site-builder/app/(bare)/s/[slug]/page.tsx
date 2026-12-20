import { notFound } from "next/navigation";
import { SiteRenderer } from "@/components/site/SiteRenderer";
import { one } from "@/lib/db";
import { getPlan } from "@/lib/plans";
import type { SiteDoc } from "@/lib/site";
import { activeSub } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  return one<{ id: string; user_id: string; published_doc: SiteDoc }>(
    "select id, user_id, published_doc from sites where slug = $1 and published",
    [slug],
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const s = await load((await params).slug);
  if (!s) return { title: "Not found" };
  const hero = s.published_doc.sections.find((x) => x.type === "hero");
  return {
    title: { absolute: s.published_doc.brand },
    description: hero && "body" in hero ? hero.body : undefined,
    icons: { icon: "/favicon.svg" },
  };
}

export default async function LiveSite({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await load(slug);
  if (!s) notFound();
  // A lapsed plan takes the site offline, like a real host would.
  const sub = await activeSub(s.user_id);
  if (!sub) notFound();
  await one("update sites set views = views + 1 where id = $1", [s.id]);
  return <SiteRenderer doc={s.published_doc} formAction={`/api/forms/${slug}`} badge={getPlan(sub.plan).badge} />;
}
