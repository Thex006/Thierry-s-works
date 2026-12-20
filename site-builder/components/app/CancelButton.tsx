"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CancelButton({ canceling }: { canceling: boolean }) {
  const router = useRouter();
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const go = async (resume: boolean) => {
    setBusy(true);
    await fetch("/api/billing/cancel", { method: "POST", body: JSON.stringify({ resume }), headers: { "content-type": "application/json" } });
    router.refresh();
    setBusy(false);
    setAsk(false);
  };
  if (canceling) return <button disabled={busy} onClick={() => go(true)} className="btn btn-ink btn-sm">Keep my plan</button>;
  if (!ask) return <button onClick={() => setAsk(true)} className="btn btn-ghost btn-sm">Cancel plan</button>;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-ink-2">Your sites stay live until the period ends.</span>
      <button disabled={busy} onClick={() => go(false)} className="btn btn-sm bg-[#b42318] text-white">Confirm cancel</button>
      <button onClick={() => setAsk(false)} className="btn btn-ghost btn-sm">Never mind</button>
    </div>
  );
}
