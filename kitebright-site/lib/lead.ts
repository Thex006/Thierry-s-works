import { isLang, type Lang } from "./lang.ts";

export const METHODS = ["phone", "email", "video"] as const;
export const TIMES = ["any", "morning", "afternoon", "evening"] as const;
export type Method = (typeof METHODS)[number];
export type Time = (typeof TIMES)[number];
export type Field = "name" | "email" | "phone" | "consent";

export type Lead = {
  lang: Lang;
  method: Method;
  time: Time;
  name: string;
  email: string;
  phone: string;
  company: string;
  campaign: Record<string, string>;
};

export type LeadResult = { ok: true; lead: Lead } | { ok: false; errors: Field[] };

const CAMPAIGN_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const EMAIL = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/;

/** One line, no control characters, so a value can never add an email header or a fake row. */
function line(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, " ").trim().slice(0, max);
}

export function validPhone(value: string): boolean {
  if (!/^[+\d\s()/.-]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "").length;
  return digits >= 7 && digits <= 15;
}

/** The same check runs in the form and on the server. The phone may stay empty only for email contact. */
export function checkLead(input: Record<string, unknown>): LeadResult {
  const method = METHODS.find((m) => m === input.method) ?? "phone";
  const lead: Lead = {
    lang: typeof input.lang === "string" && isLang(input.lang) ? input.lang : "hu",
    method,
    time: TIMES.find((t) => t === input.time) ?? "any",
    name: line(input.name, 120),
    email: line(input.email, 200),
    phone: line(input.phone, 40),
    company: line(input.company, 200),
    campaign: {},
  };
  const campaign = (input.campaign ?? {}) as Record<string, unknown>;
  for (const key of CAMPAIGN_KEYS) {
    const value = line(campaign[key], 120);
    if (value) lead.campaign[key] = value;
  }

  const errors: Field[] = [];
  if (lead.name.length < 2) errors.push("name");
  if (!EMAIL.test(lead.email)) errors.push("email");
  if (lead.phone ? !validPhone(lead.phone) : method !== "email") errors.push("phone");
  if (input.consent !== true) errors.push("consent");
  return errors.length ? { ok: false, errors } : { ok: true, lead };
}

export function readCampaign(search: string): Record<string, string> {
  const params = new URLSearchParams(search);
  const found: Record<string, string> = {};
  for (const key of CAMPAIGN_KEYS) {
    const value = params.get(key);
    if (value) found[key] = value;
  }
  return found;
}
