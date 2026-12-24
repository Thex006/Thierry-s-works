"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { rest, smooth, stage } from "@/lib/stage";
import { LAMPS, chamber, floor, front, lantern, path, pools, rock, setRelief } from "./canyon";
import { Pace, Warm } from "./Pace";

const NIGHT = "#1a0d16";
const tex = (w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
/** Lit glass behind a pierced metal lattice */
const lattice = () => {
  const t = tex(128, 256, (x) => {
    const g = x.createRadialGradient(64, 170, 6, 64, 150, 150);
    g.addColorStop(0, "#fff6d6"); g.addColorStop(0.22, "#ffd27a"); g.addColorStop(0.6, "#f08a22"); g.addColorStop(1, "#8a3408");
    x.fillStyle = g; x.fillRect(0, 0, 128, 256);
    x.strokeStyle = "#1c0d08"; x.lineWidth = 6;
    for (let j = -1; j < 5; j++) for (let i = -1; i < 3; i++) {
      const a = i * 64 + (j % 2 ? 32 : 0), b = j * 56 + 28;
      x.beginPath(); x.moveTo(a, b - 36); x.quadraticCurveTo(a + 6, b - 8, a + 32, b); x.quadraticCurveTo(a + 6, b + 8, a, b + 36); x.quadraticCurveTo(a - 6, b + 8, a - 32, b); x.quadraticCurveTo(a - 6, b - 8, a, b - 36); x.stroke();
    }
    x.lineWidth = 10; x.strokeRect(0, 0, 128, 256);
  });
  t.wrapS = THREE.RepeatWrapping; return t;
};
const glow = () => tex(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,200,120,.85)"); g.addColorStop(0.09, "rgba(255,160,70,.42)"); g.addColorStop(0.3, "rgba(240,110,36,.13)"); g.addColorStop(0.6, "rgba(200,76,20,.035)"); g.addColorStop(1, "rgba(160,50,10,0)");
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});
/** The same lattice as light on the sand: each point asks which part of the glass it can see. */
const pattern = (glass: THREE.CanvasTexture) => {
  const src = glass.image as HTMLCanvasElement, d = src.getContext("2d")!.getImageData(0, 0, 128, 256).data, n = 384;
  const c = document.createElement("canvas"); c.width = c.height = n;
  const x = c.getContext("2d")!, im = x.createImageData(n, n);
  const open = (u: number, v: number) => d[((Math.min(255, Math.max(0, v | 0)) * 128 + (((u | 0) % 128) + 128) % 128)) * 4] > 90 ? 1 : 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n - 0.5) * 3.4, b = ((j + 0.5) / n - 0.5) * 3.4, r = Math.hypot(a, b);
    const u = (Math.atan2(a, b) / (Math.PI / 3)) * 128, h = 0.3 * (1 - 0.155 / Math.max(r, 0.156)), v = 256 * (1 - Math.max(0, h - 0.07) / 0.325);
    const blur = 3 + r * 9; let k = 0;
    for (let q = 0; q < 12; q++) k += open(u + Math.cos(q * 2.4) * blur * Math.sqrt(q / 12), v + Math.sin(q * 2.4) * blur * Math.sqrt(q / 12)) / 12;
    const fall = r < 0.2 ? 0 : (Math.min(1, (r - 0.2) / 0.08) * Math.max(0, 1 - r / 1.65) ** 1.5 * 0.42) / (r * r + 0.14);
    im.data.set([255, 176, 92, Math.min(255, 255 * k * fall)], (j * n + i) * 4);
  }
  x.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

/** Photographed stone under light that was worked out beforehand. The normal map still answers to where that light comes from. */
const stone = (map: THREE.Texture, relief: THREE.Texture, depth: number) => new THREE.ShaderMaterial({
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: null }, relief: { value: null }, depth: { value: depth } }]),
  fog: true,
  vertexShader: `attribute vec3 color, from; varying vec2 vUv; varying vec3 vC, vF, vN, vP;
    #include <fog_pars_vertex>
    void main() { vUv = uv; vC = color; vF = from; vN = normal; vP = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `uniform sampler2D map, relief; uniform float depth; varying vec2 vUv; varying vec3 vC, vF, vN, vP;
    #include <common>
    #include <fog_pars_fragment>
    void main() {
      vec3 t = texture2D(relief, vUv).xyz, N = normalize(vN);
      vec3 q0 = dFdx(vP), q1 = dFdy(vP); vec2 s0 = dFdx(vUv), s1 = dFdy(vUv);
      vec3 a = cross(q1, N), b = cross(N, q0), T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y;
      float d = max(dot(T, T), dot(B, B)), k = d == 0. ? 0. : inversesqrt(d);
      vec2 m = (t.xy * 2. - 1.) * depth;
      vec3 n = normalize(T * k * m.x + B * k * m.y + N * sqrt(max(.05, 1. - min(.95, dot(m, m)))));
      float way = min(1., length(vF)); vec3 L = vF / max(way, .001);
      float r = (max(dot(n, L), 0.) * .88 + .12) / (max(dot(N, L), 0.) * .88 + .12);
      gl_FragColor = vec4(texture2D(map, vUv).rgb * vC * mix(1., min(r, 3.2), way) * mix(.35, 1., t.z), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
});

function Rock() {
  const [r, rn, rh, s, sn, c, cn] = useLoader(THREE.TextureLoader, ["rock", "rock-n", "rock-h", "sand", "sand-n", "carved", "carved-n"].map((n) => `/tex/${n}.webp`));
  const m = useMemo(() => {
    for (const t of [r, rn, s, sn, c, cn]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; }
    for (const t of [r, s, c]) t.colorSpace = THREE.SRGBColorSpace;
    const make = (a: THREE.Texture, b: THREE.Texture, d: number) => { const x = stone(a, b, d); x.uniforms.map.value = a; x.uniforms.relief.value = b; return x; };
    setRelief(rh.image as HTMLImageElement);
    return { rock: rock(), floor: floor(), front: front(), room: chamber(), wall: make(r, rn, 1.1), sand: make(s, sn, 1), carved: make(c, cn, 0.9) };
  }, [r, rn, rh, s, sn, c, cn]);
  return (
    <>
      <mesh geometry={m.rock} material={m.wall} />
      <mesh geometry={m.floor} material={m.sand} />
      <mesh geometry={m.front} material={m.carved} />
      <mesh geometry={m.room} material={m.carved} />
    </>
  );
}

const GLASS = new THREE.Color(2.6, 2.1, 1.7);
function Lamps() {
  const g = useMemo(lantern, []);
  const t = useMemo(() => { const l = lattice(); return { l, g: glow(), p: pattern(l), pools: pools() }; }, []);
  const frame = useRef<THREE.InstancedMesh>(null), glass = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => {
    const b = new THREE.BufferGeometry();
    b.setAttribute("position", new THREE.Float32BufferAttribute(LAMPS.flatMap((l) => [l.p.x, l.p.y + 0.36, l.p.z]), 3));
    return b;
  }, []);
  useEffect(() => {
    const o = new THREE.Object3D();
    LAMPS.forEach((l, i) => { o.position.copy(l.p); o.position.y += 0.05; o.rotation.y = l.r; o.scale.setScalar(0.95 * (0.8 + l.k * 0.2)); o.updateMatrix(); frame.current!.setMatrixAt(i, o.matrix); glass.current!.setMatrixAt(i, o.matrix); });
    for (const m of [frame.current!, glass.current!]) { m.instanceMatrix.needsUpdate = true; m.computeBoundingSphere(); }
  }, []);
  return (
    <>
      <instancedMesh ref={frame} args={[g.frame, undefined, LAMPS.length]}><meshStandardMaterial color="#4a2f1d" metalness={0.9} roughness={0.42} envMapIntensity={0.55} /></instancedMesh>
      <instancedMesh ref={glass} args={[g.glass, undefined, LAMPS.length]}><meshBasicMaterial map={t.l} color={GLASS} side={THREE.DoubleSide} fog={false} toneMapped={false} /></instancedMesh>
      <mesh geometry={t.pools} renderOrder={1}><meshBasicMaterial map={t.p} transparent depthWrite={false} blending={THREE.AdditiveBlending} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-4} /></mesh>
      <points geometry={pts}><pointsMaterial map={t.g} size={2.7} fog={false} sizeAttenuation transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></points>
    </>
  );
}

/** A photograph of the Milky Way over the canyon */
function Sky() {
  const map = useLoader(THREE.TextureLoader, "/tex/sky.webp");
  map.colorSpace = THREE.SRGBColorSpace;
  return <mesh position={[0, 0, -14]}><sphereGeometry args={[62, 32, 16, 0.1, 2.94, 0, 1.25]} /><meshBasicMaterial map={map} side={THREE.BackSide} fog={false} toneMapped={false} /></mesh>;
}

/** Where the walker stands at each stop, in units along the path */
const AT = [0.2, 9.5, 18, 26, 32.6];
const P = new THREE.Vector3(), Q = new THREE.Vector3();
function Walk() {
  const { camera, size } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const s = useRef({ t: -1, x: 0, y: 0 });
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 5), c = s.current, goal = rest(stage.p);
    c.t = c.t < 0 ? goal : c.t + (goal - c.t) * k;
    c.x += (stage.mx - c.x) * k * 0.4; c.y += (stage.my - c.y) * k * 0.4;
    const i = Math.min(AT.length - 2, Math.floor(c.t)), at = AT[i] + (AT[i + 1] - AT[i]) * (c.t - i);
    const last = smooth((c.t - 3) / 1), narrow = size.width < size.height;
    path(at, P); path(at + 4.6, Q);
    cam.position.set(P.x + c.x * 0.22, 1.5 + Math.sin(at * 2.1) * 0.035 * (1 - last) - last * 0.2, P.z);
    cam.lookAt(Q.x + c.x * 0.5, 1.75 + last * 0.55 + c.y * 0.25, Q.z);
    const fov = narrow ? 74 : 56; if (cam.fov !== fov) cam.fov = fov;
    const sx = narrow ? 0 : -0.13 - last * 0.06, sy = narrow ? 0.14 : 0;
    cam.setViewOffset(size.width, size.height, sx * size.width, sy * size.height, size.width, size.height);
  });
  return null;
}

function Env() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl), rt = pm.fromScene(new RoomEnvironment(), 0.05);
    scene.environment = rt.texture;
    return () => { scene.environment = null; rt.dispose(); pm.dispose(); };
  }, [gl, scene]);
  return null;
}

export default function Scene({ active, onReady, onSlow }: { active: boolean; onReady: () => void; onSlow: () => void }) {
  const [warm, setWarm] = useState(false);
  const [dpr, setDpr] = useState(1);
  const done = useCallback(() => { setWarm(true); setTimeout(onReady, 120); }, [onReady]);
  return (
    <Canvas frameloop={warm && active ? "always" : "never"} dpr={dpr} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ position: [0, 1.5, 0], fov: 56, near: 0.08, far: 80 }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.5; }}>
      <color attach="background" args={["#0d1030"]} />
      <fog attach="fog" args={[NIGHT, 7, 34]} />
      <Env />
      <Suspense fallback={null}>
        <Rock />
        <Lamps />
        <Sky />
        <Walk />
        <Pace onSlow={onSlow} dpr={dpr} setDpr={setDpr} />
        <Warm onReady={done} setDpr={setDpr} />
      </Suspense>
    </Canvas>
  );
}
