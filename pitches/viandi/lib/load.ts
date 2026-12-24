import * as THREE from "three";

type Part = { v: number; i: number; at: number; lo: number[]; hi: number[]; uv?: 1; p?: number[] };
export type Meta = { items: string[]; max: number; floor: number; wheels: number[][]; strips: number[][]; ty: number; win: number[] };
export type Kit = { geo: Record<string, THREE.BufferGeometry>; meta: Meta; at: Record<string, number[]> };

/** Reads every shape from one file: places in 16 bits, the rest in 8. 1 = 10 cm, x along the belt, y up, z to the viewer. */
export async function load(): Promise<Kit> {
  const [meta, buf] = await Promise.all([fetch("/set/set.json").then((r) => r.json()), fetch("/set/set.bin").then((r) => r.arrayBuffer())]);
  const geo: Kit["geo"] = {}, at: Kit["at"] = {};
  for (const [name, s] of Object.entries(meta as Record<string, Part>)) {
    if (!s.lo) continue;
    let o = s.at;
    const take = (n: number) => { const a = o; o += (n + 3) & ~3; return a; };
    const g = new THREE.BufferGeometry(), q = new Uint16Array(buf, take(s.v * 6), s.v * 3), pos = new Float32Array(s.v * 3);
    for (let i = 0; i < q.length; i++) pos[i] = s.lo[i % 3] + (q[i] / 65535) * (s.hi[i % 3] - s.lo[i % 3]);
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(buf, take(s.v * 4), s.v * 4), 4, true));
    if (s.p) { g.setAttribute("aStop", new THREE.BufferAttribute(new Uint8Array(buf, take(s.v * 4), s.v * 4), 4, true)); at[name] = s.p; }
    else {
      g.setAttribute("aCol", new THREE.BufferAttribute(new Uint8Array(buf, take(s.v * 4), s.v * 4), 4, true));
      g.setAttribute("aSkin", new THREE.BufferAttribute(new Uint8Array(buf, take(s.v * 4), s.v * 4), 4, true));
    }
    if (s.uv) g.setAttribute("aUv", new THREE.BufferAttribute(new Uint16Array(buf, take(s.v * 4), s.v * 2), 2, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o, s.i), 1));
    g.computeBoundingSphere();
    geo[name] = g;
  }
  return { geo, meta, at };
}

/** The photographed airport hall, bent over the floor and the walls so it moves the right way when the camera travels. */
export function hall(floor: number) {
  const NX = 60, H = 16, R = 112, up: number[] = [], pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let e = 38; e > 1; e -= 3) up.push(e);
  for (let e = 1; e > -14; e -= 0.4) up.push(e);
  for (let e = -14; e >= -72; e -= 2) up.push(e);
  up.forEach((e) => {
    const t = (e * Math.PI) / 180, k = Math.min(R / Math.cos(t), t < 0 ? H / Math.sin(-t) : Infinity); // the floor ends where the check-in desks stand
    for (let i = 0; i <= NX; i++) {
      const a = ((i / NX) * 200 - 100) * (Math.PI / 180);
      pos.push(9 + Math.sin(a) * Math.cos(t) * k, floor + H + Math.sin(t) * k, 8 - Math.cos(a) * Math.cos(t) * k);
      uv.push(i / NX, (e + 72) / 110);
    }
  });
  for (let y = 0; y < up.length - 1; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x, b = a + NX + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

/** The light of that hall, for the shine on the case. Kept as an ordinary picture: (value / 24) to the power of 1/4. */
export function hallLight(gl: THREE.WebGLRenderer, img: HTMLImageElement) {
  const c = document.createElement("canvas"), w = (c.width = img.naturalWidth), h = (c.height = img.naturalHeight), x = c.getContext("2d")!;
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, w, h).data, f = new Float32Array(w * h * 4);
  for (let i = 0; i < d.length; i++) f[(h - 1 - ((i / 4 / w) | 0)) * w * 4 + (i % (w * 4))] = i % 4 === 3 ? 1 : (d[i] / 255) ** 4 * 24;
  const t = new THREE.DataTexture(f, w, h, THREE.RGBAFormat, THREE.FloatType);
  t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  const p = new THREE.PMREMGenerator(gl), env = p.fromEquirectangular(t).texture;
  t.dispose(); p.dispose();
  return env;
}
