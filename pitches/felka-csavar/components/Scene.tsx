"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { bench, dome, last, load, many, metal, pier, shopLight, swarm, windowTo, type Kit, type Night } from "@/lib/parts";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };

const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const CUT = 0.56; // through the screw head, out over the river

/** The journey, by how far the page is scrolled (0 to 1): [scroll, camera x y z, looks at x y z, lens]. Centimetres in the workshop, metres over the river. */
const WIDE = [
  [0, -3.2, 5.6, 14.5, 0.6, 2.3, -4, 33], [0.04, -3.0, 5.4, 14, 0.5, 2.2, -4, 33], [0.13, 1.6, 3.0, 9, 0.35, 1.5, 0, 30], [0.2, 1.3, 0.7, 4.4, 0.1, -0.5, 0, 34], [0.29, -0.85, -1.9, 1.9, 0.05, -2.1, 0, 42], [0.38, 0.75, -4.0, 1.9, -0.05, -3.7, 0, 42],
  [0.44, 2.4, -0.7, 5.2, 0.2, -1.5, 0, 34], [0.49, 1.6, 3.4, 4.6, 0, 0, 0, 30], [0.53, 0.1, 2.4, 0.5, 0, 0, 0, 30], [0.5595, 0, -0.176, 0.002, 0, -0.28, 0, 33],
  [0.5605, 0, 0, 0, 0, 0, -100, 33], [0.6, 0, 1.5, 4, 3, 2.5, -100, 33], [0.67, 2, 5, 8, 0, 6, -100, 33], [0.74, -13, 9, -22, -17, 11, -94, 33], [0.79, -13, 13, -34, 6, 13, -130, 33], [0.835, -2, 3, -62, 14, 3, -169, 32], [0.885, 3, -3, -88, 15, -4, -169, 32],
  [0.93, 0, 0, 0, 0, 0, -100, 33], [1, 0, 0, 0, 0, 0, -100, 33],
];
const TALL = [
  [0, -1.2, 6.4, 21, 1.0, 6.6, -4, 44], [0.04, -1.2, 6.2, 20, 0.9, 6.2, -4, 44], [0.13, 1.4, 3.6, 11, 0.2, 3.1, 0, 44], [0.2, 1.0, 0.9, 5, 0.05, 0.3, 0, 48], [0.29, -0.6, -1.8, 2.3, 0.05, -1.7, 0, 54], [0.38, 0.6, -3.8, 2.3, 0, -3.2, 0, 54],
  [0.44, 1.9, -0.2, 6.6, 0, -1.0, 0, 46], [0.49, 1.2, 4, 5, 0, 0, 0, 40], [0.53, 0.1, 2.8, 0.5, 0, 0, 0, 40], [0.5595, 0, -0.176, 0.002, 0, -0.28, 0, 40],
  [0.5605, 0, 0, 0, 0, 0, -100, 40], [0.61, 0, 1.5, 4, -22, 1, -100, 40], [0.67, 2, 5, 8, -10, 7, -100, 40], [0.74, -6, 9, -12, -26, 7, -94, 40], [0.79, -8, 11, -30, -8, 10, -130, 40], [0.835, 2, 1, -62, 15, 1, -169, 40], [0.885, 5, -3, -88, 17, -5, -169, 40],
  [0.93, 0, 0, 0, -24, 1.5, -100, 40], [1, 0, 0, 0, -24, 1.5, -100, 40],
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

const PICS = ["light", "shop", "chip", "pine", "river", "bridge", "pier1", "pier2"].map((n) => `/set/${n}.webp`).concat("/set/shade.png");
const PITCH = 0.29, LONG = 6;

function build(gl: THREE.WebGLRenderer, scene: THREE.Scene, maps: THREE.Texture[], kit: Kit) {
  const [light, shop, chip, pine, river, bridge, p1, p2, shade] = maps;
  for (const m of maps) { m.colorSpace = m === shade || m === light ? THREE.NoColorSpace : THREE.SRGBColorSpace; m.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); }
  for (const m of [chip, pine]) m.wrapS = m.wrapT = THREE.RepeatWrapping;
  shade.flipY = false; shade.generateMipmaps = false; shade.minFilter = THREE.LinearFilter; shade.needsUpdate = true;
  shop.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = shopLight(gl, light.image as HTMLImageElement); scene.background = shop; scene.backgroundRotation.set(0, -0.72, 0);
  const u: Night = { tRiver: { value: river }, tBridge: { value: bridge }, uShow: { value: 0 }, uTime: { value: 0 }, uStorm: { value: 0 }, uBuild: { value: 0 }, uEye: { value: new THREE.Vector3() }, uSize: { value: new THREE.Vector2(1, 1) }, uLens: { value: 1 } };
  const b = { uDeep: { value: 0 }, uGap: { value: 0 }, uDark: { value: 0 } }, dark = { value: 1 }, one = { value: 1 };
  const looks: [string, string, number, number][] = [["b10", "#dbe0e4", 0.3, 0.15], ["b8", "#efe9e0", 0.22, 0.125], ["n10", "#dbe0e4", 0.3, 1], ["w10", "#e2e6e9", 0.26, 1], ["chip", "#d9a544", 0.27, 1], ["long", "#2b2c30", 0.36, 0.175]];
  const wood = bench(chip, pine, shade, b), shopSet = new THREE.Group(), heap = looks.map(([k, c, r, pitch]) => { const m = new THREE.Mesh(many(kit, k, [4, 4]), metal(c, r, pitch, dark)); m.frustumCulled = false; return m; });
  const screw = new THREE.Group(); screw.add(new THREE.Mesh(kit.geo.screw, metal("#dca847", 0.24, 1, one, false)), new THREE.Mesh(kit.geo.slot, windowTo(u)));
  const lamp = new THREE.DirectionalLight("#fff2dc", 2.6); lamp.position.set(8, 9, 7);
  shopSet.add(wood.all, screw, lamp, ...heap);
  const nightSet = new THREE.Group(), sky = dome(u), end = last(kit, u), flock = swarm(kit, u), piers = [pier(p1, [250, 440, 436, 556], 94), pier(p2, [812, 926, 404, 466], 244)]; nightSet.add(sky, ...piers, flock, end.all);
  return { shopSet, nightSet, wood, screw, sky, end, flock, piers, u, b, dark, lamp };
}

const V = new THREE.Vector3(), UP = new THREE.Vector3(), GAP = new THREE.Vector3(17.6, -15.6, -168.2), LAID = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-0.86, 0.12, 0.42).normalize()), HANG = new THREE.Quaternion(), EUL = new THREE.Euler();

function Journey({ onReady }: Pick<Props, "onReady">) {
  const { gl, scene } = useThree(), maps = useLoader(THREE.TextureLoader, PICS), [set, setSet] = useState<ReturnType<typeof build> | null>(null);
  const v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0 });
  useEffect(() => {
    let live = true;
    load().then((kit) => { if (!live) return; const s = build(gl, scene, maps, kit); scene.add(s.shopSet, s.nightSet); setSet(s); onReady(); });
    return () => { live = false; };
  }, [gl, scene, maps, onReady]);
  useEffect(() => () => { if (set) scene.remove(set.shopSet, set.nightSet); }, [scene, set]);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { v.current.px = (e.clientX / innerWidth - 0.5) * 2; v.current.py = (e.clientY / innerHeight - 0.5) * 2; } };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame((state, step) => {
    if (!set) return;
    const s = v.current, dt = Math.min(step, 0.05), { size } = state, cam = state.camera as THREE.PerspectiveCamera, hero = gl.domElement.closest<HTMLElement>(".hero"), track = hero?.parentElement, time = state.clock.elapsedTime, { u, b } = set;
    let to = 0;
    if (hero && track && track.offsetHeight > size.height * 1.5) to = Math.min(1, Math.max(0, (hero.getBoundingClientRect().top - track.getBoundingClientRect().top) / (track.offsetHeight - size.height)));
    s.p += (to - s.p) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - s.p) < 1e-5) s.p = to;
    const ease = 1 - Math.exp(-dt * 4); s.sx += (s.px - s.sx) * ease; s.sy += (s.py - s.sy) * ease;
    const p = s.p, tall = size.width < size.height, k = tall ? TALL : WIDE, night = p >= CUT, seen = !!hero?.querySelector(".room[data-ready]");
    if (hero) {
      const say = p < 0.09 ? "0" : p > 0.24 && p < 0.42 ? "1" : p > 0.572 && p < 0.625 ? "2" : p > 0.66 && p < 0.775 ? "3" : p > 0.962 ? "4" : "-";
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", String(1 - part(p, 0.025, 0.08)));
    }
    if (!warmed) set.shopSet.visible = set.nightSet.visible = true; // once while hidden, so nothing stutters when it first appears
    else { set.shopSet.visible = !night; set.nightSet.visible = night; }

    // the workshop: the screw turns once for every step of its thread
    const deep = LONG * part(p, 0.135, 0.475) ** 1.0, idle = time * 0.5 * (1 - part(p, 0.05, 0.13));
    set.screw.position.y = LONG - deep; set.screw.rotation.y = -(deep / PITCH) * Math.PI * 2 - idle;
    b.uDeep.value = deep; b.uGap.value = 0.24 * (1 - part(deep, 5.55, 5.98)); set.wood.beam.position.y = -b.uGap.value;
    const ride = part(p, 0.17, 0.26) * (1 - part(p, 0.41, 0.46)); b.uDark.value = ride; set.dark.value = 1 - 0.55 * ride; scene.backgroundIntensity = 0.8 - 0.45 * ride; scene.environmentIntensity = 1.15;

    // the river: the storm, the building, the last bolt, the lights
    u.uTime.value = time; u.uStorm.value = part(p, 0.6, 0.71); u.uBuild.value = Math.min(1, Math.max(0, (p - 0.675) / 0.165)); u.uShow.value = Math.max(0, (p - 0.93) / 0.05);
    const fly = part(p, 0.815, 0.888), on = p > 0.782 && u.uShow.value < 0.1;
    set.end.all.visible = on || !warmed;

    cam.position.set(along(k, p, 1), along(k, p, 2), along(k, p, 3));
    V.set(along(k, p, 4), along(k, p, 5), along(k, p, 6));
    const sway = night ? 0.5 * (1 - u.uShow.value * 0.6) : 0.35 * (1 - 0.7 * ride) * (1 - part(p, 0.47, 0.53)); cam.position.x += s.sx * sway; cam.position.y -= s.sy * sway * 0.5;
    const down = night ? 0 : part(p, 0.47, 0.53); cam.up.copy(UP.set(0, 1 - down, -down).normalize()); cam.lookAt(V);
    const a = size.width / size.height, open = tall ? 1 : Math.min(1.35, Math.max(1, 1.5 / a)); cam.fov = night ? along(k, p, 7) : (Math.atan(Math.tan((along(k, p, 7) * Math.PI) / 360) * mix(open, 1, part(p, 0.5, 0.555))) * 360) / Math.PI;
    if (night && a > 2.18) cam.fov = (Math.atan(0.64 / a) * 360) / Math.PI; // very wide windows: stay inside the photo
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    set.sky.position.copy(cam.position); u.uEye.value.copy(cam.position); gl.getDrawingBufferSize(u.uSize.value); u.uLens.value = Math.tan(((tall ? 40 : 33) * Math.PI) / 360) * Math.min(1, 2.18 / a);

    if (on || !warmed) {
      // it hangs in front of us, then flies to the gap in the middle of the bridge
      const e = set.end.all, near = part(p, 0.782, 0.82); V.set(mix(3.4, 1.7, near), mix(-3.2, -0.1, near) - 0.4, -9).applyMatrix4(cam.matrixWorld); e.position.lerpVectors(V, GAP, fly * fly); e.scale.setScalar(mix(0.42, 2.3, fly * fly));
      HANG.setFromEuler(EUL.set(0.5 + Math.sin(time * 0.7) * 0.06, time * 0.35 + p * 40, -0.75)); e.quaternion.slerpQuaternions(HANG, LAID, part(p, 0.83, 0.88)); set.end.nut.position.y = mix(-4.6, -0.9, part(p, 0.83, 0.893)); set.end.nut.rotation.y = set.end.nut.position.y * 9;
    }
    warmed ||= seen;
  }, -1);
  return null;
}
let warmed = false;

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [-3, 5, 14], fov: 33, near: 0.012, far: 3200 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.setClearColor("#0a1230"); }}>
        <Suspense fallback={null}>
          <Journey onReady={has} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
