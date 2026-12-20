import "server-only";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { one, q } from "./db";
import { getPlan, type Plan } from "./plans";

const COOKIE = "plinth_session";

export type User = { id: string; email: string; name: string; created_at: string };
export type Sub = {
  id: string;
  plan: string;
  billing_interval: string;
  status: string;
  card_brand: string;
  card_last4: string;
  current_period_end: string;
};

export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(pw, salt, 64);
  return `${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(pw: string, stored: string): boolean {
  const [s, h] = stored.split(":");
  if (!s || !h) return false;
  const hash = crypto.scryptSync(pw, Buffer.from(s, "hex"), 64);
  return crypto.timingSafeEqual(hash, Buffer.from(h, "hex"));
}

export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30);
  await q("insert into sessions (token, user_id, expires_at) values ($1, $2, $3)", [token, userId, expires]);
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", path: "/", expires });
}

export async function destroySession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t) await q("delete from sessions where token = $1", [t]);
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (!t) return null;
  return one<User>(
    `select u.id, u.email, u.name, u.created_at from sessions s join users u on u.id = s.user_id
     where s.token = $1 and s.expires_at > now()`,
    [t],
  );
}

export async function activeSub(userId: string): Promise<Sub | null> {
  return one<Sub>(
    `select id, plan, billing_interval, status, card_brand, card_last4, current_period_end from subscriptions
     where user_id = $1 and status in ('active', 'canceling') and current_period_end > now()
     order by created_at desc limit 1`,
    [userId],
  );
}

export async function userPlan(userId: string): Promise<{ plan: Plan; sub: Sub | null }> {
  const sub = await activeSub(userId);
  return { plan: getPlan(sub?.plan ?? "free"), sub };
}
