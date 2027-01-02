"use client";

import { EnvelopeSimpleIcon, PhoneIcon, VideoCameraIcon } from "@phosphor-icons/react";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import type { Copy } from "@/lib/copy";
import type { Lang } from "@/lib/lang";
import { checkLead, METHODS, readCampaign, TIMES, validPhone, type Field, type Method } from "@/lib/lead";
import { SITE } from "@/lib/site";
import { KiteMark } from "./Logo";

const ICONS = { phone: PhoneIcon, email: EnvelopeSimpleIcon, video: VideoCameraIcon };
const BOWS = ["#ffc857", "#e07a52", "#6ab0ff"];
type Values = Record<"name" | "email" | "phone" | "company", string>;
type Status = "idle" | "sending" | "done" | "failed" | "rate";

/** The kite's tail along the top of the card. A bow is tied on for each detail filled in. */
function Tail({ tied }: { tied: boolean[] }) {
  return (
    <svg viewBox="0 0 260 32" className="h-8 w-[260px] max-w-full" aria-hidden="true">
      <path d="M0 16c30-18 58-18 87 0s58 18 87 0 58-18 86 0" fill="none" stroke="#c9c8dc" strokeWidth="2" />
      {tied.map((on, i) => (
        <g key={i} transform={`translate(${43 + i * 87} ${i === 1 ? 29 : 3})`}>
          <path
            d="M0 0-11-7V7L11-7V7Z"
            fill={BOWS[i]}
            style={{ transform: on ? "scale(1)" : "scale(0)", transition: "transform 500ms cubic-bezier(0.22,1,0.36,1)" }}
          />
        </g>
      ))}
    </svg>
  );
}

export function LeadForm({ copy, lang }: { copy: Copy["form"]; lang: Lang }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [method, setMethod] = useState<Method>("phone");
  const [values, setValues] = useState<Values>({ name: "", email: "", phone: "", company: "" });
  const [errors, setErrors] = useState<Field[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const thanks = useRef<HTMLDivElement>(null);

  // The thank you card is shorter than the form, so on a phone it would end up above the screen.
  useEffect(() => {
    if (status !== "done") return;
    thanks.current?.focus({ preventScroll: true });
    thanks.current?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [status]);

  const phoneNeeded = method !== "email";
  const target = method === "phone" ? values.phone : values.email;

  const set = (key: keyof Values, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => e.filter((field) => field !== key));
  };

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const data = new FormData(event.currentTarget);
    const payload = {
      ...values,
      lang,
      method,
      time: data.get("time") ?? "any",
      consent: data.get("consent") === "yes",
      fax: data.get("fax"),
      campaign: readCampaign(window.location.search),
    };
    const check = checkLead(payload);
    if (!check.ok) {
      setErrors(check.errors);
      form.current?.querySelector<HTMLInputElement>(`[name="${check.errors[0]}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      setStatus(response.ok ? "done" : response.status === 429 ? "rate" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "done") {
    return (
      <div ref={thanks} tabIndex={-1} className="rounded-3xl bg-night p-6 text-white outline-none sm:p-8" role="status">
        <KiteMark className="lift h-40 w-auto text-mist" />
        <p className="heading-3 mt-6">{copy.doneTitle}</p>
        <p className="lead mt-3 text-mist">{copy.done[method]}</p>
        <p className="title-2 break-words">{target}</p>
        <button type="button" onClick={() => setStatus("idle")} className="link body-3 mt-6 min-h-11">{copy.again}</button>
      </div>
    );
  }

  const error = (field: Field) =>
    errors.includes(field) && <p id={`${id}-${field}-error`} className="body-6 mt-1 text-sun">{copy.errors[field]}</p>;

  const invalid = (field: string) => (errors as string[]).includes(field);

  const input = (field: keyof Values, props: { type: string; autoComplete: string; required: boolean }) => (
    <div>
      <label htmlFor={`${id}-${field}`} className="title-4 mb-1 block">
        {copy.labels[field]}
        {!props.required && <span className="font-normal text-mist">{`, ${copy.optional}`}</span>}
      </label>
      <input
        id={`${id}-${field}`}
        name={field}
        className="field"
        type={props.type}
        autoComplete={props.autoComplete}
        aria-required={props.required}
        value={values[field]}
        onChange={(e) => set(field, e.target.value)}
        aria-invalid={invalid(field)}
        aria-describedby={invalid(field) ? `${id}-${field}-error` : undefined}
      />
      {field !== "company" && error(field)}
    </div>
  );

  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(copy.title)}&body=${encodeURIComponent(
    [values.name, values.phone, values.email, values.company].filter(Boolean).join("\n"),
  )}`;

  return (
    <form ref={form} onSubmit={send} noValidate className="rounded-3xl bg-night p-5 text-white sm:p-8" data-lead-form>
      <Tail tied={[values.name.trim().length > 1, values.email.includes("@") && values.email.includes("."), validPhone(values.phone)]} />
      <p className="heading-6 mt-2 lg:!text-2xl">{copy.title}</p>

      <fieldset className="mt-4">
        <legend className="title-4 mb-2">{copy.method}</legend>
        <div className="flex flex-wrap gap-2">
          {METHODS.map((m) => {
            const Icon = ICONS[m];
            return (
              <label key={m} className="choice title-4">
                <input type="radio" name="method" value={m} checked={method === m} onChange={() => { setMethod(m); setErrors((e) => e.filter((f) => f !== "phone")); }} className="absolute size-px opacity-0" />
                <Icon size={20} aria-hidden="true" />
                {copy.methods[m]}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {input("name", { type: "text", autoComplete: "name", required: true })}
        {input("phone", { type: "tel", autoComplete: "tel", required: phoneNeeded })}
        {input("email", { type: "email", autoComplete: "email", required: true })}
        {input("company", { type: "text", autoComplete: "organization", required: false })}
      </div>

      {phoneNeeded && (
        <fieldset className="mt-4">
          <legend className="title-4 mb-2">{copy.time}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {TIMES.map((t) => (
              <label key={t} className="choice title-4 !px-2">
                <input type="radio" name="time" value={t} defaultChecked={t === "any"} className="absolute size-px opacity-0" />
                {copy.times[t]}
              </label>
            ))}
          </div>
          {copy.callNote && <p className="body-6 mt-2 text-mist">{copy.callNote}</p>}
        </fieldset>
      )}

      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>Fax<input name="fax" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <div className="mt-4 flex items-start gap-3">
        <input
          id={`${id}-consent`}
          type="checkbox"
          name="consent"
          value="yes"
          aria-invalid={errors.includes("consent")}
          aria-describedby={errors.includes("consent") ? `${id}-consent-error` : undefined}
          onChange={() => setErrors((e) => e.filter((f) => f !== "consent"))}
          className="mt-0.5 size-6 shrink-0 accent-sun"
        />
        <div>
          <label htmlFor={`${id}-consent`} className="body-6 text-mist">
            {copy.consentBefore}
            <a href={`/${lang}/privacy`} target="_blank" className="link !inline text-white">{copy.consentLink}</a>
            {copy.consentAfter}
          </label>
          {error("consent")}
        </div>
      </div>

      <button type="submit" className="btn btn-sun button-md mt-4 w-full" aria-disabled={status === "sending"}>
        {status === "sending" ? copy.sending : copy.send[method]}
      </button>
      <div role="alert">
        {(status === "failed" || status === "rate") && (
          <p className="body-3 mt-3 text-sun">
            {status === "rate" ? copy.rate : copy.failed} <a className="link text-white" href={mailto}>{copy.writeUs}</a>
          </p>
        )}
      </div>
    </form>
  );
}
