/** One picture drawn by the graphics card without three.js: it only draws again when something changes, so it costs nothing while you read. */
type Value = number | readonly number[] | string;
export type Quad = { draw: (set: Record<string, Value>) => void; stop: () => void };

const files = new Map<string, Promise<ImageBitmap>>();
const fetchPicture = (url: string) => { let p = files.get(url); if (!p) { p = fetch(url).then((r) => r.blob()).then((b) => createImageBitmap(b)); files.set(url, p); } return p; };

/** Strings in `set` are addresses of pictures, everything else is a number or a list of numbers. */
export function quad(canvas: HTMLCanvasElement, body: string): Quad | null {
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, text] of [[gl.VERTEX_SHADER, "out vec2 vQ; void main() { vQ = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0); gl_Position = vec4(vQ, 0.0, 1.0); }"], [gl.FRAGMENT_SHADER, `in vec2 vQ; out vec4 colour; ${body.replaceAll("texture2D(", "texture(")}`]] as const) {
    const s = gl.createShader(type)!; gl.shaderSource(s, `#version 300 es\nprecision highp float; precision highp int;\n${text}`); gl.compileShader(s); gl.attachShader(prog, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
  }
  gl.linkProgram(prog); gl.useProgram(prog);
  const kinds = new Map<string, number>(); for (let i = 0; i < gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i++) { const u = gl.getActiveUniform(prog, i)!; kinds.set(u.name.replace("[0]", ""), u.type); }
  const held = new Map<string, WebGLTexture>(), units = new Map<string, number>(); let now: Record<string, Value> = {}, frame = 0, dead = false;
  const paint = () => {
    frame = 0; if (dead) return;
    const w = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.5)), h = Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 1.5)); if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h); let whole = true;
    for (const [k, v] of Object.entries({ ...now, uShape: [w, h] })) {
      const kind = kinds.get(k), at = gl.getUniformLocation(prog, k); if (kind === undefined || !at) continue;
      if (typeof v === "string") {
        const t = held.get(v); if (!t) { whole = false; void hold(v); continue; }
        let unit = units.get(k); if (unit === undefined) { unit = units.size; units.set(k, unit); } gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(at, unit);
      } else if (typeof v === "number") { if (kind === gl.INT) gl.uniform1i(at, v); else gl.uniform1f(at, v); }
      else if (kind === gl.FLOAT_VEC2) gl.uniform2fv(at, v); else if (kind === gl.FLOAT_VEC3) gl.uniform3fv(at, v); else gl.uniform4fv(at, v);
    }
    if (!whole) return;
    gl.drawArrays(gl.TRIANGLES, 0, 3); canvas.dataset.on = "";
  };
  const later = () => { if (!frame && !dead) frame = requestAnimationFrame(paint); };
  const hold = async (url: string) => {
    const b = await fetchPicture(url); if (dead || held.has(url)) return;
    const t = gl.createTexture()!; gl.activeTexture(gl.TEXTURE0 + 15); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); held.set(url, t); later();
  };
  const watch = new ResizeObserver(later); watch.observe(canvas);
  return { draw: (set) => { now = { ...now, ...set }; later(); }, stop: () => { dead = true; cancelAnimationFrame(frame); watch.disconnect(); gl.getExtension("WEBGL_lose_context")?.loseContext(); } };
}
