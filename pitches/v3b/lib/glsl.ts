/* The shader code every part of the film shares. One unit is ten centimetres, y is up. */
export const BASE = /* glsl */ `precision highp float; precision highp int;
  const float PI = 3.14159265;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fresnel(float c, float f0) { return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }
  float shine(vec3 N, vec3 V, vec3 L, float r) { vec3 h = normalize(V + L); float a = r * r, n = max(dot(N, h), 0.0), l = max(dot(N, L), 0.0), d = n * n * (a * a - 1.0) + 1.0; return min(a * a / (PI * d * d) * 0.25 * l, 40.0); }
  uniform float uFade, uTime, uFlow; uniform vec3 uVeil, uEye;
  vec4 show(vec3 c) { c = max(c, vec3(0.0)); c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14); c = pow(clamp(c, 0.0, 1.0), vec3(0.4545)); return vec4(mix(c, uVeil, uFade) + (hash(gl_FragCoord.xy) - 0.5) / 200.0, 1.0); }`;

/** Everything that stands around: the workshop, the lake or the workshop at night, as a photo in all directions. */
export const AIR = /* glsl */ `
  uniform sampler2D tAir; uniform float uYaw; uniform vec3 uAir, uSun, uSunC;
  vec2 ball(vec3 d) { float c = cos(uYaw), s = sin(uYaw); d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); return vec2(atan(d.x, -d.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI); }
  vec3 air(vec3 d, float lod) { vec3 a = textureLod(tAir, ball(d), lod).rgb; return a * a * 8.0 * uAir; }
  /* Light from all round, for something that looks towards n. */
  vec3 dome(vec3 n) { return air(normalize(n + vec3(0.0, 0.25, 0.0)), 7.0) * 0.8 + air(vec3(0.0, 1.0, 0.0), 8.0) * 0.3; }`;

/** The river in the table top: its middle, its width and its ragged bank. The meshes use the same sums. */
export const RIVER = /* glsl */ `
  float mid(float x) { return 0.95 * sin(x * 0.36 + 0.6) + 0.34 * sin(x * 0.83 + 2.0); }
  float wide(float x, float s) { return 1.25 + 0.32 * sin(x * 0.53 + 1.0) + 0.15 * sin(x * 1.7) + 0.060 * sin(x * 3.1 + s * 2.0) + 0.040 * sin(x * 5.3 + 1.3 + s) + 0.025 * sin(x * 9.7 + s * 4.0) + 0.014 * sin(x * 17.3 + s); }
  float bank(vec2 p) { float d = p.y - mid(p.x), s = d < 0.0 ? -1.0 : 1.0; return wide(p.x, s) - abs(d); } // over 0 in the river, under 0 on the wood`;
export const mid = (x: number) => 0.95 * Math.sin(x * 0.36 + 0.6) + 0.34 * Math.sin(x * 0.83 + 2);
export const wide = (x: number, s: number) => 1.25 + 0.32 * Math.sin(x * 0.53 + 1) + 0.15 * Math.sin(x * 1.7) + 0.06 * Math.sin(x * 3.1 + s * 2) + 0.04 * Math.sin(x * 5.3 + 1.3 + s) + 0.025 * Math.sin(x * 9.7 + s * 4) + 0.014 * Math.sin(x * 17.3 + s);

/** The block: 60 wide, 40 deep, 24 high, its top is y = 0. How far a look goes through it, and what that does to colours. */
export const BLOCK = { x: 30, y: 24, z: 20 };
export const DEEP = /* glsl */ `
  const vec3 LO = vec3(-${BLOCK.x.toFixed(1)}, -${BLOCK.y.toFixed(1)}, -${BLOCK.z.toFixed(1)}), HI = vec3(${BLOCK.x.toFixed(1)}, 0.0, ${BLOCK.z.toFixed(1)}); uniform vec3 uGlow; uniform float uOpen, uThick, uBeam; uniform sampler2D tWave;
  /* from the eye to p: how much of the way lies in the water, x, and how far away it starts, y */
  vec2 inside(vec3 p) { vec3 d = p - uEye; float l = length(d); d /= l; if (uOpen > 0.5) { float t = d.y * uEye.y < 0.0 ? -uEye.y / d.y : (uEye.y < 0.0 ? 0.0 : l); return vec2(uEye.y < 0.0 ? (d.y > 0.0 ? min(l, t) : l) : max(0.0, l - t), uEye.y < 0.0 ? 0.0 : t); }
    vec3 a = (LO - uEye) / d, b = (HI - uEye) / d, n = min(a, b), f = max(a, b); float t0 = max(max(n.x, n.y), max(n.z, 0.0)), t1 = min(min(f.x, f.y), min(f.z, l)); return vec2(max(0.0, t1 - t0), t0); }
  vec3 murk(float y, vec3 d) { float k = clamp(-y / 24.0, 0.0, 1.0); vec3 c = mix(vec3(0.012, 0.225, 0.270), vec3(0.0015, 0.026, 0.080), pow(k, 0.62)); return c * uGlow * (1.0 + 0.7 * max(0.0, d.y)); }
  vec3 deep(vec3 c, vec3 p) { vec2 w = inside(p); vec3 d = normalize(p - uEye); float y0 = min(0.0, uEye.y + d.y * w.y), y = min(0.0, y0 + d.y * w.x * 0.5); vec3 o = c * exp(-w.x * vec3(0.062, 0.014, 0.010)) + murk(y, d) * (1.0 - exp(-w.x * uThick)); if (uOpen > 0.5) o = mix(o, murk(y, d), smoothstep(20.0, 34.0, w.x));
    if (uBeam > 0.0) { float s = 0.0, j = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))); for (int i = 0; i < 5; i++) { vec3 q = uEye + d * (w.y + min(w.x, 38.0) * (float(i) + j) * 0.2); q.xz += vec2(0.30, -0.22) * q.y; s += smoothstep(0.54, 0.80, textureLod(tWave, q.xz * 0.021 + uFlow * 0.004, 3.2).b) * exp(q.y * 0.075) * step(q.y, 0.0); } o += uGlow * vec3(0.14, 0.62, 0.60) * s * uBeam * 0.055 * min(w.x, 28.0) * 0.2; }
    return o; }
  /* the net of light that waves throw on what lies under them */
uniform sampler2D tNet;
  float net(vec2 q, float lod) { float a = textureLod(tNet, q * 0.052 + uFlow * vec2(0.012, 0.008), lod).r, b = textureLod(tNet, q.yx * 0.043 - uFlow * vec2(0.009, 0.013) + 0.37, lod).r, c = min(a, b); return c * c * 5.0; }`;
