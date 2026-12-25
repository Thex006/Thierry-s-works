import * as THREE from "three";

/* The real mountains above St. Moritz. One unit is one metre: x is east, z is south, y is metres above 2000. The ski run starts at 0, 0. */
const C = [2780440, 1152380], BASE = 2000;
export const SUN = new THREE.Vector3(Math.sin(2.1642) * Math.cos(0.4887), Math.sin(0.4887), -Math.cos(2.1642) * Math.cos(0.4887));
const GRIDS = [{ west: 2777200, north: 1153200, step: 2, size: 8192 }, { west: 2766000, north: 1161000, step: 16, size: 32768 }];
/** The way down (to 194 degrees), and the way across it. */
const HEAD = (194 * Math.PI) / 180, DOWN = [Math.sin(HEAD), -Math.cos(HEAD)], SIDE = [Math.cos(HEAD), Math.sin(HEAD)];
export const LAKE = new THREE.Vector3(778, -209.4, 5328);

const v = <T,>(value: T) => ({ value });
export const world = () => ({ uTime: v(0), uSun: v(SUN), uFlat: v(0), uDraw: v(1), uTracks: v(1), tGrain: v<THREE.Texture | null>(null), tWind: v<THREE.Texture | null>(null), tNum: v<THREE.Texture | null>(null), tWord: v<THREE.Texture | null>(null), tWorn: v<THREE.Texture | null>(null) });
export type World = ReturnType<typeof world>;

type Meta = { parts: [number, number][]; run: number[]; left: number[]; right: number[] };
export type Land = { geo: THREE.BufferGeometry[]; run: (along: number, across: number, out?: THREE.Vector3) => THREE.Vector3 };
export async function load(): Promise<Land> {
  const [meta, buf] = await Promise.all([fetch("/set/land.json").then((r) => r.json() as Promise<Meta>), fetch("/set/land.bin").then((r) => new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer())]);
  let o = 0;
  const geo = meta.parts.map(([n, m], k) => {
    const g = GRIDS[k], X = new Uint16Array(buf, o, n), Y = new Uint16Array(buf, o + n * 2, n), H = new Uint16Array(buf, o + n * 4, n); o += Math.ceil((n * 6) / 4) * 4;
    const p = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { const x = X[i] * g.step, y = Y[i] * g.step; p[i * 3] = g.west + x - C[0]; p[i * 3 + 1] = H[i] / 16 - BASE; p[i * 3 + 2] = C[1] - g.north + y; uv[i * 2] = (x + g.step / 2) / g.size; uv[i * 2 + 1] = (y + g.step / 2) / g.size; }
    const b = [0, 1, 2, 3].map((j) => new Uint8Array(buf, o + j * m, m)), t = new Uint32Array(m); o += m * 4;
    for (let i = 0, last = 0; i < m; i++) { const z = (b[0][i] | (b[1][i] << 8) | (b[2][i] << 16) | (b[3][i] << 24)) >>> 0; last += (z >>> 1) ^ -(z & 1); t[i] = last; }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.BufferAttribute(p, 3)); q.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); q.setIndex(new THREE.BufferAttribute(t, 1)); q.computeVertexNormals();
    return q;
  });
  const smooth = (l: number[], a: number) => { const x = Math.min(l.length - 3, Math.max(1, (a + 60) / 4)), i = Math.floor(x), t = x - i, [p, q, r, s] = [l[i - 1], l[i], l[i + 1], l[i + 2]]; return q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p))); };
  const run = (a: number, c: number, out = new THREE.Vector3()) => { const m = smooth(meta.run, a), l = smooth(meta.left, a), r = smooth(meta.right, a), k = c / 12; return out.set(DOWN[0] * a + SIDE[0] * c, m + (k * (r - l)) / 2 + k * k * ((r + l) / 2 - m), DOWN[1] * a + SIDE[1] * c); };
  return { geo, run };
}

/** Where the two tracks swing, so many metres down: father to one side, son to the other. */
export const swing = (a: number) => 5.2 * Math.sin(a * 0.074) * Math.min(1, Math.max(0, (a - 8) / 60));

const AIR = /* glsl */ `
uniform vec3 uSun; uniform float uTime;
vec3 sky(vec3 d){ float h=max(d.y,0.),s=max(dot(d,uSun),0.); vec3 c=mix(vec3(.30,.50,.84),vec3(.03,.115,.40),1.-exp(-h*3.4)); c=mix(vec3(.62,.76,.94),c,smoothstep(-.03,.2,d.y)); return c+vec3(1.,.88,.7)*(pow(s,5.)*.10+pow(s,50.)*.22+pow(s,1400.)*6.); }
vec3 air(vec3 c,vec3 d,float m,float y){ float f=1.-exp(-m*.000036*exp(-max(y,0.)*.0004)); vec3 a=mix(vec3(.36,.54,.85),vec3(.82,.83,.84),pow(max(dot(normalize(d.xz),normalize(uSun.xz)),0.),4.)*.6); return mix(c,a,f); }
`;
const NOISE = /* glsl */ `
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
`;
const END = `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Snow lies as it does up there: the light is worked out beforehand from the height maps, and everything close by (wind, grains, tracks, shadows of skis) is added here. */
export function mountains(land: Land, maps: THREE.Texture[], u: World, stand: Stand[]) {
  const g = new THREE.Group(), n = stand.length;
  land.geo.forEach((geo, k) => {
    const m = new THREE.ShaderMaterial({
      defines: k === 0 ? { NEAR: 1, SKIS: n } : {},
      uniforms: { ...u, tLit: v(maps[k]), uFoot: v(stand.map((s) => s.foot)), uUp: v(stand.map((s) => s.up)), uRight: v(stand.map((s) => s.right)), uDown: v(new THREE.Vector2(DOWN[0], DOWN[1])), uSide: v(new THREE.Vector2(SIDE[0], SIDE[1])), uLake: v(LAKE) },
      vertexShader: `varying vec3 vW,vN; varying vec2 vU; void main(){ vW=position; vN=normal; vU=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
      fragmentShader: /* glsl */ `${AIR}${NOISE}
uniform sampler2D tLit,tGrain,tWind,tNum; uniform vec2 uDown,uSide; uniform vec3 uLake; uniform float uDraw,uTracks;
#ifdef NEAR
uniform vec3 uFoot[SKIS],uUp[SKIS],uRight[SKIS];
#endif
varying vec3 vW,vN; varying vec2 vU;
void main(){
  vec3 d=vW-cameraPosition; float m=length(d); d/=m; vec3 c=texture2D(tLit,vU).rgb; 
#ifndef NEAR
  if(vW.x>-3230.&&vW.x<4930.&&vW.z>-810.&&vW.z<7360.) discard;
#endif
  c=c*c*1.16;
  float sunny=smoothstep(.22,.62,c.r), snow=smoothstep(.12,.3,c.b);
  // rock and ice keep some detail at any distance
  float rk=smoothstep(.62,1.,c.r/max(c.b,.001))*(1.-smoothstep(.22,.42,c.r));
  if(rk>.01){ float L=log2(max(m,30.)*.011),l=floor(L); vec2 q=vW.xz+vW.y*vec2(.63,.31); vec2 q2=vec2(q.x*.8-q.y*.6,vW.y*1.7); float nz=mix(n2(q*exp2(-l)),n2(q*exp2(-l-1.)),L-l)*.55+mix(n2(q2*exp2(-l)),n2(q2*exp2(-l-1.)),L-l)*.55+n2(q2*exp2(1.-l))*.3-.7; c*=1.+nz*1.35*rk; }
#ifdef NEAR
  vec2 s=vec2(0.); float open=1.,shade=1.; vec3 no=normalize(vN);
  // slopes are taken by hand, so a far pixel can really skip what only shows close by
  vec2 gx=dFdx(vW.xz),gy=dFdy(vW.xz),w1=vec2(0.),w2=vec2(0.); vec3 gr=vec3(.5); if(m<900.) w1=textureGrad(tWind,vW.xz/61.,gx/61.,gy/61.).xy-.5; if(m<160.){ w2=textureGrad(tWind,vW.zx/17.+.3,gx.yx/17.,gy.yx/17.).xy-.5; gr=textureGrad(tGrain,vW.xz/1.7+w1*.2,gx/1.7,gy/1.7).xyz; } float f1=1.-smoothstep(120.,900.,m), f2=1.-smoothstep(25.,160.,m), f3=1.-smoothstep(3.,16.,m);
  s-=w1*vec2(1,-1)*.55*f1+w2*vec2(1,-1)*.34*f2; s-=(gr.xy-.5)*vec2(1,-1)*.5*f3;
  // two tracks down the run, crossing like a plait
  float a=dot(vW.xz,uDown),b=dot(vW.xz,uSide);
  if(uTracks>0.&&a>-30.&&a<700.&&abs(b)<14.){ float px=abs(dot(gx,uSide))+abs(dot(gy,uSide))+(abs(dot(gx,uDown))+abs(dot(gy,uDown)))*.4, grow=clamp((a-8.)/60.,0.,1.),A=5.2*grow,on=smoothstep(-26.,-20.,a)*(1.-smoothstep(655.,690.,a));
    for(int i=0;i<2;i++){ float z=i==0?1.:-1.,t=z*(A*sin(a*.074)+(1.-grow)*.8),k=z*A*.074*cos(a*.074),cs=inversesqrt(1.+k*k),e=(b-t)*cs; vec2 ac=(uSide-uDown*k)*cs; float hw=.27+px*.7;
      float wob=(n2(vec2(a*.9,z*9.))-.5)*.05; e+=wob; float gs=exp(-e*e/(hw*hw)),rim=exp(-pow((abs(e)-hw*1.75)/(hw*.55),2.)); float amp=min(1.,.24/hw)*on;
      s+=ac*(e/hw*gs*.95-sign(e)*(abs(e)-hw*1.75)/(hw*.55)*rim*.3)*amp; open*=1.-.2*gs*amp; float te=(abs(e)-.125)/.05,tg=exp(-te*te)*on*(1.-smoothstep(6.,26.,m)); s+=ac*sign(e)*te*tg*.85+(gr.xy-.5)*vec2(1,-1)*gs*amp*.9*f2; open*=1.-.22*tg; } }
  // the skis standing in the snow: a little hollow round each, and its shadow
  if(m<40.){ for(int i=0;i<SKIS;i++){ vec3 p=vW-uFoot[i]; float r=length(p.xz)+.0001; s-=p.xz/r*exp(-pow((r-.10)/.07,2.))*.55; open*=1.-.45*exp(-r*r/.006);
      vec3 N=cross(uRight[i],uUp[i]); float t=dot(-p,N)/dot(uSun,N); if(t>0.){ vec3 h=p+uSun*t; float y=dot(h,uUp[i]),x=dot(h,uRight[i]),y1=y/1.42,wd=mix(.042,.061,smoothstep(.35,.86,y1)); wd*=sqrt(max(0.,1.-pow(max(0.,(y1-.86)/.14),2.))); float so=.004+t*.0055; shade*=1.-.94*(1.-smoothstep(wd-so,wd+so,abs(x)))*smoothstep(-.02,.0,y)*(1.-smoothstep(1.42-so,1.42+so,y)); } } }
  // the big number on the frozen lake, drawn by skis
  vec2 z=vec2(uLake.x-vW.x,vW.z-uLake.z)/vec2(940.,587.5)+.5;
  if(z.x>0.&&z.x<1.&&z.y>0.&&z.y<1.&&vW.y<-200.){ vec2 zz=vec2(z.x,z.y),k=vec2(-1./940.,1./587.5),zx=gx*k,zy=gy*k; float px=abs(gx.x)+abs(gy.x)+abs(gx.y)+abs(gy.y); 
#define NUM(o) textureGrad(tNum,zz+o,zx,zy).r
    float sd=(NUM(vec2(0.))-.5)*117.5; vec2 e=vec2(2./1024.,0.),gd=vec2(NUM(e.xy)-NUM(-e.xy),NUM(e.yx*1.6)-NUM(-e.yx*1.6)); gd=normalize(gd+1e-5); gd.x=-gd.x;
    float rev=smoothstep(0.,.02,uDraw*1.06-z.x*.86-(1.-z.y)*.14), ins=smoothstep(-1.5,1.,sd)*rev, ph=sd/8.4, e2=(fract(ph)-.5)*8.4, hw=1.15+px*.45, gs=exp(-e2*e2/(hw*hw)), amp=min(1.,1.5/hw)*ins; s+=gd*e2/hw*gs*2.6*amp; open*=1.-(.34*gs*amp+.13*ins); }
  float base=max(dot(no,uSun),.12),now=max(dot(normalize(no-vec3(s.x,0.,s.y)),uSun),0.);
  vec3 amb=c*vec3(.155,.215,.335); c=mix(c,amb*open+(c-amb)*min(now/base,1.4)*mix(open,1.,.4)*shade,sunny*snow); c*=mix(open,1.,sunny*snow);
  c*=mix(1.,.90+.2*gr.z,f3*.6);
  // glitter
  if(m<60.){ float gl=floor(log2(max(m,.6))),ce=.0042*exp2(gl); vec2 cp=floor(vW.xz/ce); float hs=h2(cp+floor(d.xz*70.)*7.); c+=vec3(1.,.97,.9)*step(.9977,hs)*sunny*snow*shade*(1.-smoothstep(14.,60.,m))*.9*step(length(fract(vW.xz/ce)-.5),.4); }
#endif
  c=air(c,d,m,vW.y); gl_FragColor=vec4(c,1.);${END}`,
    });
    const o = new THREE.Mesh(geo, m); o.frustumCulled = false; g.add(o);
  });
  return g;
}
export function heaven(u: World) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...u }, vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`, fragmentShader: `${AIR}${NOISE} varying vec3 vD; void main(){ vec3 d=normalize(vD); vec3 c=sky(d); vec2 p=d.xz/(d.y+.16)*vec2(1.3,.5)+vec2(d.x,-d.z)*.3; float k=n2(p*1.6)*.5+n2(p*3.7+4.)*.27+n2(p*vec2(9.,5.)+9.)*.15+n2(p*vec2(23.,9.))*.08; k=smoothstep(.5,.86,k)*smoothstep(.02,.12,d.y)*(1.-smoothstep(.25,.5,d.y)); c=mix(c,vec3(.86,.9,.97),k*.45); gl_FragColor=vec4(c,1.);${END}` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m); o.frustumCulled = false; o.renderOrder = 5; return o;
}

/* ---- Skis. A ski stands along y with its base to +z, tail at 0, tip at LONG. ---- */
export const LONG = 1.7;
export type Stand = { foot: THREE.Vector3; up: THREE.Vector3; right: THREE.Vector3 };
const mixn = (a: number, b: number, t: number) => a + (b - a) * t, step3 = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const half = (y: number) => { const s = y / LONG; let w = s < 0.45 ? mixn(0.054, 0.0355, step3(0, 0.45, s)) : mixn(0.0355, 0.0615, step3(0.45, 0.9, s)); if (s > 0.9) w *= Math.sqrt(Math.max(0, 1 - ((s - 0.9) / 0.1) ** 2.3)); if (s < 0.012) w *= 0.72 + 0.28 * Math.sqrt(s / 0.012); return w; };
const bow = (y: number) => { const s = y / LONG; return -0.075 * Math.max(0, (s - 0.84) / 0.16) ** 1.9 - 0.012 * Math.max(0, (0.05 - s) / 0.05) ** 2 - 0.004 * Math.sin(Math.min(1, s / 0.84) * Math.PI); };
const thick = (y: number) => { const s = y / LONG; return s < 0.45 ? mixn(0.007, 0.0155, step3(0, 0.45, s)) : mixn(0.0155, 0.0052, step3(0.45, 0.88, s)); };

/** One mesh for many skis: every corner knows its place across and along the ski, which side it is on and which ski it belongs to. */
export function skis(list: { id: number; at: THREE.Matrix4 }[]) {
  const N = 150, pos: number[] = [], nor: number[] = [], how: number[] = [], idx: number[] = [], p = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const { id, at } of list) {
    nm.getNormalMatrix(at);
    const ys = Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return LONG * (t < 0.8 ? (t / 0.8) * 0.9 : 1 - 0.1 * (1 - (t - 0.8) / 0.2) ** 2); });
    const strip = (a: (y: number) => [number, number], b: (y: number) => [number, number], f: (y: number) => [number, number, number], side: number) => {
      const o = pos.length / 3;
      for (const y of ys) for (const g of [a, b]) { const [x, z] = g(y); pos.push(...p.set(x, y, z).applyMatrix4(at).toArray()); nor.push(...n.set(...f(y)).applyMatrix3(nm).normalize().toArray()); how.push(x, y, side, id); }
      for (let i = 0; i < N; i++) { const k = o + i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    };
    const dz = (y: number) => (bow(y + 0.001) - bow(y - 0.001)) / 0.002, dt = (y: number) => (bow(y + 0.001) - thick(y + 0.001) - bow(y - 0.001) + thick(y - 0.001)) / 0.002, c = 0.004;
    strip((y) => [-half(y), bow(y)], (y) => [half(y), bow(y)], (y) => [0, -dz(y), 1], 0);
    strip((y) => [half(y), bow(y)], (y) => [half(y), bow(y) - thick(y) + c * 0.6], () => [1, 0, 0], 1); strip((y) => [-half(y), bow(y) - thick(y) + c * 0.6], (y) => [-half(y), bow(y)], () => [-1, 0, 0], 1);
    strip((y) => [half(y), bow(y) - thick(y) + c * 0.6], (y) => [Math.max(0, half(y) - c), bow(y) - thick(y)], () => [0.6, 0, -0.8], 2); strip((y) => [-Math.max(0, half(y) - c), bow(y) - thick(y)], (y) => [-half(y), bow(y) - thick(y) + c * 0.6], () => [-0.6, 0, -0.8], 2);
    strip((y) => [Math.max(0, half(y) - c), bow(y) - thick(y)], (y) => [-Math.max(0, half(y) - c), bow(y) - thick(y)], (y) => [0, dt(y), -1], 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("how", new THREE.Float32BufferAttribute(how, 4)); g.setIndex(idx);
  return g;
}

/** What a ski is made of: running base, steel edges, side wall, printed top. The first one is worn, then ground, waxed and polished until it is a mirror. */
export function skiCloth(u: World) {
  const own = { uGrind: v(-1), uWax: v(-1), uMirror: v(-1), uPortal: v(0), tView: v<THREE.Texture | null>(null), uSize: v(new THREE.Vector2(1, 1)) };
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, own);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 how; varying vec4 vH; varying vec3 vWp;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvH=how; vWp=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", /* glsl */ `#include <common>
varying vec4 vH; varying vec3 vWp; uniform sampler2D tWord,tWorn,tView; uniform float uGrind,uWax,uMirror,uPortal,uTime; uniform vec2 uSize; ${NOISE}
const vec3 PINK=vec3(1.,.035,.24),TURQ=vec3(0.,.52,.5),YELL=vec3(1.,.72,.02),VIOL=vec3(.13,.03,.62),ORAN=vec3(1.,.16,.015),WHIT=vec3(.86);
float half_(float y){ float s=y/1.7,w=s<.45?mix(.054,.0355,smoothstep(0.,.45,s)):mix(.0355,.0615,smoothstep(.45,.9,s)); if(s>.9)w*=sqrt(max(0.,1.-pow((s-.9)/.1,2.3))); return w; }
float line(float x,float a){ float w=fwidth(x); return smoothstep(-w,w,x-a); }
float word(vec2 p){ float s=texture2D(tWord,p).r,w=fwidth(s)*.7; return (p.x<0.||p.x>1.||p.y<0.||p.y>1.)?0.:smoothstep(.5-w,.5+w,s); }
vec3 print(float id,float x,float y){
  if(id<.5){ vec3 c=vec3(.012,.012,.015); c=mix(c,PINK,word(vec2((y-.63)/.564,.5-x/.0705))); c=mix(c,YELL,line(.012-abs(y-1.3),0.)); c=mix(c,TURQ,line(.007-abs(y-1.33),0.)); c=mix(PINK,c,line(abs(y-.575),.006)); return c; }
  if(id<1.5){ vec3 c=TURQ; float z=abs(fract(y*2.4)-.5)*2.; c=mix(c,YELL,line(.028+.05*z-abs(x*.8+.01),.04)); c=mix(c,VIOL,line(y+x*2.2,1.22)*(1.-line(y+x*2.2,1.34))); c=mix(c,PINK,line(y+x*2.2,1.37)*(1.-line(y+x*2.2,1.41))); return c; }
  if(id<2.5){ vec3 c=YELL; float z=y*5.+sign(x)*x*30.; c=mix(c,PINK,line(fract(z*.5)*2.,1.)*line(y,.55)*(1.-line(y,1.18))); c=mix(c,VIOL,line(y,1.3)*(1.-line(y,1.36))); return c; }
  if(id<3.5){ vec3 c=PINK; c=mix(c,vec3(.02,.015,.05),line(y-x*3.,1.05)); c=mix(c,YELL,line(y-x*3.,1.01)*(1.-line(y-x*3.,1.05))); c=mix(c,TURQ,line(fract(y*7.-x*14.),.62)*line(y,.5)*(1.-line(y,.82))); return c; }
  if(id<4.5){ vec3 c=VIOL; c=mix(c,TURQ,line(sin(y*17.)*.02-x,0.)); c=mix(c,YELL,line(.0045-abs(sin(y*17.)*.02-x),0.)); return c; }
  if(id<5.5){ vec3 c=WHIT; float z=y*3.4+x*9.; c=mix(c,ORAN,line(fract(z),.5)*line(y,.6)*(1.-line(y,1.3))); c=mix(c,VIOL,line(y,1.36)*(1.-line(y,1.47))); return c; }
  // the pair you ride on, seen from above
  vec3 c=PINK; float z=y-abs(x)*1.4; c=mix(c,YELL,line(z,1.28)*(1.-line(z,1.36))); c=mix(c,TURQ,line(z,1.36)*(1.-line(z,1.40))); c=mix(c,VIOL,line(z,1.40)); c=mix(c,WHIT,word(vec2((y-.80)/.46,.5+x/.0575))); return c; }`)
      .replace("#include <map_fragment>", /* glsl */ `
float x=vH.x,y=vH.y,id=floor(vH.w+.5),hw=half_(y),ed=hw-abs(x),old=0.,wax=0.,mir=0.,rough=.3,metal=0.,open=1.; vec3 bump=vec3(0.),glow=vec3(0.); float close=1.-smoothstep(.6,3.,length(cameraPosition-vWp));
if(vH.z<.5){ // running base
  vec3 t=texture2D(tWorn,vec2(y/.46,x/.115+id*.37)).rgb, t2=texture2D(tWorn,vec2(y/.21+.4,x/.05+id*.2)).rgb; vec2 e=vec2(1./512.,1./256.); float gx=texture2D(tWorn,vec2(y/.46,x/.115+id*.37+e.y)).r-texture2D(tWorn,vec2(y/.46,x/.115+id*.37-e.y)).r;
  bool me=id<.5; old=me?smoothstep(uGrind-.003,uGrind+.003,y):.22; if(me){ wax=smoothstep(-.02,.0,uWax-y+(n2(vec2(x*90.,2.))-.5)*.05*step(.0,uWax)); mir=smoothstep(-.03,.03,uMirror-y+x*.35); }
  vec3 c=print(id,x,y); if(me){ float sd=texture2D(tWord,vec2((y-.63)/.564,.5-x/.0705)).r; c*=1.-.45*close*exp(-pow((sd-.5)/.035,2.)); } c*=1.+(t2.g-.5)*.9*close*(1.-mir); float dry=smoothstep(.028,.0,ed+(t.b-.5)*.03)*.8+smoothstep(.5,.85,t.b)*.45; c=mix(c,vec3(.42,.41,.40),old*clamp(dry,0.,1.)*.55); c=mix(c,vec3(.5),old*t.r*.6); c*=1.-old*.25*(1.-t.g);
  rough=mix(me?.24:.2,.55,old*(me?1.:.7)); bump.x+=gx*2.2*old*close+(t2.g-.5)*(me?.30:.12)*mix(.6,1.,old)*close*(1.-mir);
  // steel edge, rusty until it is ground
  float st=line(.0024-ed,0.); vec3 rust=mix(vec3(.10,.028,.008),vec3(.42,.13,.03),t2.b)*(.6+.8*t.b); float ru=old*smoothstep(.30,.58,t.b+t2.b*.3); vec3 steel=vec3(.62,.63,.65)*(.8+.4*n2(vec2(y*2600.,x*400.))*close); if(id<5.5){ c=mix(c,mix(steel,rust,ru),st); metal=st*(1.-ru)*.95; if(me){ float hot=exp(-pow((y-uGrind)/.004,2.))*step(.35,uGrind)*step(uGrind,1.49); glow+=vec3(1.,.30,.05)*hot*(.25+2.5*exp(-ed*ed/.00004)); glow+=vec3(1.,.34,.07)*.35*exp(-pow((y-uGrind)/.03,2.))*exp(-ed/.012)*step(.35,uGrind)*step(uGrind,1.49); } rough=mix(rough,mix(.26,.85,ru),st); bump*=1.-st; }
  // warm wax runs over it, then sets
  float film=wax*(1.-mir)*(1.-st*.6); c=mix(c,c*.6+vec3(.30,.035,.10),film*.62); rough=mix(rough,.07,film); bump+=film*vec3((n2(vec2(x*160.,y*26.))-.5)*.5+(n2(vec2(x*60.,y*9.))-.5)*.5,(n2(vec2(x*50.+7.,y*34.))-.5)*.35,0.);
  float lip=exp(-pow((uWax-y-.004)/.007,2.))*wax*step(uWax,1.7); bump.y+=lip*.5; bump.x+=film*sin(x*55.+n2(vec2(y*7.,1.))*3.)*.10; rough=mix(rough,.05,mir); c=mix(c,c*.8,mir); diffuseColor.rgb=c; }
else if(vH.z<1.5){ diffuseColor.rgb=id>5.5?VIOL*.6:vec3(.03); rough=.4; }
else { diffuseColor.rgb=id>5.5?print(id,x,y):vec3(.05,.05,.07); rough=.22; float gr=n2(vec2(x*900.,y*500.)); rough+=gr*.06; if(id>5.5){ float dst=smoothstep(.62,.9,n2(vec2(x*70.,y*26.))+smoothstep(.02,.0,ed)*.25)*.85; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),dst); rough=mix(rough,.9,dst); } }
if(id<5.5) open=smoothstep(.22,.55,y)*.55+.45;`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor = rough;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = metal;")
      .replace("#include <normal_fragment_maps>", "{ vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); vec2 a=dFdx(vH.xy),b=dFdy(vH.xy); vec3 X=normalize(dx*b.y-dy*a.y),Y=normalize(-dx*b.x+dy*a.x); float dt=sign(a.x*b.y-a.y*b.x); normal=normalize(normal-(X*bump.x+Y*bump.y)*dt); }")
      .replace("#include <aomap_fragment>", "reflectedLight.indirectDiffuse*=open; reflectedLight.indirectSpecular*=mix(open,1.,.3)*(vH.z<.5&&vH.w<.5?1.+(1.-metal)*(.9*(1.-old)+1.7*wax):vH.z<.5?1.7:1.); reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(2.2));")
      .replace("#include <opaque_fragment>", `outgoingLight+=glow; if(vH.z<.5&&id<.5&&uPortal>0.){ vec2 sc=gl_FragCoord.xy/uSize; sc.y+=(1.-uPortal)*.06*x/.05; vec3 far=texture2D(tView,clamp(sc,0.,1.)).rgb; float k=mir*uPortal; outgoingLight=mix(outgoingLight,far*(.55+.45*smoothstep(.3,1.,uPortal))+outgoingLight*.35*(1.-smoothstep(.4,1.,uPortal)),clamp(k*1.6,0.,1.)); }
#include <opaque_fragment>`);
  };
  return { m, own };
}

/* ---- Small things that fly. ---- */
function many(n: number, mat: THREE.ShaderMaterial, seed = 7) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = n;
  let k = seed; const r = () => ((k = (k * 16807) % 2147483647) / 2147483647);
  g.setAttribute("rnd", new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, r), 4));
  const o = new THREE.Mesh(g, mat); o.frustumCulled = false; o.renderOrder = 8; return o;
}
/** Snow in the air. It stays where it is while you rush past. */
export function drift(u: World) {
  const own = { uBox: v(9), uAmount: v(1), uRush: v(new THREE.Vector3()) };
  return Object.assign(many(420, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...u, ...own }, vertexShader: /* glsl */ `attribute vec4 rnd; uniform float uTime,uBox; uniform vec3 uRush; varying vec2 vQ; varying float vA;
void main(){ vec3 b=vec3(uBox,uBox*.6,uBox),p=rnd.xyz*b*7.+uTime*vec3(.25,-.22,.15)+.25*vec3(sin(uTime*.7+rnd.w*40.),0.,cos(uTime*.6+rnd.x*40.)); p=mod(p-cameraPosition,b)-b*.5; vec4 a=vec4(mat3(viewMatrix)*p,1.),z=vec4(mat3(viewMatrix)*(p+uRush),1.); vec2 k=z.xy/max(.1,-z.z)-a.xy/max(.1,-a.z); float l=length(k),r=.0035+.006*rnd.w*rnd.w; vec2 t=l>.0001?k/l:vec2(1.,0.); a.xy+=t*position.x*(r+min(l*-a.z*.5,.12))+vec2(-t.y,t.x)*position.y*r; vQ=position.xy; vA=smoothstep(.25,.8,-a.z)*(1.-smoothstep(uBox*.36,uBox*.5,length(p)))*(.35+.65*rnd.x); gl_Position=projectionMatrix*a; }`, fragmentShader: `varying vec2 vQ; varying float vA; uniform float uAmount; void main(){ gl_FragColor=vec4(vec3(.97,.98,1.),exp(-dot(vQ,vQ)*2.6)*vA*uAmount);${END}` })), { u: own });
}
/** The snow a ski throws up in a turn. */
export function spray(u: World) {
  const own = { uFrom: v(new THREE.Vector3()), uOut: v(new THREE.Vector3()), uBack: v(new THREE.Vector3()), uPower: v(0) };
  return Object.assign(many(620, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...u, ...own }, vertexShader: /* glsl */ `attribute vec4 rnd; uniform float uTime,uPower; uniform vec3 uFrom,uOut,uBack; varying vec2 vQ; varying float vA;
void main(){ float t=fract(uTime*(.9+rnd.w*.7)+rnd.x*7.); vec3 w=uFrom+uBack*(rnd.y*1.15-.35)+uOut*(.05+t*(1.3+1.9*rnd.z))*uPower+uBack*t*1.6+vec3(0.,(t*(1.1+1.8*rnd.x)-t*t*1.7)*uPower,0.); vec4 a=viewMatrix*vec4(w,1.); float big=step(.8,rnd.z); float r=mix(.004+.012*rnd.w,.05+.22*t,big)*sqrt(uPower); a.xy+=position.xy*r; vQ=position.xy; vA=(1.-t)*smoothstep(0.,.08,t)*uPower*smoothstep(.1,.5,-a.z)*mix(.85,.13,big); gl_Position=projectionMatrix*a; }`, fragmentShader: `varying vec2 vQ; varying float vA; void main(){ gl_FragColor=vec4(vec3(.93,.95,.99),exp(-dot(vQ,vQ)*2.2)*vA);${END}` }), 99), { u: own });
}
/** Sparks where the wheel meets the steel edge. */
export function sparks(u: World) {
  const own = { uAt: v(new THREE.Vector3()), uX: v(new THREE.Vector3()), uY: v(new THREE.Vector3()), uZ: v(new THREE.Vector3()), uOn: v(0) };
  return Object.assign(many(420, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...u, ...own }, vertexShader: /* glsl */ `attribute vec4 rnd; uniform float uTime,uOn; uniform vec3 uAt,uX,uY,uZ; varying vec2 vQ; varying float vA;
vec3 at(float t,vec3 s,vec3 dir){ return s+dir*t*(1.-t*.35)+vec3(0.,-.55*t*t,0.); }
void main(){ float life=.16+.30*rnd.w,t=fract(uTime/life*.55+rnd.x*13.),sd=rnd.y>.5?1.:-1.; float g=fract(rnd.z*17.); vec3 s=uAt+uX*sd*.040+uY*(rnd.z-.5)*.012, dir=(uX*sd*(-.45+1.1*g)+uZ*(.12+.6*rnd.w)+uY*(-1.+1.25*fract(rnd.x*31.)))*(.35+.8*rnd.y); float a0=t*life,a1=max(0.,a0-.011); vec4 p=viewMatrix*vec4(at(a0,s,dir),1.),q=viewMatrix*vec4(at(a1,s,dir),1.); vec2 k=p.xy-q.xy; float l=length(k)+1e-5; k/=l; float w=.00034*(1.25-t*.8); vec4 a=mix(q,p,position.x*.5+.5); a.xy+=vec2(-k.y,k.x)*position.y*w+k*position.x*w; vQ=position.xy; vA=(1.-t)*uOn*step(fract(rnd.w*7.),uOn); gl_Position=projectionMatrix*a; }`, fragmentShader: `varying vec2 vQ; varying float vA; void main(){ vec3 c=mix(vec3(1.,.20,.01),vec3(1.7,.95,.38),vA*(1.-abs(vQ.y))); gl_FragColor=vec4(c,smoothstep(0.,.35,vA)*(1.-vQ.y*vQ.y)*(.55+.45*vQ.x));${END}` }), 31), { u: own });
}
