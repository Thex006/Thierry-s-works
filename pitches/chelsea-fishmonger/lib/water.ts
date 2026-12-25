/* The shader code all the water shares. Everything is in metres, y is up, the surface of the sea is y = 0. */
export const NOISE = /* glsl */ `
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p) { return noise(p) * 0.52 + noise(p * 2.03 + 7.1) * 0.27 + noise(p * 4.1 + 3.7) * 0.14 + noise(p * 8.3 + 1.9) * 0.07; }`;

/** What you see through the water in one direction, and how the water eats the colours. */
export const DEEP = /* glsl */ `
  uniform float uTime, uGlow; uniform vec3 uEye;
  const vec3 SUN = vec3(-0.2873, 0.9234, -0.2546);
  vec3 lamp(float y) { return exp(min(y, 0.0) * vec3(0.125, 0.036, 0.030)) * vec3(1.0, 1.06, 0.98); }
  vec3 water(vec3 d) {
    vec3 c = mix(vec3(0.003, 0.062, 0.076), vec3(0.0005, 0.013, 0.021), smoothstep(0.15, -0.85, d.y));
    c = mix(c, vec3(0.030, 0.255, 0.250), smoothstep(-0.05, 0.95, d.y) * 0.85);
    float s = max(dot(d, SUN), 0.0); c += vec3(0.24, 0.52, 0.46) * (pow(s, 7.0) * 0.55 + pow(s, 40.0) * 0.8);
    return c * exp(uEye.y * 0.052) * 1.15;
  }
  vec3 fog(vec3 c, vec3 at) { vec3 v = at - uEye; float l = length(v); return c * exp(-l * vec3(0.150, 0.066, 0.058)) + water(v / l) * (1.0 - exp(-l * 0.088)); }
  float net(vec2 p) {
    p = mod(p * 2.2, 6.28318) - 250.0; vec2 i = p; float c = 1.0;
    for (int n = 0; n < 3; n++) { float t = uTime * 0.55 * (1.0 - 3.5 / float(n + 1)); i = p + vec2(cos(t - i.x) + sin(t + i.y), sin(t - i.y) + cos(t + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + t) / 0.005), p.y / (cos(i.y + t) / 0.005))); }
    return min(pow(abs(1.17 - pow(c / 3.0, 1.4)), 8.0), 2.2);
  }
  vec4 show(vec3 c) { c *= 1.75; c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14); return vec4(pow(clamp(c, 0.0, 1.0), vec3(0.4545)), 1.0); }`;

/** The real view over Mount's Bay by direction: a photograph, continued past its edges. */
export const BAY = /* glsl */ `
  uniform sampler2D tBay; uniform float uTime; uniform vec3 uEye; const float WIDE = 1.466, HIGH = 0.5386;
  vec3 bay(vec3 d, float lod) {
    float a = atan(d.x, -d.z) / WIDE + 0.5, h = asin(clamp(d.y, -1.0, 1.0)) / HIGH;
    a = a < 0.0 ? -a * 0.35 : a > 1.0 ? 1.0 - (a - 1.0) * 0.35 : a;
    vec3 c = pow(textureLod(tBay, vec2(a, 1.0 - clamp(h + 0.006, 0.003, 0.995)), lod).rgb, vec3(2.2));
    return mix(c, vec3(0.20, 0.27, 0.36), smoothstep(0.75, 2.6, h) * 0.8);
  }
  vec4 show(vec3 c) { return vec4(pow(clamp(c, 0.0, 1.0), vec3(0.4545)), 1.0); }`;
