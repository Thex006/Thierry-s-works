import * as THREE from "three";
import { COUNT, LONG, ROUND, flower, nail, wings } from "./nails";
import { V3, between, lin, mix, over, part, rnd, studio, val, type Film, type Kit } from "./reel";
import { AIR } from "./glsl";

/* The film: a flower of 783 painted nails on a marble desk. A drop of gel falls on the last bare one, a lamp hardens it and the colours turn, then the nails rise and become the wings of a butterfly whose body is the brush. It crosses a summer field and comes back to the desk. One unit is a centimetre. */
export const BACK = "#e9e4e0";
export const SAY = [[0, 0.028], [0.15, 0.205], [0.275, 0.335], [0.485, 0.545], [0.665, 0.735], [0.925, 1]];
export const WARM = [0, 0.07, 0.12, 0.17, 0.25, 0.3, 0.38, 0.45, 0.52, 0.6, 0.7, 0.8, 0.9, 1];
const FIELD = 0.565, HOME = 0.825, LAND = [0, 4.0, 0.0];
export const tell: ((hero: HTMLElement, p: number) => void) | undefined = undefined;
const M4 = THREE.Matrix4, Q = THREE.Quaternion, M = () => new M4(), move = (x: number, y: number, z: number) => M().makeTranslation(x, y, z), turn = (x: number, y: number, z: number) => M().makeRotationFromEuler(new THREE.Euler(x, y, z, "YXZ")), v3 = (x: number, y: number, z: number) => new V3(x, y, z);
/** A butterfly at a place: where its head points and which way its back faces. */
const stand = (at: THREE.Vector3, head: THREE.Vector3, back: THREE.Vector3, scale = 1) => { const f = head.clone().normalize(), x = back.clone().cross(f).normalize(), y = f.clone().cross(x); return M().makeBasis(x.multiplyScalar(scale), y.multiplyScalar(scale), f.multiplyScalar(scale)).setPosition(at); };

export function make(gl: THREE.WebGLRenderer, kit: Kit): Film {
  const S = studio(gl, kit);

  /* ---------- the desk */
  const A = S.place("room", { yaw: 118, gain: 0.95, sun: [-0.62, 0.66, 0.42], sunC: [0.9, 0.86, 0.8], fogK: 0 }); A.behind("c = mix(air(d, 4.0), soft(d), 0.4);", 0.82);
  const uLamp = val(0), uFlower = val(1), uUnder = val(new THREE.Vector4(0, 0, 10, 0)), glow = { uLamp, uFlower, uUnder }, HEAD = "uniform float uLamp, uFlower; uniform vec4 uUnder;";
  const VIOLET = "l = mix(l, l * 0.16 + vec3(0.16, 0.05, 0.95) * 11.0 / (6.0 + 0.045 * dot(vP - vec3(21.0, 4.0, -20.0), vP - vec3(21.0, 4.0, -20.0))), uLamp);";
  A.thing("desk", { uniforms: glow, gain: 0.80, mirror: 0.55, code: { head: HEAD, spot: `float fd = length(vO.xz - vec2(1.6, -1.0)), fa = atan(vO.z, vO.x), sh = smoothstep(${(ROUND + 4.2).toFixed(1)}, ${(ROUND - 1.5).toFixed(1)}, fd + 0.45 * cos(fa * 34.0)); l *= 1.0 - 0.80 * sh * uFlower; float ud = length(vO.xz - uUnder.xy) / uUnder.z; l *= 1.0 - uUnder.w * pow(max(0.0, 1.0 - ud), 1.5); ${VIOLET}` } });
  const lacq = (tint?: number[]) => ({ uniforms: glow, gain: 0.95, code: { head: HEAD, spot: `a *= mix(0.55, 1.15, smoothstep(0.1, 0.9, abs(dot(n, normalize(uEye - vP))))); ${VIOLET}`, last: "c += a * 0.25 * pow(1.0 - nv, 2.0) * l; c += uLamp * a * vec3(0.25, 0.12, 0.5);" }, tint });
  for (const t of kit.list.things.map((t) => t.name).filter((n) => /^pot\d|^open$/.test(n))) A.thing(t, lacq());
  A.thing("caps", { uniforms: glow, code: { head: HEAD, spot: VIOLET } }); A.thing("neck", { uniforms: glow, code: { head: HEAD, spot: VIOLET } }); A.thing("lamp", { uniforms: glow, both: true, gain: 0.95, code: { head: HEAD, spot: VIOLET } }); A.thing("lampf", { uniforms: glow, gain: 0.9, code: { head: HEAD, spot: VIOLET } });
  A.thing("leds", { uniforms: glow, code: { head: HEAD, last: "c = mix(c, vec3(1.6, 0.9, 6.0), uLamp);" } });

  /* ---------- the nails */
  const F = flower(), W = wings(), shape = nail(), far = Float32Array.from(F.far), rands = new Float32Array(COUNT * 2), air = new Float32Array(COUNT), blend = new Float32Array(COUNT), mats = new Float32Array(COUNT * 16);
  for (let i = 0; i < COUNT; i++) { rands[i * 2] = rnd(i, 11); rands[i * 2 + 1] = rnd(i, 12); }
  const attr = (n: string, a: Float32Array, k: number, live = false) => { const b = new THREE.InstancedBufferAttribute(a, k); if (live) b.setUsage(THREE.DynamicDrawUsage); shape.setAttribute(n, b); return b; };
  attr("iFrom", F.col, 3); attr("iTo", W.col, 3); attr("iRnd", rands, 2); attr("iFar", far, 1); const aAir = attr("iAir", air, 1, true), aBlend = attr("iBlend", blend, 1, true), inter = new THREE.InstancedInterleavedBuffer(mats, 16, 1); inter.setUsage(THREE.DynamicDrawUsage); for (let k = 0; k < 4; k++) shape.setAttribute("m" + k, new THREE.InterleavedBufferAttribute(inter, 4, k * 4));
  const uFill = val(-1), uWave = val(-9), uShade = val(1), uPane = val(1), look = { uFill, uWave, uShade, uPane, uLamp };
  const nails = (P: typeof A) => P.put(new THREE.Mesh(shape, S.mat(`attribute vec4 m0, m1, m2, m3; attribute vec3 iFrom, iTo; attribute vec2 iRnd; attribute float iFar, iAir, iBlend; varying vec3 vP, vN, vC, vO; varying vec2 vU, vR; varying float vFar, vAir, vId, vTo; void main() { vTo = iBlend; mat4 w = mat4(m0, m1, m2, m3); vec4 p = w * vec4(position, 1.0); vP = p.xyz; vN = mat3(w) * normal; vC = mix(iFrom, iTo, iBlend); vO = position; vU = uv; vR = iRnd; vFar = iFar; vAir = iAir; vId = float(gl_InstanceID); gl_Position = projectionMatrix * viewMatrix * p; }`,
    `varying vec3 vP, vN, vC, vO; varying vec2 vU, vR; varying float vFar, vAir, vId, vTo; uniform float uFill, uWave, uShade, uPane, uLamp; ${AIR}
    vec3 twist(vec3 c, float a) { vec3 k = vec3(0.57735); return max(c * cos(a) + cross(k, c) * sin(a) + k * dot(k, c) * (1.0 - cos(a)), vec3(0.002)); }
    void main() { vec3 v = uEye - vP; float dist = length(v); v /= dist; vec3 n = normalize(vN), base = vC; float under = dot(n, v) < 0.0 ? 1.0 : 0.0; if (under > 0.5) n = -n; float nv = max(dot(n, v), 0.0);
      /* the kinds of gel: plain, shimmer, chameleon, metal */
      float shimmer = step(0.40, vR.x) * step(vR.x, 0.66), cham = step(0.66, vR.x) * step(vR.x, 0.86), metal = step(0.86, vR.x), wet = 1.0, rim = 0.0;
      float turned = smoothstep(uWave, uWave - 3.0, vFar) * step(0.5, vId); base = twist(base, turned * 2.3 * (1.0 - vTo));
      if (vId < 0.5) { shimmer = 0.0; cham = 0.0; metal = 0.0; float d = length((vO.xz - vec2(0.05, ${(LONG * 0.56).toFixed(2)})) * vec2(1.25, 1.0)) + 0.10 * noise(vO.xz * 3.0 + 4.0), f = smoothstep(uFill, uFill - 0.05, d); rim = smoothstep(uFill - 0.34, uFill - 0.05, d) * f; base = mix(base, vec3(0.004, 0.045, 0.42), f); wet = mix(0.35, 1.0, f); }
      base = mix(base, twist(base, (0.55 - nv) * 2.6), cham);
      float cover = smoothstep(0.02, 0.62, vU.y), ao = mix(mix(0.16, 1.0, cover) * mix(0.62, 1.0, smoothstep(0.0, ${ROUND.toFixed(1)}, vFar)), 1.0, vId < 0.5 ? 1.0 : 1.0 - uShade * (1.0 - vAir * 0.85)); ao *= mix(0.82, 1.0, smoothstep(0.5, 0.38, abs(vU.x - 0.5)));
      float sunny = max(dot(n, uSun), 0.0); vec3 l = soft(n) * 0.95 + uSunC * sunny * 1.25 * mix(ao, 1.0, 0.3); if (under > 0.5) l = l * 0.55 + uSunC * max(0.0, dot(-n, uSun)) * 0.8 * base;
      l = mix(l, l * 0.14 + vec3(0.14, 0.05, 0.85) * (0.4 + 0.9 * max(0.0, dot(n, normalize(vec3(21.0, 7.0, -20.0) - vP)))) * 1.2, uLamp);
      vec3 c = base * l * ao * mix(1.0, 0.55, metal);
      vec3 rr = reflect(-v, n); float open_ = mix(ao, 1.0, 0.25) * smoothstep(-0.35, 0.15, rr.y + vAir), fr = 0.045 + 0.955 * pow(1.0 - nv, 5.0); vec3 room = mirror(rr, 0.05 + 0.25 * (1.0 - wet)), dull = mirror(rr, 0.34);
      room = mix(room, room * 0.10, uLamp);
      /* a big window with a cross in it, the way it shows in lacquer */
      vec3 wd = vec3(-0.52, 0.80, 0.30), wx = normalize(cross(wd, vec3(0.0, 1.0, 0.0))), wy = cross(wx, wd); vec2 wp = vec2(dot(rr, wx), dot(rr, wy)) / max(dot(rr, wd), 0.02); float pane = step(0.0, dot(rr, wd)) * smoothstep(0.40, 0.36, abs(wp.x)) * smoothstep(0.62, 0.57, abs(wp.y)) * mix(1.0, smoothstep(0.015, 0.04, abs(wp.x)) * smoothstep(0.015, 0.04, abs(wp.y - 0.1)), 0.7);
      c += vec3(1.0, 0.99, 0.97) * pane * uPane * (0.30 + 1.2 * fr) * open_ * wet * (1.0 - under) * (1.0 - uLamp);
      c += room * fr * open_ * wet * (1.0 - 0.6 * under) + rim * room * 0.10; c += base * dull * 1.35 * metal * open_; c += uSunC * (shine(n, v, uSun, 0.10) * 0.05 * wet + base * shine(n, v, uSun, 0.32) * 0.5 * (metal + shimmer * 0.7)) * ao * (1.0 - uLamp);
      /* flakes that catch the light one after the other */
      vec2 cell = vO.xz * 26.0, id = floor(cell); float h = hash(id + vId * 3.7), fl = step(0.62, h) * smoothstep(0.5, 0.2, length(fract(cell) - 0.5)); vec3 fn = normalize(n + 0.75 * (vec3(hash(id + 1.3), hash(id + 7.1), hash(id + 3.9)) - 0.5)); float near_ = smoothstep(40.0, 12.0, dist); c += 0.7 * fl * shimmer * near_ * ao * (0.5 * base + 0.5) * (mirror(reflect(-v, fn), 0.12) * 0.7 + uSunC * pow(max(0.0, dot(normalize(v + uSun), fn)), 60.0) * 3.0) * (1.0 - 0.8 * uLamp);
      /* the lamp's own rows of light in the wet gel, and the neon gels that answer it */
      vec3 tl = normalize(vec3(21.0, 6.0, -20.0) - vP), ax = normalize(cross(vec3(0.0, 1.0, 0.0), tl)), ay = cross(tl, ax); vec2 lp = vec2(dot(rr, ax), dot(rr, ay)) * 5.0; float spots = smoothstep(0.32, 0.14, length(fract(lp * 1.6) - 0.5)) * step(abs(lp.x), 2.5) * step(abs(lp.y), 1.9) * step(0.0, dot(rr, tl)); c += uLamp * (vec3(0.9, 0.45, 2.6) * spots * (0.35 + fr) * open_ * wet + base * base * 1.9 * ao * step(0.45, vR.y));
      c = fog(c, dist); gl_FragColor = show(c); }`, { ...P.u, ...look }, { side: THREE.DoubleSide })), 3);
  nails(A);
  const cushion = A.put(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), S.mat("varying vec3 vP; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }", "varying vec3 vP; void main() { gl_FragColor = show(vec3(0.020, 0.018, 0.030) * (0.4 + 0.6 * smoothstep(0.0, 3.0, vP.y))); }")), 3);

  /* The brush, and the gel on it. */
  const parts = (P: typeof A, violet: boolean) => ["hairs", "stem", "bcap"].map((n) => P.thing(n, { uniforms: violet ? glow : {}, code: { head: violet ? HEAD : "", spot: `l = soft(n) * 0.9 + uSunC * max(0.0, dot(n, uSun)) * 0.8;${violet ? VIOLET : ""}` } })), brushA = parts(A, true);
  const RINGS = 90, AROUND = 28, drip = new THREE.PlaneGeometry(1, 1, AROUND, RINGS), dp = drip.attributes.position as THREE.BufferAttribute, dn = drip.attributes.normal as THREE.BufferAttribute; dp.setUsage(THREE.DynamicDrawUsage); dn.setUsage(THREE.DynamicDrawUsage);
  const gel = A.put(new THREE.Mesh(drip, S.mat("varying vec3 vP, vN; void main() { vP = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }", `varying vec3 vP, vN; ${AIR} void main() { vec3 v = normalize(uEye - vP), n = normalize(vN), blue = vec3(0.010, 0.105, 0.70); float nv = max(dot(n, v), 0.0); vec3 rr = reflect(-v, n), c = blue * (soft(n) * 0.9 + uSunC * max(0.0, dot(n, uSun)) * 1.2) + blue * soft(-v) * pow(1.0 - nv, 2.0) * 0.7; c += mirror(rr, 0.03) * (0.045 + 0.955 * pow(1.0 - nv, 5.0)) + uSunC * shine(n, v, uSun, 0.08) * 0.05; gl_FragColor = show(c); }`, A.u, { side: THREE.DoubleSide })), 3);
  /** Gel as rings round an upright line: a coat on the hairs, a bead, a thread and a falling drop. */
  const pour = (tip: number, bead: number, fall: number, size: number, thread: number, floor: number) => {
    const top = tip + 0.95, low = Math.max(floor, fall > 0 ? fall - size * 1.05 : tip - bead * 1.7), rad = (y: number) => {
      const coat = y > tip - 0.05 ? 0.165 * Math.min(1, (top - y) * 5) * mix(0.8, 1, Math.min(1, (y - tip + 0.05) * 4)) : 0, by = tip - bead * 0.62, dy = (y - by) / (bead * (y > by ? 1.55 : 1.04)), b = bead * Math.sqrt(Math.max(0, 1 - dy * dy)), q = (y - fall) / (size * (y > fall ? 1.35 : 1.0)), d = fall > 0 ? size * Math.sqrt(Math.max(0, 1 - q * q)) : 0, t = y < tip && (fall > 0 ? y > fall : false) ? thread * (1 + 3 * Math.exp(-(tip - bead - y) * 4) + 4 * Math.exp(-(y - fall - size) * 5)) : 0;
      return Math.pow(coat ** 5 + b ** 5 + d ** 5 + Math.min(t, 0.12) ** 5, 0.2);
    };
    for (let j = 0; j <= RINGS; j++) { const s = j / RINGS, y = mix(top, low, s), r = Math.max(0.0005, rad(y)), e = 0.012, k = Math.max(-4, Math.min(4, (rad(y + e) - rad(y - e)) / (2 * e))), len = Math.hypot(1, k); for (let i = 0; i <= AROUND; i++) { const a = i / AROUND * 2 * Math.PI, n = j * (AROUND + 1) + i; dp.setXYZ(n, Math.cos(a) * r, y, Math.sin(a) * r); dn.setXYZ(n, Math.cos(a) / len, -k / len, Math.sin(a) / len); } }
    dp.needsUpdate = dn.needsUpdate = true;
  };

  /* ---------- the field */
  const B = S.place("field", { yaw: 150, gain: 0.9, sun: [0.42, 0.62, -0.46], sunC: [2.6, 2.35, 1.9], fog: [0.62, 0.74, 0.86], fogK: 0 }); B.behind("c = air(d, 1.6);", 1.0); nails(B); const brushB = parts(B, false);
  const blades = new THREE.InstancedBufferGeometry(), GN = 10500, seed = new Float32Array(GN * 4), strip: number[] = [], si: number[] = []; for (let j = 0; j <= 5; j++) strip.push(-1, j / 5, 0, 1, j / 5, 0); for (let j = 0; j < 5; j++) si.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 2, j * 2 + 1, j * 2 + 3); for (let i = 0; i < GN * 4; i++) seed[i] = rnd(i, 21);
  blades.setAttribute("position", new THREE.Float32BufferAttribute(strip, 3)); blades.setAttribute("aR", new THREE.InstancedBufferAttribute(seed, 4)); blades.setIndex(si); blades.instanceCount = GN;
  B.put(new THREE.Mesh(blades, S.mat(`attribute vec4 aR; varying vec3 vP, vN; varying float vT, vR; void main() { float t = position.y, h = mix(14.0, 40.0, aR.z * aR.z), w = mix(0.16, 0.42, aR.w) * (1.0 - t * t); vec2 at = vec2((aR.x - 0.5) * 380.0, 44.0 - 300.0 * pow(aR.y, 1.7)); float a = fract(aR.x * 57.0) * 6.283, bend_ = (0.25 + 0.5 * fract(aR.y * 91.0)) * t * t + 0.05 * sin(uTime * 1.6 + at.x * 0.05 + at.y * 0.04) * t; vec3 d = vec3(cos(a), 0.0, sin(a)), side = vec3(-d.z, 0.0, d.x), p = vec3(at.x, 0.0, at.y) + side * position.x * w + vec3(0.0, h * t, 0.0) + d * bend_ * h; vP = p; vN = normalize(cross(side, vec3(d.x * bend_ * 2.0, 1.0, d.z * bend_ * 2.0)) + side * position.x * 0.5); vT = t; vR = aR.w; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    `varying vec3 vP, vN; varying float vT, vR; ${AIR} void main() { vec3 v = uEye - vP; float far = length(v); v /= far; vec3 n = normalize(vN); if (dot(n, v) < 0.0) n = -n; vec3 a = mix(vec3(0.045, 0.115, 0.012), vec3(0.17, 0.24, 0.035), vR) * mix(0.35, 1.1, vT); float d = max(dot(n, uSun), 0.0), th = max(dot(-n, uSun), 0.0); vec3 c = a * (soft(n) * 0.9 + uSunC * (d * 0.8 + th * vec3(0.8, 1.1, 0.3))) * mix(0.25, 1.0, vT) + uSunC * shine(n, v, uSun, 0.4) * 0.06; gl_FragColor = show(c); }`, B.u, { side: THREE.DoubleSide })), 4);
  B.put(new THREE.Mesh(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2).translate(0, 0, -150), S.mat("varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }", "varying vec3 vP; void main() { float far = length(uEye - vP), a = smoothstep(330.0, 60.0, far); vec3 c = vec3(0.030, 0.052, 0.012) * (0.5 + 1.1 * fbm(vP.xz * 0.16)); gl_FragColor = vec4(show(c).rgb * a, a); }", {}, over)), 3);
  const plants = [[-46, 0, -12, 2.0, 0.4], [44, 0, -30, 2.3, 2.2], [8, 0, -74, 2.4, 4.0], [-90, 0, -64, 2.6, 1.2]].map(([x, y, z, k, a]) => move(x, y, z).multiply(turn(0, a, 0)).multiply(M().makeScale(k, k, k)));
  B.thing("dandelion_01", { copies: plants, both: true, code: { spot: "if (dot(k.rgb, vec3(1.0)) < 0.13) discard; l = soft(n) * 0.85 + uSunC * (max(0.0, dot(n, uSun)) * 0.8 + max(0.0, dot(-n, uSun)) * 0.5 * a);" } });
  const pollen = B.swarm(70, "p = vec3((r.x - 0.5) * 260.0, 14.0 + 80.0 * r.y, 40.0 - 220.0 * r.z) + 6.0 * vec3(sin(s * 0.4 + r.w * 40.0), sin(s * 0.3 + r.x * 40.0), cos(s * 0.35 + r.y * 30.0)); z = 0.10 + 0.22 * r.w; b = 1.0;", "w = smoothstep(1.0, 0.2, length(q)) * 0.55; c = vec3(1.5, 1.4, 1.0);");

  const CAM_A = [[0, -4, 23, 34, 1.6, 1.4, -1.5, 42], [0.028, -4, 23, 34, 1.6, 1.4, -1.5, 42], [0.085, 5.6, 13.4, 13.6, 0, 5.6, -0.4, 38], [0.125, 4.6, 12.0, 10.6, 0, 4.7, -0.4, 38], [0.165, 2.8, 12.2, 7.4, 0, 3.7, -0.2, 40], [0.21, 1.4, 14, 9.4, 0, 3.2, -0.4, 42], [0.27, -13, 21, 27, 1.5, 1.6, -3.0, 44], [0.335, -8, 24, 31, 1.5, 2.6, -3.0, 44], [0.41, 3, 22, 45, 0, 12, -2, 48], [0.47, 7, 22, 41, 0, 17, -2, 48], [0.545, -3, 24, 42, 0, 18, -2, 47], [0.6, -5, 30, 38, 0, 24, -6, 47]];
  const CAM_B = [[0.55, 14, 30, 62, 0, 50, 0, 50], [0.62, 6, 34, 58, 0, 48, -10, 50], [0.70, -20, 46, 44, -2, 47, 0, 46], [0.76, -15, 52, 26, -3, 48, 2, 48], [0.84, -9, 58, 22, -2, 52, 2, 50]];
  const CAM_E = [[0.80, 10, 34, 46, 0, 18, -4, 46], [0.87, 4, 24, 42, 1, 9, -3, 44], [0.93, -3, 20, 38, 1.5, 5.5, -3, 43], [1, -5, 21, 37, 1.5, 5.5, -3, 43]];

  const pos = new V3(), q0 = new Q(), q1 = new Q(), s0 = new V3(), s1 = new V3(), p0 = new V3(), p1 = new V3(), spin = new Q(), axis = new V3(), T = M(), local = M(), flapM = M(), from = F.at.map((m) => { const p = new V3(), q = new Q(), s = new V3(); m.decompose(p, q, s); return { p, q, s: s.x }; });
  /** Puts all nails and the brush where they belong: `go` says how far each is on its way from the flower to the wings of the butterfly `body`. */
  const gather = (go: (i: number) => number, body: THREE.Matrix4, flap: (lag: number) => number, orbit: number) => {
    for (let i = 0; i < COUNT; i++) {
      const t = go(i), f = from[i]; air[i] = Math.min(1, 4 * t * (1 - t) * 1.6); blend[i] = part(t, 0.25, 0.8); if (t <= 0) { F.at[i].toArray(mats, i * 16); continue; }
      flapM.makeRotationZ(W.side[i] * flap(W.out[i] * 0.032)); local.multiplyMatrices(body, flapM).multiply(W.at[i]); if (t >= 1) { local.toArray(mats, i * 16); air[i] = 0.72; continue; }
      local.decompose(p1, q1, s1); const e = t * t * (3 - 2 * t), arc = Math.sin(Math.PI * e), a = orbit * (1 - e) * e * 4 * (0.6 + 0.6 * rnd(i, 14)); pos.lerpVectors(f.p, p1, e); const r = 1 + arc * (0.35 + 0.7 * rnd(i, 15)), x = pos.x * r, z = pos.z * r; pos.set(x * Math.cos(a) - z * Math.sin(a), pos.y + arc * (4 + 12 * rnd(i, 16)), x * Math.sin(a) + z * Math.cos(a));
      q0.copy(f.q).slerp(q1, e); axis.set(rnd(i, 17) - 0.5, rnd(i, 18) - 0.5, rnd(i, 19) - 0.5).normalize(); spin.setFromAxisAngle(axis, arc * 5 * (rnd(i, 20) - 0.3)); q0.multiply(spin); s0.setScalar(mix(f.s, s1.x, e)); T.compose(pos, q0, s0).toArray(mats, i * 16); air[i] = Math.max(air[i], 0.72 * e);
    }
    inter.needsUpdate = aAir.needsUpdate = aBlend.needsUpdate = true;
  };
  const BODY = turn(-Math.PI / 2, 0, 0).setPosition(0, -0.12, 3.4), up = M(), bq0 = new Q(), bq1 = new Q(), bp0 = new V3(), bp1 = new V3(), bs = new V3(1, 1, 1);
  const beat = (time: number, speed: number, low: number, high: number) => (lag: number) => mix(low, high, 0.5 + 0.5 * Math.sin((time - lag) * speed)) - 0.10 * Math.cos((time - lag) * speed) * lag;

  return {
    scenes: [A.scene, B.scene], textures: S.all, eye: S.eye,
    draw(p, time, w, h, mx, my) {
      gl.clear(); S.cuts([[FIELD, 0.02, 0.02, 0.93, 0.97, 1], [HOME, 0.02, 0.03, 0.97, 0.97, 1]], p);
      if (p >= FIELD && p < HOME) {
        S.one.uExpo.value = 0.78; uShade.value = 1; uPane.value = 0.15; uLamp.value = 0; uFill.value = 9; uWave.value = -9; pollen.uGo.value = time;
        const u = lin(p, FIELD, HOME), at = v3(mix(40, -6, part(u, 0, 0.5)) + 3 * Math.sin(time * 0.7), 49 + 1.6 * Math.sin(time * 4.4 + 1.2) + 3 * Math.sin(u * 9) + 14 * part(u, 0.86, 1), mix(-60, 0, part(u, 0, 0.45)) + 2 * Math.sin(time * 0.5)), slow = part(u, 0.42, 0.7);
        const head = v3(mix(-0.62, -0.50, slow) + 0.10 * Math.sin(time * 0.6), mix(0.45, 0.72, slow), mix(0.10, -0.30, slow)), body = stand(at, head, v3(-0.20 + 0.1 * Math.sin(time * 0.9), mix(0.62, 0.45, slow), 0.85));
        gather(() => 1, body, beat(time, 6.4, mix(-0.22, -0.06, slow), mix(0.95, 0.58, slow)), 0); T.multiplyMatrices(body, BODY); for (const m of brushB) m.matrix.copy(T);
        S.film(CAM_B, p, w, h, { sx: mx, sy: my, sway: 5, time, aside: 0.36 * between(p, 0.665, 0.735, 0.03), drop: -0.24 * between(p, 0.665, 0.735, 0.03), wide: 1.5, near: 1, far: 3000 }); gl.render(B.scene, S.eye); return;
      }
      const end = p >= HOME; S.one.uExpo.value = mix(0.98, 0.82, uLamp.value); uPane.value = 1; uFlower.value = end ? 0 : 1 - part(p, 0.35, 0.42); uLamp.value = end ? 0 : between(p, 0.232, 0.292, 0.018) * (0.96 + 0.04 * Math.sin(time * 40)); uWave.value = end ? 40 : mix(-1, 26, lin(p, 0.292, 0.345)); if (!end && p < 0.29) uWave.value = -9;
      const drop = end ? 1 : lin(p, 0.100, 0.128), tip = 6.55 - 0.55 * part(p, 0.05, 0.09) + 2.6 * part(p, 0.128, 0.165) + (p < 0.05 ? 0.06 * Math.sin(time * 0.9) : 0), bead = mix(0.20, 0.27, part(p, 0.05, 0.10)) * mix(1, 0.62, part(p, 0.108, 0.118)), fy = mix(tip - 0.35, 4.28, drop * drop), gone = part(p, 0.126, 0.138);
      const pad = end ? 0 : 1 - part(p, 0.346, 0.392); cushion.visible = pad > 0.02; cushion.matrix.makeScale(14.2 * pad, 2.75 * pad, 14.2 * pad); uFill.value = end ? 9 : p < 0.124 ? -1 : mix(0.0, 2.2, Math.pow(lin(p, 0.124, 0.178), 0.62)); gel.visible = !end && p < 0.40; if (gel.visible) pour(tip, bead, drop > 0 && gone < 1 ? fy : 0, 0.21 * (1 - gone * 0.96), 0.028 * (1 - part(p, 0.122, 0.132)), 4.2);
      let body: THREE.Matrix4, flap: (lag: number) => number;
      if (end) {
        const u = part(p, HOME, 0.925), at = v3(mix(16, LAND[0], u), mix(38, LAND[1], u) + (1 - u) * 1.2 * Math.sin(time * 5), mix(-22, LAND[2], u)); body = stand(at, v3(mix(-0.5, -0.45, u), mix(-0.3, 0.30, u), mix(0.8, 0.85, u)).setZ(mix(0.6, -0.55, u)), v3(0.05, 1, mix(0.2, 0.75, u))); const fly = beat(time, 9, -0.2, 1.1), rest = beat(time, 1.5, 0.12, 0.62); flap = (l) => mix(fly(l), rest(l), part(u, 0.75, 1));
        uUnder.value.set(at.x + 1, at.z, mix(30, 17, u), 0.62 * u); gather(() => 1, body, flap, 0); T.multiplyMatrices(body, BODY);
      } else {
        const hang = v3(0, 18 + 0.8 * Math.sin(time * 1.3) + 22 * part(p, 0.548, 0.585), -3); body = stand(hang, v3(-0.28 + 0.1 * Math.sin(time * 0.5), 0.86, -0.42), v3(-0.05, 0.42, 0.9)); flap = beat(time, mix(2.0, 7.5, part(p, 0.535, 0.56)), mix(0.02, -0.15, part(p, 0.535, 0.56)), mix(0.42, 1.0, part(p, 0.535, 0.56)));
        const run = lin(p, 0.35, 0.478); uUnder.value.set(1, -4, 24, 0.34 * part(run, 0.3, 1)); gather((i) => i ? lin(run, (1 - far[i] / (ROUND + 1)) * 0.40 + 0.10 * rnd(i, 13), (1 - far[i] / (ROUND + 1)) * 0.40 + 0.10 * rnd(i, 13) + 0.48) : lin(run, 0.46, 0.96), body, flap, 2.4);
        up.makeTranslation(0, tip, 0); T.multiplyMatrices(body, BODY); const t = part(p, 0.375, 0.455); up.decompose(bp0, bq0, bs); T.decompose(bp1, bq1, bs); bp0.lerp(bp1, t); bq0.slerp(bq1, t); T.compose(bp0, bq0, bs.set(1, 1, 1));
      }
      for (const m of brushA) m.matrix.copy(T); if (gel.visible) { gel.matrix.copy(T).multiply(up.makeTranslation(0, -tip, 0)); if (p < 0.37) gel.matrix.identity(); }
      S.film(end ? CAM_E : CAM_A, p, w, h, { sx: mx, sy: my, sway: end ? 2.4 : p > 0.06 && p < 0.22 ? 0.7 : 2.6, time, aside: end ? 0.40 * part(p, 0.885, 0.935) : 0.36 * (1 - part(p, 0.028, 0.085)) + 0.30 * between(p, 0.15, 0.205, 0.025) + 0.30 * between(p, 0.275, 0.335, 0.03) + 0.38 * between(p, 0.485, 0.545, 0.03), drop: end ? 0.34 * part(p, 0.885, 0.935) : 0.40 * (1 - part(p, 0.028, 0.085)) - 0.24 * between(p, 0.15, 0.205, 0.025) - 0.24 * between(p, 0.275, 0.335, 0.03) - 0.20 * between(p, 0.485, 0.545, 0.03), wide: 1.5, near: p > 0.05 && p < 0.22 ? 0.2 : 1, far: 900 }); gl.render(A.scene, S.eye);
    },
  };
}
