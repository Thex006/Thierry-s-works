"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { dome, last, load, pier, shopLight, swarm, windowTo, workshop, zinc, type Kit, type Night } from "@/lib/parts";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };

const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const CUT = 0.56; // through the screw head, out over the river

/** The journey, by how far the page is scrolled (0 to 1): [scroll, camera x y z, looks at x y z, lens]. Centimetres in the workshop, metres over the river. */
const WIDE = [
  [0, -3.2, 5.6, 14.5, 0.6, 2.3, -4, 33], [0.04, -3.0, 5.4, 14, 0.5, 2.2, -4, 33], [0.13, 1.6, 3.0, 9, 0.35, 1.5, 0, 30], [0.2, 1.3, 0.7, 4.4, 0.1, -0.5, 0, 34], [0.29, -0.85, -1.9, 1.9, 0.05, -2.1, 0, 42], [0.38, 0.75, -4.0, 1.9, -0.05, -3.7, 0, 42],
  [0.44, 2.4, -0.7, 5.2, 0.2, -1.5, 0, 34], [0.49, 1.6, 3.4, 4.6, 0, 0, 0, 30], [0.53, 0.1, 2.4, 0.5, 0, 0, 0, 30], [0.5595, 0, -0.176, 0.002, 0, -0.28, 0, 33],
  [0.5605, 0, 0, 0, 0, 0, -100, 33], [0.6, 1, 0.5, -3, 3, 1.5, -100, 33], [0.66, 8, 1, -14, 22, -2, -110, 34], [0.73, 46, -9, -96, 84, -14, -226, 36], [0.785, 74, -17, -158, 96, -13, -240, 38], [0.835, 60, -21, -196, 40, -20, -262, 38], [0.885, 42, -22, -238, 30, -22.5, -272, 36],
  [0.945, 0, 0, 0, 0, 0, -100, 33], [1, 0, 0, 0, 0, 0, -100, 33],
];
const TALL = [
  [0, -1.2, 6.4, 21, 1.0, 6.6, -4, 44], [0.04, -1.2, 6.2, 20, 0.9, 6.2, -4, 44], [0.13, 1.4, 3.6, 11, 0.2, 3.1, 0, 44], [0.2, 1.0, 0.9, 5, 0.05, 0.3, 0, 48], [0.29, -0.6, -1.8, 2.3, 0.05, -1.7, 0, 54], [0.38, 0.6, -3.8, 2.3, 0, -3.2, 0, 54],
  [0.44, 1.9, -0.2, 6.6, 0, -1.0, 0, 46], [0.49, 1.2, 4, 5, 0, 0, 0, 40], [0.53, 0.1, 2.8, 0.5, 0, 0, 0, 40], [0.5595, 0, -0.176, 0.002, 0, -0.28, 0, 33],
  [0.5605, 0, 0, 0, 0, 0, -100, 33], [0.61, 1, 0.5, -3, 30, 1, -100, 33], [0.66, 8, 1, -14, 40, -2, -110, 36], [0.73, 40, -8, -80, 100, -12, -228, 40], [0.785, 66, -17, -140, 100, -10, -236, 40], [0.835, 58, -21, -190, 40, -20, -262, 40], [0.885, 44, -22, -232, 31, -22.5, -272, 40],
  [0.945, 0, 0, 0, 38, 0, -100, 33], [1, 0, 0, 0, 38, 0, -100, 33],
];

/** A smooth way through the points above, without overshooting them. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h)), d = (b[c] - a[c]) / h;
  const cut = (j: number) => k[j][0] === 0.5595 || k[j][0] === 0.5605; // a new place starts afresh
  const slope = (j: number) => { if (j <= 0 || j >= k.length - 1 || cut(j)) return 0; const l = (k[j][c] - k[j - 1][c]) / (k[j][0] - k[j - 1][0]), r = (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const m0 = Math.max(-3 * Math.abs(d), Math.min(3 * Math.abs(d), slope(i))), m1 = Math.max(-3 * Math.abs(d), Math.min(3 * Math.abs(d), k[i + 1][0] === 0.5595 ? d : slope(i + 1))), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * h * m1;
}

// Where the finished pictures of the bench were taken, and how much more they show than the screen does.
const SHOTS = { wide: { at: [0, 0.07, 0.105, 0.14, 0.175, 0.21, 0.25, 0.3, 0.337, 0.375, 0.425, 0.46, 0.495, 0.53], more: 1.13, shape: 2.34 }, tall: { at: [0, 0.07, 0.115, 0.16, 0.205, 0.25, 0.3, 0.375, 0.425, 0.465, 0.5, 0.53], more: 1.06, shape: 0.76 } };
type Way = keyof typeof SHOTS;
const MORE = ["light", "dusk", "river", "bridge", "pier1", "pier2"].map((n) => `/set/${n}.webp`), pics = (w: Way) => [...MORE, ...SHOTS[w].at.map((p) => `/set/${w[0]}${String(Math.round(p * 1000)).padStart(3, "0")}.webp`)];
const PITCH = 0.29, LONG = 6, DEEP = 5.985;

const LOOK = new THREE.Vector3(), UP = new THREE.Vector3();
/** Puts a camera at a place along the way. */
function stand(cam: THREE.PerspectiveCamera, k: number[][], p: number) {
  cam.position.set(along(k, p, 1), along(k, p, 2), along(k, p, 3));
  const down = p >= CUT ? 0 : part(p, 0.47, 0.53);
  cam.up.copy(UP.set(0, 1 - down, -down).normalize());
  return LOOK.set(along(k, p, 4), along(k, p, 5), along(k, p, 6));
}

function build(gl: THREE.WebGLRenderer, scene: THREE.Scene, maps: THREE.Texture[], kit: Kit, way: Way) {
  const [light, dusk, river, bridge, p1, p2, ...shots] = maps, { at, more, shape } = SHOTS[way];
  for (const m of maps) { m.colorSpace = m === light ? THREE.NoColorSpace : THREE.SRGBColorSpace; m.anisotropy = 4; }
  for (const m of shots) { m.generateMipmaps = false; m.minFilter = THREE.LinearFilter; }
  dusk.wrapS = THREE.RepeatWrapping; river.wrapS = THREE.MirroredRepeatWrapping;
  scene.environment = shopLight(gl, light.image as HTMLImageElement);
  const u: Night = { tEnv: { value: dusk }, tRiver: { value: river }, tBridge: { value: bridge }, uShow: { value: 0 }, uTime: { value: 0 }, uStorm: { value: 0 }, uBuild: { value: 0 }, uEye: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector2(1, 1) }, uLens: { value: 1 } };
  const shop = workshop(gl, kit, at.map((p, i) => {
    const k = way === "tall" ? TALL : WIDE, cam = new THREE.PerspectiveCamera((Math.atan(Math.tan((along(k, p, 7) * Math.PI) / 360) * more) * 360) / Math.PI, shape); cam.lookAt(stand(cam, k, p));
    return { at: p, cam, map: shots[i] };
  }));
  const gold = zinc(), screw = new THREE.Group(); screw.add(new THREE.Mesh(kit.geo.body, gold), new THREE.Mesh(kit.geo.head, gold), new THREE.Mesh(kit.geo.slot, windowTo(u)));
  const shopSet = new THREE.Group(); shopSet.add(shop.all, screw);
  const nightSet = new THREE.Group(), sky = dome(u), end = last(kit, u); nightSet.add(sky, pier(p1, [1066, 1126, 408, 492], 231), pier(p2, [484, 556, 408, 474], 299), swarm(kit, u), end.all);
  return { shopSet, nightSet, shop, screw, sky, end, u, maps };
}

const V = new THREE.Vector3(), GAP = new THREE.Vector3(35, -22.9, -265), LAID = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-0.905, 0, -0.427).normalize()), HANG = new THREE.Quaternion(), EUL = new THREE.Euler();

function Journey({ onReady, way }: Pick<Props, "onReady"> & { way: Way }) {
  const { gl, scene } = useThree(), maps = useLoader(THREE.TextureLoader, pics(way)), [set, setSet] = useState<ReturnType<typeof build> | null>(null);
  const warmed = useRef(false), v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0 });
  useEffect(() => {
    let live = true;
    load().then((kit) => { if (!live) return; const s = build(gl, scene, maps, kit, way); for (const m of maps) gl.initTexture(m); scene.add(s.shopSet, s.nightSet); setSet(s); onReady(); });
    return () => { live = false; };
  }, [gl, scene, maps, onReady, way]);
  useEffect(() => () => { if (set) scene.remove(set.shopSet, set.nightSet); }, [scene, set]);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { v.current.px = (e.clientX / innerWidth - 0.5) * 2; v.current.py = (e.clientY / innerHeight - 0.5) * 2; } };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame((state, step) => {
    if (!set) return;
    const s = v.current, dt = Math.min(step, 0.05), { size } = state, cam = state.camera as THREE.PerspectiveCamera, hero = gl.domElement.closest<HTMLElement>(".hero"), track = hero?.parentElement, time = state.clock.elapsedTime, { u } = set;
    let to = 0;
    if (hero && track && track.offsetHeight > size.height * 1.5) to = Math.min(1, Math.max(0, (hero.getBoundingClientRect().top - track.getBoundingClientRect().top) / (track.offsetHeight - size.height)));
    s.p += (to - s.p) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - s.p) < 1e-5) s.p = to;
    const ease = 1 - Math.exp(-dt * 4); s.sx += (s.px - s.sx) * ease; s.sy += (s.py - s.sy) * ease;
    const p = s.p, tall = way === "tall", k = tall ? TALL : WIDE, night = p >= CUT, seen = !!hero?.querySelector(".room[data-ready]");
    if (hero) {
      const say = p < 0.09 ? "0" : p > 0.24 && p < 0.42 ? "1" : p > 0.572 && p < 0.625 ? "2" : p > 0.66 && p < 0.775 ? "3" : p > 0.972 ? "4" : "-";
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", String(1 - part(p, 0.025, 0.08)));
    }
    if (!warmed.current) set.shopSet.visible = set.nightSet.visible = true; // once while hidden, so nothing stutters when it first appears
    else { set.shopSet.visible = !night; set.nightSet.visible = night; }

    // the workshop: the screw turns once for every step of its thread
    const deep = DEEP * part(p, 0.135, 0.475), idle = time * 0.5 * (1 - part(p, 0.05, 0.13)), ride = part(p, 0.17, 0.26) * (1 - part(p, 0.41, 0.46));
    set.screw.position.y = LONG - deep; set.screw.rotation.y = ((DEEP - deep) / PITCH) * Math.PI * 2 - idle;
    if (!night) set.shop.show(p, part(deep, 5.75, 5.95));

    // the river: the storm, the building, the last bolt, the lights
    u.uTime.value = time; u.uStorm.value = part(p, 0.6, 0.71); u.uBuild.value = Math.min(1, Math.max(0, (p - 0.675) / 0.165)); u.uShow.value = Math.max(0, (p - 0.942) / 0.04);
    const fly = part(p, 0.815, 0.888), on = p > 0.782 && u.uShow.value < 0.1;
    set.end.all.visible = on || !warmed.current;

    V.copy(stand(cam, k, p));
    const sway = night ? 0.5 * (1 - u.uShow.value * 0.6) : 0.35 * (1 - 0.7 * ride) * (1 - part(p, 0.47, 0.53)); cam.position.x += s.sx * sway; cam.position.y -= s.sy * sway * 0.5; cam.lookAt(V);
    const a = size.width / size.height, open = tall ? 1 : Math.min(1.12, Math.max(1, 1.5 / a)), inside = night ? Math.min(1, 2.13 / a) : Math.min(1, (tall ? 0.8 : 2.6) / a); // stay inside the pictures
    cam.fov = (Math.atan(Math.tan((along(k, p, 7) * Math.PI) / 360) * (night ? 1 : mix(open, 1, part(p, 0.5, 0.555))) * inside) * 360) / Math.PI;
    cam.near = night ? 0.5 : 0.012; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    set.sky.position.copy(cam.position); u.uEye.value.copy(cam.position); gl.getDrawingBufferSize(u.uSize.value); u.uLens.value = Math.tan((33 * Math.PI) / 360) * Math.min(1, 2.13 / a);

    if (on || !warmed.current) {
      // it hangs in front of us, then flies to the gap in the middle of the bridge
      const e = set.end.all, near = part(p, 0.782, 0.82); V.set(mix(3.4, 1.7, near), mix(-3.2, -0.1, near) - 0.4, -9).applyMatrix4(cam.matrixWorld); e.position.lerpVectors(V, GAP, fly * fly); e.scale.setScalar(mix(0.42, 2.3, fly * fly));
      HANG.setFromEuler(EUL.set(0.5 + Math.sin(time * 0.7) * 0.06, time * 0.35 + p * 40, -0.75)); e.quaternion.slerpQuaternions(HANG, LAID, part(p, 0.83, 0.88)); set.end.nut.position.y = mix(-4.6, -0.9, part(p, 0.83, 0.893)); set.end.nut.rotation.y = set.end.nut.position.y * 9;
    }
    warmed.current ||= seen;
  }, -1);
  return null;
}

const narrow = () => innerWidth < innerHeight - 66;

export default function Scene(p: Props) {
  const [way, setWay] = useState<Way>(() => (narrow() ? "tall" : "wide"));
  useEffect(() => { const on = () => setWay(narrow() ? "tall" : "wide"); addEventListener("resize", on); return () => removeEventListener("resize", on); }, []);
  return <Stage key={way} way={way} {...p} />; // turning a tablet round loads the other pictures
}

function Stage({ way, ...p }: Props & { way: Way }) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [-3, 5, 14], fov: 33, near: 0.012, far: 3200 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.AgXToneMapping; gl.toneMappingExposure = 1.2; gl.setClearColor("#0a1230"); }}>
        <Suspense fallback={null}>
          <Journey onReady={has} way={way} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
