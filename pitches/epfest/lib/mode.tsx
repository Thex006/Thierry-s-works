"use client";

import { now } from "./shade";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

export type Mode = "3d" | "2d";
type Ctx = { mode: Mode | null; note: string; choose: (m: Mode) => void; fallback: () => void };
const C = createContext<Ctx>({ mode: null, note: "", choose: () => {}, fallback: () => {} });
export const useMode = () => useContext(C);

function detect(): { mode: Mode; note: string } {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return { mode: "2d", note: "2D nézet, mert az eszközöd kevesebb mozgást kér" };
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return { mode: "2d", note: "2D nézet, mert az adattakarékos mód be van kapcsolva" };
  if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2) return { mode: "2d", note: "2D nézet, hogy ezen az eszközön is gyors legyen" };
  const c = document.createElement("canvas");
  const gl = c.getContext("webgl2");
  if (!gl) return { mode: "2d", note: "2D nézet, mert itt nem érhető el a 3D" };
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  return { mode: "3d", note: "" };
}

/** Opens the chosen version with a real page refresh, from the top. */
function reload(mode: Mode, slow = false) {
  history.scrollRestoration = "manual";
  const url = `${location.pathname}?view=${mode}${slow ? "&slow" : ""}&szin=${now().slice(1)}`;
  if (slow) location.replace(url);
  else location.assign(url);
}

/** Picks 3D or 2D for the device, lets the visitor override it, and drops to 2D if 3D runs slowly. */
export function ModeProvider({ children }: { children: React.ReactNode }) {
  const [s, set] = useState<{ mode: Mode | null; note: string; picked: boolean }>({ mode: null, note: "", picked: false });
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const view = q.get("view");
    if (view === "2d" || view === "3d") set({ mode: view, note: q.has("slow") ? "2D-re váltottunk, hogy simább legyen" : "", picked: true });
    else set({ ...detect(), picked: false });
  }, []);
  const choose = useCallback((m: Mode) => reload(m), []);
  const fallback = useCallback(() => { if (!s.picked && s.mode === "3d") reload("2d", true); }, [s.picked, s.mode]);
  useEffect(() => {
    if (s.mode) document.documentElement.dataset.view = s.mode;
  }, [s.mode]);
  return <C.Provider value={{ mode: s.mode, note: s.note, choose, fallback }}>{children}</C.Provider>;
}

export function ModeSwitch() {
  const { mode, note, choose } = useMode();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!note) return;
    setShow(true);
    const t = setTimeout(() => setShow(false), 6000);
    return () => clearTimeout(t);
  }, [note]);
  return (
    <div className="relative">
      <div className="mode-switch" role="group" aria-label="Az oldal megjelenítése">
        {(["3d", "2d"] as const).map((m) => (
          <button key={m} type="button" className="button-sm" aria-pressed={mode === m} onClick={() => choose(m)}>
            {m.toUpperCase()}
          </button>
        ))}
      </div>
      <p role="status" className={`mode-note caption-4 ${show && note ? "is-on" : ""}`}>{note}</p>
    </div>
  );
}
