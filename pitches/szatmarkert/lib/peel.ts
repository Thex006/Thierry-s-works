/** One long strip of peel: how it lies on the apple, how it hangs, and how the page scroll maps to both. */

/** The strip starts and ends at these angles down from the stem. */
export const P0 = 0.44, P1 = 2.7;
/** Thickness of the peel, in apple radii. */
export const SKIN = 0.034;
const ROUND = 64, DOWN = 32, TAU = Math.PI * 2;

export type Shape = { v: number; i: number; lo: number[]; hi: number[]; r: number[] };
export type Fit = { R: number; ax: number; ay: number; pitch: number; strips: number; from: number; reach: number };

/** Sizes everything for one window: apple radius and place, turns of peel, pixels of page per turn. */
export function fit(w: number, h: number, page: number): Fit {
  const phone = w < 700;
  const R = phone ? Math.min(w * 0.17, h * 0.13) : Math.min(h * 0.27, w * 0.15);
  const ax = phone ? w - R * 0.72 : w * 0.73, ay = phone ? h * 0.66 : h * 0.56;
  const range = Math.max(1, page - h);
  const turns = Math.max(5, Math.min(11, Math.round((range + ay) / (R * 3.5) + 0.7)));
  const pitch = (range + ay) / (turns - 0.7);
  return { R, ax, ay, pitch, strips: turns + 1, from: ay / pitch + 0.7, reach: (ay + R) / pitch + 0.75 };
}
export const cutAt = (f: Fit, scroll: number) => Math.min(f.strips - 1, f.from + Math.max(0, scroll) / f.pitch);

const ease = (x: number) => { const t = x < 0 ? 0 : x > 1 ? 1 : x; return t * t * (3 - 2 * t); };
/** Turns of peel that already hang free, `d` turns after the knife. */
const LIFT = 0.34;
const free = (d: number) => { const q = Math.max(0, d) / LIFT; return q < 1 ? LIFT * (q * q * q - (q * q * q * q) / 2) : d - LIFT / 2; };

export const RINGS = 168, SIDE = 5;
const RING = SIDE * 2 + 4;
/** The peel lies along 0.8 turns in the air for each turn on the apple, so the apple slowly turns as it drops. */
export const CURL = 0.8;

export function ribbonIndex() {
  const skin: number[] = [], flesh: number[] = [];
  const quad = (out: number[], a: number, b: number) => { for (let r = 0; r < RINGS - 1; r++) { const o = r * RING, n = o + RING; out.push(o + a, o + b, n + a, n + a, o + b, n + b); } };
  for (let j = 0; j < SIDE - 1; j++) { quad(skin, j, j + 1); quad(flesh, SIDE + j + 1, SIDE + j); }
  quad(flesh, SIDE * 2 + 1, SIDE * 2); quad(flesh, SIDE * 2 + 2, SIDE * 2 + 3);
  return { index: [...skin, ...flesh], skin: skin.length, flesh: flesh.length, count: RINGS * RING };
}

type Out = { pos: Float32Array; nor: Float32Array; uv: Float32Array };
/** Turns behind the knife for each ring: closer together near it, where the peel bends most, and the first one tucked under the skin. */
const along = (r: number, len: number, still: boolean) => { const t = r / (RINGS - 1); return still ? t * len : r ? len * (0.55 * t + 0.45 * t * t) : -0.012; };
const C = new Float32Array(RINGS * 3), N = new Float32Array(RINGS * 3);

/**
 * Writes the hanging peel into the buffers. `cut` is where the knife is, in turns, `face` the direction it faces,
 * `drop` how many radii the peel climbs per turn. With `still` the strip repeats exactly, for the 2D pictures.
 */
export function writeRibbon(o: Out, s: Shape, strips: number, cut: number, face: number, drop: number, reach: number, still = false) {
  const len = still ? reach : Math.min(cut, reach), curl = still ? 1 : CURL;
  const radius = (phi: number, a: number) => {
    const x = ((((a / TAU + 0.5) % 1) + 1) % 1) * ROUND, y = Math.min(DOWN - 0.001, (phi / Math.PI) * DOWN);
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, k = (i + 1) % ROUND, r = s.r;
    return ((r[j * ROUND + (i % ROUND)] * (1 - u) + r[j * ROUND + k] * u) * (1 - v) + (r[(j + 1) * ROUND + (i % ROUND)] * (1 - u) + r[(j + 1) * ROUND + k] * u) * v) / 1000;
  };
  const span = (P1 - P0) / strips, half = span * 0.5;
  const at = (q: number) => (still ? 0.45 : (q + 0.5) / strips);
  for (let r = 0; r < RINGS; r++) {
    const d = along(r, len, still), q = cut - d, g = still ? d : free(d), hang = still ? 1 : ease(d / 0.3);
    const phi = P0 + at(q) * (P1 - P0), local = TAU * (q - Math.floor(q)), rad = radius(phi, local) - (d < 0 ? 0.012 : 0);
    const wob = still ? 0.03 * Math.sin(TAU * q) : 0.05 * Math.sin(q * 4.1 + 1) + 0.035 * Math.sin(q * 9.7);
    const y = still ? drop * (d - len / 2) : rad * Math.cos(phi) + drop * g;
    const body = Math.abs(y) < 1 ? Math.sqrt(1 - y * y) + 0.07 : 0, loose = 0.88 + wob;
    const wide = (body + loose + Math.sqrt((body - loose) ** 2 + 0.012)) / 2;
    const lay = rad * Math.sin(phi) * (1 - hang) + (still ? loose : wide) * hang + (still ? 0 : 0.05 * ease(d / 0.07) * (1 - hang));
    const a = face - TAU * (d + (curl - 1) * g);
    C[r * 3] = lay * Math.cos(a); C[r * 3 + 1] = y; C[r * 3 + 2] = lay * Math.sin(a);
    // which way the skin faces: like the apple at first, then outwards with a lazy twist
    const lean = Math.cos(phi) * (1 - hang) + hang * (still ? 0.16 * Math.sin(TAU * q + 1) : 0.2 * Math.sin(q * 5.3) + 0.08), up = Math.sqrt(1 - lean * lean);
    N[r * 3] = up * Math.cos(a); N[r * 3 + 1] = lean; N[r * 3 + 2] = up * Math.sin(a);
  }
  let long = 0;
  for (let r = 0; r < RINGS; r++) {
    const p = Math.max(0, r - 1) * 3, n = Math.min(RINGS - 1, r + 1) * 3, c = r * 3;
    let tx = C[n] - C[p], ty = C[n + 1] - C[p + 1], tz = C[n + 2] - C[p + 2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
    if (r) long += Math.hypot(C[c] - C[c - 3], C[c + 1] - C[c - 2], C[c + 2] - C[c - 1]);
    let wx = ty * N[c + 2] - tz * N[c + 1], wy = tz * N[c] - tx * N[c + 2], wz = tx * N[c + 1] - ty * N[c]; const wl = (Math.hypot(wx, wy, wz) || 1) * (wy > 0 ? -1 : 1); wx /= wl; wy /= wl; wz /= wl;
    let nx = wy * tz - wz * ty, ny = wz * tx - wx * tz, nz = wx * ty - wy * tx; if (nx * N[c] + ny * N[c + 1] + nz * N[c + 2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const q = cut - along(r, len, still);
    const put = (k: number, e: number, depth: number, ax: number, ay: number, az: number, u: number, v: number) => {
      const i = (r * RING + k) * 3, m = (r * RING + k) * 2, off = e * half;
      o.pos[i] = C[c] + wx * off + nx * depth; o.pos[i + 1] = C[c + 1] + wy * off + ny * depth; o.pos[i + 2] = C[c + 2] + wz * off + nz * depth;
      o.nor[i] = ax; o.nor[i + 1] = ay; o.nor[i + 2] = az; o.uv[m] = u; o.uv[m + 1] = v;
    };
    for (let j = 0; j < SIDE; j++) {
      const e = (j / (SIDE - 1)) * 2 - 1, bow = -0.12 * half * e * e, thick = SKIN * (1 - 0.6 * e * e * e * e), b = e * 0.24;
      const phi = P0 + (at(q) + (e * 0.5) / strips) * (P1 - P0);
      put(j, e, bow, nx + wx * b, ny + wy * b, nz + wz * b, q + 0.5, 1 - phi / Math.PI);
      put(SIDE + j, e, bow - thick, -nx + wx * b, -ny + wy * b, -nz + wz * b, long * 0.9, 0.5 + e * half * 0.9);
      if (j === 0 || j === SIDE - 1) { const k = SIDE * 2 + (j ? 2 : 0), g = j ? 1 : -1; put(k, e, bow, wx * g, wy * g, wz * g, long * 0.9, 0.1); put(k + 1, e, bow - thick, wx * g, wy * g, wz * g, long * 0.9, 0.14); }
    }
  }
}
