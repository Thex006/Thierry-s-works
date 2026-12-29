/** The four pointed star of the 1950s. */
export default function Star({ className }: { className?: string }) {
  return <svg className={className ? `star ${className}` : "star"} viewBox="-50 -50 100 100" aria-hidden="true"><path d="M0-50Q3-3 32 0Q3 3 0 50Q-3 3-32 0Q-3-3 0-50Z" /><path d="M-15-15Q0-3 15-15Q3 0 15 15Q0 3-15 15Q-3 0-15-15Z" /></svg>;
}
