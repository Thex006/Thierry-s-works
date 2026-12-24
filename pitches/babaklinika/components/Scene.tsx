"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AIM, DIST, TILT, fit, nearest, parts, type Frame, type Hurts, type Spot } from "@/lib/set";
import { Pace, Warm } from "./Pace";

type Part = { v: number; i: number; lo: number[]; hi: number[]; ulo: number[]; uhi: number[] };
type Set3 = { max: number } & Record<"bear" | "cloth" | "tape", Part>;
type Props = { hurts: Hurts; onPress: (id: string) => void; onReady: () => void; onSlow: () => void; frame?: Frame };

/**
 * The window light was worked out once and saved in every point (as a square root, in 8 bits).
 * Here it is only multiplied with the colour, so real soft shadows cost nothing.
 */
const lit = (m: THREE.MeshBasicMaterial, max: number) => {
  m.vertexColors = true;
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <color_fragment>", `diffuseColor.rgb *= vColor.rgb * vColor.rgb * ${max.toFixed(3)};`); };
  return m;
};

async function load(name: keyof Omit<Set3, "max">, all: Promise<Set3>) {
  const [s, buf] = await Promise.all([all.then((a) => a[name]), fetch(`/set/${name}.bin`).then((r) => r.arrayBuffer())]);
  const g = new THREE.BufferGeometry(), q = new Uint16Array(buf, 0, s.v * 3), u = new Uint16Array(buf, s.v * 6, s.v * 2), pos = new Float32Array(s.v * 3), uv = new Float32Array(s.v * 2);
  for (let i = 0; i < q.length; i++) pos[i] = s.lo[i % 3] + (q[i] / 65535) * (s.hi[i % 3] - s.lo[i % 3]);
  for (let i = 0; i < u.length; i++) uv[i] = s.ulo[i % 2] + (u[i] / 65535) * (s.uhi[i % 2] - s.ulo[i % 2]);
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, s.v * 10, s.i), 1));
  g.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(buf, s.v * 10 + s.i * 2, s.v * 3), 3, true));
  g.computeBoundingSphere();
  return g;
}

const NX = 15, NY = 7, LONG = 1.02, WIDE = 0.34;
/** A plaster that bends over the fur: it rests on the highest curls near each of its points. */
function plaster(bear: THREE.BufferGeometry, { p, turn }: Spot) {
  const pos = bear.attributes.position.array, col = bear.attributes.color.array, c = new THREE.Vector3(...p), near: number[] = [];
  let top = -Infinity;
  for (let i = 0; i < pos.length; i += 3) if ((pos[i] - c.x) ** 2 + (pos[i + 1] - c.y) ** 2 < 0.45 && pos[i + 2] > c.z - 0.6) { near.push(i); if ((pos[i] - c.x) ** 2 + (pos[i + 1] - c.y) ** 2 < 0.02) top = Math.max(top, pos[i + 2]); }
  // the plane that fits the fur here
  let sx = 0, sy = 0, sxx = 1e-3, syy = 1e-3, sxy = 0, sxz = 0, syz = 0, sz = 0, n = 0;
  for (const i of near) { const x = pos[i] - c.x, y = pos[i + 1] - c.y; if (x * x + y * y > 0.12) continue; const z = pos[i + 2]; sx += x; sy += y; sz += z; n++; }
  if (n) { sx /= n; sy /= n; sz /= n; }
  for (const i of near) { const x = pos[i] - c.x, y = pos[i + 1] - c.y; if (x * x + y * y > 0.12) continue; const z = pos[i + 2] - sz; sxx += (x - sx) ** 2; syy += (y - sy) ** 2; sxy += (x - sx) * (y - sy); sxz += (x - sx) * z; syz += (y - sy) * z; }
  const det = sxx * syy - sxy * sxy, a = (sxz * syy - syz * sxy) / det, b = (syz * sxx - sxz * sxy) / det;
  const up = new THREE.Vector3(-a, -b, 1).normalize(), e1 = new THREE.Vector3(Math.cos(turn), Math.sin(turn), 0), e2 = new THREE.Vector3().crossVectors(up, e1).normalize(); e1.crossVectors(e2, up);
  c.z = sz || c.z;
  const h = new Float32Array(NX * NY).fill(-9), l = new Float32Array(NX * NY * 4), d = new THREE.Vector3();
  for (const i of near) {
    d.set(pos[i] - c.x, pos[i + 1] - c.y, pos[i + 2] - c.z);
    const u = (d.dot(e1) / LONG + 0.5) * (NX - 1), v = (d.dot(e2) / WIDE + 0.5) * (NY - 1), z = d.dot(up);
    if (z < -0.5) continue;
    for (let y = Math.max(0, Math.ceil(v - 1.6)); y <= Math.min(NY - 1, v + 1.6); y++) for (let x = Math.max(0, Math.ceil(u - 1.3)); x <= Math.min(NX - 1, u + 1.3); x++) {
      const k = y * NX + x; h[k] = Math.max(h[k], z);
      l[k * 4] += col[i]; l[k * 4 + 1] += col[i + 1]; l[k * 4 + 2] += col[i + 2]; l[k * 4 + 3]++;
    }
  }
  const at = (g: Float32Array, x: number, y: number) => g[Math.min(NY - 1, Math.max(0, y)) * NX + Math.min(NX - 1, Math.max(0, x))];
  // points with no fur under them take the height of their neighbours
  let g: Float32Array = h;
  for (let k = 0; k < NX; k++) g = g.map((z, i) => { const x = i % NX, y = (i / NX) | 0; return z > -1 ? z : Math.max(at(g, x - 1, y), at(g, x + 1, y), at(g, x, y - 1), at(g, x, y + 1)); });
  for (let k = 0; k < 7; k++) g = g.map((_, i) => { const x = i % NX, y = (i / NX) | 0; return (at(g, x, y) * 2 + at(g, x - 1, y) + at(g, x + 1, y) + at(g, x, y - 1) + at(g, x, y + 1)) / 6; });
  const geo = new THREE.PlaneGeometry(LONG, WIDE, NX - 1, NY - 1), q = geo.attributes.position, light = new Uint8Array(NX * NY * 3).fill(200);
  let r = 0, gg = 0, bb = 0, m = 0;
  for (let k = 0; k < l.length; k += 4) { r += l[k]; gg += l[k + 1]; bb += l[k + 2]; m += l[k + 3]; }
  for (let i = 0; i < NX * NY; i++) {
    const x = i % NX, y = NY - 1 - ((i / NX) | 0), k = y * NX + x;
    d.copy(c).addScaledVector(e1, (x / (NX - 1) - 0.5) * LONG).addScaledVector(e2, (y / (NY - 1) - 0.5) * WIDE).addScaledVector(up, g[k] + 0.02);
    q.setXYZ(i, d.x, d.y, d.z);
    // the plaster lies on top of the curls, so it gets more light than the fur between them
    const w = l[k * 4 + 3] || 1, mean = [r / m, gg / m, bb / m];
    for (let j = 0; j < 3; j++) light[i * 3 + j] = Math.min(255, (0.35 * (l[k * 4 + j] / w || mean[j]) + 0.65 * mean[j]) * 1.55);
  }
  geo.setAttribute("color", new THREE.BufferAttribute(light, 3, true));
  geo.computeBoundingSphere();
  return geo;
}

function Things({ hurts, onPress, onReady, frame }: Omit<Props, "onSlow">) {
  const { camera, size, gl } = useThree(), [geo, setGeo] = useState<{ bear: THREE.BufferGeometry; cloth: THREE.BufferGeometry; tape: THREE.BufferGeometry; max: number } | null>(null);
  const [skin, check, weave, tape, strip, light] = useLoader(THREE.TextureLoader, ["/set/bear.webp", "/set/check.webp", "/set/weave.webp", "/set/tape.webp", "/set/plaster.webp", "/set/light.webp"]);
  const view = useRef({ turn: -0.12, want: -0.12, tilt: 0, lean: 0, px: 0, py: 0 }), bear = useRef<THREE.Mesh>(null);
  useEffect(() => {
    let live = true;
    const all = fetch("/set/set.json").then((r) => r.json()) as Promise<Set3>;
    Promise.all([load("bear", all), load("cloth", all), load("tape", all), all]).then(([b, c, t, s]) => { if (live) { setGeo({ bear: b, cloth: c, tape: t, max: s.max }); onReady(); } });
    return () => { live = false; };
  }, [onReady]);
  const mats = useMemo(() => {
    if (!geo) return null;
    for (const t of [skin, check, weave, tape, strip]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
    for (const t of [check, weave]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    check.repeat.set(2.6, 3); weave.repeat.set(11, 9.2);
    const ground = new THREE.MeshBasicMaterial({ map: weave, color: "#9ccdf2" });
    ground.onBeforeCompile = (s) => {
      s.uniforms.uL = { value: light };
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vL;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvL = uv;");
      s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vL;\nuniform sampler2D uL;").replace("#include <color_fragment>", `vec3 L = texture2D(uL, vL).rgb; diffuseColor.rgb *= L * L * ${geo.max.toFixed(3)};`);
    };
    return { ground, bear: lit(new THREE.MeshBasicMaterial({ map: skin }), geo.max), cloth: lit(new THREE.MeshBasicMaterial({ map: check, side: THREE.DoubleSide }), geo.max), tape: lit(new THREE.MeshBasicMaterial({ map: tape }), geo.max), strip: lit(new THREE.MeshBasicMaterial({ map: strip, transparent: true, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetUnits: -20000 }), geo.max) };
  }, [geo, skin, check, weave, tape, strip, light]);

  // Press the bear for a plaster. Pull it sideways to look round it.
  useEffect(() => {
    if (frame) return;
    const el = gl.domElement.closest<HTMLElement>("[data-press]"); if (!el) return;
    const v = view.current, ray = new THREE.Raycaster(), at = new THREE.Vector2();
    let from: { x: number; y: number; turn: number; far: boolean } | null = null;
    const hit = (e: PointerEvent) => { const b = gl.domElement.getBoundingClientRect(); at.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); ray.setFromCamera(at, camera); return bear.current ? ray.intersectObject(bear.current)[0] : undefined; };
    const down = (e: PointerEvent) => { if (!e.button && !(e.target as Element).closest("a,button")) from = { x: e.clientX, y: e.clientY, turn: v.want, far: false }; };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") { v.px = (e.clientX / innerWidth - 0.5) * 2; v.py = (e.clientY / innerHeight - 0.5) * 2; }
      if (!from) return;
      const x = e.clientX - from.x;
      if (Math.hypot(x, e.clientY - from.y) > 8) from.far = true;
      if (from.far) v.want = Math.max(-0.95, Math.min(0.75, from.turn - x / 320));
    };
    const up = (e: PointerEvent) => {
      const f = from; from = null; if (!f || f.far) return;
      const h = hit(e); if (!h) return;
      onPress(nearest(h.point.x, h.point.y, h.point.z).id);
    };
    const stop = () => { from = null; };
    el.addEventListener("pointerdown", down); addEventListener("pointermove", move, { passive: true }); addEventListener("pointerup", up); addEventListener("pointercancel", stop);
    return () => { el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", stop); };
  }, [gl, camera, onPress, frame]);

  useFrame((_, step) => {
    const v = view.current, dt = Math.min(step, 0.05), k = frame ? 1 : 1 - Math.exp(-dt * 6), cam = camera as THREE.PerspectiveCamera;
    v.turn += (v.want + v.px * -0.05 - v.turn) * k; v.tilt += (v.py * 0.045 - v.tilt) * k;
    const f = frame ?? fit(size.width, size.height), t = TILT + v.tilt;
    cam.position.set(AIM[0] + Math.sin(v.turn) * Math.sin(t) * DIST, AIM[1] - Math.cos(v.turn) * Math.sin(t) * DIST, AIM[2] + Math.cos(t) * DIST);
    cam.up.set(-Math.sin(v.turn), Math.cos(v.turn), 0); cam.lookAt(...AIM);
    cam.fov = (Math.atan(size.height / f.u / 2 / DIST) * 360) / Math.PI;
    cam.setViewOffset(size.width, size.height, size.width / 2 - f.x, size.height / 2 - f.y, size.width, size.height);
  }, -1);

  const strips = useMemo(() => (geo ? parts.flatMap((p) => (p.spot && hurts.includes(p.id) ? [{ id: p.id, geo: plaster(geo.bear, p.spot) }] : [])) : []), [geo, hurts]);
  useEffect(() => () => strips.forEach((s) => s.geo.dispose()), [strips]);
  if (!geo || !mats) return null;
  return (
    <>
      <mesh material={mats.ground}><planeGeometry args={[24, 20]} /></mesh>
      <mesh geometry={geo.cloth} material={mats.cloth} />
      <mesh geometry={geo.tape} material={mats.tape} />
      <mesh ref={bear} geometry={geo.bear} material={mats.bear} />
      {strips.map((s, i) => <mesh key={s.id} geometry={s.geo} material={mats.strip} renderOrder={i + 1} />)}
    </>
  );
}

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 80); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={p.frame ? 1 : dpr} gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!p.frame }} camera={{ position: [0, 0, DIST], fov: 20, near: 4, far: 40 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.setClearColor("#7fb4db"); }}>
        <Suspense fallback={null}>
          <Things {...p} onReady={has} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && !p.frame && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
