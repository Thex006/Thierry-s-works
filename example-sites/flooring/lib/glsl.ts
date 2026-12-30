/* The shader code every demo shares. y is up. */
export const BASE = /* glsl */ `precision highp float; precision highp int;
  const float PI = 3.14159265;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  /* Smooth random numbers come from a small picture of them, which costs one look instead of four long sums. */
  uniform sampler2D tNoise;
  float noise(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return textureLod(tNoise, (i + f + 0.5) / 256.0, 0.0).r; }
  float fbm(vec2 p) { return noise(p) * 0.5 + noise(p * 2.03 + 17.0) * 0.27 + noise(p * 4.1 + 5.0) * 0.15 + noise(p * 8.3 + 31.0) * 0.08; }
  float fresnel(float c, float f0) { return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }
  float shine(vec3 N, vec3 V, vec3 L, float r) { vec3 h = normalize(V + L); float a = r * r, n = max(dot(N, h), 0.0), l = max(dot(N, L), 0.0), d = n * n * (a * a - 1.0) + 1.0; return min(a * a / (PI * d * d) * 0.25 * l, 40.0); }
  uniform float uFade, uTime, uExpo; uniform vec3 uVeil, uEye;
  vec4 show(vec3 c) { c = max(c * uExpo, vec3(0.0)); c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14); c = pow(clamp(c, 0.0, 1.0), vec3(0.4545)); return vec4(mix(c, uVeil, uFade) + (hash(gl_FragCoord.xy) - 0.5) / 200.0, 1.0); }`;

/** Everything that stands around, as a photo in all directions: tAir sharp, tSoft blurred. */
export const AIR = /* glsl */ `
  uniform sampler2D tAir, tSoft; uniform float uYaw; uniform vec3 uAir, uSun, uSunC, uFog; uniform float uFogK;
  vec2 ball(vec3 d) { float c = cos(uYaw), s = sin(uYaw); d = vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); return vec2(atan(d.x, -d.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI); }
  vec3 air(vec3 d, float lod) { vec3 a = textureLod(tAir, ball(d), lod).rgb; return a * a * 8.0 * uAir; }
  vec3 smooth_(vec2 u) { vec2 s = vec2(512.0, 256.0), q = u * s - 0.5, f = fract(q), i = q - f, w = f * f * (3.0 - 2.0 * f); return textureLod(tSoft, (i + w + 0.5) / s, 0.0).rgb; }
  vec3 soft(vec3 d) { vec3 a = smooth_(ball(d)); return a * a * 8.0 * uAir; }
  /* What a surface of this roughness mirrors. Where it curves a lot, a softer copy is read, so that edges do not sparkle. */
  vec3 mirror(vec3 d, float r) { vec3 a = dFdx(d), b = dFdy(d); float w = sqrt(max(dot(a, a), dot(b, b))) * float(textureSize(tAir, 0).x) * 0.16, l = max(1.0 + r * 9.0, log2(max(w, 1.0))); return r > 0.45 ? mix(air(d, max(l, 5.0)), soft(d), smoothstep(0.45, 0.8, r)) : air(d, min(l, 7.0)); }
  vec3 fog(vec3 c, float d) { return mix(uFog, c, exp(-d * uFogK)); }`;

/** Turns a normal by a bump picture, without stored directions. */
export const BUMP = /* glsl */ `vec3 bump(vec3 n, vec3 p, vec2 uv, vec2 m, float k) { vec3 a = dFdx(p), b = dFdy(p); vec2 c = dFdx(uv), d = dFdy(uv); vec3 q = cross(b, n), r = cross(n, a), t = q * c.x + r * d.x, u = q * c.y + r * d.y; float s = inversesqrt(max(max(dot(t, t), dot(u, u)), 1e-12)); return normalize(n + (t * m.x - u * m.y) * s * k); }
  /* The same from a height worked out in the shader. */
  vec3 bulge(vec3 n, vec3 p, float h, float k) { vec3 a = dFdx(p), b = dFdy(p), q = cross(b, n), r = cross(n, a); float d = dot(a, q); vec3 g = sign(d) * (dFdx(h) * q + dFdy(h) * r); return normalize(abs(d) * n - k * g); }`;
