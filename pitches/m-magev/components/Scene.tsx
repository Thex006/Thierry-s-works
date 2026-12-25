"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { build, GEAR, hallLight, HOLE, load, NEAR, RIGHT, RIM, seat, TOP, world, YAW, type Maps } from "@/lib/shop";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };

const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** One place of the camera: how far the page is scrolled, then right, up, near for the eye and for what it looks at, and the lens. */
type Key = [number, number, number, number, number, number, number, number];
const world3 = (k: Key[]) => k.map(([p, r, y, f, tr, ty, tf, lens]) => [p, ...seat(r, y, f).toArray(), ...seat(tr, ty, tf).toArray(), lens]);
const gr = 0.5, gy = GEAR.y, gf = 1.0, hr = HOLE.x * RIGHT.x + HOLE.z * RIGHT.z, hf = HOLE.x * NEAR.x + HOLE.z * NEAR.z;
const DIVE: Key[] = [[0.945, hr - 0.07, TOP + 0.13, hf + 0.2, hr, TOP, hf, 34], [0.96, hr - 0.004, TOP + 0.052, hf + 0.03, hr, TOP - 0.01, hf + 0.002, 40], [0.972, hr, TOP + 0.036, hf + 0.0012, hr, TOP - 0.05, hf, 44], [0.99, hr, HOLE.table + 0.05, hf + 0.0005, hr, HOLE.table - 0.05, hf, 50], [1, hr, HOLE.table + 0.012, hf + 0.0005, hr, HOLE.table - 0.08, hf, 50]];
const WIDE = world3([
  [0, -0.75, 1.42, 3.95, -0.8, 0.91, 0, 33], [0.03, -0.75, 1.42, 3.9, -0.8, 0.91, 0, 33], [0.1, -0.5, 1.35, 3.2, -0.25, 1.1, 0, 33],
  [0.2, 0.2, 1.3, 4.1, -0.25, 1.16, 0, 37], [0.265, 0.7, 1.25, 3.95, -0.15, 1.16, 0, 37],
  [0.325, gr + 0.1, gy + 0.03, gf + 0.62, gr - 0.11, gy, gf, 30], [0.42, gr - 0.16, gy + 0.06, gf + 0.52, gr - 0.09, gy + 0.005, gf, 30], [0.5, gr + 0.2, gy + 0.09, gf + 0.44, gr - 0.03, gy + 0.03, gf, 31],
  [0.565, 0.2, 1.35, 4.1, -0.25, 1.16, 0, 37], [0.67, -0.4, 1.3, 4.2, -0.25, 1.16, 0, 37], [0.765, 0.5, 1.2, 3.7, -0.35, 0.98, 0, 33], [0.815, 0.7, 1.15, 3.1, -0.42, 1.0, 0, 33],
  [0.865, hr - 0.02, 0.86, hf + 0.62, hr - 0.07, 0.625, hf, 34], [0.93, hr - 0.24, 0.8, hf + 0.48, hr - 0.05, 0.585, hf, 33], ...DIVE]);
const TALL = world3([
  [0, -0.4, 1.55, 5.2, 0, 1.74, 0, 42], [0.03, -0.4, 1.55, 5.15, 0, 1.74, 0, 42], [0.1, -0.3, 1.45, 3.9, 0, 1.15, 0, 42],
  [0.2, 0.2, 1.4, 4.9, -0.05, 1.8, 0, 47], [0.265, 0.6, 1.35, 4.7, -0.05, 1.8, 0, 47],
  [0.325, gr + 0.1, gy + 0.03, gf + 0.74, gr, gy + 0.05, gf, 40], [0.42, gr - 0.16, gy + 0.06, gf + 0.66, gr, gy + 0.05, gf, 40], [0.5, gr + 0.16, gy + 0.09, gf + 0.55, gr + 0.02, gy + 0.05, gf, 40],
  [0.565, 0.2, 1.45, 4.9, -0.05, 1.8, 0, 47], [0.67, -0.4, 1.4, 5.0, -0.05, 1.75, 0, 47], [0.765, 0.5, 1.3, 4.3, 0, 1.2, 0, 42], [0.815, 0.6, 1.2, 3.8, 0, 1.2, 0, 42],
  [0.865, hr - 0.02, 0.9, hf + 0.8, hr, 0.72, hf, 42], [0.93, hr - 0.24, 0.84, hf + 0.62, hr, 0.67, hf, 42], ...DIVE.map((k) => [...k.slice(0, 7), k[7] + 16] as Key)]);

/** A smooth way through the points above, without overshooting them. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h)), d = (b[c] - a[c]) / h;
  const slope = (j: number) => { if (j <= 0 || j >= k.length - 1) return 0; const l = (k[j][c] - k[j - 1][c]) / (k[j][0] - k[j - 1][0]), r = (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const lim = 3 * Math.abs(d), m0 = Math.max(-lim, Math.min(lim, i === 0 ? d : slope(i))), m1 = Math.max(-lim, Math.min(lim, i + 1 === k.length - 1 ? d : slope(i + 1))), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * h * m1;
}

/** Where every group of parts floats when the machine is in pieces (right, up, near), when it leaves, and how far its own pieces spread. */
const AWAY: Record<string, [number, number, number, number, number]> = {
  lid: [-1.15, 2.05, -0.3, 0, 0], belt: [-0.1, 2.12, -0.2, 1, 0], pulleyA: [0.42, 1.86, 0.1, 2, 0], pulleyB: [-0.55, 1.72, 0.15, 2.4, 0], tray: [-0.12, 1.5, -0.35, 3, 0.7], handle: [1.35, 1.42, 0.05, 3.6, 0], motor: [-1.55, 1.2, 0, 4.4, 1.15], plug: [-1.75, 0.62, -0.1, 4.6, 0],
  limiter: [0.95, 1.1, 0.2, 5.2, 0], head: [0.12, 1.02, 0, 6, 0.85], bit: [1.12, 0.62, 0.35, 6.6, 0], column: [-0.62, 0.72, -0.2, 8, 0], table: [0.5, 0.5, 0.25, 7.4, 0.8], collar: [-0.35, 0.34, 0.35, 8.6, 0.9], base: [0.1, 0.09, -0.1, 9, 0.35],
};
const hash = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

const PICS = ["old", "slope", "mask", "rust", "shade", "hall3", "hall1"], DATA = ["slope", "mask", "shade"], LIGHTS = ["/set/light3.webp", "/set/light1.webp"];
function make(gl: THREE.WebGLRenderer, scene: THREE.Scene, kit: Awaited<ReturnType<typeof load>>, pics: THREE.Texture[], lights: THREE.Texture[]) {
  const t: Maps = Object.fromEntries(PICS.map((n, i) => [n, pics[i]])), max = gl.capabilities.getMaxAnisotropy();
  for (const n of PICS) { const m = t[n]; m.colorSpace = DATA.includes(n) ? THREE.NoColorSpace : THREE.SRGBColorSpace; m.anisotropy = n === "old" || n === "slope" ? Math.min(4, max) : 1; if (n === "rust") m.wrapS = m.wrapT = THREE.RepeatWrapping; m.needsUpdate = true; }
  const [a, b] = lights.map((l) => hallLight(gl, l.image as HTMLImageElement)), u = world(b), set = build(kit, t, u), key = new THREE.DirectionalLight("#fff1dc", 1.4); key.position.copy(seat(-3, 4.2, 3)); scene.environment = a;
  const parts = kit.set.parts.map(([g, x, y, z, w, h, d], i) => ({ g, home: new THREE.Vector3(x, y, z), small: Math.max(w, h, d) < 0.045, i })), heart: Record<string, THREE.Vector3> = {};
  for (const g of Object.keys(AWAY)) { const l = parts.filter((p) => p.g === g), big = l.filter((p) => !p.small), use = big.length ? big : l; heart[g] = use.reduce((s, p) => s.add(p.home), new THREE.Vector3()).divideScalar(use.length); }
  scene.add(...set.things, key);
  return { ...set, u, key, heart, list: parts, all: [...set.things, key] };
}
type Set3D = ReturnType<typeof make>;

const LOOK = new THREE.Vector3(), EYE = new THREE.Vector3(), V = new THREE.Vector3(), W = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Quaternion(), E = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0), HUB = new THREE.Vector3(0.2, 1.191, 0.128), HEAD = new THREE.Vector3(0, 1.2, 0.05);
let warmed = false;

/** Everything that moves, for one moment of the scroll. */
function act(set: Set3D, p: number, time: number, tall: boolean) {
  const { machine: m, u, gear: g, job: j } = set, apart = part(p, 0.1, 0.2) * (1 - part(p, 0.68, 0.755)), spin = part(p, 0.765, 0.79) * (1 - part(p, 0.925, 0.94)), press = part(p, 0.845, 0.875) * 0.3 + part(p, 0.872, 0.92) * 0.7, back = part(p, 0.926, 0.944), down = (press * (1 - back)) * (HOLE.tip - HOLE.table + 0.004);
  u.uTime.value = time; u.uApart.value = apart; u.uWave.value = mix(-3.4, 4.6, Math.min(1, Math.max(0, (p - 0.55) / 0.12)));
  for (const { g: name, home, small, i } of set.list) {
    const [r, y, f, turn, spread] = AWAY[name], h = set.heart[name], go = 0.085 + turn * 0.0085 + hash(i, 1) * 0.02 - (small ? 0.018 : 0), come = 0.76 - turn * 0.0062 - hash(i, 2) * 0.012 + (small ? 0.012 : 0), t = part(p, go, go + 0.05) * (1 - part(p, come - 0.04, come));
    V.copy(home).sub(h); W.copy(V).multiplyScalar(spread * (small ? 1.5 : 0.8)); if (small && spread) W.addScaledVector(V.normalize(), 0.09 + 0.12 * hash(i, 3));
    seat(tall ? r * 0.52 : r, tall ? 1.45 + (y - 1.1) * 1.35 : y, f, V).sub(h).add(W).multiplyScalar(t).add(home); V.y += Math.sin(time * 0.6 + i * 1.7) * 0.008 * t + Math.sin(Math.PI * t) * 0.05;
    Q.setFromEuler(E.set((hash(i, 4) - 0.5) * (small ? 5 : 0.5) * t + Math.sin(time * 0.35 + i) * 0.04 * t, (hash(i, 5) - 0.5) * (small ? 5 : 0.7) * t + Math.sin(time * 0.27 + i * 2) * 0.06 * t, (hash(i, 6) - 0.5) * (small ? 5 : 0.4) * t));
    if (name === "pulleyA" || name === "pulleyB" || name === "bit") Q.multiply(S.setFromAxisAngle(UP, time * 13 * spin)); if (name === "bit") V.y -= down;
    if (name === "handle") { const a = (down / 0.21) * 2.2; S.setFromAxisAngle(W.set(1, 0, 0), a); V.sub(HUB).applyQuaternion(S).add(HUB); Q.premultiply(S); }
    const o = i * 4, o2 = (set.list.length + i) * 4; m.pose[o] = V.x; m.pose[o + 1] = V.y; m.pose[o + 2] = V.z; m.pose[o + 3] = t; m.pose[o2] = Q.x; m.pose[o2 + 1] = Q.y; m.pose[o2 + 2] = Q.z; m.pose[o2 + 3] = Q.w;
  }
  m.tPose.needsUpdate = true;

  // the gear: out of the head, into the heat, into the bath, to the wheel, and home
  const out = part(p, 0.13, 0.2) * (1 - part(p, 0.69, 0.735)), heat = part(p, 0.335, 0.385) * (1 - part(p, 0.415, 0.437)), cold = part(p, 0.41, 0.435), grind = Math.min(1, Math.max(0, (p - 0.452) / 0.052)), run = p < 0.452 ? p * 9 : 0.452 * 9 - grind * Math.PI * 2 - Math.max(0, p - 0.504) * 9;
  g.all.visible = !warmed || (p > 0.12 && p < 0.74); g.all.position.copy(HEAD).lerp(GEAR, out); g.all.rotation.set(0, -YAW + 0.42 * out, 0); g.big.rotation.z = run;
  g.own.uHeat.value = heat; g.halo.visible = !warmed || heat > 0; g.lamp.intensity = heat * 5.5; g.own.uCold.value = cold; g.own.uGround.value = grind; const touch = 0.72; g.own.uWheel.value = touch - 0.452 * 9;
  const near = part(p, 0.44, 0.455) * (1 - part(p, 0.505, 0.522)), dist = RIM + 0.0062 + 0.109 + (1 - near) * 0.5; g.mill.visible = !warmed || (p > 0.435 && p < 0.53); g.mill.position.set(Math.cos(touch) * dist, Math.sin(touch) * dist, 0); g.wheel.rotation.y = time * 31;
  g.all.updateMatrixWorld(); set.sparks.u.uOn.value = near > 0.97 && grind > 0 && grind < 1 ? 1 : 0; set.sparks.visible = !warmed || set.sparks.u.uOn.value > 0; set.sparks.u.uTime.value = time; set.sparks.u.uFrom.value.set(Math.cos(touch) * (RIM + 0.004), Math.sin(touch) * (RIM + 0.004), 0).applyMatrix4(g.all.matrixWorld); set.sparks.u.uWay.value.set(-Math.sin(touch), Math.cos(touch), 0.25).transformDirection(g.all.matrixWorld); set.sparks.u.uSide.value.set(0, 0, 1).transformDirection(g.all.matrixWorld);
  set.steam.u.uOn.value = part(p, 0.412, 0.422) * (1 - part(p, 0.436, 0.456)); set.steam.visible = !warmed || set.steam.u.uOn.value > 0; set.steam.u.uTime.value = time; set.steam.u.uFrom.value.copy(g.all.position);
  u.uDim.value = 1 - 0.8 * part(p, 0.325, 0.37) * (1 - part(p, 0.425, 0.465)) - 0.18 * part(p, 0.425, 0.465) * (1 - part(p, 0.515, 0.55));
  set.dust.u.uOn.value = 1 - part(p, 0.56, 0.62); set.dust.u.uTime.value = time; set.dust.visible = !warmed || p < 0.62;

  // the job on the table
  const there = part(p, 0.802, 0.845), deep = Math.max(0, down - (HOLE.tip - TOP)); j.light.visible = !warmed || back > 0; j.under.visible = !warmed || there > 0.98; j.drill.visible = j.rod.visible = !warmed || p > 0.735;
  const slide = 1 - there; j.block.visible = !warmed || p > 0.8; j.block.position.set(HOLE.x, HOLE.table + slide * 0.12, HOLE.z + slide * 1.5); j.plug.position.copy(j.block.position); j.plug.position.y -= (back > 0 ? 0.3 : Math.min(deep * 1.02 + (deep > 0 ? 0.002 : 0), HOLE.high + 0.02)); j.plug.visible = back <= 0 && (!warmed || p > 0.8);
  j.drill.position.set(HOLE.x, HOLE.tip - down, HOLE.z); j.drill.rotation.y = time * 15 * spin; j.rod.position.set(HOLE.x, 1.2 - down, HOLE.z); j.own.uDeep.value = back;
  const cut = Math.min(1, deep / HOLE.high); j.curls.forEach(({ h, o, n }, i) => { const l = Math.min(1, cut * (i ? 1.5 : 1.15)); h.visible = !warmed || (cut > 0.01 && back < 0.5); o.geometry.setDrawRange(0, Math.floor((n * l) / 6) * 6); h.rotation.y = i * Math.PI + 0.4 - time * 5.5 * spin; h.position.y = TOP + back * 0.12; h.scale.setScalar(Math.max(0.001, 1 - back)); });
  j.bits.count = warmed ? Math.floor(34 * Math.min(1, cut * 1.1)) : 34; j.bits.visible = !warmed || cut > 0.03;
}

function Journey({ onReady }: Pick<Props, "onReady">) {
  const { gl, scene } = useThree(), pics = useLoader(THREE.TextureLoader, PICS.map((n) => `/set/${n}.webp`)), lights = useLoader(THREE.TextureLoader, LIGHTS), [set, setSet] = useState<Set3D | null>(null);
  const v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0 });
  useEffect(() => { let live = true, mine: Set3D | null = null; load().then((kit) => { if (!live) return; mine = make(gl, scene, kit, pics, lights); setSet(mine); onReady(); }); return () => { live = false; if (mine) scene.remove(...mine.all); }; }, [gl, scene, pics, lights, onReady]);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { v.current.px = (e.clientX / innerWidth - 0.5) * 2; v.current.py = (e.clientY / innerHeight - 0.5) * 2; } };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame((state, step) => {
    if (!set) return;
    const s = v.current, dt = Math.min(step, 0.05), { size } = state, cam = state.camera as THREE.PerspectiveCamera, hero = gl.domElement.closest<HTMLElement>(".hero"), track = hero?.parentElement;
    let to = 0;
    if (hero && track && track.offsetHeight > size.height * 1.5) to = Math.min(1, Math.max(0, (hero.getBoundingClientRect().top - track.getBoundingClientRect().top) / (track.offsetHeight - size.height)));
    s.p += (to - s.p) * (1 - Math.exp(-Math.min(step, 0.5) * 7)); if (Math.abs(to - s.p) < 1e-5) s.p = to;
    const ease = 1 - Math.exp(-dt * 4); s.sx += (s.px - s.sx) * ease; s.sy += (s.py - s.sy) * ease;
    const p = s.p, tall = size.width < size.height, k = tall ? TALL : WIDE, a = size.width / size.height;
    if (hero) {
      const say = p < 0.045 ? "0" : p > 0.165 && p < 0.29 ? "1" : p > 0.335 && p < 0.51 ? "2" : p > 0.565 && p < 0.665 ? "3" : p > 0.765 && p < 0.835 ? "4" : p > 0.865 && p < 0.935 ? "5" : "-";
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", String(1 - part(p, 0.012, 0.045))); hero.style.setProperty("--through", String(part(p, 0.984, 0.996)));
    }
    act(set, p, state.clock.elapsedTime, tall);

    EYE.set(along(k, p, 1), along(k, p, 2), along(k, p, 3)); LOOK.set(along(k, p, 4), along(k, p, 5), along(k, p, 6)); const reach = Math.min(6, EYE.distanceTo(LOOK)), calm = 1 - part(p, 0.935, 0.955);
    cam.position.copy(EYE); cam.lookAt(LOOK); cam.translateX(s.sx * reach * 0.04 * calm); cam.translateY(-s.sy * reach * 0.025 * calm); cam.lookAt(LOOK);
    cam.near = Math.min(0.1, Math.max(0.0015, reach * 0.03)); const open = tall ? 1 : Math.min(1.4, Math.max(0.94, 1.9 / a)); cam.fov = (Math.atan(Math.tan((along(k, p, 7) * Math.PI) / 360) * open) * 360) / Math.PI;
    set.hall.own.uBlur.value = Math.max(0.9, 3.4 * part(p, 0.28, 0.325) * (1 - part(p, 0.51, 0.56)), 3.6 * part(p, 0.825, 0.865)); set.hall.own.uShade.value = 1 - part(p, 0.86, 0.9); set.key.intensity = mix(2.2, 2.6, part(p, 0.57, 0.65));
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    warmed ||= !!hero?.querySelector(".room[data-ready]");
  }, -1);
  return null;
}

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [-3, 1.5, 2.5], fov: 33, near: 0.1, far: 90 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; gl.setClearColor("#23231f"); }}>
        <Suspense fallback={null}>
          <Journey onReady={has} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
