import Link from "next/link";
import { Logo } from "@/components/marketing/Logo";

export default function NotFound() {
  return (
    <div className="grid min-h-[100svh] place-items-center px-6 text-center">
      <div>
        <Link href="/" aria-label="Plinth home"><Logo /></Link>
        <p className="mt-16 text-[120px] font-semibold leading-none tracking-[-0.05em] text-cobalt md:text-[200px]">404</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">This page is not on the plinth</h1>
        <p className="mt-3 text-ink-2">It may have been unpublished or moved.</p>
        <Link href="/" className="btn btn-primary mt-8">Back to Plinth</Link>
      </div>
    </div>
  );
}
