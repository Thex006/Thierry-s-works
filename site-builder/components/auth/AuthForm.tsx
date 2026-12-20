"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";

export function AuthForm({ mode, next }: { mode: "signup" | "login"; next: string }) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/app";

  return (
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr(null);
        const data = Object.fromEntries(new FormData(e.currentTarget));
        const res = await fetch(`/api/auth/${mode}`, { method: "POST", body: JSON.stringify(data), headers: { "content-type": "application/json" } });
        if (res.ok) {
          router.push(safeNext);
          router.refresh();
        } else {
          setErr((await res.json()).error ?? "Something went wrong");
          setBusy(false);
        }
      }}
    >
      {mode === "signup" && (
        <label className="grid gap-2 text-sm font-semibold">
          Your name
          <input name="name" required autoComplete="name" className="field font-normal" placeholder="Anna Kovacs" />
        </label>
      )}
      <label className="grid gap-2 text-sm font-semibold">
        Email
        <input name="email" type="email" required autoComplete="email" className="field font-normal" placeholder="you@yourbusiness.example" />
      </label>
      <label className="grid gap-2 text-sm font-semibold">
        Password
        <input name="password" type="password" required minLength={mode === "signup" ? 8 : 1} autoComplete={mode === "signup" ? "new-password" : "current-password"} className="field font-normal" placeholder={mode === "signup" ? "At least 8 characters" : ""} />
      </label>
      {err && <p role="alert" className="rounded-xl bg-[#fff0ef] px-4 py-3 text-sm text-[#b42318]">{err}</p>}
      <button disabled={busy} className="btn btn-primary mt-2 w-full disabled:opacity-60">
        {busy ? "One moment" : mode === "signup" ? "Create my account" : "Log in"} {!busy && <ArrowRight size={18} weight="bold" />}
      </button>
      <p className="text-center text-sm text-ink-3">
        {mode === "signup" ? (
          <>Already have an account? <Link className="font-semibold text-ink underline-offset-4 hover:underline" href={`/login?next=${encodeURIComponent(safeNext)}`}>Log in</Link></>
        ) : (
          <>New to Plinth? <Link className="font-semibold text-ink underline-offset-4 hover:underline" href={`/signup?next=${encodeURIComponent(safeNext)}`}>Start free</Link></>
        )}
      </p>
    </form>
  );
}
