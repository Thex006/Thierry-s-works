import assert from "node:assert/strict";
import test from "node:test";
import { checkLead, readCampaign, validPhone } from "../lib/lead.ts";
import { redirectFor } from "../lib/lang.ts";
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

test("keeps typed line breaks out of the email", () => {
  const result = checkLead({ ...good, name: "A\r\nBcc: x@example.com <b>", company: "<script>" });
  assert.ok(result.ok);
  const mail = leadEmail(result.lead);
  assert.ok(!/[\r\n]/.test(mail.subject));
  assert.ok(!/^Bcc:/m.test(mail.text));
});

test("keeps only known campaign parameters", () => {
  assert.deepEqual(readCampaign("?utm_source=facebook&fbclid=abc&x=1"), { utm_source: "facebook" });
});

test("names the visitor's language in the email", () => {
  const result = checkLead({ ...good, lang: "ro" });
  assert.ok(result.ok);
  assert.match(leadEmail(result.lead).text, /^Language: Romanian$/m);
});

const SITE = "https://www.kitebrightstudio.site";
test("opens the site in the language of the visitor's country", () => {
  assert.equal(redirectFor(`${SITE}/?utm_source=facebook`, "RO", "en-GB", null), "/ro?utm_source=facebook");
  assert.equal(redirectFor(`${SITE}/`, "PL", "en", null), "/pl");
  assert.equal(redirectFor(`${SITE}/privacy`, "HU", null, null), "/hu/privacy");
  assert.equal(redirectFor(`${SITE}/`, "GB", "hu-HU,hu;q=0.9,en;q=0.8", null), "/hu");
  assert.equal(redirectFor(`${SITE}/`, "SE", "sv,en;q=0.8", null), "/en");
  assert.equal(redirectFor(`${SITE}/`, "MX", "en", null), "/es");
  assert.equal(redirectFor(`${SITE}/`, "BE", "fr-BE,nl;q=0.8", null), "/fr");
  assert.equal(redirectFor(`${SITE}/en`, "AT", "en", null), "/de");
  assert.equal(redirectFor(`${SITE}/`, null, null, null), "/en");
});

test("moves ad visitors on from the English page, but keeps a choice of English", () => {
  assert.equal(redirectFor(`${SITE}/en?utm_source=fb`, "RO", "ro", "https://l.facebook.com/"), "/ro?utm_source=fb");
  assert.equal(redirectFor(`${SITE}/en?lang=en`, "RO", "ro", null), null);
  assert.equal(redirectFor(`${SITE}/en`, "RO", "ro", `${SITE}/en/privacy`), null);
  assert.equal(redirectFor(`${SITE}/en`, "GB", "ro", null), null);
});

test("leaves a chosen language alone", () => {
  for (const path of ["/hu?utm_source=google", "/ro", "/pl/privacy", "/en/privacy"]) assert.equal(redirectFor(SITE + path, "RO", "en", null), null);
});
