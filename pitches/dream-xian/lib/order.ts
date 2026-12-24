"use client";

import { useSyncExternalStore } from "react";
import type { Order } from "./content";

let order: Order = {}, people = 2;
const EMPTY: Order = {}, subs = new Set<() => void>(), on = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const tell = () => subs.forEach((f) => f());
export const add = (key: string, n: number) => { order = { ...order, [key]: Math.max(0, Math.min(20, (order[key] ?? 0) + n)) }; tell(); };
export const seat = (n: number) => { people = Math.max(1, Math.min(70, people + n)); tell(); };
export const useOrder = () => useSyncExternalStore(on, () => order, () => EMPTY);
export const usePeople = () => useSyncExternalStore(on, () => people, () => 2);
