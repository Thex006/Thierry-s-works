import { BASE, FLOORL, GLAZE, HALL, HALLG } from "./glsl";

/** Where a spot on the floor lies: which tile, and how far from the middle of it, for four ways of laying. */
const LAY = /* glsl */ `uniform vec2 uSize; uniform float uGap; uniform int uLay;
  void tileAt(vec2 q, out vec2 m, out vec2 id) {
    vec2 P = uSize + uGap;
    if (uLay == 2 || uLay == 3) q = mat2(0.70711, 0.70711, -0.70711, 0.70711) * q;
    if (uLay == 3) { // herringbone
      float W = P.y, k = floor(P.x / P.y + 0.5); vec2 c = floor(q / W), f = q / W - c; float d = mod(c.x - c.y, 2.0 * k);
      if (d < k) { m = vec2(d + f.x - k * 0.5, f.y - 0.5) * W; id = vec2(c.x - d, c.y); } else { float e = 2.0 * k - 1.0 - d; m = vec2(e + f.y - k * 0.5, f.x - 0.5) * W; id = vec2(c.x + 0.5, c.y - e); }
      return;
    }
    id.y = floor(q.y / P.y); if (uLay == 1) q.x += mod(id.y, 2.0) * P.x * 0.5; if (uLay == 4) q.x += mod(id.y, 3.0) * P.x / 3.0; id.x = floor(q.x / P.x); m = q - (id + 0.5) * P;
  }`;

/** The hall from the film as a room you can look around in, with any tile on its floor. */
export const ROOM = /* glsl */ `${BASE}${HALLG}${FLOORL}${LAY}
  uniform vec2 uShape; uniform vec3 uEye, uLook; uniform sampler2D tPic; uniform vec3 uGrout; uniform float uSpan, uGloss, uWave; uniform int uKind; uniform vec4 uC0, uC1, uC2, uC3;
  vec3 paint(vec4 c) { return c.rgb * c.rgb; }
  vec3 tile(vec2 m, vec2 id, float px) {
    float h = hash(id + 0.7), g = hash(id * 1.7 + 4.1); vec3 c; bool odd = mod(floor(id.x) + floor(id.y), 2.0) > 0.5;
    if (uKind == 1) { vec2 u = m / uSize + 0.5; u = mix(u, 1.0 - u, mod(floor(id), 2.0)); c = textureLod(tPic, u, log2(px / uSize.y * 768.0 + 1e-6)).rgb; return c * c * (0.90 + 0.18 * h); }
    if (uKind == 3) { c = paint(g < 0.25 ? uC0 : g < 0.5 ? uC1 : g < 0.75 ? uC2 : uC3); return c * (0.80 + 0.4 * h); }
    if (uKind == 4) { c = paint(odd ? uC0 : uC1); return c * (0.90 + 0.18 * h) + 0.01; }
    if (h > 0.5) m = -m; c = textureLod(tPic, m / uSpan + vec2(h * 7.0, g), log2(px / uSpan * 768.0 + 1e-6)).rgb; c *= c; if (uKind == 2 && odd) { float k = max(0.0, 0.62 - c.g); c = vec3(0.92, 0.96, 1.0) * k * k * 2.4; } return max(c, vec3(0.012)) * (0.88 + 0.22 * g);
  }
  void main() {
    vec2 asp = vec2(uShape.x / uShape.y, 1.0) * uLook.z; float cy = cos(uLook.x), sy = sin(uLook.x), cp = cos(uLook.y), sp = sin(uLook.y); vec3 F = vec3(-cy * cp, sp, -sy * cp), R = vec3(sy, 0.0, -cy), U = cross(R, F);
    vec3 d = normalize(F + R * vQ.x * asp.x + U * vQ.y * asp.y), a = (uHiH - uEye) / d, b = (uLoH - uEye) / d, t = max(a, b), lo = vec3(0); float far = min(t.x, min(t.y, t.z)); vec3 p = uEye + d * far;
    if (d.y > 0.0 || far < t.y - 1e-4) { vec3 v = p - vec3(0.0, 1.6, 0.0); colour = show(room(normalize(v), max(0.0, log2(4096.0 * 2.0 * asp.y / uShape.y / 6.2832)))); return; }
    vec3 sum = vec3(0.0); float on = 0.0, px = far * 2.0 * asp.y / uShape.y, rise = max(-d.y, 0.05); vec2 m, id;
    for (int i = 0; i < 16; i++) {
      vec2 j = (vec2(float(i % 4), float(i / 4)) + vec2(hash(gl_FragCoord.xy + float(i)), hash(gl_FragCoord.yx + float(i) * 1.7))) / 4.0 - 0.5; vec3 e = F + R * (vQ.x + j.x * 2.0 / uShape.x) * asp.x + U * (vQ.y + j.y * 2.0 / uShape.y) * asp.y; vec2 q = uEye.xz - e.xz * uEye.y / e.y;
      tileAt(q, m, id); vec2 r = uSize * 0.5 - abs(m); vec2 mid = q; float edge = min(r.x, r.y);
      vec3 g = uGrout * (0.86 + 0.28 * noise(q * 420.0)) * (0.72 + 0.28 * smoothstep(0.0, -uGap * 0.35, edge));
      float laid = step(length(uEye.xz - mid) + (hash(id) - 0.5) * 0.7, uWave);
      if (laid < 0.5) sum += vec3(0.30, 0.285, 0.265) * (0.75 + 0.3 * noise(q * 60.0) + 0.2 * step(0.5, fract(q.x * 80.0)));
      else if (edge > 0.0) { sum += tile(m, id, px / sqrt(rise) / 3.0) * (1.0 - 0.35 * exp(-edge / 0.0007)); on += 1.0; } else sum += g;
    }
    sum /= 16.0; on /= 16.0; tileAt(p.xz, m, id);
    vec3 n = normalize(vec3((hash(id + 1.0) - 0.5) * 0.010, 1.0, (hash(id + 2.0) - 0.5) * 0.010) + vec3(noise(p.xz * 9.0) - 0.5, 0.0, noise(p.xz * 9.0 + 7.0) - 0.5) * 0.006 * on), r = reflect(d, n); r.y = abs(r.y);
    float dull = 1.0 - uGloss, f = fresnel(dot(n, -d), 0.045) * mix(0.35, 1.0, uGloss) * on; vec3 c = sum * lit(p.xz, 0.0) * 1.05 * (1.0 - f) + mirrorRoom(p, r, 0.6 + dull * 5.0) * f;
    colour = show(c);
  }`;
export const ROOMS = { uHiH: [HALL.x1, HALL.top, HALL.z1], uLoH: [HALL.x0, 0, HALL.z0], tHall: "/set/e_hall.webp", tLight: "/set/l_hall.webp", uFade: 0, uVeil: [0, 0, 0] };

/** A piece of wall in the visitor's own tile, with one missing. */
export const WALL = /* glsl */ `${BASE}${GLAZE.replace("const vec2 HALF = vec2(0.075, 0.0375);", "uniform vec2 HALF; uniform vec3 uGlaze;").replace(/vec3 deep = mix\(.*?, g\) \*/, "vec3 deep = uGlaze * mix(0.82, 1.18, g) *").replace("vec3(0.30, 0.075, 0.030), thin * 0.8", "uGlaze * 1.5 + 0.03, thin * 0.7")}
  uniform vec2 uShape;
  void main() {
    float s = max(HALF.x * 1.05, HALF.y * 2.1), asp = uShape.x / uShape.y; vec3 eye = vec3(s * 10.0, s * 1.1, s * 5.2), F = normalize(vec3(-s * 10.0, -s * 1.1, -s * 5.2)), R = normalize(cross(F, vec3(0, 1, 0))), U = cross(R, F);
    vec3 sum = vec3(0.0); float px = length(eye) * 0.8 / uShape.y * 0.5; vec2 P = HALF * 2.0 + 0.003;
    for (int i = 0; i < 9; i++) {
      vec2 j = (vec2(float(i % 3), float(i / 3)) - 1.0) / 1.5 / uShape, s2 = vQ + j; vec3 d = normalize(F + (R * s2.x * asp + U * s2.y) * 0.40 * min(1.0, 1.9 / asp)), p = eye + d * (-eye.x / d.x), V = -d;
      vec2 q = vec2(-p.z, p.y); float row = floor(q.y / P.y + 0.5); if (HALF.x > HALF.y * 1.3) q.x += mod(row, 2.0) * P.x * 0.5; float col = floor(q.x / P.x + 0.5); vec2 m = vec2(q.x - col * P.x, q.y - row * P.y), id = vec2(col, row); vec2 r = HALF - abs(m); float e = min(r.x, r.y), on = smoothstep(-px, px, e);
      vec3 joint = vec3(0.50, 0.46, 0.40) * (0.75 + 0.4 * noise(p.zy * 900.0)) * around2(vec3(1, 0, 0), 8.0) * 0.8, c;
      if (row == 0.0 && col == 0.0) { // the hole: a tile's depth down to the notched adhesive
        vec3 deepAt = p + d * (0.009 / -d.x); vec2 k = vec2(-deepAt.z, deepAt.y), w = HALF + 0.0015 - abs(k); float inside = min(w.x, w.y), shade = min(w.y + (k.y > 0.0 ? 0.0 : 0.02), w.x + (k.x > 0.0 ? 0.004 : 0.0)); vec3 bed = vec3(0.60, 0.575, 0.53) * (0.70 + 0.30 * smoothstep(-0.4, 0.5, sin(k.y * 900.0))) * (0.8 + 0.3 * noise(k * 500.0));
        c = inside > 0.0 ? bed * (0.10 + 0.42 * smoothstep(0.0, 0.009, shade)) : vec3(0.13, 0.095, 0.07);
      } else c = mix(joint, min(glaze(m, id, vec3(0, 0, -1), vec3(0, 1, 0), vec3(1, 0, 0), V, uDull * 0.002, 1.0), vec3(3.0)), on);
      sum += c;
    }
    colour = show(sum / 9.0);
  }`;
export const WALLS = { tMarket: "/set/e_hall.webp", tShedE: "/set/e_hall.webp", uPlace: 0, uTurn: -0.45, uFade: 0, uVeil: [0, 0, 0] };
