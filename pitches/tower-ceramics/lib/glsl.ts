/* The shader code every part of the film shares. Metres, y is up. The wall faces +x, the visitor travels towards -x. */
export const BASE = /* glsl */ `precision highp float; precision highp int;
  const float PI = 3.14159265;
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
  vec2 around(vec3 d) { return vec2(atan(d.x, -d.z) / (2.0 * PI) + 0.5, 0.5 - asin(clamp(d.y, -1.0, 1.0)) / PI); }
  vec3 env(sampler2D t, vec3 d, float lod) { vec3 c = textureLod(t, around(d), lod).rgb; return c * c * 8.0; }
  vec3 yaw(vec3 d, float a) { float c = cos(a), s = sin(a); return vec3(c * d.x - s * d.z, d.y, s * d.x + c * d.z); }
  /* How blurred a panorama has to be so that neighbouring pixels do not flicker. */
  float fine(vec3 d, float width) { return max(0.0, log2(max(length(dFdx(d)), length(dFdy(d))) * width / 6.2832 + 1e-6)); }
  float shine(vec3 N, vec3 V, vec3 L, float r) { vec3 h = normalize(V + L); float a = r * r, n = max(dot(N, h), 0.0), l = max(dot(N, L), 0.0), d = n * n * (a * a - 1.0) + 1.0; return min(a * a / (PI * d * d) * 0.25 * l, 40.0); }
  float fresnel(float c, float f0) { return f0 + (1.0 - f0) * pow(1.0 - clamp(c, 0.0, 1.0), 5.0); }
  uniform float uFade, uRaw; uniform vec3 uVeil;
  vec4 show(vec3 c) { c = max(c, vec3(0.0)); if (uRaw > 0.5) return vec4(sqrt(c * 0.25), 1.0); /* for a picture that another shader reads */ c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14); c = pow(clamp(c, 0.0, 1.0), vec3(0.4545)); return vec4(mix(c, uVeil, uFade) + (hash(gl_FragCoord.xy) - 0.5) / 200.0, 1.0); }`;

/** One glazed tile: m is the place on it in metres from its middle. The glaze runs thin at the edges and is never quite flat. */
export const GLAZE = /* glsl */ `
  uniform sampler2D tMarket, tShedE; uniform float uPlace, uTurn, uDull; // 0 in the street, 1 in the warehouse; which way the window is; how matt
  const vec2 HALF = vec2(0.075, 0.0375); const vec3 SUN = vec3(0.62, 0.62, 0.48);
  vec3 around2(vec3 d, float lod) { vec3 a = env(tMarket, yaw(d, uTurn), lod) * 0.26; return uPlace > 0.0 ? mix(a, env(tShedE, yaw(d, -0.349), lod + 1.0) * 0.6, uPlace) : a; }
  vec2 slope(vec2 p) { float e = 0.004; float a = noise(p * 26.0) + 0.35 * noise(p * 71.0), b = noise((p + vec2(e, 0.0)) * 26.0) + 0.35 * noise((p + vec2(e, 0.0)) * 71.0), c = noise((p + vec2(0.0, e)) * 26.0) + 0.35 * noise((p + vec2(0.0, e)) * 71.0); return vec2(b - a, c - a) / e * 0.0008; }
  vec3 glaze(vec2 m, vec2 id, vec3 T, vec3 B, vec3 N, vec3 V, float soft, float light) {
    vec2 r = HALF - abs(m); float e = min(r.x, r.y), h = hash(id), g = hash(id + 7.7), w = max(0.0018, soft);
    vec2 s = sign(m) * vec2(exp(-r.x / w), exp(-r.y / w)) * 0.55 * min(1.0, 0.0018 / w * 1.6) + m / HALF * vec2(0.010, 0.014) + slope(m + id * 0.37) + (vec2(h, g) - 0.5) * 0.030;
    vec3 n = normalize(N + T * s.x + B * s.y); float thin = exp(-max(e, 0.0) / 0.0016), pool = noise(m * 34.0 + id * 3.1);
    vec3 deep = mix(vec3(0.075, 0.0040, 0.0060), vec3(0.150, 0.0100, 0.0080), g) * (0.55 + 0.8 * h) * (0.8 + 0.4 * pool), c = mix(deep, vec3(0.30, 0.075, 0.030), thin * 0.8);
    vec3 R = reflect(-V, n), k = c * around2(n, 8.0) * 0.95 * light; float f = fresnel(dot(n, V), 0.055);
    vec3 M = around2(R, 0.8 + clamp(soft * 260.0, 0.0, 4.0) + uDull * 6.0); M *= 1.0 + 1.6 * smoothstep(0.12, 0.8, dot(M, vec3(0.333))); k += M * f * light * (1.0 - 0.55 * uDull); return k + vec3(1.0, 0.86, 0.66) * (shine(n, V, SUN, 0.17) * 1.3 + c * max(0.0, dot(n, SUN)) * 1.2) * light * (1.0 - uPlace);
  }`;

/** The hall: a real room, seen from the middle at 1.6 m. */
export const HALLG = /* glsl */ `uniform sampler2D tHall; uniform vec3 uLoH, uHiH;
  vec3 room(vec3 d, float lod) { return env(tHall, yaw(d, 0.5934), lod) * 0.74; }
  /* What a shiny floor sees: where the ray meets the wall, then how that looks from the middle of the room. */
  vec3 mirrorRoom(vec3 p, vec3 r, float rough) { vec3 a = (uHiH - p) / r, b = (uLoH - p) / r, t = max(a, b); float d = min(t.x, min(t.y, t.z)); return room(normalize(p + r * d - vec3(0.0, 1.6, 0.0)), rough + log2(1.0 + d * 0.55)); }`;

/** The hall in metres, and how much light falls on each spot of its floor. */
export const HALL = { x0: -5.44, x1: 5.36, z0: -2.08, z1: 2.48, top: 5 };
export const FLOORL = /* glsl */ `uniform sampler2D tLight; vec3 lit(vec2 p, float lod) { vec3 l = textureLod(tLight, (p - vec2(${HALL.x0.toFixed(3)}, ${HALL.z0.toFixed(3)})) / vec2(${(HALL.x1 - HALL.x0).toFixed(3)}, ${(HALL.z1 - HALL.z0).toFixed(3)}), lod).rgb; l *= l * 32.0; return 0.60 * l * 8.0 / (l + 7.0); }`;

/** Everything under water. */
export const POOL = /* glsl */ `uniform sampler2D tSea, tNet; uniform float uTime; uniform vec4 uBox; uniform vec4 uGap2; // lowest x, highest x, middle z, half width
  const float TOP = -0.75, BED = -4.1; const vec3 LAMP = vec3(0.30, 0.90, 0.32); const vec3 DEEP = vec3(0.016, 0.205, 0.255);
  /* The light net on the floor. The blur is worked out by hand: letting the card do it inside an if made an Intel driver crash. */
  float net(vec2 q, float w) { float k = max(0.0, log2(w * 170.0 + 1e-6)), a = textureLod(tNet, q * 0.36 + uTime * vec2(0.011, 0.007), k).r, b = textureLod(tNet, q.yx * 0.31 - uTime * vec2(0.008, 0.012) + 0.37, k).r, c = min(a, b); return c * c * 6.0; }
  vec3 glassy(vec2 id, float k) { float h = hash(id + k), g = hash(id + k + 3.3); return mix(vec3(0.10, 0.46, 0.50), mix(vec3(0.24, 0.68, 0.64), vec3(0.05, 0.27, 0.42), step(0.62, g)), h); }
  /* p: a place on the floor or a wall, n: which way it looks, w: metres one pixel covers there */
  vec3 pool(vec3 p, vec3 n, float w) {
    vec3 c; vec2 q, id; float cell = 0.016, line; bool bed = n.y > 0.5;
    if (bed) q = p.xz; else q = abs(n.x) > 0.5 ? p.zy : p.xy;
    vec2 s = vec2(0.5 - (p.z - uGap2.w) / 4.8, 0.5 + (p.x - uGap2.z) / 4.288), a = abs(s - 0.5) * vec2(4.8, 4.288);
    if (bed && a.x < 2.4 && a.y < 2.144) { id = floor(s * vec2(300.0, 268.0)); vec2 f = fract(s * vec2(300.0, 268.0)); line = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)); c = textureLod(tSea, s, max(0.0, log2(w / 0.016))).rgb; c *= c; c *= 0.8 + 0.5 * hash(id); }
    else {
      cell = 0.025; id = floor(q / cell); vec2 f = fract(q / cell); line = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)); c = mix(glassy(id, 0.0), vec3(0.13, 0.47, 0.50), smoothstep(0.3, 1.2, w / cell));
      if (bed) { float o = max(a.x - 2.4, a.y - 2.144); c = o < 0.05 || abs(o - 0.36) < 0.025 ? mix(vec3(0.72, 0.47, 0.13), vec3(0.95, 0.72, 0.30), hash(id)) * 0.9 : o < 0.335 ? mix(vec3(0.02, 0.09, 0.20), vec3(0.03, 0.15, 0.30), hash(id)) : c; }
      else if (p.y > TOP - 0.42) c = mix(c, mix(vec3(0.02, 0.10, 0.24), vec3(0.05, 0.20, 0.36), hash(id)), step(p.y, TOP - 0.12) * step(TOP - 0.30, p.y));
    }
    float g = smoothstep(0.10 + w / cell * 0.5, 0.02, line) * smoothstep(1.1, 0.3, w / cell); c = mix(c, vec3(0.42, 0.47, 0.45), g * 0.8);
    vec2 l = p.xz + LAMP.xz / LAMP.y * (TOP - p.y); float lit = max(0.0, dot(n, LAMP)); c *= vec3(0.46, 0.60, 0.62) + vec3(1.35, 1.28, 1.05) * net(l, w) * (0.25 + lit);
    return c * 0.95;
  }
  vec3 water(vec3 c, float d) { return mix(DEEP * 1.05, c, exp(-d * vec3(0.30, 0.105, 0.090))); }
  vec2 swell(vec2 q) { float t = uTime; vec2 s = vec2(0.0); s += vec2(0.8, 0.6) * cos(dot(q, vec2(0.8, 0.6)) * 3.1 + t * 1.5) * 0.055; s += vec2(-0.5, 0.87) * cos(dot(q, vec2(-0.5, 0.87)) * 5.3 + t * 2.0) * 0.05; s += vec2(0.98, -0.2) * cos(dot(q, vec2(0.98, -0.2)) * 9.1 + t * 2.7) * 0.040; s += vec2(0.2, -0.98) * cos(dot(q, vec2(0.2, -0.98)) * 15.0 + t * 3.4) * 0.028; return s + vec2(noise(q * 7.0 + t * 0.6) - 0.5, noise(q * 7.0 + 9.0 - t * 0.5) - 0.5) * 0.09; }`;

/** What the top of the water shows of the pool: a ray to the floor or a wall, looked up in a small picture of the pool drawn just before (tPane, seen by the camera uPane). */
export const PEER = /* glsl */ `uniform sampler2D tPane; uniform mat4 uPane;
  vec3 peer(vec3 p, vec3 r) {
    vec3 lo = vec3(uBox.x, BED, uBox.z - uBox.w), hi = vec3(uBox.y, 1e4, uBox.z + uBox.w), t = max((hi - p) / r, (lo - p) / r); vec4 k = uPane * vec4(p + r * min(t.x, min(t.y, t.z)), 1.0);
    vec3 c = textureLod(tPane, clamp(k.xy / k.w * 0.5 + 0.5, 0.002, 0.998), 0.0).rgb; return c * c * 4.0;
  }`;
