import { one, q } from "@/lib/db";
import { body, fail, json } from "@/lib/http";

type Ctx = { params: Promise<{ slug: string }> };

export async function POST(req: Request, { params }: Ctx) {
  const { slug } = await params;
  const site = await one<{ id: string }>("select id from sites where slug = $1 and published", [slug]);
  if (!site) return fail("Site not found", 404);
  const b = await body<{ name: string; email: string; message: string }>(req);
  const name = String(b.name ?? "").trim().slice(0, 120);
  const email = String(b.email ?? "").trim().slice(0, 160);
  const message = String(b.message ?? "").trim().slice(0, 4000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) return fail("Fill in every field");
  await q("insert into form_messages (site_id, name, email, message) values ($1, $2, $3, $4)", [site.id, name, email, message]);
  return json({ ok: true });
}
