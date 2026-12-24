"use client";

import { useSyncExternalStore } from "react";
import { N } from "./content";

/** How far the table has been turned, counted in plates. It never stops at an end, so 9 is the same place as 0. */
export const turn = { at: 0, to: 0, speed: 0, held: false, mx: 0, my: 0 };
export const STEP = (Math.PI * 2) / N;
const mod = (n: number) => ((Math.round(n) % N) + N) % N;
const subs = new Set<() => void>();
let front = 0;
const on = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useFront = () => useSyncExternalStore(on, () => front, () => 0);
const settle = () => { const f = mod(turn.held ? turn.at : turn.to); if (f !== front) { front = f; subs.forEach((s) => s()); } };

export const by = (n: number) => { turn.to = Math.round(turn.to) + n; settle(); };
/** Turns the short way round to a plate. */
export const go = (i: number) => { const d = mod(i - mod(turn.to)); by(d > N / 2 ? d - N : d); };
export const drop = () => { turn.held = false; turn.to = Math.round(turn.at + turn.speed * 0.22); settle(); };

/** A heavy table: it leans into the turn and comes to rest without bouncing. */
export function spin(dt: number, calm: boolean) {
  if (turn.held) return settle();
  if (calm) { turn.at = turn.to; turn.speed = 0; return; }
  let left = Math.min(dt, 0.1);
  while (left > 0) {
    const d = Math.min(left, 1 / 120), W = 6.2;
    turn.speed += (W * W * (turn.to - turn.at) - 2 * W * turn.speed) * d;
    turn.at += turn.speed * d; left -= d;
  }
  if (Math.abs(turn.to - turn.at) < 1e-4 && Math.abs(turn.speed) < 1e-3) { turn.at = turn.to; turn.speed = 0; }
}
