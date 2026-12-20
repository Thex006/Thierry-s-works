import { currentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { fail, json } from "@/lib/http";

const OK = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return fail("Log in first", 401);
  const fd = await req.formData();
  const f = fd.get("file");
  if (!(f instanceof File)) return fail("No file");
  if (!OK.includes(f.type)) return fail("Use a JPG, PNG, WebP or AVIF photo");
  if (f.size > 6 * 1024 * 1024) return fail("Keep photos under 6 MB");
  const bytes = new Uint8Array(await f.arrayBuffer());
  const row = await one<{ id: string }>("insert into media (user_id, mime, bytes) values ($1, $2, $3) returning id", [user.id, f.type, bytes]);
  return json({ url: `/api/media/${row!.id}` });
}
