/** The kite from the Kitebright logo, drawn so it stays sharp at any size. */
export function KiteMark({ className, dark = false }: { className?: string; dark?: boolean }) {
  const spar = dark ? "#191a36" : "#fff8ea";
  return (
    <svg viewBox="-160 -210 320 540" className={className} aria-hidden="true">
      <path d="M0-202-151 0H0Z" fill="#ffe28a" />
      <path d="M0-202 151 0H0Z" fill="#ffc857" />
      <path d="M-151 0H0v258Z" fill="#e07a52" />
      <path d="M151 0H0v258Z" fill="#c35f40" />
      {dark && <path d="M0-202-151 0 0 258 151 0Z" fill="none" stroke={spar} strokeWidth="14" strokeLinejoin="round" />}
      <path d="M0-202V258M-151 0H151" stroke={spar} strokeWidth={dark ? 12 : 9} />
      <path d="M0 258c60 20 40 50 10 64" fill="none" stroke="currentColor" strokeWidth="9" />
    </svg>
  );
}

export function Wordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <KiteMark className="h-10 w-auto" dark={dark} />
      <span className="title-2 !font-semibold tracking-tight">Kitebright Studio</span>
    </span>
  );
}
