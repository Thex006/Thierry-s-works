/** The 1920 recording, and the crackle of a worn record on top of it. Nothing is loaded or played before the visitor asks. */
export const GRADES = 6;
//            crackles a second, loud pops a second, hiss, music kept above (Hz), jumps
const WEAR = [[0, 0, 0, 9000, 0], [1.2, 0, 0.0012, 9000, 0], [7, 0.12, 0.0035, 7600, 0], [26, 0.7, 0.008, 5600, 0], [70, 2.2, 0.016, 3900, 0], [160, 5, 0.03, 2600, 1]];
type Deck = { ctx: AudioContext; out: GainNode; low: BiquadFilterNode; music: AudioBuffer; dirt: AudioBuffer[]; src?: AudioBufferSourceNode; noise?: AudioBufferSourceNode; hop?: ReturnType<typeof setInterval> };
let deck: Promise<Deck> | null = null, playing = false, level = 1;
const heard = new Set<(on: boolean) => void>();
export const listen = (f: (on: boolean) => void) => { heard.add(f); f(playing); return () => { heard.delete(f); }; };

function crackle(ctx: AudioContext, g: number) {
  const [small, big, hiss] = WEAR[g], r = ctx.sampleRate, n = r * 5, b = ctx.createBuffer(1, n, r), d = b.getChannelData(0); let last = 0;
  for (let i = 0; i < n; i++) { last = last * 0.6 + (Math.random() * 2 - 1) * 0.4; d[i] = last * hiss * 2; }
  const click = (loud: number, long: number) => { const at = Math.floor(Math.random() * (n - long)), s = Math.random() < 0.5 ? -1 : 1; for (let i = 0; i < long; i++) d[at + i] += s * loud * Math.exp((-i / long) * 5) * Math.cos(i * 0.55); };
  for (let i = 0; i < small * 5; i++) click(0.02 + Math.random() ** 3 * 0.16, 20 + Math.random() * 50); for (let i = 0; i < big * 5; i++) click(0.25 + Math.random() * 0.3, 120 + Math.random() * 260);
  return b;
}
async function open(): Promise<Deck> {
  const ctx = new AudioContext(), music = await ctx.decodeAudioData(await (await fetch("/set/zene.mp3")).arrayBuffer()), out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = "lowpass"; low.connect(out); out.connect(ctx.destination); out.gain.value = 0;
  return { ctx, out, low, music, dirt: WEAR.map((_, g) => crackle(ctx, g)) };
}
function dress(d: Deck) {
  d.low.frequency.setTargetAtTime(WEAR[level][3], d.ctx.currentTime, 0.05); d.noise?.stop(); const n = d.ctx.createBufferSource(); n.buffer = d.dirt[level]; n.loop = true; n.connect(d.out); n.start(); d.noise = n;
  if (d.hop) clearInterval(d.hop); d.hop = undefined; if (WEAR[level][4]) d.hop = setInterval(() => spin(d, Math.random() * 40), 1800); // the needle jumps: 1.8 seconds is one turn
}
function spin(d: Deck, from: number) { d.src?.stop(); const s = d.ctx.createBufferSource(); s.buffer = d.music; s.loop = true; s.connect(d.low); s.start(0, from); d.src = s; }
export async function play(grade = level) {
  level = grade; playing = true; heard.forEach((f) => f(true));
  try { deck ??= open(); const d = await deck; await d.ctx.resume(); if (!playing) return; if (!d.src) spin(d, 0); dress(d); d.out.gain.setTargetAtTime(0.85, d.ctx.currentTime, 0.15); } catch { deck = null; playing = false; heard.forEach((f) => f(false)); }
}
export async function stop() { playing = false; heard.forEach((f) => f(false)); const d = await deck; if (!d || playing) return; d.out.gain.setTargetAtTime(0, d.ctx.currentTime, 0.08); if (d.hop) clearInterval(d.hop); d.hop = undefined; setTimeout(() => { if (!playing) d.ctx.suspend(); }, 400); }
/** Changes how worn the record is, without starting it. */
export async function wear(grade: number) { level = grade; if (playing) play(grade); }
