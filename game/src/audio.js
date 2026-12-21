// audio.js — every sound is synthesised live: rain, ticks, clunks, chimes.
// No audio files, no network. The context wakes on the first real gesture.

let ctx = null;
let master = null;
let rainNodes = null;

export function wakeAudio(enabled) {
  if (!enabled || ctx) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startRain();
}

function startRain() {
  // Filtered noise, swelling slowly: rain on a drowned observatory roof.
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28;
    data[i] = last * 0.5;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const gain = ctx.createGain();
  gain.gain.value = 0.045;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.018;
  lfo.connect(lfoGain).connect(gain.gain);
  src.connect(filter).connect(gain).connect(master);
  src.start();
  lfo.start();
  rainNodes = { src, gain };
}

function tone(freq, dur, type = "sine", vol = 0.16, when = 0, glideTo = null) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noiseBurst(dur, freq, vol = 0.2, when = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t);
}

export const sfx = {
  click() { tone(660, 0.07, "triangle", 0.08); },
  hover() { tone(880, 0.04, "sine", 0.025); },
  pickup() { tone(523, 0.14, "triangle", 0.14); tone(784, 0.2, "triangle", 0.14, 0.08); },
  drawer() { noiseBurst(0.35, 320, 0.22); tone(140, 0.3, "sine", 0.1, 0, 90); },
  screw() { noiseBurst(0.12, 2400, 0.1); noiseBurst(0.12, 2100, 0.1, 0.16); noiseBurst(0.14, 2600, 0.12, 0.32); },
  match() { noiseBurst(0.4, 3800, 0.16); tone(220, 0.5, "sine", 0.05, 0.1, 330); },
  keypad(digit) { tone(520 + Number(digit || 0) * 45, 0.11, "square", 0.05); },
  dial() { tone(300, 0.06, "square", 0.07); noiseBurst(0.05, 1500, 0.08); },
  clockTick() { tone(1200, 0.04, "square", 0.045); },
  unlock() {
    noiseBurst(0.16, 700, 0.26);
    tone(196, 0.35, "triangle", 0.18, 0.05);
    tone(392, 0.4, "triangle", 0.16, 0.14);
    tone(587, 0.55, "triangle", 0.14, 0.24);
  },
  denied() { tone(160, 0.22, "sawtooth", 0.09); tone(138, 0.3, "sawtooth", 0.09, 0.14); },
  chain() { for (let i = 0; i < 6; i++) noiseBurst(0.07, 2600 - i * 220, 0.12, i * 0.09); },
  win() {
    [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, "triangle", 0.16, i * 0.16));
    noiseBurst(1.4, 500, 0.1, 0.2);
  },
  lose() { [330, 262, 196, 147].forEach((f, i) => tone(f, 0.8, "sine", 0.15, i * 0.28)); },
};

export function setRainLevel(level) {
  if (rainNodes && ctx) rainNodes.gain.gain.linearRampToValueAtTime(level, ctx.currentTime + 0.6);
}
