import * as THREE from "three";

export type Slice = [number, number, number, number]; // of a round picture: from, to (0 to 1), lowest and highest angle
export type Meta = { gallery: Slice; home: Slice; kashan: number; emperor: number; ushak: number; flowers: number[][]; shape: number[] };
export const L = 31, W = 18.48, KW = 400, KH = 671; // 1 = 10 cm; the carpet has 400 by 671 knots here

type U = Record<string, THREE.IUniform>;

/** Where a point of the carpet is: lying, rolled up with the pile inside, or in the air. */
const LAY = /* glsl */ `
  uniform sampler2D tShape; uniform vec3 uSize; uniform float uRoll, uWave, uTime;
  vec2 place(vec2 uv) { return mix(texture2D(tShape, (uv * 32. + .5) / 33.).xy, (uv - .5) * uSize.xy, uSize.z); }
  float rad(float left) { return sqrt(.1156 + max(left, 0.) * .0573); }
  vec3 lay(vec2 q, float up, out vec3 n) {
    float t = q.y + uSize.y * .5;
    if (t < uRoll) {
      float a = q.y * .30 + uTime * 2.1, b = q.x * .34 + q.y * .13 + uTime * 1.5, c = q.x / 9.;
      float y = uWave * (sin(a) * .75 + sin(b) * .32 + c * c * .55);
      n = normalize(vec3(-uWave * (cos(b) * .109 + c * .122), 1., -uWave * (cos(a) * .225 + cos(b) * .0416)));
      return vec3(q.x, y, q.y) + n * up;
    }
    float all = uSize.y + 1.1, R = rad(all - uRoll), r = rad(all - t), a = 34.9 * (R - r);
    n = vec3(0., cos(a), -sin(a));
    return vec3(q.x, R - r * cos(a), uRoll - uSize.y * .5 + r * sin(a)) + n * up;
  }`;

/** Daylight from the room, sun through its windows with the bars in it, and the soft shine of wool. */
const LIGHT = /* glsl */ `
  uniform vec3 uSun, uSunC, uSky, uGround; uniform vec4 uWin, uBars; uniform sampler2D tShade; uniform float uGrown;
  float pane(float x, float half_, float s) { return smoothstep(-s, s, x + half_) * smoothstep(-s, s, half_ - x); }
  float sunny(vec3 w) {
    if (uWin.x < .5) return 1.;
    bool side = uWin.x < 1.5; float t = side ? (uWin.y - w.x) / uSun.x : (uWin.y - w.z) / uSun.z; if (t < 0.) return 0.;
    vec3 h = w + uSun * t; float s = .02 * t, a = side ? h.z : h.x, got = 0.;
    for (int i = 0; i < 2; i++) {
      float x = a - (i == 0 ? uWin.z : uWin.w), bars = 1. - .9 * pane(x, .34, s) - .9 * pane(abs(h.y - (uBars.y + uBars.z) * .5) - 3.6, .24, s);
      got += pane(x, uBars.x, s) * pane(h.y - (uBars.y + uBars.z) * .5, (uBars.z - uBars.y) * .5, s) * max(bars, 0.);
    }
    return got;
  }
  vec3 lit(vec3 c, vec3 n, vec3 w, float shade) {
    float d = dot(n, uSun);
    return c * (mix(uGround, uSky, n.y * .5 + .5) * shade + uSunC * max((d + .25) / 1.25, 0.) * sunny(w) * mix(1., shade, .5));
  }`;

const hash = /* glsl */ `float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }`;
const WATER = /* glsl */ `
  float box(vec2 p, vec4 b) { vec2 d = min(p - b.xz, b.yw - p); return min(d.x * 18.5, d.y * 31.); }
  float stream(vec2 uv) {
    float a = max(box(uv, vec4(.424, .600, .042, .338)), box(uv, vec4(.424, .586, .617, .943)));
    a = max(a, box(uv, vec4(.402, .604, .392, .572))); a = max(a, box(uv, vec4(.096, .345, .452, .502))); return max(a, box(uv, vec4(.658, .906, .462, .512)));
  }`;

export function common(meta: Meta): U {
  const half = new Uint16Array(33 * 33 * 4);
  for (let i = 0; i < 33 * 33; i++) { half[i * 4] = THREE.DataUtils.toHalfFloat(meta.shape[i * 2]); half[i * 4 + 1] = THREE.DataUtils.toHalfFloat(meta.shape[i * 2 + 1]); }
  const shape = new THREE.DataTexture(half, 33, 33, THREE.RGBAFormat, THREE.HalfFloatType); shape.minFilter = shape.magFilter = THREE.LinearFilter; shape.needsUpdate = true;
  const v = (x: number, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) });
  return {
    tShape: { value: shape }, tRug: { value: null }, tGround: { value: null }, tShade: { value: null }, tRoom: { value: null }, uSize: v(W, L, 0), uRoll: { value: 99 }, uWave: { value: 0 }, uTime: { value: 0 }, uGrown: { value: 0 }, uFront: { value: 99 },
    uFold: { value: 0 }, uWet: { value: 0 }, uTuft: { value: 0 }, uFocus: { value: new THREE.Vector2(0.5, 0.8) }, uSun: v(0, 1, 0), uSunC: v(1, 1, 1), uSky: v(1, 1, 1), uGround: v(1, 1, 1), uWin: { value: new THREE.Vector4() }, uBars: { value: new THREE.Vector4() },
  };
}

/** The carpet itself. */
export function carpet(u: U) {
  const X = 28, Y = 520, uv: number[] = [], up: number[] = [], idx: number[] = [];
  for (let j = 0; j <= Y; j++) for (let i = -1; i <= X + 1; i++) { uv.push(Math.min(1, Math.max(0, i / X)), j / Y); up.push(i < 0 || i > X ? -0.02 : 0.07); }
  const n = X + 3;
  for (let j = 0; j < Y; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; idx.push(a, a + n, a + n + 1, a, a + n + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(up.length * 3), 3)); g.setAttribute("aUv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("aUp", new THREE.Float32BufferAttribute(up, 1)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide,
    vertexShader: `attribute vec2 aUv; attribute float aUp; varying vec2 vUv; varying vec3 vN, vW; ${LAY}
      void main() { vUv = aUv; vec3 n; vec3 p = lay(place(aUv), aUp, n); vN = mat3(modelMatrix) * n; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vN, vW; uniform sampler2D tRug, tRoom, tGround; uniform float uWet, uTime, uTuft, uFront, uFold; uniform vec2 uFocus; uniform vec3 uSize; ${LIGHT} ${hash} ${WATER}
      float wave(vec2 p) { return sin(p.x * 3.1 + sin(p.y * 1.7 + uTime) * 1.3) * .5 + sin(p.y * 4.3 - uTime * 3.4 + sin(p.x * 2.3 - uTime * .7) * 1.5) * .5 + sin((p.x + p.y) * 7.1 - uTime * 4.1) * .22 + sin((p.x * 1.3 - p.y) * 9.7 + uTime * 3.7) * .14; }
      float caustic(vec2 p) {
        p = mod(p * 6.2832, 6.2832) - 250.; vec2 i = p; float c = 1.;
        for (int k = 0; k < 4; k++) { float t = uTime * .55 * (1. - 3.5 / float(k + 1)); i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x)); c += 1. / length(vec2(p.x / (sin(i.x + t) / .005), p.y / (cos(i.y + t) / .005))); }
        return clamp(pow(abs(1.17 - pow(c / 4., 1.4)), 8.), 0., 1.);
      }
      void main() {
        vec3 n = normalize(vN), eye = normalize(cameraPosition - vW); vec2 uv = vUv, k = uv * vec2(${KW}., ${KH}.);
        if (!gl_FrontFacing) {
          vec3 c = texture2D(tRug, uv).rgb; float g = length(fwidth(k)); c = mix(vec3(dot(c, vec3(.33))), c, .72) * .8 * mix(1., .72 + .5 * abs(sin(k.x * 3.1416)) * abs(sin(k.y * 3.1416)), clamp(1.2 - g, 0., 1.));
          gl_FragColor = vec4(lit(c, -n, vW, .9), 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          return;
        }
        float wet = uWet > 0. ? smoothstep(0., .1, stream(uv)) * uWet : 0.; vec2 q = vW.xz, rip = vec2(0.);
        if (wet > 0.) { float e = .04, h = wave(q); rip = vec2(wave(q + vec2(e, 0.)) - h, wave(q + vec2(0., e)) - h) / e * .035 * wet; }
        vec3 c = texture2D(tRug, uv + rip * vec2(.012, .008)).rgb; if (uGrown > 0.) { vec4 g = texture2D(tGround, uv); c = mix(c, g.rgb, g.a * smoothstep(.0, 1.4, (uv.y - .5) * 31. - uFront) * (1. - smoothstep(.55, .95, uFold))); }
        float g = length(fwidth(k)), near = clamp(1.1 - g * .9, 0., 1.); vec2 f = fract(k) - .5;
        c *= 1. + near * (hash(floor(k)) - .5) * .28; c *= mix(1., 1.12 - .9 * dot(f, f) * 1.6, near); // each knot
        float nap = dot(normalize(eye.xz + 1e-4), vec2(0., 1.)); c *= 1. + .10 * nap; // darker or lighter with the pile
        vec2 away = (uv - uFocus) * vec2(${W}, ${L}.); float deep = uTuft * (1. - smoothstep(2.25, 3., max(abs(away.x), abs(away.y)))) * (1. - wet); c *= 1. - .62 * deep;
        float shade = 1. - .62 * texture2D(tShade, uv).r * uGrown;
        vec3 o = lit(c, n, vW, shade); float rim = pow(1. - max(dot(n, eye), 0.), 3.); o += c * rim * .5 * uSky;
        if (wet > 0.) {
          vec3 wn = normalize(vec3(-rip.x, 1., -rip.y) + vec3(n.x, 0., n.z)), r = reflect(-eye, wn); float fr = .04 + .96 * pow(1. - max(dot(wn, eye), 0.), 5.);
          vec2 ruv = vec2(atan(r.x, -r.z) / 6.2832 + .36, (asin(clamp(r.y, -1., 1.)) * 57.296 + 88.) / 140.); vec3 room = texture2D(tRoom, ruv, 3.5).rgb;
          float line = caustic(q * .42); // sunlight dancing on the bottom
          vec3 pool = mix(o * vec3(.42, .82, .90), vec3(.01, .10, .12), .22) + line * vec3(.62, .92, .86) * (.35 + .65 * sunny(vW)) + room * fr * 1.1 + uSunC * pow(max(dot(r, uSun), 0.), 180.) * 2.4 * sunny(vW);
          float shore = 1. - smoothstep(.0, .16, abs(stream(uv) - .07)); o = mix(o, pool, wet); o = mix(o, o * .55 + vec3(.05), shore * uWet * .8);
        }
        gl_FragColor = vec4(o, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

/** Cotton threads at both ends: the ends of the warp the carpet is tied on. */
export function fringe(u: U) {
  const N = 230, g = new THREE.InstancedBufferGeometry(), b = new THREE.CylinderGeometry(0.018, 0.012, 1, 4, 4, true); b.translate(0, 0.5, 0);
  g.index = b.index; g.setAttribute("position", b.getAttribute("position")); g.setAttribute("normal", b.getAttribute("normal"));
  const a = new Float32Array(N * 2 * 3); for (let i = 0; i < N * 2; i++) { a[i * 3] = ((i % N) + 0.5 + (Math.random() - 0.5) * 0.6) / N; a[i * 3 + 1] = i < N ? 0 : 1; a[i * 3 + 2] = Math.random(); }
  g.setAttribute("aAt", new THREE.InstancedBufferAttribute(a, 3)); g.instanceCount = N * 2;
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `attribute vec3 aAt; varying vec3 vN, vW; varying float vR; ${LAY}
      void main() { vec2 q = place(aAt.xy); float s = aAt.y * 2. - 1., y = position.y * (.62 + aAt.z * .4); vec3 n; q += vec2(position.x + sin(y * 5. + aAt.z * 40.) * .05 * y + (aAt.z - .5) * y * .5, s * (y - .06)); vec3 p = lay(q, .03 + position.z, n);
        vN = normalize(vec3(normal.x, .6, normal.z)); vR = aAt.z; vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vN, vW; varying float vR; ${LIGHT} void main() { gl_FragColor = vec4(lit(vec3(.62, .53, .38) * (.7 + .5 * vR), normalize(vN), vW, .85), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

/** Real pile near the camera: one small tuft of wool for each knot, in the colour of its place. */
export function pile(u: U) {
  const N = 132, g = new THREE.InstancedBufferGeometry(), S = 5, pos: number[] = [], nor: number[] = [], idx: number[] = [];
  [[0, 0.5], [0.6, 0.64], [0.9, 0.52]].forEach(([y, r]) => { for (let i = 0; i < S; i++) { const a = (i / S) * 6.2832; pos.push(Math.cos(a) * r, y, Math.sin(a) * r); nor.push(Math.cos(a), y * y * 1.2, Math.sin(a)); } });
  pos.push(0, 1.02, 0); nor.push(0, 1, 0);
  for (let j = 0; j < 2; j++) for (let i = 0; i < S; i++) { const a = j * S + i, b = j * S + ((i + 1) % S); idx.push(a, a + S, b + S, a, b + S, b); }
  for (let i = 0; i < S; i++) idx.push(2 * S + i, 3 * S, 2 * S + ((i + 1) % S));
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const a = new Float32Array(N * N * 2); for (let i = 0; i < N * N; i++) { a[i * 2] = (i % N) - N / 2; a[i * 2 + 1] = N / 2 - 1 - Math.floor(i / N); } // nearest row first, so what is hidden behind it costs nothing
  g.setAttribute("aAt", new THREE.InstancedBufferAttribute(a, 2)); g.instanceCount = N * N;
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `attribute vec2 aAt; varying vec3 vN, vW, vC, vL; uniform sampler2D tRug, tGround; uniform vec2 uFocus; uniform float uTuft, uWet, uFront, uFold, uGrown; ${LAY} ${hash} ${WATER}
      void main() {
        vec2 k = floor(uFocus * vec2(${KW}., ${KH}.)) + aAt + .5, uv = k / vec2(${KW}., ${KH}.); float h = hash(k), h2 = hash(k + 71.), far = max(abs(aAt.x), abs(aAt.y)) / ${N / 2}.;
        float tall = .16 * (.86 + .28 * h) * uTuft * (1. - smoothstep(.72, 1., far)); if (uv.x < .004 || uv.x > .996 || uv.y < .003 || uv.y > .997) tall = 0.; tall *= 1. - uWet * smoothstep(0., .1, stream(uv));
        vec3 n, p = position; float y = p.y; vec2 lean = vec2((h2 - .5) * .035, .05 + .03 * h) * y * y;
        vec2 q = place(uv) + (p.xz * .047 + lean) * step(.0001, tall); p = lay(q, .055 + y * tall, n); vec4 c = texture2D(tGround, uv); vC = mix(texture2D(tRug, uv).rgb, c.rgb, c.a * step(.001, uGrown) * smoothstep(.0, 1.4, (uv.y - .5) * 31. - uFront) * (1. - smoothstep(.55, .95, uFold))) * (.86 + .3 * h2); vL = position; vN = normalize(vec3(normal.x, normal.y + .35, normal.z + .15));
        vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = tall > .0005 ? projectionMatrix * viewMatrix * w : vec4(2., 2., 2., 1.);
      }`,
    fragmentShader: `varying vec3 vN, vW, vC, vL; ${LIGHT}
      void main() {
        vec3 n = normalize(vN), eye = normalize(cameraPosition - vW); float h = vL.y, out_ = length(vL.xz), close_ = smoothstep(.5, .1, fwidth(out_) * 3.);
        float hair = (sin(vL.x * 23. + vL.z * 9. + vC.r * 40.) * sin(vL.z * 27. - vL.x * 7. + vC.g * 50.) * smoothstep(.75, .95, h) + sin(atan(vL.x, vL.z) * 9. + h * 4.) * smoothstep(.95, .7, h) * .8) * close_; // threads, and their cut ends
        float d = mix(.2, 1.14, smoothstep(0., .92, h)) * (1. - .42 * smoothstep(.22, .62, out_) * step(.8, h)) * (1. + .26 * hair); vec3 o = lit(vC, n, vW, d); o += vC * pow(1. - abs(dot(n, eye)), 2.) * .6 * uSky * h; gl_FragColor = vec4(o * mix(.55, 1., h), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

/** The flowers: each one is hinged at its roots and stands up out of the carpet like a page of a pop-up book. Twelve sheets of wool make it thick. */
export function garden(u: U, flowers: number[][], map: THREE.Texture) {
  const N = 12, g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1, 1, 10), n = flowers.length * N, box = new Float32Array(n * 4), at = new Float32Array(n * 4), sheet = new Float32Array(n * 2);
  g.index = p.index; g.setAttribute("uv", p.getAttribute("uv"));  g.setAttribute("position", p.getAttribute("position"));
  // nearest first and front sheet first, so what is hidden behind them costs nothing
  [...flowers].sort((a, b) => b[5] - a[5]).forEach((f, i) => { for (let k = 0; k < N; k++) { box.set(f.slice(0, 4), (i * N + k) * 4); at.set(f.slice(4), (i * N + k) * 4); sheet.set([1 - (k / (N - 1)) * 2, i], (i * N + k) * 2); } });
  g.setAttribute("aBox", new THREE.InstancedBufferAttribute(box, 4)); g.setAttribute("aFoot", new THREE.InstancedBufferAttribute(at, 4)); g.setAttribute("aSheet", new THREE.InstancedBufferAttribute(sheet, 2)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({
    uniforms: { ...u, tFlowers: { value: map } }, side: THREE.DoubleSide, alphaToCoverage: true,
    vertexShader: `attribute vec4 aBox, aFoot; attribute vec2 aSheet; varying vec3 vN, vX, vU, vW; varying vec2 vUv, vK; varying float vS, vD, vG; uniform float uFront, uFold; ${LAY}
      void main() {
        vec2 foot = place(aFoot.xy); float up = uv.y, tall = aFoot.w * ${L}. * 1.3, wide = aFoot.z * ${W} * 1.12;
        float g = clamp((foot.y - uFront) / 5.5 - fract(aSheet.y * .37) * .2, 0., 1.) * (1. - clamp(uFold * 1.5 - fract(aSheet.y * .61) * .5, 0., 1.)); g = g * g * (3. - 2. * g);
        float a = 1.5708 * (g + .11 * sin(g * 3.1416) * g) + .5 * (up - .4) * sin(g * 3.1416), turn = clamp(atan(cameraPosition.x - foot.x, max(cameraPosition.z - (foot.y - 14.), .5)), -.8, .8) * .5 * g; // it faces the visitor a little
        vec3 X = vec3(cos(turn), 0., -sin(turn)), F = vec3(sin(turn), 0., cos(turn)), U_ = vec3(0., sin(a), 0.) - F * cos(a), N_ = vec3(0., cos(a), 0.) + F * sin(a);
        float s = up * tall, wind = g * up * up * tall * .035; vec3 p = vec3(foot.x, .085, foot.y) + X * (uv.x - .5) * wide + U_ * s + N_ * aSheet.x * mix(.012, .15, g) + X * sin(uTime * 1.1 + aSheet.y * 2.1) * wind + F * cos(uTime * .8 + aSheet.y * 1.3) * wind;
        vN = N_; vX = X; vU = U_; vS = aSheet.x; vG = g; vD = mix(1., .5 + .5 * smoothstep(0., 1.4, s), g); vUv = mix(aBox.xw, aBox.zy, uv); vK = uv * aFoot.zw * vec2(${KW}., ${KH}.);
        vec4 w = modelMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = g < .003 ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: `varying vec3 vN, vX, vU, vW; varying vec2 vUv, vK; varying float vS, vD, vG; uniform sampler2D tFlowers; ${LIGHT} ${hash}
      void main() {
        vec4 t = texture2D(tFlowers, vUv); vec2 px = 1. / vec2(textureSize(tFlowers, 0)); float need = vS * vS * .19 + .5, hair = (hash(floor(vK * 5.)) - .5) * .05, w = max(fwidth(t.a), .004), cover = smoothstep(need - w, need + w, t.a + hair * step(w, .05)); if (cover < .04) discard;
        vec2 slope = vec2(texture2D(tFlowers, vUv + vec2(px.x * 3., 0.)).a - texture2D(tFlowers, vUv - vec2(px.x * 3., 0.)).a, texture2D(tFlowers, vUv - vec2(0., px.y * 3.)).a - texture2D(tFlowers, vUv + vec2(0., px.y * 3.)).a);
        vec3 eye = normalize(cameraPosition - vW), n = normalize(vN * (dot(vN, eye) < 0. ? -1. : 1.) - (vX * slope.x + vU * slope.y) * 5. * smoothstep(.98, .6, t.a) + vec3(0., .5 * vG, 0.)); // round at the edges
        vec2 k = vK + vec2(.5 * mod(floor(vK.y), 2.), 0.), f = fract(k) - .5; float near = clamp(1.2 - length(fwidth(vK)) * 1.1, 0., 1.); vec3 c = t.rgb * (1. + near * (hash(floor(k)) - .5) * .34) * mix(1., 1.07 - dot(f, f) * .7, near); // each knot
        c = max(mix(vec3(dot(c, vec3(.3, .5, .2))), c, 1. + .3 * vG), 0.); vec3 o = lit(c * mix(1.05, 1.75, vG), n, vW, vD * mix(1., .72 + .28 * (n.y * .5 + .5), vG)); o += c * pow(1. - abs(dot(n, eye)), 2.) * .8 * uSky; gl_FragColor = vec4(o * mix(.62, 1., smoothstep(.5, .72, t.a)), cover);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

/** A photographed room, thrown back on its own floor and walls from where the photo was taken, so it moves the right way. */
export function room(u: U, map: THREE.Texture, [u0, u1, e0, e1]: Slice, walls: { left: number; right: number; far: number; near: number; at: number }) {
  const NX = 120, H = 15, el: number[] = [], pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let e = e1; e > 0; e -= 4) el.push(e);
  for (let e = 0; e > -50; e -= 0.8) el.push(e);
  for (let e = -50; e > -89; e -= 3) el.push(e);
  el.push(-89.9);
  for (const e of el) for (let i = 0; i <= NX; i++) {
    const at = u0 + ((u1 - u0) * i) / NX, a = (at - walls.at) * 2 * Math.PI, t = (e * Math.PI) / 180, x = Math.sin(a), z = -Math.cos(a);
    const flat = Math.min(x < 0 ? walls.left / -x : 1e9, x > 0 ? walls.right / x : 1e9, z < 0 ? walls.far / -z : walls.near / z), k = Math.min(flat / Math.cos(t), t < 0 ? H / Math.sin(-t) : 1e9, t > 0 ? 24 / Math.sin(t) : 1e9);
    pos.push(x * Math.cos(t) * k, H + Math.sin(t) * k, z * Math.cos(t) * k); uv.push(i / NX, (e - e0) / (e1 - e0));
  }
  for (let y = 0; y < el.length - 1; y++) for (let x = 0; x < NX; x++) { const a = y * (NX + 1) + x, b = a + NX + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { ...u, tMap: { value: map }, uSoft: { value: 0 }, uTone: { value: 1 }, uUnder: { value: new THREE.Vector4() }, uLift: { value: 0 }, uYaw: { value: 0 } },
    vertexShader: "varying vec2 vUv; varying vec3 vW; void main() { vUv = uv; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 vUv; varying vec3 vW; uniform sampler2D tMap; uniform float uSoft, uTone, uLift, uYaw; uniform vec4 uUnder; ${LIGHT}
      void main() {
        vec3 c = texture2D(tMap, vUv, uSoft).rgb * uTone;
        if (vW.y < .05) {
          c *= 1. + sunny(vW) * uSunC * .55 * step(.5, uWin.x);
          vec2 p = vW.xz - uUnder.xy; float s = sin(uYaw), k = cos(uYaw); p = vec2(k * p.x - s * p.y, s * p.x + k * p.y); vec2 d = abs(p) - uUnder.zw * .5; float out_ = length(max(d, 0.)) + min(max(d.x, d.y), 0.), soft = .55 + uLift * .7;
          c *= 1. - .62 / (1. + uLift * .12) * (1. - smoothstep(-soft, soft, out_ - .12)); // the shadow under the carpet
        }
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}

/** London at dusk: a photo from the top of the Shard with its depth, set level again, so roofs and bridge slide past each other in flight. */
export function city(map: THREE.Texture, depth: THREE.Texture) {
  for (const t of [map, depth]) t.wrapS = THREE.MirroredRepeatWrapping; // very wide screens see a little past the edge
  const g = new THREE.PlaneGeometry(1, 1, 270, 192), m = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: { tMap: { value: map }, tDepth: { value: depth }, uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; uniform sampler2D tDepth;
      void main() {
        vUv = vec2(uv.x * 1.3 - .15, uv.y);
        float x = (vUv.x - .5) * 1.1038, y = uv.y * .9702 - .368, w = y * .3397 + .9405; // the photo looks down by 20 degrees
        vec3 way = vec3(x / w * 2., (y * .9405 - .3397) / w * 2., -1.); // and is shown twice as large
        way.xz = mat2(.9945, -.1045, .1045, .9945) * way.xz;
        gl_Position = projectionMatrix * viewMatrix * vec4(way / max(.00042, texture2D(tDepth, vUv).r * .00391) + vec3(0., 12., 62.), 1.);
      }`,
    fragmentShader: `varying vec2 vUv; uniform sampler2D tMap; uniform float uTime;
      void main() {
        vec3 c = texture2D(tMap, vUv).rgb;
        vec2 q = floor(vUv * vec2(420., 370.)); float h = fract(sin(dot(q, vec2(12.99, 78.23))) * 43758.5); // far lights twinkle
        c *= 1. + .5 * sin(uTime * (1.5 + 4. * h) + h * 60.) * smoothstep(.16, .5, c.r) * smoothstep(.5, .66, vUv.y) * step(vUv.y, .75);
        gl_FragColor = vec4(c * 1.12, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o;
}
