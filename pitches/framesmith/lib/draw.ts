import { profiles, type Finish } from "./content";

export type Look = { finish: Finish; mount: string; mountCm: number; wall: string; w: number; h: number };
export type Kit = { art: CanvasImageSource; tex: Record<string, HTMLImageElement> };
type Ctx = CanvasRenderingContext2D;

/** Where the light comes from: above, left, and in front of the wall. */
const SUN = { x: -0.42, y: -0.55, z: 0.72 };

/** The whole frame's outside size in centimetres. */
export function outside(l: Look) {
  const edge = 2 * (l.mount ? l.mountCm : 0) + 2 * (l.finish.width - 0.7);
  return { w: l.w + edge, h: l.h + edge };
}

function wall(c: Ctx, W: number, H: number, color: string, k: Kit) {
  c.fillStyle = color; c.fillRect(0, 0, W, H);
  const p = c.createPattern(k.tex.wall, "repeat")!; p.setTransform(new DOMMatrix().scale(Math.max(W, H) / 1500));
  c.globalCompositeOperation = "multiply"; c.fillStyle = p; c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#ffffff"); g.addColorStop(0.55, "#e9e6e2"); g.addColorStop(1, "#b9b6b6"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // Sun through a sash window, falling across the wall at an angle.
  c.globalCompositeOperation = "soft-light"; c.save(); c.filter = `blur(${W / 130}px)`; c.transform(1, 0.2, -0.38, 1, W * 0.3, -H * 0.16); c.fillStyle = "#fff0d2";
  for (let x = 0; x < 2; x++) for (let y = 0; y < 3; y++) c.fillRect(x * W * 0.27, y * H * 0.37, W * 0.248, H * 0.345);
  c.restore(); c.globalCompositeOperation = "source-over";
}

/** One rail, lit by the slope of its real profile. dir: 0 top, 1 right, 2 bottom, 3 left. */
function rail(c: Ctx, dir: number, o: [number, number, number, number], i: [number, number, number, number], l: Look, k: Kit, s: number) {
  const [ox, oy, ow, oh] = o, [ix, iy, iw, ih] = i;
  const O = [[ox, oy], [ox + ow, oy], [ox + ow, oy + oh], [ox, oy + oh]], I = [[ix, iy], [ix + iw, iy], [ix + iw, iy + ih], [ix, iy + ih]], n = (dir + 1) % 4;
  c.save(); c.beginPath(); c.moveTo(O[dir][0], O[dir][1]); c.lineTo(O[n][0], O[n][1]); c.lineTo(I[n][0], I[n][1]); c.lineTo(I[dir][0], I[dir][1]); c.closePath(); c.clip();
  const f = l.finish; c.fillStyle = f.color; c.fillRect(ox, oy, ow, oh);
  if (f.tex) {
    const p = c.createPattern(k.tex[f.tex], "repeat")!, z = (52 * s) / 1024;
    p.setTransform(new DOMMatrix().translate(ox + dir * 97, oy + dir * 61).rotate(dir % 2 ? 0 : 90).scale(z)); c.globalCompositeOperation = "multiply"; c.fillStyle = p; c.fillRect(ox, oy, ow, oh); c.globalCompositeOperation = "source-over";
  }
  const out = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir], face = out[0] * SUN.x + out[1] * SUN.y, all = profiles[f.profile], w = Math.max(...all.map((q) => q[0])), top = all.slice(0, all.findIndex((q) => q[0] === w) + 1);
  const from = [iy, ix + iw, iy + ih, ix][dir], to = [oy, ox + ow, oy + oh, ox][dir];
  const g = dir % 2 ? c.createLinearGradient(from, 0, to, 0) : c.createLinearGradient(0, from, 0, to), power = f.metal ? 1.5 : 1;
  top.slice(0, -1).forEach(([x, z], j) => {
    const [X, Z] = top[j + 1], len = Math.hypot(X - x, Z - z); if (X - x < 0.001) return;
    const lit = (-(Z - z) / len) * face + ((X - x) / len) * SUN.z - SUN.z, a = Math.min(0.72, Math.abs(lit) * (lit < 0 ? 1.05 : 0.85) * power), col = lit < 0 ? `rgba(8,5,2,${a})` : `rgba(255,248,235,${a})`;
    g.addColorStop(Math.min(1, x / w + 0.004), col); g.addColorStop(Math.max(0, X / w - 0.004), col);
  });
  c.fillStyle = g; c.fillRect(ox, oy, ow, oh);
  if (f.metal) { // leaf mirrors the room: bright where a window falls on the rail, deep towards the ends
    const q = dir % 2 ? c.createLinearGradient(0, oy, 0, oy + oh) : c.createLinearGradient(ox, 0, ox + ow, 0);
    for (const [at, v] of [[0, -0.34], [0.16, 0.1], [0.27, 0.5], [0.36, 0.12], [0.6, -0.28], [0.78, 0.22], [1, -0.4]]) q.addColorStop(at, v < 0 ? `rgba(38,18,2,${-v})` : `rgba(255,244,214,${v})`);
    c.globalCompositeOperation = "hard-light"; c.globalAlpha = 0.75; c.fillStyle = q; c.fillRect(ox, oy, ow, oh);
  }
  c.restore();
}

/** Paints the framed picture on the wall, at the same scale for every part. */
export function paint(c: Ctx, W: number, H: number, l: Look, k: Kit) {
  const out = outside(l), s = Math.min((W * 0.8) / out.w, (H * 0.8) / out.h) * (0.68 + 0.32 * Math.min(1, Math.max(out.w, out.h) / 110));
  wall(c, W, H, l.wall, k);
  const ow = out.w * s, oh = out.h * s, ox = (W - ow) / 2, oy = (H - oh) / 2, m = l.finish.width * s, lip = 0.7 * s;
  const ix = ox + m, iy = oy + m, iw = ow - 2 * m, ih = oh - 2 * m;
  for (const [blur, x, y, a] of [[5.5, 3.4, 4.6, 0.34], [1.6, 1.2, 1.7, 0.38], [0.35, 0.12, 0.25, 0.5]]) { c.save(); c.shadowColor = `rgba(18,14,12,${a})`; c.shadowBlur = blur * s; c.shadowOffsetX = x * s; c.shadowOffsetY = y * s; c.fillStyle = "#221c17"; c.fillRect(ox + 1, oy + 1, ow - 2, oh - 2); c.restore(); }

  c.save(); c.beginPath(); c.rect(ix, iy, iw, ih); c.clip();
  const b = l.mount ? l.mountCm * s : 0, ax = ix - lip + b, ay = iy - lip + b, aw = l.w * s, ah = l.h * s;
  if (l.mount) {
    c.fillStyle = l.mount; c.fillRect(ix, iy, iw, ih);
    const p = c.createPattern(k.tex.grain, "repeat")!; c.globalCompositeOperation = "soft-light"; c.globalAlpha = 0.45; c.fillStyle = p; c.fillRect(ix, iy, iw, ih); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
  }
  c.imageSmoothingQuality = "high"; c.drawImage(k.art, ax, ay, aw, ah);
  if (l.mount) {
    const t = Math.max(1.6, 0.2 * s), quad = (q: number[][], col: string) => { c.fillStyle = col; c.beginPath(); q.forEach(([x, y], n) => (n ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
    c.save(); c.beginPath(); c.rect(ax, ay, aw, ah); c.clip(); c.shadowColor = "rgba(20,16,12,.5)"; c.shadowBlur = 0.3 * s; c.shadowOffsetX = 0.12 * s; c.shadowOffsetY = 0.16 * s; c.fillStyle = "#000"; c.beginPath(); c.rect(ax - 40, ay - 40, aw + 80, ah + 80); c.rect(ax + aw, ay, -aw, ah); c.fill("evenodd"); c.restore();
    const L = ax, T = ay, R = ax + aw, B = ay + ah;
    quad([[L - t, T - t], [R + t, T - t], [R, T], [L, T]], "#cbc7bf"); quad([[L - t, T - t], [L, T], [L, B], [L - t, B + t]], "#d6d2ca"); quad([[L, B], [R, B], [R + t, B + t], [L - t, B + t]], "#ffffff"); quad([[R + t, T - t], [R + t, B + t], [R, B], [R, T]], "#f7f5f0");
  }
  // The moulding stands proud, so it throws a shadow on whatever is behind the glass.
  c.shadowColor = "rgba(15,11,8,.55)"; c.shadowBlur = 1.1 * s; c.shadowOffsetX = 0.42 * s; c.shadowOffsetY = 0.55 * s; c.fillStyle = "#000"; c.beginPath(); c.rect(ix - 60, iy - 60, iw + 120, ih + 120); c.rect(ix, iy, iw, ih); c.fill("evenodd");
  c.shadowColor = "transparent";
  const g = c.createLinearGradient(ix, iy, ix + iw, iy + ih * 0.8); g.addColorStop(0, "rgba(255,255,255,.1)"); g.addColorStop(0.32, "rgba(255,255,255,.05)"); g.addColorStop(0.325, "rgba(255,255,255,0)"); g.addColorStop(0.62, "rgba(255,255,255,0)"); g.addColorStop(0.625, "rgba(255,255,255,.035)"); g.addColorStop(0.75, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(ix, iy, iw, ih);
  c.restore();

  for (let d = 0; d < 4; d++) rail(c, d, [ox, oy, ow, oh], [ix, iy, iw, ih], l, k, s);
  c.strokeStyle = "rgba(12,7,3,.5)"; c.lineWidth = Math.max(0.7, 0.035 * s);
  for (const [x, y, X, Y] of [[ox, oy, ix, iy], [ox + ow, oy, ix + iw, iy], [ox + ow, oy + oh, ix + iw, iy + ih], [ox, oy + oh, ix, iy + ih]]) { c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); }
}
