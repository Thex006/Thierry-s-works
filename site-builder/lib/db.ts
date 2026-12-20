import "server-only";
import { PGlite } from "@electric-sql/pglite";
import path from "node:path";
import fs from "node:fs";

// Embedded Postgres (PGlite). Data lives in .data/pglite next to the app,
// so the demo runs on localhost with no database server and no paid service.
const SCHEMA = `
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text not null,
  password_hash text not null,
  created_at timestamptz not null default now()
);
create table if not exists sessions (
  token text primary key,
  user_id uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null
);
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  plan text not null,
  billing_interval text not null,
  status text not null,
  card_brand text not null,
  card_last4 text not null,
  current_period_end timestamptz not null,
  created_at timestamptz not null default now()
);
create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  user_id uuid not null references users(id) on delete cascade,
  plan text not null,
  billing_interval text not null,
  amount_cents integer not null,
  status text not null,
  created_at timestamptz not null default now()
);
create table if not exists sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  template text not null,
  doc jsonb not null,
  published boolean not null default false,
  published_doc jsonb,
  published_at timestamptz,
  views integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists form_messages (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references sites(id) on delete cascade,
  name text not null,
  email text not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  mime text not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);
create index if not exists sites_user_idx on sites(user_id);
create index if not exists invoices_user_idx on invoices(user_id);
create index if not exists form_messages_site_idx on form_messages(site_id);
`;

type G = { __plinthDb?: Promise<PGlite> };
const g = globalThis as unknown as G;

async function open(): Promise<PGlite> {
  const dir = process.env.PGLITE_DIR || path.join(process.cwd(), ".data", "pglite");
  fs.mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  await db.exec(SCHEMA);
  return db;
}

export function db(): Promise<PGlite> {
  if (!g.__plinthDb) g.__plinthDb = open();
  return g.__plinthDb;
}

export async function q<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  const d = await db();
  const r = await d.query<T>(sql, params);
  return r.rows;
}

export async function one<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}
