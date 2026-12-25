"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { carpet, city, common, fringe, garden, L, pile, room, W, type Meta } from "@/lib/carpet";
import { Pace, Warm } from "./Pace";

type Props = { rug: number; onReady: () => void; onSlow: () => void };

const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const OUT = 0.668, IN = 0.802; // where the carpet leaves the gallery, and where it comes into the room

/** The journey, by how far the page is scrolled (0 to 1): [scroll, camera x y z, looks at x y z, lens]. */
const WIDE = [
  [0, 1.6, 8.6, 7.4, -6.6, 0.3, -17, 40], [0.03, 1.5, 8.7, 7.8, -6.4, 0.3, -16.6, 40], [0.12, -2, 12.5, 15, -1.6, 0, -10, 40], [0.18, -4.4, 1.15, -0.9, -3.2, 0.05, -4.2, 36], [0.24, -4.0, 0.75, -1.9, -3.0, 0.15, -5.2, 36],
  [0.30, -0.3, 2.1, 2.6, 0.1, 1.1, -8, 42], [0.37, 0.2, 2.7, 0.4, 0.1, 1.0, -12, 44], [0.43, 0.3, 3.2, -4.4, 0.1, 0.8, -15, 44], [0.50, 9, 9.4, 4, -0.2, 0.2, -13, 42], [0.55, 9.6, 10.6, 4.8, 0, 0.8, -13.5, 42],
  [0.60, 3, 12, 10, 1, 4, -14, 42], [0.667, -4, 14, -4, 21, 10.6, -20, 44],
  [0.669, 0, 21, 25, 0, 3, -2, 42], [0.70, 0, 19.5, 26, 0, 3.6, -2, 42], [0.735, 0, 16, 27, 0, 4.6, -2, 42], [0.765, 0, 9, 27, 0, 4, -2, 42], [0.785, 0, 6, 27, 0, 3.8, -2, 42], [0.801, 0, 4.4, 26, 0, 3.6, -2, 42],
  [0.803, 5, 21, 10, 0, 11, -18, 46], [0.90, -1, 18, 8.4, -3.6, 1.2, -19, 44], [1, -1.6, 17.2, 7.4, -4, 0.6, -19.6, 44],
];
const TALL = [
  [0, 1.6, 12.5, 18, 0, 8.4, -10, 50], [0.03, 1.6, 12.6, 18, 0, 8.2, -10, 50], [0.12, 0, 17, 18, 0, 0, -9, 50], [0.18, -4.0, 1.5, -0.2, -3.1, -0.3, -4.2, 50], [0.24, -3.7, 1.0, -1.0, -3.0, -0.2, -5.2, 50],
  [0.30, -0.1, 2.6, 3.4, 0.1, 0.6, -8, 60], [0.37, 0.2, 2.1, -1.6, 0.1, 0.8, -13, 60], [0.43, 0.2, 3, -5.4, 0.1, 0.4, -16, 60], [0.50, 7, 22, 8, 0.2, -1, -13, 50], [0.55, 7, 22, 9, 0.2, 0, -13, 50],
  [0.60, 2, 16, 14, 0.4, 3, -14, 54], [0.667, -4, 16, 0, 17, 9.6, -20, 56],
  [0.669, 0, 27, 34, 0, 6, -2, 56], [0.70, 0, 26, 35, 0, 7, -2, 56], [0.735, 0, 22, 36, 0, 8, -2, 56], [0.765, 0, 15, 36, 0, 6, -2, 56], [0.785, 0, 10, 36, 0, 5, -2, 56], [0.801, 0, 8, 35, 0, 4.4, -2, 56],
  [0.803, 3, 25, 14, 0, 9, -18, 56], [0.90, 0, 21, 12, 0, -2.4, -17, 56], [1, 0, 20, 11, 0, -2.6, -17.4, 56],
];
/** The carpet: [scroll, x y z, turned, tipped]. */
const RUG = [
  [0, 0, 0, -14, 0, 0], [0.555, 0, 0, -14, 0, 0], [0.60, 0, 4.2, -14.5, -0.06, 0.05], [0.667, 19, 10.2, -19.4, -1.12, 0.12],
  [0.669, 13, 0, -3, -0.42, 0.05], [0.72, 12, 0.6, -5, -0.34, 0.08], [0.75, 10, 1, -5, -0.26, 0.1], [0.785, 3, 1.4, -5, -0.1, 0.12], [0.801, 1, 2, -4, -0.06, 0.2],
  [0.803, 1.5, 15, -10, 0.22, 0.12], [0.86, 0.4, 4, -16.5, 0.05, 0.03], [0.90, 0, 0, -19.6, 0, 0], [1, 0, 0, -19.6, 0, 0],
];

/** A smooth way through the points above, without overshooting them. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h)), d = (b[c] - a[c]) / h;
  const cut = (j: number) => k[j][0] === 0.667 || k[j][0] === 0.669 || k[j][0] === 0.801 || k[j][0] === 0.803; // a new place starts afresh
  const slope = (j: number) => { if (j <= 0 || j >= k.length - 1 || cut(j)) return 0; const l = (k[j][c] - k[j - 1][c]) / (k[j][0] - k[j - 1][0]), r = (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const m0 = Math.max(-3 * Math.abs(d), Math.min(3 * Math.abs(d), cut(i) ? d : slope(i))), m1 = Math.max(-3 * Math.abs(d), Math.min(3 * Math.abs(d), cut(i + 1) ? d : slope(i + 1))), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * h * m1;
}

const PICS = ["garden", "kashan", "emperor", "ushak", "gallery", "home", "london", "flowers", "ground"].map((n) => `/set/${n}.webp`).concat("/set/depth.png", "/set/shade.png");

function build(gl: THREE.WebGLRenderer, maps: THREE.Texture[], meta: Meta) {
  const [g, k, e, u, gallery, home, london, flowers, ground, depth, shade] = maps;
  for (const m of maps) { m.colorSpace = m === depth || m === shade ? THREE.NoColorSpace : THREE.SRGBColorSpace; m.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); }
  for (const m of [g, k, e, u, flowers, ground, shade]) m.flipY = false; // the top of each picture is the far end
  depth.generateMipmaps = false; depth.minFilter = THREE.LinearFilter;
  const c = common(meta); c.tRug.value = g; c.tRoom.value = gallery; c.tGround.value = ground; c.tShade.value = shade;
  const plants = garden(c, meta.flowers, flowers), wool = pile(c), rug = new THREE.Group(); rug.add(carpet(c), fringe(c), wool, plants);
  const places = [room(c, gallery, meta.gallery, { left: 24, right: 27, far: 92, near: 60, at: 0.443 }), city(london, depth), room(c, home, meta.home, { left: 21, right: 17, far: 56, near: 14, at: 0.115 })];
  const all = new THREE.Group(); all.add(rug, ...places);
  // how each carpet lies in the room: picture, width, length
  const rugs: [THREE.Texture, number, number][] = [[g, W, L], [k, 18.6, 18.6 * meta.kashan], [e, 13.6, 13.6 * meta.emperor], [u, 17.6, 17.6 * meta.ushak]];
  return { all, rug, places, c, wool, plants, rugs };
}

/** Light of each place: sun from, sun, sky, bounce from below, windows, bars. */
const LIGHTS: [number[], number[], number[], number[], number[], number[]][] = [
  [[0.72, 0.5, -0.35], [1.6, 1.36, 1.06], [0.68, 0.67, 0.69], [0.3, 0.25, 0.21], [1, 27, -21, -41], [5.6, 2, 27, 0]],
  [[0.42, 0.34, -0.84], [1.7, 0.86, 0.5], [0.5, 0.52, 0.72], [0.2, 0.16, 0.22], [0, 0, 0, 0], [1, 1, 1, 1]],
  [[-0.2, 0.52, 0.78], [0.95, 0.88, 0.76], [0.74, 0.74, 0.72], [0.34, 0.28, 0.22], [2, 14, -5, 6.4], [4.6, 7, 27, 0]],
];

const FRONT = new THREE.Vector3(0.6, 0.62, 0.55); // in the garden the light turns to the faces of the flowers

function Journey({ rug, onReady }: Pick<Props, "rug" | "onReady">) {
  const { gl, scene } = useThree(), maps = useLoader(THREE.TextureLoader, PICS), [set, setSet] = useState<ReturnType<typeof build> | null>(null);
  const v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0, place: -1, shown: 0, swap: 1, open: 0, born: 0, look: new THREE.Vector3() });
  useEffect(() => {
    let live = true;
    fetch("/set/set.json").then((r) => r.json()).then((m) => { if (!live) return; const s = build(gl, maps, m); scene.add(s.all); setSet(s); onReady(); });
    return () => { live = false; };
  }, [gl, scene, maps, onReady]);
  useEffect(() => () => { if (set) scene.remove(set.all); }, [scene, set]);
  useEffect(() => {
    const move = (e: PointerEvent) => { if (e.pointerType === "mouse") { v.current.px = (e.clientX / innerWidth - 0.5) * 2; v.current.py = (e.clientY / innerHeight - 0.5) * 2; } };
    addEventListener("pointermove", move, { passive: true });
    return () => removeEventListener("pointermove", move);
  }, []);

  useFrame((state, step) => {
    if (!set) return;
    const s = v.current, dt = Math.min(step, 0.05), { size } = state, cam = state.camera as THREE.PerspectiveCamera, hero = gl.domElement.closest<HTMLElement>(".hero"), track = hero?.parentElement, time = state.clock.elapsedTime, c = set.c;
    let to = 0;
    if (hero && track && track.offsetHeight > size.height * 1.5) to = Math.min(1, Math.max(0, (hero.getBoundingClientRect().top - track.getBoundingClientRect().top) / (track.offsetHeight - size.height)));
    s.p += (to - s.p) * (1 - Math.exp(-dt * 7)); if (Math.abs(to - s.p) < 1e-5) s.p = to;
    const ease = 1 - Math.exp(-dt * 4); s.sx += (s.px - s.sx) * ease; s.sy += (s.py - s.sy) * ease;
    const p = s.p, tall = size.width < size.height, k = tall ? TALL : WIDE, place = p < OUT ? 0 : p < IN ? 1 : 2, seen = !!hero?.querySelector(".room[data-ready]");
    if (hero) {
      const say = p < 0.09 ? "0" : p > 0.175 && p < 0.255 ? "1" : p > 0.325 && p < 0.455 ? "2" : p > 0.715 && p < 0.785 ? "3" : p > 0.9 ? "4" : "-";
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", String(1 - part(p, 0.025, 0.08)));
      hero.style.setProperty("--glow", String(Math.max(part(p, 0.635, OUT - 0.002) * (1 - part(p, OUT + 0.002, 0.7)), part(p, 0.772, IN - 0.002) * (1 - part(p, IN + 0.002, 0.835)))));
    }
    if (place !== s.place) {
      s.place = place; const [sun, sunC, sky, ground, win, bars] = LIGHTS[place];
      c.uSun.value.fromArray(sun).normalize(); c.uSunC.value.fromArray(sunC); c.uSky.value.fromArray(sky); c.uGround.value.fromArray(ground); c.uWin.value.fromArray(win); c.uBars.value.fromArray(bars);
      set.places.forEach((o, i) => (o.visible = i === place));
    }
    if (!warmed) set.places.forEach((o) => (o.visible = true)); // once while hidden, so no place stutters when it first appears
    else set.places.forEach((o, i) => (o.visible = i === place));

    // which carpet lies in the room: a new one rolls out where the old one rolled up
    if (place !== 2) { s.shown = 0; s.swap = 1; } else if (s.shown !== rug) { s.swap -= dt * 1.5; if (s.swap <= 0) { s.swap = 0; s.shown = rug; } } else s.swap = Math.min(1, s.swap + dt * 0.75);
    const small = place === 2 && !s.shown, [pic, w, l] = small ? [set.rugs[0][0], W * 0.88, L * 0.88] : set.rugs[s.shown]; c.tRug.value = pic; c.uSize.value.set(w, l, small || s.shown ? 1 : 0);
    if (seen) s.born += dt;
    const first = 1 - Math.pow(1 - Math.min(1, s.born / 2.2), 3), roll = 4 + 13.5 * first + (15.5 - 13.5 * first + 13) * part(p, 0.02, 0.125), swap = s.swap * s.swap * (3 - 2 * s.swap);
    c.uRoll.value = place === 0 && p < 0.13 ? roll : place === 2 && swap < 1 ? 2.5 + (l - 1) * swap : 99;

    const at = [1, 2, 3, 4, 5].map((i) => along(RUG, p, i)); if (tall && place === 1) at[0] *= 0.2;
    const air = Math.min(1, at[1] / 3), wave = place === 1 ? 1 : air;
    set.rug.position.set(at[0], at[1] + (place === 1 ? Math.sin(time * 0.8) * 0.35 : 0), at[2]); set.rug.rotation.set(at[4] + wave * Math.sin(time * 0.6) * 0.025, at[3], wave * Math.sin(time * 0.47) * 0.04, "YXZ"); set.rug.updateMatrixWorld();
    const fly = place === 1 ? -110 * ((p - OUT) / (IN - OUT)) + 35 : 0; set.rug.position.z += fly; set.rug.updateMatrixWorld();
    c.uWave.value = wave * (place === 1 ? 1.15 : 0.9); c.uTime.value = time;

    cam.position.set(along(k, p, 1) + s.sx * (p > 0.15 && p < 0.46 ? 0.25 : 0.7), along(k, p, 2) - s.sy * (p > 0.15 && p < 0.46 ? 0.1 : 0.4), along(k, p, 3) + fly);
    s.look.set(along(k, p, 4), along(k, p, 5), along(k, p, 6) + fly); cam.lookAt(s.look);
    const a = size.width / size.height, open = tall ? 1 : Math.min(1.5, Math.max(1, 1.9 / a));
    cam.fov = (Math.atan(Math.tan((along(k, p, 7) * Math.PI) / 360) * open) * 360) / Math.PI; cam.updateProjectionMatrix(); cam.updateMatrixWorld();

    // wool near the camera, flowers ahead of it, water between them
    const pileOn = part(p, 0.115, 0.165) * (1 - part(p, 0.45, 0.49)), fold = part(p, 0.505, 0.56); s.look.sub(cam.position).normalize();
    const ahead = Math.min(3.1, cam.position.y / Math.max(0.12, -s.look.y)); c.uTuft.value = pileOn; set.wool.visible = pileOn > 0 || !warmed;
    c.uFocus.value.set((cam.position.x + s.look.x * ahead - at[0]) / W + 0.5, (cam.position.z + s.look.z * ahead - at[2]) / L + 0.5);
    c.uFront.value = 17 - 38 * Math.min(1, Math.max(0, (p - 0.255) / 0.165)); c.uFold.value = fold; c.uGrown.value = part(p, 0.28, 0.38) * (1 - fold); set.plants.visible = (p > 0.25 && p < 0.565) || !warmed;
    const dusk = part(p, 0.24, 0.32) * (1 - part(p, 0.47, 0.54)), day = LIGHTS[place]; // the room goes dark around the garden
    c.uSun.value.fromArray(day[0]).lerp(FRONT, dusk).normalize(); c.uSky.value.fromArray(day[2]).multiplyScalar(1 - 0.2 * dusk); c.uSunC.value.fromArray(day[1]).multiplyScalar(1 + 0.12 * dusk);
    c.uWet.value = part(p, 0.25, 0.31) * (1 - part(p, 0.51, 0.56));

    const here = set.places[place].material as THREE.ShaderMaterial;
    if (here.uniforms.uTime) here.uniforms.uTime.value = time;
    if (here.uniforms.uUnder) {
      const out = Math.min(c.uRoll.value + 0.6, l); here.uniforms.uUnder.value.set(at[0], at[2] - (l - out) / 2, w, out); here.uniforms.uLift.value = Math.max(0, at[1]); here.uniforms.uYaw.value = at[3];
      here.uniforms.uSoft.value = place === 0 ? 0.4 + 2.6 * part(p, 0.13, 0.18) * (1 - part(p, 0.25, 0.3)) + 1.2 * part(p, 0.25, 0.3) * (1 - part(p, 0.44, 0.5)) : 0; here.uniforms.uTone.value = place === 0 ? 0.8 - 0.56 * dusk : 1.12;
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
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [1.5, 9.5, 13.5], fov: 36, near: 0.08, far: 3200 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.setClearColor("#3a2a22"); }}>
        <Suspense fallback={null}>
          <Journey rug={p.rug} onReady={has} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
