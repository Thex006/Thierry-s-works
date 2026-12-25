"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { build, load, room, SUN, TOP, WALL, world, type Food, type Maps, type World } from "@/lib/book";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };

const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const spring = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2); // a little too far, then back

/** The journey, by how far the page is scrolled (0 to 1): [scroll, camera x y z, looks at x y z, lens]. */
const END = [[0.795, 1.95, 5.3, -13.5, 1.93, 5.2, -25, 33], [0.835, 1.93, 5.2, -17.6, 1.93, 5.2, -25, 33], [0.862, 1.93, 5.25, -16, 1.93, 5.25, -25, 33], [0.9, 1.85, 6.6, -4, 1.8, 6.4, -25, 34], [0.94, 1.2, 9, 22, 1.1, 10.5, -25, 34], [0.985, 0, 12, 66, 0, 14.5, -25, 34], [1, 0, 12, 68, 0, 14.5, -25, 34]];
const WIDE = [
  [0, -1.3, 3.6, 6.6, -1.5, 0.15, -0.3, 33], [0.03, -1.3, 3.6, 6.5, -1.5, 0.15, -0.3, 33],
  [0.1, 0.75, 3.7, 3.3, 0.72, 0.1, -0.1, 34], [0.14, 0.9, 3.4, 3.2, 0.85, 0.15, -0.1, 34], [0.21, 1.6, 2.3, 3.5, 0.95, 0.35, -0.1, 34], [0.25, 1.5, 2.1, 4.1, 0.9, 0.5, 0, 34],
  [0.31, 0.4, 2.0, 6.6, 0.75, 1.0, 0.4, 36], [0.37, 0.7, 2.6, 6.0, 0.9, 0.9, 0.2, 36], [0.43, 1.0, 3.6, 3.7, 1.05, 0.2, 0, 34], [0.5, 0.9, 2.4, 3.9, 1.65, 0.4, 0.05, 33], [0.58, 0.1, 1.75, 3.7, 1.95, 0.36, 0.3, 34], [0.615, 0.4, 2.4, 4.6, 1.2, 0.4, 0.1, 34],
  [0.655, 0, 3.4, 6.8, 0, 0.3, 0, 35], [0.7, 0.2, 3.2, 7.6, 0.4, 0.9, 0, 36], [0.75, 1.0, 4.4, 1.5, 1.6, 4.5, -14, 36], ...END];
const TALL = [
  [0, 0.05, 7.2, 8.4, 0.05, 1.75, -0.6, 44], [0.03, 0.05, 7.2, 8.3, 0.05, 1.75, -0.6, 44],
  [0.1, 1.0, 6.0, 3.7, 1.0, 0.5, -0.35, 44], [0.14, 1.05, 5.8, 3.6, 1.05, 0.5, -0.35, 44], [0.21, 1.4, 4.2, 5.2, 1.05, 0.75, -0.2, 44], [0.25, 1.3, 3.7, 6.2, 0.95, 0.95, 0, 44],
  [0.31, 0.6, 3.2, 9.0, 0.8, 1.2, 0.4, 46], [0.37, 0.7, 3.8, 8.6, 0.9, 1.2, 0.2, 46], [0.43, 1.1, 6.0, 4.4, 1.1, 0.6, -0.2, 44], [0.5, 0.9, 3.9, 5.7, 1.12, 0.85, 0, 44], [0.58, 0.2, 3.2, 5.9, 1.2, 0.75, 0.3, 44], [0.615, 0.5, 4.2, 6.8, 1.0, 0.8, 0.1, 44],
  [0.655, 0, 6, 10, 0, 0.9, 0, 46], [0.7, 0.4, 5, 10.5, 0.6, 1.3, 0, 46], [0.75, 1.2, 4.8, 3, 1.7, 4.6, -14, 42], ...END.map((k) => [...k.slice(0, 7), 38])];

/** A smooth way through the points above, without overshooting them. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h)), d = (b[c] - a[c]) / h;
  const slope = (j: number) => { if (j <= 0 || j >= k.length - 1) return 0; const l = (k[j][c] - k[j - 1][c]) / (k[j][0] - k[j - 1][0]), r = (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const lim = 3 * Math.abs(d), m0 = Math.max(-lim, Math.min(lim, i === 0 ? d : slope(i))), m1 = Math.max(-lim, Math.min(lim, i + 1 === k.length - 1 ? d : slope(i + 1))), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * h * m1;
}

/** What each ingredient does: where it is drawn, where it hangs while the page turns, half its height, its round parts for the shade. */
const COOK = [
  ["apple", [0.45, -0.8], [-0.45, 1.3, 2.0], 0.44, [[0, 0, 0, 0.43]], 0],
  ["lemon", [1.75, -0.15], [0.85, 1.72, 2.2], 0.36, [[0.17, 0, -0.08, 0.32], [-0.17, 0, 0.08, 0.32]], 0.012],
  ["ginger", [0.62, 0.86], [2.1, 1.25, 1.9], 0.15, [[0.36, 0, -0.02, 0.15], [0, 0, 0, 0.17], [-0.36, 0, 0.02, 0.16]], 0.024],
] as const;
const CAKE = new THREE.Vector3(1.12, TOP + 0.004, -0.1), CUT = (-68 * Math.PI) / 180, OUT = new THREE.Vector3(Math.cos(CUT), 0, -Math.sin(CUT));
const HOME = new THREE.Vector3(1.931, 5.2, WALL - 1.17), SHUT = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, -1, 0))), FLAT = new THREE.Quaternion(), MIDDLE = new THREE.Vector3(1.2, 0.235, 0);

const WALLSUN = new THREE.Vector3(-0.62, 0.42, 0.62).normalize();
const PICS = ["p1", "p2", "p3", "p4", "cover", "spine", "cloth-n", "oak", "oak-n", "lightA", "lightB", "props-light", "apple", "apple-n", "lemon", "lemon-n", "ginger", "ginger-n", "cake", "cake-n", "cut", "wooden_cutting_board", "wooden_spoon", "wooden_bowl_01", "food_pears_asian_01", "pot_enamel_01", "yellow_onion", "wall0", "wall1", "wall2", "wall3", "wall4"], DATA = ["cloth-n", "oak-n", "lightA", "lightB", "props-light", "apple-n", "lemon-n", "ginger-n", "cake-n"], LIGHTS = ["/set/room.webp"];

function make(gl: THREE.WebGLRenderer, scene: THREE.Scene, kit: Awaited<ReturnType<typeof load>>, pics: THREE.Texture[], light: THREE.Texture) {
  const t: Maps = Object.fromEntries(PICS.map((n, i) => [n, pics[i]])), max = gl.capabilities.getMaxAnisotropy();
  for (const n of PICS) { const m = t[n]; m.colorSpace = DATA.includes(n) ? THREE.NoColorSpace : THREE.SRGBColorSpace; m.anisotropy = /^p\d|oak|cover/.test(n) ? Math.min(8, max) : 1; if (n.startsWith("oak")) m.wrapS = m.wrapT = THREE.RepeatWrapping; if (n === "cloth-n") { m.wrapS = m.wrapT = THREE.RepeatWrapping; m.repeat.set(4, 5); } m.needsUpdate = true; }
  const u = world(), b = build(kit, t, u), sun = new THREE.DirectionalLight("#ffdba8", 2.5); sun.position.copy(SUN).multiplyScalar(30); scene.environment = room(gl, light.image as HTMLImageElement);
  scene.add(...b.things, sun);
  return { ...b, u, sun, all: [...b.things, sun] };
}
type Set3D = ReturnType<typeof make>;

const LOOK = new THREE.Vector3(), EYE = new THREE.Vector3(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
let warmed = false;

/** Everything that moves, for one moment of the scroll. */
function act(set: Set3D, p: number, time: number, all: boolean) {
  const { food, book, u } = set, balls = (u as World).uBall.value; let n = 0;
  const ball = (x: number, y: number, z: number, r: number) => { if (n < balls.length) balls[n++].set(x, y, z, r); };

  for (const [name, at, air, tallness, round, late] of COOK) {
    const f = food[name] as Food, grow = spring((p - 0.132 - late) / 0.055), up = part(p, 0.24 + late * 0.6, 0.3 + late * 0.6), over = part(p, 0.362 + late * 0.5, 0.405 + late * 0.4), fall = part(p, 0.395 + late * 0.4, 0.426 + late * 0.4), flat = Math.max(0.004, grow * (1 - part(p, 0.409 + late * 0.4, 0.427 + late * 0.4))), size = 1 - 0.45 * fall;
    f.all.visible = all || p < 0.44; f.own.uFlat.value = flat; f.own.uReal.value = part(p, 0.146 + late, 0.2 + late) * (1 - part(p, 0.404 + late * 0.4, 0.426 + late * 0.4)); f.own.uInk.value = 1 - part(p, 0.424, 0.438); f.own.uUp.value = part(flat, 0.05, 0.4);
    const bob = up * (1 - over) * Math.sin(time * 1.1 + late * 200) * 0.05, x = mix(mix(at[0], air[0], up), CAKE.x + (at[0] - 1.1) * 0.35, over), z = mix(mix(at[1], air[2], up), CAKE.z + at[1] * 0.35, over), y = mix(mix(TOP + 0.004 + tallness, air[1], up), mix(2.1, TOP + 0.004 + tallness * 0.6, fall), over) + bob;
    f.all.position.set(x, y, z); f.all.scale.setScalar(size); f.all.quaternion.setFromEuler(E.set(up * 2.2 + over * 4.08, up * 2.6 + over * 3.68, up * 0.7 - over * 0.7));
    if (p < 0.44) for (const [bx, by, bz, r] of round) { V.set(bx, by, bz).applyQuaternion(f.all.quaternion).multiplyScalar(size); ball(x + V.x, TOP + (y + V.y - TOP) * flat, z + V.z, r * size * Math.min(1, flat * 1.05)); }
  }

  const c = food.cake, rise = spring((p - 0.45) / 0.06) * (1 - part(p, 0.63, 0.652)), out = part(p, 0.53, 0.575) * (1 - part(p, 0.598, 0.624));
  c.all.visible = all || (p > 0.41 && p < 0.67); c.own.uFlat.value = Math.max(0.004, rise); c.own.uReal.value = part(p, 0.463, 0.52) * (1 - part(p, 0.622, 0.648)); c.own.uUp.value = part(rise, 0.05, 0.4); c.own.uInk.value = part(p, 0.415, 0.442) * (1 - part(p, 0.652, 0.664));
  c.all.position.copy(CAKE); c.slice.rotation.y = out * 0.75; V.copy(OUT).multiplyScalar(0.7); c.slice.position.copy(OUT).multiplyScalar(out * 0.66).add(V).sub(V.applyEuler(c.slice.rotation));
  if (p > 0.44 && p < 0.66 && rise > 0.01) { for (let i = 0; i < 9; i++) { const a = CUT + ((i + 0.5) / 9) * Math.PI * 2 * 0.9 + 0.33; ball(CAKE.x + Math.cos(a) * 0.68, TOP + 0.36 * rise, CAKE.z - Math.sin(a) * 0.68, 0.42 * Math.min(1, rise)); } ball(CAKE.x + OUT.x * (0.68 + out * 0.62), TOP + 0.36 * rise, CAKE.z + OUT.z * (0.68 + out * 0.62), 0.36 * Math.min(1, rise)); }
  while (n < balls.length) balls[n++].w = 0;

  const turn = part(p, 0.288, 0.366), shut = part(p, 0.655, 0.712), go = part(p, 0.708, 0.8), push = part(p, 0.79, 0.832); book.set(turn, shut);
  Q.copy(FLAT).slerp(SHUT, part(go, 0.1, 0.85)); const s = mix(1, 0.965, go); V.copy(MIDDLE).multiplyScalar(s).applyQuaternion(Q);
  const lift = Math.sin(Math.PI * Math.min(1, go * 1.02)) * 1.1; EYE.set(mix(MIDDLE.x, HOME.x, go), mix(MIDDLE.y, HOME.y, part(go, 0, 0.75)) + lift * 0.8, mix(MIDDLE.z, HOME.z + 3.4, go) - push * 3.4);
  if (go > 0) { book.all.position.copy(EYE).sub(V); book.all.quaternion.copy(Q); book.all.scale.setScalar(s); } else { book.all.position.set(0, 0, 0); book.all.quaternion.identity(); book.all.scale.setScalar(1); }
  u.uEmpty.value = part(p, 0.708, 0.745); u.uLeft.value = part(p, 0.656, 0.68); u.uAway.value = part(p, 0.72, 0.77); set.sun.position.copy(SUN).lerp(WALLSUN, u.uAway.value).multiplyScalar(30); set.sun.intensity = mix(2.5, 7, u.uAway.value);
}

function Journey({ onReady }: Pick<Props, "onReady">) {
  const { gl, scene } = useThree(), pics = useLoader(THREE.TextureLoader, PICS.map((n) => `/set/${n}.webp`)), [light] = useLoader(THREE.TextureLoader, LIGHTS), [set, setSet] = useState<Set3D | null>(null);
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
    const p = s.p, tall = size.width < size.height, k = tall ? TALL : WIDE, a = size.width / size.height;
    if (hero) {
      const say = p < 0.045 ? "0" : p > 0.085 && p < 0.14 ? "1" : p > 0.175 && p < 0.262 ? "2" : p > 0.5 && p < 0.605 ? "3" : p > 0.905 ? "4" : "-";
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", String(1 - part(p, 0.012, 0.045)));
    }
    act(set, p, state.clock.elapsedTime, !warmed);

    const deep = part(p, 0.745, 0.8); // the wall comes into focus when the book flies to it
    EYE.set(along(k, p, 1), along(k, p, 2), along(k, p, 3)); LOOK.set(along(k, p, 4), along(k, p, 5), along(k, p, 6)); const reach = Math.min(12, EYE.distanceTo(LOOK));
    cam.position.copy(EYE); cam.lookAt(LOOK); cam.translateX(s.sx * reach * 0.03 * (1 - 0.7 * deep)); cam.translateY(-s.sy * reach * 0.02 * (1 - 0.7 * deep)); cam.lookAt(LOOK);
    const open = tall ? 1 : Math.min(1.35, Math.max(1, mix(2.4, 1.62, part(p, 0.03, 0.1)) / a)); cam.fov = (Math.atan(Math.tan((along(k, p, 7) * Math.PI) / 360) * open) * 360) / Math.PI;
    const { wall } = set; wall.from(cam.position.z - WALL + (1 - deep) * 40); wall.u.uBlur.value = mix(3.4, 0, deep); wall.u.uDim.value.setScalar(mix(0.42, 1, deep)); set.table.visible = !warmed || p < 0.8 || cam.position.z > 5; scene.environmentIntensity = mix(1, 1.35, deep);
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
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [-1.3, 3.6, 6.6], fov: 33, near: 0.1, far: 400 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1; gl.setClearColor("#1a0e14"); }}>
        <Suspense fallback={null}>
          <Journey onReady={has} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
