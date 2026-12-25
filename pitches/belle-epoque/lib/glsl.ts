/* The shader code every part of the film shares. One unit is a centimetre, y is up. */
export const BASE = /* glsl */ `precision highp float; precision highp int;
  const float PI = 3.14159265;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fresnel(float c, float f0) { return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }
  float shine(vec3 N, vec3 V, vec3 L, float r) { vec3 h = normalize(V + L); float a = r * r, n = max(dot(N, h), 0.0), l = max(dot(N, L), 0.0), d = n * n * (a * a - 1.0) + 1.0; return min(a * a / (PI * d * d) * 0.25 * l, 40.0); }
  uniform float uFade, uTime; uniform vec3 uVeil, uEye;
  vec4 show(vec3 c) { c = max(c, vec3(0.0)); c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14); c = pow(clamp(c, 0.0, 1.0), vec3(0.4545)); return vec4(mix(c, uVeil, uFade) + (hash(gl_FragCoord.xy) - 0.5) / 200.0, 1.0); }`;

/** Everything that stands around: the café or the field, as a photo in all directions. */
export const AIR = /* glsl */ `
  uniform sampler2D tAir; uniform float uYaw; uniform vec3 uAir, uSun, uSunC;
  vec2 ball(vec3 d) { float c = cos(uYaw), s = sin(uYaw); d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); return vec2(atan(d.x, -d.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI); }
  vec3 air(vec3 d, float lod) { vec3 a = textureLod(tAir, ball(d), lod).rgb; return a * a * 8.0 * uAir; }
  /* Light from all round, for something that looks towards n. */
  vec3 dome(vec3 n) { return air(normalize(n + vec3(0.0, 0.25, 0.0)), 7.0) * 0.8 + air(vec3(0.0, 1.0, 0.0), 8.0) * 0.3; }`;

/** Looks up a small soft picture without showing its squares. */
export const SOFT = /* glsl */ `vec3 soft(sampler2D t, vec2 u) { vec2 s = vec2(512.0, 256.0), q = u * s - 0.5, f = fract(q), i = q - f; vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0, w3 = f * f * f / 6.0, w1 = (4.0 - 6.0 * f * f + 3.0 * f * f * f) / 6.0, w2 = 1.0 - w0 - w1 - w3, a = w0 + w1, b = w2 + w3, ca = (i - 0.5 + w1 / a) / s, cb = (i + 1.5 + w3 / b) / s; return textureLod(t, ca, 0.0).rgb * a.x * a.y + textureLod(t, vec2(cb.x, ca.y), 0.0).rgb * b.x * a.y + textureLod(t, vec2(ca.x, cb.y), 0.0).rgb * a.x * b.y + textureLod(t, cb, 0.0).rgb * b.x * b.y; }`;

/** The torn cut through the croissant: how far a point of it lies to the right of the cut. */
export const TORN = /* glsl */ `float torn(vec3 p) { float Y = -p.z, Z = p.y; return p.x - (-0.6 + 0.10 * sin(Y * 2.1 + 1.0) + 0.07 * sin(Z * 3.3 + Y) + 0.04 * sin(Y * 7.0 + Z * 5.0)); }`;

/** Turns a normal by a bump picture, without stored directions. */
export const BUMP = /* glsl */ `vec3 bump(vec3 n, vec3 p, vec2 uv, vec2 m, float k) { vec3 a = dFdx(p), b = dFdy(p); vec2 c = dFdx(uv), d = dFdy(uv); vec3 q = cross(b, n), r = cross(n, a), t = q * c.x + r * d.x, u = q * c.y + r * d.y; float s = inversesqrt(max(max(dot(t, t), dot(u, u)), 1e-12)); return normalize(n + (t * m.x - u * m.y) * s * k); }`;
