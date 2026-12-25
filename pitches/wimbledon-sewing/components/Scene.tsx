"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { cloth, DESIGN, dust, GRID, hall, hallLight, hook, load, machines, NEEDLE, small, under, UNDER, world, type Maps } from "@/lib/sew";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };

const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* The three cuts of the film. Each is hidden behind cloth that fills the whole view. */
const DOWN = 0.357, UP = 0.4525, HALL = 0.705;

/** One place of the camera: how far the page is scrolled, the eye, what it looks at, the lens. */
type Key = [number, number, number, number, number, number, number, number];
const at = (o: THREE.Vector3, l: Key[]) => l.map(([p, a, b, c, d, e, f, g]) => [p, a + o.x, b + o.y, c + o.z, d + o.x, e + o.y, f + o.z, g] as Key), O = new THREE.Vector3();
const FILM = {
  wide: [
    [[0, -0.72, 1.16, 2.76, -0.64, 0.625, 0, 33], [0.03, -0.72, 1.16, 2.72, -0.64, 0.625, 0, 33], [0.1, 1.2, 0.62, 1.8, -0.02, 0.5, 0, 33], [0.155, 1.05, 0.72, 1.35, 0.1, 0.62, 0, 34], [0.2, 0.62, 1.34, 0.78, 0.14, 1.1, 0.02, 34], [0.24, -0.22, 1.3, 0.62, 0.02, 1.1, 0.03, 33],
      ...at(NEEDLE, [[0.285, -0.1, 0.05, 0.16, -0.022, 0.022, 0, 32], [0.315, -0.05, 0.02, 0.064, -0.01, 0.007, 0, 32], [0.342, -0.028, 0.013, 0.05, -0.005, 0.004, 0.004, 32], [DOWN, -0.008, 0.0035, 0.034, -0.003, -0.002, 0.024, 32]])],
    at(UNDER, [[DOWN, -0.004, 0.0125, 0.03, -0.003, 0.03, 0.02, 32], [0.372, -0.016, 0.0045, 0.07, -0.0105, 0.0035, 0, 31], [0.435, 0.013, 0.003, 0.066, -0.0085, 0.0035, 0, 31], [UP, 0.002, 0.0125, 0.026, 0.001, 0.03, 0.014, 32]]),
    [...at(NEEDLE, [[UP, -0.03, 0.006, 0.034, -0.026, -0.01, 0.022, 32], [0.478, -0.17, 0.17, 0.23, -0.05, 0, 0.035, 33], [0.55, -0.11, 0.22, 0.3, -0.045, 0, 0.05, 33], [0.62, 0.02, 0.27, 0.37, -0.02, 0.01, 0.07, 33], [0.68, 0, 0.34, 0.62, 0, 0.14, 0, 33], [HALL, 0, 0.34, 0.62, 0, 0.14, 0, 33]])],
    [[HALL, -0.55, 1.5, 2.3, -0.15, 0.8, -1.2, 36], [0.735, -0.55, 1.55, 2.4, -0.15, 0.8, -1.2, 36], [0.8, -1.7, 2.3, 5.4, -0.6, 1.0, -3.5, 40], [0.9, 1.7, 3.0, 6.6, 0.1, 1.45, -4, 42], [1, 2.2, 3.1, 5.8, 0.3, 1.45, -4, 42]],
  ],
  tall: [
    [[0, -0.35, 1.3, 4.3, 0.02, 1.36, 0, 42], [0.03, -0.35, 1.3, 4.25, 0.02, 1.36, 0, 42], [0.1, 1.2, 0.62, 2.4, 0.12, 0.62, 0, 42], [0.155, 1.05, 0.72, 1.75, 0.2, 0.72, 0, 42], [0.2, 0.62, 1.4, 1.1, 0.16, 1.14, 0.02, 42], [0.24, -0.22, 1.34, 0.8, 0.06, 1.14, 0.03, 42],
      ...at(NEEDLE, [[0.285, -0.1, 0.05, 0.19, -0.004, 0.03, 0, 42], [0.315, -0.05, 0.02, 0.076, -0.001, 0.012, 0, 42], [0.342, -0.028, 0.013, 0.06, -0.001, 0.009, 0.004, 42], [DOWN, -0.008, 0.0035, 0.034, -0.003, -0.004, 0.026, 42]])],
    at(UNDER, [[DOWN, -0.004, 0.0125, 0.03, -0.003, 0.032, 0.022, 42], [0.372, -0.012, 0.0055, 0.086, 0, 0.009, 0, 42], [0.435, 0.013, 0.0035, 0.08, 0, 0.009, 0, 42], [UP, 0.002, 0.0125, 0.026, 0.001, 0.032, 0.016, 42]]),
    [...at(NEEDLE, [[UP, -0.03, 0.006, 0.034, -0.026, -0.012, 0.024, 42], [0.478, -0.17, 0.2, 0.28, 0.0, 0.02, 0.035, 42], [0.55, -0.11, 0.26, 0.36, 0.0, 0.03, 0.05, 42], [0.62, 0.02, 0.32, 0.45, 0, 0.04, 0.07, 42], [0.68, 0, 0.4, 0.75, 0, 0.18, 0, 42], [HALL, 0, 0.4, 0.75, 0, 0.18, 0, 42]])],
    [[HALL, -0.4, 1.6, 2.6, 0, 1.1, -1.2, 46], [0.735, -0.4, 1.65, 2.7, 0, 1.1, -1.2, 46], [0.8, -1.2, 2.6, 6.0, -0.3, 1.5, -3.5, 48], [0.9, 1.1, 3.2, 7.0, 0.1, 1.7, -4, 48], [1, 1.4, 3.3, 6.2, 0.2, 1.7, -4, 48]],
  ],
} as { wide: Key[][]; tall: Key[][] };

/** How many stitches the machine has made: your scrolling works the treadle. */
const LAST = DESIGN.list.length + 0.5, SEWN = [[0, -44], [0.05, -40], [0.24, -8], [0.28, 0], [0.345, 9], [DOWN, 10], [UP, 14.4], [0.46, 16], [0.49, DESIGN.plain], [0.625, LAST], [0.7, LAST], [1, LAST + 40]];

/** A smooth way through the points above, without overshooting them. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h)), d = (b[c] - a[c]) / h;
  const slope = (j: number) => { if (j <= 0 || j >= k.length - 1) return 0; const l = (k[j][c] - k[j - 1][c]) / (k[j][0] - k[j - 1][0]), r = (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const lim = 3 * Math.abs(d), m0 = Math.max(-lim, Math.min(lim, i === 0 ? d : slope(i))), m1 = Math.max(-lim, Math.min(lim, i + 1 === k.length - 1 ? d : slope(i + 1))), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * h * m1;
}


const PICS = ["hall", "skin", "metal", "slope", "denim", "weave", "shade", "shades"], DATA = ["metal", "slope", "weave", "shade", "shades"];
function make(gl: THREE.WebGLRenderer, scene: THREE.Scene, kit: Awaited<ReturnType<typeof load>>, pics: THREE.Texture[], light: THREE.Texture) {
  const t: Maps = Object.fromEntries(PICS.map((n, i) => [n, pics[i]])), max = gl.capabilities.getMaxAnisotropy(), u = world();
  for (const n of PICS) { const m = t[n]; m.colorSpace = DATA.includes(n) ? THREE.NoColorSpace : THREE.SRGBColorSpace; m.anisotropy = n === "hall" ? 1 : Math.min(n === "denim" || n === "weave" ? 8 : 4, max); if (n === "denim" || n === "weave" || n === "shades") m.wrapS = m.wrapT = THREE.RepeatWrapping; if (n === "skin" || n === "metal" || n === "slope") m.flipY = false; m.needsUpdate = true; }
  scene.environment = hallLight(gl, light.image as HTMLImageElement);
  const near: [number, number, number][] = [], far: [number, number, number][] = []; for (let z = -12; z <= 3; z++) for (let x = -6; x <= 6; x++) { const h = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; (z > -2 && Math.abs(x) < 4 ? near : far).push([x * GRID[0], z * GRID[1], h - Math.floor(h)]); }
  const one = machines(kit, 0, [[0, 0, 0.5]], t, u), front = machines(kit, 1, near, t, u), back = machines(kit, 2, far, t, u), c = cloth(t, u), s = small(u), k = hook(t, u), h = hall(t, u), d = dust();
  h.own.uField.value.set(-6.5 * GRID[0], 6.5 * GRID[0], -12.5 * GRID[1], 3.5 * GRID[1]);
  const key = new THREE.DirectionalLight("#fff0d8", 3); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 3;
  const all = [h.o, one.o, front.o, back.o, c.o, c.st, s.all, k.all, d, key, key.target]; scene.add(...all);
  return { u, one, front, back, cloth: c, small: s, hook: k, hall: h, dust: d, key, all };
}
type Set3D = ReturnType<typeof make>;

const LOOK = new THREE.Vector3(), EYE = new THREE.Vector3(), FOCUS = new THREE.Vector3(), AIM = new THREE.Vector3(0.62, 0.68, 0.38).normalize();
let warmed = false;

/** Everything that moves, for one moment of the scroll. */
function act(set: Set3D, gl: THREE.WebGLRenderer, p: number, time: number) {
  const { u, cloth: c, small: s } = set, shot = p < DOWN ? 0 : p < UP ? 1 : p < HALL ? 2 : 3, sewn = along(SEWN, p, 1), show = (o: THREE.Object3D, on: boolean) => { o.visible = !warmed || on; };
  u.uTime.value = time; u.uS.value = sewn; u.uDim.value = shot === 1 ? 0.62 : 1;
  show(set.one.o, shot === 0 || shot === 2);  show(set.hook.all, shot === 1); show(s.all, shot === 0 || shot === 2); show(set.dust, shot === 0 || shot === 3); set.dust.u.uTime.value = time;
  if (shot === 0 || shot === 2) set.one.run(sewn); else if (shot === 1) set.hook.run(sewn); else { const run = sewn + time * 0.45; set.front.run(run); set.back.run(run); }

  // the cloth: on the table, then up to the camera, away, and back at the very end
  const covered = shot === 3 && p < 0.7385; // nothing behind the cloth needs drawing yet
  const fly = shot === 3 ? 1 : part(p, 0.632, 0.688), end = part(p, 0.925, 0.978), go = shot === 3 ? (p < 0.86 ? part(p, 0.738, 0.79) : 1 - end) : 0; c.own.uFly.value = fly; c.own.uGo.value = go; show(set.front.o, shot === 3 && !covered); show(set.back.o, shot === 3 && !covered); show(set.hall.o, !covered); show(c.o, shot !== 1 && go < 0.999); show(c.st, shot !== 1 && go < 0.999 && p < 0.86);
  under(Math.min(sewn, DESIGN.list.length), c.own.uAt.value); c.sewn(warmed ? Math.min(sewn, DESIGN.list.length) : DESIGN.list.length); c.own.uFoot.value = 1 - part(p, 0.63, 0.65); c.own.uFlat.value = 0;
  const up = 0.0035 - 0.0165 * Math.cos(sewn * Math.PI * 2); s.needle.position.set(NEEDLE.x, NEEDLE.y - 0.0008 + up + 0.0005, NEEDLE.z);
  set.hall.own.uCrowd.value = shot === 3 ? 1 : 0; set.hall.own.uC.value.set(shot === 3 ? 0 : 1, shot === 3 ? 3.2 : 2.6, shot === 3 ? 0.5 : 1.5);
  set.hall.own.uBlur.value = shot === 1 ? 5.2 : shot === 3 ? 0.4 * (1 - part(p, 0.75, 0.8)) : Math.max(0.35 * part(p, 0, 0.02), 2.2 * part(p, 0.06, 0.1), 3.4 * part(p, 0.24, 0.3)) * (1 - 0.35 * part(p, 0.46, 0.5));

  // the sun through the windows, with a shadow that fits what the camera looks at
  const w = shot === 2 ? mix(0.05, 0.32, part(p, UP, 0.48)) : mix(mix(0.95, 0.3, part(p, 0.2, 0.25)), 0.035, part(p, 0.25, 0.3)), k = set.key; k.intensity = shot === 1 ? 2.4 : 3.2; k.castShadow = shot === 0 || shot === 2 || !warmed;
  FOCUS.set(0.02, 0.62, 0.02).lerp(NEEDLE, shot === 2 ? 1 : part(p, 0.19, 0.27)); if (shot === 1) FOCUS.copy(UNDER); k.target.position.copy(FOCUS); k.position.copy(FOCUS).addScaledVector(AIM, 2.4); k.target.updateMatrixWorld();
  const cam = k.shadow.camera; cam.left = cam.bottom = -w; cam.right = cam.top = w; cam.near = 0.6; cam.far = 4.2; cam.updateProjectionMatrix(); k.shadow.normalBias = w * 0.012; k.shadow.bias = -0.00025; gl.shadowMap.needsUpdate = k.castShadow;
}

function Journey({ onReady }: Pick<Props, "onReady">) {
  const { gl, scene } = useThree(), pics = useLoader(THREE.TextureLoader, PICS.map((n) => `/set/${n}.webp`)), light = useLoader(THREE.TextureLoader, "/set/light.webp"), [set, setSet] = useState<Set3D | null>(null);
  const v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0 });
  useEffect(() => { let live = true, mine: Set3D | null = null; load().then((kit) => { if (!live) return; mine = make(gl, scene, kit, pics, light); setSet(mine); onReady(); }); return () => { live = false; if (mine) scene.remove(...mine.all); }; }, [gl, scene, pics, light, onReady]);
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
    const p = s.p, tall = size.width < size.height, a = size.width / size.height, k = FILM[tall ? "tall" : "wide"][p < DOWN ? 0 : p < UP ? 1 : p < HALL ? 2 : 3];
    if (hero) {
      const say = p < 0.045 ? "0" : p > 0.08 && p < 0.165 ? "1" : p > 0.19 && p < 0.262 ? "2" : p > 0.285 && p < 0.345 ? "3" : p > 0.372 && p < 0.442 ? "4" : p > 0.485 && p < 0.615 ? "5" : p > 0.79 && p < 0.915 ? "6" : "-";
      if (hero.dataset.say !== say) hero.dataset.say = say;
      const n = String(p < 0.262 || p > 0.735 ? "" : Math.floor(Math.max(0, along(SEWN, p, 1)))); if (hero.dataset.count !== n) { if (n) { hero.dataset.count = n; const b = hero.querySelector(".count b"); if (b) b.textContent = n; } else delete hero.dataset.count; }
      hero.style.setProperty("--words", String(1 - part(p, 0.012, 0.045))); hero.style.setProperty("--through", String(part(p, 0.976, 0.995)));
    }
    EYE.set(along(k, p, 1), along(k, p, 2), along(k, p, 3)); LOOK.set(along(k, p, 4), along(k, p, 5), along(k, p, 6)); const reach = Math.min(6, EYE.distanceTo(LOOK));
    cam.position.copy(EYE); cam.lookAt(LOOK); cam.translateX(s.sx * reach * 0.035); cam.translateY(-s.sy * reach * 0.02); cam.lookAt(LOOK);
    const open = tall ? 1 : Math.min(1.4, Math.max(0.94, 1.9 / a)), h = Math.tan((along(k, p, 7) * Math.PI) / 360) * open; cam.near = Math.min(0.1, Math.max(0.0016, reach * 0.05)); cam.fov = (Math.atan(h) * 360) / Math.PI; cam.updateProjectionMatrix(); cam.updateMatrixWorld();

    // the lifted cloth fills the view: 0.24 of it is written on, the rest hangs over the edges
    const c = set.cloth.own, wide = tall ? 0.29 : Math.min(0.345, 0.25 * a), far = 0.5, big = (2 * h * far * a) / wide, e = cam.matrixWorld.elements;
    c.uX.value.set(e[0], e[1], e[2]).multiplyScalar(big); c.uY.value.set(e[4], e[5], e[6]).multiplyScalar(big); c.uZ.value.set(e[8], e[9], e[10]).multiplyScalar(big); c.uO.value.copy(cam.position).addScaledVector(c.uZ.value, -far / big); c.uTall.value = Math.max(0, wide / a / 0.235 - 1);
    act(set, gl, p, state.clock.elapsedTime);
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
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} shadows={{ type: THREE.PCFShadowMap, autoUpdate: false }} camera={{ position: [-0.6, 1.15, 3.1], fov: 33, near: 0.1, far: 90 }}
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
