"use client";

import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AIM, DIST, TILT, cards, fit, scene as S, type Card, type Frame } from "@/lib/cards";
import Journey, { OPEN, SCALE, newTrip } from "./Journey";
import { Pace, Warm } from "./Pace";

type Props = { open: string | null; message: string; onPick: (id: string | null) => void; onReady: () => void; onSlow: () => void; frame?: Frame };

/**
 * The window light was worked out once and saved, in pictures for the wall and shelf and in every point of the
 * cards and the bust (as a square root, in 8 bits). Here it is only multiplied, so real soft shadows cost nothing.
 */
const MAX = S.max.toFixed(3);
const swap = (m: THREE.Material, f: (s: THREE.WebGLProgramParametersWithUniforms) => void) => { m.onBeforeCompile = f; return m; };
const litByPoints = (m: THREE.MeshBasicMaterial, lift: { value: number }) => {
  m.vertexColors = true;
  return swap(m, (s) => {
    s.uniforms.uLift = lift;
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform float uLift;").replace("#include <color_fragment>", `diffuseColor.rgb *= mix(vColor.rgb * vColor.rgb * ${MAX}, vec3(1.06, 1.0, 0.93), uLift);`);
  });
};
const litByPicture = (m: THREE.MeshBasicMaterial, light: THREE.Texture) => swap(m, (s) => {
  s.uniforms.uL = { value: light };
  s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vL;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvL = uv;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vL;\nuniform sampler2D uL;").replace("#include <color_fragment>", `vec3 L = texture2D(uL, vL).rgb; diffuseColor.rgb *= L * L * ${MAX};`);
});

/** One half of a card: a grid of points on each side and a thin paper edge. Same order as in the light file. */
function half(w: number, h: number, light: Uint8Array) {
  const { nx, ny } = S, t = 0.012, pos: number[] = [], uv: number[] = [], idx: number[] = [], n = nx * ny;
  for (const s of [0, 1]) {
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const u = i / (nx - 1), v = j / (ny - 1); pos.push(w * u, s * t, h * v); uv.push(u, v); }
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = s * n + j * nx + i, b = a + nx; idx.push(...(s ? [a, a + nx + 1, a + 1, a, b, a + nx + 1] : [a, a + 1, a + nx + 1, a, a + nx + 1, b])); }
  }
  const at = (s: number, i: number, j: number) => s * n + j * nx + i, wide = nx - 1, high = ny - 1, edge = (a: number, b: number, c: number, d: number) => idx.push(a, b, c, a, c, d);
  const side = idx.length / 2;
  for (let i = 0; i < wide; i++) edge(at(0, i, high), at(0, i + 1, high), at(1, i + 1, high), at(1, i, high));
  for (let j = 0; j < high; j++) edge(at(0, wide, j), at(1, wide, j), at(1, wide, j + 1), at(0, wide, j + 1));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("color", new THREE.BufferAttribute(light, 3, true));
  g.setIndex(idx); g.addGroup(0, side, 0); g.addGroup(side, idx.length - side, 1);
  return g;
}

function bustShape(buf: ArrayBuffer) {
  const s = S.bust, g = new THREE.BufferGeometry(), q = new Uint16Array(buf, 0, s.v * 3), u = new Uint16Array(buf, s.v * 6, s.v * 2), pos = new Float32Array(s.v * 3), uv = new Float32Array(s.v * 2);
  for (let i = 0; i < q.length; i++) pos[i] = s.lo[i % 3] + (q[i] / 65535) * (s.hi[i % 3] - s.lo[i % 3]);
  for (let i = 0; i < u.length; i++) uv[i] = s.ulo[i % 2] + (u[i] / 65535) * (s.uhi[i % 2] - s.ulo[i % 2]);
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, s.v * 10, s.i), 1));
  g.setAttribute("color", new THREE.BufferAttribute(new Uint8Array(buf, s.v * 10 + s.i * 2, s.v * 3), 3, true));
  return g;
}

const WIDE = S.x1 - S.x0, WIDER = 0.5, HIGHER = 1.6;
/** Wall and shelf run on past the part with saved light, for very wide or tall windows. */
function wallShape() {
  const g = new THREE.BufferGeometry(), a = S.x0 - WIDER * WIDE, b = S.x1 + WIDER * WIDE;
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, 0, 0, b, 0, 0, b, 0, S.wall * HIGHER, a, 0, S.wall * HIGHER], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([-WIDER, 0, 1 + WIDER, 0, 1 + WIDER, HIGHER, -WIDER, HIGHER], 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
}
function shelfShape() {
  const e = S.edge, d = [0], pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 1; i < e.length; i++) d.push(d[i - 1] + Math.hypot(e[i][0] - e[i - 1][0], e[i][1] - e[i - 1][1]));
  e.forEach(([y, z], i) => { const v = 1 - d[i] / d[d.length - 1]; pos.push(S.x0 - WIDER * WIDE, y, z, S.x1 + WIDER * WIDE, y, z); uv.push(-WIDER, v, 1 + WIDER, v); if (i) { const a = 2 * i - 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } });
  // the front runs on down, for when the picture moves up on tall phones
  { const [y, z] = e[e.length - 1], v = -7 / d[d.length - 1], a = 2 * e.length - 2; pos.push(S.x0 - WIDER * WIDE, y, z - 7, S.x1 + WIDER * WIDE, y, z - 7); uv.push(-WIDER, v, 1 + WIDER, v); idx.push(a, a + 2, a + 3, a, a + 3, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.addGroup(0, 6, 0); g.addGroup(6, idx.length - 6, 1);
  return { g, long: d[d.length - 1] };
}

/** The dark patch one card leaves on the wall or the shelf, cut from the shared sheet. */
function patch(b: number[], place: (u: number, v: number) => [number, number, number]) {
  const [x0, x1, y0, y1, u0, u1, v0, v1] = b, g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([place(x0, y0), place(x1, y0), place(x1, y1), place(x0, y1)].flat(), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, 1 - v0, u1, 1 - v0, u1, 1 - v1, u0, 1 - v1], 2));
  g.setIndex([0, 2, 1, 0, 3, 2]);
  return g;
}

/** The page inside the card, with the visitor's own words. */
function useInside(message: string, card: Card) {
  const tex = useMemo(() => { const c = document.createElement("canvas"); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }, []);
  useEffect(() => {
    const c = tex.image as HTMLCanvasElement, k = 512, w = k, h = Math.round((k * card.h) / card.w), g = c.getContext("2d")!;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; tex.dispose(); }
    g.fillStyle = "#faf8f3"; g.fillRect(0, 0, w, h);
    const fold = g.createLinearGradient(0, 0, w * 0.14, 0); fold.addColorStop(0, "rgb(70 55 45 / .3)"); fold.addColorStop(1, "rgb(70 55 45 / 0)"); g.fillStyle = fold; g.fillRect(0, 0, w, h);
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-head") || "serif", size = card.w > card.h ? 38 : 46;
    g.fillStyle = "#231a1b"; g.font = `italic 500 ${size}px ${font}`; g.textAlign = "center"; g.textBaseline = "middle";
    const lines: string[] = [];
    for (const row of message.split("\n")) { let line = ""; for (const word of row.split(" ")) { const next = line ? `${line} ${word}` : word; if (line && g.measureText(next).width > w * 0.78) { lines.push(line); line = word; } else line = next; } lines.push(line); }
    const fits = Math.floor((h * 0.86) / (size * 1.3)), show = lines.slice(0, fits);
    show.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (show.length - 1) / 2) * size * 1.3));
    tex.needsUpdate = true;
  }, [message, card, tex]);
  return tex;
}

/** The walk, by how far the page is scrolled: [scroll, right, up, steps in]. One step is the distance the visitor starts from.
 *  It heads straight for the skaters, because people and trees painted on sloping ground lean over when seen from the side. */
const WALK = [[0.2, 0, 0, 0], [0.3, 0.12, -0.02, 0.5], [0.39, 0.31, -0.05, 1.05], [0.49, 0.47, -0.09, 1.6], [0.57, 0.58, -0.11, 1.95], [0.63, 0.62, -0.115, 2.08], [0.73, 0.32, -0.05, 1], [0.79, 0, 0, 0]], EDGE = 0.49 * 5;
/** A smooth line through the stops that never swings past them. */
function along(k: number[][], p: number, c: number) {
  let i = 0; while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const cut = (j: number) => (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]), lean = (j: number) => { if (j === 0 || j === k.length - 1) return 0; const a = cut(j - 1), b = cut(j); return a * b <= 0 ? 0 : (2 * a * b) / (a + b); };
  const h = k[i + 1][0] - k[i][0], t = Math.min(1, Math.max(0, (p - k[i][0]) / h)), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * k[i][c] + (t3 - 2 * t2 + t) * h * lean(i) + (3 * t2 - 2 * t3) * k[i + 1][c] + (t3 - t2) * h * lean(i + 1);
}
const WARM = new THREE.Color(1.06, 1, 0.93), WHITE = new THREE.Color(1, 1, 1), THE = cards.findIndex((c) => c.id === "bruegel"), FACE = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2), FACE_BACK = FACE.clone().invert();

const m1 = new THREE.Matrix4(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const ease = (t: number) => t * t * (3 - 2 * t), part = (t: number, a: number, b: number) => ease(Math.min(1, Math.max(0, (t - a) / (b - a))));

function Things({ open, message, onPick, onReady, frame }: Omit<Props, "onSlow">) {
  const { camera, size, gl } = useThree(), [raw, setRaw] = useState<{ cards: Uint8Array; bust: THREE.BufferGeometry } | null>(null);
  const maps = useLoader(THREE.TextureLoader, ["damask", "marble", "wall", "shelf", "shade", "bust", ...cards.map((c) => c.id)].map((n) => `/set/${n}.webp`));
  const fronts = useMemo(() => maps.slice(6), [maps]);
  const [last, setLast] = useState<Card | null>(null), now = cards.find((c) => c.id === open) ?? null, inside = useInside(message, now ?? last ?? cards[0]);
  useEffect(() => { if (now) setLast(now); }, [now]);
  const view = useRef({ turn: 0, tilt: 0, px: 0, py: 0, p: 0, t: cards.map(() => 0) }), trip = useMemo(newTrip, []), shelfRoom = useRef<THREE.Group>(null), groups = useRef<(THREE.Group | null)[]>([]), hits = useRef<THREE.Group>(null);
  useEffect(() => {
    let live = true;
    Promise.all(["cards", "bust"].map((n) => fetch(`/set/${n}.bin`).then((r) => r.arrayBuffer()))).then(([c, b]) => { if (live) { setRaw({ cards: new Uint8Array(c), bust: bustShape(b) }); onReady(); } });
    return () => { live = false; };
  }, [onReady]);

  const kit = useMemo(() => {
    if (!raw) return null;
    const [damask, marble, wall, shelf, shade, bust, ...fronts] = maps;
    for (const t of [damask, marble, bust, ...fronts]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
    for (const t of [damask, marble]) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    const { g: slab, long } = shelfShape(), n = S.nx * S.ny * 3;
    damask.repeat.set(WIDE / 3.9, (S.wall / 3.9) * 1.517); marble.repeat.set(WIDE / 7, long / 7);
    const paper = new THREE.Color("#f6f3ec"), wallAt = (u: number, v: number): [number, number, number] => [S.x0 + u * WIDE, -0.004, (1 - v) * S.wall], topAt = (u: number, v: number): [number, number, number] => [S.x0 + u * WIDE, -v * S.deep, 0.002];
    return {
      slab, back: wallShape(), wall: litByPicture(new THREE.MeshBasicMaterial({ map: damask }), wall),
      // polished: the top of the shelf lets a little of the mirrored room through, the front hides the rest of it
      shelf: [litByPicture(new THREE.MeshBasicMaterial({ map: marble, transparent: true, opacity: 0.84 }), shelf), litByPicture(new THREE.MeshBasicMaterial({ map: marble, transparent: true, depthFunc: THREE.AlwaysDepth }), shelf)],
      rest: (() => { const n = S.nx * S.ny * 3, a = raw.cards.subarray(THE * 2 * n * 2, THE * 2 * n * 2 + n), c = [0, 0, 0]; a.forEach((x, i) => { c[i % 3] += ((x / 255) ** 2 * S.max * 3) / n; }); return new THREE.Color(...(c as [number, number, number])); })(),
      bust: litByPoints(new THREE.MeshBasicMaterial({ map: bust, color: new THREE.Color(1.35, 1.35, 1.38) }), { value: 0 }),
      cards: cards.map((c, i) => {
        const lift = { value: 0 }, make = (map: THREE.Texture | null) => litByPoints(new THREE.MeshBasicMaterial({ map, color: map ? "#ffffff" : paper }), lift), plain = make(null), front = make(fronts[i]), dark = new THREE.MeshBasicMaterial({ color: "#000", alphaMap: shade, transparent: true, depthWrite: false });
        if (i === THE) front.transparent = plain.transparent = true; // drawn after the shelf, so it can fly in front of it
        return { lift, dark, halves: [0, 1].map((k) => half(c.w, c.h, raw.cards.slice((i * 2 + k) * n * 2, (i * 2 + k + 1) * n * 2))), cover: [front, plain], back: [make(inside), plain], onWall: patch(c.wall, wallAt), onShelf: patch(c.shelf, topAt) };
      }),
    };
  }, [raw, maps, inside]);

  // Press a card to open it, press again anywhere on the picture to put it back.
  useEffect(() => {
    if (frame) return;
    const el = gl.domElement.closest<HTMLElement>("[data-press]"); if (!el) return;
    const v = view.current, ray = new THREE.Raycaster(), at = new THREE.Vector2();
    let from: { x: number; y: number } | null = null;
    const hit = (e: PointerEvent) => { const b = gl.domElement.getBoundingClientRect(); at.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2); ray.setFromCamera(at, camera); return hits.current ? (ray.intersectObject(hits.current, true)[0]?.object.userData.id as string | undefined) : undefined; };
    const down = (e: PointerEvent) => { from = v.p < 0.05 && !e.button && !(e.target as Element).closest("a,button") ? { x: e.clientX, y: e.clientY } : null; };
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; v.px = (e.clientX / innerWidth - 0.5) * 2; v.py = (e.clientY / innerHeight - 0.5) * 2; el.style.cursor = v.p < 0.05 && el.contains(e.target as Node) && hit(e) ? "pointer" : ""; };
    const up = (e: PointerEvent) => { const f = from; from = null; if (f && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 9) onPick(open ? null : hit(e) ?? null); };
    const stop = () => { from = null; };
    el.addEventListener("pointerdown", down); addEventListener("pointermove", move, { passive: true }); addEventListener("pointerup", up); addEventListener("pointercancel", stop);
    return () => { el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", stop); };
  }, [gl, camera, onPick, open, frame]);

  useFrame((_, step) => {
    const v = view.current, dt = Math.min(step, 0.05), k = frame ? 1 : 1 - Math.exp(-dt * 5), cam = camera as THREE.PerspectiveCamera, f = frame ?? fit(size.width, size.height);
    v.turn += (v.px * 0.075 - v.turn) * k; v.tilt += (v.py * -0.03 - v.tilt) * k;
    const t = TILT + v.tilt, w = size.width, h = size.height, hero = gl.domElement.closest<HTMLElement>(".hero"), track = hero?.parentElement;
    // how far along the walk, 0 to 1. Waits at the card until the painting has loaded.
    let to = 0;
    if (!frame && hero && track && track.offsetHeight > h * 1.5) to = Math.min(1, Math.max(0, (hero.getBoundingClientRect().top - track.getBoundingClientRect().top) / (track.offsetHeight - h)));
    if (to > 0.04 && open) onPick(null);
    v.p += (Math.min(to, v.t.some((x) => x > 0.01) ? 0.03 : trip.ready ? 1 : 0.17) - v.p) * (1 - Math.exp(-dt * 7));
    const p = v.p, e = part(p, 0.03, 0.2);
    cam.up.set(0, 0, 1); cam.position.set(AIM[0] + Math.sin(v.turn) * Math.cos(t) * DIST, AIM[1] - Math.cos(v.turn) * Math.cos(t) * DIST, AIM[2] + Math.sin(t) * DIST); cam.lookAt(...AIM);
    cam.fov = (Math.atan(h / f.u / 2 / DIST) * 360) / Math.PI; cam.near = e > 0 ? 0.05 : 4;
    cam.setViewOffset(w, h, (w / 2 - f.x) * (1 - e), (h / 2 - f.y) * (1 - e), w, h); cam.updateMatrixWorld();
    if (!kit) return;
    const gap = (f.u * DIST) / (Math.max(w / SCALE, h / OPEN / SCALE) * 1.012), past = p >= 0.2;
    if (hero) {
      const say = p < 0.2 ? "0" : p < 0.37 ? "1" : p < 0.45 ? "" : p < 0.69 ? "2" : p < 0.86 ? "" : "3", fade = (1 - part(p, 0.025, 0.09)).toFixed(3);
      if (hero.dataset.say !== say) hero.dataset.say = say;
      if (hero.style.getPropertyValue("--words") !== fade) hero.style.setProperty("--words", fade);
    }
    shelfRoom.current!.visible = !past;
    trip.near = gap / SCALE; trip.show = trip.ready ? part(p, 0.03, 0.07) : 0; trip.deep = part(p, 0.07, 0.2) * (1 - 0.86 * part(p, 0.78, 0.9)); trip.fly = Math.min(1, Math.max(0, (p - 0.2) / 0.4));
    trip.snow = part(p, 0.06, 0.18); trip.light = part(p, 0.75, 0.86); trip.wall = p > 0.6;
    if (past) {
      // the visitor walks: the painting (and later the gallery wall around it) moves past a camera that stands still
      const see = (f.u * DIST) / h, tall = Math.max(1.86, (w > h ? 2.62 / 0.6 : 2.68) / (w / h)), wide = (tall * w) / h, back = (see * tall) / trip.near;
      const k = [...WALK, [0.93, w > h ? 1.94 - wide / 2 : 0.585, w > h ? -0.345 : -0.345 + tall * 0.15, 1 - back]], q = along(k, p, 3), sway = part(p, 0.2, 0.27) * (1 - part(p, 0.7, 0.77)) * 0.6 + part(p, 0.82, 0.93) * 1.6;
      trip.eye.set(along(k, p, 1) + v.turn * sway, along(k, p, 2) + v.tilt * sway, trip.near * (1 - q));
      trip.m.copy(cam.matrixWorld).multiply(m1.makeTranslation(-trip.eye.x * SCALE, -trip.eye.y * SCALE, -trip.eye.z * SCALE)).scale(v1.setScalar(SCALE));
      // and the view turns towards the ice, but never past the edge of the painting
      const full = Math.max(w, h / OPEN) * 1.012, turn = p < 0.79 ? Math.max(0, Math.min(0.28 * part(p, 0.24, 0.55) * (1 - part(p, 0.66, 0.78)), (EDGE - trip.eye.x) / (5 - q) - w / full / 2)) : 0;
      cam.setViewOffset(w, h, turn * full, 0, w, h);
      trip.inside = q > 0.02; trip.tone.copy(WHITE);
    }
    cards.forEach((c, i) => {
      const to = c.id === open ? 1 : 0; v.t[i] = to > v.t[i] ? Math.min(1, v.t[i] + dt / 1.15) : Math.max(0, v.t[i] - dt / 0.95);
      const go = part(v.t[i], 0, 0.62), turn = part(v.t[i], 0.38, 1), up = Math.sin(go * Math.PI) * 0.35, one = kit.cards[i];
      one.lift.value = go; one.dark.opacity = 1 - part(v.t[i], 0, 0.3); one.dark.visible = one.dark.opacity > 0;
      for (const m of [0, 1]) {
        const g = groups.current[i * 2 + m]; if (!g) continue;
        // lands in the middle of the mantelpiece, open and facing the visitor
        g.position.set(c.x + (AIM[0] - 0.2 - c.x) * go + (1 - turn) * go * -c.w * 0.5, c.y + (-3.7 - c.y) * go, 0.004 + (1.42 - c.h / 2) * go + up);
        g.rotation.set(-0.13 * go, 0, c.yaw * (1 - go));
        g.children[0].rotation.z = -c.open / 2 * (1 - turn) - (Math.PI - 0.2) * turn;
        g.children[1].rotation.z = c.open / 2 * (1 - turn) + -0.1 * turn;
      }
      const g = groups.current[i * 2], under = groups.current[i * 2 + 1];
      if (i === THE && under) under.visible = e < 0.05;
      if (i !== THE || !g || past || e <= 0) return;
      // scrolled: this card shuts, leaves the shelf and comes up to the visitor until its picture fills the window
      const shut = 1 - part(e, 0, 0.5), turned = (-c.open / 2) * shut;
      g.children[0].rotation.z = turned; g.children[1].rotation.z = (c.open / 2) * shut;
      const mid = (out: THREE.Vector3) => out.set(c.w / 2, 0, c.h / 2).applyAxisAngle(cam.up, turned);
      g.updateMatrix(); mid(v1).applyMatrix4(g.matrix).lerp(v2.set(0, 0, -gap).applyMatrix4(cam.matrixWorld), e); v1.z += Math.sin(Math.min(1, e * 1.6) * Math.PI) * 0.28;
      q1.copy(g.quaternion).slerp(q2.copy(cam.quaternion).multiply(FACE_BACK), e); g.quaternion.copy(q1); g.position.copy(v1).sub(mid(v2).applyQuaternion(q1));
      one.lift.value = e; one.dark.opacity = 1 - part(e, 0, 0.12); one.dark.visible = one.dark.opacity > 0;
      g.updateMatrix(); trip.m.copy(g.matrix).multiply(m1.makeRotationZ(turned)).multiply(m1.makeTranslation(c.w / 2, 0, c.h / 2)).multiply(m1.makeRotationFromQuaternion(FACE)).scale(v1.setScalar(SCALE));
      trip.eye.copy(cam.position).applyMatrix4(m1.copy(trip.m).invert()); trip.inside = false; trip.tone.copy(kit.rest).lerp(WARM, e).lerp(WHITE, part(p, 0.12, 0.2));
    });
  }, -1);

  if (!kit) return null;
  const room = (m: number) => (
    <group key={m} scale={[1, 1, m ? -1 : 1]} ref={m ? undefined : hits}>
      <mesh geometry={raw!.bust} material={kit.bust} />
      {cards.map((c, i) => (
        <group key={c.id} ref={(g) => { groups.current[i * 2 + m] = g; }}>
          {kit.cards[i].halves.map((g, k) => <mesh key={k} geometry={g} material={k ? kit.cards[i].back : kit.cards[i].cover} userData={{ id: c.id }} renderOrder={i === THE && !m ? 3 : 0} />)}
        </group>
      ))}
    </group>
  );
  return (
    <>
      <group ref={shelfRoom}>
      {[0, 1].map(room)}
      {[1, -1].map((s) => <mesh key={s} geometry={kit.back} material={kit.wall} scale={[1, 1, s]} />)}
      <mesh geometry={kit.slab} material={kit.shelf} renderOrder={1} />
      {kit.cards.map((c, i) => <group key={i}><mesh geometry={c.onWall} material={c.dark} renderOrder={2} /><mesh geometry={c.onShelf} material={c.dark} renderOrder={2} /></group>)}
      </group>
      {!frame && <Journey trip={trip} damask={maps[0]} fronts={fronts} />}
    </>
  );
}

export default function Scene(p: Props) {
  const [there, setThere] = useState(false), [warm, setWarm] = useState(false), [seen, setSeen] = useState(true), [dpr, setDpr] = useState(1), box = useRef<HTMLDivElement>(null);
  const has = useCallback(() => setThere(true), []), { onReady } = p, done = useCallback(() => { setWarm(true); setTimeout(onReady, 80); }, [onReady]);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); if (box.current) o.observe(box.current); return () => o.disconnect(); }, []);
  return (
    <div ref={box} className="fill">
      <Canvas frameloop={(there && !warm) || !seen ? "demand" : "always"} dpr={p.frame ? 1 : dpr} gl={{ antialias: true, stencil: true, powerPreference: "high-performance", preserveDrawingBuffer: !!p.frame }} camera={{ position: [0, -DIST, 1], fov: 20, near: 4, far: 40 }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.12; gl.setClearColor("#5a0f17"); }}>
        <Suspense fallback={null}>
          <Things {...p} onReady={has} />
          {there && <Warm onReady={done} setDpr={setDpr} />}
        </Suspense>
        {warm && seen && !p.frame && <Pace onSlow={p.onSlow} dpr={dpr} setDpr={setDpr} />}
      </Canvas>
    </div>
  );
}
