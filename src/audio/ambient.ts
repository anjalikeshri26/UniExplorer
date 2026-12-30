/**
 * Generated space soundscape (no audio files): a slowly breathing low drone
 * plus "whoosh" swooshes for camera flights. Everything is built with Web Audio.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let nodes: AudioScheduledSourceNode[] = [];
let enabled = false;

function noiseBuffer(ac: AudioContext, seconds = 2) {
  const buf = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    last = (last + 0.02 * w) / 1.02; // brown-ish noise
    d[i] = last * 3.5;
  }
  return buf;
}

export function startAmbient() {
  if (enabled) return;
  enabled = true;
  ctx = ctx ?? new AudioContext();
  void ctx.resume();
  master = ctx.createGain();
  master.gain.value = 0;
  master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 3);
  master.connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  filter.Q.value = 6;
  filter.connect(master);

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.05;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 220;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  nodes.push(lfo);

  [55, 82.41, 110.3, 164.8].forEach((f, i) => {
    const o = ctx!.createOscillator();
    o.type = i % 2 ? "triangle" : "sine";
    o.frequency.value = f;
    o.detune.value = (Math.random() - 0.5) * 12;
    const g = ctx!.createGain();
    g.gain.value = 0.05 / (i + 1);
    o.connect(g).connect(filter);
    o.start();
    nodes.push(o);
  });

  const n = ctx.createBufferSource();
  n.buffer = noiseBuffer(ctx, 4);
  n.loop = true;
  const nf = ctx.createBiquadFilter();
  nf.type = "bandpass";
  nf.frequency.value = 300;
  const ng = ctx.createGain();
  ng.gain.value = 0.025;
  n.connect(nf).connect(ng).connect(master);
  n.start();
  nodes.push(n);
}

export function stopAmbient() {
  if (!enabled || !ctx || !master) return;
  enabled = false;
  const m = master;
  const old = nodes;
  nodes = [];
  m.gain.cancelScheduledValues(ctx.currentTime);
  m.gain.setValueAtTime(m.gain.value, ctx.currentTime);
  m.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
  setTimeout(() => {
    old.forEach((o) => o.stop());
    m.disconnect();
  }, 900);
}

/** A filtered-noise swoosh, played when the camera flies somewhere. */
export function whoosh(duration = 1.8) {
  if (!enabled || !ctx || !master) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, duration + 0.2);
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 1.2;
  f.frequency.setValueAtTime(180, t);
  f.frequency.exponentialRampToValueAtTime(1800, t + duration * 0.55);
  f.frequency.exponentialRampToValueAtTime(220, t + duration);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.35, t + duration * 0.5);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.stop(t + duration + 0.1);
}
