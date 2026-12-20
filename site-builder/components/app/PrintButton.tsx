"use client";

import { Printer } from "@phosphor-icons/react";

export function PrintButton() {
  return <button onClick={() => window.print()} className="btn btn-ghost btn-sm"><Printer size={16} /> Print or save as PDF</button>;
}
