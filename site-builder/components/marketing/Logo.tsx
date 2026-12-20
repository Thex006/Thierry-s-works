export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[20px] font-bold tracking-tight ${className}`}>
      <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden>
        <rect width="64" height="64" rx="16" fill={light ? "#ffffff" : "#0b0c14"} />
        <rect x="14" y="38" width="36" height="10" rx="3" fill="#2f3dff" />
        <rect x="20" y="16" width="24" height="18" rx="3" fill={light ? "#0b0c14" : "#ffffff"} />
      </svg>
      Plinth
    </span>
  );
}
