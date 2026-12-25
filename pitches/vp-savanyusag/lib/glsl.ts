/* The shader code every part of the film shares. One unit is ten centimetres, y is up, the visitor looks towards -z. */
export const BASE = /* glsl */ `precision highp float; precision highp int;
  const float PI = 3.14159265;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fresnel(float c, float f0) { return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }
  float shine(vec3 N, vec3 V, vec3 L, float r) { vec3 h = normalize(V + L); float a = r * r, n = max(dot(N, h), 0.0), l = max(dot(N, L), 0.0), d = n * n * (a * a - 1.0) + 1.0; return min(a * a / (PI * d * d) * 0.25 * l, 40.0); }
  uniform float uFade, uTime; uniform vec3 uVeil, uEye;
  vec4 show(vec3 c) { c = max(c, vec3(0.0)); c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14); c = pow(clamp(c, 0.0, 1.0), vec3(0.4545)); return vec4(mix(c, uVeil, uFade) + (hash(gl_FragCoord.xy) - 0.5) / 200.0, 1.0); }`;

/** The field behind the table at two times of day, mixed, and the sun or moon that goes with them. */
export const SKY = /* glsl */ `
  uniform sampler2D tSkyA, tSkyB; uniform float uMix, uYaw, uGain; uniform vec3 uSun, uSunC;
  vec3 sky(vec3 d, float lod) {
    float c = cos(uYaw), s = sin(uYaw); d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z);
    vec2 u = vec2(atan(d.x, -d.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI);
    vec3 a = textureLod(tSkyA, u, lod).rgb, b = textureLod(tSkyB, u, lod).rgb; a = mix(a * a, b * b, uMix); return max(mix(vec3(dot(a, vec3(0.25, 0.65, 0.10))), a, 1.28), 0.0) * 8.0 * uGain;
  }
  /* Light from all round, for something that looks towards n. */
  vec3 dome(vec3 n) { return sky(normalize(n + vec3(0.0, 0.25, 0.0)), 7.0) * 0.8 + sky(vec3(0.0, 1.0, 0.0), 8.0) * 0.3; }`;

/** The big jar: its shape, what its brine does to light, and where things in it seem to be. */
export const JAR = /* glsl */ `
  const float LEVEL = 2.30, TALL = 2.72, NW = 1.36;
  float inner(float y) { return mix(0.815, 0.655, smoothstep(2.05, 2.42, y)) - 0.12 * (1.0 - sqrt(max(0.0, 1.0 - pow(clamp((0.21 - y) / 0.13, 0.0, 1.0), 2.0)))); }
  float outer(float y) { return inner(y) + 0.035; }
  uniform float uDone; // 0 the day it is filled, 1 when it is ready
  /* A round jar of brine is a lens: things in it look wider, the more so the further back they are. */
  uniform float uLens;
  vec3 seem(vec3 p, out float side, out float deep) {
    vec2 e = normalize(-uEye.xz), l = vec2(-e.y, e.x); float R = outer(p.y), x = dot(p.xz, l), d = clamp(dot(p.xz, e) + R, 0.0, 2.0 * R), D = length(uEye.xz) - R;
    float v = d * R / (NW * R - (NW - 1.0) * d), m = NW * R / (NW * R - (NW - 1.0) * d), f = d / NW, w = m * x * (D + f) / (D + v);
    side = w / R * uLens; deep = d; return mix(p, vec3(l.x * w + e.x * (f - R), p.y, l.y * w + e.y * (f - R)), uLens);
  }`;

/** What is in the brine, in front of a colour c that lies d further in. Needs SKY and JAR. */
export const BRINE = /* glsl */ `
  vec3 brine(vec3 c, float d, vec3 view, float y) {
    vec3 clear = exp(-d * mix(vec3(0.22, 0.10, 0.62), vec3(0.24, 0.20, 1.15), uDone)); float milk = 1.0 - exp(-d * mix(0.14, 0.80, uDone));
    float ahead = pow(max(0.0, dot(view, uSun)), 3.0), up = clamp(y / LEVEL, 0.0, 1.0);
    vec3 glow = mix(vec3(0.76, 0.88, 0.42), vec3(0.92, 0.88, 0.30), uDone) * (dome(vec3(0.0, 0.6, -0.8)) * (0.34 + 0.24 * up) + uSunC * (0.05 + 0.20 * ahead));
    return mix(c * clear, glow, milk);
  }`;
