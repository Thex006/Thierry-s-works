/* Six floors, worked out from the place in the room (centimetres), so that a loose block, a carpet on a roll and the finished floor always match. */
export const KINDS = [
  { id: "oak", name: "Oak, laid in herringbone", short: "Oak herringbone", group: "Wood", from: "Solid or engineered" },
  { id: "plank", name: "Wide oak boards", short: "Wide boards", group: "Wood", from: "Solid, engineered or laminate" },
  { id: "dark", name: "Dark walnut boards", short: "Dark walnut", group: "Laminate", from: "Laminate or engineered" },
  { id: "slate", name: "Slate look with a border", short: "Slate and border", group: "Karndean", from: "Vinyl tiles by Karndean" },
  { id: "twist", name: "Wool twist carpet", short: "Wool twist", group: "Carpet", from: "Plain or heather" },
  { id: "berber", name: "Berber loop carpet", short: "Berber loop", group: "Carpet", from: "Textured loop" },
] as const;
export const TEL = "tel:+441932348100", NUM = "01932 348100";
export const LONG = 60, WIDE = 12, TOP = 3.2, W = 300, D = 220;
/** What the visitor asked for on the last picture of the film. -1 is nothing yet. */
export const wish = { floor: -1 };

export const FLOOR = /* glsl */ `
  uniform sampler2D tOak, tPlank, tWeave, tWeaveN, tStone, tLA, tLB, tLC; uniform vec3 uLit; uniform vec2 uHalf;
  vec3 lamp1(sampler2D t, vec2 u) { vec3 a = texture2D(t, u).rgb; return a * a * 4.0; }
  /* The light Blender worked out for the floor: with trees, empty, and with the furniture back. */
  vec3 lamp(vec2 x) { vec2 u = vec2((x.x + 300.0) / 600.0, (x.y + 220.0) / 440.0); return pow(lamp1(tLA, u) * uLit.x + lamp1(tLB, u) * uLit.y + lamp1(tLC, u) * uLit.z, vec3(0.74)) * vec3(1.18, 1.06, 0.92); }
  float line(float d, float w) { float e = fwidth(d) + 0.001; return 1.0 - smoothstep(w - e, w + e, d); }
  /* kind, place, then: colour, tilt, roughness, how much it mirrors */
  void floorLook(float kind, vec2 x, float near_, out vec3 a, out vec2 tilt, out float r, out float gloss) {
    tilt = vec2(0.0); r = 0.35; gloss = 0.0; vec2 dx = dFdx(x), dy = dFdy(x);
    if (kind < 0.5) {
      mat2 R = mat2(0.70711, 0.70711, -0.70711, 0.70711) / 12.0; vec2 w = R * x, gx = R * dx, gy = R * dy, c = floor(w), id; float t = mod(c.x - c.y, 10.0), al, ac; bool flat_ = t < 4.5;
      if (flat_) { al = w.x - (c.x - t); ac = fract(w.y); id = vec2(c.x - t, c.y); } else { float s = 9.0 - t; al = w.y - (c.y - s); ac = fract(w.x); id = vec2(c.x, c.y - s) + 0.37; gx = gx.yx; gy = gy.yx; }
      float h = hash(id), h2 = hash(id + 9.1); vec2 k = vec2(12.0 / 46.0, 12.0 / 150.0), u = vec2(ac, al) * k + vec2(h, h2) * 7.0; a = textureGrad(tOak, u, gx.yx * k, gy.yx * k).rgb; a *= a; float g = dot(a, vec3(0.33));
      a = mix(a, a * a * 2.6, 0.45) * (0.70 + 0.62 * h) * mix(vec3(1.06, 1.0, 0.90), vec3(0.98, 1.0, 1.05), h2); float e = min(min(ac, 1.0 - ac), min(al, 5.0 - al)) * 12.0; a *= 1.0 - 0.72 * line(e, 0.09); tilt = (vec2(h, h2) - 0.5) * 0.016 + (g - 0.3) * 0.02; gloss = 0.85; r = 0.30 + 0.12 * h2;
    } else if (kind < 2.5) {
      vec2 u = x / 205.0 + vec2(0.11, 0.07) + (kind > 1.5 ? vec2(0.37, 0.53) : vec2(0.0)); a = texture2D(tPlank, u).rgb; a *= a; if (kind > 1.5) { a = pow(a, vec3(1.45)) * vec3(0.62, 0.45, 0.36); r = 0.24; } else { a *= vec3(1.10, 1.03, 0.92); r = 0.36; } gloss = 0.9; tilt = (a.rg - 0.2) * 0.03;
    } else if (kind < 3.5) {
      float d = min(uHalf.x - abs(x.x), uHalf.y - abs(x.y)); vec2 w = mat2(0.70711, 0.70711, -0.70711, 0.70711) * x / 40.0, c = floor(w), f = fract(w); float h = hash(c), e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * 40.0; vec2 y = x;
      float inside = step(52.0, d); if (inside < 0.5) { h = 0.5; }
      vec2 q = y * 0.045 + h * 31.0; float v = fbm(q + 1.4 * fbm(q * 0.7 + 3.0)), veins = pow(1.0 - abs(2.0 * fbm(q * 1.3 + 9.0) - 1.0), 14.0); vec3 m = texture2D(tStone, y / 90.0 + h * 5.0).rgb; a = mix(vec3(0.030, 0.034, 0.038), vec3(0.098, 0.102, 0.104), v) * (0.75 + 0.5 * h) * (0.55 + 1.1 * m.g) + veins * 0.030;
      float strip = line(e, 0.32) * inside; a = mix(a, vec3(0.42, 0.38, 0.30), strip); tilt = (vec2(noise(y * 0.9), noise(y * 0.9 + 40.0)) - 0.5) * 0.018 * (1.0 - strip) + (vec2(h, hash(c + 5.0)) - 0.5) * 0.012 * inside;
      if (d > 36.0 && d < 52.0) { float s = uHalf.x - abs(x.x) < uHalf.y - abs(x.y) ? x.y : x.x, b = (d - 36.0) / 16.0; vec3 oak = vec3(0.42, 0.25, 0.11), ink = vec3(0.05, 0.035, 0.03); if (b < 0.14 || b > 0.86) a = ink; else { float p = fract(s / 20.0), tri = abs(p - 0.5) * 2.0, z = (b - 0.14) / 0.72; a = tri > abs(z - 0.5) * 2.0 ? oak : z < 0.5 ? vec3(0.62, 0.50, 0.34) : ink; } a *= 0.8 + 0.4 * noise(x * vec2(0.5, 0.5)); }
      gloss = 0.95; r = 0.20 + 0.10 * v;
    } else if (kind < 4.5) {
      float n = fbm(x * 0.022), f = fbm(x * 1.7), s = noise(x * 3.6); vec2 c = mat2(0.83, 0.55, -0.55, 0.83) * x / 0.62 + 1.5 * vec2(noise(x * 0.9), noise(x * 0.9 + 50.0)), i = floor(c), q = fract(c) - 0.5; float tuft = hash(i), dome = clamp(1.0 - 1.7 * dot(q, q), 0.0, 1.0);
      a = mix(vec3(0.300, 0.225, 0.155), vec3(0.560, 0.440, 0.320), 0.35 * f + 0.65 * mix(s, tuft, near_)) * (0.86 + 0.28 * n) * mix(1.0, 0.45 + 0.75 * dome, near_); tilt = mix((vec2(f, s) - 0.5) * 0.7, q * 1.5, near_) + (vec2(n, fbm(x * 0.022 + 70.0)) - 0.5) * 0.12; r = 1.0;
    } else {
      vec2 u = x / 46.0; a = texture2D(tWeave, u).rgb; a *= a; vec3 m = texture2D(tWeaveN, u).rgb; float h = hash(floor(x / vec2(3.1, 0.7)) + 3.0); a = pow(a, vec3(0.8)) * vec3(1.18, 1.05, 0.88) * (0.80 + 0.34 * h) * (0.9 + 0.2 * fbm(x * 0.03)); tilt = (m.xy - 0.5) * 1.3; r = 1.0;
    }
  }
  /* What a shiny floor mirrors: the walls, the white skirting and the bright window. */
  uniform float uSofa;
  vec3 room(vec3 p, vec3 d, float r) {
    float tz = d.z < 0.0 ? (-220.0 - p.z) / min(d.z, -1e-4) : (220.0 - p.z) / max(d.z, 1e-4), tx = d.x < 0.0 ? (-300.0 - p.x) / min(d.x, -1e-4) : (300.0 - p.x) / max(d.x, 1e-4), ty = (262.0 - p.y) / max(d.y, 1e-3), m = min(min(tz, tx), ty); vec3 h = p + d * m; float s = 1.5 + m * r * 0.30;
    vec3 c = m == ty ? vec3(0.36, 0.35, 0.33) : mix(vec3(0.17, 0.18, 0.18), vec3(0.020, 0.055, 0.115), smoothstep(17.0 - s, 17.0 + s, h.y));
    if (d.z < 0.0 && m == tz) {
      float a = smoothstep(-18.0 - s, -18.0 + s, h.x) * smoothstep(218.0 + s, 218.0 - s, h.x) * smoothstep(36.0 - s, 36.0 + s, h.y) * smoothstep(236.0 + s, 236.0 - s, h.y); c = mix(c, vec3(0.55), a);
      float w = smoothstep(-4.0 - s, -4.0 + s, h.x) * smoothstep(204.0 + s, 204.0 - s, h.x) * smoothstep(50.0 - s, 50.0 + s, h.y) * smoothstep(220.0 + s, 220.0 - s, h.y); w *= 1.0 - smoothstep(8.0 + s, 8.0 - s, min(abs(h.x - 63.0), abs(h.x - 137.0))) * min(1.0, 9.0 / s);
      w *= 1.0 - uSofa * smoothstep(74.0 + s, 74.0 - s, h.y + 0.35 * (110.0 - m)) * smoothstep(112.0, 88.0, abs(h.x - 96.0)); c = mix(c, vec3(2.5, 2.7, 2.9), w);
    } return c; }
  /* A finished floor seen from the eye. */
  vec3 laid(vec3 a, vec2 tilt, float r, float gloss, vec3 p, vec3 l) {
    vec3 v = normalize(uEye - p), n = normalize(vec3(tilt.x, 1.0, tilt.y)); float nv = max(dot(n, v), 0.0); vec3 c = a * l * (gloss > 0.0 ? 1.0 : 0.72 + 0.28 * smoothstep(0.75, 1.0, n.y) + 0.25 * dot(n, vec3(0.2, 0.0, -0.98)));
    if (gloss > 0.0) { float f = 0.035 + 0.965 * pow(1.0 - nv, 5.0); vec3 m = room(p, reflect(-v, n), r); c = mix(c, m, f * gloss * (1.0 - r * 0.7)); } else c += a * l * 0.5 * pow(1.0 - nv, 3.0);
    return c; }`;
