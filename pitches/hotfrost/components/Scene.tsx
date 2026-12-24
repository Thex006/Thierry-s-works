"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { coil, compressor, condenser, field, inside, LONG, ORBIT, pane, rush, shadowOf, snowfall, SUN, sunrise, valve, type U } from "@/lib/cold";
import { Pace, Warm } from "./Pace";

type Props = { onReady: () => void; onSlow: () => void };

const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The journey, by how far the page is scrolled (0 to 1): [scroll, camera x y z, looks at x y z, lens]. One list for each place. */
type Way = { from: number; to: number; wide: number[][]; tall: number[][] };
const COIL: Way = { from: 0, to: 0.4,
  wide: [[0, -3.4, 7.4, 25, -4.4, 5.1, 0, 33], [0.03, -3.3, 7.3, 24.6, -4.3, 5.1, 0, 33], [0.12, -0.4, 2.7, 9.5, 0.6, 2.4, 0, 30], [0.175, -1.6, 4.6, 7.2, 0.3, 4.3, 2.6, 26], [0.225, 0.9, 8.3, 9.5, 2.5, 8, 0, 32], [0.27, 3.1, 9.3, 11, 3.3, 9.2, 0, 34], [0.4, 3.3, 9.2, 8, 3.3, 9.2, 0, 60]],
  tall: [[0, 1.2, 8.6, 33, 0.4, 9.7, 0, 44], [0.03, 1.2, 8.4, 32, 0.4, 9.3, 0, 44], [0.12, -0.2, 3.4, 13, 0, 3.6, 0, 44], [0.175, -1.4, 5.2, 9.5, 0, 5.6, 2.6, 42], [0.225, 1.4, 8.6, 11, 2.2, 8.9, 0, 44], [0.27, 3.1, 9.3, 12, 3.3, 9.2, 0, 44], [0.4, 3.3, 9.2, 8, 3.3, 9.2, 0, 66]] };
const COMP: Way = { from: 0.4, to: 0.585,
  wide: [[0.4, 19, 1.2, 0, 0, 1.2, 0, 60], [0.435, 11, 1.25, 0, 0, 1.2, 0, 60], [0.452, 8.6, 1.9, 0.1, 0, 1.1, 0, 60], [0.475, 7.6, 5.2, 3.4, 0.6, 0.6, 0, 48], [0.51, 1.2, 9.8, 9.6, -1.4, 0.2, 0.2, 40], [0.54, 0.4, 8.6, 6.4, -0.6, 0.2, 0, 42], [0.562, 0, 3.4, 0.3, 0, 0, 0, 50], [0.572, 0, 0.8, 0.01, 0, -6, 0, 62], [0.585, 0, -6, 0, 0, -14, 0, 66]],
  tall: [[0.4, 19, 1.2, 0, 0, 1.2, 0, 66], [0.435, 11, 1.25, 0, 0, 1.2, 0, 66], [0.452, 8.6, 1.9, 0.1, 0, 1.1, 0, 66], [0.475, 7.6, 7, 4.6, 0.6, 0.6, 0, 60], [0.51, 0.6, 15, 11.5, 0, 1.6, 0, 56], [0.54, 0.2, 12, 8, 0, 0.9, 0, 54], [0.562, 0, 3.4, 0.3, 0, 0, 0, 56], [0.572, 0, 0.8, 0.01, 0, -6, 0, 66], [0.585, 0, -6, 0, 0, -14, 0, 70]] };
const COND: Way = { from: 0.585, to: 0.76,
  wide: [[0.585, 8.2, 6.3, 2.4, 4.6, 5.2, -1.4, 36], [0.615, 9.0, 7.0, 3.6, 4.4, 5.2, -0.8, 40], [0.65, 6.4, 6.4, 13.5, -1.6, 5.0, 0, 38], [0.7, 1.4, 6.0, 17.5, -2.6, 5.4, 0, 36], [0.735, 1.0, 5.6, 8, 1.4, 5.3, 0, 44], [0.752, 2.0, 5.1, 1.6, 2.0, 5.1, -4, 60], [0.76, 2.0, 5.1, 0, 2.0, 5.1, -4, 66]],
  tall: [[0.585, 8.4, 6.6, 3.2, 4.6, 5.8, -1.4, 50], [0.615, 9.6, 7.6, 5, 4.4, 6, -0.8, 52], [0.65, 7, 7.4, 21, 0, 7.4, 0, 48], [0.7, 2, 7.4, 27, 0, 8.2, 0, 46], [0.735, 1.4, 5.8, 10, 1.4, 5.6, 0, 52], [0.752, 2.0, 5.1, 1.6, 2.0, 5.1, -4, 62], [0.76, 2.0, 5.1, 0, 2.0, 5.1, -4, 66]] };
const VALVE: Way = { from: 0.76, to: 0.88,
  wide: [[0.76, 0, 0, 13, 0, 0, 0, 56], [0.795, -0.2, 0.12, 4.3, 0.22, 0.02, 0, 42], [0.83, -0.12, 0.05, 3.3, 0.16, 0, 0, 42], [0.856, 0, 0, 0.7, 0, 0, -1, 60], [0.866, 0, 0, -0.1, 0, 0, -3, 84], [0.88, 0, 0, -2.6, 0, 0, -9, 90]],
  tall: [[0.76, 0, 0, 13, 0, 0, 0, 66], [0.8, 0.08, -0.05, 4.4, 0, 0.1, 0, 62], [0.835, 0.03, -0.02, 3.1, 0, 0.08, 0, 58], [0.857, 0, 0, 0.55, 0, 0, -1, 66], [0.866, 0, 0, -0.1, 0, 0, -3, 90], [0.88, 0, 0, -2.6, 0, 0, -9, 94]] };
const SNOW: Way = { from: 0.88, to: 1.001,
  wide: [[0.88, -1.4, 6.6, 11, -0.4, 6.0, 0, 40], [0.93, -3, 6.9, 21, -3.6, 5.3, 0, 35], [0.97, -3.4, 7.2, 24.6, -4.4, 5.1, 0, 33], [1, -3.4, 7.2, 25, -4.4, 5.1, 0, 33]],
  tall: [[0.88, 1.4, 6.6, 15, 0.6, 7, 0, 48], [0.93, 0.6, 7.6, 28, 0, 7.8, 0, 46], [0.97, 0.4, 8, 33, 0, 8.4, 0, 44], [1, 0.4, 8, 33.4, 0, 8.4, 0, 44]] };
const PLACES = [COIL, COMP, COND, VALVE, SNOW];

/** A smooth way through the points above, without overshooting them. */
function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h)), d = (b[c] - a[c]) / h;
  const slope = (j: number) => { if (j <= 0 || j >= k.length - 1) return 0; const l = (k[j][c] - k[j - 1][c]) / (k[j][0] - k[j - 1][0]), r = (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const lim = 3 * Math.abs(d), m0 = Math.max(-lim, Math.min(lim, i === 0 ? d : slope(i))), m1 = Math.max(-lim, Math.min(lim, i + 1 === k.length - 1 ? d : slope(i + 1))), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * h * m1;
}

const PICS = ["/set/light.webp", "/set/field.webp", "/set/snow.webp", "/set/ice.webp", "/set/flake.png"];

function build(gl: THREE.WebGLRenderer, scene: THREE.Scene, maps: THREE.Texture[]) {
  const [light, photo, snow, ice, flake] = maps;
  for (const m of maps) { m.colorSpace = m === photo ? THREE.SRGBColorSpace : THREE.NoColorSpace; m.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy()); m.needsUpdate = true; }
  for (const m of [snow, ice]) m.wrapS = m.wrapT = THREE.RepeatWrapping;
  scene.environment = sunrise(gl, light.image as HTMLImageElement); scene.fog = new THREE.Fog("#bcd9e8", 1, 9); scene.background = new THREE.Color("#c9dfea");
  const val = (v: unknown) => ({ value: v }), u: U = { uTime: val(0), tIce: val(ice), uFront: val(0), uGas: val(0), uHot: val(1), uAir: val(0), uRush: val(0), uWide: val(0.3), uTint: val(new THREE.Color("#e8f6ff")), uSnow: val(0), uTall: val(600), tShade: val(null), uSoft: val(0), uDim: val(1), uPane: val(0), uShape: val(1) };
  const sun = new THREE.DirectionalLight("#ffd9a8", 3.2); sun.position.copy(SUN).multiplyScalar(40);
  const land = field(photo, snow, u), one = coil(u), two = compressor(u), three = condenser(u), four = valve(u), out = new THREE.Group(), fly = rush(u), fall = snowfall(u, flake), front = pane(u);
  out.add(land, sun, fall); const lamp = new THREE.DirectionalLight("#dcefff", 1.6); lamp.position.set(-6, 12, 5); two.all.add(lamp);
  const groups = [out, one.all, two.all, three.all, four.all]; for (const g of groups) scene.add(g); scene.add(front);
  const shades = [shadowOf(gl, one.tube), shadowOf(gl, three.all)]; three.all.visible = true;
  return { out, one, two, three, four, fly, fall, front, u, shades, sun, all: [...groups, front] };
}

const V = new THREE.Vector3(), W = new THREE.Vector3(), UP = new THREE.Vector3(), Q = new THREE.Quaternion(), MIST = new THREE.Color(), COLD = new THREE.Color("#a9cfe2"), HOT = new THREE.Color("#ff6a1c"), ROOM = new THREE.Color("#0a1a25"), DAY = new THREE.Color("#cfe3ee"), OIL = new THREE.Color("#5b7f92");

function Journey({ onReady }: Pick<Props, "onReady">) {
  const { gl, scene, camera } = useThree(), maps = useLoader(THREE.TextureLoader, PICS), [set, setSet] = useState<ReturnType<typeof build> | null>(null);
  const v = useRef({ p: 0, px: 0, py: 0, sx: 0, sy: 0 });
  useEffect(() => { const s = build(gl, scene, maps); camera.add(s.fly); scene.add(camera); setSet(s); onReady(); return () => { scene.remove(...s.all); camera.remove(s.fly); }; }, [gl, scene, camera, maps, onReady]);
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
    const p = s.p, tall = size.width < size.height, place = PLACES.findIndex((w) => p < w.to), k = tall ? PLACES[place].tall : PLACES[place].wide, seen = !!hero?.querySelector(".room[data-ready]"), first = !warmed;
    if (hero) {
      const say = p < 0.075 ? "0" : p > 0.1 && p < 0.235 ? "1" : p > 0.478 && p < 0.55 ? "2" : p > 0.64 && p < 0.725 ? "3" : p > 0.785 && p < 0.848 ? "4" : p > 0.945 ? "5" : "-";
      if (hero.dataset.say !== say) hero.dataset.say = say;
      hero.style.setProperty("--words", String(1 - part(p, 0.02, 0.07)));
      // a breath of mist, heat or snow hides the way from one place to the next
      const near = (a: number, r: number) => 1 - part(Math.abs(p - a), 0, r), cuts = [near(0.4, 0.016), near(0.585, 0.014), near(0.76, 0.012), Math.max(near(0.876, 0.014), p > 0.876 ? 1 - part(p, 0.88, 0.915) : 0)], hue = ["190 218 232", "255 138 58", "22 36 46", "244 249 253"], most = cuts.indexOf(Math.max(...cuts));
      hero.style.setProperty("--veil", cuts[most].toFixed(3)); hero.style.setProperty("--hue", hue[most]);
    }
    set.out.visible = first || place === 0 || place === 2 || place === 4; set.one.all.visible = first || place === 0 || place === 4; set.two.all.visible = first || place === 1; set.three.all.visible = first || place === 2; set.four.all.visible = first || place === 3; set.front.visible = first || place === 4;

    const ride = place === 0 ? part(p, 0.262, 0.292) : 0, dark = place === 1 || place === 3 ? 1 : ride;
    u.uTime.value = time; u.uFront.value = place === 4 ? LONG + 90 : mix(22, LONG + 14, part(p, 0.03, 0.27)); u.uSnow.value = place === 4 ? 1 : place === 2 ? 0.12 : 0.16 * (1 - ride); u.uTall.value = gl.domElement.height * 1.2;
    u.tShade.value = set.shades[place === 2 ? 1 : 0]; u.uSoft.value = place === 0 ? 2.4 * part(p, 0.05, 0.15) * (1 - ride) : place === 2 ? 1.5 * (1 - part(p, 0.62, 0.66)) + 1.2 * part(p, 0.71, 0.74) : 0;
    u.uGas.value = part(p, 0.44, 0.5); set.two.mover.position.set(Math.cos(time * 2.6) * ORBIT, 0.02, Math.sin(time * 2.6) * ORBIT);
    const cool = part(p, 0.64, 0.715), blow = part(p, 0.6, 0.67); u.uHot.value = 1 - cool; set.three.hotCopper.emissiveIntensity = 0.32 * (1 - cool); set.three.glow.intensity = 16 * (1 - cool); u.uAir.value = blow * (1 - part(p, 0.7, 0.735)); set.three.air.visible = first || u.uAir.value > 0.01;
    const slow = part(p, 0.725, 0.748); s.sx += 0; spin += dt * mix(1.2, 15, blow) * (1 - slow); set.three.fan.rotation.z = -mix(spin, Math.round((spin - 0.28) / 1.2566) * 1.2566 + 0.28, slow); // the blades make way for us
    set.four.needle.position.y = mix(0.12, 1.5, part(p, 0.815, 0.852)); u.uPane.value = place === 4 ? part(p, 0.915, 0.99) : 0; u.uShape.value = size.width / size.height;

    // inside the pipes: streaks and mist
    const tube = place === 0 ? ride : place === 1 ? 1 - part(p, 0.44, 0.456) + part(p, 0.57, 0.578) : place === 3 ? 1 : 0, burst = place === 3 ? part(p, 0.858, 0.87) : 0;
    u.uRush.value = tube * (place === 3 ? 0.35 + 0.65 * burst : 0.8); u.uWide.value = place === 3 ? mix(0.6, 2.4, burst) : place === 1 ? 0.55 : 0.3; set.fly.visible = first || u.uRush.value > 0.01;
    (u.uTint.value as THREE.Color).copy(place === 1 && p > 0.56 ? HOT : MIST.set("#eef9ff"));
    const fog = scene.fog as THREE.Fog; fog.color.copy(place === 0 || (place === 1 && p < 0.56) ? COLD : place === 1 ? HOT : OIL);
    const wide = place === 0 ? 1 - ride : place === 1 ? part(p, 0.445, 0.47) * (1 - part(p, 0.562, 0.576)) : place === 3 ? 0 : 1; fog.near = mix(place === 3 ? 4 : 0.6, 900, wide); fog.far = mix(place === 3 ? 13 : place === 1 ? 13 : 7, 2000, wide);
    (scene.background as THREE.Color).copy(place === 1 ? ROOM : DAY).lerp(place === 1 ? HOT : DAY, place === 1 ? part(p, 0.558, 0.57) : 0);
    scene.environmentIntensity = dark ? mix(1, 0.75, dark) : 1; set.sun.intensity = 3.2 * (1 - ride);

    cam.position.set(along(k, p, 1), along(k, p, 2), along(k, p, 3)); V.set(along(k, p, 4), along(k, p, 5), along(k, p, 6)); let lens = along(k, p, 7);
    const sway = (1 - dark) * 0.5; cam.position.x += s.sx * sway; cam.position.y -= s.sy * sway * 0.4;
    const down = place === 1 ? part(p, 0.545, 0.57) : 0; cam.up.copy(UP.set(0, 1 - down, -down).normalize()); cam.lookAt(V);
    if (place === 0 && p > 0.25) { // onto the middle line of the pipe, and in
      const d = p < 0.3 ? mix(-6, 1.2, ((p - 0.25) / 0.05) ** 1.4) : 1.2 + (p - 0.3) * 260, on = part(p, 0.25, 0.283); inside(d, V); inside(d + 1.5, W); Q.copy(cam.quaternion); cam.position.lerp(V, on); const eye = cam.position.clone(); cam.position.copy(V); cam.lookAt(W); cam.quaternion.slerpQuaternions(Q, cam.quaternion.clone(), on); cam.position.copy(eye); lens = mix(lens, 72, part(p, 0.27, 0.31));
    }
    const a = size.width / size.height, open = tall || dark > 0.5 ? 1 : Math.min(1.35, Math.max(1, 1.5 / a)); cam.fov = (Math.atan(Math.tan((lens * Math.PI) / 360) * open) * 360) / Math.PI;
    if (a > 2.4 && dark < 0.5) cam.fov = (Math.atan((Math.tan((cam.fov * Math.PI) / 360) * 2.4) / a) * 360) / Math.PI;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    warmed ||= seen;
  }, -1);
  return null;
}
let warmed = false, spin = 0;

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [-3, 7, 25], fov: 33, near: 0.02, far: 900 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0; gl.setClearColor("#c9dfea"); }}>
        <Suspense fallback={null}>
          <Journey onReady={has} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
