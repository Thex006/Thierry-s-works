/* The shader code every part of the film shares. Metres, y is up, shoes walk towards +x, the visitor looks towards -z. */
export const LIGHT = /* glsl */ `
  const float PI = 3.14159265;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  vec3 sky(vec3 s[9], vec3 n) { return max(vec3(0.0), s[0] * 0.282095 + (s[1] * n.y + s[2] * n.z + s[3] * n.x) * 0.488603 + (s[4] * n.x * n.y + s[5] * n.y * n.z + s[7] * n.x * n.z) * 1.092548 + s[6] * 0.315392 * (3.0 * n.z * n.z - 1.0) + s[8] * 0.546274 * (n.x * n.x - n.y * n.y)); }
  vec2 around(vec3 d) { return vec2(atan(d.x, -d.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI); }
  vec3 mirror(sampler2D t, vec3 d, float lod) { vec3 c = textureLod(t, around(d), lod).rgb; return c * c * 8.0; }
  float shine(vec3 N, vec3 V, vec3 L, float r) { vec3 H = normalize(V + L); float a = r * r, h = max(dot(N, H), 0.0), l = max(dot(N, L), 0.0), v = max(dot(N, V), 0.02), d = h * h * (a * a - 1.0) + 1.0; return a * a / (PI * d * d) * 0.5 / (mix(2.0 * l * v, l + v, a) + 1e-3) * l; }
  vec4 show(vec3 c) { c = max(c, vec3(0.0)); c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14); c = pow(clamp(c, 0.0, 1.0), vec3(0.4545)); return vec4(c + (hash(gl_FragCoord.xy) - 0.5) / 200.0, 1.0); }`;

/** How a new place spreads from the last footfall: 0 is the old place, 1 the new one. */
export const WAVE = /* glsl */ `
  uniform vec4 uWave; // x, z, radius, how far everything is through
  float wave(vec2 q) { float a = atan(q.y - uWave.y, q.x - uWave.x), d = length(q - uWave.xy) * (1.0 + 0.10 * sin(a * 3.0 + 1.0) + 0.05 * sin(a * 7.0)); return smoothstep(0.0, 0.10 + 0.14 * uWave.z, uWave.z - d); }`;
