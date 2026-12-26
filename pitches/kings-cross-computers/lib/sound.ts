/* The four drives, made with the browser’s own sound: no files to load. */
export const SOUNDS = [
  { name: "Soft hum", says: "It’s healthy", text: "The motor turns and the arm is quiet. A good day to make a backup." },
  { name: "Click, click, click", says: "The arm is lost", text: "It looks for its place on the disc and can’t find it. Unplug it, each click can do harm." },
  { name: "Buzz, then nothing", says: "It can’t start turning", text: "The motor is stuck, or the heads are stuck to the disc. Please don’t shake it or put it in the freezer." },
  { name: "Scraping", says: "Something touches the disc", text: "This is the bad one. Pull the plug now and bring it in switched off." },
];
const LONG = 3.6;
let ctx: AudioContext | undefined, live: AudioNode | undefined;

/** Plays drive n for a few seconds and returns how long, or stops it. */
export function play(n: number) {
  live?.disconnect(); live = undefined;
  if (n < 0) return 0;
  ctx ??= new AudioContext(); void ctx.resume();
  const rate = ctx.sampleRate, buf = ctx.createBuffer(1, rate * LONG, rate), d = buf.getChannelData(0), wave = (f: number, t: number) => Math.sin(6.2832 * f * t);
  let low = 0, mid = 0;
  for (let i = 0; i < d.length; i++) {
    const t = i / rate, r = Math.random() * 2 - 1; low += (r - low) * 0.04; mid += (r - mid) * 0.35;
    const spin = (0.05 * wave(120, t) + 0.03 * wave(240, t) + low * 0.22) * Math.min(1, t * 2), k = t % 0.62, k2 = (t + 0.5) % 0.62;
    d[i] = n === 0 ? spin
      : n === 1 ? spin * 0.7 + (mid * 0.9 + wave(1900, k) * 0.35) * Math.exp(-k * 90) + (mid * 0.6 + wave(1300, k2) * 0.25) * Math.exp(-k2 * 120)
      : n === 2 ? (Math.sign(wave(94, t)) * 0.07 + wave(188, t) * 0.07 + mid * 0.03) * (t % 1.2 < 0.55 ? 1 : 0) * Math.min(1, (t % 1.2) * 30)
      : spin * 0.6 + (mid - low) * (0.16 + 0.14 * wave(8.2, t) + 0.06 * wave(3.1, t));
    d[i] *= Math.min(1, (LONG - t) * 5);
  }
  const s = ctx.createBufferSource(); s.buffer = buf; s.connect(ctx.destination); s.start(); live = s;
  return LONG;
}
