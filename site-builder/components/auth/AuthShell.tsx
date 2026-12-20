import Link from "next/link";
import { Logo } from "@/components/marketing/Logo";

export function AuthShell({ title, sub, photo, children }: { title: string; sub: string; photo: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[100svh] lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 md:px-16">
        <Link href="/" aria-label="Plinth home"><Logo /></Link>
        <div className="mx-auto my-auto w-full max-w-[400px] py-16">
          <h1 data-enter className="text-[40px] font-semibold leading-[1.02] tracking-[-0.03em]">{title}</h1>
          <p data-enter style={{ ["--d" as string]: "80ms" }} className="mt-3 text-ink-2">{sub}</p>
          <div data-enter style={{ ["--d" as string]: "160ms" }} className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative hidden p-4 lg:block">
        <div className="relative h-full overflow-hidden rounded-[28px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute bottom-6 left-6 right-6 rounded-[20px] bg-white/90 p-5 backdrop-blur">
            <p className="text-lg font-semibold">Free while you build</p>
            <p className="mt-1 text-sm text-ink-2">Every template, the full editor and phone preview. Pay only when you publish.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
