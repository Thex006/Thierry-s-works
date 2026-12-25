"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { dust, KEY, load, room, rooms, violin, type Maps, type U } from "@/lib/violin";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };

const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The journey, by how far the page is scrolled (0 to 1): [scroll, camera x y z, looks at x y z, lens, roll, how far the scroll of the violin (0) or its face (1) is up]. */
const WIDE = [
  [0, 3, 11, 45, -9.5, 17.5, 0, 34, -28, 0], [0.03, 3, 11, 44, -9.2, 17.5, 0, 34, -28, 0],
  [0.09, 12, 5, 17, 0.6, 19, 6, 34, 0, 0.8], [0.15, 9, 7.5, 13, 0, 19.5, 6.6, 34, 0, 1], [0.19, 6.5, 6.5, 13.5, 0.4, 17, 5.4, 36, 0, 1],
  [0.235, 5.4, 11.6, 11, 5.0, 14.6, 3, 42, 0, 0.6], [0.265, 5.55, 13.5, 5.6, 5.2, 14.4, 0, 60, 0, 0.3], [0.285, 5.5, 13.4, 3.4, 4.6, 14.2, -1, 68, 0, 0.35],
  [0.315, 4.2, 7.6, 1.6, 1.0, 12.4, 0.4, 72, 0, 1], [0.35, 1.0, 3.4, 0.75, -0.2, 14, 1.3, 74, 0, 1], [0.42, 0.2, 5.6, 0.6, 0.3, 14.6, 1.5, 70, 0, 1], [0.47, 0.35, 10.2, 0.35, 1.62, 14.85, 1.5, 62, 0, 1], [0.515, 0.3, 11.6, 0.2, 1.6, 14.85, 1.9, 66, 0, 1],
  [0.56, 0.2, 9.4, 1.4, 0.4, 15, 5, 72, 0, 1], [0.6, 6, -12, 24, -0.5, 16, 6, 50, 0, 1], [0.64, 27, -31, 44, -11, 16, 8, 47, 0, 1], [0.7, 33, -25, 46, -11, 17, 8, 47, 0, 1],
  [0.755, 15, 34, 24, -2, 46, 1, 36, 0, 0.55], [0.8, 9, 20, 24, -3.5, 30, 1, 38, -8, 0.3], [0.85, 8, 4, 26, -5, 14, 1, 40, -14, 0.1],
  [0.9, 12, 6, 30, 7, 22, 0, 62, 5, 0], [0.96, 13, 20, 55, 19, 26, 0, 62, 4, 0], [1, 13, 21, 57, 19, 26, 0, 62, 4, 0]];
const TALL = [
  [0, 0, 8, 62, 0, 32, 0, 48, -18, 0], [0.03, 0, 8, 61, 0, 32, 0, 48, -18, 0],
  [0.09, 9, 3, 22, 0.4, 19, 7, 46, 0, 0.8], [0.15, 6, 5, 17, 0, 19.5, 8, 48, 0, 1], [0.19, 5, 6, 17, 0.4, 17, 6.4, 48, 0, 1],
  [0.235, 5.4, 11.6, 12, 5.0, 14.6, 3, 50, 0, 0.6], ...WIDE.slice(6, 14).map((k) => [...k.slice(0, 7), k[7] + 10, k[8], k[9]]),
  [0.6, 5, -14, 34, 0, 16, 10, 58, 0, 1], [0.64, 26, -36, 50, 0, 16, 18, 52, 0, 1], [0.7, 32, -30, 52, 0, 17, 18, 52, 0, 1],
  [0.755, 14, 32, 30, 0, 45, 6, 50, 0, 0.55], [0.8, 9, 16, 32, 0, 30, 4, 50, -8, 0.3], [0.85, 7, 0, 36, 0, 17, 3, 50, -12, 0.1],
  [0.9, 6, 6, 48, 0, 30, 0, 66, 4, 0], [0.96, 4, 18, 66, 0, 36, 0, 66, 4, 0], [1, 4, 19, 68, 0, 36, 0, 66, 4, 0]];

/** A smooth way through the points above, without overshooting them. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h)), d = (b[c] - a[c]) / h;
  const slope = (j: number) => { if (j <= 0 || j >= k.length - 1) return 0; const l = (k[j][c] - k[j - 1][c]) / (k[j][0] - k[j - 1][0]), r = (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const lim = 3 * Math.abs(d), m0 = Math.max(-lim, Math.min(lim, i === 0 ? d : slope(i))), m1 = Math.max(-lim, Math.min(lim, i + 1 === k.length - 1 ? d : slope(i + 1))), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * h * m1;
}

const PICS = ["top", "back", "scroll", "chair", "holes", "floor", "walls", "shade", "arti", "thea"] as const, LIGHTS = ["/set/arti-light.webp", "/set/thea-light.webp"];

function build(gl: THREE.WebGLRenderer, scene: THREE.Scene, kit: Awaited<ReturnType<typeof load>>, pics: THREE.Texture[], lights: THREE.Texture[]) {
  const t = Object.fromEntries(PICS.map((n, i) => [n, pics[i]])) as Maps;
  for (const n of PICS) { const m = t[n]; m.colorSpace = ["holes", "floor", "walls", "shade"].includes(n) ? THREE.NoColorSpace : THREE.SRGBColorSpace; m.anisotropy = ["top", "back", "floor"].includes(n) ? Math.min(8, gl.capabilities.getMaxAnisotropy()) : 1; if (n === "arti" || n === "thea") { m.wrapS = THREE.RepeatWrapping; m.generateMipmaps = false; m.minFilter = THREE.LinearFilter; } m.needsUpdate = true; }
  const val = (v: unknown) => ({ value: v }), u: U = { uTime: val(0), uFront: val(-9), uApart: val(0), uBow: val(0), uOpen: val(0), uBeam: val(1), uGain: val(1), uEdge: val(1), uWarm: val(new THREE.Color()), uSeats: val(1), uShake: val(new THREE.Vector4()), uRosin: val(0), uTall: val(600), uTurn: val(0), uStage: val(0), uSky: val(1), tHoles: val(t.holes), tFloor: val(t.floor), tWalls: val(t.walls), tShade: val(t.shade) };
  const envs = lights.map((l) => room(gl, l.image as HTMLImageElement)), v = violin(kit, t, u), sky = rooms(t, u), rosin = dust(u, 260, false, v.touch), motes = dust(u, 900, true, v.touch), key = new THREE.DirectionalLight("#fff0da", 2.2);
  key.position.copy(KEY).multiplyScalar(60); scene.environment = envs[0];
  const all = [sky, v.all, rosin, motes, key]; scene.add(...all);
  return { u, envs, v, rosin, motes, key, all };
}

const LOOK = new THREE.Vector3(), EYE = new THREE.Vector3(), UP = new THREE.Vector3();
let warmed = false;

function Journey({ onReady }: Pick<Props, "onReady">) {
  const { gl, scene } = useThree(), pics = useLoader(THREE.TextureLoader, PICS.map((n) => `/set/${n}.webp`)), lights = useLoader(THREE.TextureLoader, LIGHTS), [set, setSet] = useState<ReturnType<typeof build> | null>(null);
  const v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0, last: 0, rate: 0 });
  useEffect(() => { let live = true, mine: ReturnType<typeof build> | null = null; load().then((kit) => { if (!live) return; mine = build(gl, scene, kit, pics, lights); setSet(mine); onReady(); }); return () => { live = false; if (mine) scene.remove(...mine.all); }; }, [gl, scene, pics, lights, onReady]);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { v.current.px = (e.clientX / innerWidth - 0.5) * 2; v.current.py = (e.clientY / innerHeight - 0.5) * 2; } };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame((state, step) => {
    if (!set) return;
    const s = v.current, dt = Math.min(step, 0.05), { size } = state, cam = state.camera as THREE.PerspectiveCamera, hero = gl.domElement.closest<HTMLElement>(".hero"), track = hero?.parentElement, time = state.clock.elapsedTime, { u } = set, { g, bow, touch } = set.v;
    let to = 0;
    if (hero && track && track.offsetHeight > size.height * 1.5) to = Math.min(1, Math.max(0, (hero.getBoundingClientRect().top - track.getBoundingClientRect().top) / (track.offsetHeight - size.height)));
    s.p += (to - s.p) * (1 - Math.exp(-Math.min(step, 0.5) * 7)); if (Math.abs(to - s.p) < 1e-5) s.p = to;
    const ease = 1 - Math.exp(-dt * 4); s.sx += (s.px - s.sx) * ease; s.sy += (s.py - s.sy) * ease;
    const p = s.p, tall = size.width < size.height, k = tall ? TALL : WIDE, a = size.width / size.height, seen = !!hero?.querySelector(".room[data-ready]"), first = !warmed;
    const inside = part(p, 0.262, 0.29) * (1 - part(p, 0.555, 0.6)), lid = part(p, 0.54, 0.61), fall = part(p, 0.7, 0.75), up = lid * (1 - fall), ribs = part(p, 0.575, 0.64) * (1 - part(p, 0.7, 0.745)), stage = p > 0.875, dip = 1 - part(Math.abs(p - 0.875), 0, 0.022);
    if (hero) {
      const say = p < 0.045 ? "0" : p > 0.095 && p < 0.195 ? "1" : p > 0.33 && p < 0.425 ? "2" : p > 0.455 && p < 0.53 ? "3" : p > 0.62 && p < 0.71 ? "4" : p > 0.765 && p < 0.855 ? "5" : p > 0.935 ? "6" : "-";
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", String(1 - part(p, 0.012, 0.045)));
    }

    // the bow: down and up again with the scroll, and a little by itself
    const play = part(p, 0.075, 0.1) * (1 - part(p, 0.2, 0.225)), draw = Math.sin((p - 0.09) * 48) * 9 - 2 + Math.sin(time * 1.3) * 3.5; s.rate += (Math.abs(draw - s.last) / Math.max(dt, 0.004) - s.rate) * (1 - Math.exp(-dt * 9)); s.last = draw;
    const loud = play * Math.min(1, s.rate / 14); bow.visible = first || play > 0.001; bow.rotation.set(0, 0.17, 0.03); bow.position.set(touch.x + draw, touch.y, touch.z).addScaledVector(UP.set(0.4, 0.3, 1), (1 - play) * 26); bow.position.z -= draw * 0.172;
    (u.uShake.value as THREE.Vector4).set(loud * 0.02, loud * 0.05, 0.03 * play + loud * 0.2, loud * 0.02); u.uRosin.value = loud * 0.9; u.uBow.value = play; set.rosin.visible = first || loud > 0.01;

    // the parts leave each other, and come back
    g.top.position.set(0, 0, up * 16); g.fit.position.set(0, 0, up * 24); g.neck.position.set(0, up * 7, up * 9); g.bar.position.set(0, 0, up * 10); g.rib.position.set(0, 0, ribs * 5); 
    u.uApart.value = part(up, 0, 0.15); u.uOpen.value = part(p, 0.55, 0.6) * (1 - part(p, 0.715, 0.75)); u.uSeats.value = 1 - part(p, 0.69, 0.72); u.uFront.value = p < 0.4 ? -9 : mix(62, -5, part(p, 0.755, 0.862));
    u.uTime.value = time; u.uBeam.value = 1 - part(p, 0.545, 0.575); u.uGain.value = mix(0.1, 1.25, inside) * (1 - dip); u.uEdge.value = 1 - inside; u.uTall.value = gl.domElement.height / 2; set.motes.visible = first || (inside > 0.01 && p < 0.58);
    const env = set.envs[stage ? 1 : 0]; if (scene.environment !== env) scene.environment = env; u.uStage.value = stage ? 1 : 0;
    const flat = along(k, p, 9); u.uTurn.value = (flat * Math.PI) / 2; scene.environmentRotation.set((flat * Math.PI) / 2, 0, 0);
    u.uSky.value = mix(1, 2.6, inside * (1 - part(p, 0.53, 0.55))) * (1 - dip); (u.uWarm.value as THREE.Color).set(stage ? "#ffffff" : "#fff1df"); scene.environmentIntensity = (stage ? 0.72 : 0.85) * (1 - 0.96 * dip); set.key.intensity = (stage ? 3.2 : 2) * (1 - dip); set.key.color.set(stage ? "#ffdfb8" : "#fff0da");

    EYE.set(along(k, p, 1), along(k, p, 2), along(k, p, 3)); LOOK.set(along(k, p, 4), along(k, p, 5), along(k, p, 6)); const reach = EYE.distanceTo(LOOK), roll = (along(k, p, 8) * Math.PI) / 180;
    UP.set(Math.sin(roll) * (1 - flat), Math.cos(roll) * (1 - flat), flat).normalize(); cam.up.copy(UP); cam.position.copy(EYE); cam.lookAt(LOOK);
    cam.translateX(s.sx * reach * (inside > 0.5 ? 0.02 : 0.05)); cam.translateY(-s.sy * reach * (inside > 0.5 ? 0.012 : 0.03)); cam.lookAt(LOOK);
    const open = tall || inside > 0.5 ? 1 : Math.min(1.35, Math.max(1, 1.5 / a)); cam.fov = (Math.atan(Math.tan((along(k, p, 7) * Math.PI) / 360) * open) * 360) / Math.PI;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    warmed ||= seen;
  }, -1);
  return null;
}

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [1, 17, 46], fov: 33, near: 0.05, far: 400 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.setClearColor("#d8c7a6"); }}>
        <Suspense fallback={null}>
          <Journey onReady={has} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
