/** Written by the page, read inside the drawing loop. */
export const stage = { mx: 0, my: 0, run: 0 };
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => { const x = clamp01(v); return x * x * (3 - 2 * x); };
/** How much of the scene fits in the picture, in decimetres, and how far up the belt runs. */
export const VIEW = { tall: 4.5, across: 3.5, foot: 0.262 };
/** Moves the belt on by one frame. */
export function step(dt: number, drift: boolean) { if (drift) stage.run -= Math.min(dt, 0.1) * 0.42; }
