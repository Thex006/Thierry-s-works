"use client";

import { useSyncExternalStore } from "react";
import type { Tray } from "./content";

/** The plates a visitor has taken. The belt listens for wishes made with the price buttons. */
let tray: Tray = [];
const EMPTY: Tray = [];
const subs = new Set<() => void>(), wishes = new Set<(i: number) => boolean>();
const tell = () => subs.forEach((f) => f());
export const MAX = 24;
export const take = (i: number) => { if (tray.length < MAX) { tray = [...tray, i]; tell(); } };
export const putBack = (i: number) => { const k = tray.lastIndexOf(i); if (k >= 0) { tray = tray.filter((_, j) => j !== k); tell(); } };
export const getTray = () => tray;
const on = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useTray = () => useSyncExternalStore(on, () => tray, () => EMPTY);
export const onWish = (f: (i: number) => boolean) => { wishes.add(f); return () => { wishes.delete(f); }; };
/** Takes the nearest plate of this colour off the belt, or adds one straight away if none is passing. */
export const wish = (i: number) => { for (const f of wishes) if (f(i)) return; take(i); };
