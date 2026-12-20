import { createSession, verifyPassword } from "@/lib/auth";
import { one } from "@/lib/db";
import { body, fail, json } from "@/lib/http";

export async function POST(req: Request) {
  const b = await body<{ email: string; password: string }>(req);
  const email = String(b.email ?? "").trim().toLowerCase();
  const u = await one<{ id: string; password_hash: string }>("select id, password_hash from users where email = $1", [email]);
  if (!u || !verifyPassword(String(b.password ?? ""), u.password_hash)) return fail("Email or password is wrong", 401);
  await createSession(u.id);
  return json({ ok: true });
}
