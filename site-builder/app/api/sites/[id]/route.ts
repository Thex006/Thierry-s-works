import { currentUser } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { body, fail, json } from "@/lib/http";
import type { SiteDoc } from "@/lib/site";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const user = await currentUser();
  if (!user) return fail("Log in first", 401);
  const { id } = await params;
  const b = await body<{ doc: SiteDoc; name: string }>(req);
  if (!b.doc || !Array.isArray(b.doc.sections)) return fail("Nothing to save");
  const raw = JSON.stringify(b.doc);
  if (raw.length > 400_000) return fail("This page is too large to save");
  const row = await one<{ updated_at: string }>(
    `update sites set doc = $1, name = coalesce($2, name), updated_at = now()
     where id = $3 and user_id = $4 returning updated_at`,
    [raw, b.name ? String(b.name).slice(0, 60) : null, id, user.id],
  );
  if (!row) return fail("Site not found", 404);
  return json({ ok: true, updated_at: row.updated_at });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const user = await currentUser();
  if (!user) return fail("Log in first", 401);
  const { id } = await params;
  await q("delete from sites where id = $1 and user_id = $2", [id, user.id]);
  return json({ ok: true });
}
