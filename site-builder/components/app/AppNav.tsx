"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Browsers, CreditCard, Tray, SquaresFour, SignOut } from "@phosphor-icons/react";
import { Logo } from "@/components/marketing/Logo";

export function AppNav({ name, plan, unread }: { name: string; plan: string; unread: number }) {
  const path = usePathname();
  const items = [
    { href: "/app", label: "Sites", icon: Browsers, on: path === "/app" || path.startsWith("/app/new") },
    { href: "/app/inbox", label: "Inbox", icon: Tray, on: path.startsWith("/app/inbox"), count: unread },
    { href: "/app/billing", label: "Plan and billing", icon: CreditCard, on: path.startsWith("/app/billing") },
    { href: "/templates", label: "Templates", icon: SquaresFour, on: false },
  ];
  return (
    <aside className="flex flex-col border-b border-line bg-white px-4 py-4 md:sticky md:top-0 md:h-[100svh] md:border-b-0 md:border-r md:px-5 md:py-6">
      <div className="flex items-center justify-between">
        <Link href="/" aria-label="Plinth home"><Logo /></Link>
        <span className="rounded-full bg-cobalt-tint px-3 py-1 text-xs font-semibold text-cobalt md:hidden">{plan}</span>
      </div>
      <nav className="no-scrollbar mt-4 flex gap-1 overflow-x-auto md:mt-10 md:flex-col">
        {items.map(({ href, label, icon: Icon, on, count }) => (
          <Link key={href} href={href} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors ${on ? "bg-porcelain font-semibold text-ink" : "text-ink-2 hover:bg-porcelain"}`}>
            <Icon size={20} weight={on ? "fill" : "regular"} />
            {label}
            {!!count && <span className="ml-auto rounded-full bg-cobalt px-2 py-0.5 text-xs font-semibold text-white">{count}</span>}
          </Link>
        ))}
      </nav>
      <div className="mt-auto hidden md:block">
        <div className="rounded-2xl bg-porcelain p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-3">Plan</p>
          <p className="mt-1 text-lg font-semibold">{plan}</p>
          {plan === "Sketch" && <Link href="/pricing" className="btn btn-primary btn-sm mt-3 w-full">Upgrade to publish</Link>}
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-sm font-semibold text-white">{name.slice(0, 1).toUpperCase()}</span>
            <span className="truncate text-sm font-semibold">{name}</span>
          </div>
          <form action="/api/auth/logout" method="post">
            <button aria-label="Log out" title="Log out" className="grid h-9 w-9 place-items-center rounded-full text-ink-3 hover:bg-porcelain hover:text-ink"><SignOut size={18} /></button>
          </form>
        </div>
      </div>
    </aside>
  );
}
