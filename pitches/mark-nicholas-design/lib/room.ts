/** Looks around a rendered room. The picture covers 150 degrees across and 83 up and down. */
const YAW = 75, UP = 38, DOWN = -45;
const rad = Math.PI / 180;
const VERT = `#version 300 es
in vec2 p; out vec2 q; void main(){ q=p; gl_Position=vec4(p,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D a,b; uniform float k; uniform vec2 look,span; in vec2 q; out vec4 o;
void main(){
  vec3 d=normalize(vec3(q*span,-1.));
  float c=cos(look.y),s=sin(look.y); d=vec3(d.x,c*d.y-s*d.z,s*d.y+c*d.z);
  c=cos(look.x); s=sin(look.x); d=vec3(c*d.x-s*d.z,d.y,s*d.x+c*d.z);
  vec2 g=vec2(atan(d.x,-d.z),asin(d.y))/${rad.toFixed(8)};
  vec2 uv=vec2((g.x+${YAW}.)/${YAW * 2}.,(${UP}.-g.y)/${UP - DOWN}.);
  o=mix(texture(a,uv),texture(b,uv),k);
}`;

export class Room {
  private gl: WebGL2RenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private tex: WebGLTexture[] = [];
  private raf = 0;
  private fade = 1;
  private queue = 0;
  private last = 0;
  ready = false;
  yaw = -8; pitch = -4; toYaw = 6; toPitch = -6;

  constructor(private c: HTMLCanvasElement, private onReady: () => void) {
    const gl = c.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    const prog = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const sh = gl.createShader(t)!;
      gl.shaderSource(sh, s); gl.compileShader(sh); gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["a", "b", "k", "look", "span"]) this.u[n] = gl.getUniformLocation(prog, n);
    for (let i = 0; i < 2; i++) {
      const t = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      this.tex.push(t);
    }
    gl.uniform1i(this.u.a, 0); gl.uniform1i(this.u.b, 1);
  }

  /** Loads a finish and fades it in over the one on show. */
  async show(src: string) {
    const n = ++this.queue;
    const m = await createImageBitmap(await (await fetch(src)).blob());
    if (n !== this.queue) return m.close();
    const gl = this.gl, unit = this.ready ? 1 : 0;
    if (this.ready && this.fade < 1) this.settle();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, m);
    m.close();
    if (this.ready) this.fade = 0; else { this.ready = true; this.onReady(); }
    this.wake();
  }
  /** Makes the incoming picture the one on show. */
  private settle() {
    const gl = this.gl;
    this.tex.reverse();
    this.tex.forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    this.fade = 1;
  }
  private fov() {
    const r = this.c.width / this.c.height, sy = Math.min(Math.tan(31 * rad), Math.tan(44 * rad) / r);
    return [sy * r, sy] as const;
  }
  look(dx: number, dy: number) {
    const [sx, sy] = this.fov(), lx = YAW - Math.atan(sx) / rad - 3, ly = Math.atan(sy) / rad;
    this.toYaw = Math.max(-lx, Math.min(lx, this.toYaw + dx));
    this.toPitch = Math.max(DOWN + ly + 3, Math.min(UP - ly - 5, this.toPitch + dy));
    this.wake();
  }
  resize() {
    const d = Math.min(devicePixelRatio, 1.5), w = Math.round(this.c.clientWidth * d), h = Math.round(this.c.clientHeight * d);
    if (!w || (w === this.c.width && h === this.c.height)) return;
    this.c.width = w; this.c.height = h; this.look(0, 0);
  }
  wake() { if (!this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this.tick); } }
  private tick = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000), gl = this.gl; this.last = now;
    const e = 1 - Math.exp(-dt * 7);
    this.yaw += (this.toYaw - this.yaw) * e; this.pitch += (this.toPitch - this.pitch) * e;
    const fading = this.ready && this.fade < 1;
    if (fading) this.fade = Math.min(1, this.fade + dt / 0.6);
    if (this.ready) {
      gl.viewport(0, 0, this.c.width, this.c.height);
      gl.uniform1f(this.u.k, fading ? this.fade * this.fade * (3 - 2 * this.fade) : 0);
      gl.uniform2f(this.u.look, this.yaw * rad, this.pitch * rad);
      gl.uniform2f(this.u.span, ...this.fov());
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (fading && this.fade >= 1) this.settle();
    }
    const moving = Math.abs(this.toYaw - this.yaw) + Math.abs(this.toPitch - this.pitch) > 0.01;
    this.raf = moving || (this.ready && this.fade < 1) ? requestAnimationFrame(this.tick) : 0;
  };
  close() { cancelAnimationFrame(this.raf); this.queue++; this.gl.getExtension("WEBGL_lose_context")?.loseContext(); }
}
