import assert from "node:assert/strict";
import test from "node:test";
import { checkLead, readCampaign, validPhone } from "../lib/lead.ts";
import { leadEmail } from "../lib/leadEmail.ts";

const good = { lang: "hu", method: "phone", time: "morning", name: "Teszt Elek", email: "elek@example.com", phone: "+36 30 123 4567", company: "Teszt Kft", consent: true };

test("accepts a complete enquiry", () => {
  const result = checkLead(good);
  assert.ok(result.ok);
  assert.equal(result.lead.time, "morning");
});

test("needs a phone for calls and video, not for email", () => {
  assert.deepEqual(checkLead({ ...good, phone: "" }), { ok: false, errors: ["phone"] });
  assert.deepEqual(checkLead({ ...good, phone: "", method: "video" }), { ok: false, errors: ["phone"] });
  assert.ok(checkLead({ ...good, phone: "", method: "email" }).ok);
});

test("rejects a wrong phone even when email is preferred", () => {
  assert.deepEqual(checkLead({ ...good, phone: "abc", method: "email" }), { ok: false, errors: ["phone"] });
});

test("needs consent to be exactly true", () => {
  assert.deepEqual(checkLead({ ...good, consent: "yes" }), { ok: false, errors: ["consent"] });
});

test("reports every empty field", () => {
  assert.deepEqual(checkLead({}), { ok: false, errors: ["name", "email", "phone", "consent"] });
});

test("reads Hungarian and British numbers", () => {
  for (const n of ["06 30 123 4567", "+36301234567", "020 7946 0000", "(42) 123-456"]) assert.ok(validPhone(n), n);
  assert.ok(!validPhone("123"));
});

test("keeps line breaks and markup out of the email", () => {
  const result = checkLead({ ...good, name: "A\r\nBcc: x@example.com <b>", company: "<script>" });
  assert.ok(result.ok);
  const mail = leadEmail(result.lead);
  assert.ok(!/[\r\n]/.test(mail.subject));
  assert.ok(!mail.html.includes("<script>"));
});

test("keeps only known campaign parameters", () => {
  assert.deepEqual(readCampaign("?utm_source=facebook&fbclid=abc&x=1"), { utm_source: "facebook" });
});
