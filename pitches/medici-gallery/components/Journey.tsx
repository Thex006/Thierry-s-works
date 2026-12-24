"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { cards } from "@/lib/cards";
import W from "@/lib/wall.json";

/**
 * Bruegel's painting cut into layers with real depth. Everything here is measured in picture widths:
 * the picture lies on z = 0, the visitor stands in front of it and then walks through.
 */
export const HIGH = 2733 / 3840, OPEN = 0.694, SCALE = 1.57;
/** Shared between the mantelpiece and the walk: where the visitor is (eye), how deep the picture is, and what to show. */
export type Trip = { m: THREE.Matrix4; near: number; eye: THREE.Vector3; deep: number; show: number; tone: THREE.Color; inside: boolean; wall: boolean; light: number; snow: number; fly: number; ready: boolean };
export const newTrip = (): Trip => ({ m: new THREE.Matrix4(), near: 1, eye: new THREE.Vector3(0, 0, 1), deep: 0, show: 0, tone: new THREE.Color(1, 1, 1), inside: false, wall: false, light: 0, snow: 0, fly: 0, ready: false });

const NX = 201, NY = 143, FAR = 5;
const away = (byte: number) => 1 / (1 / FAR + (1 - 1 / FAR) * Math.min(1, byte / 250 / 0.95));

function sheet(d: Uint8Array) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], id = new Int32Array(NX * NY).fill(-1);
  for (let k = 0; k < NX * NY; k++) { if (d[k] === 255) continue; const u = (k % NX) / (NX - 1), v = 1 - Math.floor(k / NX) / (NY - 1); id[k] = pos.length / 3; pos.push(u - 0.5, (v - 0.5) * HIGH, away(d[k])); uv.push(u, v); }
  for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = id[j * NX + i], b = id[j * NX + i + 1], c = id[(j + 1) * NX + i], e = id[(j + 1) * NX + i + 1]; if (Math.min(a, b, c, e) >= 0) idx.push(a, c, b, b, c, e); }
  return shape(pos, uv, idx);
}
/** The ice and the village once more, from a sharper photo. In pixels of a 1600 wide picture. */
function patch(d: Uint8Array, [x0, x1, y0, y1]: number[]) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], n = 64, m = 40;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) {
    const u = (x0 + ((x1 - x0) * i) / n) / 1600, v = (y0 + ((y1 - y0) * j) / m) / 1139, x = u * (NX - 1), y = v * (NY - 1), a = Math.min(NX - 2, Math.floor(x)), b = Math.min(NY - 2, Math.floor(y)), at = (p: number, q: number) => away(d[(b + q) * NX + a + p]);
    const r = (at(0, 0) * (a + 1 - x) + at(1, 0) * (x - a)) * (b + 1 - y) + (at(0, 1) * (a + 1 - x) + at(1, 1) * (x - a)) * (y - b);
    pos.push(u - 0.5, (0.5 - v) * HIGH, r); uv.push(i / n, 1 - j / m);
    if (i < n && j < m) { const k = j * (n + 1) + i; idx.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
  }
  return shape(pos, uv, idx);
}
function shape(pos: number[], uv: number[], idx: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

const END = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}";
const base = { transparent: true, depthTest: false, depthWrite: false } as const;
/** Pushes each point back along the line from the standing point in front of the picture, so from there it still looks like the flat painting. */
const layer = (map: THREE.Texture, u: Record<string, THREE.IUniform>) => new THREE.ShaderMaterial({
  ...base, uniforms: { ...u, map: { value: map } },
  vertexShader: "uniform float uNear, uDeep; varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec3 e = vec3(0., 0., uNear); vec3 p = e + (vec3(position.xy, 0.) - e) * (1. + uDeep * (position.z - 1.)); vec4 v = modelViewMatrix * vec4(p, 1.); vD = -v.z; gl_Position = projectionMatrix * v; }",
  fragmentShader: `uniform sampler2D map; uniform vec3 uTone; uniform float uShow, uNear; varying vec2 vUv; varying float vD; void main(){ vec4 c = texture2D(map, vUv); gl_FragColor = vec4(c.rgb * uTone, c.a * uShow * smoothstep(.05, .22, vD / uNear / ${SCALE}));${END}`,
});
/** Things on the gallery wall: colour times the saved light. */
const WALL = `varying vec2 vUv, vL; void main(){ vUv = uv; vL = (position.xy - vec2(${W.region[0].toFixed(3)}, ${W.region[2].toFixed(3)})) / vec2(${(W.region[1] - W.region[0]).toFixed(3)}, ${(W.region[3] - W.region[2]).toFixed(3)}); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const onWall = (map: THREE.Texture, light: THREE.Texture) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map }, uL: { value: light } },
  vertexShader: WALL,
  fragmentShader: `uniform sampler2D map, uL; varying vec2 vUv, vL; void main(){ vec3 l = texture2D(uL, vL).rgb; gl_FragColor = vec4(texture2D(map, vUv).rgb * l * l * 1.9, 1.);${END}`,
});
const quad = (x: number, y: number, w: number, h: number, z: number, uv = [0, 1, 0, 1]) => shape([x - w / 2, y - h / 2, z, x + w / 2, y - h / 2, z, x + w / 2, y + h / 2, z, x - w / 2, y + h / 2, z], [uv[0], uv[2], uv[1], uv[2], uv[1], uv[3], uv[0], uv[3]], [0, 1, 2, 0, 2, 3]);

type Kit = { parts: { g: THREE.BufferGeometry; m: THREE.ShaderMaterial; order: number }[]; bird: THREE.ShaderMaterial; wall: { g: THREE.BufferGeometry; m: THREE.Material }[]; frames: THREE.BufferGeometry; gold: THREE.Material; shade: THREE.ShaderMaterial; maps: THREE.Texture[] };

export default function Journey({ trip, damask, fronts }: { trip: Trip; damask: THREE.Texture; fronts: THREE.Texture[] }) {
  const { gl, scene, camera } = useThree(), [kit, setKit] = useState<Kit | null>(null), all = useRef<THREE.Group>(null), room = useRef<THREE.Group>(null), bird = useRef<THREE.Mesh>(null), hole = useRef<THREE.Mesh>(null), shade = useRef<THREE.Mesh>(null);
  const u = useMemo(() => ({ uNear: { value: 1 }, uDeep: { value: 0 }, uShow: { value: 0 }, uTone: { value: new THREE.Color() } }), []);
  const snow = useMemo(() => {
    const n = innerWidth < 860 ? 600 : 1300, seed = new Float32Array(n * 3), g = new THREE.BufferGeometry(); for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
    g.setAttribute("position", new THREE.BufferAttribute(seed, 3));
    const m = new THREE.ShaderMaterial({
      ...base, uniforms: { uEye: { value: new THREE.Vector3() }, uT: { value: 0 }, uOn: { value: 0 }, uPx: { value: 1 } },
      vertexShader: "uniform vec3 uEye; uniform float uT, uPx; varying float vA; void main(){ vec3 b = vec3(2.6, 1.7, 2.4), s = position; vec3 e = vec3(uEye.xy, min(uEye.z, 0.)); vec3 w = fract(s + (vec3(.05 * sin(uT * .5 + s.y * 20.), -.13 - .08 * s.x, .02) * uT - e) / b); vec3 p = e + vec3((w.xy - .5) * b.xy, -w.z * b.z); vec4 v = modelViewMatrix * vec4(p, 1.); float d = -v.z; gl_Position = projectionMatrix * v; gl_PointSize = clamp((.5 + s.z) * uPx / d, 1.5, uPx * 1.6); vA = smoothstep(.12, .5, d) * (1. - smoothstep(.8, 1., w.z)); }",
      fragmentShader: `uniform float uOn; varying float vA; void main(){ float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.96), smoothstep(.5, .12, r) * vA * uOn * .85);${END}`,
    });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 15; return p;
  }, []);

  // Loads after the mantelpiece is up, one picture at a time, so the first view is not slowed down.
  useEffect(() => {
    let live = true;
    (async () => {
      const load = new THREE.TextureLoader(), get = async (n: string, colour = true) => { const t = await load.loadAsync(`/snow/${n}.webp`); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
      const [deep, bin] = await Promise.all(["deep", "frames"].map((n) => fetch(`/snow/${n}.bin`).then((r) => r.arrayBuffer())));
      const [back, hill, mid, near] = await Promise.all(["back", "hill", "mid", "near"].map((n) => get(n))), [ice, fly, frames, light] = await Promise.all([get("ice"), get("bird"), get("frames"), get("light", false)]);
      if (!live) return;
      const d = new Uint8Array(deep), cut = (k: number) => d.subarray(k * NX * NY, (k + 1) * NX * NY), cloth = damask.clone(); cloth.repeat.set(1, 1);
      const q = new Uint16Array(bin, 0, W.v * 3), pos = new Float32Array(W.v * 3), uv = new Float32Array(W.v * 2);
      for (let i = 0; i < q.length; i++) pos[i] = W.lo[i % 3] + (q[i] / 65535) * (W.hi[i % 3] - W.lo[i % 3]);
      for (let i = 0; i < W.v; i++) { uv[i * 2] = (pos[i * 3] - W.crop[0]) / (W.crop[1] - W.crop[0]); uv[i * 2 + 1] = (pos[i * 3 + 1] - W.crop[2]) / (W.crop[3] - W.crop[2]); }
      const gold = new THREE.BufferGeometry(); gold.setAttribute("position", new THREE.BufferAttribute(pos, 3)); gold.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); gold.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, W.v * 6, W.i), 1));
      const [x0, x1, y0, y1] = [-9, 10, -7, 7], birds = layer(fly, u);
      const next: Kit = {
        parts: [[sheet(cut(3)), back, 10], [patch(cut(3), [860, 1600, 440, 900]), ice, 11], [sheet(cut(2)), hill, 13], [sheet(cut(1)), mid, 14], [sheet(cut(0)), near, 16]].map(([g, t, order]) => ({ g: g as THREE.BufferGeometry, m: layer(t as THREE.Texture, u), order: order as number })),
        bird: birds, frames: gold, gold: new THREE.MeshBasicMaterial({ map: frames, color: new THREE.Color(1.3, 1.3, 1.3), transparent: true, side: THREE.DoubleSide }),
        wall: [
          { g: quad((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0, -0.002, [x0 / 1.05, x1 / 1.05, y0 / 0.69, y1 / 0.69]), m: onWall(cloth, light) },
          ...W.pics.flatMap((p) => { const i = cards.findIndex((c) => c.id === p.id), c = cards[i]; if (!c) return []; const a = 0.075 / c.w, b = 0.075 / c.h; return [{ g: quad(p.x, p.y, p.w + 0.01, p.h + 0.01, 0.001, [a, 1 - a, b, 1 - b]), m: onWall(fronts[i], light) }]; }),
        ],
        // the frame's own shadow on the big picture
        shade: new THREE.ShaderMaterial({ ...base, blending: THREE.MultiplyBlending, premultipliedAlpha: true, uniforms: { uL: { value: light }, uOn: { value: 0 } }, vertexShader: WALL, fragmentShader: "uniform sampler2D uL; uniform float uOn; varying vec2 vUv, vL; void main(){ vec3 l = texture2D(uL, vL).rgb; gl_FragColor = vec4(mix(vec3(1.), sqrt(min(l * l * 1.9, vec3(1.))), uOn), 1.); }" }),
        maps: [back, hill, mid, near, ice, fly, frames, light, cloth],
      };
      const venus = W.pics.find((p) => p.id === "venus")!, picture = await new THREE.TextureLoader().loadAsync("/pics/venus.webp"); picture.colorSpace = THREE.SRGBColorSpace;
      next.wall.push({ g: quad(venus.x, venus.y, venus.w + 0.01, venus.h + 0.01, 0.001), m: onWall(picture, light) }); next.maps.push(picture);
      if (!live) return;
      for (const t of next.maps) { gl.initTexture(t); await new Promise((r) => setTimeout(r, 30)); if (!live) return; }
      setKit(next);
    })().catch(() => {});
    return () => { live = false; };
  }, [gl, damask, fronts, u]);
  useEffect(() => { if (!kit || !all.current) return; let live = true; all.current.visible = true; gl.compileAsync(scene, camera).catch(() => {}).then(() => {
      if (!live || !all.current || !room.current) return;
      // draw everything once and at once draw the normal view over it, so the graphics card has it all before the walk starts
      all.current.visible = room.current.visible = true; gl.render(scene, camera); all.current.visible = false; gl.render(scene, camera);
      trip.ready = true;
    }); return () => { live = false; }; }, [kit, gl, scene, camera, trip]);

  useFrame(({ clock, size }) => {
    if (!kit || !all.current) return;
    const t = trip, g = all.current, on = t.show > 0;
    g.visible = on; if (!on) return;
    g.matrix.copy(t.m); g.matrixWorldNeedsUpdate = true;
    u.uNear.value = t.near; u.uDeep.value = t.deep; u.uShow.value = t.show; u.uTone.value.copy(t.tone);
    const s = snow.material as THREE.ShaderMaterial; s.uniforms.uEye.value.copy(t.eye); s.uniforms.uT.value = clock.elapsedTime; s.uniforms.uOn.value = t.snow * t.show; s.uniforms.uPx.value = size.height * gl.getPixelRatio() * 0.027;
    hole.current!.visible = !t.inside; hole.current!.scale.set(t.wall ? 1.04 : 1, t.wall ? 1.03 : 1, 1); room.current!.visible = t.wall; shade.current!.visible = t.light > 0; kit.shade.uniforms.uOn.value = t.light;
    for (const m of [...kit.parts.map((p) => p.m), kit.bird, s, kit.shade]) { m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = t.inside ? THREE.AlwaysStencilFunc : THREE.EqualStencilFunc; }
    const b = bird.current!, r = 1.9 + t.fly * 0.7, T = 1 + t.deep * (r - 1), px = 0.2094 + t.fly * 0.12, py = 0.17 + 0.012 * Math.sin(clock.elapsedTime * 1.3) * t.deep; // the magpie glides along
    b.position.set(px * T, py * T, t.near * (1 - T)); b.scale.setScalar(T);
  }, -1);

  if (!kit) return null;
  return (
    <group ref={all} matrixAutoUpdate={false} visible={false}>
      <group ref={room}>
        {kit.wall.map((w, i) => <mesh key={i} geometry={w.g} material={w.m} frustumCulled={false} />)}
        <mesh geometry={kit.frames} material={kit.gold} renderOrder={20} frustumCulled={false} />
      </group>
      <mesh ref={hole} renderOrder={9} position-z={0.003}><planeGeometry args={[1, OPEN]} /><meshBasicMaterial colorWrite={false} depthWrite={false} transparent stencilWrite stencilRef={1} stencilZPass={THREE.ReplaceStencilOp} /></mesh>
      {kit.parts.map((p) => <mesh key={p.order} geometry={p.g} material={p.m} renderOrder={p.order} frustumCulled={false} />)}
      <mesh ref={bird} material={kit.bird} renderOrder={12} frustumCulled={false}><primitive object={birdShape} attach="geometry" /></mesh>
      <primitive object={snow} />
      <mesh ref={shade} material={kit.shade} renderOrder={17} position-z={0.002}><planeGeometry args={[1.04, OPEN * 1.03]} /></mesh>
    </group>
  );
}
/** 90 by 95 pixels of the painting. z = 1 keeps it at the depth its position already has. */
const birdShape = quad(0, 0, 0.05625, 0.0594, 1);
