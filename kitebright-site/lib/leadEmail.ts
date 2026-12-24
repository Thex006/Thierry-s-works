import type { Lead } from "./lead.ts";

const METHOD = { phone: "Phone call", email: "Email", video: "Video call" };
const TIME = { any: "Any time", morning: "Morning", afternoon: "Afternoon", evening: "Evening" };

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The message Kitebright receives. Replying to it writes to the person who asked. */
export function leadEmail(lead: Lead) {
  const rows: [string, string][] = [
    ["Contact by", METHOD[lead.method]],
    ...(lead.method === "email" ? [] : ([["Best time", TIME[lead.time]]] as [string, string][])),
    ["Name", lead.name],
    ["Phone", lead.phone || "Not given"],
    ["Email", lead.email],
    ["Company or website", lead.company || "Not given"],
    ["Language", lead.lang === "hu" ? "Hungarian" : "English"],
    ...Object.entries(lead.campaign),
  ];
  const cell = (label: string, value: string) => {
    if (label === "Phone" && lead.phone) return `<a href="tel:${lead.phone.replace(/[^+\d]/g, "")}">${escape(value)}</a>`;
    return escape(value);
  };
  return {
    subject: `New enquiry: ${lead.name}, ${METHOD[lead.method].toLowerCase()}`,
    text: rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
    html: `<table cellpadding="8" style="font:16px/1.5 Arial,sans-serif;border-collapse:collapse">${rows
      .map(([label, value]) => `<tr><td style="color:#666">${escape(label)}</td><td><b>${cell(label, value)}</b></td></tr>`)
      .join("")}</table><p style="font:14px Arial,sans-serif;color:#666">Reply to this email to write to ${escape(lead.name)}.</p>`,
  };
}
