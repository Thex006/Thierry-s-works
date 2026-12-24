"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { plates } from "@/lib/content";
import { stage } from "@/lib/stage";

/** Sizes are in decimetres. The belt runs left to right at height 0, the linen curtain hangs behind it, the counter is in front. */
export const PITCH = 0.6, TILT = (29 * Math.PI) / 180, CLOTH = { z: -1.55, y: 0.36, h: 7.6 };
const srgb = (t: THREE.Texture, x = 1, y = 1) => { t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 8; return t; };

/** How far the linen stands forward at a point, u across the panel and v up from its hem. */
const fold = (u: number, v: number, w: number, k: number) => {
  const low = 0.8 + 0.55 * Math.exp(-v * 0.55), a = (u / w) * Math.PI * 2;
  const soft = 0.13 * Math.sin(a * 1.5 + k * 2.1 + v * 0.05) + 0.045 * Math.sin(a * 3.5 + k * 4.7 + v * 0.16) + 0.014 * Math.sin(a * 9 + k * 1.3 + v * 0.4);
  return soft * low - 0.05 * Math.pow(Math.abs(u / w - 0.5) * 2, 8);
};
function drape(w: number, h: number, k: number, u0 = 0, v0 = 0, panel = w, lift = 0) {
  const g = new THREE.PlaneGeometry(w, h, Math.ceil(w * 26), Math.ceil(h * 4)), p = g.attributes.position, uv = g.attributes.uv, dye = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + w / 2, v = p.getY(i) + h / 2;
    p.setXYZ(i, u + u0, v + v0, fold(u + u0, v + v0, panel, k) + lift);
    if (!lift) uv.setXY(i, u * 0.8 + k * 0.31, v * 0.8 + k * 0.17);
    // Indigo wears paler where the cloth stands forward, along the hem and at the slits.
    const edge = Math.exp(-v * 9) + Math.exp(-(u + u0) * 12) + Math.exp(-(panel - u - u0) * 12), f = fold(u + u0, v + v0, panel, k), slope = (fold(u + u0 + 0.03, v + v0, panel, k) - f) / 0.03, hem = Math.abs(v + v0 - 0.13) < 0.02 ? 0.72 : 1;
    const lit = Math.max(0.16, 0.74 + f * 3.1 - slope * 0.62) * (0.62 + 0.5 * Math.exp(-((v + v0 - 1.5) ** 2) / 3.2)) * hem, worn = lit * (1 + (lift ? 0 : edge * 0.22));
    dye.set(lift ? [worn, worn, worn] : [worn * (1 + edge * 0.25), worn * (1 + edge * 0.12), worn], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(dye, 3));
  g.computeVertexNormals();
  return g;
}

export function Curtain({ wide, view, still = false, print = true }: { wide: boolean; view: number; still?: boolean; print?: boolean }) {
  const [map, bump, mo, shi] = useLoader(THREE.TextureLoader, ["/tex/linen.webp", "/tex/linen-n.webp", "/tex/mo.webp", "/tex/shi.webp"]);
  const refs = useRef<(THREE.Group | null)[]>([]);
  const per = wide ? 4 : 2, w = view / per, n = per + 1;
  const mat = useMemo(() => {
    srgb(map); bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshLambertMaterial({ map, normalMap: bump, normalScale: new THREE.Vector2(0.85, 0.85), color: new THREE.Color("#36436f").multiplyScalar(3), vertexColors: true, side: THREE.DoubleSide });
  }, [map, bump]);
  const ink = useMemo(() => [mo, shi].map((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshLambertMaterial({ map: t, transparent: true, color: "#f3e9d6", vertexColors: true, depthWrite: false }); }), [mo, shi]);
  const cloth = useMemo(() => [0, 1, 2, 3].map((k) => drape(w - 0.03, CLOTH.h, k, 0.015, 0, w)), [w]);
  const signs = useMemo(() => {
    const s = Math.min(1.12, w * 0.6), at: [number, number, number, number][] = wide
      ? [2, 3].flatMap((p) => [[p, 0, (w - s) / 2, 0.2 + s * 0.96], [p, 1, (w - s) / 2, 0.2]] as [number, number, number, number][]) : [];
    return at.map(([p, c, u, v]) => ({ p, c, g: drape(s, s, p % 4, u, v, w, 0.012) }));
  }, [w, wide]);
  useFrame(({ clock }) => {
        if (!still) refs.current.forEach((g, i) => { if (g) g.rotation.x = 0.007 * Math.sin(clock.elapsedTime * 0.8 + i * 1.7); });
  });
  return (
    <group position={[-view / 2, 0, CLOTH.z]}>
      {Array.from({ length: n }, (_, i) => (
        <group key={i} position={[i * w, CLOTH.y + CLOTH.h, 0]} ref={(g) => { refs.current[i] = g; }}>
          <group position={[0, -CLOTH.h, 0]}>
            <mesh geometry={cloth[i % 4]} material={mat} />
            {print && signs.filter((s) => s.p === i).map((s) => <mesh key={s.c} geometry={s.g} material={ink[s.c]} renderOrder={1} />)}
          </group>
        </group>
      ))}
    </group>
  );
}

/** One moon shaped steel plate of the belt. */
function moon() {
  const s = new THREE.Shape(), h = 0.94, b = 0.26, p = PITCH / 2 - 0.012, n = 14;
  for (let i = 0; i <= n; i++) { const z = -h + (2 * h * i) / n; const x = p + b * (1 - (z / h) ** 2); if (i) s.lineTo(x, z); else s.moveTo(x, z); }
  for (let i = n; i >= 0; i--) { const z = -h + (2 * h * i) / n; s.lineTo(-p + b * (1 - (z / h) ** 2), z); }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, steps: 1 });
  g.rotateX(-Math.PI / 2);
  return g;
}

type Stops = [number, string][];
/** Soft shade across the belt: deep under the curtain, light in the middle, a little by the near rail. */
const BELT: Stops = [[0, "6,9,24,.88"], [0.12, "12,18,48,.6"], [0.34, "20,28,66,.28"], [0.5, "255,244,226,.06"], [0.63, "255,246,232,.24"], [0.74, "255,244,226,.08"], [0.88, "20,16,14,.16"], [1, "10,8,8,.6"]];
/** The rail's shadow on the counter, and a darker front edge. */
const COUNTER: Stops = [[0, "30,14,4,.72"], [0.05, "30,14,4,.34"], [0.16, "40,20,6,.08"], [0.4, "40,20,6,0"], [1, "40,20,6,.34"]];
function useShade(stops: Stops) {
  return useMemo(() => {
    const c = document.createElement("canvas"); c.width = 4; c.height = 128;
    const x = c.getContext("2d")!, g = x.createLinearGradient(0, 0, 0, 128);
    stops.forEach(([at, c]) => g.addColorStop(at, `rgba(${c})`)); x.fillStyle = g; x.fillRect(0, 0, 4, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false });
  }, [stops]);
}

export function Belt({ length = 34 }: { length?: number }) {
  const map = useLoader(THREE.TextureLoader, "/tex/steel.webp"), ref = useRef<THREE.InstancedMesh>(null), n = Math.ceil(length / PITCH);
  const geo = useMemo(moon, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: srgb(map, 0.9, 0.9), color: "#e6e9ee", metalness: 0.95, roughness: 0.2 }), [map]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) ref.current!.setMatrixAt(i, m.makeTranslation((i - n / 2) * PITCH, -0.03, 0));
    ref.current!.instanceMatrix.needsUpdate = true;
  }, [n]);
  useFrame(() => { ref.current!.position.x = (((stage.run % PITCH) + PITCH) % PITCH) - PITCH; });
  const shade = useShade(BELT);
  return (
    <>
      <instancedMesh ref={ref} args={[geo, mat, n]} frustumCulled={false} />
      <mesh material={shade} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}><planeGeometry args={[48, 1.96]} /></mesh>
    </>
  );
}

export function Frame({ hole = false }: { hole?: boolean }) {
  const [steel, wood, back] = useLoader(THREE.TextureLoader, ["/tex/steel.webp", "/tex/wood.webp", "/tex/back.webp"]);
  const m = useMemo(() => {
    const w = srgb(wood.clone(), 1 / 4.2, 1 / 4.2), s = srgb(steel.clone(), 8, 0.1); back.colorSpace = THREE.SRGBColorSpace;
    return {
      wood: new THREE.MeshStandardMaterial({ map: w, color: "#d9c9b4", roughness: 0.3, envMapIntensity: 0.6 }),
      rail: new THREE.MeshStandardMaterial({ map: s, color: "#e4e7ec", metalness: 0.95, roughness: 0.26 }),
      dark: new THREE.MeshBasicMaterial({ color: "#0d0f16" }),
      back: new THREE.MeshBasicMaterial({ map: back, color: "#ffc58a" }),
    };
  }, [steel, wood, back]);
  const shade = useShade(COUNTER);
  const rail = useMemo(() => new RoundedBoxGeometry(48, 0.2, 0.16, 3, 0.045), []);
  const board = useMemo(() => {
    const make = (d: number) => { const g = new RoundedBoxGeometry(48, 0.3, d, 3, 0.05), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getZ(i) + p.getY(i)); return g; };
    return [make(5), make(0.5)];
  }, []);
  return (
    <>
      {!hole && <mesh material={m.dark} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}><planeGeometry args={[48, 2.1]} /></mesh>}
      {[-1.05, 1.05].map((z) => <mesh key={z} geometry={rail} material={m.rail} position={[0, -0.04, z]} />)}
      <mesh geometry={board[0]} material={m.wood} position={[0, -0.13, 3.64]} />
      <mesh geometry={board[1]} material={m.wood} position={[0, -0.13, -1.39]} />
      <mesh material={shade} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.024, 2.35]}><planeGeometry args={[48, 2.42]} /></mesh>
      <mesh material={m.back} position={[0, 0.5, -2.6]}><planeGeometry args={[26, 2.6]} /></mesh>
    </>
  );
}

const profile = [[0, 0.03], [0.33, 0.03], [0.35, 0], [0.4, 0], [0.42, 0.03], [0.56, 0.07], [0.7, 0.15], [0.755, 0.196], [0.768, 0.208], [0.77, 0.216], [0.755, 0.216], [0.735, 0.2], [0.68, 0.158], [0.6, 0.112], [0.5, 0.078], [0.44, 0.066], [0.42, 0.058], [0, 0.056]].map(([x, y]) => new THREE.Vector2(x, y));
/** The dish shape, a little darker in the well and underneath where less light reaches. */
function dish() {
  const g = new THREE.LatheGeometry(profile, 72), p = g.attributes.position, c = new Float32Array(p.count * 3), n = profile.length;
  for (let i = 0; i < p.count; i++) { const k = i % n, r = Math.hypot(p.getX(i), p.getZ(i)), wall = Math.min(1, Math.max(0, (r - 0.4) / 0.36)), away = r ? (p.getX(i) * 0.76 - p.getZ(i) * 0.65) / r : 0;
    // The side of the bowl nearest the lamp lies in its own shade, the far side catches the light.
    const v = k < 7 ? 0.3 + p.getY(i) * 1.3 : 0.7 + 0.12 * wall + away * wall * 0.3; c.set([v, v, v], i * 3); }
  g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return g;
}
/** Shapes and materials for the six plates and the sushi on them. */
export function useDishes() {
  const tex = useLoader(THREE.TextureLoader, plates.map((p) => `/tex/${p.food}.webp`));
  return useMemo(() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d")!, r = x.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, "rgba(10,4,0,.62)"); r.addColorStop(0.55, "rgba(10,4,0,.3)"); r.addColorStop(1, "rgba(10,4,0,0)"); x.fillStyle = r; x.fillRect(0, 0, 64, 64);
    const kept = document.createElement("canvas"); kept.width = kept.height = 64; kept.getContext("2d")!.drawImage(c, 0, 0);
    const blob = new THREE.CanvasTexture(kept); blob.colorSpace = THREE.SRGBColorSpace;
    const y = c.getContext("2d")!; y.clearRect(0, 0, 64, 64); const w = y.createRadialGradient(32, 32, 2, 32, 32, 32); w.addColorStop(0, "rgba(255,255,255,1)"); w.addColorStop(0.5, "rgba(255,255,255,.5)"); w.addColorStop(1, "rgba(255,255,255,0)"); y.fillStyle = w; y.fillRect(0, 0, 64, 64);
    const soft = new THREE.CanvasTexture(c); soft.colorSpace = THREE.SRGBColorSpace;
    return {
      body: dish(), rim: new THREE.TorusGeometry(0.758, 0.014, 6, 72).rotateX(Math.PI / 2), card: new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), hit: new THREE.CylinderGeometry(0.8, 0.8, 0.7, 10).translate(0, 0.35, 0),
      shade: new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false }),
      clay: plates.map((p) => new THREE.MeshStandardMaterial({ color: p.clay, vertexColors: true, roughness: 0.09, metalness: 0, envMapIntensity: 0.85 })),
      edge: plates.map((p) => new THREE.MeshStandardMaterial({ color: p.rim, roughness: p.metal ? 0.22 : 0.3, metalness: p.metal ? 1 : 0, envMapIntensity: p.metal ? 1.5 : 0.9 })),
      cast: tex.map((t) => new THREE.MeshBasicMaterial({ map: t, color: "#000000", transparent: true, opacity: 0.5, depthWrite: false, alphaTest: 0.02, side: THREE.DoubleSide })),
      glow: plates.map((p) => new THREE.MeshBasicMaterial({ map: soft, color: p.clay, transparent: true, opacity: 0.55, depthWrite: false })),
      food: tex.map((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, toneMapped: false }); }),
    };
  }, [tex]);
}
export type Dishes = ReturnType<typeof useDishes>;

export function Dish({ d, i, food = true, foodRef }: { d: Dishes; i: number; food?: boolean; foodRef?: (g: THREE.Group | null) => void }) {
  const p = plates[i], h = p.w * p.ratio, z = Math.min(0.44, h / 2 / Math.sin(TILT) + 0.02);
  return (
    <>
      <mesh geometry={d.body} material={d.clay[i]} />
      <mesh geometry={d.rim} material={d.edge[i]} position={[0, 0.212, 0]} />
      <mesh material={d.glow[i]} rotation={[-Math.PI / 2, 0, 0]} position={[0.05, 0.011, 0.5]} renderOrder={1}><planeGeometry args={[1.7, 0.95]} /></mesh>
      <mesh material={d.shade} rotation={[-Math.PI / 2, 0, 0]} position={[0.14, 0.012, -0.04]} renderOrder={1}><planeGeometry args={[2.1, 1.98]} /></mesh>
      <mesh material={d.shade} rotation={[-Math.PI / 2, 0, 0]} position={[0.03, 0.013, 0.02]} renderOrder={1}><planeGeometry args={[1.62, 1.6]} /></mesh>
      {food && (
        <group ref={foodRef}>
          <mesh material={d.shade} rotation={[-Math.PI / 2, 0, 0]} position={[0.02, 0.075, z - 0.2]} renderOrder={2}><planeGeometry args={[p.w * 1.18, 0.86]} /></mesh>
          <mesh geometry={d.card} material={d.cast[i]} position={[0.07, 0.078, z - 0.03]} rotation={[-1.32, 0.12, -0.42]} scale={[p.w * 0.96, h * 0.8, 1]} renderOrder={2} />
          <mesh geometry={d.card} material={d.food[i]} position={[0, 0.062, z]} rotation={[-TILT, 0, 0]} scale={[p.w, h, 1]} renderOrder={3} />
        </group>
      )}
    </>
  );
}

/** The blurred room from the photo, with two long soft lamps hung over the counter for the plates and steel to reflect. */
export function Light() {
  const sky = useLoader(HDRLoader, "/tex/room.hdr"), { scene, gl } = useThree();
  useLayoutEffect(() => {
    sky.mapping = THREE.EquirectangularReflectionMapping;
    const room = new THREE.Scene(); room.background = sky; room.backgroundIntensity = 0.7;
    const lamp = (w: number, h: number, up: number, turn: number, power: number, tint = "#fff3e2") => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.setFromSphericalCoords(10, Math.PI / 2 - up, turn); m.lookAt(0, 0, 0); room.add(m);
    };
    lamp(26, 9, 0.52, Math.PI, 0.9, "#dfe6f6"); lamp(9, 1.3, 1.12, Math.PI, 17); lamp(9, 0.7, 0.92, Math.PI, 12); lamp(3, 7, 0.7, -Math.PI / 2, 6); lamp(8, 2.4, 0.95, 0.35, 5);
    const pm = new THREE.PMREMGenerator(gl), env = pm.fromScene(room, 0.012);
    scene.environment = env.texture; scene.environmentIntensity = 0.82;
    return () => { scene.environment = null; env.dispose(); pm.dispose(); };
  }, [sky, scene, gl]);
  return (
    <>
      <hemisphereLight args={["#dfe6ff", "#c9a47c", 0.42]} />
      <directionalLight position={[-6.5, 8.5, 5.5]} intensity={3.5} color="#ffe9cc" />
    </>
  );
}
