/** The four strings, thick to thin. */
export const STRINGS = [["G", 196], ["D", 293.66], ["A", 440], ["E", 659.26]] as const;

let ctx: AudioContext | null = null, stop: (() => void) | null = null;

/** Plays one string, plucked or bowed. Nothing is recorded: the pluck is a burst of noise that goes round and round and softens, as a string does. */
export function play(hz: number, bowed: boolean) {
  ctx ??= new AudioContext(); void ctx.resume(); stop?.();
  const c = ctx, t = c.currentTime, rate = c.sampleRate, out = c.createGain(), len = bowed ? 3.4 : 2.6; out.gain.value = bowed ? 0.16 : 0.55;
  const body = [[280, 5], [460, 4], [2600, -9]].map(([f, g]) => { const b = c.createBiquadFilter(); b.type = "peaking"; b.frequency.value = f; b.Q.value = 1.4; b.gain.value = g; return b; });
  body.reduce<AudioNode>((a, b) => a.connect(b), out).connect(c.destination);
  let src: AudioScheduledSourceNode;
  if (bowed) {
    const o = c.createOscillator(), low = c.createBiquadFilter(), env = c.createGain(), wob = c.createOscillator(), deep = c.createGain();
    o.type = "sawtooth"; o.frequency.value = hz; low.type = "lowpass"; low.frequency.value = Math.min(hz * 7, 4200); wob.frequency.value = 5.4; deep.gain.setValueAtTime(0, t + 0.6); deep.gain.linearRampToValueAtTime(hz * 0.003, t + 1.4); wob.connect(deep).connect(o.frequency); wob.start(); wob.stop(t + len);
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + 0.18); env.gain.setValueAtTime(1, t + len - 0.5); env.gain.linearRampToValueAtTime(0, t + len); o.connect(low).connect(env).connect(out); src = o; o.start(); o.stop(t + len);
  } else {
    const n = Math.floor(rate * len), b = c.createBuffer(1, n, rate), d = b.getChannelData(0), period = rate / hz + 0.5, k = Math.floor(period), part = period - k, ring = new Float32Array(k + 2); let last = 0;
    for (let i = 0; i < k + 2; i++) { last = last * 0.45 + (Math.random() * 2 - 1) * 0.55; ring[i] = last * (i / k < 0.12 ? 0.3 : 1); }
    for (let i = 0; i < n; i++) { const at = (j: number) => ring[(((i - j) % (k + 2)) + k + 2) % (k + 2)], x = i < k + 2 ? ring[i] : 0.4982 * (at(k) * (1 - part) + at(k + 1) * part + (at(k - 1) * (1 - part) + at(k) * part)); ring[i % (k + 2)] = x; d[i] = x * Math.min(1, (n - i) / (rate * 0.3)); }
    const s = c.createBufferSource(); s.buffer = b; s.connect(out); s.start(); src = s;
  }
  stop = () => { out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(0, c.currentTime, 0.03); src.stop(c.currentTime + 0.2); };
}
