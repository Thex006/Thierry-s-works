"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Eye, PencilSimple, Trash } from "@phosphor-icons/react";
import { timeAgo } from "@/lib/time";

export type SiteRow = { id: string; name: string; slug: string; template: string; published: boolean; views: number; updated_at: string };

export function SiteCard({ s }: { s: SiteRow }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="lift group rounded-[24px] bg-white p-3 shadow-[inset_0_0_0_1px_var(--color-line)]">
      <Link href={`/editor/${s.id}`} className="zoom-img block aspect-[16/10] overflow-hidden rounded-[16px] bg-porcelain">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/shots/${s.template}.jpg`} alt="" className="h-full w-full object-cover object-top" />
      </Link>
      <div className="flex items-start justify-between gap-3 px-2 pb-1 pt-4">
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{s.name}</p>
          <p className="mt-1 flex items-center gap-2 text-sm text-ink-3">
            {s.published ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#138a4b]"><span className="h-2 w-2 rounded-full bg-[#21c26b]" />Live</span>
            ) : (
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ink-3" />Draft</span>
            )}
            <span>·</span>
            <span className="inline-flex items-center gap-1"><Eye size={14} /> {s.views}</span>
            <span>·</span>
            <span>Edited {timeAgo(s.updated_at)}</span>
          </p>
        </div>
      </div>
      <div className="flex gap-2 px-2 pb-2 pt-3">
        <Link href={`/editor/${s.id}`} className="btn btn-ink btn-sm flex-1"><PencilSimple size={16} /> Edit</Link>
        {s.published && <Link href={`/s/${s.slug}`} target="_blank" className="btn btn-ghost btn-sm"><ArrowUpRight size={16} /> Visit</Link>}
        {confirm ? (
          <button
            className="btn btn-sm bg-[#b42318] text-white"
            onClick={async () => {
              await fetch(`/api/sites/${s.id}`, { method: "DELETE" });
              router.refresh();
            }}
          >
            Delete for good
          </button>
        ) : (
          <button aria-label={`Delete ${s.name}`} className="btn btn-ghost btn-sm" onClick={() => setConfirm(true)} onBlur={() => setTimeout(() => setConfirm(false), 200)}><Trash size={16} /></button>
        )}
      </div>
    </div>
  );
}
