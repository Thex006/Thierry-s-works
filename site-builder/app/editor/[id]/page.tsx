import { notFound, redirect } from "next/navigation";
import { Editor } from "@/components/editor/Editor";
import { currentUser, userPlan } from "@/lib/auth";
import { one, q } from "@/lib/db";
import type { SiteDoc } from "@/lib/site";
import { ALL_PHOTOS, getTemplate } from "@/lib/templates";

export const dynamic = "force-dynamic";
export const metadata = { title: "Editor" };

export default async function EditorPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ upgraded?: string }> }) {
  const { id } = await params;
  const { upgraded } = await searchParams;
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/editor/${id}`)}`);
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const site = await one<{ id: string; name: string; slug: string; published: boolean; doc: SiteDoc; template: string }>(
    "select id, name, slug, published, doc, template from sites where id = $1 and user_id = $2",
    [id, user.id],
  );
  if (!site) notFound();
  const { plan } = await userPlan(user.id);
  const media = await q<{ id: string }>("select id from media where user_id = $1 order by created_at desc", [user.id]);
  const own = getTemplate(site.template)?.photos ?? [];
  const photos = Array.from(new Set([...media.map((m) => `/api/media/${m.id}`), ...own, ...ALL_PHOTOS]));
  return (
    <Editor
      site={{ id: site.id, name: site.name, slug: site.slug, published: site.published, doc: site.doc }}
      photos={photos}
      planName={plan.name}
      canPublish={plan.sites > 0}
      upgraded={!!upgraded}
    />
  );
}
