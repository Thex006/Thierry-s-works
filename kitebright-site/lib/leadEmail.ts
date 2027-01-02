import type { Lead } from "./lead.ts";

const LANGUAGE = { hu: "Hungarian", ro: "Romanian", pl: "Polish", de: "German", fr: "French", es: "Spanish", it: "Italian", pt: "Portuguese", en: "English" };
const METHOD = { phone: "Phone call", email: "Email", video: "Video call" };
const TIME = { any: "Any time", morning: "Morning", afternoon: "Afternoon", evening: "Evening" };

/** The message Kitebright receives. Plain text, because Gmail files styled mail under Promotions. Replying to it writes to the person who asked. */
export function leadEmail(lead: Lead) {
  const rows: [string, string][] = [
    ["Contact by", METHOD[lead.method]],
    ...(lead.method === "email" ? [] : ([["Best time", TIME[lead.time]]] as [string, string][])),
    ["Name", lead.name],
    ["Phone", lead.phone || "Not given"],
    ["Email", lead.email],
    ["Company or website", lead.company || "Not given"],
    ["Language", LANGUAGE[lead.lang]],
    ...Object.entries(lead.campaign),
  ];
  return {
    subject: `New enquiry: ${lead.name}, ${METHOD[lead.method].toLowerCase()}`,
    text: `${rows.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\nReply to this email to write to ${lead.name}.`,
  };
}
