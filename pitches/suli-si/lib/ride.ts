import * as THREE from "three";
import { drift, heaven, LAKE, LONG, mountains, skiCloth, skis, spray, sparks, SUN, swing, world, type Land, type Stand } from "./snow";

export const PICS = ["inner", "outer", "grain", "wind", "num", "word", "worn"];
/** Into the mirror, off the edge, and the end of the flight. */
export const CUT = 0.41, JUMP = 0.69;

export const part = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t, rad = Math.PI / 180;
/** A smooth way through points, without overshooting them. The first number of each point is where it lies. */
export function along(k: number[][], p: number, c: number) {
  let i = 0;
  while (i < k.length - 2 && p > k[i + 1][0]) i++;
  const a = k[i], b = k[i + 1], h = b[0] - a[0], t = Math.min(1, Math.max(0, (p - a[0]) / h)), d = (b[c] - a[c]) / h;
  const slope = (j: number) => { if (j <= 0 || j >= k.length - 1) return 0; const l = (k[j][c] - k[j - 1][c]) / (k[j][0] - k[j - 1][0]), r = (k[j + 1][c] - k[j][c]) / (k[j + 1][0] - k[j][0]); return l * r <= 0 ? 0 : (2 * l * r) / (l + r); };
  const lim = 3 * Math.abs(d), m0 = Math.max(-lim, Math.min(lim, i === 0 ? d : slope(i))), m1 = Math.max(-lim, Math.min(lim, i + 1 === k.length - 1 ? d : slope(i + 1))), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * b[c] + (t3 - t2) * h * m1;
}

/* The skis that stand in the snow, seen from where the camera starts: metres ahead, metres to the right, which way the base looks, how it leans. */
const START = 4, LOOK_AZ = 206 * rad, EYE_UP = 0.86;
const ROW = {
  wide: [[1.28, 0.27, 58, -3, 2], [1.62, 0.66, 50, 5, 4], [2.1, 0.62, 58, -5, 2], [2.35, 1.22, 47, 4, 4], [3.0, 1.12, 55, -4, 2], [3.3, 1.75, 48, 6, 3]],
  tall: [[1.6, 0.0, 50, -3, 2], [1.95, 0.27, 46, 5, 3], [2.5, 0.12, 54, -5, 1], [2.7, 0.5, 44, 4, 3], [3.4, 0.3, 52, -3, 2], [3.7, 0.72, 46, 6, 2]],
};
const DEEP = 0.29;

export function make(gl: THREE.WebGLRenderer, land: Land, pics: THREE.Texture[], tall: boolean) {
  const u = world(), max = gl.capabilities.getMaxAnisotropy(), t = Object.fromEntries(PICS.map((n, i) => [n, pics[i]])) as Record<string, THREE.Texture>, scene = new THREE.Scene();
  for (const n of PICS) { const m = t[n]; m.colorSpace = THREE.NoColorSpace; m.anisotropy = Math.min(max, n === "num" || n === "word" ? 4 : 8); m.flipY = n === "word" || n === "num"; if (n === "grain" || n === "wind" || n === "worn") m.wrapS = m.wrapT = THREE.RepeatWrapping; m.needsUpdate = true; }
  u.tGrain.value = t.grain; u.tWind.value = t.wind; u.tNum.value = t.num; u.tWord.value = t.word; u.tWorn.value = t.worn;
  const eye = land.run(START, -0.4), f = [Math.sin(LOOK_AZ), -Math.cos(LOOK_AZ)], r = [Math.cos(LOOK_AZ), Math.sin(LOOK_AZ)], D = [Math.sin(194 * rad), -Math.cos(194 * rad)], S = [Math.cos(194 * rad), Math.sin(194 * rad)];
  const ground = (x: number, z: number) => land.run(x * D[0] + z * D[1], x * S[0] + z * S[1]);
  const stands: Stand[] = [], mats: THREE.Matrix4[] = [];
  for (const [d, o, az, side, back] of ROW[tall ? "tall" : "wide"]) {
    const foot = ground(eye.x + f[0] * d + r[0] * o, eye.z + f[1] * d + r[1] * o), n = new THREE.Vector3(Math.sin(az * rad), 0, -Math.cos(az * rad)), x = new THREE.Vector3(0, 1, 0).cross(n).normalize(), up = new THREE.Vector3(0, 1, 0).addScaledVector(x, Math.sin(side * rad)).addScaledVector(n, -Math.sin(back * rad)).normalize();
    x.copy(up).cross(n).normalize(); const z = new THREE.Vector3().crossVectors(x, up); const m = new THREE.Matrix4().makeBasis(x, up, z).setPosition(foot.clone().addScaledVector(up, -DEEP)); stands.push({ foot, up, right: x }); mats.push(m);
  }
  const hills = mountains(land, [t.inner, t.outer], u, stands), blue = heaven(u); scene.add(hills, blue);
  const cloth = skiCloth(u), mine = new THREE.Mesh(skis([{ id: 0, at: mats[0] }]), cloth.m), row = new THREE.Mesh(skis(mats.map((at, id) => ({ id, at })).slice(1)), cloth.m), pair = [0, 1].map(() => new THREE.Mesh(skis([{ id: 6, at: new THREE.Matrix4() }]), cloth.m)), snow = drift(u), puff = [spray(u), spray(u)], fire = sparks(u);
  for (const o of [mine, row, ...pair]) { o.frustumCulled = false; o.matrixAutoUpdate = o === row || o === mine; }
  // what the skis mirror: the same mountains and the same sky
  const pm = new THREE.PMREMGenerator(gl), was = gl.toneMapping; gl.toneMapping = THREE.NoToneMapping; scene.environment = pm.fromScene(scene, 0, 0.3, 60000, { size: 128, position: eye.clone().setY(eye.y + 1.3) }).texture; gl.toneMapping = was; pm.dispose();
  const sun = new THREE.DirectionalLight("#fff0dc", 3.1); sun.position.copy(eye).addScaledVector(SUN, 50); sun.target.position.copy(eye); scene.add(mine, row, ...pair, snow, ...puff, fire, sun, sun.target);

  // the first shot, partly in the space of the worn ski itself
  const M = mats[0], w = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(M).toArray(), first = [eye.x, eye.y + EYE_UP, eye.z], look = [eye.x + f[0] * 10 + r[0] * 0, eye.y + EYE_UP - (tall ? -0.6 : 0.62), eye.z + f[1] * 10], fov = tall ? 50 : 38;
  const film = tall
    ? [[0, ...first, ...look, fov, 0], [0.03, ...first, ...look, fov, 0], [0.085, ...w(-0.1, 1.0, 0.55), ...w(0, 0.98, 0), 42, 0.55], [0.115, ...w(0, 0.8, 0.27), ...w(0, 0.8, 0), 40, 1], [0.21, ...w(0.01, 1.1, 0.25), ...w(0, 1.1, 0), 40, 1], [0.3, ...w(-0.005, 0.86, 0.24), ...w(0, 0.86, 0), 40, 1], [0.355, ...w(0, 0.98, 0.2), ...w(0, 0.98, 0), 40, 1], [CUT, ...w(0, 1.02, 0.048), ...w(0, 1.02, 0), 40, 1]]
    : [[0, ...first, ...look, fov, 0], [0.03, ...first, ...look, fov, 0], [0.085, ...w(-0.16, 0.98, 0.5), ...w(0, 0.95, 0), 34, 0.55], [0.115, ...w(-0.022, 0.8, 0.27), ...w(0.013, 0.8, 0), 33, 1], [0.21, ...w(0.034, 1.08, 0.24), ...w(0.012, 1.08, 0), 33, 1], [0.3, ...w(-0.008, 0.88, 0.25), ...w(0.012, 0.9, 0), 33, 1], [0.355, ...w(0.004, 0.98, 0.2), ...w(0.004, 0.98, 0), 33, 1], [CUT, ...w(0, 1.02, 0.085), ...w(0, 1.02, 0), 33, 1]];
  const view = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), far = new THREE.PerspectiveCamera(50, 1, 0.3, 60000); cloth.own.tView.value = view.texture;
  // close up, everything behind the ski goes out of focus, as in a macro photo
  const soft = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), calm = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }), lens = { tBack: { value: soft.texture }, tCalm: { value: null as THREE.Texture | null }, uR: { value: new THREE.Vector2() }, uL: { value: 0 }, uCalm: { value: 0 } };
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: lens, vertexShader: "varying vec2 vQ; void main(){ vQ=uv; gl_Position=vec4(position.xy,1.,1.); }", fragmentShader: `varying vec2 vQ; uniform sampler2D tBack,tCalm; uniform vec2 uR; uniform float uL,uCalm; void main(){ vec3 c=vec3(0.); float w=0.; if(uCalm>.5){ c=texture2D(tCalm,vQ).rgb; w=1.; } else for(int i=0;i<30;i++){ float f=float(i)+.5,r=sqrt(f/30.),a=f*2.39996; vec3 s=min(textureLod(tBack,vQ+vec2(cos(a),sin(a))*r*uR,uL).rgb,vec3(3.)); float k=1.+dot(s,s)*.25; c+=s*k; w+=k; } gl_FragColor=vec4(c/w,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` })); back.frustumCulled = false; back.renderOrder = -10; back.visible = false; scene.add(back);
  const desk = new THREE.Scene(); desk.add(new THREE.Mesh(back.geometry, back.material)); desk.children[0].frustumCulled = false;
  return { gl, scene, land, u, mine, row, pair, cloth: cloth.own, snow, puff, fire, film, view, far, mats, tall, hills, blue, back, soft, calm, desk, lens, drawn: false, turn: 0 };
}
export type Set3D = ReturnType<typeof make>;

const P = new THREE.Vector3(), Q = new THREE.Vector3(), UP = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), Yup = new THREE.Vector3(0, 1, 0), T3 = new THREE.Vector3();
const lane = (a: number) => swing(a) + (1 - Math.min(1, Math.max(0, (a - 8) / 60))) * 0.8;
const way = (s: Set3D, a: number, lift: number, out: THREE.Vector3) => { s.land.run(a, lane(a), out); out.y += lift; return out; };
/** Metres down the run at this moment of the scroll. */
const metres = (p: number) => { const t = Math.min(1, Math.max(0, (p - CUT) / (JUMP - CUT))); return 16 + 640 * (0.22 * t + 0.78 * t * t * (1.6 - 0.6 * t)); };

const FLY = [[0.73, 20, 660, 1330, 420, 60, 4200, 48], [0.785, 420, 760, 2850, 760, -209, 5000, 42], [0.845, 780, 760, 4330, LAKE.x, LAKE.y, LAKE.z - 50, 38], [0.93, 840, 700, 4450, LAKE.x, LAKE.y, LAKE.z - 30, 38], [1, 800, 60, 4960, LAKE.x, LAKE.y - 20, LAKE.z + 40, 44]];

/** The camera on the mountain: down the run, then off the edge and over the lake. */
function mountain(s: Set3D, p: number, cam: THREE.PerspectiveCamera, sway: number) {
  const a = metres(p), wide = s.tall ? 62 : 50, bend = (swing(a + 1) + swing(a - 1) - 2 * swing(a)) * 38, ride = () => { way(s, a, 1.36, P); way(s, a + 9, 0, Q); const turn = (lane(a + 1) - lane(a - 1)) / 2; X.subVectors(way(s, a + 22, 0.1, T3), P); Q.sub(P).normalize().lerp(X.normalize(), 0.6 - Math.abs(turn) * 0.2); Q.y -= 0.13; return bend; };
  if (p < JUMP) { const k = ride(); cam.position.copy(P); cam.up.copy(Yup).applyAxisAngle(Q, -k * 0.55 + sway * 0.03 * part(p, CUT, CUT + 0.03)); cam.lookAt(T3.copy(P).add(Q)); cam.fov = wide; cam.near = 0.12; return k; }
  way(s, 656, 1.36, P); way(s, 665, 0, Q); Q.sub(P).normalize(); X.subVectors(way(s, 678, 0.1, T3), P).normalize(); Q.lerp(X, 0.6).normalize().multiplyScalar(2600).add(P);
  const k = [[JUMP, P.x, P.y, P.z, Q.x, Q.y, Q.z, wide], [JUMP + 0.014, P.x - 6, P.y + 70, P.z + 110, 60, 150, 3600, wide], ...FLY];
  cam.position.set(along(k, p, 1), along(k, p, 2), along(k, p, 3)); cam.up.copy(Yup); cam.lookAt(along(k, p, 4), along(k, p, 5), along(k, p, 6)); cam.fov = along(k, p, 7) * (s.tall ? 1.35 : 1); cam.near = 1; return 0;
}

let warmed = false;
export const isWarm = () => { warmed = true; };
/** Everything that moves, for one moment of the scroll. */
export function act(s: Set3D, cam: THREE.PerspectiveCamera, p: number, time: number, w: number, h: number, sx = 0, sy = 0) {
  const { u, cloth: c } = s, shot = p < CUT ? 0 : 1, show = (o: THREE.Object3D, on: boolean) => { o.visible = !warmed || on; }, a = w / h;
  u.uTime.value = time; u.uDraw.value = part(p, 0.775, 0.885);
  c.uGrind.value = p < 0.1 ? 0.3 : mix(0.62, 1.5, (p - 0.1) / 0.115); c.uWax.value = p < 0.225 ? -1 : mix(0.5, 1.75, (p - 0.225) / 0.075); c.uMirror.value = p < 0.305 ? -1 : mix(0.5, 1.8, (p - 0.305) / 0.05); c.uPortal.value = part(p, 0.33, 0.395);
  let bend = 0;
  if (shot === 0) {
    const k = s.film, roll = along(k, p, 8), M = s.mats[0];
    cam.position.set(along(k, p, 1), along(k, p, 2), along(k, p, 3)); Q.set(along(k, p, 4), along(k, p, 5), along(k, p, 6)); const reach = Math.min(3, cam.position.distanceTo(Q));
    // the camera lies down beside the ski, so its name can be read
    X.setFromMatrixColumn(M, 0).negate(); cam.up.copy(Yup).lerp(X, part(roll, 0.1, 1)).normalize(); cam.lookAt(Q); cam.translateX(sx * reach * 0.03); cam.translateY(-sy * reach * 0.02); cam.lookAt(Q); cam.fov = along(k, p, 7); cam.near = Math.min(0.1, reach * 0.3);
  } else bend = mountain(s, p, cam, sx);
  const open = s.tall || (shot === 0 && p > 0.05) ? 1 : Math.min(1.35, Math.max(0.94, 2.05 / a)); cam.fov = (Math.atan(Math.tan((cam.fov * rad) / 2) * open) * 2) / rad; cam.aspect = a; cam.far = 60000; cam.updateProjectionMatrix(); cam.updateMatrixWorld();

  // sparks run up the ski with the wheel
  const M = s.mats[0], on = p > 0.1 && p < 0.215 ? Math.min(1, (p - 0.1) * 120, (0.215 - p) * 120) : 0; show(s.fire, on > 0 && shot === 0); s.fire.u.uOn.value = on; s.fire.u.uAt.value.set(0, c.uGrind.value, 0.003).applyMatrix4(M); s.fire.u.uX.value.setFromMatrixColumn(M, 0); s.fire.u.uY.value.setFromMatrixColumn(M, 1); s.fire.u.uZ.value.setFromMatrixColumn(M, 2);
  show(s.row, shot === 0); show(s.mine, shot === 0); show(s.hills, true); show(s.blue, true); s.back.visible = !warmed;
  const m = metres(p), gone = p > JUMP ? (p - JUMP) / 0.03 : 0;
  s.pair.forEach((o, i) => {
    show(o, shot === 1 && gone < 1); if (!o.visible) return; const e = i ? 1 : -1, at = m + 0.2 + (i ? 0.1 : 0);
    way(s, at, 0, P); way(s, at + 1.6, 0, Q); Y.subVectors(Q, P).normalize(); UP.copy(Yup).addScaledVector(Y, -Y.y).normalize(); X.crossVectors(Y, UP).normalize(); P.addScaledVector(X, e * 0.115).addScaledVector(UP, 0.035 + Math.abs(bend) * 0.06); UP.addScaledVector(X, -bend * 0.75).normalize(); X.crossVectors(Y, UP).normalize();
    if (gone) { P.copy(cam.position).addScaledVector(Y.set(0, -0.12, 1).normalize(), 0.3 - gone * 2.2).add(T3.set(-e * 0.12, -1.35 - gone, 0)); UP.set(0, 1, 0.12).normalize(); X.crossVectors(Y, UP).normalize(); }
    Z.copy(UP).negate(); o.matrix.makeBasis(T3.crossVectors(Y, Z), Y, Z).scale(Q.set(1.12, 1.08, 1.12)).setPosition(P); o.matrixWorldNeedsUpdate = true;
    const q = s.puff[i].u; q.uPower.value = Math.min(1, Math.max(0, Math.abs(bend) * 2.6 - 0.25)) * (gone ? 0 : 1); show(s.puff[i], shot === 1 && q.uPower.value > 0.01); q.uFrom.value.copy(P).addScaledVector(Y, 1.0); q.uOut.value.copy(X).multiplyScalar(bend > 0 ? -1 : 1); q.uBack.value.copy(Y).negate();
  });
  show(s.snow, p < 0.09 || (p > CUT && p < 0.76)); s.snow.u.uAmount.value = shot === 0 ? 0.8 : 1; s.snow.u.uRush.value.set(0, 0, 0); if (shot === 1 && p < JUMP + 0.03) s.snow.u.uRush.value.set(Math.sin(194 * rad), -0.35, -Math.cos(194 * rad)).multiplyScalar(0.22);

  s.gl.toneMappingExposure = p < CUT ? 1.1 : p < JUMP ? 1.13 : mix(1.13, 1.42, part(p, 0.76, 0.84));
  // while the base turns into a mirror, the other side is in it. That picture stands still, so it is drawn once
  const pr1 = s.gl.getPixelRatio(), W1 = Math.round(w * pr1), H1 = Math.round(h * pr1); if (s.view.width !== W1 || s.view.height !== H1) { s.view.setSize(W1, H1); c.uSize.value.set(W1, H1); s.drawn = false; }
  if (shot === 0 && (!warmed || (p > 0.24 && !s.drawn))) {
    s.drawn = warmed; mountain(s, CUT, s.far, 0); s.far.aspect = a; s.far.fov = (Math.atan(Math.tan((s.far.fov * rad) / 2) * (s.tall ? 1 : Math.min(1.35, Math.max(0.94, 2.05 / a)))) * 2) / rad; s.far.far = 60000; s.far.updateProjectionMatrix(); s.far.updateMatrixWorld();
    const hide = [s.mine, s.row, s.fire, s.snow, s.back].map((o) => [o, o.visible] as const); hide.forEach(([o]) => (o.visible = false)); s.pair.forEach((o) => { o.visible = true; });
    for (const [i, o] of s.pair.entries()) { const e = i ? 1 : -1, at = 16.2 + (i ? 0.1 : 0); way(s, at, 0, P); way(s, at + 1.6, 0, Q); Y.subVectors(Q, P).normalize(); UP.copy(Yup).addScaledVector(Y, -Y.y).normalize(); X.crossVectors(Y, UP).normalize(); P.addScaledVector(X, e * 0.115).addScaledVector(UP, 0.035); Z.copy(UP).negate(); o.matrix.makeBasis(T3.crossVectors(Y, Z), Y, Z).scale(Q.set(1.12, 1.08, 1.12)).setPosition(P); o.matrixWorldNeedsUpdate = true; }
    s.gl.setRenderTarget(s.view); s.gl.render(s.scene, s.far); s.gl.setRenderTarget(null); hide.forEach(([o, v]) => (o.visible = v)); s.pair.forEach((o) => { o.visible = !warmed; });
  }
  const blur = shot === 0 ? part(p, 0.04, 0.085) : 0;
  if (!blur) s.turn = 0;
  if (blur > 0 || !warmed) {
    const pr = s.gl.getPixelRatio() / 2, W = Math.round(w * pr), H = Math.round(h * pr), fresh = s.soft.width !== W || s.soft.height !== H || !warmed || blur < 1; if (fresh) s.soft.setSize(W, H);
    // once it is fully out of focus, every second frame will do
    if (fresh || ++s.turn % 2) { const fire = s.fire.visible; s.mine.visible = s.fire.visible = s.back.visible = false; s.gl.setRenderTarget(s.soft); s.gl.render(s.scene, cam);
      s.lens.uR.value.set(0.05 / a, 0.05).multiplyScalar(blur); s.lens.uL.value = Math.max(0, Math.log2((0.05 * blur * H) / 3.2)); s.lens.uCalm.value = 0;
      // the blur itself is so soft that a small picture of it is enough
      if (blur === 1 || !warmed) { s.calm.setSize(W >> 1, H >> 1); s.lens.tCalm.value = null; s.gl.setRenderTarget(s.calm); s.gl.render(s.desk, cam); s.lens.tCalm.value = s.calm.texture; s.lens.uCalm.value = 1; }
      s.gl.setRenderTarget(null); s.mine.visible = true; s.fire.visible = fire; }
    s.back.visible = true; if (warmed) s.row.visible = s.hills.visible = s.blue.visible = s.snow.visible = false;
  }
}
export { LONG };
