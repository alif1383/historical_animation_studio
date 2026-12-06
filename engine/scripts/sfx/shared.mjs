import fs from 'node:fs';
import path from 'node:path';

export const SAMPLE_RATE = 44100;

let rngState = 0x19171944;

export function resetSeed(seed = 0x19171944) {
  rngState = seed >>> 0;
}

export function rand() {
  rngState = (rngState * 1664525 + 1013904223) >>> 0;
  return rngState / 0x100000000;
}

export function whiteNoise() {
  return rand() * 2 - 1;
}

export function writeWav(filePath, samples, targetPeak = 0.88) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > peak) peak = a;
  }
  const scale = (32767 * targetPeak) / Math.max(peak, 1e-6);
  const dataSize = samples.length * 2;
  const buf = Buffer.alloc(44 + dataSize);

  buf.write('RIFF', 0, 4, 'ascii');
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8, 4, 'ascii');
  buf.write('fmt ', 12, 4, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM = 1
  buf.writeUInt16LE(1, 22); // Mono = 1
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 4, 'ascii');
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(
      -32768,
      Math.min(32767, Math.round(samples[i] * scale))
    );
    buf.writeInt16LE(clamped, 44 + i * 2);
  }
  fs.writeFileSync(filePath, buf);
  return filePath;
}

export const NOTE_FREQS = {
  D2: 73.42, E2: 82.41, F2: 87.31, Fs2: 92.5, G2: 98.0, Ab2: 103.83, A2: 110.0, Bb2: 116.54, B2: 123.47, C3: 130.81,
  Cs3: 138.59, D3: 146.83, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Gs3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Cs4: 277.18, D4: 293.66, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0,
};

export function addSubPulse(out, startSec, freq, durSec, amp = 0.25) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor(durSec * SAMPLE_RATE);
  if (startIdx >= out.length || totalSamples <= 0) return;

  const maxIdx = Math.min(out.length, startIdx + totalSamples);
  for (let idx = startIdx; idx < maxIdx; idx++) {
    const t = (idx - startIdx) / SAMPLE_RATE;
    const attack = t < 0.015 ? t / 0.015 : 1.0;
    const decay = Math.exp(-t * (2.8 / Math.max(0.15, durSec)));
    const w = 2 * Math.PI * freq * t;
    const sig = Math.sin(w) * 0.78 + Math.sin(2 * w) * 0.18 + Math.sin(3 * w) * 0.04;
    out[idx] += sig * attack * decay * amp;
  }
}

export function addStringPad(out, startSec, freq, durSec, amp = 0.14) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor(durSec * SAMPLE_RATE);
  if (startIdx >= out.length || totalSamples <= 0) return;

  const maxIdx = Math.min(out.length, startIdx + totalSamples);
  const attack = Math.min(0.22, durSec * 0.3);
  const release = Math.min(0.28, durSec * 0.35);
  for (let idx = startIdx; idx < maxIdx; idx++) {
    const t = (idx - startIdx) / SAMPLE_RATE;
    let env = 1.0;
    if (t < attack) env = t / attack;
    else if (t > durSec - release) env = Math.max(0, (durSec - t) / release);

    const w1 = 2 * Math.PI * freq * t;
    const w2 = 2 * Math.PI * (freq * 1.003) * t;
    const sig =
      Math.sin(w1) * 0.48 +
      Math.sin(w2) * 0.36 +
      Math.sin(2 * w1) * 0.12 +
      Math.sin(3 * w1) * 0.05;
    out[idx] += sig * env * amp;
  }
}

export function addMilitarySnare(out, startSec, amp = 0.16, accent = 1.0) {
  const durSec = 0.12;
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor(durSec * SAMPLE_RATE);
  if (startIdx >= out.length || totalSamples <= 0) return;

  const maxIdx = Math.min(out.length, startIdx + totalSamples);
  let prev = 0;
  for (let idx = startIdx; idx < maxIdx; idx++) {
    const t = (idx - startIdx) / SAMPLE_RATE;
    const shell = Math.sin(2 * Math.PI * (185 + 65 * Math.exp(-t * 45)) * t) * Math.exp(-t * 28);
    const n = whiteNoise();
    const hp = n - prev * 0.85;
    prev = n;
    const wire = hp * Math.exp(-t * 36) * 0.65;
    out[idx] += (shell * 0.45 + wire) * amp * accent;
  }
}

export function addTimpaniHit(out, startSec, freq = 82.41, amp = 0.28) {
  const durSec = 0.45;
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor(durSec * SAMPLE_RATE);
  if (startIdx >= out.length || totalSamples <= 0) return;

  const maxIdx = Math.min(out.length, startIdx + totalSamples);
  let phase = 0;
  for (let idx = startIdx; idx < maxIdx; idx++) {
    const t = (idx - startIdx) / SAMPLE_RATE;
    const f = freq * (1 + 0.35 * Math.exp(-t * 24));
    phase += (2 * Math.PI * f) / SAMPLE_RATE;
    const body = (Math.sin(phase) * 0.78 + Math.sin(1.5 * phase) * 0.18) * Math.exp(-t * 7.5);
    const attack = t < 0.006 ? t / 0.006 : 1.0;
    out[idx] += body * attack * amp;
  }
}

export function addBrassHorn(out, startSec, freq, durSec, amp = 0.15) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor(durSec * SAMPLE_RATE);
  if (startIdx >= out.length || totalSamples <= 0) return;

  const maxIdx = Math.min(out.length, startIdx + totalSamples);
  const attack = Math.min(0.06, durSec * 0.25);
  const release = Math.min(0.14, durSec * 0.3);
  for (let idx = startIdx; idx < maxIdx; idx++) {
    const t = (idx - startIdx) / SAMPLE_RATE;
    let env = 1.0;
    if (t < attack) env = t / attack;
    else if (t > durSec - release) env = Math.max(0, (durSec - t) / release);

    const w = 2 * Math.PI * freq * t;
    const horn =
      Math.sin(w) * 0.48 +
      Math.sin(2 * w) * 0.28 +
      Math.sin(3 * w) * 0.16 +
      Math.sin(4 * w) * 0.08;
    out[idx] += horn * env * amp;
  }
}

export function addTickPulse(out, startSec, amp = 0.08) {
  const durSec = 0.03;
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor(durSec * SAMPLE_RATE);
  if (startIdx >= out.length || totalSamples <= 0) return;

  const maxIdx = Math.min(out.length, startIdx + totalSamples);
  for (let idx = startIdx; idx < maxIdx; idx++) {
    const t = (idx - startIdx) / SAMPLE_RATE;
    const click =
      (Math.sin(2 * Math.PI * 1950 * t) * 0.55 + whiteNoise() * 0.45) *
      Math.exp(-t * 140);
    out[idx] += click * amp;
  }
}

export function addMorseTone(out, startSec, freq, durSec, amp = 0.22) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor(durSec * SAMPLE_RATE);
  if (startIdx >= out.length || totalSamples <= 0) return;

  const maxIdx = Math.min(out.length, startIdx + totalSamples);
  const ramp = 0.005;
  for (let idx = startIdx; idx < maxIdx; idx++) {
    const t = (idx - startIdx) / SAMPLE_RATE;
    let env = 1.0;
    if (t < ramp) env = t / ramp;
    else if (t > durSec - ramp) env = Math.max(0, (durSec - t) / ramp);
    out[idx] += Math.sin(2 * Math.PI * freq * t) * env * amp;
  }
}

export function addPizzicatoNote(out, startSec, freq, durSec = 0.35, amp = 0.14) {
  const startIdx = Math.floor(startSec * SAMPLE_RATE);
  const totalSamples = Math.floor(durSec * SAMPLE_RATE);
  if (startIdx >= out.length || totalSamples <= 0) return;

  const maxIdx = Math.min(out.length, startIdx + totalSamples);
  for (let idx = startIdx; idx < maxIdx; idx++) {
    const t = (idx - startIdx) / SAMPLE_RATE;
    const attack = t < 0.004 ? t / 0.004 : 1.0;
    const decay = Math.exp(-t * 11.5);
    const w = 2 * Math.PI * freq * t;
    const body =
      Math.sin(w) * 0.72 +
      Math.sin(2 * w) * 0.2 * Math.exp(-t * 18) +
      Math.sin(3 * w) * 0.08 * Math.exp(-t * 28);
    out[idx] += body * attack * decay * amp;
  }
}

export function applyMasterEnvelope(out, fadeInSec = 0.2, fadeOutStartSec, fadeOutEndSec) {
  for (let i = 0; i < out.length; i++) {
    const t = i / SAMPLE_RATE;
    let env = 1.0;
    if (fadeInSec > 0 && t < fadeInSec) {
      env = t / fadeInSec;
    } else if (t >= fadeOutEndSec) {
      env = 0.0;
    } else if (t > fadeOutStartSec) {
      const p = (t - fadeOutStartSec) / Math.max(1e-4, fadeOutEndSec - fadeOutStartSec);
      env = 0.5 * (1 + Math.cos(Math.PI * p));
    }
    out[i] *= env;
  }
}
