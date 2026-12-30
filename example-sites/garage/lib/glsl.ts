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
  /* Turns light into picture the way film does (AgX): bright colours pale gently instead of going neon. */
  vec3 film_(vec3 c) {
    c = mat3(0.6274, 0.0691, 0.0164, 0.3293, 0.9195, 0.0880, 0.0433, 0.0113, 0.8956) * c;
    c = mat3(0.856627, 0.137319, 0.111898, 0.095121, 0.761242, 0.076799, 0.048252, 0.101439, 0.811302) * c;
    c = clamp((log2(max(c, vec3(1e-6))) + 12.47393) / 16.5, 0.0, 1.0); vec3 a = c * c, b = a * a;
    c = 15.5 * b * a - 40.14 * b * c + 31.96 * b - 6.868 * a * c + 0.4298 * a + 0.1191 * c - 0.00232;
    c = pow(max(c, vec3(0.0)), vec3(1.5)); c = mix(vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))), c, 1.34);
    c = mat3(1.1271006, -0.1413298, -0.1413298, -0.1106066, 1.1578237, -0.1106066, -0.0164939, -0.0164939, 1.2519364) * c; c = pow(max(c, vec3(0.0)), vec3(2.2));
    return mat3(1.6605, -0.1246, -0.0182, -0.5876, 1.1329, -0.1006, -0.0728, -0.0083, 1.1187) * c; }
  vec4 show(vec3 c) { c = film_(max(c * uExpo * 1.32, vec3(0.0))); c = pow(clamp(c, 0.0, 1.0), vec3(0.4545)); return vec4(mix(c, uVeil, uFade) + (hash(gl_FragCoord.xy) - 0.5) / 200.0, 1.0); }`;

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
