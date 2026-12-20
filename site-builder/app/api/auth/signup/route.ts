import { createSession, hashPassword } from "@/lib/auth";
import { one } from "@/lib/db";
import { body, fail, json } from "@/lib/http";

export async function POST(req: Request) {
  const b = await body<{ name: string; email: string; password: string }>(req);
  const name = String(b.name ?? "").trim().slice(0, 80);
  const email = String(b.email ?? "").trim().toLowerCase().slice(0, 160);
  const password = String(b.password ?? "");
  if (!name) return fail("Add your name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("That email does not look right");
  if (password.length < 8) return fail("Use at least 8 characters for your password");
  const exists = await one("select 1 from users where email = $1", [email]);
  if (exists) return fail("An account with that email already exists. Log in instead.", 409);
  const u = await one<{ id: string }>(
    "insert into users (name, email, password_hash) values ($1, $2, $3) returning id",
    [name, email, hashPassword(password)],
  );
  await createSession(u!.id);
  return json({ ok: true });
}
