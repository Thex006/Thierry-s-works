"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { hall, hallLight, load, type Kit } from "@/lib/load";
import { rays, screen, solid } from "@/lib/looks";
import { Pace, Warm } from "./Pace";

type Props = { colour: string; onReady: () => void; onSlow: () => void };

const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const HALL = -8, INSIDE = 8.5, SIDE = 23, SIZER = 32;

/** The journey, by how far the page is scrolled (0 to 1): [scroll, camera x y z, looks at x y z, lens]. */
const WIDE = [
  [0, -12.6, 4.9, 15.2, -7.9, 2.45, 0, 31], [0.05, -12.4, 4.9, 15.4, -7.6, 2.5, 0, 31], [0.17, -3.2, 4.8, 19, 0.6, 2.8, 0, 32], [0.255, 8, 3.5, 21.5, 8.5, 3.05, 0, 32], [0.325, 8.5, 3.05, 13, 8.5, 3.05, 0, 32],
  [0.42, 8.5, 3.1, 13.4, 8.1, 3.05, 0, 32], [0.48, 8.5, 2.9, 15.4, 8.5, 2.62, 0, 32], [0.56, 8.5, 2.9, 15.4, 8.5, 2.62, 0, 32], [0.625, 4.4, 4.6, 14.6, 7.9, 2.8, 0, 32], [0.72, 4.2, 4.6, 14.8, 7.7, 2.8, 0, 32],
  [0.78, 3.4, 6.2, 18.2, 7.2, 4.5, 0, 32], [0.83, 4.2, 6.0, 18, 7.4, 4.3, 0, 32], [0.93, 9.6, 7.2, 16.4, 15.4, 3.2, 0, 32], [1, 10.6, 6.6, 14.6, 15.7, 3.3, 0, 32],
];
const TALL = [
  [0, -9.6, 7.6, 19, -3.9, 6.3, 0, 40], [0.05, -9.4, 7.4, 19, -3.8, 6, 0, 40], [0.17, -1, 5, 22, 1.6, 3.2, 0, 40], [0.255, 8.3, 3.6, 24, 8.5, 3.1, 0, 40], [0.325, 8.5, 3.05, 14, 8.5, 3.05, 0, 40],
  [0.42, 8.5, 3.1, 15, 8.5, 2.3, 0, 40], [0.48, 8.5, 2.6, 18.8, 8.5, 1.7, 0, 40], [0.56, 8.5, 2.6, 18.8, 8.5, 1.7, 0, 40], [0.625, 4.8, 4.6, 16, 8.1, 2.9, 0, 40], [0.72, 4.8, 4.6, 16, 8.1, 2.9, 0, 40],
  [0.78, 4, 6.6, 22.5, 8, 2.3, 0, 40], [0.83, 4.4, 6.4, 22, 8, 2.2, 0, 40], [0.93, 10.4, 7.4, 20.5, 17.2, 2.1, 0, 40], [1, 11.6, 6.8, 19.5, 17.4, 1.8, 0, 40],
];
/** Where the case is, how far it is turned, how high it hangs: [scroll, x, turn, up]. */
const CASE = [[0, -4.7, 0.16, 0], [0.05, -4.6, 0.14, 0], [0.12, -2.6, 0, 0], [0.24, INSIDE, 0, 0], [0.33, INSIDE, 0, 0], [0.42, INSIDE, 0.62, 0], [0.48, INSIDE, 0, 0], [0.56, INSIDE, 0, 0], [0.625, INSIDE, -0.12, 0], [0.735, INSIDE, -0.12, 0], [0.775, INSIDE, 0.62, 2.3], [0.815, INSIDE, 0.74, 2.3], [0.85, INSIDE, 0, 0], [0.925, SIZER - SIDE + INSIDE, 0, 0], [1, SIZER - SIDE + INSIDE, 0, 0]];

/** A smooth way through the points above, without overshooting them. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h)), d = (b[c] - a[c]) / h;
  const slope = (j: number) => { if (j <= 0 || j >= k.length - 1) return 0; const l = (k[j][c] - k[j - 1][c]) / (k[j][0] - k[j - 1][0]), r = (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const m0 = Math.max(-3 * Math.abs(d), Math.min(3 * Math.abs(d), slope(i))), m1 = Math.max(-3 * Math.abs(d), Math.min(3 * Math.abs(d), slope(i + 1))), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * h * m1;
}

/** Where each part goes when the case comes apart for repair. */
const APART: Record<string, [number, number, number]> = { shellF: [0.5, 0, 1.7], badge: [0.5, 0, 1.7], shellB: [0, 0, -1.3], plate: [0, 0, -1.3], zip: [0, 0, 0], gusset: [0, 0, 0], lock: [-1.7, -0.5, 0.2], side: [-1.5, 0.5, 0], top: [0.4, 1.15, 0.9], tele: [0, 1.75, -1.3] };
/** Where the things inside float to, in the order they were packed: camera, clock, shoe, laptop, shoe, bear, duck, bottle, towel, umbrella, charger, keys, brush, coins. */
const LAID = [[-4.3, 1.6], [1.75, 1.6], [-6.9, 1.6], [-1.25, 1.55], [4.3, 1.6], [7.1, 1.5], [-7.7, -0.95], [-4.4, -1.1], [-2.3, -1.1], [-5.9, -1.1], [0.55, -1.1], [2.6, -0.65], [4.9, -1.1], [7, -1.1]];
const LAID_TALL = [[-1.9, 4.4], [0.1, 4.4], [-1.2, 2.95], [-0.6, 0.15], [1.35, 2.0], [1.9, -0.7], [2, 4.3], [-2.3, -2.2], [-0.5, -2.3], [2.4, -3.2], [-1.4, -4.3], [1.2, -3.7], [0.8, -5.3], [2.2, 0.7]];
/** What each part does to the rays: thickness soft, thickness metal, skin soft, skin metal. */
const STOP: Record<string, number[]> = { shellF: [0, 0, 0.035, 0], shellB: [0, 0, 0.035, 0], zip: [0, 0, 0.02, 0.035], lock: [0.5, 0.9, 0, 0.05], side: [0.7, 0, 0.03, 0], top: [0.7, 0, 0.03, 0], tele: [0, 0, 0.01, 0.075], plate: [0.4, 0, 0.03, 0], badge: [0, 1.5, 0, 0.04], wheel: [0.3, 0.35, 0.03, 0.02] };

/** Short words drawn with the page's own type, for the size frame and the name plate. */
function lettering(w: number, h: number, draw: (x: CanvasRenderingContext2D, font: string) => void) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d")!; x.textAlign = "center"; x.textBaseline = "middle";
  draw(x, getComputedStyle(document.documentElement).getPropertyValue("--font-text") || "sans-serif");
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

function build(kit: Kit, gl: THREE.WebGLRenderer, [lit, air, shade, sun]: THREE.Texture[], tint: { value: THREE.Color }) {
  const { geo, meta, at } = kit, env = hallLight(gl, sun.image as HTMLImageElement), real = new THREE.Group(), xray = new THREE.Scene(), mid = { value: 20 };
  air.colorSpace = THREE.SRGBColorSpace; air.anisotropy = 8;
  const skin = solid(env), body = solid(env, { tint }), lining = solid(env, { inside: true });
  const add = (g: THREE.Object3D, geometry: THREE.BufferGeometry, m: THREE.Material, order = 0) => { const o = new THREE.Mesh(geometry, m); o.renderOrder = order; g.add(o); return o; };
  add(real, hall(HALL), new THREE.MeshBasicMaterial({ map: air, color: new THREE.Color(1.42, 1.44, 1.5), toneMapped: false }), -2).frustumCulled = false;
  const ground = add(real, new THREE.PlaneGeometry(80, 52).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#0d0f12", alphaMap: shade, transparent: true, depthWrite: false, toneMapped: false }), -1);
  ground.position.set(10, HALL + 0.03, 0);
  add(real, geo.machine, solid(env, { light: lit, max: meta.max }));

  // curtains of lead strips at both ends of the tunnel
  const hang = new THREE.InstancedBufferAttribute(new Float32Array(meta.strips.length * 3), 3), strip = new THREE.BoxGeometry(0.05, meta.ty - 0.1, 0.9, 1, 22, 1).translate(0, -(meta.ty - 0.1) / 2, 0);
  strip.setAttribute("aHang", hang);
  const curtain = new THREE.InstancedMesh(strip, solid(env, { bend: true }), meta.strips.length);
  meta.strips.forEach(([x, z], i) => curtain.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x + (i % 2) * 0.06, meta.ty, z)));
  curtain.frustumCulled = false; real.add(curtain);

  // the case, once as it looks and once as the scanner sees it
  const whole = new THREE.Group(), seen = new THREE.Group(), parts: Record<string, THREE.Object3D[]> = {}, clear: THREE.ShaderMaterial[] = [];
  for (const k of Object.keys(APART)) {
    parts[k] = [add(whole, geo[k], k.startsWith("shell") ? body : skin)];
    if (k.startsWith("shell")) add(parts[k][0], geo[k], lining);
    if (STOP[k]) { const m = rays(mid, STOP[k]); clear.push(m); parts[k].push(add(seen, geo[k], m)); }
  }
  meta.wheels.forEach((w, i) => { const m = rays(mid, STOP.wheel); clear.push(m); parts[`w${i}`] = [add(whole, geo.wheel, skin), add(seen, geo.wheel, m)]; });
  const name = lettering(512, 120, (x, f) => { x.font = `800 84px ${f}`; x.letterSpacing = "14px"; x.fillStyle = "#17191c"; x.fillText("VIANDI", 263, 64); });
  const plate = add(parts.badge[0] as THREE.Group, new THREE.PlaneGeometry(1.02, 0.239), new THREE.MeshBasicMaterial({ map: name, transparent: true, toneMapped: false }), 1);
  plate.position.set(0, 1.62, 1.022);
  const things = meta.items.map((k) => { const o = add(seen, geo[k], rays(mid)); o.position.fromArray(at[k]); return o; });
  real.add(whole); xray.add(seen);

  // soft shadow under the case
  const dark = lettering(128, 96, (x) => { const g = x.createRadialGradient(64, 48, 6, 64, 48, 48); g.addColorStop(0, "rgba(0,0,0,.95)"); g.addColorStop(0.45, "rgba(0,0,0,.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); x.setTransform(1.33, 0, 0, 1, -21, 0); x.fillStyle = g; x.fillRect(0, 0, 128, 96); });
  const under = add(real, new THREE.PlaneGeometry(6, 3.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: dark, transparent: true, depthWrite: false }), 1); under.position.y = 0.012;

  // the size frame
  const sizer = new THREE.Group(), front = new THREE.Group(); sizer.position.set(SIZER, 0, 0); sizer.add(front); real.add(sizer);
  add(sizer, geo.cageB, skin); add(front, geo.cageF, skin);
  const sign = (a: string, b: string) => lettering(1024, 268, (x, f) => { x.fillStyle = "#121417"; x.font = `800 118px ${f}`; x.fillText(a, 512, 102); x.font = `600 62px ${f}`; x.fillText(b, 512, 212); });
  const signs = [sign("55 × 40 × 20 cm", "alapméret: Ryanair"), sign("55 × 40 × 23 cm", "kinyitva: Wizz Air")].map((map, i) => { const o = add(front, new THREE.PlaneGeometry(4.2, 1.1), new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false }), 1); o.position.set(-0.13, 6.48, 1.225); o.visible = !i; return o; });

  const u = { tRays: { value: null as THREE.Texture | null }, uSize: { value: new THREE.Vector2() }, uLine: { value: 0 }, uOn: { value: 0 } };
  const [x0, x1, y0, y1, z] = meta.win, pane = add(real, new THREE.PlaneGeometry(x1 - x0, y1 - y0), screen(false, u)); pane.position.set((x0 + x1) / 2, (y0 + y1) / 2, z);
  const over = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), screen(true, u)); over.frustumCulled = false; over.renderOrder = 9;
  const film = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, depthBuffer: false, samples: 4 }); u.tRays.value = film.texture;
  return { lining, real, xray, whole, seen, parts, clear, things, at: meta.items.map((k) => at[k]), wheels: meta.wheels, lift: -meta.floor, strips: meta.strips, hang, mid, under, front, signs, u, over, film };
}

function Journey({ colour, onReady }: Pick<Props, "colour" | "onReady">) {
  const { gl, scene } = useThree(), maps = useLoader(THREE.TextureLoader, ["/set/light.webp", "/set/hall.webp", "/set/floor.webp", "/set/env.webp"]), tint = useMemo(() => ({ value: new THREE.Color(colour) }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [set, setSet] = useState<ReturnType<typeof build> | null>(null), v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0, sway: [0, 0], push: [0, 0], x: 0 }), want = useMemo(() => new THREE.Color(), []);
  useEffect(() => {
    let live = true;
    Promise.all([load(), document.fonts.ready]).then(([kit]) => { if (!live) return; const s = build(kit, gl, maps, tint); scene.add(s.real, s.over); setSet(s); onReady(); });
    return () => { live = false; };
  }, [gl, scene, maps, tint, onReady]);
  useEffect(() => () => { if (set) { scene.remove(set.real, set.over); set.film.dispose(); } }, [scene, set]);
  useEffect(() => { want.set(colour); }, [colour, want]);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { v.current.px = (e.clientX / innerWidth - 0.5) * 2; v.current.py = (e.clientY / innerHeight - 0.5) * 2; } };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame((state, step) => {
    if (!set) return;
    const s = v.current, dt = Math.min(step, 0.05), { size } = state, cam = state.camera as THREE.PerspectiveCamera, hero = gl.domElement.closest<HTMLElement>(".hero"), track = hero?.parentElement, time = state.clock.elapsedTime;
    let to = 0;
    if (hero && track && track.offsetHeight > size.height * 1.5) to = Math.min(1, Math.max(0, (hero.getBoundingClientRect().top - track.getBoundingClientRect().top) / (track.offsetHeight - size.height)));
    s.p += (to - s.p) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - s.p) < 1e-5) s.p = to;
    const ease = 1 - Math.exp(-dt * 4); s.sx += (s.px - s.sx) * ease; s.sy += (s.py - s.sy) * ease;
    const p = s.p, tall = size.width < size.height, k = tall ? TALL : WIDE;
    if (hero) {
      const say = p < 0.09 ? "0" : p > 0.335 && p < 0.425 ? "1" : p > 0.475 && p < 0.565 ? "2" : p > 0.755 && p < 0.835 ? "3" : p > 0.915 ? "4" : "-";
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", String(1 - part(p, 0.03, 0.085)));
    }

    // While the page shows the X-ray, belt and camera move on unseen to the other side of the machine.
    const on = (SIDE - INSIDE) * part(p, 0.36, 0.6), x = along(CASE, p, 1) + on, turn = along(CASE, p, 2), up = along(CASE, p, 3);
    cam.position.set(along(k, p, 1) + on + s.sx * 0.5, along(k, p, 2) - s.sy * 0.3, along(k, p, 3));
    cam.lookAt(along(k, p, 4) + on, along(k, p, 5), along(k, p, 6)); const a = size.width / size.height, open = tall ? 1 : a < 1.9 ? Math.min(1.43, 1.9 / a) : Math.min(1, 2.25 / a); // the window of the machine has to fill screens of every shape
    cam.fov = (Math.atan(Math.tan((along(k, p, 7) * Math.PI) / 360) * open) * 360) / Math.PI; cam.updateProjectionMatrix(); cam.updateMatrixWorld();

    const apart = part(p, 0.745, 0.775) * (1 - part(p, 0.822, 0.848)), wide = 0.3 * part(p, 0.945, 0.975), spread = part(p, 0.43, 0.485) * (1 - part(p, 0.555, 0.605));
    set.lining.visible = apart > 0;
    for (const g of [set.whole, set.seen]) { g.position.set(x, set.lift + up, 0); g.rotation.y = turn; }
    for (const [name, list] of Object.entries(set.parts)) {
      const a = APART[name];
      for (const o of list) {
        if (a) o.position.set(a[0] * apart, a[1] * apart, a[2] * apart + (name === "shellF" || name === "badge" || name === "top" ? wide : 0));
        else { const w = set.wheels[Number(name[1])], sx = Math.sign(w[0]), sz = Math.sign(w[2]); o.position.set(w[0] + sx * 0.75 * apart, w[1] - (1.0 + 0.25 * sz) * apart, w[2] + (sz > 0 ? 1.7 : -1.3) * apart + (sz > 0 ? wide : 0)); o.rotation.set(0, apart * (sx * 1.1 + time * 0.8 * (sx + 0.3 * sz)) , 0); }
      }
    }
    const gusset = set.parts.gusset[0]; gusset.visible = wide > 0.01; gusset.scale.z = Math.max(0.01, wide + 0.04); gusset.position.z = 0.04;
    set.front.position.z = wide; set.signs[0].visible = wide < 0.15; set.signs[1].visible = wide >= 0.15;
    set.under.position.x = x; (set.under.material as THREE.MeshBasicMaterial).opacity = 1 - 0.75 * Math.min(1, up / 2);
    tint.value.lerp(want, 1 - Math.exp(-dt * 6));

    // everything packed inside floats out side by side, then packs itself again
    set.things.forEach((o, i) => {
      const [ax, ay, az] = set.at[i], [gx, gy] = (tall ? LAID_TALL : LAID)[i], late = Math.min(1, Math.max(0, spread * 1.35 - 0.025 * i)), e = late * late * (3 - 2 * late);
      o.position.set(ax + (gx - ax) * e, ay + (gy - ay) * e + Math.sin(time * 0.9 + i * 1.7) * 0.09 * e, az * (1 - e) + Math.sin(e * Math.PI) * 1.2);
      o.rotation.set(Math.sin(time * 0.5 + i) * 0.16 * e, Math.sin(time * 0.37 + i * 2.1) * 0.6 * e, 0);
    });
    for (const m of set.clear) m.uniforms.uAll.value = 1 - 0.86 * spread;

    // the curtains slide over the case and swing after it
    const speed = (x - s.x) / Math.max(dt, 1e-3); s.x = x;
    for (const i of [0, 1]) {
      const near = Math.abs(x - set.strips[i * 8][0]) < 3.2 ? Math.max(-1, Math.min(1, speed * 0.05)) : 0;
      s.push[i] += (near * 60 - s.sway[i] * 26 - s.push[i] * 2.4) * dt; s.sway[i] += s.push[i] * dt;
    }
    set.strips.forEach(([sx, sz], i) => {
      const ahead = x + 1.95 - sx, over = Math.abs(sz) < 1.4 ? part(ahead, 0, 0.35) * (1 - part(ahead, 3.7, 5.4)) : 0.1 * part(ahead, 0, 1) * (1 - part(ahead, 3, 5));
      set.hang.setXYZ(i, Math.min(3.3, Math.max(0.01, ahead)), over, s.sway[i < 8 ? 0 : 1] * (0.7 + 0.5 * Math.sin(i * 2.3)));
    });
    set.hang.needsUpdate = true;

    // the scanner's own picture
    const look = p > 0.1 && p < 0.725, full = p > 0.326 && p < 0.725;
    set.u.uOn.value = part(p, 0.13, 0.2); set.u.uLine.value = p < 0.634 ? -1 : part(p, 0.634, 0.715) * 1.02 - 0.01; set.over.visible = full || !warmed; // once while hidden, so the first X-ray does not stutter
    set.real.visible = !full || p > 0.634;
    if (look || !warmed) {
      gl.getDrawingBufferSize(set.u.uSize.value); const { x: w, y: h } = set.u.uSize.value;
      if (set.film.width !== w || set.film.height !== h) set.film.setSize(w, h);
      set.mid.value = cam.position.distanceTo(set.seen.position);
      gl.getClearColor(old); const alpha = gl.getClearAlpha(); gl.setClearColor(0, 0); gl.setRenderTarget(set.film); gl.clear(); gl.render(set.xray, cam); gl.setRenderTarget(null); gl.setClearColor(old, alpha);
      warmed = true;
    }
  }, -1);
  return null;
}
const old = new THREE.Color();
let warmed = false;

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 80); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [-12, 5, 16], fov: 31, near: 1, far: 420 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.12; gl.setClearColor("#d9dcdc"); }}>
        <Suspense fallback={null}>
          <Journey colour={p.colour} onReady={has} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
