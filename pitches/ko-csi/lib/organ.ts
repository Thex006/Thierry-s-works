/** The exhaust organ: eight notes, one for each length of pipe. Shared by the keys on the page and the pipes in the film. */
export const NOTES = [["Dó", 0], ["Ré", 2], ["Mi", 4], ["Fá", 5], ["Szó", 7], ["Lá", 9], ["Ti", 11], ["Dó", 12]] as const;
/** When each note was last played, in seconds of performance.now(), and for how long. */
export const hit = NOTES.map(() => ({ at: -99, long: 0 }));
export const heat = (i: number, now: number) => { const t = now - hit[i].at; return t < 0 ? 0 : Math.min(1, t / 0.04) * Math.min(1, Math.max(0, (hit[i].long + 0.35 - t) / 0.35)); };
/** "Boci, boci tarka", a Hungarian nursery rhyme: note and length in beats. */
export const TUNE: [number, number][] = [[0, 1], [2, 1], [0, 1], [2, 1], [4, 2], [4, 2], [0, 1], [2, 1], [0, 1], [2, 1], [4, 2], [4, 2], [7, 1], [6, 1], [5, 1], [4, 1], [3, 2], [5, 2], [4, 1], [3, 1], [2, 1], [1, 1], [0, 2], [0, 2]];
export const BEAT = 0.27;

let ctx: AudioContext | null = null, out: AudioNode;
const made = new Map<string, AudioBuffer>();
/** One note the way an engine makes it: a row of uneven bangs, fast enough to become a tone. Worked out here, there is no sound file. */
function voice(a: AudioContext, f: number, long: number) {
  const key = `${f.toFixed(1)}-${long.toFixed(2)}`, old = made.get(key); if (old) return old;
  const sr = a.sampleRate, n = Math.floor(sr * (long + 0.3)), b = a.createBuffer(1, n, sr), d = b.getChannelData(0), fire = [1, 0.78, 0.92, 0.7]; let ph = 0, k = 0, x = 0, low = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, g = f * (1 - 0.3 * Math.exp(-t * 30)); ph += g / sr; x += 1 / sr; if (ph >= 1) { ph -= 1; k++; x = 0; }
    const w = 2 * Math.PI * x * f, s = fire[k & 3] * (Math.exp(-x * f * 2.6) * Math.sin(w * 2) + 0.6 * Math.exp(-x * f * 4) * Math.sin(w * 3.02) + 0.35 * Math.exp(-x * f * 6) * Math.sin(w * 6.1)) + 0.22 * (Math.random() * 2 - 1) * Math.exp(-x * f * 3.5);
    low += (s - low) * 0.42; d[i] = Math.tanh(low * 1.7) * Math.min(1, t / 0.015) * Math.min(1, Math.max(0, (long + 0.28 - t) / 0.28));
  }
  made.set(key, b); return b;
}
export function sound(i: number, long = 0.55, after = 0) {
  if (!ctx) { ctx = new AudioContext(); const c = ctx.createDynamicsCompressor(), g = ctx.createGain(); g.gain.value = 0.5; g.connect(c); c.connect(ctx.destination); out = g; }
  void ctx.resume(); const s = ctx.createBufferSource(); s.buffer = voice(ctx, 130.8 * 2 ** (NOTES[i][1] / 12), long); s.connect(out); s.start(ctx.currentTime + after);
  setTimeout(() => { hit[i] = { at: performance.now() / 1000, long }; dispatchEvent(new CustomEvent("pipe", { detail: i })); }, after * 1000);
  return s;
}
