import { FOOT_BOX, LINES, RAMP } from "@/lib/foot";

/** The footprint with its lines of pressure. Drawn for the left foot, `right` turns it over. */
export function Foot({ right }: { right?: boolean }) {
  return <svg className="print" viewBox={FOOT_BOX} aria-hidden="true"><g transform={right ? "translate(232 0) scale(-1 1)" : undefined}>{LINES.map((d, i) => <path key={i} d={d} fill={RAMP[i]} fillRule="evenodd" />)}</g></svg>;
}
