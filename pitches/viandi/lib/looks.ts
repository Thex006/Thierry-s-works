import * as THREE from "three";

const LONG = 17; // the machine reaches from x = 0 to here

/** Paint, metal and rubber. Colour, shade, roughness and metal are saved in the points; the light comes from the photographed hall. */
export function solid(env: THREE.Texture, { tint, inside, light, max = 1, bend }: { tint?: { value: THREE.Color }; inside?: boolean; light?: THREE.Texture; max?: number; bend?: boolean } = {}) {
  const m = new THREE.MeshStandardMaterial({ envMap: env, side: inside ? THREE.BackSide : THREE.FrontSide, polygonOffset: inside, polygonOffsetFactor: 4, polygonOffsetUnits: 4 });
  m.customProgramCacheKey = () => [!!tint, !!inside, !!light, !!bend].join();
  m.onBeforeCompile = (s) => {
    s.uniforms.uTint = tint ?? { value: new THREE.Color("#fff") }; s.uniforms.uLight = { value: light ?? null };
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>
        ${bend ? "attribute vec3 aHang;" : "attribute vec4 aCol, aSkin;"} ${light ? "attribute vec2 aUv;" : ""}
        centroid varying vec4 vC, vS; varying vec2 vL; varying float vX; // centroid: no guessing past a triangle's edge, or the ribs get dark dashes`)
      .replace("#include <normal_pars_vertex>", THREE.ShaderChunk.normal_pars_vertex.replace("varying", "centroid varying"))
      .replace("#include <beginnormal_vertex>", bend ? `
        // a lead strip: slides up over the case and hangs down in front of it
        float far = length(vec2(aHang.x, 1.15)), down = -position.y; vec2 way = vec2(aHang.x, -1.15) / far;
        vec2 over = down < far ? way * down : vec2(aHang.x, -1.15 - (down - far));
        vec2 dir = normalize(mix(vec2(0., -1.), down < far ? way : vec2(0., -1.), aHang.y));
        float swing = aHang.z * down * .06;
        vec3 objectNormal = vec3(normal.x * -dir.y, normal.x * dir.x, normal.z);` : "#include <beginnormal_vertex>")
      .replace("#include <begin_vertex>", bend ? "vec3 transformed = vec3(mix(vec2(0., -down), over, aHang.y) + vec2(position.x * -dir.y + swing, position.x * dir.x), position.z);" : `#include <begin_vertex>${inside ? "\ntransformed -= normal * .045; // the lining sits a little inside the shell" : ""}`)
      .replace("#include <project_vertex>", `#include <project_vertex>
        ${bend ? "vC = vec4(.17, .17, .175, abs(normal.x) > .5 ? 1. : .12); vS = vec4(.55, 0., 0., 0.); vX = instanceMatrix[3].x < 9. ? -1. : 99.;" : "vC = aCol; vS = aSkin; vX = (modelMatrix * vec4(transformed, 1.)).x;"} vL = ${light ? "vec2(aUv.x, aUv.y)" : "vec2(0.)"};`);
    s.fragmentShader = s.fragmentShader
      .replace("#include <normal_pars_fragment>", THREE.ShaderChunk.normal_pars_fragment.replace("varying", "centroid varying"))
      .replace("#include <common>", "#include <common>\ncentroid varying vec4 vC, vS; varying vec2 vL; varying float vX; uniform vec3 uTint; uniform sampler2D uLight;")
      .replace("#include <color_fragment>", `diffuseColor.rgb = clamp(vC.rgb, 0., 1.) * clamp(vC.rgb, 0., 1.)${tint ? " * uTint" : ""};${inside ? " diffuseColor.rgb = vec3(.05, .052, .058);" : ""}`)
      .replace("#include <roughnessmap_fragment>", `float roughnessFactor = ${inside ? ".95" : "clamp(vS.x, .1, 1.)"};`)
      .replace("#include <metalnessmap_fragment>", "float metalnessFactor = clamp(vS.y, 0., 1.);")
      // seen edge-on, a point can borrow a direction from outside its own triangle: keep it turned to the eye
      .replace("#include <normal_fragment_maps>", `{ vec3 eye = normalize(vViewPosition); float f = dot(normal, eye); if (f < .05) normal = normalize(normal + eye * (.06 - f)); }`)
      .replace("#include <aomap_fragment>", light ? `
        vec3 L = texture2D(uLight, vL).rgb; L *= L * ${max.toFixed(3)} * vec3(.98, .90, .81);
        reflectedLight.indirectDiffuse = L * diffuseColor.rgb * (1. - metalnessFactor);
        reflectedLight.indirectSpecular *= smoothstep(.02, .75, dot(L, vec3(.33)));` : `
        float shade = clamp(vC.a, 0.12, 1.), in_ = 1. - .86 * smoothstep(-.4, 1.8, vX) * (1. - smoothstep(${(LONG - 1.8).toFixed(1)}, ${(LONG + 0.4).toFixed(1)}, vX));
        reflectedLight.indirectDiffuse *= shade * in_; reflectedLight.indirectSpecular *= mix(shade, 1., .25) * in_;`);
  };
  return m;
}

/** One thing in the scanner: adds up how much of the rays it stops, soft things and metal apart. Closed shapes count with their true thickness. */
export function rays(mid: { value: number }, stop?: number[]) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uMid: mid, uAll: { value: 1 }, uStop: { value: new THREE.Vector4(...(stop ?? [0, 0, 0, 0])) } },
    vertexShader: `${stop ? "uniform vec4 uStop;" : "attribute vec4 aStop;"} varying vec3 vN, vP; varying vec4 vStop;
      void main() { vec4 p = modelViewMatrix * vec4(position, 1.); vP = p.xyz; vN = normalMatrix * normal; vStop = ${stop ? "uStop" : "aStop * aStop * 5."}; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform float uMid, uAll; varying vec3 vN, vP; varying vec4 vStop;
      void main() {
        float face = abs(dot(normalize(vN), normalize(vP))), deep = (length(vP) - uMid) * (gl_FrontFacing ? -1. : 1.);
        gl_FragColor = vec4((vStop.xy * deep + vStop.zw / (face + .16)) * uAll, 0., 1.);
      }`,
    side: THREE.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, toneMapped: false,
  });
  return m;
}

/** What the operator sees: orange for soft things, blue for metal, green between, edges sharpened, the way airport scanners colour it. */
export function screen(full: boolean, u: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    uniforms: u, depthTest: !full, depthWrite: !full, transparent: full, toneMapped: false,
    vertexShader: full ? "void main() { gl_Position = vec4(position.xy, 0., 1.); }" : "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform sampler2D tRays; uniform vec2 uSize; uniform float uLine, uOn;
      vec2 at(vec2 d) { return max(texture2D(tRays, (gl_FragCoord.xy + d) / uSize).xy, 0.); }
      void main() {
        ${full ? "float x = gl_FragCoord.x / uSize.x - uLine; if (x < -.004) discard;" : ""}
        vec2 o = at(vec2(0.)), n = (at(vec2(2., 0.)) + at(vec2(-2., 0.)) + at(vec2(0., 2.)) + at(vec2(0., -2.))) * .25;
        o = max(o + (o - n) * .9, 0.);
        float all = o.x + o.y, metal = o.y / (all + .02), stop = 1. - exp(-all * 1.15);
        vec3 ink = mix(vec3(.98, .50, .07), vec3(.13, .56, .17), smoothstep(.12, .42, metal)); ink = mix(ink, vec3(.05, .20, .74), smoothstep(.45, .78, metal));
        vec3 c = mix(vec3(.957, .968, .972), ink, smoothstep(0., .92, stop)); c = mix(c, ink * vec3(.16, .17, .3), smoothstep(.80, 1., stop));
        ${full ? "c = mix(vec3(.10, .85, .42), c, smoothstep(.0, .0032, abs(x))); c = mix(c, vec3(.55, .95, .70), .5 * exp(-abs(x) * 60.) * step(.0001, uLine));" : "c *= mix(.12, 1., uOn);"}
        gl_FragColor = vec4(c, 1.);
      }`,
  });
}
